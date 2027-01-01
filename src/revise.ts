/** When to look at a lesson again, which topics are weak, and what counts as one study session. */
import { isObj, lessonsOf, type Course, type CourseProgress, type Lesson } from "./model.ts";
import type { Review, Session } from "./store.ts";

const pad = (n: number) => String(n).padStart(2, "0");
/** The day it is where the owner is, as 2026-12-30 */
export const dayOf = (t: number | Date) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const plusDays = (day: string, n: number) => {
  const [y, m, d] = day.split("-").map(Number);
  return dayOf(new Date(y, m - 1, d + n));
};

/** Days until a lesson comes back, longer each time it was known */
export const GAPS = [3, 7, 21, 60, 120];
export const rate = (old: Review | undefined, rating: "knew" | "again", today: string) => {
  const step = rating === "knew" ? Math.min((old?.step ?? 0) + 1, GAPS.length - 1) : 0;
  return { rating, step, due: plusDays(today, rating === "knew" ? GAPS[step] : 1) };
};

export type Due = { course: Course; lesson: Lesson; due: string; review?: Review };
/** Finished lessons whose day has come, longest waiting first. */
export function dueLessons(
  courses: Course[],
  progress: Record<string, CourseProgress>,
  reviews: Review[],
  today: string,
): Due[] {
  const by = new Map(reviews.map(r => [r.course + "\n" + r.lesson, r]));
  return courses
    .flatMap(course =>
      lessonsOf(course).flatMap(lesson => {
        const done = progress[course.id]?.done[lesson.id];
        if (!done) return [];
        const review = by.get(course.id + "\n" + lesson.id),
          due = review?.due ?? plusDays(dayOf(done), GAPS[0]);
        return due <= today ? [{ course, lesson, due, review }] : [];
      }),
    )
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

export type Weak = { course: Course; lesson: Lesson; why: string };
/** Only from what the owner answered or said: practice questions, whose ids start with the lesson's id (s1-4), and "Need more work". */
export function weakTopics(courses: Course[], progress: Record<string, CourseProgress>, reviews: Review[]): Weak[] {
  const said = new Set(reviews.filter(r => r.rating === "again").map(r => r.course + "\n" + r.lesson));
  return courses
    .flatMap(course => {
      const state = progress[course.id]?.state,
        P = isObj(state) && isObj(state.P) ? state.P : {},
        tally = new Map<string, [right: number, all: number]>();
      for (const [id, a] of Object.entries(isObj(P.q) ? P.q : {})) {
        if (!Array.isArray(a) || !Number.isInteger(a[0]) || !Number.isInteger(a[1]) || a[0] < 0 || a[1] < 0) continue;
        const l = id.replace(/-[^-]*$/, ""),
          t = tally.get(l) ?? [0, 0];
        tally.set(l, [t[0] + a[0], t[1] + a[0] + a[1]]);
      }
      return lessonsOf(course).flatMap(lesson => {
        const [right, all] = tally.get(lesson.id) ?? [0, 0],
          low = all >= 4 && right / all < 0.7,
          told = said.has(course.id + "\n" + lesson.id);
        return low || told
          ? [
              {
                course,
                lesson,
                share: low ? right / all : 1,
                why: [low && `${right} of ${all} practice answers right`, told && "you said it needs more work"]
                  .filter(Boolean)
                  .join(", "),
              },
            ]
          : [];
      });
    })
    .sort((a, b) => a.share - b.share)
    .map(({ share: _, ...w }) => ({ ...w, why: w.why[0].toUpperCase() + w.why.slice(1) }));
}

const GAP = 30 * 60e3;
/** The session this moment belongs to: the last one, if it was the same course less than half an hour ago, or a new one. */
export function session(
  all: Session[],
  course: string,
  now: number,
  id = () => crypto.randomUUID() as string,
): Session {
  const last = all.reduce<Session | undefined>((a, s) => (!a || s.to > a.to ? s : a), undefined);
  return last && last.course === course && now >= last.from && now - last.to < GAP
    ? { ...last, to: Math.max(now, last.to) }
    : { id: id(), course, from: now, to: now };
}
