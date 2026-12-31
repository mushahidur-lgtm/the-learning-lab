import { useState } from "react";
import { Link } from "react-router";
import { db } from "./db.ts";
import { activity, EMPTY, finished, lastPosition, lessonsOf, moved, stats, studied, type Course } from "./model.ts";
import { save, setMark, useData, type Path } from "./store.ts";
import { Confirm, Field, Order, Pick, submit, useAction } from "./forms.tsx";
import { Icon, PageHead, Tick, WeightChart } from "./ui.tsx";
import { CourseRow } from "./Library.tsx";
import { useTitle } from "./App.tsx";
import { Today } from "./Revision.tsx";

const lessonTitle = (c: Course, id: string) => lessonsOf(c).find(l => l.id === id)?.title ?? "A lesson that was removed";

export function Dashboard() {
  useTitle("Dashboard");
  const { courses, progress, notes, marks, paths, tree } = useData();
  const active = courses.filter(c => progress[c.id]?.last && stats(c, progress[c.id]).next).sort((a, b) => progress[b.id].last! - progress[a.id].last!);
  const [now, ...others] = active, p = now && progress[now.id], s = now && stats(now, p), lesson = s?.next && lessonsOf(now).indexOf(s.next) + 1;
  // A path's next step: its first course that isn't finished
  const upcoming = paths.flatMap(x => { const c = x.courses.map(y => courses.find(c => c.id === y.id)!).find(c => stats(c, progress[c.id] ?? EMPTY).status !== "Completed"); return c && !active.includes(c) ? [{ x, c }] : []; });
  const code = (id: string) => courses.find(c => c.id === id)!, recent = activity(courses, progress, 5), won = finished(courses, progress);
  const lessons = courses.reduce((n, c) => n + stats(c, progress[c.id] ?? EMPTY).done, 0), hour = new Date().getHours();
  return (
    <div className="page">
      <PageHead title={hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}>
        {now ? `You're on lesson ${lesson} of ${s.total} in ${now.code}.` : courses.length ? "Nothing in progress. Pick a course and its next lesson will be waiting here." : "Your library is empty."}
        {!now && <> <Link className="btn" to="/library">Open the library</Link></>}
      </PageHead>

      {now && s.next && <section aria-labelledby="continue">
        <header className="group"><h2 id="continue">Continue learning</h2><span className="soft">Last studied {studied(p.last!)}</span></header>
        <div className="panel resume">
          <div className="intro">
            <div><h3>{s.next.title}</h3><p className="soft"><Link to={`/c/${now.id}`}>{now.code}</Link>, {now.title}</p></div>
            <div className="act"><Link className="btn" to={`/c/${now.id}/l/${s.next.id}`}>Resume lesson {lesson}<span className="sr"> of {now.code}</span></Link>
              {now.entry && <Link className="btn two" to={`/c/${now.id}/practice`}>{now.entryLabel ?? "Practice"}</Link>}</div>
          </div>
          <p className="tally">{s.done} of {s.total} lessons done</p>
          <WeightChart course={now} progress={p} to={`/c/${now.id}`} />
        </div>
      </section>}
      {courses.length > 0 && <Today />}
      {others.length > 0 && <section><header className="group"><h2>Also in progress</h2></header><ul className="rows panel">{others.slice(0, 4).map(c => <CourseRow key={c.id} course={c} p={progress[c.id]} />)}</ul></section>}
      {upcoming.length > 0 && <section><header className="group"><h2>Next in your paths</h2></header><ul className="rows panel">{upcoming.map(({ x, c }) => <CourseRow key={x.id} course={c} p={progress[c.id] ?? EMPTY} note={x.title} />)}</ul></section>}

      {courses.length > 0 && <section><header className="group"><h2>Your library</h2><Link to="/library">All courses</Link></header>
        <div className="shelves">{tree.flatMap(cat => cat.children.filter(x => x.courses.length).map(sub => (
          <div className="panel shelf" key={sub.id}><h3>{sub.title}</h3>
            <ul>{sub.courses.map(id => { const c = code(id), st = stats(c, progress[id] ?? EMPTY);
              return <li key={id}><Link to={`/c/${id}`}><Tick on={st.status === "Completed"} now={st.started} /><b>{c.code}</b><span className="soft clip1">{c.title}</span><span className="soft num">{st.started ? `${st.done} of ${st.total}` : st.status}</span></Link></li>; })}</ul></div>
        )))}</div></section>}

      {(recent.length > 0 || marks.length > 0 || notes.length > 0) && <div className="columns">
        {recent.length > 0 && <section><header className="group"><h2>Recent activity</h2></header>
          <ul className="feed">{recent.map(r => <li key={r.course.id + r.lesson.id}><Tick on={r.done} now /><div><Link to={`/c/${r.course.id}/l/${r.lesson.id}`}>{r.lesson.title}</Link><p className="soft">{r.done ? "Finished" : "Opened"} {studied(r.at)}, {r.course.code}</p></div></li>)}</ul></section>}
        {recent.length > 0 && <section><header className="group"><h2>Finished so far</h2></header>
          <p className="soft">{won.length ? `${lessons} ${lessons === 1 ? "lesson" : "lessons"} done in all.` : "Finish every lesson in a module and it is listed here."}</p>
          <ul className="feed">{won.slice(0, 4).map(f => <li key={f.course.id + (f.module?.id ?? "")}>{f.module ? <Tick on /> : <span className="medal"><Icon name="award" /></span>}<div><Link to={`/c/${f.course.id}`}>{f.module?.title ?? f.course.title}</Link><p className="soft">{f.module ? f.course.code : `Whole course, ${f.course.code}`}, {studied(f.at)}</p></div></li>)}</ul></section>}
        {marks.length > 0 && <section><header className="group"><h2>Latest bookmarks</h2><Link to="/bookmarks">All bookmarks</Link></header>
          <ul className="feed">{marks.slice(0, 3).map(m => <li key={m.course + m.lesson}><Icon name="marked" /><div><Link to={`/c/${m.course}/l/${m.lesson}`}>{lessonTitle(code(m.course), m.lesson)}</Link><p className="soft">{code(m.course).code}</p></div></li>)}</ul></section>}
        {notes.length > 0 && <section><header className="group"><h2>Latest notes</h2><Link to="/notes">All notes</Link></header>
          <ul className="feed">{notes.slice(0, 3).map(n => <li key={n.course + n.lesson}><Icon name="note" /><div><Link to={`/c/${n.course}/l/${n.lesson}`}>{lessonTitle(code(n.course), n.lesson)}</Link><p className="soft clip">{n.body}</p></div></li>)}</ul></section>}
      </div>}
    </div>
  );
}

