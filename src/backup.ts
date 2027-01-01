/** Backup files: reading one, checking it, and working out what a restore would do. Pure, so it is tested without a database. */
import { badFile, canon, isObj, readPackage } from "./model.ts";
import { readPractice } from "./practice.ts";
import type { Rows } from "./sync.ts";

export const FORMAT = 2;
/** In the order they are added: whatever a row belongs to comes before it. */
export const KINDS = {
  categories: "Categories",
  courses: "Courses",
  lesson_progress: "Finished lessons",
  course_state: "Course progress and practice",
  notes: "Notes",
  bookmarks: "Bookmarks",
  udemy_courses: "Udemy courses",
  udemy_links: "Udemy lesson links",
  paths: "Learning paths",
  path_courses: "Courses in paths",
  objectives: "Objectives",
  study_sessions: "Study sessions",
  reviews: "Revision results",
} as const;
export type Kind = keyof typeof KINDS;
const kinds = Object.keys(KINDS) as Kind[];
type Row = Record<string, any>;
export type Files = Map<string, Uint8Array<ArrayBuffer>>;
export type Failed = { kind: Kind; name: string; why: string };
/** `files`: the files of each course in the backup, by its id there. */
export type Backup = {
  saved: string;
  rows: Record<Kind, Row[]>;
  files: Map<string, Files>;
  failed: Failed[];
  held: Row[];
};

export const sha256 = async (b: Uint8Array<ArrayBuffer>) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("");
export const courseDir = (c: Row) => `${c.deleted_at ? "removed" : "courses"}/${c.slug}/`;

