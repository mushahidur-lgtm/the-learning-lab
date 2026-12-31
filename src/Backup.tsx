import { useState } from "react";
import { KINDS, type Kind } from "./backup.ts";
import { makeBackup, previewRestore, runRestore, type Preview, type Report } from "./restore.ts";
import { useData } from "./store.ts";
import { useAction } from "./forms.tsx";
import { Icon } from "./ui.tsx";

const kinds = Object.keys(KINDS) as Kind[];
const date = (s: string) => s ? new Date(s).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" }) : "an unknown date";
const Names = ({ title, list }: { title: string; list: { kind: Kind; name: string; why?: string }[] }) => list.length === 0 ? null : (
  <details className="more"><summary><Icon name="right" /><span>{title} ({list.length})</span></summary>
    <ul className="lines">{list.slice(0, 200).map((x, i) => <li key={i} className="line"><span>{KINDS[x.kind]}: <b>{x.name}</b></span>{x.why && <span className="soft">{x.why}</span>}</li>)}</ul>
    {list.length > 200 && <p className="soft">And {list.length - 200} more.</p>}</details>
);

/** Settings, Your data: download everything, or bring a downloaded file back. */
export function BackupSection() {
  const { upgraded } = useData(), save = useAction(), open = useAction(), go = useAction();
  const [look, setLook] = useState<Preview>(), [step, setStep] = useState(""), [report, setReport] = useState<Report>();
  const adding = look ? look.plan.items.filter(i => i.is === "add").length : 0, files = look ? look.missing.reduce((n, m) => n + m.paths.length, 0) : 0;
  const close = () => { setLook(undefined); setStep(""); };
  return (
    <section aria-labelledby="backup"><header className="group"><h2 id="backup">Your data</h2></header>
      <p>The free database plan keeps no backups, so download one now and then. It holds your courses with their text, progress, practice, notes, bookmarks, Udemy links, paths and study records. Earlier versions of courses aren't in it.</p>
      {!upgraded && <p className="soft">Backups need the database update described in the README.</p>}
      {save.error}
      <div className="buttons">
        <button className="btn two" disabled={save.busy || go.busy || !upgraded} onClick={() => save.run(async () => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(await makeBackup());
          a.download = `learning-lab-${new Date().toISOString().slice(0, 10)}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        })}>{save.busy ? "Preparing the backup" : "Download a backup"}</button>
        {upgraded && <label className="btn two file">{open.busy ? "Checking the file" : "Restore a backup"}<input type="file" className="sr" accept=".zip,application/zip" disabled={open.busy || go.busy} onChange={e => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (f) { close(); setReport(undefined); open.run(async () => setLook(await previewRestore(f))); }
        }} /></label>}
      </div>
      {open.error}
      {look && <div className="panel box" role="group" aria-labelledby="restore">
        <h3 id="restore">Backup from {date(look.backup.saved)}</h3>
        <p>{adding + files ? "Nothing has changed yet. This is what restoring would do." : "Everything in this backup is already here. There is nothing to restore."}</p>
        <ul className="lines">{kinds.map(k => {
          const n = (is: string) => look.plan.items.filter(i => i.kind === k && i.is === is).length, bad = look.backup.failed.filter(f => f.kind === k).length;
          const parts = [n("add") && `${n("add")} to add`, n("same") && `${n("same")} already here`, n("kept") && `${n("kept")} different here, kept as they are`, bad && `${bad} can't be restored`].filter(Boolean);
          return parts.length > 0 && <li key={k} className="line"><b>{KINDS[k]}</b><span className="soft">{parts.join(", ")}</span></li>;
        })}
          {files > 0 && <li className="line"><b>Lost course files</b><span className="soft">{files} to add</span></li>}</ul>
        <Names title="Will be added" list={look.plan.items.filter(i => i.is === "add")} />
        <Names title="Different here, and kept as they are" list={look.plan.items.filter(i => i.is === "kept")} />
        <Names title="Can't be restored" list={look.backup.failed} />
        {look.plan.items.some(i => i.is === "add" && ["lesson_progress", "bookmarks", "notes"].includes(i.kind)) && <p className="soft">Lessons, notes and bookmarks you took away after this backup come back too.</p>}
        {go.error}
        <p className="sr" role="status">{go.busy ? step.replace(/, .*/, "") : ""}</p>
        <div className="buttons">
          {adding + files > 0 && <button className="btn" disabled={go.busy} onClick={() => go.run(async () => { setReport(await runRestore(look.backup, setStep)); close(); })}>{go.busy ? step || "Restoring" : `Restore ${adding || files} ${adding ? (adding === 1 ? "record" : "records") : files === 1 ? "file" : "files"}`}</button>}
          <button className="btn two" disabled={go.busy} onClick={close}>{adding + files ? "Cancel" : "Close"}</button></div>
      </div>}
      {report && <div role="status">
        <p><Icon name="check" /> Restored. {Object.values(report.added).reduce((a, b) => a + b, 0)} records and {report.files} files were added, {report.same} were already here, {report.kept.length} were kept as they are here, and {report.failed.length} couldn't be restored.</p>
        <Names title="Couldn't be restored" list={report.failed} /></div>}
    </section>
  );
}
