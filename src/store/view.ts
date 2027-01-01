/** Turns the saved rows into what the screens show. */
import { lessonsOf, type Course, type CourseProgress } from "../model.ts";
import type { Rows } from "../sync.ts";
import { ADDED, type Data } from "./types.ts";

export function view(rows: Rows): Data {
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