export function Notes() {
  useTitle("My Notes");
  const { courses, notes } = useData(), [q, setQ] = useState(""), code = (id: string) => courses.find(c => c.id === id);
  const hit = notes.filter(n => q.toLowerCase().split(/\s+/).every(w => `${n.body} ${code(n.course)?.code} ${lessonTitle(code(n.course)!, n.lesson)}`.toLowerCase().includes(w)));
  return (
    <div className="page">
      <PageHead title="My Notes" acts={notes.length > 0 && <Field label="Search notes" type="search" value={q} onChange={setQ} />}>
        {notes.length === 0 ? <>No notes yet. Write one at the end of any lesson. <Link to="/library">Open the library</Link></> : "Everything you wrote in your lessons."}</PageHead>
      {notes.length > 0 && hit.length === 0 && <p className="lede">No note matches. <button className="btn two" onClick={() => setQ("")}>Clear search</button></p>}
      <p className="sr" role="status">{q && `${hit.length} ${hit.length === 1 ? "note" : "notes"}`}</p>
      {courses.map(c => [c, hit.filter(n => n.course === c.id)] as const).filter(g => g[1].length).map(([c, list]) => (
        <section key={c.id}><header className="group"><h2>{c.code}</h2><span className="soft">{list.length} {list.length === 1 ? "note" : "notes"}</span></header>
          <ul className="lines panel">{list.map(n => {
            const known = lessonsOf(c).some(l => l.id === n.lesson);
            return <li key={n.lesson} className="noted"><div><h3>{known ? <Link to={`/c/${c.id}/l/${n.lesson}`}>{lessonTitle(c, n.lesson)}</Link> : lessonTitle(c, n.lesson)}</h3><span className="soft">{studied(n.at)}</span></div><p className="body">{n.body}</p></li>;
          })}</ul></section>
      ))}
    </div>
  );
}