/** The list of contents that goes in the zip beside the data. */
export async function manifestOf(rows: Rows, files: { path: string; body: Uint8Array<ArrayBuffer> }[], saved: string) {
  return {
    app: "learning-lab",
    format: FORMAT,
    saved,
    rows: Object.fromEntries(kinds.map(k => [k, rows[k]?.length ?? 0])),
    files: Object.fromEntries(await Promise.all(files.map(async f => [f.path, await sha256(f.body)]))),
  };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const text = (v: unknown, max: number, name: string, empty = false) => {
  if (typeof v !== "string" || v.length > max || (!empty && !v.trim()))
    throw new Error(`its ${name} is missing or too long`);
  return v;
};
const id = (v: unknown) => {
  if (typeof v !== "string" || !UUID.test(v)) throw new Error("its id isn't valid");
  return v.toLowerCase();
};
const num = (v: unknown) => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error("its position isn't a number");
  return v;
};
const time = (v: unknown) => {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  if (Number.isNaN(t)) throw new Error("its date isn't valid");
  return new Date(t).toISOString();
};
const day = (v: unknown) => {
  if (typeof v !== "string" || !/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v)))
    throw new Error("its date isn't valid");
  return v;
};
const maybe = <T>(v: unknown, f: (v: unknown) => T) => (v === null || v === undefined ? null : f(v));
const https = (v: unknown) => {
  const s = text(v, 2000, "address");
  if (!/^https:\/\//.test(s)) throw new Error("its address doesn't start with https://");
  return s;
};
const lesson = (r: Row) => ({ course_id: id(r.course_id), lesson_id: text(r.lesson_id, 200, "lesson") });

/** Each kind of row, checked field by field and with nothing else let through. */
const READ: Record<Kind, (r: Row, files: Files) => Row> = {
  categories: r => ({
    id: id(r.id),
    title: text(r.title, 120, "title"),
    parent_id: maybe(r.parent_id, id),
    position: num(r.position),
    deleted_at: maybe(r.deleted_at, time),
  }),
  courses: (r, files) => {
    // Checked by the same code as an import. A lesson whose file isn't in the backup comes back without text.
    const has = (l: any) => typeof l?.file !== "string" || files.has(l.file),
      m = isObj(r.manifest) ? r.manifest : {};
    const modules = (Array.isArray(m.modules) ? m.modules : []).map((x: any) => ({
      ...x,
      lessons: (Array.isArray(x?.lessons) ? x.lessons : []).map((l: any) => (has(l) ? l : { ...l, file: undefined })),
    }));
    const p = readPackage(
      {
        ...m,
        modules,
        id: r.slug,
        code: r.code,
        title: r.title,
        description: r.description,
        type: r.type === "interactive" && files.has(String(m.entry)) ? "interactive" : "standard",
      },
      new Set(files.keys()),
    );
    if (p.slug !== r.slug) throw new Error("its short name isn't valid");
    const hashes = isObj(r.hashes)
      ? Object.fromEntries(Object.entries(r.hashes).filter(([, h]) => typeof h === "string"))
      : null;
    return {
      id: id(r.id),
      category_id: id(r.category_id),
      slug: p.slug,
      code: text(p.code, 40, "code"),
      title: text(p.title, 200, "title"),
      description: p.description,
      type: p.type,
      manifest: p.manifest,
      position: num(r.position),
      deleted_at: maybe(r.deleted_at, time),
      hashes,
    };
  },
  lesson_progress: r => ({ ...lesson(r), done_at: time(r.done_at) }),
  course_state: r => {
    const state = maybe(r.state, readPractice);
    if (typeof state === "string") throw new Error(`its practice results can't be used: ${state}`);
    return {
      course_id: id(r.course_id),
      at_lesson: maybe(r.at_lesson, v => text(v, 200, "lesson")),
      last_studied: maybe(r.last_studied, time),
      state,
    };
  },
  notes: r => ({ ...lesson(r), body: text(r.body, 100000, "text", true), updated_at: time(r.updated_at) }),
  bookmarks: r => ({ ...lesson(r), created_at: time(r.created_at) }),
  udemy_courses: r => ({
    id: id(r.id),
    course_id: id(r.course_id),
    url: https(r.url),
    title: text(r.title, 300, "title"),
    instructor: text(r.instructor ?? "", 300, "instructor", true),
    thumbnail: maybe(r.thumbnail, https),
    position: num(r.position),
    done_at: maybe(r.done_at, time),
  }),
  udemy_links: r => ({
    id: id(r.id),
    udemy_id: id(r.udemy_id),
    target_id: maybe(r.target_id, v => text(v, 200, "lesson")),
    url: https(r.url),
    title: text(r.title, 300, "title"),
    position: num(r.position),
    done_at: maybe(r.done_at, time),
  }),
  paths: r => ({ id: id(r.id), title: text(r.title, 120, "title"), position: num(r.position) }),
  path_courses: r => ({ path_id: id(r.path_id), course_id: id(r.course_id), position: num(r.position) }),
  objectives: r => ({
    id: id(r.id),
    day: day(r.day),
    title: text(r.title, 200, "title"),
    position: num(r.position),
    done_at: maybe(r.done_at, time),
  }),
  study_sessions: r => {
    const s = { id: id(r.id), course_id: id(r.course_id), started_at: time(r.started_at), ended_at: time(r.ended_at) };
    if (s.ended_at < s.started_at) throw new Error("it ends before it starts");
    return s;
  },
  reviews: r => {
    if (!["knew", "again"].includes(r.rating) || !Number.isInteger(r.step) || r.step < 0 || r.step > 10)
      throw new Error("its result isn't valid");
    return { ...lesson(r), due_on: day(r.due_on), step: r.step, rating: r.rating, reviewed_at: time(r.reviewed_at) };
  },
};
/** What a row belongs to, and the words for when that is missing. */
const PARENT: Partial<Record<Kind, [column: string, of: Kind, what: string][]>> = {
  categories: [["parent_id", "categories", "category"]],
  courses: [["category_id", "categories", "category"]],
  udemy_links: [["udemy_id", "udemy_courses", "Udemy course"]],
  path_courses: [
    ["path_id", "paths", "path"],
    ["course_id", "courses", "course"],
  ],
  ...Object.fromEntries(
    (
      ["lesson_progress", "course_state", "notes", "bookmarks", "udemy_courses", "study_sessions", "reviews"] as const
    ).map(k => [k, [["course_id", "courses", "course"]]]),
  ),
};
const keyOf = (r: Row) => (r.id ?? [r.course_id, r.path_id, r.lesson_id].filter(Boolean).join(":")) as string;
/** A name the owner recognises. */
const label = (r: Row, courses: Map<string, string>) =>
  String(
    r.code ?? ([courses.get(r.course_id), r.title ?? r.lesson_id].filter(Boolean).join(", ") || r.day || "One record"),
  ).slice(0, 120);

/** Checks a backup before anything is restored. Throws when the file as a whole can't be trusted; single bad rows are listed in `failed`. */
export async function readBackup(zip: Files): Promise<Backup> {
  const at = [...zip.keys()].filter(p => /^([^/]+\/)?my-data\.json$/.test(p)).sort((a, b) => a.length - b.length)[0];
  if (!at) throw new Error("This isn't a Learning Lab backup: it has no my-data.json.");
  const root = at.slice(0, -"my-data.json".length),
    get = (p: string) => zip.get(root + p);
  const json = (p: string) => {
    let v: unknown;
    try {
      v = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(get(p)!));
    } catch {
      throw new Error(`This backup is damaged: ${p} can't be read.`);
    }
    if (!isObj(v)) throw new Error(`This backup is damaged: ${p} isn't in the expected form.`);
    return v;
  };
  const data = json("my-data.json"),
    list = get("backup.json") && json("backup.json"),
    format = list ? list.format : (data.format ?? 1);
  if (data.app !== "learning-lab" || (list && list.app !== "learning-lab"))
    throw new Error("This backup is from another app.");
  if (typeof format !== "number" || !Number.isInteger(format) || format < 1)
    throw new Error("This backup doesn't say which format it uses.");
  if (format > FORMAT)
    throw new Error(
      `This backup uses format ${format}, from a newer version of the app. This version reads up to format ${FORMAT}.`,
    );
  if (format > 1) {
    if (!list || !isObj(list.files) || !isObj(list.rows))
      throw new Error("This backup is damaged: its list of contents is missing.");
    for (const [p, sum] of Object.entries(list.files)) {
      const b = get(p);
      if (!b) throw new Error(`This backup is incomplete: ${p} is missing.`);
      if ((await sha256(b)) !== sum) throw new Error(`This backup is damaged: ${p} was changed after it was made.`);
    }
    for (const k of kinds)
      if (Array.isArray(data[k]) ? data[k].length !== list.rows[k] : list.rows[k])
        throw new Error(`This backup is damaged: some ${KINDS[k].toLowerCase()} are missing.`);
  }
  if (!Array.isArray(data.courses) || !Array.isArray(data.categories))
    throw new Error("This backup is damaged: it has no list of courses.");

  const rows = Object.fromEntries(kinds.map(k => [k, [] as Row[]])) as Record<Kind, Row[]>,
    failed: Failed[] = [],
    files = new Map<string, Files>(),
    names = new Map<string, string>();
  for (const kind of kinds) {
    const seen = new Set<string>(),
      slugs = new Set<string>(),
      known = Object.fromEntries((PARENT[kind] ?? []).map(([, of]) => [of, new Set(rows[of].map(r => r.id))]));
    const raw = (Array.isArray(data[kind]) ? data[kind] : []) as unknown[];
    // Main categories first, so the ones inside them find their parent
    for (const r of kind === "categories"
      ? [...raw].sort((a: any, b: any) => +!!a?.parent_id - +!!b?.parent_id)
      : raw) {
      const row = isObj(r) ? (r as Row) : {};
      try {
        const own: Files = new Map();
        if (kind === "courses") {
          const dir = root + courseDir(row);
          for (const [p, b] of zip)
            if (p.startsWith(dir) && p !== dir + "course.json") {
              const path = p.slice(dir.length),
                bad = badFile(path, b.length);
              if (bad) failed.push({ kind, name: `${row.code}, file ${path}`.slice(0, 120), why: bad });
              else own.set(path, b);
            }
        }
        const clean = READ[kind](row, own),
          key = keyOf(clean);
        if (seen.has(key) || (clean.slug && slugs.has(clean.slug))) throw new Error("it is listed twice");
        for (const [col, of, what] of PARENT[kind] ?? [])
          if (
            clean[col] !== null &&
            !(kind === "categories"
              ? rows.categories.some(c => c.id === clean[col] && !c.parent_id)
              : known[of].has(clean[col]))
          )
            throw new Error(`its ${what} isn't in the backup, or couldn't be used`);
        seen.add(key);
        if (clean.slug) slugs.add(clean.slug);
        if (kind === "courses") {
          files.set(clean.id, own);
          names.set(clean.id, clean.code);
        }
        rows[kind].push(clean);
      } catch (e: any) {
        failed.push({ kind, name: label(row, names), why: String(e.message).replace(/\.$/, "") });
      }
    }
  }
  const held = (Array.isArray(data.held) ? data.held : []).filter(
    (h: any) => names.has(h?.course_id) && typeof readPractice(h?.state) !== "string",
  ) as Row[];
  return {
    saved: typeof data.saved === "string" && !Number.isNaN(Date.parse(data.saved)) ? data.saved : "",
    rows,
    files,
    failed,
    held,
  };
}

