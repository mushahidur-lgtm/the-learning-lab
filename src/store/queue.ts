/** What this browser keeps until the database confirms it, and the changes that were refused for good. */
import { lessonsOf } from "../model.ts";
import { opKey, type Op } from "../sync.ts";
import { ops, rebuild, set, state } from "./state.ts";
import type { Refused } from "./types.ts";

const PRE = () => `learning-lab-out:${state.user?.id}:`;
export function keep(o: Op) {
  const k = opKey(o);
  ops.set(k, o);
  // One entry per change, so two tabs can't overwrite each other's queue
  try {
    localStorage.setItem(PRE() + k, JSON.stringify(o));
  } catch {
    set({ volatile: true });
  }
}
export function drop(k: string) {
  ops.delete(k);
  try {
    localStorage.removeItem(PRE() + k);
  } catch {
    /* blocked: nothing was kept */
  }
  if (!ops.size && state.volatile) set({ volatile: false });
}
export function restore() {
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
export function refuse(k: string, o: Op, code: string) {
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
export function refusedBefore(): Refused[] {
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
