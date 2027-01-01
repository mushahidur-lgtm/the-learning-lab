import { isValidElement, lazy, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import Markdown from "react-markdown";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { savedTheme, withTheme } from "./theme.ts";
import { headingsOf, plugins } from "./headings.ts";
import {
  canon,
  EMPTY,
  hasNotes,
  lessonsOf,
  longDay,
  moduleDone,
  slugify,
  manifestFields,
  stats,
  studied,
  weightText,
  type Course,
  type CourseProgress,
  type Lesson,
  type Manifest,
} from "./model.ts";
import { db } from "./db.ts";
import { afterSave, bothNotes, unseen, type Lessons } from "./sync.ts";
import { emptied, framed, readMessage, type Practice } from "./practice.ts";
import interFile from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import {
  getFile,
  getProgress,
  isMissing,
  mergedPractice,
  offerUndo,
  peek,
  resetProgress,
  save,
  saveText,
  setProgress,
  useData,
} from "./store.ts";
import { Confirm, Field, submit, useAction } from "./forms.tsx";
import { UdemyForLesson, UdemySection } from "./Udemy.tsx";
import { Rate, useDue } from "./Revision.tsx";
import { Quiz } from "./Quiz.tsx";
import { Drawer, Icon, jump, PageHead, Tick, useDrawer, useMedia, WeightChart } from "./ui.tsx";
import { Notice, useTitle } from "./App.tsx";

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
    </>
  );
}

