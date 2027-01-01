import { useEffect, useState } from "react";
import { Link } from "react-router";
import { db } from "./db.ts";
import { activity, EMPTY, finished, lastPosition, lessonsOf, moved, stats, studied, type Course } from "./model.ts";
import { save, useData, type Path } from "./store.ts";
import { Confirm, Field, Order, Pick, submit, useAction } from "./forms.tsx";
import { PageHead, Spark, Tick, WeightChart } from "./ui.tsx";
import { Book, cloth, Cloth } from "./Book.tsx";
import { Desk, Mascot } from "./Mascot.tsx";
import { PIP } from "./pip.ts";
import { useTitle } from "./App.tsx";
import { Today } from "./Revision.tsx";
import { GetStarted } from "./Start.tsx";

/** Courses in a line each. Their books stand on the shelf below. */
const Short = ({ title, list }: { title: string; list: { c: Course; note: string }[] }) => {
  const { progress } = useData();
  return (
    <section>
      <header className="group">
        <h2>{title}</h2>
      </header>
      <ul className="lines panel also">
        {list.map(({ c, note }) => {
          const s = stats(c, progress[c.id] ?? EMPTY);
          return (
            <li key={c.id + note} className="line">
              <span className="step">
                <Cloth of={c.categoryId} />
                <span>
                  <Link to={`/c/${c.id}`}>
                    <b>{c.code}</b>
                  </Link>{" "}
                  <span className="soft">{note}</span>
                </span>
              </span>
              <span className="soft num">{s.started ? `${s.done} of ${s.total}` : s.status}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

let greeted = false;
export function Dashboard() {
  // One welcome for each time the app is opened
  const [first] = useState(() => !greeted);
  useEffect(() => {
    greeted = true;
  }, []);
  useTitle("Dashboard");
  const { courses, progress, paths, tree } = useData();
  const active = courses
    .filter(c => {
      const s = stats(c, progress[c.id] ?? EMPTY);
      return s.started && s.next;
    })
    .sort((a, b) => (progress[b.id].last ?? 0) - (progress[a.id].last ?? 0));
  const [now, ...others] = active,
    p = now && progress[now.id],
    s = now && stats(now, p),
    lesson = s?.next && lessonsOf(now).indexOf(s.next) + 1;
  // A path's next step: its first course that isn't finished
  const upcoming = paths.flatMap(x => {
    const c = x.courses
      .map(y => courses.find(c => c.id === y.id)!)
      .find(c => stats(c, progress[c.id] ?? EMPTY).status !== "Completed");
    return c && !active.includes(c) ? [{ x, c }] : [];
  });
  const recent = activity(courses, progress, 5),
    won = finished(courses, progress);
  const lessons = courses.reduce((n, c) => n + stats(c, progress[c.id] ?? EMPTY).done, 0),
    hour = new Date().getHours();
  return (
    <div className="page">
      <section
        className="hero"
        aria-labelledby="next"
        style={{ "--cloth": now && cloth(tree, now.categoryId) } as React.CSSProperties}
      >
        <div className="say">
          <h1 id="next">
            {s?.next ? s.next.title : courses.length ? "Pick your next book" : "Welcome to your library"}
          </h1>
          <p className="lede">
            {hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}.{" "}
            {now ? PIP.next(lesson as number, s.done, s.total, now.code) : courses.length ? PIP.idle : PIP.empty}
          </p>
          <div className="act">
            {now && s.next ? (
              <>
                <Link className="btn" to={`/c/${now.id}/l/${s.next.id}`}>
                  Resume lesson {lesson}
                  <span className="sr"> of {now.code}</span>
                </Link>
                {now.entry && (
                  <Link className="btn two" to={`/c/${now.id}/practice`}>
                    {now.entryLabel ?? "Practice"}
                  </Link>
                )}
              </>
            ) : (
              <Link className="btn" to={courses.length ? "/library" : "/add"}>
                {courses.length ? "Open the library" : "Add a course"}
              </Link>
            )}
            {courses.length > 0 && (
              <Link className="btn two" to="/plan">
                Plan study time
              </Link>
            )}
          </div>
        </div>
        <Mascot width={320} move={first ? "hop" : undefined} />
        {now ? <WeightChart course={now} progress={p} to={`/c/${now.id}`} /> : <div className="board" />}
      </section>
      <div className="columns">
        <GetStarted />
        {courses.length > 0 && <Today />}
        {others.length > 0 && (
          <Short title="Also in progress" list={others.slice(0, 4).map(c => ({ c, note: c.title }))} />
        )}
        {upcoming.length > 0 && (
          <Short title="Next in your paths" list={upcoming.map(({ x, c }) => ({ c, note: x.title }))} />
        )}
      </div>
      {courses.length > 0 && (
        <section>
          <header className="group">
            <h2>Your shelf</h2>
            <Link to="/library">All courses</Link>
          </header>
          <div className="case">
            {tree.flatMap(cat =>
              cat.children
                .filter(x => x.courses.length)
                .map(sub => (
                  <div key={sub.id}>
                    <h3>{sub.title}</h3>
                    <ul className="shelf">
                      {sub.courses.map(id => (
                        <Book key={id} course={courses.find(c => c.id === id)!} />
                      ))}
                    </ul>
                  </div>
                )),
            )}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <div className="columns">
          <section>
            <header className="group">
              <h2>Recent activity</h2>
            </header>
            <ul className="feed">
              {recent.map(r => (
                <li key={r.course.id + r.lesson.id}>
                  <Tick on={r.done} now />
                  <div>
                    <Link to={`/c/${r.course.id}/l/${r.lesson.id}`}>{r.lesson.title}</Link>
                    <p className="soft">
                      {r.done ? "Finished" : "Opened"} {studied(r.at)}, {r.course.code}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <header className="group">
              <h2>Finished so far</h2>
            </header>
            <p className="soft">
              {won.length
                ? `${lessons} ${lessons === 1 ? "lesson" : "lessons"} done in all.`
                : "Finish every lesson in a module and it is listed here."}
            </p>
            <ul className="feed">
              {won.slice(0, 4).map(f => (
                <li key={f.course.id + (f.module?.id ?? "")}>
                  {f.module ? (
                    <Tick on />
                  ) : (
                    <span className="medal">
                      <Spark />
                    </span>
                  )}
                  <div>
                    <Link to={`/c/${f.course.id}`}>{f.module?.title ?? f.course.title}</Link>
                    <p className="soft">
                      {f.module ? f.course.code : `Whole course, ${f.course.code}`}, {studied(f.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

export function Paths() {
  useTitle("Learning Paths");
  const { paths, courses } = useData(),
    act = useAction(),
    [title, setTitle] = useState("");
  const form = (
    <form
      className="inline"
      onSubmit={submit(async () => {
        if (
          title.trim() &&
          (await act.run(() =>
            save(() => db.from("paths").insert({ title: title.trim(), position: lastPosition(paths) }), "paths"),
          ))
        )
          setTitle("");
      })}
    >
      <Field label="Path name" value={title} onChange={setTitle} required maxLength={120} />
      <button className="btn two" disabled={act.busy}>
        Add path
      </button>
      {act.error}
    </form>
  );
  if (!paths.length)
    return (
      <div className="page">
        <Desk title="Learning Paths" says={PIP.noPaths}>
          {form}
        </Desk>
      </div>
    );
  return (
    <div className="page">
      <PageHead title="Learning Paths">
        Put courses in the order you want to study them. The dashboard shows the next one.
      </PageHead>
      {paths.map(p => (
        <PathCard key={p.id} path={p} courses={courses} />
      ))}
      <section>
        <header className="group">
          <h2>New path</h2>
        </header>
        {form}
      </section>
    </div>
  );
}
function PathCard({ path, courses }: { path: Path; courses: Course[] }) {
  const { progress } = useData(),
    act = useAction(),
    [pick, setPick] = useState("");
  const left = courses.filter(c => !path.courses.some(x => x.id === c.id)),
    add = left.find(c => c.uuid === pick) ?? left[0];
  const row = (uuid: string) => db.from("path_courses").delete().eq("path_id", path.id).eq("course_id", uuid);
  return (
    <section>
      <header className="group">
        <h2>{path.title}</h2>
        <Confirm
          label="Delete path"
          sure={`Delete the path "${path.title}"? Its courses stay.`}
          disabled={act.busy}
          onYes={() => act.run(() => save(() => db.from("paths").delete().eq("id", path.id), "paths", "path_courses"))}
        />
      </header>
      {act.error}
      {path.courses.length === 0 && <p className="soft">No courses in this path yet.</p>}
      {path.courses.length > 0 && (
        <ol className="lines panel">
          {path.courses.map((x, i) => {
            const c = courses.find(c => c.id === x.id)!;
            return (
              <li key={x.id} className="line">
                <span className="step">
                  <span className="n">{i + 1}</span>
                  <Cloth of={c.categoryId} />
                  <span>
                    <Link to={`/c/${c.id}`}>
                      <b>{c.code}</b>
                    </Link>{" "}
                    <span className="soft">
                      {c.title}. {stats(c, progress[c.id] ?? EMPTY).status}
                    </span>
                  </span>
                </span>
                <span className="acts">
                  <Order
                    name={c.code}
                    first={!i}
                    last={i === path.courses.length - 1}
                    busy={act.busy}
                    onMove={by =>
                      act.run(() =>
                        save(
                          () =>
                            db
                              .from("path_courses")
                              .update({ position: moved(path.courses, i, by) })
                              .eq("path_id", path.id)
                              .eq("course_id", x.uuid),
                          "path_courses",
                        ),
                      )
                    }
                  />
                  <button
                    className="bare"
                    aria-label={`Remove ${c.code} from ${path.title}`}
                    onClick={() => act.run(() => save(() => row(x.uuid), "path_courses"))}
                  >
                    Remove
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      {add && (
        <form
          className="inline"
          onSubmit={submit(() =>
            act.run(() =>
              save(
                () =>
                  db
                    .from("path_courses")
                    .insert({ path_id: path.id, course_id: add.uuid, position: lastPosition(path.courses) }),
                "path_courses",
              ),
            ),
          )}
        >
          <Pick label={`Add to ${path.title}`} value={add.uuid} onChange={setPick}>
            {left.map(c => (
              <option key={c.uuid} value={c.uuid}>
                {c.code}, {c.title}
              </option>
            ))}
          </Pick>
          <button className="btn two" disabled={act.busy}>
            Add to path
          </button>
        </form>
      )}
    </section>
  );
}
