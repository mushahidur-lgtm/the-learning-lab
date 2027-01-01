// A real Postgres in memory, with the project's own migrations and just enough of Supabase around them.
// It checks the SQL and the access rules. It isn't the hosted service: PostgREST, Auth and Storage are stood in for.
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import type { Call } from "./client.ts";

const SUPABASE = `
create role anon nologin; create role authenticated nologin;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text);
create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users, status text, factor_type text default 'totp');
alter table auth.mfa_factors enable row level security; -- as on the hosted service: only a function with higher rights sees it
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
grant usage on schema auth, storage, public to anon, authenticated;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (bucket_id text, name text, primary key (bucket_id, name));
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
-- Supabase gives new tables and functions to both roles, so the migrations have to take that back
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`;

export type Who = { id: string; aal?: "aal1" | "aal2" } | null;
export async function database({ migrations = Infinity } = {}) {
  const pg = await PGlite.create(),
    dir = new URL("../../supabase/migrations/", import.meta.url),
    files = new Map<string, Uint8Array>();
  await pg.exec(SUPABASE);
  for (const f of readdirSync(dir).sort().slice(0, migrations)) await pg.exec(readFileSync(new URL(f, dir), "utf8"));

  /** Runs as the given user, the way the API does: with that role, so the access rules apply. */
  const as = <T>(who: Who, run: (q: (sql: string, args?: unknown[]) => Promise<any[]>) => Promise<T>) =>
    pg.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [
        who ? JSON.stringify({ sub: who.id, aal: who.aal ?? "aal1" }) : "",
      ]);
      await tx.exec(`set local role ${who ? "authenticated" : "anon"}`);
      return run(async (sql, args = []) => (await tx.query(sql, args)).rows as any[]);
    });
  const id = (s: string) => `"${s.replaceAll('"', "")}"`;
  async function exec(who: Who, c: Call): Promise<{ data: any; error: any }> {
    try {
      const data = await as(who, async q => {
        if (c.op === "rpc") {
          const names = Object.keys(c.args ?? {});
          const [r] = await q(
            `select to_jsonb(public.${id(c.t)}(${names.map((n, i) => `${id(n)} => $${i + 1}`).join(", ")})) as out`,
            names.map(n => (typeof c.args![n] === "object" ? JSON.stringify(c.args![n]) : c.args![n])),
          );
          return r.out;
        }
        const args: unknown[] = [],
          where = () => {
            const w = Object.entries(c.eq).map(
              ([k, v]) => `to_jsonb(x.${id(k)}) = $${args.push(JSON.stringify(v))}::jsonb`,
            );
            if (c.in) w.push(`x.${id(c.in[0])} = any($${args.push(c.in[1])}::text[]::timestamptz[])`);
            return w.length ? " where " + w.join(" and ") : "";
          };
        const table = `public.${id(c.t)}`,
          cols = Object.keys(c.row ?? {});
        if (c.op === "select")
          return (
            await q(
              `select to_jsonb(x) as r from ${table} x${where()}${c.order.length ? " order by " + c.order.map(id).join(", ") : ""}${c.range ? ` limit ${c.range[1] - c.range[0] + 1} offset ${c.range[0]}` : ""}`,
              args,
            )
          ).map(r => r.r);
        if (c.op === "delete")
          return (await q(`delete from ${table} x${where()} returning to_jsonb(x) as r`, args)).map(r => r.r);
        const row = `jsonb_populate_record(null::${table}, $${args.push(JSON.stringify(c.row))}::jsonb)`;
        if (c.op === "update")
          return (
            await q(
              `update ${table} x set ${cols.map(k => `${id(k)} = (select r.${id(k)} from ${row} r)`).join(", ")}${where()} returning to_jsonb(x) as r`,
              args,
            )
          ).map(r => r.r);
        const [{ keys }] = await q(
          `select array_agg(a.attname) as keys from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indrelid = $1::regclass and i.indisprimary`,
          [table],
        );
        const clash =
          c.op === "upsert"
            ? ` on conflict (${keys.map(id).join(", ")}) do update set ${cols.map(k => `${id(k)} = excluded.${id(k)}`).join(", ")}`
            : "";
        return (
          await q(
            `insert into ${table} as x (${cols.map(id).join(", ")}) select ${cols.map(k => "r." + id(k)).join(", ")} from ${row} r${clash} returning to_jsonb(x) as r`,
            args,
          )
        ).map(r => r.r);
      });
      return { data, error: null };
    } catch (e: any) {
      return {
        data: null,
        error: { code: e.code === "42P01" ? "PGRST205" : e.code === "42883" ? "PGRST202" : e.code, message: e.message },
      };
    }
  }
  /** Files are held here, but who may reach them is decided by the policies on storage.objects. */
  const mine = async (who: Who, prefix = "") =>
    (
      await as(who, q =>
        q("select name from storage.objects where bucket_id = 'courses' and starts_with(name, $1) order by name", [
          prefix,
        ]),
      )
    ).map(r => r.name as string);
  const storage = {
    upload: async (who: Who, path: string, body: Uint8Array) => {
      try {
        await as(who, q => q("insert into storage.objects values ('courses', $1) on conflict do nothing", [path]));
      } catch (e: any) {
        return { data: null, error: { message: e.message, statusCode: "403" } };
      }
      files.set(path, body);
      return { data: { path }, error: null };
    },
    download: async (who: Who, path: string) =>
      (await mine(who, path)).includes(path)
        ? { data: files.get(path)!, error: null }
        : { data: null, error: { statusCode: "404", message: "not found" } },
    list: async (who: Who, dir: string, { limit = 100, offset = 0 } = {}) => {
      const names = new Map<string, string | null>();
      for (const p of await mine(who, dir + "/")) {
        const [head, ...rest] = p.slice(dir.length + 1).split("/");
        names.set(head, rest.length ? null : p);
      }
      return { data: [...names].slice(offset, offset + limit).map(([name, id]) => ({ name, id })), error: null };
    },
    remove: async (who: Who, paths: string[]) => {
      await as(who, q => q("delete from storage.objects where bucket_id = 'courses' and name = any($1)", [paths]));
      paths.forEach(p => files.delete(p));
      return { data: null, error: null };
    },
  };
  const addUser = async (id: string) => {
    await pg.query("insert into auth.users values ($1, $2)", [id, "owner@example.test"]);
    return id;
  };
  return { pg, as, exec, storage, files, addUser };
}
export type Database = Awaited<ReturnType<typeof database>>;
