/** What studying changes: finished lessons, practice results, reviews and study sessions. */
import { EMPTY, type CourseProgress } from "../model.ts";
import { isTime } from "../practice.ts";
import { session } from "../revise.ts";
import type { Op, StateRow } from "../sync.ts";
import { drop } from "./queue.ts";
import { change, type NoteOp } from "./send.ts";
import { ops, server, state } from "./state.ts";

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