/** add: new here. same: already here. kept: here but different, so what is here stays. */
export type Item = { kind: Kind; name: string; is: "add" | "same" | "kept"; why?: string };
/** `rows` have the ids they will get. `ids` leads from a course in the backup to the course here. */
export type Plan = {
  items: Item[];
  rows: Record<Kind, Row[]>;
  courses: { from: string; to: string; added: boolean }[];
};

const same = (a: Row, b: Row, cols: string[]) =>
  cols.every(c =>
    /(_at|_studied)$/.test(c)
      ? (a[c] ? Date.parse(a[c]) : 0) === (b[c] ? Date.parse(b[c]) : 0)
      : canon(a[c] ?? null) === canon(b[c] ?? null),
  );
/**
 * Compares a backup with what is here. A record already here always wins.
 * New records get new ids: the old ones may belong to another account in the same database, where this account can't see them.
 */
export function planRestore(b: Backup, here: Rows, newId: () => string = () => crypto.randomUUID()): Plan {
  const plan: Plan = {
    items: [],
    rows: Object.fromEntries(kinds.map(k => [k, [] as Row[]])) as Record<Kind, Row[]>,
    courses: [],
  };
  const map = Object.fromEntries(kinds.map(k => [k, new Map<string, string>()])) as Record<Kind, Map<string, string>>;
  const names = new Map(b.rows.courses.map(c => [c.id, c.code]));
  /** What makes a record the same one when its id is different */
  const twin: Partial<Record<Kind, (r: Row, x: Row) => boolean>> = {
    categories: (r, x) => !r.deleted_at && !x.deleted_at && x.title === r.title && x.parent_id === r.parent_id,
    courses: (r, x) => x.slug === r.slug,
    udemy_courses: (r, x) => x.course_id === r.course_id && x.url === r.url,
    udemy_links: (r, x) => x.udemy_id === r.udemy_id && x.target_id === r.target_id && x.url === r.url,
    paths: (r, x) => x.title === r.title,
    objectives: (r, x) => x.day === r.day && x.title === r.title,
    study_sessions: (r, x) => x.course_id === r.course_id && Date.parse(x.started_at) === Date.parse(r.started_at),
  };
  for (const kind of kinds) {
    const mine = here[kind] ?? [],
      used = new Set<Row>(),
      byKey = new Map(mine.map(x => [keyOf(x), x]));
    for (const old of b.rows[kind]) {
      const r = { ...old };
      for (const [col, of] of PARENT[kind] ?? []) if (r[col] !== null) r[col] = map[of].get(r[col])!;
      // A category taken out since the backup doesn't count as the same one, or its courses would come back hidden
      const byId = byKey.get(keyOf(r)),
        hit =
          byId && !used.has(byId) && !(kind === "categories" && byId.deleted_at && !r.deleted_at)
            ? byId
            : twin[kind] && mine.find(x => !used.has(x) && twin[kind]!(r, x));
      const name = label(old, names);
      if (hit) {
        used.add(hit);
        if (r.id) map[kind].set(old.id, hit.id);
        if (kind === "courses") plan.courses.push({ from: old.id, to: hit.id, added: false });
        if (kind === "course_state" && hit.state == null && r.state) {
          plan.rows[kind].push(r);
          plan.items.push({ kind, name, is: "add", why: "practice results" });
          continue;
        }
        const cols = Object.keys(r).filter(
          c => !["id", "hashes", "position", ...(PARENT[kind] ?? []).map(p => p[0])].includes(c),
        );
        plan.items.push({
          kind,
          name,
          ...(same(r, hit, cols)
            ? { is: "same" }
            : {
                is: "kept",
                why:
                  kind === "courses" && hit.deleted_at && !r.deleted_at
                    ? "it is under Removed in Settings, where you can put it back"
                    : undefined,
              }),
        });
      } else {
        if (r.id) {
          r.id = newId();
          map[kind].set(old.id, r.id);
        }
        if (kind === "courses") plan.courses.push({ from: old.id, to: r.id, added: true });
        plan.rows[kind].push(r);
        plan.items.push({ kind, name, is: "add" });
      }
    }
  }
  return plan;
}
