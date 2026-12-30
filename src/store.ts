import { zip } from "./zip.ts";
import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { db } from "./db.ts";
import { EMPTY, type Category, type Course, type CourseProgress } from "./model.ts";
import { apply, opKey, rebase, type Op, type Rows, type StateRow } from "./sync.ts";

const KEYS = {
  categories: "id", courses: "id", lesson_progress: "course_id,lesson_id", course_state: "course_id", notes: "course_id,lesson_id",
  bookmarks: "course_id,lesson_id", udemy_courses: "id", udemy_links: "id", paths: "id", path_courses: "path_id,course_id",
} as const;
export type Table = keyof typeof KEYS;

export type Note = { course: string; lesson: string; body: string; at: number };
export type Mark = { course: string; lesson: string; at: number };
export type UdemyLink = { id: string; udemy_id: string; target_id: string | null; url: string; title: string; position: number; done_at: string | null };
export type Udemy = { id: string; course: string; url: string; title: string; instructor: string; thumbnail: string | null; position: number; done_at: string | null; links: UdemyLink[] };
export type Path = { id: string; title: string; position: number; courses: { uuid: string; id: string; position: number }[] };
export type Removed = { table: "categories" | "courses"; id: string; name: string; at: number };
export type Data = {
  tree: Category[]; courses: Course[]; slugs: string[]; progress: Record<string, CourseProgress>; held: Record<string, unknown>;
  notes: Note[]; marks: Mark[]; udemy: Udemy[]; paths: Path[]; removed: Removed[];
};
export type State = {
  user?: User | null; data?: Data; loadFailed?: boolean;
  /** Changes are kept here but haven't reached the database */
  waiting?: boolean; /** ...and this browser can't keep them either */ volatile?: boolean; rejected?: boolean;
  undo?: { text: string; run: () => Promise<void> };
};

