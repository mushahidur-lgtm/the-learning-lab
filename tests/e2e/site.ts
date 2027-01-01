// Serves the built site next to its own Postgres, and opens browsers on it. Each test file has its own, so they can run side by side.
import { randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { database } from "../support/pg.ts";

import { BASE } from "./build.ts";

const DIST = new URL("../../node_modules/.e2e/", import.meta.url),
  COURSES = new URL("../../courses/", import.meta.url),
  CODE = "123456",
  KIND: Record<string, string> = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2" };
export async function site({ courses = ["ccao-f", "ai-901"] } = {}) {
  const d = await database(),
    id = await d.addUser(randomUUID()),
    user = { id, email: "owner@example.test", password: "correct horse battery" },
    me = { id },
    mail: string[] = [],
    outs: string[] = [];
  const fail = (code: string) => ({ data: null, error: { code, status: 400, message: code } }),
    ok = (data: any = {}) => ({ data, error: null });
  const factors = async () =>
    (await d.pg.query("select id, status, factor_type from auth.mfa_factors where user_id = $1", [id])).rows as any[];
  const auth = async (b: any): Promise<any> => {
    if (b.what === "signIn")
      return b.email === user.email && b.password === user.password
        ? ok({ id, email: user.email, aal: "aal1" })
        : fail("invalid_credentials");
    if (b.what === "signOut") {
      outs.push(b.scope);
      return ok();
    }
    if (b.what === "forgot") {
      mail.push(b.redirectTo);
      return mail.length > 1
        ? { data: null, error: { status: 429, code: "over_email_send_rate_limit", message: "wait" } }
        : ok();
    }
    if (b.what === "link") return ok({ id, email: user.email, aal: "aal1" });
    const all = await factors(),
      totp = all.filter(f => f.status === "verified");
    if (b.what === "factors") return ok({ all, totp });
    if (b.what === "update") {
      if (totp.length && b.who.aal !== "aal2") return fail("insufficient_aal");
      user.password = b.password;
      return ok();
    }
    if (b.what === "enroll") {
      const f = randomUUID();
      await d.pg.query("insert into auth.mfa_factors (id, user_id, status) values ($1, $2, 'unverified')", [f, id]);
      return ok({
        id: f,
        totp: {
          qr_code:
            "data:image/svg+xml;utf-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9'><path d='M1 1h3v3H1z'/></svg>",
          secret: "JBSWY3DPEHPK3PXP",
        },
      });
    }
    if (b.what === "verify") {
      if (b.code !== CODE) return fail("mfa_verification_failed");
      await d.pg.query("update auth.mfa_factors set status = 'verified' where id = $1", [b.factorId]);
      return ok();
    }
    if (b.what === "unenroll") {
      await d.pg.query("delete from auth.mfa_factors where id = $1", [b.factorId]);
      return ok();
    }
  };
  const server = createServer(async (q, r) => {
    const path = decodeURIComponent(new URL(q.url!, "http://x").pathname);
    if (path.startsWith("/__test/")) {
      const parts: Buffer[] = [];
      for await (const c of q) parts.push(c as Buffer);
      const b = JSON.parse(Buffer.concat(parts).toString()),
        who = b.who && { id: b.who.id, aal: b.who.aal };
      let out: any;
      if (path.endsWith("sql")) out = await d.exec(who, b.call);
      else if (path.endsWith("auth")) out = await auth(b);
      else {
        out = await (d.storage as any)[b.op](
          who,
          ...b.args,
          ...(b.op === "upload" ? [new Uint8Array(Buffer.from(b.body, "base64"))] : []),
        );
        if (b.op === "download" && out.data) out = { data: Buffer.from(out.data).toString("base64"), error: null };
      }
      r.setHeader("content-type", "application/json");
      r.end(JSON.stringify(out));
      return;
    }
    // As GitHub Pages does it: nothing outside the site's own folder, and the app for any address in it without a file
    const inside = path.startsWith(BASE),
      f = new URL("./" + path.slice(BASE.length), DIST),
      found = inside && existsSync(f) && statSync(f).isFile();
    if (!found && (!inside || /\.\w+$/.test(path))) {
      r.statusCode = 404;
      r.end();
      return;
    }
    const file = found ? f : new URL("index.html", DIST);
    r.setHeader("content-type", KIND[file.pathname.split(".").pop()!] ?? "application/octet-stream");
    r.end(readFileSync(file));
  });
  await new Promise<void>(go => server.listen(0, "127.0.0.1", go));
  const url = `http://127.0.0.1:${(server.address() as any).port}`,
    home = url + BASE;

  /** The repo's own courses, put straight into the database. */
  const top = randomUUID(),
    sub = randomUUID(),
    uuids: Record<string, string> = {};
  const addCourse = async (raw: any, files: Record<string, Uint8Array>) => {
    const c = (uuids[raw.id] = randomUUID()),
      { id: slug, code, title, description, type, format: _, ...manifest } = raw;
    await d.as(me, q =>
      q(
        "insert into public.courses (id, category_id, slug, code, title, description, type, manifest, position) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        [c, sub, slug, code, title, description, type, JSON.stringify(manifest), Object.keys(uuids).length],
      ),
    );
    for (const [p, b] of Object.entries(files)) await d.storage.upload(me, `${id}/${c}/${p}`, b);
  };
  await d.as(me, q =>
    q(
      "insert into public.categories (id, title, parent_id) values ($1, 'Certifications', null), ($2, 'Claude Cert', $1)",
      [top, sub],
    ),
  );
  const all = (readdirSync(COURSES, { recursive: true }) as string[]).map(f => f.replaceAll("\\", "/"));
  const folder = (slug: string) => {
    const dir = all
      .find(f => f.endsWith("course.json") && JSON.parse(readFileSync(new URL(f, COURSES), "utf8")).id === slug)!
      .replace("course.json", "");
    return Object.fromEntries(
      all
        .filter(f => f.startsWith(dir) && /\.\w+$/.test(f))
        .map(f => [f.slice(dir.length), new Uint8Array(readFileSync(new URL(f, COURSES)))]),
    );
  };
  for (const s of courses) {
    const { "course.json": raw, ...files } = folder(s);
    await addCourse(JSON.parse(Buffer.from(raw).toString()), files);
  }

  const open: Browser[] = [],
    traced: BrowserContext[] = [],
    TRACE = process.env.E2E_TRACE;
  /** One device: its own storage, already signed in unless told otherwise. */
  const device = async ({ signedIn = true, engine = chromium, ...options }: any = {}): Promise<Page> => {
    const b: Browser = await engine.launch();
    open.push(b);
    const c = await b.newContext({ baseURL: url, reducedMotion: "reduce", ...options });
    c.setDefaultTimeout(10000);
    if (TRACE) {
      await c.tracing.start({ screenshots: true, snapshots: true });
      traced.push(c);
    }
    if (signedIn)
      await c.addInitScript(
        s => {
          if (location.protocol === "http:" && window === window.top && !sessionStorage.getItem("seen")) {
            sessionStorage.setItem("seen", "1");
            localStorage.setItem("test-session", s);
          }
        },
        JSON.stringify({ id, email: user.email, aal: "aal1" }),
      );
    const p = await c.newPage(),
      go = p.goto.bind(p);
    p.goto = (to, o) => go(to.startsWith("/") ? BASE + to.slice(1) : to, o);
    return p;
  };
  const rows = async (t: string) =>
    (await d.pg.query(`select * from public.${t} where user_id = $1`, [id])).rows as any[];
  const close = async () => {
    for (const c of traced) await c.tracing.stop({ path: `${TRACE}/${randomUUID()}.zip` }).catch(() => {}); // a closed browser has none
    await Promise.all(open.map(b => b.close()));
    server.closeAllConnections();
    server.close();
  };
  return { d, me, user, url, home, mail, outs, uuids, sub, addCourse, folder, device, rows, close, CODE };
}
/** Playwright's Firefox needs Windows parts that not every computer has. Then the test says skipped, never passed. With E2E_ALL, as on GitHub, it fails. */
export const starts = async (engine: any) => {
  try {
    await (await engine.launch()).close();
    return true;
  } catch (e) {
    if (process.env.E2E_ALL) throw e;
    return false;
  }
};
/** Tries again until it holds, for what arrives in its own time. */
export async function until(f: () => Promise<unknown>, what: string, ms = 8000) {
  for (const end = Date.now() + ms; ; await new Promise(r => setTimeout(r, 100))) {
    if (await f().catch(() => false)) return;
    if (Date.now() > end) throw new Error(`Still not so after ${ms} ms: ${what}`);
  }
}
