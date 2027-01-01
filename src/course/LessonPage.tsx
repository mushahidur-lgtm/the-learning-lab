/** One lesson, with the course's contents beside it. */
import type { Finished } from "./Cheer.tsx";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router";
import {
  lessonsOf,
  manifestFields,
  moduleDone,
  slugify,
  stats,
  studied,
  weightText,
  type Course,
  type CourseProgress,
  type Manifest,
} from "../model.ts";
import { db } from "../db.ts";
import { peek, save, setProgress } from "../store.ts";
import { UdemyForLesson } from "../Udemy.tsx";
import { Rate, useDue } from "../Revision.tsx";
import { Drawer, Icon, Tick, useDrawer, useMedia } from "../ui.tsx";
import { Notice, useTitle } from "../App.tsx";
import { LoadState, Prose, Toc, useText } from "./CourseText.tsx";
import { EditText } from "./EditText.tsx";

const Outline = ({
  course,
  p,
  current,
  inDrawer,
}: {
  course: Course;
  p: CourseProgress;
  current: string;
  inDrawer?: boolean;
}) => (
  <nav className="outline" aria-label="Course contents">
    <p className="ocode">
      {course.title}
      <span className="soft">
        {stats(course, p).done} of {stats(course, p).total} done
      </span>
    </p>
    {course.modules.map(m => (
      <details key={m.id} open={m.lessons.some(l => l.id === current) || undefined}>
        <summary>
          <Icon name="right" />
          <span>{m.title}</span>
          <span className="count">
            {moduleDone(m, p)}/{m.lessons.length}
          </span>
        </summary>
        <ul>
          {m.lessons.map(l => (
            <li key={l.id}>
              <NavLink to={`/c/${course.id}/l/${l.id}`} replace={inDrawer}>
                <Tick on={!!p.done[l.id]} now={l.id === current} />
                <span>{l.title}</span>
                {p.done[l.id] && <span className="sr">, done</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </details>
    ))}
  </nav>
);

export function LessonPage({ course, p }: { course: Course; p: CourseProgress }) {
  const { lessonId = "" } = useParams(),
    go = useNavigate();
  const small = useMedia("(max-width:900px)"),
    [contents, showContents, closeContents] = useDrawer("contents");
  const finished = (useLocation().state as { finished?: string } | null)?.finished,
    main = useRef<HTMLButtonElement>(null);
  const all = lessonsOf(course),
    i = all.findIndex(l => l.id === lessonId),
    lesson = all[i];
  const mod = course.modules.find(m => m.lessons.includes(lesson));
  const t = useText(course, lesson?.file),
    [writing, write] = useState(""),
    due = useDue();
  useTitle(lesson ? `${lesson.title}, ${course.code}` : "Lesson not found");
  const here = lesson?.file && lesson.id; // opening an empty outline lesson isn't studying
  useEffect(() => {
    if (here) setProgress(course.id, x => ({ ...x, at: here }));
  }, [course.id, here]);
  if (!lesson || !mod)
    return (
      <Notice title="Lesson not found">
        It may have been renamed. <Link to={`/c/${course.id}`}>Open {course.code}</Link>
      </Notice>
    );

  const prev = all[i - 1],
    next = all[i + 1],
    done = !!p.done[lesson.id],
    to = (id: string) => `/c/${course.id}/l/${id}`;
  const mark = (on: boolean) =>
    setProgress(course.id, x => {
      const d = { ...x.done };
      if (on) d[lesson.id] = Date.now();
      else delete d[lesson.id];
      return { ...x, done: d };
    });
  const last = !done && moduleDone(mod, p) === mod.lessons.length - 1;
  const forward = () => {
    const whole = !done && all.every(l => l === lesson || p.done[l.id]);
    if (!done) mark(true);
    go(next ? to(next.id) : `/c/${course.id}`, {
      state: done
        ? null
        : {
            cheer: { lesson: i + 1, module: last, course: whole } satisfies Finished,
            ...(last && {
              finished: `${mod.title} complete${mod.weight ? `, ${weightText(mod.weight)} of the exam` : ""}.`,
            }),
          },
    });
  };
  const file = lesson.file ?? `lessons/${slugify(lesson.id) || i}.md`;
  const addFile = () =>
    save(() => {
      const now = peek().data!.courses.find(c => c.uuid === course.uuid) ?? course; // read again while the text was compared
      const manifest: Manifest = {
        ...manifestFields(now),
        modules: now.modules.map(m => ({
          ...m,
          lessons: m.lessons.map(l => (l.id === lesson.id ? { ...l, file } : l)),
        })),
      };
      return db.from("courses").update({ manifest }).eq("id", course.uuid);
    }, "courses");
  const forwardLabel = done
    ? next
      ? "Next lesson"
      : "Back to overview"
    : next
      ? "Mark done and continue"
      : "Mark done and finish";

  return (
    <div className="study">
      {!small && <Outline key={mod.id} course={course} p={p} current={lesson.id} />}
      <div className="reader">
        <div className="page read">
          <article>
            <h1 className="ltitle">{lesson.title}</h1>
            <p className="meta soft">
              {mod.title}, lesson {i + 1} of {all.length}
            </p>
            <p className="actions">
              {writing !== lesson.id && (!lesson.file || t.text !== undefined) && (
                <button className="bare" onClick={() => write(lesson.id)}>
                  <Icon name="edit" />
                  {lesson.file ? "Edit text" : "Write this lesson"}
                </button>
              )}
            </p>
            {finished && (
              <p className="finished" role="status">
                <Icon name="check" />
                {finished}
              </p>
            )}
            {writing === lesson.id ? (
              <EditText
                key={"edit-" + lesson.id}
                course={course}
                path={file}
                text={t.text}
                after={lesson.file ? undefined : addFile}
                onDone={() => {
                  write("");
                  t.retry();
                }}
              />
            ) : lesson.file ? (
              t.text === undefined ? (
                <LoadState {...t} />
              ) : (
                <Prose text={t.text} course={course} dir={file.replace(/[^/]*$/, "")} />
              )
            ) : (
              <div className="prose">
                <p>
                  This lesson has no text yet.
                  {course.source?.official && " It is a skill named in the official exam outline."}
                </p>
                {course.source?.url && (
                  <p>
                    <a href={course.source.url} target="_blank" rel="noreferrer">
                      Read it in the {course.source.label}
                    </a>
                  </p>
                )}
                <p>If you study it somewhere else, you can still mark it done here.</p>
              </div>
            )}
            {course.type === "interactive" && course.entry && (
              <p className="drill">
                <Link className="btn two" to={`/c/${course.id}/practice?lesson=${lesson.id}`}>
                  Practise this lesson
                </Link>
              </p>
            )}
            <UdemyForLesson key={lesson.id} course={course} mod={mod} lesson={lesson} />
            {done && (
              <p className="isdone">
                <Tick on />
                <span>
                  Done <span className="soft">{studied(p.done[lesson.id])}</span>
                </span>{" "}
                <button
                  className="btn two"
                  onClick={() => {
                    mark(false);
                    main.current?.focus();
                  }}
                >
                  Mark as not done
                </button>
              </p>
            )}
            {due.some(d => d.course === course && d.lesson === lesson) && (
              <div className="isdone" role="group" aria-label="Revision">
                <span>Due for revision. How well did you remember it?</span> <Rate course={course} lesson={lesson} />
              </div>
            )}
            <footer className="pn">
              {prev ? (
                <Link className="prev" to={to(prev.id)}>
                  <span className="way">
                    <Icon name="left" />
                    Previous
                  </span>
                  <span className="soft">{prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {small && (
                <button className="contents" aria-haspopup="dialog" onClick={showContents}>
                  <Icon name="list" />
                  Contents
                </button>
              )}
              {!done && next && (
                <Link className="next" to={to(next.id)}>
                  {small ? "Skip" : "Skip for now"}
                </Link>
              )}
              <button ref={main} className="btn" aria-label={small ? forwardLabel : undefined} onClick={forward}>
                {small ? (done ? (next ? "Next" : "Overview") : "Done") : forwardLabel}
              </button>
            </footer>
          </article>
          <Toc text={t.text} />
        </div>
      </div>
      {small && (
        <Drawer open={contents} onClose={closeContents} label="Course contents" side="bottom">
          <Outline course={course} p={p} current={lesson.id} inDrawer />
        </Drawer>
      )}
    </div>
  );
}
