import { practised } from "./practice.ts";

export type Lesson = { id: string; title: string; file?: string };
export type Module = { id: string; title: string; weight?: [number, number]; lessons: Lesson[] };
/** The part of a course package's course.json that the library doesn't hold itself. */
export type Manifest = {
  modules: Module[];
  entry?: string;
  entryLabel?: string;
  objectives?: string[];
  prerequisites?: string[];
  source?: { label: string; url?: string; official: boolean; checked: string };
  /** The mock exams on its practice page, so that a study plan can make time for them */
  mock?: { name: string; minutes: number }[];
  /** When the owner last checked the lesson text against the source, and what they found */
  review?: { on: string; note?: string };
};
/** What of a course is kept in its manifest. An edit starts from this, so fields it doesn't know about survive. */
export const manifestFields = ({
  modules,
  entry,
  entryLabel,
  objectives,
  prerequisites,
  source,
  review,
  mock,
}: Manifest): Manifest => ({ modules, entry, entryLabel, objectives, prerequisites, source, review, mock });
/** `id` is the short name in addresses and never changes; `uuid` is the database key. */
export type Course = Manifest & {
  id: string;
  uuid: string;
  code: string;
  title: string;
  description: string;
  type: "standard" | "interactive";
  category: string;
  subcategory: string;
  categoryId: string;
  position: number;
  /** Where its files are, when it has been imported again, and which version of its content this is */
  folder?: string;
  version?: number;
  imported?: number;
};
export type Category = {
  id: string;
  title: string;
  position: number;
  children: { id: string; title: string; position: number; courses: string[] }[];
};
/** `at` is the lesson opened last, `last` the time a lesson was last opened or finished, or practice saved. */
export type CourseProgress = { done: Record<string, number>; at?: string; last?: number; state?: unknown };

export const EMPTY: CourseProgress = { done: {} };

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** Drops saved records that are damaged, so one bad entry can't stop the app. */
export const cleanProgress = (v: unknown) =>
  Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter(([, p]) => isObj(p) && isObj(p.done))) as Record<
    string,
    CourseProgress
  >;

export const lessonsOf = (c: { modules: Module[] }) => c.modules.flatMap(m => m.lessons);
export const hasNotes = (c: Course) => lessonsOf(c).some(l => l.file);
export const weightText = (w: [number, number]) => (w[0] === w[1] ? `${w[0]}%` : `${w[0]}–${w[1]}%`);
/** "20", "20%" or "15-20". Undefined when empty, null when it isn't a weight. */
export function parseWeight(s: string): [number, number] | undefined | null {
  if (!s.trim()) return undefined;
  const m = s.replaceAll("%", "").match(/^\s*(\d{1,3})\s*(?:[-–]\s*(\d{1,3})\s*)?$/);
  const w: [number, number] | null = m && [+m[1], +(m[2] ?? m[1])];
  return w && w[0] > 0 && w[0] <= w[1] && w[1] <= 100 ? w : null;
}

/** Relative width of a module's bar: the midpoint of its published range, or equal parts without weights. */
export const share = (m: Module) => (m.weight ? (m.weight[0] + m.weight[1]) / 2 : 1);

export function stats(c: Course, p: CourseProgress) {
  const all = lessonsOf(c);
  const done = all.filter(l => p.done[l.id]).length;
  // Resume where the reader was: that lesson if unfinished, then what follows it, then anything skipped
  const from = Math.max(
    0,
    all.findIndex(l => l.id === p.at),
  );
  const next = [...all.slice(from), ...all.slice(0, from)].find(l => !p.done[l.id]);
  const started = done > 0 || practised(p.state); // opening a lesson isn't enough
  const status =
    all.length > 0 && done === all.length
      ? "Completed"
      : started
        ? "In progress"
        : hasNotes(c)
          ? "Not started"
          : all.length
            ? "Outline only"
            : "Empty";
  return { total: all.length, done, next, started, status, ratio: all.length ? done / all.length : 0 };
}

export const moduleDone = (m: Module, p: CourseProgress) => m.lessons.filter(l => p.done[l.id]).length;