function Overview({ course, p }: { course: Course; p: CourseProgress }) {
  useTitle(course.code);
  const s = stats(course, p),
    order = lessonsOf(course),
    notes = hasNotes(course),
    aims = course.objectives || course.prerequisites || course.source || course.review;
  return (
    <div className="page overview">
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
              <Icon name="award" />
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

/** The whole course as one path: a stretch for each module, a stop for each lesson. */
function CourseMap({ course, p }: { course: Course; p: CourseProgress }) {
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

function Prose({ text, course, dir = "" }: { text: string; course: Course; dir?: string }) {
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={plugins()}
        components={{
          blockquote: ({ children, className }) => {
            const kind = (["tip", "warning", "example", "important"] as const).find(k =>
              className?.split(" ").includes(k),
            );
            return kind ? (
              <div className={className} role="note">
                <p className="kind">
                  <Icon name={kind} />
                  {kind[0].toUpperCase() + kind.slice(1)}
                </p>
                {children}
              </div>
            ) : (
              <blockquote>{children}</blockquote>
            );
          },
          h2: ({ children, id }) => (
            <h2 id={id} tabIndex={-1}>
              {children}
            </h2>
          ),
          a: ({ href, children }) =>
            /^https?:/.test(href ?? "") ? (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ) : (
              <a href={href}>{children}</a>
            ),
          img: ({ src, alt }) =>
            typeof src !== "string" ? null : /^https?:/.test(src) ? (
              <img src={src} alt={alt ?? ""} loading="lazy" />
            ) : (
              <PackageImage course={course} path={new URL(src, `http://x/${dir}`).pathname.slice(1)} alt={alt ?? ""} />
            ),
          pre: ({ children }) => {
            const code = isValidElement(children)
              ? (children as ReactElement<{ className?: string; children?: unknown }>).props
              : undefined;
            return code?.className === "language-quiz" ? (
              <Quiz text={String(code.children)} />
            ) : (
              <pre tabIndex={0}>{children}</pre>
            );
          },
          table: ({ children }) => (
            <div className="scroll" role="region" aria-label="Table" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
          thead: ({ children, node }) =>
            node?.children.some(
              r => r.type === "element" && r.children.some(c => c.type === "element" && c.children.length),
            ) ? (
              <thead>{children}</thead>
            ) : null,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

function PackageImage({ course, path, alt }: { course: Course; path: string; alt: string }) {
  const [src, set] = useState("");
  useEffect(() => {
    let url = "",
      live = true;
    getFile(course.uuid, decodeURIComponent(path)).then(
      b => {
        if (live) set((url = URL.createObjectURL(b)));
      },
      () => {},
    );
    return () => {
      live = false;
      URL.revokeObjectURL(url);
    };
  }, [course.uuid, course.folder, path]);
  return src ? <img src={src} alt={alt} /> : <span className="soft">{alt}</span>;
}

type Text = { key?: string; text?: string; failed?: boolean; missing?: boolean };
function useText(course: Course | undefined, path: string | undefined) {
  const uuid = course?.uuid,
    url = path && `${uuid}/${course?.folder ?? ""}/${path}`;
  const [s, set] = useState<Text>({});
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!uuid || !path) return;
    let live = true;
    getFile(uuid, path)
      .then(b => b.text())
      .then(
        text => live && set({ key: url, text }),
        e => live && set({ key: url, failed: true, missing: isMissing(e) }),
      );
    return () => {
      live = false;
    };
  }, [uuid, path, url, tries]);
  return {
    ...((s.key === url ? s : {}) as Text),
    retry: () => {
      set({});
      setTries(n => n + 1);
    },
  };
}
const LoadState = ({ failed, retry }: { failed?: boolean; retry: () => void }) =>
  failed ? (
    <p role="alert">
      This text did not load.{" "}
      <button className="btn two" onClick={retry}>
        Try again
      </button>
    </p>
  ) : (
    <p className="soft loading" role="status">
      Loading
    </p>
  );

const Toc = ({ text }: { text?: string }) => {
  const heads = useMemo(() => headingsOf(text ?? ""), [text]);
  return heads.length < 2 ? null : (
    <nav className="toc" aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {heads.map(h => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={e => {
                e.preventDefault();
                jump(h.id);
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

function Guide({ course }: { course: Course }) {
  useTitle(`${course.code} study guide`);
  const t = useText(course, "README.md"),
    [editing, edit] = useState(false);
  return (
    <div className="reader">
      <div className="page read">
        <article>
          <h1 className="ltitle">{course.code} study guide</h1>
          {editing ? (
            <EditText
              course={course}
              path="README.md"
              text={t.text}
              onDone={() => {
                edit(false);
                t.retry();
              }}
            />
          ) : t.missing ? (
            <p className="prose">
              There is no study guide yet.{" "}
              <button className="btn two" onClick={() => edit(true)}>
                Write one
              </button>
            </p>
          ) : t.text === undefined ? (
            <LoadState {...t} />
          ) : (
            <>
              <Prose text={t.text} course={course} />
              <p className="drill">
                <button className="btn two" onClick={() => edit(true)}>
                  Edit text
                </button>
              </p>
            </>
          )}
        </article>
        <Toc text={t.text} />
      </div>
    </div>
  );
}

/** Writes Markdown back into the course's files. The draft survives leaving the page. */
function EditText({
  course,
  path,
  text,
  onDone,
  after,
}: {
  course: Course;
  path: string;
  text?: string;
  onDone: () => void;
  after?: () => Promise<unknown>;
}) {
  const key = `learning-lab-draft:${course.uuid}:${path}`,
    act = useAction(),
    box = useRef<HTMLDivElement>(null),
    told = useRef<HTMLParagraphElement>(null);
  const [draft] = useState(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });
  /** The text this edit started from: none yet, or null when a kept draft doesn't say */
  const [base, setBase] = useState<string | undefined | null>(() => {
    if (draft === null) return text;
    try {
      const [b] = JSON.parse(localStorage.getItem(key + ":start")!);
      return b ?? undefined;
    } catch {
      return null;
    }
  });
  const [v, setV] = useState(draft ?? text ?? ""),
    [clash, setClash] = useState<{ other: string | undefined }>(),
    [both, setBoth] = useState(false);
  const keep = (s: string, from: typeof base) => {
    try {
      if (from !== null) localStorage.setItem(key + ":start", JSON.stringify([from]));
      localStorage.setItem(key, s);
    } catch {
      /* no draft kept */
    }
  };
  const type = (s: string) => {
    setV(s);
    keep(s, base);
  };
  const close = () => {
    try {
      localStorage.removeItem(key);
      localStorage.removeItem(key + ":start");
    } catch {
      /* none kept */
    }
    onDone();
  };
  const send = (over: typeof base) =>
    act.run(async () => {
      const found = await saveText(course.uuid, path, v, over);
      setClash(found);
      setBoth(false);
      if (found) return;
      setBase(v);
      keep(v, v); // stored now, so if the next step fails, trying again isn't a clash
      await after?.();
      close();
    });
  useEffect(() => {
    if (clash) told.current?.focus();
  }, [clash]); // it is above the button that was pressed
  const combine = () => {
    const s = bothNotes(clash!.other!, v);
    setBase(clash!.other);
    setV(s);
    keep(s, clash!.other);
    setClash(undefined);
    setBoth(true);
    box.current?.querySelector("textarea")?.focus();
  };
  return (
    <form className="form wide" onSubmit={submit(() => send(clash ? clash.other : base))}>
      {draft !== null && draft !== text && !clash && !both && (
        <p role="status">This is your unsaved draft. Cancel brings back the saved text.</p>
      )}
      {both && <p role="status">Both texts are in the box. Change them into the text you want, then save it.</p>}
      {clash && (
        <>
          <p ref={told} tabIndex={-1} className="notice" role="alert">
            {clash.other === undefined
              ? "This text was taken away somewhere else since you started. Nothing is saved yet."
              : "This text was changed somewhere else since you started. Nothing is saved yet. Both versions are below."}
          </p>
          {clash.other !== undefined && (
            <Field label="The other version" value={clash.other} onChange={() => {}} area={12} readOnly />
          )}
        </>
      )}
      <div className="field" ref={box}>
        <Field
          label={clash ? "Your version, in Markdown" : "Text, in Markdown"}
          value={v}
          onChange={type}
          area={clash ? 12 : 18}
          readOnly={act.busy}
          hint="## makes a heading, > a highlighted rule, > [!TIP], [!WARNING], [!EXAMPLE] or [!IMPORTANT] a labelled note. A code block marked quiz makes a quiz: a question, lines starting - [x] or - [ ], then > and the reason."
        />
      </div>
      {act.error}
      {clash ? (
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            Keep my version
          </button>
          {clash.other !== undefined && (
            <button type="button" className="btn two" disabled={act.busy} onClick={combine}>
              Combine them
            </button>
          )}
          <Confirm
            label={clash.other === undefined ? "Drop my version" : "Keep the other version"}
            yes="Drop mine"
            sure="Drop what you wrote here?"
            disabled={act.busy}
            onYes={close}
          />
        </div>
      ) : (
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            Save text
          </button>
          <button type="button" className="btn two" disabled={act.busy} onClick={close}>
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}

function LessonPage({ course, p }: { course: Course; p: CourseProgress }) {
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
    if (!done) mark(true);
    go(next ? to(next.id) : `/c/${course.id}`, {
      state: last
        ? { finished: `${mod.title} complete${mod.weight ? `, ${weightText(mod.weight)} of the exam` : ""}.` }
        : null,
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

/** Practice results with the app's own list of finished lessons, which is always the right one. */
const withLessons = (s: Practice | undefined, read: Lessons) => ({ P: { ...s?.P, read }, X: s?.X });

let inter: Promise<string> | undefined;
/** The app's own font, in a form a page without any network can use. Without it the page still works. */
const font = () =>
  (inter ??= fetch(interFile)
    .then(r => r.blob())
    .then(
      b =>
        new Promise<string>((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(r.result as string);
          r.onerror = no;
          r.readAsDataURL(b);
        }),
    )
    .catch(() => {
      inter = undefined;
      return "";
    }));

/**
 * Runs a package's own page in a sandbox with no access to the shell, its storage, its sign-in or the network (public/frame.html).
 * The page asks for its saved state and posts it back; "read" in that state is the list of finished lessons.
 * Its saves can only add finished lessons. Lessons finished elsewhere while it is open are sent to it.
 * When results also came from another device, the page gets a second course:load marked merge, combines both and saves.
 * It can also ask to open a lesson or to clear the course. Everything it sends is checked in practice.ts.
 */
function Interactive({ course }: { course: Course }) {
  useTitle(`${course.code} ${course.entryLabel ?? "interactive"}`);
  const frame = useRef<HTMLIFrameElement>(null),
    go = useNavigate(),
    [params, setParams] = useSearchParams();
  const [state, setState] = useState<"loading" | "slow" | "ready">("loading"),
    [tries, setTries] = useState(0),
    [refused, setRefused] = useState("");
  const lesson = useRef(params.get("lesson")),
    { progress, held } = useData(),
    entry = course.entry,
    uuid = course.uuid,
    folder = course.folder,
    [html, setHtml] = useState("");
  /** What the page is known to have, so its own saves aren't sent back to it */
  const has = useRef(""),
    merging = useRef(false),
    saved = progress[course.id]?.state as Practice | undefined,
    done = progress[course.id]?.done,
    other = held[course.id];
  const known = useRef<Lessons>({});
  const again = () => {
    setHtml("");
    setState("loading");
    setTries(n => n + 1);
  };
  // shortcut: files the page links to beside itself won't load, inline them or serve packages from their own address
  useEffect(() => {
    if (!entry) return;
    let live = true;
    Promise.all([getFile(uuid, entry).then(b => b.text()), font()]).then(
      ([page, face]) => {
        if (live) setHtml(framed(withTheme(page, savedTheme()), face));
      },
      () => live && setState("slow"),
    );
    return () => {
      live = false;
    };
  }, [uuid, entry, folder, tries]);
  useEffect(() => {
    if (state !== "ready") return;
    const results = saved !== undefined && (other !== undefined || canon(saved) !== has.current),
      lessons = done ?? {};
    if (!results && !Object.keys(unseen(lessons, known.current)).length) return;
    if (results) {
      has.current = canon(saved);
      merging.current = true;
    }
    known.current = { ...known.current, ...lessons };
    frame.current?.contentWindow?.postMessage(
      { type: "course:load", merge: true, data: withLessons(results ? saved : undefined, lessons) },
      "*",
    );
  }, [state, saved, done, other]);
  useEffect(() => {
    if (state !== "loading") return;
    const t = setTimeout(() => setState("slow"), 5000);
    return () => clearTimeout(t);
  }, [state]);
  const heldNow = useRef(other),
    page = useRef(html),
    whole = useRef<CourseProgress>(undefined);
  heldNow.current = other;
  page.current = html;
  useEffect(() => {
    const ids = new Set(lessonsOf(course).map(l => l.id));
    // The page's word alone isn't enough to lose results for good
    const canUndo = (was: CourseProgress, text: string) =>
      offerUndo(text, async () => {
        setProgress(course.id, () => was, was.last);
        whole.current = undefined;
        again();
      });
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      // "*" because a sandboxed page has no address of its own. The site's policy keeps the frame from going anywhere else.
      if (e.data?.type === "frame:ready") {
        frame.current.contentWindow!.postMessage({ type: "frame:page", html: page.current }, "*");
        return;
      }
      const m = readMessage(e.data, ids),
        p = getProgress(course.id),
        saved = p.state as Practice | undefined;
      if (!m) return;
      if (m.type === "bad") {
        setRefused(m.why);
        return;
      }
      if (m.type === "ready") {
        const held = heldNow.current as Practice | undefined;
        has.current = canon(p.state);
        known.current = p.done;
        frame.current.contentWindow!.postMessage(
          { type: "course:load", data: withLessons(saved, p.done), lesson: lesson.current, at: p.at },
          "*",
        );
        if (held !== undefined) {
          merging.current = true;
          frame.current.contentWindow!.postMessage(
            { type: "course:load", merge: true, data: withLessons(held, p.done) },
            "*",
          );
        }
        setState("ready");
        // Used once, so a reload returns to the set in progress instead of starting another
        if (lesson.current) {
          lesson.current = null;
          setParams({}, { replace: true });
        }
      }
      if (m.type === "open") go(`/c/${course.id}/l/${m.lesson}`);
      if (m.type === "reset") {
        // The page has already saved its empty results by now, so the copy is from before that
        const was = whole.current ?? p;
        whole.current = undefined;
        has.current = canon(m.state);
        resetProgress(course.id, m.state);
        canUndo(was, `${course.code} was reset: its practice results and finished lessons are cleared.`);
      }
      if (m.type === "save") {
        const read = m.state.P?.read,
          done = afterSave(p.done, read, known.current, ids);
        if (emptied(saved, m.state)) {
          whole.current = p;
          canUndo(p, `The practice results of ${course.code} were cleared.`);
        }
        known.current = { ...known.current, ...(read as Lessons | undefined) };
        has.current = canon(m.state);
        setRefused("");
        if (merging.current) {
          merging.current = false;
          mergedPractice(course.id);
        }
        setProgress(course.id, x => ({ ...x, done, state: m.state }));
      }
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [course, go, setParams]);
  if (!course.entry) return <Notice title="No practice here">This course doesn't have an interactive page.</Notice>;
  return (
    <>
      {refused && (
        <p className="alert" role="alert">
          This page sent something that can't be saved: {refused}. Your last saved results are kept.
        </p>
      )}
      {state !== "ready" && (
        <p className="wait" role="status">
          {state === "loading" ? (
            "Loading"
          ) : (
            <>
              This page hasn't loaded yet.{" "}
              <button className="btn two" onClick={again}>
                Try again
              </button>
            </>
          )}
        </p>
      )}
      {html && (
        <iframe
          key={tries}
          ref={frame}
          className="frame"
          title={`${course.code} ${course.entryLabel ?? "interactive page"}`}
          src={import.meta.env.BASE_URL + "frame.html"}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
        />
      )}
    </>
  );
}
