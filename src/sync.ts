import { isTime } from "./practice.ts";

/** Study changes waiting to be saved. Pure, so it can be tested without a database. */
export type StateRow = {
  course_id: string;
  at_lesson?: string | null;
  last_studied?: string | null;
  state?: unknown;
  revision: number;
};
export type Op =
  | {
      t: "lesson_progress" | "notes" | "bookmarks" | "reviews";
      row: { course_id: string; lesson_id: string; [k: string]: unknown };
      del?: boolean;
      /** For a note: when the texts it may replace were saved, which are the one it started from and its own tries. */ seen?: string[];
    }
  | { t: "study_sessions"; row: { id: string; course_id: string; started_at: string; ended_at: string } }
  /** `revision` is the saved version this change was made on. `state` is left out when practice didn't change. */
  | { t: "course_state"; row: StateRow }
  /** Practice results that met a newer version from another device. The course page merges them when it opens. */
  | { t: "held"; row: { course_id: string; state: unknown } };
export type Rows = Record<string, any[]>;

export const opKey = (o: Op) =>
  `${o.t}:${o.t === "study_sessions" ? o.row.id : o.row.course_id}${"lesson_id" in o.row ? ":" + o.row.lesson_id : ""}`;
const same = (a: any, b: any) => a.id === b.id && a.course_id === b.course_id && a.lesson_id === b.lesson_id;

/** The rows as they will look once the change is saved. */
export function apply(rows: Rows, o: Op): Rows {
  const list = rows[o.t] ?? [],
    rest = list.filter(r => !same(r, o.row));
  return { ...rows, [o.t]: "del" in o && o.del ? rest : [...rest, { ...list.find(r => same(r, o.row)), ...o.row }] };
}

/**
 * What to do when the saved course state has moved on since `mine` was made.
 * Lessons have their own rows, so only the resume point and practice results can clash.
 */
export function rebase(mine: StateRow, saved: StateRow | null): { next: StateRow; held?: unknown } {
  if (!saved) return { next: { ...mine, revision: 0 } };
  const newer = (mine.last_studied ?? "") >= (saved.last_studied ?? "") ? mine : saved;
  const next: StateRow = {
    course_id: mine.course_id,
    at_lesson: newer.at_lesson,
    last_studied: newer.last_studied,
    revision: saved.revision,
  };
  if (mine.state === undefined) return { next };
  return saved.state == null ? { next: { ...next, state: mine.state } } : { next, held: mine.state };
}

/** One note from two that were written apart. Nothing is lost, and a text that is already in the other isn't repeated. */
export function bothNotes(saved: string, mine: string) {
  // shortcut: over 100,000 letters together the database refuses it, and the app keeps the text until the owner copies or discards it.
  return mine.includes(saved)
    ? mine
    : saved.includes(mine)
      ? saved
      : `${saved}\n\n--- Also written on another device ---\n\n${mine}`;
}

export type Lessons = Record<string, number>;
/**
 * Finished lessons after an interactive page saves. `read` is the page's own list, `known` what it was already given or had saved.
 * The page may be out of date, so its list only adds: a missing lesson stays, and one marked not done elsewhere doesn't come back.
 */
export function afterSave(done: Lessons, read: unknown, known: Lessons, ids: Set<string>): Lessons {
  const valid = Object.fromEntries(
    Object.entries(read && typeof read === "object" ? read : {}).filter(([k, v]) => ids.has(k) && isTime(v)),
  );
  return { ...unseen(valid, known), ...done };
}
/** Lessons the page hasn't been given yet. */
export function unseen(done: Lessons, known: Lessons): Lessons {
  return Object.fromEntries(Object.entries(done).filter(([k, v]) => known[k] !== v));
}
