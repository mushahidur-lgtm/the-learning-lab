import { sha256 } from "./backup.ts";
import { badFile, canon, freeId, isObj, lastPosition, lessonsOf, readPackage } from "./model.ts";
import { clearFiles, commit, each, getFile, listFiles, putFile, settle } from "./store.ts";

export type Entry = { path: string; blob: Blob };
export type Place = { category: string; subcategory: string };
export type Found = ReturnType<typeof readPackage> & { files: Entry[]; place?: Place };

/** Finds every course.json in a chosen folder. library.json, if there, says which category each course goes in. */
export async function findPackages(entries: Entry[]): Promise<{ found: Found[]; problems: string[] }> {
  const json = async (e: Entry): Promise<unknown> => {
    try {
      return JSON.parse(await e.blob.text());
    } catch {
      throw new Error("the file isn't valid JSON.");
    }
  };
  const places = new Map<string, { n: number; category: string; subcategory: string }>(),
    problems: string[] = [],
    found: Found[] = [];
  const lib = entries.find(e => /(^|\/)library\.json$/.test(e.path));
  if (lib)
    try {
      const tree: any = await json(lib);
      let n = 0;
      for (const c of tree)
        for (const s of c.children)
          for (const id of s.courses) places.set(id, { n: n++, category: c.title, subcategory: s.title });
    } catch {
      problems.push("library.json could not be read, so choose a category yourself.");
    }
  for (const e of entries.filter(e => /(^|\/)course\.json$/.test(e.path))) {
    const dir = e.path.slice(0, -"course.json".length);
    // Not the hidden files that computers add by themselves
    const files = entries
      .filter(f => f.path.startsWith(dir) && !/(^|\/)(\.[^/]*|Thumbs\.db|desktop\.ini)$/i.test(f.path))
      .map(f => ({ path: f.path.slice(dir.length), blob: f.blob }))
      .filter(f => {
        const why = badFile(f.path, f.blob.size);
        if (why) problems.push(`${dir}${f.path}: left out, because ${why}.`);
        return !why;
      });
    try {
      const raw = await json(e),
        p = readPackage(raw, new Set(files.map(f => f.path)));
      if (!p.slug) throw new Error('"id" needs letters or numbers.');
      if (found.some(f => f.slug === p.slug)) throw new Error(`the folder has two courses called "${p.slug}".`);
      const at = isObj(raw) ? places.get(raw.id as string) : undefined;
      found.push({ ...p, files, place: at && { category: at.category, subcategory: at.subcategory } });
    } catch (x: any) {
      problems.push(`${dir || "course.json"}: ${x.message}`);
    }
  }
  const order = (f: Found) => places.get(f.slug)?.n ?? 1e6;
  return { found: found.sort((a, b) => order(a) - order(b)), problems };
}

/** What importing a package would do to one course. Lessons are matched by id. */
export type Change = {
  found: Found;
  is: "new" | "update" | "same";
  back?: boolean;
  /** Neither the library nor library.json says where it goes */ homeless: boolean;
  /** What else changes, in words: the practice page, the study guide, the title and so on */ details: string[];
  added: string[];
  changed: string[];
  /** Changed in the app since the last import, so this import would replace the owner's own words */ edited: string[];
  /** Imported before the app kept track, so it can't tell the owner's edits from the package's */ untracked?: boolean;
  removed: { title: string; kept: string }[];
  textLost: string[];
};
const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const live = (cats: any[], id: string | null): boolean => {
  const c = cats.find(c => c.id === id);
  return !!c && !c.deleted_at && (!c.parent_id || live(cats, c.parent_id));
};

/** Compares packages with the library. Changes nothing. */
export async function previewImport(list: Found[]): Promise<Change[]> {
  const rows = await settle(),
    out: Change[] = [];
  for (const found of list) {
    const old = rows.courses.find(c => c.slug === found.slug),
      fresh: Change = {
        found,
        is: "new",
        homeless: !found.place && !(old && live(rows.categories, old.category_id)),
        details: [],
        added: lessonsOf(found.manifest).map(l => l.title),
        changed: [],
        edited: [],
        removed: [],
        textLost: [],
      };
    if (!old) {
      out.push(fresh);
      continue;
    }
    const was = lessonsOf(old.manifest),
      now = lessonsOf(found.manifest),
      has = new Set(await listFiles(old.id));
    const differs = new Set<string>(),
      edited = new Set<string>();
    await each(
      found.files.filter(f => f.path !== "course.json"),
      async f => {
        if (!has.has(f.path)) {
          differs.add(f.path);
          return;
        }
        const mine = await sha256(
          await bytes(
            await getFile(old.id, f.path).catch(() => {
              throw new Error("The course files could not be read. Check your connection, then try again.");
            }),
          ),
        );
        if (mine === (await sha256(await bytes(f.blob)))) return;
        differs.add(f.path);
        if (old.hashes?.[f.path] && old.hashes[f.path] !== mine) edited.add(f.path);
      },
    );
    const c: Change = {
      ...fresh,
      added: [],
      untracked: !old.hashes,
      back: !!old.deleted_at || !live(rows.categories, old.category_id),
    };
    for (const l of now) {
      const o = was.find(x => x.id === l.id);
      if (!o) c.added.push(l.title);
      else if (o.file && !l.file) c.textLost.push(l.title);
      else if (o.title !== l.title || (l.file && (!o.file || differs.has(l.file) || o.file !== l.file)))
        (l.file && edited.has(l.file) ? c.edited : c.changed).push(l.title);
    }
    for (const l of was)
      if (!now.some(x => x.id === l.id)) {
        const on = (t: "notes" | "lesson_progress" | "bookmarks") =>
          rows[t].some(r => r.course_id === old.id && r.lesson_id === l.id);
        c.removed.push({
          title: l.title,
          kept: [on("notes") && "a note", on("lesson_progress") && "a finished mark", on("bookmarks") && "a bookmark"]
            .filter(Boolean)
            .join(", "),
        });
      }
    // Anything else the package says. Lessons that are new or gone are named above, so the outline is compared without them
    const both = new Set(now.filter(l => was.some(x => x.id === l.id)).map(l => l.id)),
      outline = (x: Found["manifest"]) =>
        x.modules.map(m => [m.id, m.title, m.weight, m.lessons.map(l => l.id).filter(id => both.has(id))]),
      other = (pick: (x: any) => unknown) => canon(pick(old)) !== canon(pick(found));
    const page = (p: string) => p === found.manifest.entry || p === "practice.json",
      rest = [...differs].filter(p => !now.some(l => l.file === p)),
      extra = rest.filter(p => !page(p) && p !== "README.md");
    c.details = [
      (rest.some(page) || other(x => [x.type, x.manifest.entry, x.manifest.entryLabel])) && "Practice page",
      rest.includes("README.md") && `Study guide${edited.has("README.md") ? ", which you edited in the app" : ""}`,
      other(x => x.manifest.mock) && "Mock exams in the study plan",
      other(x => [x.code, x.title, x.description]) && "Title, code or description",
      other(x => outline(x.manifest)) && "Modules, exam weights or the order of lessons",
      other(x => [x.manifest.objectives, x.manifest.prerequisites]) && "Objectives or prerequisites",
      other(x => [x.manifest.source, x.manifest.review]) && "Outline source or text check",
      extra.length > 0 && `Other files: ${extra.join(", ")}`,
    ].filter(x => x !== false);
    c.is =
      c.back ||
      c.details.length + c.added.length + c.changed.length + c.edited.length + c.removed.length + c.textLost.length
        ? "update"
        : "same";
    out.push(c);
  }
  return out;
}

