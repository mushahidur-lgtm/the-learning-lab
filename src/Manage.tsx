import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { db } from "./db.ts";
import { freeId, lastPosition, moved, parseWeight, readDraft, weightText, type Course, type Draft, type Manifest } from "./model.ts";
import { remove, save, useData, type Table } from "./store.ts";
import { findPackages, importPackages, type Found } from "./packages.ts";
import { Field, Order, Pick, submit, SubcategoryOptions, useAction } from "./forms.tsx";
import { Icon, PageHead } from "./ui.tsx";
import { Notice, useTitle } from "./App.tsx";

export function Organise() {
  useTitle("Organise library");
  const { tree, courses } = useData(), act = useAction(), [open, setOpen] = useState("");
  const move = (t: Table, list: { id: string; position: number }[], i: number) => (by: -1 | 1) =>
    act.run(() => save(() => db.from(t).update({ position: moved(list, i, by) }).eq("id", list[i].id), t));
  const add = (parent_id: string | null, title: string, kin: { position: number }[]) =>
    act.run(() => save(() => db.from("categories").insert({ title, parent_id, position: lastPosition(kin) }), "categories"));

  return (
    <div className="page">
      <PageHead title="Organise library">Rename, move, sort and remove. Removed things can be put back in <Link to="/settings">Settings</Link>.</PageHead>
      {act.error}
      {tree.map((cat, i) => (
        <section key={cat.id}>
          <header className="group"><h2>{cat.title}</h2>
            <span className="acts"><Order name={cat.title} first={!i} last={i === tree.length - 1} busy={act.busy} onMove={move("categories", tree, i)} />
              <EditToggle id={cat.id} name={cat.title} open={open} setOpen={setOpen} /></span></header>
          {open === cat.id && <EditCategory key={cat.id} id={cat.id} title={cat.title} onDone={() => setOpen("")} />}
          {cat.children.map((sub, j) => {
            const list = courses.filter(c => c.categoryId === sub.id).map(c => ({ ...c, slug: c.id, id: c.uuid }));
            return (
              <div key={sub.id} className="sub panel">
                <div className="line"><h3>{sub.title}</h3>
                  <span className="acts"><Order name={sub.title} first={!j} last={j === cat.children.length - 1} busy={act.busy} onMove={move("categories", cat.children, j)} />
                    <EditToggle id={sub.id} name={sub.title} open={open} setOpen={setOpen} /></span></div>
                {open === sub.id && <EditCategory key={sub.id} id={sub.id} title={sub.title} parent={cat.id} onDone={() => setOpen("")} />}
                <ul>{list.map((c, k) => (
                  <li key={c.id} className="line"><span><b>{c.code}</b> <span className="soft">{c.title}</span></span>
                    <span className="acts"><Order name={c.code} first={!k} last={k === list.length - 1} busy={act.busy} onMove={move("courses", list, k)} /><Link className="bare" to={`/c/${c.slug}/edit`} aria-label={`Edit ${c.code}`}>Edit</Link></span></li>
                ))}</ul>
                <Link className="bare" to={`/add?group=${sub.id}`}>Add course<span className="sr"> to {sub.title}</span></Link>
              </div>
            );
          })}
          <AddLine label={`New subcategory in ${cat.title}`} button="Add subcategory" busy={act.busy} onAdd={t => add(cat.id, t, cat.children)} />
        </section>
      ))}
      <section><header className="group"><h2>New category</h2></header><AddLine label="Category name" button="Add category" busy={act.busy} onAdd={t => add(null, t, tree)} /></section>
    </div>
  );
}
const EditToggle = ({ id, name, open, setOpen }: { id: string; name: string; open: string; setOpen: (s: string) => void }) =>
  <button className="bare" aria-expanded={open === id} aria-label={`Edit ${name}`} onClick={() => setOpen(open === id ? "" : id)}>Edit</button>;

