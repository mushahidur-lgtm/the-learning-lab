import { useState } from "react";
import { db } from "./db.ts";
import {
  lastPosition,
  lessonsOf,
  udemyChoices,
  udemyCourseUrl,
  type Course,
  type Lesson,
  type Module,
} from "./model.ts";
import { save, useData, type Udemy, type UdemyLink } from "./store.ts";
import { Confirm, Field, Pick, submit, useAction } from "./forms.tsx";

const https = (s: string) => /^https:\/\/\S+$/.test(s.trim());
function Done({ on, name, onChange }: { on: boolean; name: string; onChange: (on: boolean) => Promise<unknown> }) {
  const [want, setWant] = useState<boolean>(); // shows the tick while it is being saved, and takes it back if that fails
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={want ?? on}
        onChange={async e => {
          setWant(e.target.checked);
          await onChange(e.target.checked);
          setWant(undefined);
        }}
      />
      Done<span className="sr">: {name}</span>
    </label>
  );
}

/** Links to Udemy. The owner types the details; nothing is read from Udemy, and lessons open there. */
export function UdemySection({ course }: { course: Course }) {
  const list = useData().udemy.filter(u => u.course === course.id),
    [adding, setAdding] = useState(false);
  return (
    <section>
      <header className="group">
        <h2>On Udemy</h2>
        {!adding && (
          <button className="bare" onClick={() => setAdding(true)}>
            Add Udemy course
          </button>
        )}
      </header>
      {list.length === 0 && !adding && <p className="soft">Link a Udemy course to follow it beside this one.</p>}
      {list.map(u => (
        <Item key={u.id} u={u} course={course} />
      ))}
      {adding && <UdemyForm course={course} position={lastPosition(list)} onDone={() => setAdding(false)} />}
    </section>
  );
}