/**
 * Imports the chosen courses, all or none. New text goes to a folder of its own and the courses switch to it together at the end,
 * so a failure half way leaves the library as it was, and the version before stays available on the course's Edit page.
 * Progress, notes and bookmarks are never touched. A course only moves if its category was removed. Returns the courses' ids.
 */
export async function importPackages(
  list: Found[],
  fallback: string | Place | undefined,
  step: (text: string) => void,
) {
  const rows = await settle(),
    cats = [...rows.categories],
    added: any[] = [],
    courses: any[] = [],
    slugs = rows.courses.map(c => c.slug),
    folder = "@" + crypto.randomUUID();
  const category = (title: string, parent: string | null) => {
    const kin = cats.filter(c => c.parent_id === parent && !c.deleted_at),
      hit = kin.find(c => c.title === title);
    if (hit) return hit.id as string;
    const row = { id: crypto.randomUUID(), title, parent_id: parent, position: lastPosition(kin) };
    cats.push(row);
    added.push(row);
    return row.id;
  };
  const jobs: { id: string; folder?: string; path: string; body: () => Promise<Blob> }[] = [];
  for (const p of list) {
    const old = rows.courses.find(c => c.slug === p.slug),
      id: string = old?.id ?? crypto.randomUUID(),
      to = old ? folder : undefined;
    let place: { category_id: string; position: number } | undefined;
    if (!old || !live(cats, old.category_id)) {
      const to = p.place ?? fallback,
        category_id = typeof to === "object" ? category(to.subcategory, category(to.category, null)) : to;
      if (!category_id) throw new Error(`Choose a category for ${p.code}.`);
      place = {
        category_id,
        position: lastPosition([...rows.courses, ...courses].filter(c => c.category_id === category_id)),
      };
    }
    const files = p.files.filter(f => f.path !== "course.json");
    jobs.push(...files.map(f => ({ id, folder: to, path: f.path, body: async () => f.blob })));
    // A study guide written in the app stays when the package has none
    if (old && !files.some(f => f.path === "README.md") && (await listFiles(id)).includes("README.md"))
      jobs.push({ id, folder: to, path: "README.md", body: () => getFile(id, "README.md") });
    const hashes = Object.fromEntries(
      await Promise.all(files.map(async f => [f.path, await sha256(await bytes(f.blob))])),
    );
    const slug = old?.slug ?? freeId(p.slug, slugs);
    slugs.push(slug);
    courses.push({
      id,
      slug,
      code: p.code,
      title: p.title,
      description: p.description,
      type: p.type,
      manifest: p.manifest,
      hashes,
      folder: to ?? null,
      ...place,
      expect: old?.content_version ?? null,
    });
  }
  if (!courses.length) return [];
  const undo = () => each(courses, c => clearFiles(c.id, c.expect === null ? "" : folder));
  let n = 0;
  try {
    await each(jobs, async j => {
      await putFile(j.id, j.path, await j.body(), j.folder);
      step(`Uploading ${++n} of ${jobs.length} files`);
    });
  } catch (e: any) {
    await undo().catch(() => {});
    throw new Error(`${e.message} Nothing was imported.`, { cause: e });
  }
  step("Switching to the new version");
  const [first] = courses;
  await commit(
    "import_courses",
    { p: { categories: added, courses } },
    r => r.courses.some(c => c.id === first.id && (first.expect === null || c.folder === folder)),
    undo,
  );
  return courses.map(c => c.slug as string);
}

/** Goes back to an earlier version. The one in use now takes its place in the list. */
export const switchVersion = (uuid: string, version: number) =>
  commit(
    "use_course_version",
    { p_course: uuid, p_version: version },
    r => r.courses.some(c => c.id === uuid && c.content_version === version),
    async () => {},
  );