function AddLine({ label, button, busy, onAdd }: { label: string; button: string; busy: boolean; onAdd: (title: string) => Promise<boolean> }) {
  const [t, setT] = useState("");
  return <form className="inline" onSubmit={submit(async () => { if (t.trim() && await onAdd(t.trim())) setT(""); })}>
    <Field label={label} value={t} onChange={setT} required maxLength={120} /><button className="btn two" disabled={busy}>{button}</button></form>;
}

function EditCategory({ id, title, parent, onDone }: { id: string; title: string; parent?: string; onDone: () => void }) {
  const { tree } = useData(), act = useAction(), [t, setT] = useState(title), [to, setTo] = useState(parent ?? "");
  const kin = tree.find(c => c.id === to)?.children ?? [];
  return (
    <form className="inline edit" onSubmit={submit(async () => {
      const row = { title: t.trim(), ...(parent && to !== parent && { parent_id: to, position: lastPosition(kin) }) };
      if (await act.run(() => save(() => db.from("categories").update(row).eq("id", id), "categories"))) onDone();
    })}>
      <Field label="Name" value={t} onChange={setT} required maxLength={120} />
      {parent && tree.length > 1 && <Pick label="Inside" value={to} onChange={setTo}>{tree.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</Pick>}
      <button className="btn" disabled={act.busy}>Save</button>
      <button type="button" className="btn two" disabled={act.busy} onClick={() => act.run(() => remove({ table: "categories", id, name: title }))}>Remove</button>
      {act.error}
    </form>
  );
}

export function AddCourse() {
  useTitle("Add a course");
  const { tree, slugs, courses } = useData(), [params] = useSearchParams(), go = useNavigate(), act = useAction();
  const subs = tree.flatMap(c => c.children), [group, setGroup] = useState(params.get("group") ?? "");
  const where = subs.some(s => s.id === group) ? group : subs[0]?.id ?? "";
  const [code, setCode] = useState(""), [title, setTitle] = useState(""), [about, setAbout] = useState("");
  return (
    <div className="page">
      <PageHead title="Add a course">{subs.length === 0 ? <>A course needs a subcategory to go in. <Link to="/organise">Add a category and subcategory</Link></> : "Start one by hand, or import packages below."}</PageHead>
      {subs.length > 0 && <>
        <form className="form" onSubmit={submit(() => {
          const slug = freeId(code, slugs);
          return act.run(async () => {
            await save(() => db.from("courses").insert({ slug, category_id: where, code: code.trim(), title: title.trim(), description: about.trim(), position: lastPosition(courses.filter(c => c.categoryId === where)) }), "courses");
            go(`/c/${slug}/edit`);
          });
        })}>
          <Field label="Short code" value={code} onChange={setCode} required maxLength={40} hint={courses.some(c => c.code.toLowerCase() === code.trim().toLowerCase()) ? "You already have a course with this code." : "For example AZ-900"} />
          <Field label="Title" value={title} onChange={setTitle} required maxLength={200} />
          <Field label="Description (optional)" value={about} onChange={setAbout} area={2} />
          <Pick label="Category" value={where} onChange={setGroup}><SubcategoryOptions tree={tree} /></Pick>
          {act.error}
          <button className="btn" disabled={act.busy}>Add course</button>
        </form>
      </>}
      <section><header className="group"><h2>Or import course packages</h2></header>
        <Import where={where} /></section>
    </div>
  );
}

export function Import({ where }: { where?: string }) {
  const { slugs, courses } = useData(), act = useAction(), [pack, setPack] = useState<{ found: Found[]; problems: string[] }>(), [done, setDone] = useState<string[]>([]);
  const all = pack && done.length === pack.found.length && done.length > 0;
  return (
    <div className="form">
      <p>Choose a folder with one or more packages. Each package is a folder with its own <code>course.json</code>.</p>
      <label className={courses.length ? "btn two file" : "btn file"}>Choose folder<input type="file" className="sr" multiple disabled={act.busy} {...{ webkitdirectory: "" }} onChange={async e => {
        const list = [...(e.target.files ?? [])].map(f => ({ path: f.webkitRelativePath || f.name, blob: f as Blob }));
        e.target.value = ""; setDone([]);
        setPack(await findPackages(list));
      }} /></label>
      {pack && <>
        {pack.problems.length > 0 && <div className="error" role="alert">{pack.problems.map(p => <p key={p}>{p}</p>)}</div>}
        {pack.found.length === 0 && !pack.problems.length && <p role="alert">There is no course.json in that folder.</p>}
        <ul className="lines">{pack.found.map(p => <li key={p.slug} className="line"><b>{p.code}</b><span className="soft">{done.includes(p.code) ? <><Icon name="check" />Imported</> : slugs.includes(p.slug) ? "Replaces its text and outline. Notes and progress stay." : p.place ? `${p.place.category}, ${p.place.subcategory}` : "New, in the category above"}</span></li>)}</ul>
        {act.error}
        <p className="sr" role="status">{act.busy ? `${done.length} of ${pack.found.length} imported` : ""}</p>
        {all ? <p role="status">All imported. <Link to="/library">Open the library</Link></p>
          : pack.found.length > 0 && <button className="btn" disabled={act.busy} onClick={() => { setDone([]); act.run(() => importPackages(pack.found, where, c => setDone(d => [...d, c]))); }}>{act.busy ? `Importing ${done.length + 1} of ${pack.found.length}` : `Import ${pack.found.length} ${pack.found.length === 1 ? "course" : "courses"}`}</button>}
      </>}
    </div>
  );
}

const lines = (s: string) => s.split("\n").map(x => x.trim()).filter(Boolean);
export function EditCourse() {
  const { id } = useParams(), { courses } = useData(), course = courses.find(c => c.id === id);
  return course ? <CourseForm key={course.uuid} course={course} /> : <Notice title="Course not found">It may have been removed. <Link to="/library">Open the library</Link></Notice>;
}
function CourseForm({ course }: { course: Course }) {
  useTitle(`Edit ${course.code}`);
  const { tree, courses } = useData(), go = useNavigate(), act = useAction();
  const key = `learning-lab-draft:${course.uuid}:outline`;
  const [saved] = useState(() => ({ code: course.code, title: course.title, about: course.description, where: course.categoryId, goals: (course.objectives ?? []).join("\n"), before: (course.prerequisites ?? []).join("\n"),
    mods: course.modules.map((m): Draft => ({ ...m, weight: m.weight ? weightText(m.weight) : "" })) }));
  const [draft] = useState(() => { try { return readDraft(localStorage.getItem(key), saved); } catch { return null; } }), first = draft ?? saved;
  const [code, setCode] = useState(first.code), [title, setTitle] = useState(first.title), [about, setAbout] = useState(first.about), [where, setWhere] = useState(first.where);
  const [goals, setGoals] = useState(first.goals), [before, setBefore] = useState(first.before), [mods, setMods] = useState(first.mods);
  const now = JSON.stringify({ code, title, about, where, goals, before, mods }), forget = () => { try { localStorage.removeItem(key); } catch { /* none kept */ } };
  useEffect(() => { try { if (now === JSON.stringify(saved)) localStorage.removeItem(key); else localStorage.setItem(key, now); } catch { /* no draft kept */ } }, [now, saved, key]);
  const ids = mods.flatMap(m => [m.id, ...m.lessons.map(l => l.id)]);
  const edit = (i: number, m: Partial<Draft>) => setMods(mods.map((x, k) => (k === i ? { ...x, ...m } : x)));
  const swap = <T,>(list: T[], i: number, by: number) => { const a = [...list]; [a[i], a[i + by]] = [a[i + by], a[i]]; return a; };
  const newId = (s: string) => freeId(s + "-" + Date.now().toString(36), ids);

  const send = () => act.run(async () => {
    if (mods.some(m => parseWeight(m.weight) === null)) throw new Error("An exam weight isn't a percentage. Use 20 or 15-20.");
    const manifest: Manifest = { entry: course.entry, entryLabel: course.entryLabel, source: course.source, ...(lines(goals).length && { objectives: lines(goals) }), ...(lines(before).length && { prerequisites: lines(before) }),
      modules: mods.map(({ weight, ...m }) => ({ ...m, title: m.title.trim(), ...(parseWeight(weight) && { weight: parseWeight(weight)! }), lessons: m.lessons.map(l => ({ ...l, title: l.title.trim() })) })) };
    await save(() => db.from("courses").update({ code: code.trim(), title: title.trim(), description: about.trim(), manifest,
      ...(where !== course.categoryId && { category_id: where, position: lastPosition(courses.filter(c => c.categoryId === where)) }) }).eq("id", course.uuid), "courses");
    forget(); go(`/c/${course.id}`);
  });
  return (
    <div className="page">
      <PageHead title={`Edit ${course.code}`}>{course.title}</PageHead>
      {draft && <p className="notice" role="status">These are your unsaved changes. Cancel brings back the saved course.</p>}
      <form className="form" onSubmit={submit(send)}>
        <Field label="Short code" value={code} onChange={setCode} required maxLength={40} />
        <Field label="Title" value={title} onChange={setTitle} required maxLength={200} />
        <Field label="Description" value={about} onChange={setAbout} area={2} />
        <Pick label="Category" value={where} onChange={setWhere}><SubcategoryOptions tree={tree} /></Pick>
        <Field label="Learning objectives" value={goals} onChange={setGoals} area={3} hint="One on each line" />
        <Field label="Prerequisites" value={before} onChange={setBefore} area={2} hint="One on each line" />
        <h2 className="group">Modules and lessons</h2>
        {mods.length === 0 && <p className="soft">No modules yet.</p>}
        {mods.map((m, i) => (
          <fieldset key={m.id} className="panel">
            <legend className="sr">Module {i + 1}: {m.title}</legend>
            <div className="mod"><Field label={`Module ${i + 1}`} value={m.title} onChange={title => edit(i, { title })} required maxLength={200} />
              <Field label="Exam weight, %" value={m.weight} onChange={weight => edit(i, { weight })} error={parseWeight(m.weight) === null ? "Use 20 or 15-20" : undefined} />
              <Order name={m.title || `module ${i + 1}`} first={!i} last={i === mods.length - 1} onMove={by => setMods(swap(mods, i, by))} />
              <button type="button" className="bare" aria-label={`Remove module ${m.title}`} onClick={() => setMods(mods.filter(x => x !== m))}>Remove</button></div>
            <ol className="lines">{m.lessons.map((l, j) => (
              <li key={l.id} className="mod"><Field label={`Lesson ${j + 1}`} value={l.title} required maxLength={200} onChange={title => edit(i, { lessons: m.lessons.map(x => (x === l ? { ...l, title } : x)) })} />
                <Order name={l.title || `lesson ${j + 1}`} first={!j} last={j === m.lessons.length - 1} onMove={by => edit(i, { lessons: swap(m.lessons, j, by) })} />
                <button type="button" className="bare" aria-label={`Remove lesson ${l.title}`} onClick={() => edit(i, { lessons: m.lessons.filter(x => x !== l) })}>Remove</button></li>
            ))}</ol>
            <button type="button" className="bare" onClick={() => edit(i, { lessons: [...m.lessons, { id: newId("lesson"), title: "" }] })}>Add lesson<span className="sr"> to {m.title}</span></button>
          </fieldset>
        ))}
        <button type="button" className="btn two" onClick={() => setMods([...mods, { id: newId("module"), title: "", weight: "", lessons: [] }])}>Add module</button>
        <p className="soft">Write a lesson's text on its own page, with Edit text.</p>
        {act.error}
        <div className="buttons"><button className="btn" disabled={act.busy}>Save course</button><Link className="btn two" to={`/c/${course.id}`} onClick={forget}>Cancel</Link>
          <button type="button" className="btn two end" disabled={act.busy} onClick={() => act.run(async () => { await remove({ table: "courses", id: course.uuid, name: course.code }); forget(); go("/library"); })}>Remove course</button></div>
      </form>
    </div>
  );
}