let state: State = {}, server: Rows | undefined, loadedAt = 0;
const ops = new Map<string, Op>(), subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach(f => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const useData = () => useStore().data!;
export const dismiss = (k: "undo" | "rejected") => set({ [k]: undefined });
export const offerUndo = (text: string, run: () => Promise<void>) => set({ undo: { text, run } });

/* Reading */

function view(rows: Rows): Data {
  const by = (a: any, b: any) => a.position - b.position || (a.id < b.id ? -1 : 1), ms = (s: string | null) => (s ? Date.parse(s) : undefined);
  const live = rows.categories.filter(c => !c.deleted_at).sort(by), tops = live.filter(c => !c.parent_id);
  const subsOf = (id: string) => live.filter(c => c.parent_id === id);
  const courses: Course[] = tops.flatMap(cat => subsOf(cat.id).flatMap(sub => rows.courses.filter(c => c.category_id === sub.id && !c.deleted_at).sort(by).map(c => ({
    ...c.manifest, id: c.slug, uuid: c.id, code: c.code, title: c.title, description: c.description, type: c.type,
    category: cat.title, subcategory: sub.title, categoryId: sub.id, position: c.position,
  }))));
  // Every course, also removed ones, so restoring brings its progress back
  const slug = new Map<string, string>(rows.courses.map(c => [c.id, c.slug])), shown = new Set(courses.map(c => c.uuid));
  const progress: Record<string, CourseProgress> = {};
  for (const s of rows.course_state) progress[slug.get(s.course_id)!] = { done: {}, at: s.at_lesson ?? undefined, last: ms(s.last_studied), state: s.state ?? undefined };
  for (const l of rows.lesson_progress) (progress[slug.get(l.course_id)!] ??= { done: {} }).done[l.lesson_id] = Date.parse(l.done_at);
  const item = (r: any, at: string) => ({ course: slug.get(r.course_id)!, lesson: r.lesson_id as string, at: Date.parse(at) });
  const visible = (r: any) => shown.has(r.course_id);
  return {
    courses, progress, slugs: [...slug.values()],
    tree: tops.map(c => ({ id: c.id, title: c.title, position: c.position, children: subsOf(c.id).map(s => ({ id: s.id, title: s.title, position: s.position, courses: courses.filter(x => x.categoryId === s.id).map(x => x.id) })) })),
    held: Object.fromEntries((rows.held ?? []).map(h => [slug.get(h.course_id)!, h.state])),
    notes: rows.notes.filter(visible).map(n => ({ ...item(n, n.updated_at), body: n.body })).sort((a, b) => b.at - a.at),
    marks: rows.bookmarks.filter(visible).map(b => item(b, b.created_at)).sort((a, b) => b.at - a.at),
    udemy: rows.udemy_courses.map(u => ({ ...u, course: slug.get(u.course_id)!, links: rows.udemy_links.filter(l => l.udemy_id === u.id).sort(by) })).sort(by),
    paths: rows.paths.map(p => ({ ...p, courses: rows.path_courses.filter(x => x.path_id === p.id && shown.has(x.course_id)).sort((a, b) => a.position - b.position).map(x => ({ uuid: x.course_id, id: slug.get(x.course_id)!, position: x.position })) })).sort(by),
    removed: [
      ...rows.categories.filter(c => c.deleted_at).map(c => ({ table: "categories" as const, id: c.id, name: c.title, at: Date.parse(c.deleted_at) })),
      ...rows.courses.filter(c => c.deleted_at).map(c => ({ table: "courses" as const, id: c.id, name: c.code, at: Date.parse(c.deleted_at) })),
    ].sort((a, b) => b.at - a.at),
  };
}
const rebuild = () => { if (server) set({ data: view([...ops.values()].reduce(apply, server)) }); };

async function readTable(t: Table) {
  // The API returns at most 1,000 rows a time
  for (let out: any[] = []; ; ) {
    let q = db.from(t).select("*");
    for (const k of KEYS[t].split(",")) q = q.order(k);
    const { data, error } = await q.range(out.length, out.length + 999);
    if (error) throw error;
    out = out.concat(data);
    if (data.length < 1000) return out;
  }
}
/** Reads the given tables again, or everything. */
export async function reload(...tables: Table[]) {
  const who = state.user?.id, all = !tables.length, list = all ? (Object.keys(KEYS) as Table[]) : tables;
  const got = await Promise.all(list.map(async t => [t, await readTable(t)] as const));
  if (state.user?.id !== who) return;
  server = { ...server, ...Object.fromEntries(got) };
  if (all) loadedAt = Date.now();
  rebuild();
}
export function load() {
  set({ loadFailed: false });
  reload().then(() => flush(), () => { if (!server) set({ loadFailed: true }); });
}

/* Saving study changes: shown at once, kept in this browser until the database confirms */

const PRE = () => `learning-lab-out:${state.user?.id}:`;
function keep(o: Op) {
  const k = opKey(o);
  ops.set(k, o);
  // One entry per change, so two tabs can't overwrite each other's queue
  try { localStorage.setItem(PRE() + k, JSON.stringify(o)); } catch { set({ volatile: true }); }
}
function drop(k: string) {
  ops.delete(k);
  try { localStorage.removeItem(PRE() + k); } catch { /* blocked: nothing was kept */ }
  if (!ops.size && state.volatile) set({ volatile: false });
}
function restore() {
  ops.clear();
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(PRE())) try { const o: Op = JSON.parse(localStorage.getItem(k)!); ops.set(opKey(o), o); } catch { localStorage.removeItem(k); }
  } catch { /* storage blocked */ }
}

let timer = 0, busy: Promise<void> | undefined;
const later = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(flush, ms); };
export function flush(): Promise<void> {
  return busy ??= (async () => {
    clearTimeout(timer);
    for (const [k, o] of [...ops]) {
      if (o.t === "held" || !state.user || !server) continue;
      try { await send(k, o); }
      catch (e: any) {
        // A database code means it was refused for good, for example because the course is gone. Anything else can be tried again.
        // 42501 is "not allowed", which an expired sign-in also gives, so that change is kept
        if (/^(22|23|42(?!501))/.test(e?.code ?? "")) { drop(k); set({ rejected: true }); rebuild(); }
        else { set({ waiting: true }); later(15000); return; }
      }
    }
    if ([...ops.values()].some(o => o.t !== "held")) later(300); else if (state.waiting) set({ waiting: false });
  })().finally(() => { busy = undefined; });
}
async function send(k: string, o: Op) {
  const done = (saved: Op) => { server = apply(server!, saved); if (ops.get(k) === o) drop(k); };
  if (o.t === "course_state") {
    const { revision, ...row } = o.row, next = { ...row, revision: revision + 1 };
    const q = revision ? db.from(o.t).update(next).eq("course_id", row.course_id).eq("revision", revision) : db.from(o.t).insert(next);
    const { data, error } = await q.select();
    if (error && error.code !== "23505") throw error;
    const now = ops.get(k) as { row: StateRow } | undefined;
    if (data?.length) {
      server = apply(server!, { t: o.t, row: data[0] });
      if (now === o) drop(k); else if (now) keep({ t: o.t, row: { ...now.row, revision: revision + 1 } });
      return;
    }
    // Another device saved first
    const cur = await db.from(o.t).select("*").eq("course_id", row.course_id).maybeSingle();
    if (cur.error) throw cur.error;
    if (cur.data) server = apply(server!, { t: o.t, row: cur.data });
    const r = rebase((ops.get(k) as { row: StateRow }).row, cur.data);
    keep({ t: o.t, row: r.next });
    if (r.held !== undefined) keep({ t: "held", row: { course_id: row.course_id, state: r.held } });
    rebuild();
    return;
  }
  if (o.t === "held") return;
  const { error } = await (o.del ? db.from(o.t).delete().match({ course_id: o.row.course_id, lesson_id: o.row.lesson_id }) : db.from(o.t).upsert(o.row));
  if (error) throw error;
  done(o);
}
function change(list: Op[]) { list.forEach(keep); rebuild(); if (!state.waiting) later(400); }

