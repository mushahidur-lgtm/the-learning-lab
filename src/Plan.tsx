import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { EMPTY, filterCourses, isObj, lessonsOf, stats, type Course } from "./model.ts";
import {
  DAYS,
  googleUrl,
  ics,
  isoDay,
  MINUTES,
  PER,
  plan,
  problems,
  readSettings,
  REMIND,
  WEEK,
  type Settings,
} from "./plan.ts";
import { useData, useStore } from "./store.ts";
import { recall, remember } from "./remembered.ts";
import { Field, Pick } from "./forms.tsx";
import { PageHead } from "./ui.tsx";
import { useTitle } from "./App.tsx";

export function PlanTime() {
  useTitle("Plan study time");
  const { courses, progress } = useData(),
    [query, setQuery] = useSearchParams(),
    recent = filterCourses(courses, progress, "", "", "recent"),
    at = (c: Course) => stats(c, progress[c.id] ?? EMPTY);
  // The course asked for, else the one in progress, else the first with something to do
  const course =
    courses.find(c => c.id === query.get("course")) ??
    recent.find(c => at(c).started && at(c).next) ??
    courses.find(c => at(c).next) ??
    courses[0];
  return (
    <div className="page">
      <PageHead title="Plan study time">
        Choose when you study, look at the sessions, then put them in your calendar.
      </PageHead>
      {!course ? (
        <section>
          <p>Your library is empty, so there is nothing to plan yet.</p>
          <p>
            <Link className="btn" to="/add">
              Add a course
            </Link>
          </p>
        </section>
      ) : (
        <>
          <div className="form">
            <Pick label="Course" value={course.id} onChange={id => setQuery({ course: id }, { replace: true })}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.code}, {c.title}
                </option>
              ))}
            </Pick>
          </div>
          <PlanFor key={course.id} course={course} />
        </>
      )}
    </div>
  );
}

const time = (d: Date) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const date = (d: Date) =>
  d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" });
