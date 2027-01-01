import { useState } from "react";
import { Link } from "react-router";
import { findPackages, importPackages, previewImport, type Change } from "./packages.ts";
import { useData } from "./store.ts";
import { useAction, usePlace } from "./forms.tsx";
import { Icon } from "./ui.tsx";

const n = (x: number, one: string, many = one + "s") => `${x} ${x === 1 ? one : many}`;
const List = ({ title, items }: { title: string; items: string[] }) =>
  items.length === 0 ? null : (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
/** What would be lost from view. It stays in the earlier version. */
const risky = (c: Change) =>
  c.removed.length + c.edited.length + c.textLost.length + (c.untracked ? c.changed.length : 0);
const summary = (c: Change) =>
  c.is === "new"
    ? `New, ${n(c.added.length, "lesson")}`
    : c.is === "same"
      ? "Nothing changed"
      : [
          c.back && "Comes back into the library",
          c.added.length && n(c.added.length, "new lesson"),
          c.changed.length + c.edited.length && n(c.changed.length + c.edited.length, "changed lesson"),
          c.removed.length && `${n(c.removed.length, "lesson")} taken out`,
          c.textLost.length && `${n(c.textLost.length, "lesson")} without text`,
          c.details.length &&
            n(
              c.details.length,
              c.added.length + c.changed.length + c.edited.length + c.removed.length + c.textLost.length
                ? "other change"
                : "change",
            ),
        ]
          .filter(Boolean)
          .join(", ");

export function Import({ group }: { group?: string }) {
  const { courses, upgraded } = useData(),
    at = usePlace(group),
    look = useAction(),
    go = useAction(),
    [list, setList] = useState<Change[]>(),
    [problems, setProblems] = useState<string[]>([]),
    [off, setOff] = useState<string[]>([]),
    [step, setStep] = useState(""),
    [done, setDone] = useState<string[]>([]);
  const todo = list?.filter(c => c.is !== "same") ?? [],
    chosen = todo.filter(c => !off.includes(c.found.slug)),
    homeless = !done.length && chosen.some(c => c.homeless),
    warn = chosen.reduce((s, c) => s + risky(c), 0);
  if (!upgraded) return <p className="soft">Importing needs the database update described in the README.</p>;
  return (
    <div className="form wide">
      <p>
        Choose a folder with one or more packages. Each package is a folder with its own <code>course.json</code>. You
        see what would change before anything does.
      </p>
      <label className="btn two file">
        {look.busy ? "Comparing with your library" : "Choose folder"}
        <input
          type="file"
          className="sr"
          multiple
          disabled={look.busy || go.busy}
          {...{ webkitdirectory: "" }}
          onChange={e => {
            const files = [...(e.target.files ?? [])].map(f => ({
              path: f.webkitRelativePath || f.name,
              blob: f as Blob,
            }));
            e.target.value = "";
            if (!files.length) return;
            setDone([]);
            setList(undefined);
            setOff([]);
            setProblems([]);
            look.run(async () => {
              const p = await findPackages(files);
              setProblems(
                p.problems.length || p.found.length ? p.problems : ["There is no course.json in that folder."],
              );
              if (p.found.length) setList(await previewImport(p.found));
            });
          }}
        />
      </label>
      {look.error}
      {problems.length > 0 && (
        <div className="error" role="alert">
          {problems.map(p => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
      {list && (
        <>
          <ul className="lines panel changes">
            {list.map(c => {
              const f = c.found,
                id = `i-${f.slug}`;
              return (
                <li key={f.slug} className="change">
                  <div className="line">
                    <label>
                      {c.is === "same" ? (
                        <Icon name="check" />
                      ) : (
                        <input
                          type="checkbox"
                          checked={!off.includes(f.slug)}
                          disabled={go.busy}
                          aria-describedby={id}
                          onChange={() =>
                            setOff(off.includes(f.slug) ? off.filter(x => x !== f.slug) : [...off, f.slug])
                          }
                        />
                      )}
                      <b>{f.code}</b>
                    </label>
                    <span className="soft" id={id}>
                      {summary(c)}
                      {c.is === "new" && f.place && `, in ${f.place.subcategory}`}
                    </span>
                  </div>
                  {c.is === "update" && (
                    <details className="more">
                      <summary>
                        <Icon name="right" />
                        <span>What changes in {f.code}</span>
                      </summary>
                      {c.back && <p>It was removed, and comes back into the library.</p>}
                      <List title="New lessons" items={c.added} />
                      <List title="Changed lessons" items={c.changed} />
                      {c.untracked && c.changed.length > 0 && (
                        <p className="soft">
                          This course was imported before edits were tracked, so these may include your own changes.
                        </p>
                      )}
                      <List title="Edited by you in the app, and replaced by the package's text" items={c.edited} />
                      <List title="Lessons that lose their text, because the package has none" items={c.textLost} />
                      <List
                        title="Lessons taken out"
                        items={c.removed.map(
                          r =>
                            r.title +
                            (r.kept && `. You have ${r.kept} on it, which is kept but no longer shown in the course`),
                        )}
                      />
                      <List title="Other parts of the course" items={c.details} />
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
          {warn > 0 && (
            <p className="notice" role="note">
              {n(warn, "lesson")} would be replaced or taken out. The version you have now is kept, and you can go back
              to it from Edit course.
            </p>
          )}
          {homeless && (
            <div className="form">
              <p>
                Choose a category for{" "}
                {chosen
                  .filter(c => c.homeless)
                  .map(c => c.found.code)
                  .join(", ")}
                .
              </p>
              {at.fields}
            </div>
          )}
          {go.error}
          <p className="sr" role="status">
            {go.busy ? step.replace(/\d+ of /, "") : ""}
          </p>
          {done.length ? (
            <div>
              <p role="status">{n(done.length, "course")} imported.</p>
              <div className="buttons">
                {done.map(id => (
                  <Link key={id} className="btn two" to={`/c/${id}`}>
                    {done.length === 1 ? "Open course" : `Open ${courses.find(c => c.id === id)?.code ?? id}`}
                  </Link>
                ))}
                <Link className="btn two" to={`/plan?course=${done[0]}`}>
                  Plan study time
                </Link>
              </div>
            </div>
          ) : todo.length === 0 ? (
            <p role="status">Your library already has all of this.</p>
          ) : (
            <div className="buttons">
              <button
                className="btn"
                disabled={go.busy || !chosen.length || (homeless && !at.named)}
                onClick={() =>
                  go.run(async () =>
                    setDone(
                      await importPackages(
                        chosen.map(c => c.found),
                        at.place,
                        setStep,
                      ),
                    ),
                  )
                }
              >
                {go.busy ? step || "Importing" : `Import ${n(chosen.length, "course")}`}
              </button>
              <button className="btn two" disabled={go.busy} onClick={() => setList(undefined)}>
                Cancel
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
