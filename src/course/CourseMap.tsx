/** The course map on the overview. */
import { useState } from "react";
import { Link } from "react-router";
import { lessonsOf, stats, type Course, type CourseProgress, type Lesson } from "../model.ts";
import { useDue } from "../Revision.tsx";

/** The whole course as one path: a stretch for each module, a stop for each lesson. */
export function CourseMap({ course, p }: { course: Course; p: CourseProgress }) {
  const order = lessonsOf(course),
    { next } = stats(course, p),
    due = new Set(
      useDue()
        .filter(d => d.course === course)
        .map(d => d.lesson),
    ),
    [at, look] = useState<Lesson>();
  return (
    <section aria-labelledby="map" onMouseLeave={() => look(undefined)} onBlur={() => look(undefined)}>
      <header className="group">
        <h2 id="map">Course map</h2>
      </header>
      <ol className="map">
        {course.modules
          .filter(m => m.lessons.length)
          .map(m => (
            <li key={m.id}>
              <ol aria-label={m.title}>
                {m.lessons.map(l => {
                  const n = order.indexOf(l) + 1,
                    done = !!p.done[l.id];
                  return (
                    <li key={l.id} className={done ? "done" : undefined}>
                      <Link
                        className={l === next ? "stop next" : "stop"}
                        to={`/c/${course.id}/l/${l.id}`}
                        onMouseEnter={() => look(l)}
                        onFocus={() => look(l)}
                      >
                        <span aria-hidden="true">{n}</span>
                        <span className="sr">
                          Lesson {n}: {l.title}
                          {done && ", done"}
                          {l === next && ", up next"}
                          {due.has(l) && ", due for revision"}
                        </span>
                        {due.has(l) && <i />}
                      </Link>
                    </li>
                  );
                })}
              </ol>
              <p>{m.title}</p>
            </li>
          ))}
      </ol>
      <p className="soft legend" aria-hidden="true">
        {at
          ? `${order.indexOf(at) + 1}. ${at.title}`
          : `Filled stops are done.${next ? " The ring is your next lesson." : ""}${due.size ? " A gold dot means due for revision." : ""}`}
      </p>
    </section>
  );
}