export type Sort = "library" | "recent" | "progress";
export function filterCourses(
  cs: Course[],
  progress: Record<string, CourseProgress>,
  q: string,
  categoryId: string,
  sort: Sort,
) {
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "");
  const words = plain(q).split(/\s+/).filter(Boolean);
  const out = cs.filter(c => {
    const hay = plain(`${c.code} ${c.title} ${c.description} ${c.category} ${c.subcategory}`);
    return (!categoryId || c.categoryId === categoryId) && words.every(w => hay.includes(w));
  });
  const p = (c: Course) => progress[c.id] ?? EMPTY;
  if (sort === "recent")
    out.sort((a, b) => +stats(b, p(b)).started - +stats(a, p(a)).started || (p(b).last ?? 0) - (p(a).last ?? 0)); // those only opened come after
  if (sort === "progress") out.sort((a, b) => stats(b, p(b)).ratio - stats(a, p(a)).ratio);
  return out;
}

export function studied(ts: number, now = new Date()) {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const n = Math.round((day(now) - day(new Date(ts))) / 864e5);
  return n <= 0
    ? "today"
    : n === 1
      ? "yesterday"
      : n < 7
        ? `${n} days ago`
        : new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** "30 December 2026", or nothing when it isn't a date. */
export const longDay = (s: string | undefined) => {
  const d = /^\d{4}-\d\d-\d\d$/.test(s ?? "") ? new Date(s + "T00:00") : undefined;
  return d && !Number.isNaN(+d)
    ? d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
    : "";
};
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
/** First free name: "sql", then "sql-2", "sql-3". */
export function freeId(base: string, taken: Iterable<string>) {
  const used = new Set(taken),
    b = slugify(base) || "item";
  for (let n = 1; ; n++) {
    const id = n === 1 ? b : `${b}-${n}`;
    if (!used.has(id)) return id;
  }
}
/** Position that puts item `i` one place up (-1) or down (1) without renumbering the others. Undefined at the ends. */
export function moved(list: { position: number }[], i: number, by: -1 | 1) {
  const near = list[i + by],
    far = list[i + 2 * by];
  return near && (far ? (near.position + far.position) / 2 : near.position + by);
}
export const lastPosition = (list: { position: number }[]) => Math.max(0, ...list.map(x => x.position)) + 1;

/** The front page of the Udemy course an address belongs to. Any other address comes back as it is. */
export function udemyCourseUrl(s: string) {
  const m = s.trim().match(/^https:\/\/(?:[\w-]+\.)*udemy\.com\/course\/[^/?#\s]+/i);
  return m ? m[0] + "/" : s.trim();
}
type Linked = { course: string; url: string; links: { target_id: string | null }[] };
/** Saved Udemy courses that can still be added to a lesson, each once: this course's own first, then those saved in other courses. */
export function udemyChoices<T extends Linked>(all: T[], course: string, lesson: string) {
  const seen = new Set<string>();
  return [...all.filter(u => u.course === course), ...all.filter(u => u.course !== course)].filter(u => {
    const k = udemyCourseUrl(u.url);
    return !seen.has(k) && (seen.add(k), u.course !== course || !u.links.some(l => l.target_id === lesson));
  });
}

/** What a course can hold, and the type each file is stored as. The file store accepts these types only (supabase/migrations). */
export const TYPES: Record<string, string> = {
  md: "text/markdown",
  html: "text/html",
  json: "application/json",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
};
export const MAX_FILE = 20 * 1024 * 1024;
/** Why a file of a package or backup can't be stored. Its name becomes part of an address, so nothing that could lead elsewhere gets through. */
export function badFile(path: string, size = 0): string | undefined {
  // The characters are the ones Supabase's file store accepts, without "?". Folders starting with @ hold a course's later versions.
  if (!/^[\w/!\-.*'() &$@=;:+,]+$/.test(path) || /(^|\/)\.{0,2}(\/|$)|^@/.test(path))
    return "its name has characters or parts that can't be used";
  if (!Object.hasOwn(TYPES, path.split(".").pop()!.toLowerCase())) return "its type isn't one a course can hold";
  if (size > MAX_FILE) return "it is larger than 20 MB";
}

const SAFE = /^(?!.*(^|\/)\.\.?(\/|$))[\w][\w ./-]*$/;
/** Reads a package's course.json. Throws a message the owner can act on. */
export function readPackage(raw: unknown, files: Set<string>) {
  const text = (v: unknown, name: string) => {
    if (typeof v !== "string" || !v.trim()) throw new Error(`course.json needs "${name}".`);
    return v.trim();
  };
  const list = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()) : undefined;
  const file = (v: unknown) => {
    if (typeof v !== "string" || !SAFE.test(v) || !files.has(v))
      throw new Error(`course.json names "${v}", but the package has no such file.`);
    return v;
  };
  if (!isObj(raw)) throw new Error("course.json isn't a course description.");
  const seen = new Set<string>();
  const id = (v: unknown, name: string) => {
    const s = text(v, name);
    if (seen.has(s)) throw new Error(`course.json uses the id "${s}" twice.`);
    seen.add(s);
    return s;
  };
  const modules = (Array.isArray(raw.modules) ? raw.modules : []).map((m: any): Module => {
    const w = m?.weight,
      ok = Array.isArray(w) && w.length === 2 && w.every(n => typeof n === "number" && n > 0 && n <= 100);
    return {
      id: id(m?.id, "id on every module"),
      title: text(m?.title, "title on every module"),
      ...(ok && { weight: [w[0], w[1]] as [number, number] }),
      lessons: (Array.isArray(m?.lessons) ? m.lessons : []).map((l: any): Lesson => ({
        id: id(l?.id, "id on every lesson"),
        title: text(l?.title, "title on every lesson"),
        ...(l.file && { file: file(l.file) }),
      })),
    };
  });
  const s = raw.source,
    type: Course["type"] = raw.type === "interactive" ? "interactive" : "standard";
  const mock = (Array.isArray(raw.mock) ? raw.mock : [])
    .filter(m => typeof m?.name === "string" && m.name.trim() && m.minutes > 0 && m.minutes <= 600)
    .slice(0, 10)
    .map(m => ({ name: m.name.trim().slice(0, 120), minutes: Number(m.minutes) }));
  const manifest: Manifest = {
    modules,
    ...(mock.length > 0 && { mock }),
    ...(type === "interactive" && { entry: file(raw.entry) }),
    ...(typeof raw.entryLabel === "string" && { entryLabel: raw.entryLabel }),
    ...(list(raw.objectives) && { objectives: list(raw.objectives) }),
    ...(list(raw.prerequisites) && { prerequisites: list(raw.prerequisites) }),
    ...(isObj(s) &&
      typeof s.label === "string" && {
        source: {
          label: s.label,
          ...(typeof s.url === "string" && /^https:\/\//.test(s.url) && { url: s.url }),
          official: s.official === true,
          checked: String(s.checked ?? ""),
        },
      }),
    ...(isObj(raw.review) &&
      longDay(String(raw.review.on)) && {
        review: {
          on: String(raw.review.on),
          ...(typeof raw.review.note === "string" &&
            raw.review.note.trim() && { note: raw.review.note.trim().slice(0, 500) }),
        },
      }),
  };
  return {
    slug: slugify(text(raw.id, "id")),
    code: text(raw.code, "code"),
    title: text(raw.title, "title"),
    description: typeof raw.description === "string" ? raw.description : "",
    type,
    manifest,
  };
}

export type Question = { text: string; options: { text: string; right: boolean }[]; why: string };
/** Questions split by blank lines: the question, then "- [x] right" and "- [ ] wrong" lines, then "> why". */
export function parseQuiz(src: string): Question[] {
  return src
    .split(/\n\s*\n/)
    .map(block => {
      const q: Question = { text: "", options: [], why: "" };
      for (const line of block
        .split("\n")
        .map(l => l.trim())
        .filter(Boolean)) {
        const o = line.match(/^[-*] \[([ xX])\] (.+)$/);
        if (o) q.options.push({ text: o[2], right: o[1] !== " " });
        else if (line.startsWith(">")) q.why += (q.why && " ") + line.slice(1).trim();
        else q.text += (q.text && " ") + line;
      }
      return q;
    })
    .filter(q => q.text && q.options.length);
}

/** Same content gives the same text, whatever order the database returned the keys in. */
export const canon = (v: unknown): string =>
  JSON.stringify(v, (_k, x) =>
    isObj(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x,
  ) ?? "";

/** Turns either kind of old save into course progress: this app before sign-in, or the original CCAO-F page. */
export function readOld(v: unknown): Record<string, CourseProgress> {
  if (isObj(v) && isObj(v.P)) {
    const read = isObj(v.P.read) ? v.P.read : {};
    return {
      "ccao-f": {
        done: Object.fromEntries(Object.entries(read).filter(([, t]) => typeof t === "number" && t > 0)) as Record<
          string,
          number
        >,
        state: { P: v.P, X: v.X },
      },
    };
  }
  return cleanProgress(v);
}

export type Draft = Omit<Module, "weight"> & { weight: string };
type Outline = {
  code: string;
  title: string;
  about: string;
  where: string;
  goals: string;
  before: string;
  mods: Draft[];
};
/** A kept outline draft. Lesson files come from the course: text may have been written since. */
export function readDraft(text: string | null, saved: Outline): Outline | null {
  if (!text) return null;
  const d = JSON.parse(text) as Outline,
    files = new Map(saved.mods.flatMap(m => m.lessons.map(l => [l.id, l.file] as const)));
  if (!Array.isArray(d.mods)) return null;
  const mods = d.mods.map(m => ({
    ...m,
    lessons: m.lessons.map(l => (files.get(l.id) ? { ...l, file: files.get(l.id) } : l)),
  }));
  return { ...saved, ...d, mods };
}

export type Activity = { course: Course; lesson: Lesson; done: boolean; at: number };
/** Lessons finished, and the lesson last opened in each course, newest first. */
export function activity(cs: Course[], progress: Record<string, CourseProgress>, limit: number): Activity[] {
  return cs
    .flatMap(course => {
      const p = progress[course.id] ?? EMPTY,
        all = lessonsOf(course),
        here = all.find(l => l.id === p.at);
      const rows = all
        .filter(l => p.done[l.id])
        .map((lesson): Activity => ({ course, lesson, done: true, at: p.done[lesson.id] }));
      if (here && p.last && !p.done[here.id]) rows.push({ course, lesson: here, done: false, at: p.last });
      return rows;
    })
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}
export type Finished = { course: Course; module?: Module; at: number };
/** Courses finished, and finished modules of the others, newest first. */
export function finished(cs: Course[], progress: Record<string, CourseProgress>): Finished[] {
  return cs
    .flatMap((course): Finished[] => {
      const { done } = progress[course.id] ?? EMPTY,
        when = (ls: Lesson[]) => Math.max(...ls.map(l => done[l.id]));
      const whole = (ls: Lesson[]) => ls.length > 0 && ls.every(l => done[l.id]),
        all = lessonsOf(course);
      return whole(all)
        ? [{ course, at: when(all) }]
        : course.modules.filter(m => whole(m.lessons)).map(module => ({ course, module, at: when(module.lessons) }));
    })
    .sort((a, b) => b.at - a.at);
}
/** Markdown plugin: a quote starting with [!TIP], [!WARNING], [!EXAMPLE] or [!IMPORTANT] becomes a callout of that kind. */
export const callouts = () => (tree: { children: any[] }) => {
  for (const q of tree.children) {
    const text = q.type === "blockquote" ? q.children[0]?.children?.[0] : undefined,
      m = text?.type === "text" && text.value.match(/^\[!(TIP|WARNING|EXAMPLE|IMPORTANT)\]\s*/);
    if (!m) continue;
    text.value = text.value.slice(m[0].length);
    q.data = { hProperties: { className: ["callout", m[1].toLowerCase()] } };
  }
};
