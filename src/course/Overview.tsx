/** A course's first page: what it covers, how far you are, and every lesson. */
import { Link } from "react-router";
import {
  hasNotes,
  lessonsOf,
  longDay,
  moduleDone,
  stats,
  studied,
  weightText,
  type Course,
  type CourseProgress,
} from "../model.ts";
import { UdemySection } from "../Udemy.tsx";
import { Icon, PageHead, Spark, Tick, WeightChart } from "../ui.tsx";
import { useTitle } from "../App.tsx";
import { cloth } from "../Book.tsx";
import { useData } from "../store.ts";
import { CourseMap } from "./CourseMap.tsx";

export function Overview({ course, p }: { course: Course; p: CourseProgress }) {
  useTitle(course.code);
  const s = stats(course, p),
    order = lessonsOf(course),
    notes = hasNotes(course),
    { tree } = useData(),
    aims = course.objectives || course.prerequisites || course.source || course.review;
  return (
    <div className="page overview" style={{ "--cloth": cloth(tree, course.categoryId) } as React.CSSProperties}>
      <PageHead title={course.title}>{course.description}</PageHead>
      <p className="facts">
        <b className="chip">{course.code}</b>
        <span>{course.subcategory}</span>
        {s.total > 0 && (
          <span>
            {s.total} {s.total === 1 ? "lesson" : "lessons"} in {course.modules.length}{" "}
            {course.modules.length === 1 ? "module" : "modules"}
          </span>
        )}
        <Link to={`/c/${course.id}/edit`}>Edit course</Link>
      </p>
      <section className="now panel" aria-labelledby="progress">
        <h2 id="progress">
          {!s.next && s.total > 0 && (
            <span className="medal">
              <Spark />
            </span>
          )}
          {s.next && s.started ? "Up next" : s.next ? "Start here" : s.total ? "Course finished" : "No lessons yet"}
        </h2>
        {s.next && <p className="upnext">{s.next.title}</p>}
        {s.total > 0 && (
          <>
            <div className="meter" aria-hidden="true">
              <b style={{ width: `${s.ratio * 100}%` }} />
            </div>
            <p className="soft">
              {s.next ? `${s.done} of ${s.total} lessons done` : `All ${s.total} lessons done`}
              {s.started && p.last && `. Last studied ${studied(p.last)}`}
            </p>
          </>
        )}
        <div className="act">
          {!notes && !s.started && course.source?.url && (
            <a className="btn" href={course.source.url} target="_blank" rel="noreferrer">
              Open the official guide
            </a>
          )}
          {s.next && (
            <Link className={notes || s.started ? "btn" : "btn two"} to={`/c/${course.id}/l/${s.next.id}`}>
              {s.started ? "Resume" : "Start"} lesson {order.indexOf(s.next) + 1}
              <span className="sr">: {s.next.title}</span>
            </Link>
          )}
          {!s.next &&
            s.total > 0 &&
            (course.entry ? (
              <Link className="btn" to={`/c/${course.id}/practice`}>
                Go to {(course.entryLabel ?? "practice").toLowerCase()}
              </Link>
            ) : (
              <Link className="btn" to={`/c/${course.id}/l/${order[0].id}`}>
                Review from lesson 1
              </Link>
            ))}
          {s.total > 0 && (
            <Link className="btn two" to={`/plan?course=${course.id}`}>
              Plan study time
            </Link>
          )}
          {!s.total && (
            <Link className="btn" to={`/c/${course.id}/edit`}>
              Add modules and lessons
            </Link>
          )}
        </div>
        {s.total > 0 && !notes && <p className="soft">Outline only. There are no lesson notes yet.</p>}
      </section>
      <div className="body-main">
        {course.modules.length > 0 && (
          <section>
            <header className="group">
              <h2>{course.modules.some(m => m.weight) ? "What the exam covers" : "Modules"}</h2>
            </header>
            <WeightChart course={course} progress={p} />
          </section>
        )}
        {s.total > 0 && <CourseMap course={course} p={p} />}
        {course.modules.map(m => {
          const d = moduleDone(m, p),
            whole = d > 0 && d === m.lessons.length;
          return (
            <section key={m.id}>
              <header className="group" id={m.id} tabIndex={-1}>
                <h2>{m.title}</h2>
                <span className="soft">
                  {m.weight && `${weightText(m.weight)} of the exam, `}
                  {whole ? (
                    <>
                      <Icon name="check" />
                      all {d} done
                    </>
                  ) : (
                    `${d} of ${m.lessons.length} done`
                  )}
                </span>
              </header>
              {m.lessons.length > 0 && (
                <ol className="lessons panel">
                  {m.lessons.map(l => {
                    const next = s.started && l === s.next;
                    return (
                      <li key={l.id}>
                        <Link className={next ? "next-up" : undefined} to={`/c/${course.id}/l/${l.id}`}>
                          <Tick on={!!p.done[l.id]} now={next} />
                          <span className="n">{order.indexOf(l) + 1}</span>
                          <b>{l.title}</b>
                          <span className={next ? "here" : "soft"}>
                            {p.done[l.id] ? "Done" : next ? "Up next" : ""}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
        <UdemySection course={course} />
      </div>
      {aims && (
        <div className="aims">
          {course.objectives && (
            <section>
              <h2>What you will learn</h2>
              <ul>
                {course.objectives.map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {course.prerequisites && (
            <section>
              <h2>Before you start</h2>
              <ul>
                {course.prerequisites.map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {course.source && (
            <section>
              <h2>Outline source</h2>
              <p className="soft">
                {course.source.url ? (
                  <a href={course.source.url} target="_blank" rel="noreferrer">
                    {course.source.label}
                  </a>
                ) : (
                  course.source.label
                )}
                {longDay(course.source.checked) && `, checked ${longDay(course.source.checked)}`}.
              </p>
            </section>
          )}
          {course.review && (
            <section>
              <h2>Text checked</h2>
              <p className="soft">
                {longDay(course.review.on)}
                {course.review.note && `. ${course.review.note}`}
              </p>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
