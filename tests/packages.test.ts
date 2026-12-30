import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";

// The real import code runs against tables held in memory
let tables: Record<string, any[]> = {}, uploads: string[] = [];
const from = (t: string) => {
  const rows = (tables[t] ??= []), ok = (data: any) => Promise.resolve({ data, error: null });
  const query: any = { order: () => query, range: () => ok(structuredClone(rows)), then: (...a: any[]) => ok(structuredClone(rows)).then(...a) };
  return {
    select: () => query,
    insert: (r: any) => { rows.push({ deleted_at: null, ...r }); return ok(null); },
    update: (r: any) => ({ eq: (k: string, v: unknown) => { rows.filter(x => x[k] === v).forEach(x => Object.assign(x, r)); return ok(null); } }),
  };
};
const storage = { from: () => ({ upload: async (path: string) => { uploads.push(path); return { error: null }; } }) };
Object.assign(globalThis, { fakeDb: { from, storage, auth: { onAuthStateChange: (f: any) => f("SIGNED_IN", { user: { id: "owner" } }) } }, document: { addEventListener() {} }, addEventListener() {} });
registerHooks({ resolve: (name, context, next) => name === "./db.ts" ? { url: "data:text/javascript,export const db = globalThis.fakeDb", shortCircuit: true } : next(name, context) });
Object.defineProperty(globalThis, "localStorage", { value: {} });
const { findPackages, importPackages } = await import("../src/packages.ts"), { reload } = await import("../src/store.ts");

const cat = (id: string, title: string, parent_id: string | null, gone = false) => ({ id, title, parent_id, position: 1, deleted_at: gone ? "2026-12-01" : null });
const saved = (category_id: string) => ({ id: "c1", slug: "sql", code: "OLD", category_id, position: 7, deleted_at: null });
const pack = (place?: { category: string; subcategory: string }) => ({ slug: "sql", code: "SQL", title: "SQL", description: "", type: "standard" as const, manifest: { modules: [] }, files: [{ path: "course.json", blob: new Blob(["{}"]) }], place });
const place = { category: "Data", subcategory: "Databases" };
async function run(categories: any[], course: any, p: ReturnType<typeof pack>, fallback?: string) {
  tables = { categories, courses: [course] }; uploads = [];
  await reload(); // the app has always loaded before an import
  await importPackages([p], fallback, () => {});
  const c = tables.courses[0], sub = tables.categories.find(x => x.id === c.category_id), top = tables.categories.find(x => x.id === sub.parent_id);
  return { c, sub, top, shown: !c.deleted_at && !sub.deleted_at && !top.deleted_at };
}

test("importing again moves a course out of a removed category, to the live one library.json names", async () => {
  const { c, shown } = await run([cat("t", "Data", null), cat("gone", "Databases", "t", true), cat("live", "Databases", "t")], saved("gone"), pack(place), "other");
  assert.deepEqual([c.category_id, c.code, shown], ["live", "SQL", true]);
});

test("importing again shows a course whose parent category was removed", async () => {
  const { sub, top, shown } = await run([cat("t", "Data", null, true), cat("s", "Databases", "t")], saved("s"), pack(place));
  assert.deepEqual([top.title, sub.title, shown], ["Data", "Databases", true]);
});

test("without library.json, a course in a removed category goes to the chosen one", async () => {
  const cats = () => [cat("t", "Data", null), cat("gone", "Databases", "t", true), cat("pick", "Other", "t")];
  assert.equal((await run(cats(), saved("gone"), pack(), "pick")).c.category_id, "pick");
  await assert.rejects(run(cats(), saved("gone"), pack()), /Choose a category for SQL/);
  assert.deepEqual(uploads, []); // refused before any file was replaced
});

test("importing again leaves a visible course where the owner put it", async () => {
  const { c } = await run([cat("t", "Data", null), cat("mine", "Mine", "t"), cat("live", "Databases", "t")], saved("mine"), pack(place), "live");
  assert.deepEqual([c.category_id, c.position, c.code], ["mine", 7, "SQL"]);
});

test("the courses folder imports whole, over a course that is already there", async () => {
  const root = new URL("../courses/", import.meta.url);
  const entries = (readdirSync(root, { recursive: true }) as string[]).map(f => f.replaceAll("\\", "/")).filter(f => /\.\w+$/.test(f)).map(path => ({ path: "courses/" + path, blob: new Blob([readFileSync(new URL(path, root))]) }));
  const { found, problems } = await findPackages(entries);
  assert.deepEqual(problems, []);
  tables = { categories: [cat("t", "Certifications", null), cat("s", "Microsoft Cert", "t")], courses: [{ ...saved("s"), slug: "ai-901" }] }; uploads = [];
  await reload();
  await importPackages(found, undefined, () => {});
  const at = (slug: string) => { const c = tables.courses.find(c => c.slug === slug); return [c.id === "c1", tables.categories.find(x => x.id === c.category_id).title]; };
  assert.deepEqual([tables.courses.length, at("ai-901"), at("ai-103")[1], at("udemy-picks")[1]], [11, [true, "Microsoft Cert"], "Microsoft Cert", "Udemy Courses"]);
  assert.ok(uploads.includes("owner/c1/lessons/identify-ai-workloads.md"));
});
