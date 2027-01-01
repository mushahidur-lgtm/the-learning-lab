import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { MAX_FILE, TYPES } from "../src/model.ts";
import { database } from "./support/pg.ts";

const TABLES = [
  "categories",
  "courses",
  "lesson_progress",
  "course_state",
  "notes",
  "bookmarks",
  "udemy_courses",
  "udemy_links",
  "paths",
  "path_courses",
  "course_versions",
  "objectives",
  "study_sessions",
  "reviews",
];
const d = await database(),
  a = await d.addUser(randomUUID()),
  b = await d.addUser(randomUUID());
const add = async (user: string) => {
  const top = randomUUID(),
    sub = randomUUID(),
    c = randomUUID();
  await d.as({ id: user }, async q => {
    await q("insert into public.categories (id, title, parent_id) values ($1, 'T', null), ($2, 'S', $1)", [top, sub]);
    await q("insert into public.courses (id, category_id, slug, code, title) values ($1, $2, 'x', 'X', 'X')", [c, sub]);
    await q("insert into public.notes (course_id, lesson_id, body) values ($1, 'l', 'mine')", [c]);
  });
  return { top, sub, c };
};
const A = await add(a),
  B = await add(b);
const code = (p: Promise<unknown>) =>
  p.then(
    () => "allowed",
    e => e.code,
  );

test("every table has row level security, and anonymous visitors have no rights on any", async () => {
  const rows = (
    await d.pg.query(
      "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'",
    )
  ).rows as any[];
  assert.deepEqual(rows.map(r => r.relname).sort(), [...TABLES].sort());
  assert.ok(rows.every(r => r.relrowsecurity));
  for (const t of TABLES) assert.equal(await code(d.as(null, q => q(`select * from public.${t}`))), "42501", t);
  for (const f of ["import_courses('{}')", "restore_backup('{}')", `use_course_version('${A.c}', 1)`])
    assert.equal(await code(d.as(null, q => q(`select public.${f}`))), "42501", f);
});

test("a user sees and changes only their own rows, also through the functions", async () => {
  assert.deepEqual(
    (await d.as({ id: a }, q => q("select id from public.courses"))).map(r => r.id),
    [A.c],
  );
  assert.equal(
    (await d.as({ id: a }, q => q("update public.notes set body = 'x' where course_id = $1 returning 1", [B.c])))
      .length,
    0,
  );
  assert.equal(
    await code(
      d.as({ id: a }, q => q("insert into public.notes (course_id, lesson_id, body) values ($1, 'z', 'x')", [B.c])),
    ),
    "23503",
  ); // the composite key stops it
  assert.equal(
    await code(
      d.as({ id: a }, q =>
        q(
          "insert into public.reviews (user_id, course_id, lesson_id, due_on, rating) values ($1, $2, 'z', now(), 'knew')",
          [b, B.c],
        ),
      ),
    ),
    "42501",
  );
  assert.equal(await code(d.as({ id: a }, q => q("select public.use_course_version($1, 1)", [B.c]))), "40001");
  assert.equal(
    await code(
      d.as({ id: a }, q =>
        q("select public.import_courses($1)", [
          JSON.stringify({
            courses: [
              {
                id: B.c,
                expect: 1,
                code: "H",
                title: "H",
                description: "",
                type: "standard",
                manifest: { modules: [] },
              },
            ],
          }),
        ]),
      ),
    ),
    "40001",
  );
  assert.equal(
    await code(
      d.as({ id: a }, q =>
        q("select public.restore_backup($1)", [
          JSON.stringify({ notes: [{ course_id: B.c, lesson_id: "q", body: "x", updated_at: "2026-01-01" }] }),
        ]),
      ),
    ),
    "23503",
  );
});

test("files are reachable only in the user's own folder", async () => {
  assert.equal((await d.storage.upload({ id: a }, `${a}/x/f.md`, new Uint8Array())).error, null);
  assert.equal((await d.storage.upload({ id: b }, `${a}/x/g.md`, new Uint8Array())).error?.statusCode, "403");
  assert.equal((await d.storage.download({ id: b }, `${a}/x/f.md`)).error?.statusCode, "404");
});

