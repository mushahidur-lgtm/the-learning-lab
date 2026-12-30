import { db } from "./db.ts";
import { freeId, isObj, lastPosition, readPackage } from "./model.ts";
import { putFile, reload, save } from "./store.ts";

export type Entry = { path: string; blob: Blob };
export type Found = ReturnType<typeof readPackage> & { files: Entry[]; place?: { category: string; subcategory: string } };

/** Finds every course.json in a chosen folder. library.json, if there, says which category each course goes in. */
export async function findPackages(entries: Entry[]): Promise<{ found: Found[]; problems: string[] }> {
  const json = async (e: Entry): Promise<unknown> => { try { return JSON.parse(await e.blob.text()); } catch { throw new Error("the file isn't valid JSON."); } };
  const places = new Map<string, { n: number; category: string; subcategory: string }>(), problems: string[] = [], found: Found[] = [];
  const lib = entries.find(e => /(^|\/)library\.json$/.test(e.path));
  if (lib) try {
    const tree: any = await json(lib);
    let n = 0;
    for (const c of tree) for (const s of c.children) for (const id of s.courses) places.set(id, { n: n++, category: c.title, subcategory: s.title });
  } catch { problems.push("library.json could not be read, so choose a category yourself."); }
  for (const e of entries.filter(e => /(^|\/)course\.json$/.test(e.path))) {
    const dir = e.path.slice(0, -"course.json".length);
    const files = entries.filter(f => f.path.startsWith(dir)).map(f => ({ path: f.path.slice(dir.length), blob: f.blob }));
    try {
      const raw = await json(e), p = readPackage(raw, new Set(files.map(f => f.path)));
      if (!p.slug) throw new Error('"id" needs letters or numbers.');
      if (found.some(f => f.slug === p.slug)) throw new Error(`the folder has two courses called "${p.slug}".`);
      const at = isObj(raw) ? places.get(raw.id as string) : undefined;
      found.push({ ...p, files, place: at && { category: at.category, subcategory: at.subcategory } });
    } catch (x: any) { problems.push(`${dir || "course.json"}: ${x.message}`); }
  }
  const order = (f: Found) => places.get(f.slug)?.n ?? 1e6;
  return { found: found.sort((a, b) => order(a) - order(b)), problems };
}

/** Adds new courses and updates existing ones. Progress and notes never change, and a course only moves if its category was removed. */
export async function importPackages(list: Found[], fallback: string | undefined, step: (done: string) => void) {
  const read = async (t: "categories" | "courses") => { const { data, error } = await db.from(t).select("*"); if (error) throw new Error("The library could not be read. Check your connection, then try again."); return data as any[]; };
  const [cats, courses] = await Promise.all([read("categories"), read("courses")]);
  const category = async (title: string, parent: string | null) => {
    const kin = cats.filter(c => c.parent_id === parent && !c.deleted_at), hit = kin.find(c => c.title === title);
    if (hit) return hit.id as string;
    const row = { id: crypto.randomUUID(), title, parent_id: parent, position: lastPosition(kin) };
    await save(() => db.from("categories").insert(row), "categories");
    cats.push({ ...row, deleted_at: null });
    return row.id;
  };
  const live = (id: string): boolean => { const c = cats.find(c => c.id === id); return !!c && !c.deleted_at && (!c.parent_id || live(c.parent_id)); };
  try {
    for (const p of list) {
      const old = courses.find(c => c.slug === p.slug), id: string = old?.id ?? crypto.randomUUID();
      let place: { category_id: string; position: number } | undefined;
      if (!old || !live(old.category_id)) {
        const category_id = p.place ? await category(p.place.subcategory, await category(p.place.category, null)) : fallback;
        if (!category_id) throw new Error(`Choose a category for ${p.code}.`);
        place = { category_id, position: lastPosition(courses.filter(c => c.category_id === category_id)) };
      }
      // Files go first, so the library never lists a lesson whose text is missing
      for (let i = 0; i < p.files.length; i += 6) await Promise.all(p.files.slice(i, i + 6).map(f => putFile(id, f.path, f.blob)));
      const row = { code: p.code, title: p.title, description: p.description, type: p.type, manifest: p.manifest };
      if (old) {
        await save(() => db.from("courses").update({ ...row, ...place, deleted_at: null }).eq("id", id), "courses");
        Object.assign(old, place);
      } else {
        const added = { ...row, ...place!, id, slug: freeId(p.slug, courses.map(c => c.slug)) };
        await save(() => db.from("courses").insert(added), "courses");
        courses.push({ ...added, deleted_at: null });
      }
      step(p.code);
    }
  } finally { await reload().catch(() => {}); }
}
