/** A course: its header, its tabs and the page for each address. The pages are in src/course/. */
import { lazy } from "react";
import { Link, NavLink, Route, Routes, useParams } from "react-router";
import { EMPTY } from "./model.ts";
import { useData } from "./store.ts";
import { Notice } from "./App.tsx";
import { Cheer } from "./course/Cheer.tsx";
import { Guide } from "./course/Guide.tsx";
import { LessonPage } from "./course/LessonPage.tsx";
import { Overview } from "./course/Overview.tsx";
import { Interactive } from "./course/PracticeFrame.tsx";

const EditCourse = lazy(() => import("./Manage.tsx").then(m => ({ default: m.EditCourse })));

export function CourseWorkspace() {
  const { id, "*": rest = "" } = useParams(),
    { courses, progress } = useData(),
    inLesson = rest.startsWith("l/");
  const course = courses.find(c => c.id === id);
  if (!course)
    return (
      <Notice title="Course not found">
        It may have been removed. <Link to="/library">Open the library</Link>
      </Notice>
    );
  const p = progress[course.id] ?? EMPTY,
    base = `/c/${course.id}`;
  return (
    <>
      <header className="cbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/library">{course.category}</Link>
            </li>
            <li>
              <Link to={`/library?${new URLSearchParams({ group: course.categoryId })}`}>{course.subcategory}</Link>
            </li>
            <li>{inLesson ? <Link to={base}>{course.code}</Link> : course.code}</li>
          </ol>
        </nav>
        <nav className="tabs" aria-label={course.code}>
          <NavLink to={base} end className={({ isActive }) => (isActive || inLesson ? "active" : "")}>
            Overview
          </NavLink>
          <NavLink to={`${base}/guide`}>Study guide</NavLink>
          {course.type === "interactive" && course.entry && (
            <NavLink to={`${base}/practice`}>{course.entryLabel ?? "Interactive"}</NavLink>
          )}
        </nav>
      </header>
      <Routes key={course.id}>
        <Route index element={<Overview course={course} p={p} />} />
        <Route path="guide" element={<Guide course={course} />} />
        <Route path="l/:lessonId" element={<LessonPage course={course} p={p} />} />
        <Route path="edit" element={<EditCourse />} />
        <Route path="practice" element={<Interactive course={course} />} />
        <Route
          path="*"
          element={
            <Notice title="Page not found">
              This course has no page at that address. <Link to={base}>Open {course.code}</Link>
            </Notice>
          }
        />
      </Routes>
      <Cheer course={course} />
    </>
  );
}