function Item({ u, course }: { u: Udemy; course: Course }) {
  const act = useAction(),
    [mode, setMode] = useState<"" | "edit" | "link">("");
  const set = (t: "udemy_courses" | "udemy_links", id: string, on: boolean) =>
    act.run(() =>
      save(
        () =>
          db
            .from(t)
            .update({ done_at: on ? new Date().toISOString() : null })
            .eq("id", id),
        t,
      ),
    );
  const target = (l: UdemyLink) =>
    course.modules.find(m => m.id === l.target_id)?.title ?? lessonsOf(course).find(x => x.id === l.target_id)?.title;
  if (mode === "edit") return <UdemyForm course={course} old={u} position={u.position} onDone={() => setMode("")} />;
  return (
    <article className="udemy">
      {u.thumbnail && <img src={u.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" />}
      <div>
        <h3>{u.title}</h3>
        {u.instructor && <p className="soft">{u.instructor}</p>}
        <div className="buttons">
          <a className="btn two" href={u.url} target="_blank" rel="noreferrer">
            Open on Udemy
          </a>
          <Done on={!!u.done_at} name={u.title} onChange={on => set("udemy_courses", u.id, on)} />
          <button className="bare" onClick={() => setMode("edit")}>
            Edit<span className="sr"> {u.title}</span>
          </button>
          <button className="bare" onClick={() => setMode("link")}>
            Add lesson link
          </button>
        </div>
        {act.error}
        {u.links.length > 0 && (
          <ul className="lines">
            {u.links.map(l => (
              <li key={l.id} className="line">
                <span>
                  <a href={l.url} target="_blank" rel="noreferrer">
                    {l.title}
                  </a>
                  {target(l) && <span className="soft"> for {target(l)}</span>}
                </span>
                <span className="acts">
                  <Done on={!!l.done_at} name={l.title} onChange={on => set("udemy_links", l.id, on)} />
                  <button
                    className="bare"
                    aria-label={`Remove link ${l.title}`}
                    onClick={() =>
                      act.run(() => save(() => db.from("udemy_links").delete().eq("id", l.id), "udemy_links"))
                    }
                  >
                    Remove
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {mode === "link" && <LinkForm u={u} course={course} onDone={() => setMode("")} />}
      </div>
    </article>
  );
}

function UdemyForm({
  course,
  old,
  position,
  onDone,
}: {
  course: Course;
  old?: Udemy;
  position: number;
  onDone: () => void;
}) {
  const act = useAction(),
    [url, setUrl] = useState(old?.url ?? ""),
    [title, setTitle] = useState(old?.title ?? ""),
    [who, setWho] = useState(old?.instructor ?? ""),
    [img, setImg] = useState(old?.thumbnail ?? ""),
    [tried, setTried] = useState(false);
  const bad = !https(url) || (!!img.trim() && !https(img));
  return (
    <form
      className="form"
      noValidate
      onSubmit={submit(async () => {
        setTried(true);
        if (bad || !title.trim()) return;
        const row = { url: url.trim(), title: title.trim(), instructor: who.trim(), thumbnail: img.trim() || null };
        if (
          await act.run(() =>
            save(
              () =>
                old
                  ? db.from("udemy_courses").update(row).eq("id", old.id)
                  : db.from("udemy_courses").insert({ ...row, course_id: course.uuid, position }),
              "udemy_courses",
            ),
          )
        )
          onDone();
      })}
    >
      <Field
        label="Udemy address"
        type="url"
        value={url}
        onChange={setUrl}
        required
        error={tried && !https(url) ? "Paste the full address, starting with https://" : undefined}
      />
      <Field
        label="Course title"
        value={title}
        onChange={setTitle}
        required
        maxLength={300}
        error={tried && !title.trim() ? "Enter the title" : undefined}
      />
      <Field label="Instructor (optional)" value={who} onChange={setWho} maxLength={300} />
      <Field
        label="Picture address (optional)"
        type="url"
        value={img}
        onChange={setImg}
        error={tried && img.trim() && !https(img) ? "Paste the full address, starting with https://" : undefined}
      />
      {act.error}
      <div className="buttons">
        <button className="btn" disabled={act.busy}>
          Save
        </button>
        <button type="button" className="btn two" onClick={onDone}>
          Cancel
        </button>
        {old && (
          <Confirm
            label="Delete"
            sure={`Delete ${old.title} and its ${old.links.length} lesson ${old.links.length === 1 ? "link" : "links"}?`}
            disabled={act.busy}
            onYes={() =>
              act.run(() =>
                save(() => db.from("udemy_courses").delete().eq("id", old.id), "udemy_courses", "udemy_links"),
              )
            }
          />
        )}
      </div>
    </form>
  );
}

function LinkForm({ u, course, onDone }: { u: Udemy; course: Course; onDone: () => void }) {
  const act = useAction(),
    [url, setUrl] = useState(""),
    [title, setTitle] = useState(""),
    [to, setTo] = useState(""),
    [tried, setTried] = useState(false);
  return (
    <form
      className="form"
      noValidate
      onSubmit={submit(async () => {
        setTried(true);
        if (!https(url) || !title.trim()) return;
        if (
          await act.run(() =>
            save(
              () =>
                db.from("udemy_links").insert({
                  udemy_id: u.id,
                  url: url.trim(),
                  title: title.trim(),
                  target_id: to || null,
                  position: lastPosition(u.links),
                }),
              "udemy_links",
            ),
          )
        )
          onDone();
      })}
    >
      <Field
        label="Lesson address"
        type="url"
        value={url}
        onChange={setUrl}
        required
        error={tried && !https(url) ? "Paste the full address, starting with https://" : undefined}
      />
      <Field
        label="Name"
        value={title}
        onChange={setTitle}
        required
        maxLength={300}
        error={tried && !title.trim() ? "Enter a name" : undefined}
      />
      <Pick label="Belongs to" value={to} onChange={setTo}>
        <option value="">The whole course</option>
        {course.modules.map(m => (
          <optgroup key={m.id} label={m.title}>
            <option value={m.id}>All of {m.title}</option>
            {m.lessons.map(l => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </optgroup>
        ))}
      </Pick>
      {act.error}
      <div className="buttons">
        <button className="btn" disabled={act.busy}>
          Save link
        </button>
        <button type="button" className="btn two" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Udemy courses beside one lesson: its own, and those linked to the whole module. */
export function UdemyForLesson({ course, mod, lesson }: { course: Course; mod: Module; lesson: Lesson }) {
  const act = useAction(),
    [adding, setAdding] = useState(false);
  const links = useData()
    .udemy.filter(u => u.course === course.id)
    .flatMap(u => u.links)
    .filter(l => l.target_id === lesson.id || l.target_id === mod.id);
  return (
    <section className="extra">
      <header className="buttons">
        <h2>On Udemy</h2>
        {!adding && (
          <button className="bare" onClick={() => setAdding(true)}>
            Add Udemy course
          </button>
        )}
      </header>
      {links.length > 0 && (
        <ul className="lines">
          {links.map(l => (
            <li key={l.id} className="line">
              <span>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.title}
                </a>
                {l.target_id === mod.id && <span className="soft"> for all of {mod.title}</span>}
              </span>
              <span className="acts">
                <Done
                  on={!!l.done_at}
                  name={l.title}
                  onChange={on =>
                    act.run(() =>
                      save(
                        () =>
                          db
                            .from("udemy_links")
                            .update({ done_at: on ? new Date().toISOString() : null })
                            .eq("id", l.id),
                        "udemy_links",
                      ),
                    )
                  }
                />
                {l.target_id === lesson.id && (
                  <button
                    className="bare"
                    aria-label={`Remove ${l.title} from this lesson`}
                    onClick={() =>
                      act.run(() => save(() => db.from("udemy_links").delete().eq("id", l.id), "udemy_links"))
                    }
                  >
                    Remove
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {act.error}
      {adding && <AddToLesson course={course} lesson={lesson} onDone={() => setAdding(false)} />}
    </section>
  );
}

function AddToLesson({ course, lesson, onDone }: { course: Course; lesson: Lesson; onDone: () => void }) {
  const { udemy } = useData(),
    mine = udemy.filter(u => u.course === course.id),
    saved = udemyChoices(udemy, course.id, lesson.id);
  const act = useAction(),
    [pick, setPick] = useState(saved[0] ? udemyCourseUrl(saved[0].url) : ""),
    [url, setUrl] = useState(""),
    [title, setTitle] = useState(""),
    [who, setWho] = useState(""),
    [tried, setTried] = useState(false);
  const old = saved.find(u => udemyCourseUrl(u.url) === pick); // by address, so the choice holds once this course has its own copy
  return (
    <form
      className="form"
      noValidate
      onSubmit={submit(async () => {
        setTried(true);
        if (!old && (!https(url) || !title.trim())) return;
        const {
          url: link,
          title: name,
          instructor,
          thumbnail,
        } = old ?? { url: url.trim(), title: title.trim(), instructor: who.trim(), thumbnail: null };
        const home = udemyCourseUrl(link);
        if (
          await act.run(async () => {
            // Already saved in this course, perhaps by a first try that stopped half way: link it, don't add it twice
            const here = mine.find(u => udemyCourseUrl(u.url) === home);
            if (here?.links.some(l => l.target_id === lesson.id && l.url === link))
              throw new Error("That is already on this lesson.");
            const id =
              here?.id ??
              (await save(
                () =>
                  db
                    .from("udemy_courses")
                    .insert({
                      course_id: course.uuid,
                      url: home,
                      title: name,
                      instructor,
                      thumbnail,
                      position: lastPosition(mine),
                    })
                    .select("id")
                    .single(),
                "udemy_courses",
              ))!.id;
            await save(
              () =>
                db.from("udemy_links").insert({
                  udemy_id: id,
                  target_id: lesson.id,
                  url: link,
                  title: name,
                  position: lastPosition(here?.links ?? []),
                }),
              "udemy_links",
            );
          })
        )
          onDone();
      })}
    >
      {saved.length > 0 && (
        <Pick label="Udemy course" value={old ? pick : ""} onChange={setPick}>
          {saved.map(u => (
            <option key={u.id} value={udemyCourseUrl(u.url)}>
              {u.title}
            </option>
          ))}
          <option value="">A new one</option>
        </Pick>
      )}
      {!old && (
        <>
          <Field
            label="Udemy address"
            type="url"
            value={url}
            onChange={setUrl}
            required
            hint="A course, or one lecture in it"
            error={tried && !https(url) ? "Paste the full address, starting with https://" : undefined}
          />
          <Field
            label="Course title"
            value={title}
            onChange={setTitle}
            required
            maxLength={300}
            error={tried && !title.trim() ? "Enter the title" : undefined}
          />
          <Field label="Instructor (optional)" value={who} onChange={setWho} maxLength={300} />
        </>
      )}
      {act.error}
      <div className="buttons">
        <button className="btn" disabled={act.busy}>
          Add to lesson
        </button>
        <button type="button" className="btn two" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