const uuidOf = (slug: string) => server?.courses.find(c => c.slug === slug)?.id as string | undefined;
export const getProgress = (id: string) => state.data?.progress[id] ?? EMPTY;
export function setProgress(id: string, edit: (p: CourseProgress) => CourseProgress, when: number | undefined = Date.now()) {
  const course_id = uuidOf(id), old = getProgress(id), p = edit(old);
  if (!course_id) return;
  const lessons = [...new Set([...Object.keys(old.done), ...Object.keys(p.done)])].filter(l => old.done[l] !== p.done[l]);
  const prev = (ops.get(`course_state:${course_id}`) as { row: StateRow } | undefined)?.row, saved = server!.course_state.find(s => s.course_id === course_id);
  const last = when ?? undefined;
  change([
    ...lessons.map((l): Op => ({ t: "lesson_progress", row: { course_id, lesson_id: l, ...(p.done[l] && { done_at: new Date(p.done[l]).toISOString() }) }, del: !p.done[l] })),
    { t: "course_state", row: {
      revision: saved?.revision ?? 0, ...prev, course_id, at_lesson: p.at ?? null, last_studied: last ? new Date(last).toISOString() : null,
      ...(p.state !== old.state && { state: p.state ?? null }),
    } },
  ]);
}
export const resetProgress = (id: string, s: unknown) => { mergedPractice(id); setProgress(id, () => ({ done: {}, state: s }), 0); };
/** Practice results from elsewhere that the course's own page should merge with what is saved. */
export function holdPractice(id: string, s: unknown) { const course_id = uuidOf(id); if (course_id) change([{ t: "held", row: { course_id, state: s } }]); }
export function mergedPractice(id: string) { drop(`held:${uuidOf(id)}`); }

export function setNote(id: string, lesson_id: string, body: string) {
  const course_id = uuidOf(id);
  if (course_id) change([{ t: "notes", row: { course_id, lesson_id, body, updated_at: new Date().toISOString() }, del: !body.trim() }]);
}
export function setMark(id: string, lesson_id: string, on: boolean) {
  const course_id = uuidOf(id);
  if (course_id) change([{ t: "bookmarks", row: { course_id, lesson_id, created_at: new Date().toISOString() }, del: !on }]);
}

/* Managing the library: waits for the database, and throws a readable message when it fails */

export async function save<T extends { error: any; data?: any }>(run: () => PromiseLike<T>, ...tables: Table[]) {
  const { error, data } = await run();
  if (error) throw new Error(error.code === "23505" ? "That already exists." : /^2/.test(error.code ?? "") ? "The database didn't accept that. Check each field." : "Not saved. Check your connection, then try again.");
  await reload(...tables).catch(() => { throw new Error("Saved, but the page could not refresh. Reload it."); });
  return data;
}
export async function remove(r: Omit<Removed, "at">) {
  const mark = (v: string | null) => save(() => db.from(r.table).update({ deleted_at: v }).eq("id", r.id), r.table);
  await mark(new Date().toISOString());
  offerUndo(`${r.name} removed.`, () => mark(null));
}
export const putBack = (r: Removed) => save(() => db.from(r.table).update({ deleted_at: null }).eq("id", r.id), r.table);
export async function deleteForever(r: Removed) {
  const inside = r.table === "courses" ? [r.id] : (() => {
    const cats = [r.id, ...server!.categories.filter(c => c.parent_id === r.id).map(c => c.id)];
    return server!.courses.filter(c => cats.includes(c.category_id)).map(c => c.id as string);
  })();
  // Files first: the database can't remove them, and a failure here still leaves the course to retry
  for (const id of inside) await clearFiles(id);
  await save(() => db.from(r.table).delete().eq("id", r.id));
}