export function Bookmarks() {
  useTitle("Bookmarks");
  const { courses, marks } = useData();
  return (
    <div className="page">
      <PageHead title="Bookmarks">{marks.length === 0 ? <>No bookmarks yet. Use Bookmark at the top of any lesson. <Link to="/library">Open the library</Link></> : "Lessons you saved to come back to."}</PageHead>
      {courses.map(c => [c, marks.filter(m => m.course === c.id)] as const).filter(g => g[1].length).map(([c, list]) => (
        <section key={c.id}><header className="group"><h2>{c.code}</h2><span className="soft">{list.length} {list.length === 1 ? "lesson" : "lessons"}</span></header>
          <ul className="lines panel">{list.map(m => <li key={m.lesson} className="line"><Link to={`/c/${c.id}/l/${m.lesson}`}><b>{lessonTitle(c, m.lesson)}</b></Link>
            <button className="bare" aria-label={`Remove bookmark: ${lessonTitle(c, m.lesson)}`} onClick={() => setMark(c.id, m.lesson, false)}>Remove</button></li>)}</ul></section>
      ))}
    </div>
  );
}

export function Paths() {
  useTitle("Learning Paths");
  const { paths, courses } = useData(), act = useAction(), [title, setTitle] = useState("");
  return (
    <div className="page">
      <PageHead title="Learning Paths">Put courses in the order you want to study them. The dashboard shows the next one.</PageHead>
      {paths.map(p => <PathCard key={p.id} path={p} courses={courses} />)}
      <section><header className="group"><h2>New path</h2></header>
        <form className="inline" onSubmit={submit(async () => { if (title.trim() && await act.run(() => save(() => db.from("paths").insert({ title: title.trim(), position: lastPosition(paths) }), "paths"))) setTitle(""); })}>
          <Field label="Path name" value={title} onChange={setTitle} required maxLength={120} /><button className="btn two" disabled={act.busy}>Add path</button>{act.error}</form></section>
    </div>
  );
}
function PathCard({ path, courses }: { path: Path; courses: Course[] }) {
  const { progress } = useData(), act = useAction(), [pick, setPick] = useState("");
  const left = courses.filter(c => !path.courses.some(x => x.id === c.id)), add = left.find(c => c.uuid === pick) ?? left[0];
  const row = (uuid: string) => db.from("path_courses").delete().eq("path_id", path.id).eq("course_id", uuid);
  return (
    <section>
      <header className="group"><h2>{path.title}</h2><Confirm label="Delete path" sure={`Delete the path "${path.title}"? Its courses stay.`} disabled={act.busy} onYes={() => act.run(() => save(() => db.from("paths").delete().eq("id", path.id), "paths", "path_courses"))} /></header>
      {act.error}
      {path.courses.length === 0 && <p className="soft">No courses in this path yet.</p>}
      {path.courses.length > 0 && <ol className="lines panel">{path.courses.map((x, i) => {
        const c = courses.find(c => c.id === x.id)!;
        return <li key={x.id} className="line"><span className="step"><span className="n">{i + 1}</span><span><Link to={`/c/${c.id}`}><b>{c.code}</b></Link> <span className="soft">{c.title}. {stats(c, progress[c.id] ?? EMPTY).status}</span></span></span>
          <span className="acts"><Order name={c.code} first={!i} last={i === path.courses.length - 1} busy={act.busy} onMove={by => act.run(() => save(() => db.from("path_courses").update({ position: moved(path.courses, i, by) }).eq("path_id", path.id).eq("course_id", x.uuid), "path_courses"))} />
            <button className="bare" aria-label={`Remove ${c.code} from ${path.title}`} onClick={() => act.run(() => save(() => row(x.uuid), "path_courses"))}>Remove</button></span></li>;
      })}</ol>}
      {add && <form className="inline" onSubmit={submit(() => act.run(() => save(() => db.from("path_courses").insert({ path_id: path.id, course_id: add.uuid, position: lastPosition(path.courses) }), "path_courses")))}>
        <Pick label={`Add to ${path.title}`} value={add.uuid} onChange={setPick}>{left.map(c => <option key={c.uuid} value={c.uuid}>{c.code}, {c.title}</option>)}</Pick><button className="btn two" disabled={act.busy}>Add to path</button></form>}
    </section>
  );
}