test("with an authenticator app on, a password alone reads and writes nothing", async () => {
  await d.pg.query("insert into auth.mfa_factors (user_id, status) values ($1, 'unverified')", [a]);
  assert.equal((await d.as({ id: a }, q => q("select 1 from public.courses"))).length, 1); // setting it up isn't enough
  await d.pg.query("update auth.mfa_factors set status = 'verified' where user_id = $1", [a]);
  try {
    for (const t of TABLES) assert.equal((await d.as({ id: a }, q => q(`select 1 from public.${t}`))).length, 0, t);
    assert.equal(await code(d.as({ id: a }, q => q("insert into public.paths (title) values ('x')"))), "42501");
    assert.equal((await d.storage.download({ id: a }, `${a}/x/f.md`)).error?.statusCode, "404");
    // A looser rule added later doesn't get around the second step
    await d.pg.exec("create policy loose on public.courses for all to authenticated using (true) with check (true)");
    try {
      assert.equal((await d.as({ id: a }, q => q("select 1 from public.courses"))).length, 0);
    } finally {
      await d.pg.exec("drop policy loose on public.courses");
    }
    assert.equal((await d.as({ id: a, aal: "aal2" }, q => q("select 1 from public.courses"))).length, 1);
    assert.equal((await d.storage.download({ id: a, aal: "aal2" }, `${a}/x/f.md`)).error, null);
    assert.equal((await d.as({ id: b }, q => q("select 1 from public.courses"))).length, 1); // others aren't affected
  } finally {
    await d.pg.query("delete from auth.mfa_factors");
  }
});

test("the database refuses practice results that aren't an object or are too large", async () => {
  const put = (state: unknown) =>
    code(
      d.as({ id: a }, q =>
        q(
          "insert into public.course_state (course_id, state) values ($1, $2) on conflict (course_id) do update set state = excluded.state",
          [A.c, JSON.stringify(state)],
        ),
      ),
    );
  assert.deepEqual(
    [await put({ P: {} }), await put([1]), await put({ P: "x".repeat(1_000_001) })],
    ["allowed", "23514", "23514"],
  );
});

test("the second migration changes nothing that was already there", async () => {
  const old = await database({ migrations: 1 }),
    u = await old.addUser(randomUUID());
  await old.as({ id: u }, async q => {
    const [{ id: top }] = await q("insert into public.categories (title) values ('T') returning id"),
      [{ id: sub }] = await q("insert into public.categories (title, parent_id) values ('S', $1) returning id", [top]);
    const [{ id }] = await q(
      "insert into public.courses (category_id, slug, code, title) values ($1, 'x', 'X', 'X') returning id",
      [sub],
    );
    await q("insert into public.course_state (course_id, state, revision) values ($1, '[\"odd\"]', 7)", [id]); // would fail the new check, and must survive
  });
  const all = async () =>
    Object.fromEntries(
      await Promise.all(
        ["categories", "courses", "course_state"].map(async t => [
          t,
          (await old.pg.query(`select * from public.${t}`)).rows[0] as any,
        ]),
      ),
    );
  const before = await all();
  const { readFileSync, readdirSync } = await import("node:fs"),
    dir = new URL("../supabase/migrations/", import.meta.url);
  await old.pg.exec(readFileSync(new URL(readdirSync(dir).sort()[1], dir), "utf8"));
  const after = await all();
  for (const t in before) for (const k in before[t]) assert.deepEqual(after[t][k], before[t][k], `${t}.${k}`);
});

test("the file store accepts exactly the types the app stores", async () => {
  const [b] = (
    await d.pg.query("select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'courses'")
  ).rows as any[];
  assert.deepEqual(
    [b.public, Number(b.file_size_limit), [...b.allowed_mime_types].sort()],
    [false, MAX_FILE, [...new Set(Object.values(TYPES))].sort()],
  );
});
