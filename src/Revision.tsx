import { useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router";
import { db } from "./db.ts";
import { lastPosition, studied, type Course, type Lesson } from "./model.ts";
import { save, setReview, useData, type Objective, type Session } from "./store.ts";
import { dayOf, dueLessons, rate, weakTopics } from "./revise.ts";
import { Field, submit, useAction } from "./forms.tsx";
import { Mascot } from "./Mascot.tsx";
import { PIP } from "./pip.ts";
import { Icon, PageHead } from "./ui.tsx";
import { useTitle } from "./App.tsx";

/** How well a lesson came back. It decides when the lesson is due again. */
export function Rate({ course, lesson }: { course: Course; lesson: Lesson }) {
  const { reviews } = useData(),
    old = reviews.find(r => r.course === course.id && r.lesson === lesson.id);
  const say = (x: "knew" | "again") => (e: MouseEvent<HTMLButtonElement>) => {
    // The row goes away, so the focus moves to the next one first
    const li = e.currentTarget.closest("li"),
      next =
        (li?.nextElementSibling ?? li?.previousElementSibling)?.querySelector("button") ??
        document.getElementById("main");
    next?.focus({ preventScroll: true });
    setReview(course.id, lesson.id, rate(old, x, dayOf(Date.now())));
  };
  return (
    <span className="acts">
      <button type="button" className="btn two" onClick={say("knew")}>
        Knew it<span className="sr">: {lesson.title}</span>
      </button>
      <button type="button" className="btn two" onClick={say("again")}>
        Need more work<span className="sr">: {lesson.title}</span>
      </button>
    </span>
  );
}
export function useDue() {
  const { courses, progress, reviews, upgraded } = useData();
  return upgraded ? dueLessons(courses, progress, reviews, dayOf(Date.now())) : [];
}

/** Like a stamp in a library book: 25 Dec */
const stampDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};
const minutes = (s: Session) => Math.round((s.to - s.from) / 60e3);
const long = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);
export function Revision() {
  useTitle("Revision");
  const { courses, progress, reviews, sessions, upgraded } = useData(),
    due = useDue(),
    [all, showAll] = useState(false),
    [said, say] = useState("");
  const weak = weakTopics(courses, progress, reviews),
    code = (id: string) => courses.find(c => c.id === id)!;
  const days = new Map<string, Session[]>();
  for (const s of sessions) if (minutes(s) >= 1) days.set(dayOf(s.from), [...(days.get(dayOf(s.from)) ?? []), s]);
  if (!upgraded)
    return (
      <div className="page">
        <PageHead title="Revision">Revision needs the database update described in the README.</PageHead>
      </div>
    );
  const row = (c: Course, l: Lesson, note: string, back?: string) => (
    <li key={c.id + l.id} className="line">
      {back && (
        <span className="stamp">
          <span className="sr">Due </span>
          {stampDay(back)}
        </span>
      )}
      <div>
        <Link to={`/c/${c.id}/l/${l.id}`}>{l.title}</Link>
        <p className="soft">
          {c.code}
          {note && `, ${note}`}
        </p>
      </div>
      {back && <Rate course={c} lesson={l} />}
    </li>
  );
  return (
    <div className="page">
      <div className="hero desk">
        <div className="say">
          <h1>Revision</h1>
          <p className="lede">{due.length ? PIP.due(due.length) : PIP.notDue}</p>
        </div>
        <Mascot mood={due.length ? "hello" : "sleepy"} width={210} />
        <div className="board" />
      </div>
      {due.length > 0 && (
        <section aria-labelledby="due">
          <header className="group">
            <h2 id="due">Due back</h2>
            <span className="soft" role="status">
              {due.length} {due.length === 1 ? "lesson" : "lessons"}
            </span>
          </header>
          <ul className="lines panel">
            {(all ? due : due.slice(0, 10)).map(d =>
              row(
                d.course,
                d.lesson,
                d.review
                  ? `last revised ${studied(d.review.at)}`
                  : `finished ${studied(progress[d.course.id].done[d.lesson.id])}`,
                d.due,
              ),
            )}
          </ul>
          {due.length > 10 && !all && (
            <p>
              <button
                className="btn two"
                onClick={() => {
                  showAll(true);
                  say(`Showing all ${due.length}`);
                }}
              >
                Show all {due.length}
              </button>
            </p>
          )}
          <p className="sr" role="status">
            {said}
          </p>
        </section>
      )}
      {weak.length > 0 && (
        <section aria-labelledby="weak">
          <header className="group">
            <h2 id="weak">Needs more work</h2>
          </header>
          <ul className="lines panel">
            {weak.map(w => row(w.course, w.lesson, w.why[0].toLowerCase() + w.why.slice(1)))}
          </ul>
        </section>
      )}
      {days.size > 0 && (
        <section aria-labelledby="past">
          <header className="group">
            <h2 id="past">Study sessions</h2>
          </header>
          <ul className="lines panel">
            {[...days].slice(0, 14).map(([day, list]) => (
              <li key={day} className="line">
                <b>
                  {new Date(list[0].from).toLocaleDateString(undefined, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </b>
                <span className="soft">{list.map(s => `${code(s.course).code}, ${long(minutes(s))}`).join("; ")}</span>
              </li>
            ))}
          </ul>
          <p className="soft">
            Timed from the first to the last thing you did. A break of half an hour starts a new session.
          </p>
        </section>
      )}
    </div>
  );
}

/** The dashboard's own list for the day. What isn't done stays on it. */
export function Today() {
  const { objectives, upgraded } = useData(),
    due = useDue(),
    act = useAction(),
    [title, setTitle] = useState(""),
    today = dayOf(Date.now()),
    add = useRef<HTMLFormElement>(null);
  if (!upgraded) return null;
  const list = objectives.filter(o => !o.done_at || dayOf(Date.parse(o.done_at)) === today);
  const tick = (o: Objective) =>
    act.run(() =>
      save(
        () =>
          db
            .from("objectives")
            .update({ done_at: o.done_at ? null : new Date().toISOString() })
            .eq("id", o.id),
        "objectives",
      ),
    );
  return (
    <section aria-labelledby="today">
      <header className="group">
        <h2 id="today">Today</h2>
        {due.length > 0 && (
          <Link to="/revision">
            {due.length} {due.length === 1 ? "lesson" : "lessons"} to revise
          </Link>
        )}
      </header>
      {list.length > 0 && (
        <ul className="lines panel today">
          {list.map(o => (
            <li key={o.id} className="line">
              <label>
                <input type="checkbox" checked={!!o.done_at} onChange={() => tick(o)} />
                <span>{o.title}</span>
              </label>
              <button
                className="bare"
                aria-label={`Remove ${o.title}`}
                onClick={async () => {
                  if (await act.run(() => save(() => db.from("objectives").delete().eq("id", o.id), "objectives")))
                    add.current?.querySelector("input")?.focus({ preventScroll: true });
                }}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        ref={add}
        className="inline"
        onSubmit={submit(async () => {
          const t = title.trim();
          if (
            t &&
            (await act.run(() =>
              save(
                () => db.from("objectives").insert({ day: today, title: t, position: lastPosition(objectives) }),
                "objectives",
              ),
            ))
          )
            setTitle("");
        })}
      >
        <Field label="What do you want to get done?" value={title} onChange={setTitle} maxLength={200} />
        <button className="btn two" disabled={act.busy || !title.trim()}>
          Add
        </button>
        {act.error}
      </form>
    </section>
  );
}
