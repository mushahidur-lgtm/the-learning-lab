import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { db } from "./db.ts";
import { canon, EMPTY, lessonsOf, TYPES, type Category, type Course, type CourseProgress } from "./model.ts";
import { apply, bothNotes, opKey, rebase, type Op, type Rows, type StateRow } from "./sync.ts";
import { isTime } from "./practice.ts";
import { session } from "./revise.ts";

const KEYS = {
  categories: "id",
  courses: "id",
  lesson_progress: "course_id,lesson_id",
  course_state: "course_id",
  notes: "course_id,lesson_id",
  bookmarks: "course_id,lesson_id",
  udemy_courses: "id",
  udemy_links: "id",
  paths: "id",
  path_courses: "path_id,course_id",
  course_versions: "course_id,version",
  objectives: "id",
  study_sessions: "id",
  reviews: "course_id,lesson_id",
} as const;
/** Came with the second migration. Until that has been run, the app works without them. */
const ADDED: Table[] = ["course_versions", "objectives", "study_sessions", "reviews"];
export type Table = keyof typeof KEYS;

export type Note = { course: string; lesson: string; body: string; at: number };
export type Mark = { course: string; lesson: string; at: number };
export type UdemyLink = {
  id: string;
  udemy_id: string;
  target_id: string | null;
  url: string;
  title: string;
  position: number;
  done_at: string | null;
};
export type Udemy = {
  id: string;
  course: string;
  url: string;
  title: string;
  instructor: string;
  thumbnail: string | null;
  position: number;
  done_at: string | null;
  links: UdemyLink[];
};
export type Path = {
  id: string;
  title: string;
  position: number;
  courses: { uuid: string; id: string; position: number }[];
};
export type Removed = { table: "categories" | "courses"; id: string; name: string; at: number };
export type Objective = { id: string; day: string; title: string; position: number; done_at: string | null };
export type Session = { id: string; course: string; from: number; to: number };
export type Review = {
  course: string;
  lesson: string;
  due: string;
  step: number;
  rating: "knew" | "again";
  at: number;
};
export type Version = { course: string; version: number; title: string; lessons: number; replaced: number };
export type Data = {
  tree: Category[];
  courses: Course[];
  slugs: string[];
  progress: Record<string, CourseProgress>;
  held: Record<string, unknown>;
  notes: Note[];
  marks: Mark[];
  udemy: Udemy[];
  paths: Path[];
  removed: Removed[];
  /** Whether the database has the study tables, versions and restore */ upgraded: boolean;
  objectives: Objective[];
  sessions: Session[];
  reviews: Review[];
  versions: Version[];
};
/** A change the database refused for good. Its text stays in this browser until the owner discards it. `loose`: only this page has it. */
export type Refused = { id: string; why: string; what?: string; text?: string; loose?: boolean };
export type State = {
  user?: User | null;
  data?: Data;
  loadFailed?: boolean;
  /** Changes are kept here but haven't reached the database: all of them, or some that failed while others went through */
  waiting?: "offline" | "some";
  /** ...and this browser can't keep them either */ volatile?: boolean;
  refused?: Refused[];
  /** What the sign-in still needs: a code from the authenticator app, or a new password after a recovery link */
  step?: "code" | "password";
  undo?: { text: string; run: () => Promise<void> };
};

let state: State = {},
  server: Rows | undefined,
  loadedAt = 0;
