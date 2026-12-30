import { useState } from "react";
import { db } from "./db.ts";
import { cleanProgress, lessonsOf, readOld } from "./model.ts";
import { deleteForever, exportAll, flush, getProgress, hasUnsaved, holdPractice, putBack, setProgress, useData, useStore } from "./store.ts";
import { Confirm, useAction } from "./forms.tsx";
import { useTitle } from "./App.tsx";
import { PageHead } from "./ui.tsx";
import { pickTheme, savedTheme, THEMES, type Theme } from "./theme.ts";

const OLD = "learning-lab-progress";
export function Settings() {
  useTitle("Settings");
  const { user } = useStore(), { removed, courses } = useData(), act = useAction(), out = useAction(), bin = useAction(), pack = useAction(), [said, say] = useState("");
  const [here] = useState(() => { try { return Object.keys(cleanProgress(JSON.parse(localStorage.getItem(OLD) ?? "{}"))).length > 0; } catch { return false; } });
  const [stuck, setStuck] = useState(false), [theme, setTheme] = useState(savedTheme);

  const bring = (v: unknown) => {
    let n = 0; const names: string[] = [];
    for (const [id, old] of Object.entries(readOld(v))) {
      const c = courses.find(c => c.id === id);
      if (!c) continue;
      const known = new Set(lessonsOf(c).map(l => l.id)), had = getProgress(id);
      const fresh = Object.fromEntries(Object.entries(old.done).filter(([l, t]) => known.has(l) && typeof t === "number" && !had.done[l]));
      const when = Math.max(0, old.last ?? 0, ...Object.values(old.done), had.last ?? 0) || undefined;
      // Practice results are merged by the course's own page, which knows what they mean
      if (old.state !== undefined && had.state !== undefined) holdPractice(id, old.state);
      setProgress(id, p => ({ ...p, done: { ...fresh, ...p.done }, at: p.at ?? old.at, state: p.state ?? old.state }), when);
      n += Object.keys(fresh).length; names.push(c.code);
    }
    if (!names.length) throw new Error("There is no progress for your courses in that file.");
    say(`Imported ${names.join(", ")}: ${n} more finished ${n === 1 ? "lesson" : "lessons"}, plus any practice results. Nothing was overwritten.`);
  };
  const leave = () => out.run(async () => {
    if (!stuck) { await flush(); if (hasUnsaved()) { setStuck(true); return; } }
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) throw new Error("Could not sign out. Try again.");
  });
  return (
    <div className="page">
      <PageHead title="Settings" />
      <section><header className="group"><h2>Appearance</h2></header>
        <fieldset className="choices"><legend className="sr">Appearance</legend>{(Object.keys(THEMES) as Theme[]).map(t => <label key={t}><input type="radio" name="theme" checked={theme === t} onChange={() => { setTheme(t); pickTheme(t); }} />{THEMES[t]}</label>)}</fieldset></section>
      <section><header className="group"><h2>Account</h2></header>
        <p>Signed in as {user?.email}.</p>
        {stuck && <p className="error" role="alert">Some changes haven't been saved online yet. They stay in this browser and are sent when you sign in here again.</p>}
        {out.error}<button className="btn two" disabled={out.busy} onClick={leave}>{stuck ? "Sign out anyway" : "Sign out"}</button></section>
      <section><header className="group"><h2>Your data</h2></header>
        <p>The free database plan keeps no backups. Download a copy now and then: a zip with your progress, notes, bookmarks and links, and every course in your library as a folder you can import again. Removed courses are left out.</p>
        {pack.error}
        <button className="btn two" disabled={pack.busy} onClick={() => pack.run(async () => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(await exportAll());
          a.download = `learning-lab-${new Date().toISOString().slice(0, 10)}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        })}>{pack.busy ? "Preparing the download" : "Download my data"}</button></section>
      <section><header className="group"><h2>Import earlier progress</h2></header>
        <p>From the original CCAO-F page: open it where you studied, choose Save progress to a file, then choose that file here. Results are added to what you have.</p>
        <div className="buttons">
          <label className="btn two file">Choose file<input type="file" className="sr" accept=".json,application/json" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) act.run(async () => { say(""); let v; try { v = JSON.parse(await f.text()); } catch { throw new Error("That file isn't saved progress."); } bring(v); }); }} /></label>
          {here && <button className="btn two" onClick={() => act.run(async () => { say(""); bring(JSON.parse(localStorage.getItem(OLD)!)); })}>Use progress saved in this browser before sign-in</button>}
        </div>
        {act.error}{said && <p role="status">{said}</p>}</section>
      <section><header className="group"><h2>Removed</h2></header>
        {removed.length === 0 && <p className="soft">Nothing here. Categories and courses you remove can be put back from this list.</p>}
        {bin.error}
        <ul className={removed.length ? "lines panel" : "lines"}>{removed.map(r => <li key={r.id} className="line"><b>{r.name}</b><span className="acts">
          <button className="btn two" disabled={bin.busy} aria-label={`Put back ${r.name}`} onClick={() => bin.run(() => putBack(r))}>Put back</button>
          <Confirm label="Delete for good" sure={r.table === "courses" ? `Delete ${r.name} with its files, notes and progress?` : `Delete ${r.name} and every course in it, with their files, notes and progress?`} disabled={bin.busy} onYes={() => bin.run(() => deleteForever(r))} /></span></li>)}</ul></section>
    </div>
  );
}