/* Course files: private storage, {user}/{course}/... */

const bucket = () => db.storage.from("courses"), at = (uuid: string, path = "") => `${state.user!.id}/${uuid}${path && "/" + path}`;
const files = new Map<string, Promise<Blob>>();
export function getFile(uuid: string, path: string) {
  const k = at(uuid, path);
  let f = files.get(k);
  if (!f) {
    // Supabase keeps serving the old copy for a while after a save, whatever the browser asks for, so each download has its own address
    f = bucket().download(k, { cacheNonce: crypto.randomUUID() }).then(({ data, error }) => { if (error) throw error; return data; });
    f.catch(() => files.delete(k));
    files.set(k, f);
  }
  return f;
}
const TYPES: Record<string, string> = { md: "text/markdown", html: "text/html", json: "application/json", css: "text/css", js: "text/javascript", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };
export async function putFile(uuid: string, path: string, body: Blob) {
  body = new Blob([body], { type: TYPES[path.split(".").pop()!.toLowerCase()] ?? "application/octet-stream" }); // the upload takes its type from the file itself
  const { error } = await bucket().upload(at(uuid, path), body, { upsert: true, cacheControl: "0" });
  if (error) throw new Error(`${path} was not saved. Check your connection, then try again.`);
  files.set(at(uuid, path), Promise.resolve(body));
}
async function listFiles(dir: string, failed: string): Promise<string[]> {
  const { data, error } = await bucket().list(dir, { limit: 1000 });
  if (error) throw new Error(failed);
  return (await Promise.all(data.map(f => (f.id ? [`${dir}/${f.name}`] : listFiles(`${dir}/${f.name}`, failed))))).flat();
}
async function clearFiles(uuid: string) {
  const all = await listFiles(at(uuid), "The course files could not be deleted. Check your connection, then try again.");
  if (all.length) { const { error } = await bucket().remove(all); if (error) throw new Error("The course files could not be deleted. Check your connection, then try again."); }
}

/** Everything the owner has, for a file they keep. The courses folder in it can be imported again. */
export async function exportAll(): Promise<Blob> {
  const failed = "The download could not be made. Check your connection, then try again.";
  const { tree, courses } = state.data!, all = [...ops.values()].reduce(apply, server!), out: Parameters<typeof zip>[0] = [];
  const text = (path: string, v: unknown) => out.push({ path, body: new TextEncoder().encode(JSON.stringify(v, null, 1)) });
  text("my-data.json", { app: "learning-lab", saved: new Date().toISOString(), ...all });
  text("courses/library.json", tree);
  for (const c of courses) {
    const dir = at(c.uuid), names = (await listFiles(dir, failed)).map(f => f.slice(dir.length + 1)).filter(f => f !== "course.json");
    // The outline may have been edited since the import, so course.json is written afresh
    const { manifest } = all.courses.find(r => r.id === c.uuid)!;
    text(`courses/${c.id}/course.json`, { id: c.id, code: c.code, title: c.title, description: c.description, type: c.type, ...manifest });
    for (let i = 0; i < names.length; i += 6) out.push(...await Promise.all(names.slice(i, i + 6).map(async f => ({
      path: `courses/${c.id}/${f}`, body: new Uint8Array(await (await getFile(c.uuid, f).catch(() => { throw new Error(failed); })).arrayBuffer()),
    }))));
  }
  return zip(out);
}
export const hasUnsaved = () => [...ops.values()].some(o => o.t !== "held");

/* Session */

db.auth.onAuthStateChange((_e, session) => {
  const user = session?.user ?? null;
  if (state.user !== undefined && state.user?.id === user?.id) return;
  server = undefined; files.clear();
  state = { user };
  restore();
  set({});
  if (user) setTimeout(load); // the client is locked while this callback runs
});
addEventListener("online", () => { flush(); });
document.addEventListener("visibilitychange", () => {
  if (!state.user) return;
  if (document.visibilityState === "hidden") flush();
  // Another device may have moved on
  else if (server && Date.now() - loadedAt > 60000) reload().catch(() => {});
});