const ops = new Map<string, Op>(),
  subs = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  subs.forEach(f => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
/** The state as it is now, for code outside the screens */
export const peek = () => state;
export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const useData = () => useStore().data!;
export const dismissUndo = () => set({ undo: undefined });
export const offerUndo = (text: string, run: () => Promise<void>) => set({ undo: { text, run } });

/* Reading */

function view(rows: Rows): Data {
  const by = (a: any, b: any) => a.position - b.position || (a.id < b.id ? -1 : 1),
    ms = (s: string | null) => (s ? Date.parse(s) : undefined);
  const live = rows.categories.filter(c => !c.deleted_at).sort(by),
    tops = live.filter(c => !c.parent_id);
  const subsOf = (id: string) => live.filter(c => c.parent_id === id);
  const courses: Course[] = tops.flatMap(cat =>
    subsOf(cat.id).flatMap(sub =>
      rows.courses
        .filter(c => c.category_id === sub.id && !c.deleted_at)
        .sort(by)
        .map(c => ({
          ...c.manifest,
          id: c.slug,
          uuid: c.id,
          code: c.code,
          title: c.title,
          description: c.description,
          type: c.type,
          category: cat.title,
          subcategory: sub.title,
          categoryId: sub.id,
          position: c.position,
          folder: c.folder ?? undefined,
          version: c.content_version ?? 1,
          imported: ms(c.imported_at ?? null),
        })),
    ),
  );
  // Every course, also removed ones, so restoring brings its progress back
  const slug = new Map<string, string>(rows.courses.map(c => [c.id, c.slug])),
    shown = new Set(courses.map(c => c.uuid));
  const progress: Record<string, CourseProgress> = {};
  for (const s of rows.course_state)
    progress[slug.get(s.course_id)!] = {
      done: {},
      at: s.at_lesson ?? undefined,
      last: ms(s.last_studied),
      state: s.state ?? undefined,
    };
  for (const l of rows.lesson_progress)
    (progress[slug.get(l.course_id)!] ??= { done: {} }).done[l.lesson_id] = Date.parse(l.done_at);
  const item = (r: any, at: string) => ({
    course: slug.get(r.course_id)!,
    lesson: r.lesson_id as string,
    at: Date.parse(at),
  });
  const visible = (r: any) => shown.has(r.course_id);
  const upgraded = !!rows.course_versions && ADDED.every(t => rows[t]);
  return {
    upgraded,
    objectives: [...(rows.objectives ?? [])].sort(by),
    sessions: (rows.study_sessions ?? [])
      .filter(visible)
      .map(s => ({
        id: s.id,
        course: slug.get(s.course_id)!,
        from: Date.parse(s.started_at),
        to: Date.parse(s.ended_at),
      }))
      .sort((a, b) => b.from - a.from),
    reviews: (rows.reviews ?? []).filter(visible).map(r => ({
      course: slug.get(r.course_id)!,
      lesson: r.lesson_id,
      due: r.due_on,
      step: r.step,
      rating: r.rating,
      at: Date.parse(r.reviewed_at),
    })),
    versions: (rows.course_versions ?? [])
      .filter(visible)
      .map(v => ({
        course: slug.get(v.course_id)!,
        version: v.version,
        title: v.title,
        lessons: lessonsOf(v.manifest).length,
        replaced: Date.parse(v.replaced_at),
      }))
      .sort((a, b) => b.version - a.version),
    courses,
    progress,
    slugs: [...slug.values()],
    tree: tops.map(c => ({
      id: c.id,
      title: c.title,
      position: c.position,
      children: subsOf(c.id).map(s => ({
        id: s.id,
        title: s.title,
        position: s.position,
        courses: courses.filter(x => x.categoryId === s.id).map(x => x.id),
      })),
    })),
    held: Object.fromEntries((rows.held ?? []).map(h => [slug.get(h.course_id)!, h.state])),
    notes: rows.notes
      .filter(visible)
      .map(n => ({ ...item(n, n.updated_at), body: n.body }))
      .sort((a, b) => b.at - a.at),
    marks: rows.bookmarks
      .filter(visible)
      .map(b => item(b, b.created_at))
      .sort((a, b) => b.at - a.at),
    udemy: rows.udemy_courses
      .map(u => ({
        ...u,
        course: slug.get(u.course_id)!,
        links: rows.udemy_links.filter(l => l.udemy_id === u.id).sort(by),
      }))
      .sort(by),
    paths: rows.paths
      .map(p => ({
        ...p,
        courses: rows.path_courses
          .filter(x => x.path_id === p.id && shown.has(x.course_id))
          .sort((a, b) => a.position - b.position)
          .map(x => ({ uuid: x.course_id, id: slug.get(x.course_id)!, position: x.position })),
      }))
      .sort(by),
    removed: [
      ...rows.categories
        .filter(c => c.deleted_at)
        .map(c => ({ table: "categories" as const, id: c.id, name: c.title, at: Date.parse(c.deleted_at) })),
      ...rows.courses
        .filter(c => c.deleted_at)
        .map(c => ({ table: "courses" as const, id: c.id, name: c.code, at: Date.parse(c.deleted_at) })),
    ].sort((a, b) => b.at - a.at),
  };
}
const rebuild = () => {
  if (server) set({ data: view([...ops.values()].reduce(apply, server)) });
};

async function readTable(t: Table) {
  // The API returns at most 1,000 rows a time
  for (let out: any[] = []; ;) {
    let q = db.from(t).select("*");
    for (const k of KEYS[t].split(",")) q = q.order(k);
    const { data, error } = await q.range(out.length, out.length + 999);
    if (error && ADDED.includes(t) && ["PGRST205", "42P01"].includes(error.code)) return undefined;
    if (error) throw error;
    out = out.concat(data);
    if (data.length < 1000) return out;
  }
}
/** What was saved while each read under way was going on. Its answer may be from before that. */
const reads = new Set<Op[]>(),
  newest: Partial<Record<Table, number>> = {};
let turns = 0;
const land = (o: Op) => {
  server = apply(server!, o);
  reads.forEach(r => r.push(o));
};
/** Reads the given tables again, or everything. */
export async function reload(...tables: Table[]) {
  const meanwhile: Op[] = [];
  reads.add(meanwhile);
  try {
    await read(tables, meanwhile, ++turns);
  } finally {
    reads.delete(meanwhile);
  }
}
async function read(tables: Table[], meanwhile: Op[], turn: number) {
  const who = state.user?.id,
    all = !tables.length,
    list = all ? (Object.keys(KEYS) as Table[]) : tables;
  const got = await Promise.all(list.map(async t => [t, await readTable(t)] as const));
  if (state.user?.id !== who) return;
  // With an authenticator app switched on from another device, this sign-in reads nothing. That must not look like an empty library.
  if (all && !got.find(([t]) => t === "categories")![1]!.length && (await lockedOut())) {
    set({ step: "code" });
    return;
  }
  if (state.user?.id !== who) return;
  const fresh = got.filter(([t]) => (newest[t] ?? 0) < turn); // a later read may have been answered first
  for (const [t] of fresh) newest[t] = turn;
  server = meanwhile.reduce(apply, { ...server, ...Object.fromEntries(fresh) } as Rows);
  if (all) loadedAt = Date.now();
  rebuild();
}
export function load() {
  set({ loadFailed: false });
  reload().then(
    () => flush(),
    () => {
      if (!server) set({ loadFailed: true });
    },
  );
}

/* Saving study changes: shown at once, kept in this browser until the database confirms */

const PRE = () => `learning-lab-out:${state.user?.id}:`;
function keep(o: Op) {
  const k = opKey(o);
  ops.set(k, o);
  // One entry per change, so two tabs can't overwrite each other's queue
  try {
    localStorage.setItem(PRE() + k, JSON.stringify(o));
  } catch {
    set({ volatile: true });
  }
}
function drop(k: string) {
  ops.delete(k);
  try {
    localStorage.removeItem(PRE() + k);
  } catch {
    /* blocked: nothing was kept */
  }
  if (!ops.size && state.volatile) set({ volatile: false });
}
function restore() {
  ops.clear();
  try {
    for (const k of Object.keys(localStorage))
      if (k.startsWith(PRE()))
        try {
          const o: Op = JSON.parse(localStorage.getItem(k)!);
          ops.set(opKey(o), o);
        } catch {
          localStorage.removeItem(k);
        }
  } catch {
    /* storage blocked */
  }
}

const REFUSED = () => `learning-lab-refused:${state.user?.id}:`;
/** Takes a refused change out of the queue and keeps its text. The reason is for the owner. */
function refuse(k: string, o: Op, code: string) {
  const text = o.t === "notes" && !o.del ? String(o.row.body) : undefined;
  const why =
    code === "23503"
      ? "its course was deleted somewhere else"
      : text && [...text].length > 100_000
        ? "it is longer than the 100,000 characters a note can have"
        : code === "22P05" || code === "22021"
          ? "it has a character the database can't store"
          : `the database doesn't accept it (code ${code})`;
  const lesson = "lesson_id" in o.row ? o.row.lesson_id : undefined,
    course = state.data?.courses.find(c => c.uuid === o.row.course_id),
    title = course && lessonsOf(course).find(l => l.id === lesson)?.title;
  // The same id in every tab, so a change that two tabs held is kept once
  const r: Refused = {
    id: o.t === "notes" && !o.del ? `${k}:${o.row.updated_at}` : k,
    why,
    ...(text !== undefined && { text, what: [title, course?.code].filter(Boolean).join(", ") }),
  };
  drop(k); // first, because a full browser then has room again
  if (text !== undefined)
    try {
      localStorage.setItem(REFUSED() + r.id, JSON.stringify(r));
    } catch {
      r.loose = true;
    }
  set({ refused: [...(state.refused ?? []).filter(x => x.id !== r.id), r] });
  rebuild();
}
function refusedBefore(): Refused[] {
  const out: Refused[] = [];
  try {
    for (const k of Object.keys(localStorage))
      if (k.startsWith(REFUSED()))
        try {
          out.push(JSON.parse(localStorage.getItem(k)!));
        } catch {
          /* damaged: nothing to show */
        }
  } catch {
    /* storage blocked */
  }
  return out;
}
export function discard(...ids: string[]) {
  for (const id of ids)
    try {
      localStorage.removeItem(REFUSED() + id);
    } catch {
      /* blocked: nothing was kept */
    }
  set({ refused: state.refused?.filter(r => !ids.includes(r.id)) });
}

let timer = 0,
  busy: Promise<void> | undefined;
const later = (ms: number) => {
  clearTimeout(timer);
  timer = window.setTimeout(flush, ms);
};
/** Held results wait for the course's page, and study records for their tables. Neither may keep other changes back. */
const sendable = (o: Op) => o.t !== "held" && ((o.t !== "study_sessions" && o.t !== "reviews") || !!server?.[o.t]);
/** When a change last failed on its own. It waits its turn, without holding up the others. */
const failed = new WeakMap<Op, number>(),
  RETRY = 15000,
  resting = (o: Op) => Date.now() - (failed.get(o) ?? 0) < RETRY - 1000;
/** Not about one change: the sign-in has expired, or the database can't be reached. No code at all means there was no answer. */
const EVERY = /^(PGRST[03]|42501|08|53|57P)/;
export function flush(): Promise<void> {
  return (busy ??= (async () => {
    clearTimeout(timer);
    for (const [k, o] of [...ops]) {
      if (!state.user || state.step || !server || !sendable(o) || resting(o) || ops.get(k) !== o) continue; // a newer change to the same thing goes in the next round
      try {
        await send(k, o);
      } catch (e: any) {
        if (e?.code === "42501" && (await lockedOut().catch(() => false))) {
          set({ step: "code" });
          return;
        }
        if (ops.get(k) !== o) continue; // a newer change took its place, and is judged by itself
        // These codes mean it was refused for good, for example because the course is gone. Anything else can be tried again.
        // 42501 is "not allowed", which an expired sign-in also gives, so that change is kept
        if (/^(22|23|42(?!501))/.test(e?.code ?? "")) refuse(k, o, e.code);
        else if (e?.code && !EVERY.test(e.code)) failed.set(o, Date.now());
        // It may still be this change alone, so the others go first next time
        else {
          ops.delete(k);
          ops.set(k, o);
          set({ waiting: "offline" });
          later(RETRY);
          return;
        }
      }
    }
    const left = server && !state.step ? [...ops.values()].filter(sendable) : [],
      rest = left.some(resting);
    if (left.length) later(rest && left.every(resting) ? RETRY : 300);
    if (state.waiting !== (rest ? "some" : undefined)) set({ waiting: rest ? "some" : undefined });
  })().finally(() => {
    busy = undefined;
  }));
}
async function send(k: string, o: Op) {
  const done = (saved: Op) => {
    land(saved);
    if (ops.get(k) === o) drop(k);
  };
  if (o.t === "course_state") {
    const { revision, ...row } = o.row,
      next = { ...row, revision: revision + 1 };
    const q = revision
      ? db.from(o.t).update(next).eq("course_id", row.course_id).eq("revision", revision)
      : db.from(o.t).insert(next);
    const { data, error } = await q.select();
    if (error && error.code !== "23505") throw error;
    const now = ops.get(k) as { row: StateRow } | undefined;
    if (data?.length) {
      land({ t: o.t, row: data[0] });
      if (now === o) drop(k);
      else if (now) keep({ t: o.t, row: { ...now.row, revision: revision + 1 } });
      return;
    }
    // Another device saved first
    const cur = await db.from(o.t).select("*").eq("course_id", row.course_id).maybeSingle();
    if (cur.error) throw cur.error;
    if (cur.data) land({ t: o.t, row: cur.data });
    const r = rebase((ops.get(k) as { row: StateRow }).row, cur.data);
    keep({ t: o.t, row: r.next });
    if (r.held !== undefined) keep({ t: "held", row: { course_id: row.course_id, state: r.held } });
    rebuild();
    return;
  }
  if (o.t === "held") return;
  if (o.t === "notes") return sendNote(k, o as NoteOp, () => done(o));
  const gone = "del" in o && o.del,
    { data, error } = await (gone
      ? db.from(o.t).delete().match({ course_id: o.row.course_id, lesson_id: o.row.lesson_id }).select()
      : db
          .from(o.t)
          .upsert(o.row as any)
          .select());
  if (error) throw error;
  // Nothing deleted: it was gone already, or this sign-in may no longer see it
  if (gone && !data?.length && (await lockedOut())) throw { code: "42501" };
  done(o);
}
type NoteOp = Extract<Op, { del?: boolean }> & { t: "notes" };
/** Saves a note only over a text this browser knows. If another device wrote in the meantime, both texts are kept. */
async function sendNote(k: string, o: NoteOp, done: () => void) {
  if (ops.get(k) !== o) return; // replaced by a newer edit, which comes next
  const { course_id, lesson_id } = o.row,
    notes = () => db.from("notes"),
    first = !o.seen?.length && !o.del,
    at = o.row.updated_at as string;
  // The reply may be lost, and then the saved text is our own. They travel in the address, so only the first and the latest are kept
  if (!o.seen?.includes(at)) {
    const all = [...(o.seen ?? []), at];
    o.seen = all.length > 21 ? [all[0], ...all.slice(-20)] : all;
    keep(o);
  }
  const { data, error } = await (
    first
      ? notes().insert(o.row as any)
      : (o.del ? notes().delete() : notes().update(o.row as any))
          .match({ course_id, lesson_id })
          .in("updated_at", o.seen!)
  ).select();
  if (error && error.code !== "23505") throw error;
  if (data?.length) return done();
  const cur = await notes().select("*").match({ course_id, lesson_id }).maybeSingle();
  if (cur.error) throw cur.error;
  if (!cur.data) {
    // deleted elsewhere, or this sign-in may no longer see it
    if (o.del) {
      if (await lockedOut()) throw { code: "42501" };
      return done();
    }
    const again = await notes()
      .insert(o.row as any)
      .select();
    if (again.error?.code === "23505") return; // written just now, so the next try finds it
    if (again.error) throw again.error;
    return done();
  }
  land({ t: "notes", row: cur.data });
  if (ops.get(k) === o) {
    const body = o.del ? cur.data.body : bothNotes(cur.data.body, o.row.body as string);
    if (body === cur.data.body) drop(k);
    else
      keep({ t: "notes", row: { ...o.row, body, updated_at: new Date().toISOString() }, seen: [cur.data.updated_at] });
  }
  rebuild();
}
function change(list: Op[]) {
  list.forEach(keep);
  rebuild();
  if (state.waiting !== "offline") later(400);
}

const uuidOf = (slug: string) => server?.courses.find(c => c.slug === slug)?.id as string | undefined;
/** Counts this moment as studying the course. */
function now(id: string): Op[] {
  if (!state.data?.upgraded) return [];
  const s = session(state.data.sessions, id, Date.now());
  return [
    {
      t: "study_sessions",
      row: {
        id: s.id,
        course_id: uuidOf(id)!,
        started_at: new Date(s.from).toISOString(),
        ended_at: new Date(s.to).toISOString(),
      },
    },
  ];
}
export const getProgress = (id: string) => state.data?.progress[id] ?? EMPTY;
export function setProgress(
  id: string,
  edit: (p: CourseProgress) => CourseProgress,
  when: number | undefined = Date.now(),
) {
  const course_id = uuidOf(id),
    old = getProgress(id),
    p = edit(old);
  if (!course_id) return;
  const lessons = [...new Set([...Object.keys(old.done), ...Object.keys(p.done)])].filter(
    l => old.done[l] !== p.done[l] && (!p.done[l] || isTime(p.done[l])),
  );
  const prev = (ops.get(`course_state:${course_id}`) as { row: StateRow } | undefined)?.row,
    saved = server!.course_state.find(s => s.course_id === course_id);
  const last = when ?? undefined;
  change([
    ...lessons.map((l): Op => ({
      t: "lesson_progress",
      row: { course_id, lesson_id: l, ...(p.done[l] && { done_at: new Date(p.done[l]).toISOString() }) },
      del: !p.done[l],
    })),
    {
      t: "course_state",
      row: {
        revision: saved?.revision ?? 0,
        ...prev,
        course_id,
        at_lesson: p.at ?? null,
        last_studied: last ? new Date(last).toISOString() : null,
        ...(p.state !== old.state && { state: p.state ?? null }),
      },
    },
    ...(last && Math.abs(Date.now() - last) < 60000 ? now(id) : []), // progress brought in from a file isn't studying
  ]);
}
export const resetProgress = (id: string, s: unknown) => {
  mergedPractice(id);
  setProgress(id, () => ({ done: {}, state: s }), 0);
};
/** Practice results from elsewhere that the course's own page should merge with what is saved. */
export function holdPractice(id: string, s: unknown) {
  const course_id = uuidOf(id);
  if (course_id) change([{ t: "held", row: { course_id, state: s } }]);
}
export function mergedPractice(id: string) {
  drop(`held:${uuidOf(id)}`);
}

// No screen writes notes or bookmarks any more. The saved ones stay in the account and in backups, and changes still waiting in a browser are sent.
export function setNote(id: string, lesson_id: string, body: string) {
  const course_id = uuidOf(id);
  if (!course_id) return;
  const prev = ops.get(`notes:${course_id}:${lesson_id}`) as NoteOp | undefined,
    saved = server!.notes.find(n => n.course_id === course_id && n.lesson_id === lesson_id);
  change([
    {
      t: "notes",
      row: { course_id, lesson_id, body, updated_at: new Date().toISOString() },
      del: !body.trim(),
      seen: prev ? prev.seen : saved ? [saved.updated_at] : [],
    },
    ...now(id),
  ]);
}

export function setReview(id: string, lesson_id: string, r: { due: string; step: number; rating: "knew" | "again" }) {
  const course_id = uuidOf(id);
  if (course_id)
    change([
      {
        t: "reviews",
        row: {
          course_id,
          lesson_id,
          due_on: r.due,
          step: r.step,
          rating: r.rating,
          reviewed_at: new Date().toISOString(),
        },
      },
    ]);
}
/* Managing the library: waits for the database, and throws a readable message when it fails */

export async function save<T extends { error: any; data?: any }>(run: () => PromiseLike<T>, ...tables: Table[]) {
  const { error, data } = await run();
  if (error)
    throw new Error(
      error.code === "23505"
        ? "That already exists."
        : /^2/.test(error.code ?? "")
          ? "The database didn't accept that. Check each field."
          : "Not saved. Check your connection, then try again.",
    );
  await reload(...tables).catch(() => {
    throw new Error("Saved, but the page could not refresh. Reload it.");
  });
  return data;
}
/**
 * Runs a database function that does everything or nothing. `landed` finds out from fresh rows whether it did,
 * for when the reply was lost: then neither "it worked" nor "it failed" may be assumed.
 */
export async function commit(fn: string, args: object, landed: (rows: Rows) => boolean, undo: () => Promise<unknown>) {
  const { data, error } = await db.rpc(fn, args).then(
    r => r,
    e => ({ data: null, error: e }),
  );
  if (!error) {
    await reload().catch(() => {});
    return data;
  }
  if (error.code) {
    // the database answered, so nothing was changed
    await undo().catch(() => {});
    throw new Error(
      error.code === "PGRST202"
        ? "The database hasn't had its update yet, so this can't be used. The README says how to run it."
        : error.code === "40001"
          ? "A course was changed somewhere else in the meantime. Nothing was changed. Try again."
          : `The database refused this, so nothing was changed. (${error.code})`,
    );
  }
  try {
    await reload();
  } catch {
    throw new Error(
      "The connection was lost, so it isn't known whether this finished. Reload the page when you are online again. Running it again is safe.",
    );
  }
  if (landed(server!)) return null;
  await undo().catch(() => {});
  throw new Error("The connection was lost. Nothing was changed. Try again.");
}
export async function remove(r: Omit<Removed, "at">) {
  const mark = (v: string | null) => save(() => db.from(r.table).update({ deleted_at: v }).eq("id", r.id), r.table);
  await mark(new Date().toISOString());
  offerUndo(`${r.name} removed.`, () => mark(null));
}
export const putBack = (r: Removed) =>
  save(() => db.from(r.table).update({ deleted_at: null }).eq("id", r.id), r.table);
export async function deleteForever(r: Removed) {
  const inside =
    r.table === "courses"
      ? [r.id]
      : (() => {
          const cats = [r.id, ...server!.categories.filter(c => c.parent_id === r.id).map(c => c.id)];
          return server!.courses.filter(c => cats.includes(c.category_id)).map(c => c.id as string);
        })();
  // Files first: the database can't remove them, and a failure here still leaves the course to retry
  for (const id of inside) await clearFiles(id);
  await save(() => db.from(r.table).delete().eq("id", r.id));
}

/* Course files: private storage. {user}/{course}/..., or {user}/{course}/{folder}/... once a course has been imported again */

const bucket = () => db.storage.from("courses"),
  at = (uuid: string, path = "") => `${state.user!.id}/${uuid}${path && "/" + path}`;
const folderOf = (uuid: string) => server?.courses.find(c => c.id === uuid)?.folder as string | null | undefined;
const inFolder = (folder: string | null | undefined, path: string) => (folder ? `${folder}/${path}` : path);
const files = new Map<string, Promise<Blob>>();
export function getFile(uuid: string, path: string) {
  const k = at(uuid, inFolder(folderOf(uuid), path));
  let f = files.get(k);
  if (!f) {
    // Supabase keeps serving the old copy for a while after a save, whatever the browser asks for, so each download has its own address
    f = bucket()
      .download(k, { cacheNonce: crypto.randomUUID() })
      .then(({ data, error }) => {
        if (error) throw error;
        return data;
      });
    f.catch(() => files.delete(k));
    files.set(k, f);
  }
  return f;
}
/**
 * Saves a text over the one it was started from. When something else is stored by now, nothing is saved and that text comes back.
 * `base` is undefined when there was no text yet, and null when nobody knows what it was.
 * shortcut: a save from elsewhere between the check and the upload is still overwritten, because the file store can't do both at once. Needs file versions in the database.
 */
export async function saveText(
  uuid: string,
  path: string,
  text: string,
  base: string | undefined | null,
): Promise<{ other: string | undefined } | undefined> {
  const unread = new Error(
    "Not saved, because the stored text could not be read first. Check your connection, then try again. Your text is still here.",
  );
  const { data: row, error } = await db.from("courses").select("*").eq("id", uuid).maybeSingle();
  if (error || !row) throw unread;
  // Another device may have imported the course again, and then its files are somewhere else
  if (canon(row) !== canon(server?.courses.find(c => c.id === uuid)))
    await reload().catch(() => {
      throw unread;
    });
  files.delete(at(uuid, inFolder(folderOf(uuid), path)));
  const other = await getFile(uuid, path).then(
    b => b.text(),
    e => {
      if (isMissing(e)) return undefined;
      throw unread;
    },
  );
  if (other !== (base ?? undefined) && other !== text) return { other };
  await putFile(uuid, path, new Blob([text]));
}
export const isMissing = (e: any) => ["404", "NoSuchKey"].includes(e?.statusCode);
/** Writes to the course's current files, or to another folder of it. */
export async function putFile(uuid: string, path: string, body: Blob, folder = folderOf(uuid)) {
  const k = at(uuid, inFolder(folder, path));
  body = new Blob([body], { type: TYPES[path.split(".").pop()!.toLowerCase()] }); // the upload takes its type from the file itself
  const { error } = await bucket().upload(k, body, { upsert: true, cacheControl: "0" });
  if (error) throw new Error(`${path} was not saved. Check your connection, then try again.`);
  files.set(k, Promise.resolve(body));
}
async function listAll(dir: string, skip = false): Promise<string[]> {
  const all: { id: string | null; name: string }[] = [];
  // The list comes in pages
  for (;;) {
    const { data, error } = await bucket().list(dir, {
      limit: 1000,
      offset: all.length,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error("The course files could not be read. Check your connection, then try again.");
    all.push(...data);
    if (data.length < 1000) break;
  }
  return (
    await Promise.all(
      all
        .filter(f => !skip || !f.name.startsWith("@"))
        .map(f => (f.id ? [`${dir}/${f.name}`] : listAll(`${dir}/${f.name}`))),
    )
  ).flat();
}
/** The course's current files, without those of its earlier versions. */
export async function listFiles(uuid: string) {
  const folder = folderOf(uuid),
    dir = at(uuid, folder ?? "");
  return (await listAll(dir, !folder)).map(f => f.slice(dir.length + 1));
}
/** Deletes a course's files, or one folder of them. */
export async function clearFiles(uuid: string, folder = "") {
  const all = await listAll(at(uuid, folder));
  for (let i = 0; i < all.length; i += 1000) {
    const { error } = await bucket().remove(all.slice(i, i + 1000));
    if (error) throw new Error("The course files could not be deleted. Check your connection, then try again.");
  }
}
export async function removeFiles(uuid: string, paths: string[]) {
  const folder = folderOf(uuid);
  if (paths.length) await bucket().remove(paths.map(p => at(uuid, inFolder(folder, p))));
}
/** Runs a job for each item, a few at a time. */
export async function each<T>(list: T[], job: (x: T) => Promise<unknown>, atOnce = 6) {
  for (let i = 0; i < list.length; i += atOnce) await Promise.all(list.slice(i, i + atOnce).map(job));
}

export const hasUnsaved = () => [...ops.values()].some(sendable);
/** Sends what is waiting and reads everything again, so what follows starts from what is really saved. */
export async function settle() {
  await flush();
  await flush(); // the first may have been under way already
  if (hasUnsaved())
    throw new Error(
      "Some changes aren't saved online yet. Check your connection, wait for them to be sent, then try again.",
    );
  await reload().catch(() => {
    throw new Error("Your library could not be read. Check your connection, then try again.");
  });
  if (state.step) throw new Error("Enter the code from your authenticator app first, then try again.");
  files.clear(); // another device may have changed a text this one has already read
  if (!state.data!.upgraded)
    throw new Error("The database hasn't had its update yet, so this can't be used. The README says how to run it.");
  return snapshot();
}
/** Every saved row, with the changes still waiting on top. */
export const snapshot = (): Rows => [...ops.values()].reduce(apply, server!);

/* Session */

/** Whether the account has an authenticator app that this sign-in hasn't used yet. */
async function needsCode() {
  const { data, error } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return data.nextLevel === "aal2" && data.currentLevel !== "aal2";
}
/** The same, asked of the server. */
async function lockedOut() {
  const [level, list] = await Promise.all([db.auth.mfa.getAuthenticatorAssuranceLevel(), db.auth.mfa.listFactors()]);
  if (level.error ?? list.error) throw level.error ?? list.error;
  return level.data!.currentLevel !== "aal2" && list.data!.totp.length > 0;
}
/** Goes on with the sign-in. Nothing is read or sent before the second step: the database would answer with an empty library. */
export async function proceed() {
  const who = state.user?.id;
  if (!who) return;
  const code = await needsCode().catch(() => undefined);
  if (state.user?.id !== who) return;
  if (code === undefined) {
    set({ loadFailed: true });
    return;
  }
  if (code) {
    set({ step: "code" });
    return;
  }
  set({ step: recovering ? "password" : undefined });
  if (!recovering) load();
}
let recovering = false;
export const recovered = () => {
  recovering = false;
  return proceed();
};

db.auth.onAuthStateChange((event, session) => {
  const user = session?.user ?? null;
  if (event === "PASSWORD_RECOVERY") {
    recovering = true;
    if (state.user?.id === user?.id) {
      setTimeout(proceed);
      return;
    }
  }
  if (state.user !== undefined && state.user?.id === user?.id) return;
  if (!user) recovering = false;
  server = undefined;
  files.clear();
  state = { user };
  restore();
  set({ refused: refusedBefore() });
  if (user) setTimeout(proceed); // the client is locked while this callback runs
});
addEventListener("online", () => {
  flush();
});
document.addEventListener("visibilitychange", () => {
  if (!state.user || state.step) return;
  if (document.visibilityState === "hidden") flush();
  // Another device may have moved on
  else if (server && Date.now() - loadedAt > 60000) reload().catch(() => {});
});
