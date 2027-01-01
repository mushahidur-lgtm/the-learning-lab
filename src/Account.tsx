import { useState } from "react";
import { db } from "./db.ts";
import { cleanProgress, lessonsOf, readOld } from "./model.ts";
import {
  deleteForever,
  flush,
  getProgress,
  hasUnsaved,
  holdPractice,
  putBack,
  setProgress,
  useData,
  useStore,
} from "./store.ts";
import { Confirm, useAction } from "./forms.tsx";
import { useTitle } from "./App.tsx";
import { BackupSection } from "./Backup.tsx";
import { SecuritySection } from "./Security.tsx";
import { remember, remembered } from "./remembered.ts";
import { PageHead } from "./ui.tsx";
import { usePip } from "./Mascot.tsx";
import { pickTheme, savedTheme, THEMES, type Theme, PIPS, pickPip, type PipMode } from "./theme.ts";

const OLD = "learning-lab-progress";
export function Settings() {
  const pip = usePip();
  useTitle("Settings");
  const { user } = useStore(),
    { removed, courses } = useData(),
    act = useAction(),
    out = useAction(),
    bin = useAction(),
    [said, say] = useState("");
  const [here] = useState(() => {
    try {
      return Object.keys(cleanProgress(JSON.parse(localStorage.getItem(OLD) ?? "{}"))).length > 0;
    } catch {
      return false;
    }
  });
  const [stuck, setStuck] = useState(false),
    [theme, setTheme] = useState(savedTheme),
    [start, setStart] = useState(() => !remembered(user?.id, "no-start"));

  const bring = (v: unknown) => {
    let n = 0;
    const names: string[] = [];
    for (const [id, old] of Object.entries(readOld(v))) {
      const c = courses.find(c => c.id === id);
      if (!c) continue;
      const known = new Set(lessonsOf(c).map(l => l.id)),
        had = getProgress(id);
      const fresh = Object.fromEntries(
        Object.entries(old.done).filter(([l, t]) => known.has(l) && typeof t === "number" && !had.done[l]),
      );
      const when = Math.max(0, old.last ?? 0, ...Object.values(old.done), had.last ?? 0) || undefined;
      // Practice results are merged by the course's own page, which knows what they mean
      if (old.state !== undefined && had.state !== undefined) holdPractice(id, old.state);
      setProgress(
        id,
        p => ({ ...p, done: { ...fresh, ...p.done }, at: p.at ?? old.at, state: p.state ?? old.state }),
        when,
      );
      n += Object.keys(fresh).length;
      names.push(c.code);
    }
    if (!names.length) throw new Error("There is no progress for your courses in that file.");
    say(
      `Imported ${names.join(", ")}: ${n} more finished ${n === 1 ? "lesson" : "lessons"}, plus any practice results. Nothing was overwritten.`,
    );
  };
  const leave = (scope: "local" | "global") =>
    out.run(async () => {
      if (!stuck) {
        await flush();
        if (hasUnsaved()) {
          setStuck(true);
          return;
        }
      }
      const { error } = await db.auth.signOut({ scope });
      if (error) throw new Error("Could not sign out. Check your connection, then try again.");
    });
  return (
    <div className="page">
      <PageHead title="Settings" />
      <section>
        <header className="group">
          <h2>Appearance</h2>
        </header>
        <fieldset className="choices">
          <legend className="sr">Appearance</legend>
          {(Object.keys(THEMES) as Theme[]).map(t => (
            <label key={t}>
              <input
                type="radio"
                name="theme"
                checked={theme === t}
                onChange={() => {
                  setTheme(t);
                  pickTheme(t);
                }}
              />
              {THEMES[t]}
            </label>
          ))}
        </fieldset>
        <fieldset className="choices">
          <legend>Pip</legend>
          {(Object.keys(PIPS) as PipMode[]).map(v => (
            <label key={v}>
              <input type="radio" name="pip" checked={pip === v} onChange={() => pickPip(v)} />
              {PIPS[v]}
            </label>
          ))}
        </fieldset>
        <p className="soft">Quiet stops Pip from moving. Hidden takes Pip off every page. Kept in this browser.</p>
        <label className="check">
          <input
            type="checkbox"
            checked={start}
            onChange={e => {
              setStart(e.target.checked);
              remember(user?.id, "no-start", !e.target.checked);
            }}
          />{" "}
          Show the Get started card on the dashboard
        </label>
      </section>
      <section>
        <header className="group">
          <h2>Account</h2>
        </header>
        <p>Signed in as {user?.email}.</p>
        {stuck && (
          <p className="error" role="alert">
            Some changes haven't been saved online yet. They stay in this browser and are sent when you sign in here
            again.
          </p>
        )}
        {out.error}
        <div className="buttons">
          <button className="btn two" disabled={out.busy} onClick={() => leave("local")}>
            {stuck ? "Sign out anyway" : "Sign out"}
          </button>
          <Confirm
            label="Sign out on all devices"
            yes="Sign out"
            sure="Sign out here and everywhere else? Other devices can stay signed in for up to an hour."
            disabled={out.busy}
            onYes={() => leave("global")}
          />
        </div>
      </section>
      <SecuritySection />
      <BackupSection />
      <section>
        <header className="group">
          <h2>Import earlier progress</h2>
        </header>
        <p>
          From the original CCAO-F page: open it where you studied, choose Save progress to a file, then choose that
          file here. Results are added to what you have.
        </p>
        <div className="buttons">
          <label className="btn two file">
            Choose file
            <input
              type="file"
              className="sr"
              accept=".json,application/json"
              onChange={e => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f)
                  act.run(async () => {
                    say("");
                    let v;
                    try {
                      v = JSON.parse(await f.text());
                    } catch {
                      throw new Error("That file isn't saved progress.");
                    }
                    bring(v);
                  });
              }}
            />
          </label>
          {here && (
            <button
              className="btn two"
              onClick={() =>
                act.run(async () => {
                  say("");
                  bring(JSON.parse(localStorage.getItem(OLD)!));
                })
              }
            >
              Use progress saved in this browser before sign-in
            </button>
          )}
        </div>
        {act.error}
        {said && <p role="status">{said}</p>}
      </section>
      <section>
        <header className="group">
          <h2>Removed</h2>
        </header>
        {removed.length === 0 && (
          <p className="soft">Nothing here. Categories and courses you remove can be put back from this list.</p>
        )}
        {bin.error}
        <ul className={removed.length ? "lines panel" : "lines"}>
          {removed.map(r => (
            <li key={r.id} className="line">
              <b>{r.name}</b>
              <span className="acts">
                <button
                  className="btn two"
                  disabled={bin.busy}
                  aria-label={`Put back ${r.name}`}
                  onClick={() => bin.run(() => putBack(r))}
                >
                  Put back
                </button>
                <Confirm
                  label="Delete for good"
                  sure={
                    r.table === "courses"
                      ? `Delete ${r.name} with its files, notes and progress?`
                      : `Delete ${r.name} and every course in it, with their files, notes and progress?`
                  }
                  disabled={bin.busy}
                  onYes={() => bin.run(() => deleteForever(r))}
                />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