function PlanFor({ course }: { course: Course }) {
  const { progress } = useData(),
    user = useStore().user?.id,
    [now] = useState(() => new Date()),
    [got, setGot] = useState(false);
  const p = progress[course.id] ?? EMPTY,
    total = lessonsOf(course).length,
    P = isObj(p.state) && isObj(p.state.P) ? p.state.P : {};
  const [s, set] = useState(() =>
    readSettings(recall(user, `plan-${course.id}`), now, typeof P.date === "string" ? P.date : ""),
  );
  const change = (more: Partial<Settings>) => {
    const next = { ...s, ...more };
    set(next);
    setGot(false);
    remember(user, `plan-${course.id}`, JSON.stringify(next));
  };
  if (!total)
    return (
      <section>
        <p>This course has no lessons yet, so there is nothing to plan.</p>
        <p>
          <Link className="btn two" to={`/c/${course.id}/edit`}>
            Add modules and lessons
          </Link>
        </p>
      </section>
    );
  const wrong = problems(s, now),
    { sessions, late, fix } = plan(course, p.done, s, now, location.origin + import.meta.env.BASE_URL),
    made = () => remember(user, "plan");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([ics(sessions, s.remind, new Date())], { type: "text/calendar;charset=utf-8" }),
    );
    a.download = `${course.id}-study-plan.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    made();
    setGot(true);
  };
  return (
    <>
      <div className="form">
        <div className="pair">
          <Field
            label="Start date"
            type="date"
            value={s.start}
            min={isoDay(now)}
            onChange={start => change({ start })}
            error={wrong.start}
          />
          <Field
            label="Exam date"
            type="date"
            value={s.exam}
            onChange={exam => change({ exam })}
            error={wrong.exam}
            hint="Leave it empty if there is none."
          />
        </div>
        <fieldset className="choices" aria-describedby={wrong.days && "days"}>
          <legend>Days</legend>
          {WEEK.map(d => (
            <label key={d}>
              <input
                type="checkbox"
                checked={s.days.includes(d)}
                onChange={e => change({ days: WEEK.filter(x => (x === d ? e.target.checked : s.days.includes(x))) })}
              />
              <span aria-hidden="true">{DAYS[d].slice(0, 3)}</span>
              <span className="sr">{DAYS[d]}</span>
            </label>
          ))}
          {wrong.days && (
            <p className="error" id="days">
              {wrong.days}
            </p>
          )}
        </fieldset>
        <div className="pair">
          <Field label="Start time" type="time" value={s.time} onChange={time => change({ time })} error={wrong.time} />
          <Pick label="Minutes per session" value={String(s.minutes)} onChange={v => change({ minutes: +v })}>
            {MINUTES.map(n => (
              <option key={n}>{n}</option>
            ))}
          </Pick>
          <Pick label="Lessons per session" value={String(s.per)} onChange={v => change({ per: +v })}>
            {PER.map(n => (
              <option key={n}>{n}</option>
            ))}
          </Pick>
          <Pick label="Reminder" value={String(s.remind)} onChange={v => change({ remind: +v })}>
            {REMIND.map((n, i) => (
              <option key={n} value={n}>
                {["None", "10 minutes before", "1 hour before", "1 day before"][i]}
              </option>
            ))}
          </Pick>
        </div>
      </div>
      <section aria-labelledby="sessions">
        <header className="group">
          <h2 id="sessions">Your sessions</h2>
          <span className="soft">A preview: this page can't see your calendar</span>
        </header>
        <p role="status">
          {Object.keys(wrong).length
            ? "Put right what is marked above to see the sessions."
            : sessions.length
              ? `${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}, from ${date(sessions[0].start)} to ${date(sessions.at(-1)!.start)}, in this device's time.`
              : "No session fits before your exam."}
          {total > 0 &&
            lessonsOf(course).every(l => p.done[l.id]) &&
            " You've finished every lesson, so this plan is for revision."}
        </p>
        {late && (
          <div className="notice" role="note">
            <div>
              <p>{late}</p>
              <p>
                {fix!.text}
                {fix!.change.exam ? `, ${date(new Date(`${fix!.change.exam}T12:00`))} or after` : ""}.
              </p>
              <button className="btn two" onClick={() => change(fix!.change)}>
                {fix!.change.exam ? "Use that exam date" : "Change the plan"}
              </button>
            </div>
          </div>
        )}
        {sessions.length > 0 && (
          <>
            <div className="buttons">
              <button className="btn" onClick={download}>
                Download calendar file
              </button>
              {got && <span role="status">Downloaded. Now import it, as described below.</span>}
            </div>
            <ol className="lines panel plan">
              {sessions.map(x => (
                <li key={x.uid} className="line">
                  <div>
                    <b>
                      {date(x.start)}, {time(x.start)} to {time(x.end)}
                    </b>
                    <p>{x.title}</p>
                    {x.uid.includes(".study.") && <p className="soft">{x.lessons.join(", ")}</p>}
                  </div>
                  <a className="bare" href={googleUrl(x)} target="_blank" rel="noreferrer" onClick={made}>
                    Add to Google Calendar<span className="sr">: {x.title} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
      {sessions.length > 0 && (
        <>
          <section>
            <header className="group">
              <h2>Put the file in your calendar</h2>
            </header>
            <div className="help">
              <p>
                First make a new calendar there, named Study for example, and import into that one. You can then remove
                the whole plan at once by deleting that calendar.
              </p>
              <h3>Google Calendar</h3>
              <p>
                Use a computer: the phone app can't import files. Open Google Calendar, then <b>Settings</b>,{" "}
                <b>Import &amp; export</b>, <b>Select file from your computer</b>. Choose the calendar and <b>Import</b>
                .{" "}
                <a href="https://support.google.com/calendar/answer/37118" target="_blank" rel="noreferrer">
                  Google's instructions
                </a>
              </p>
              <h3>Outlook</h3>
              <p>
                On outlook.com, open <b>Calendar</b>, then <b>Add calendar</b>, <b>Upload from file</b>. Browse to the
                file, choose the calendar and <b>Import</b>.{" "}
                <a
                  href="https://support.microsoft.com/en-us/office/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web-cff1429c-5af6-41ec-a5b4-74f2c278e98c"
                  target="_blank"
                  rel="noreferrer"
                >
                  Microsoft's instructions
                </a>
              </p>
              <h3>Apple Calendar</h3>
              <p>
                On a Mac, open Calendar, then <b>File</b>, <b>Import</b>. Choose the file and the calendar.{" "}
                <a
                  href="https://support.apple.com/guide/calendar/import-or-export-calendars-icl1023/mac"
                  target="_blank"
                  rel="noreferrer"
                >
                  Apple's instructions
                </a>
              </p>
            </div>
          </section>
          <section>
            <header className="group">
              <h2>Good to know</h2>
            </header>
            <div className="help">
              <p>
                <b>If you change the plan,</b> delete the old events first, then import the new file. Calendars treat a
                second import differently: some update an event, others add it again.
              </p>
              <p>
                <b>Reminders</b> are in the file, but your calendar may use its own setting instead.{" "}
                <b>Add to Google Calendar</b> can't carry one, so set it on Google's page before you save.
              </p>
              <p>The app has no access to your calendar. Your choices here are kept in this browser only.</p>
            </div>
          </section>
        </>
      )}
    </>
  );
}
