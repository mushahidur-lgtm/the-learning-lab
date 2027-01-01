/** The tables, and what the screens get from them. */
import type { User } from "@supabase/supabase-js";
import type { Category, Course, CourseProgress } from "../model.ts";

export const KEYS = {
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
export const ADDED: Table[] = ["course_versions", "objectives", "study_sessions", "reviews"];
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
