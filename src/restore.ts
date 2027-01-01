import {
  courseDir,
  KINDS,
  manifestOf,
  planRestore,
  readBackup,
  type Backup,
  type Failed,
  type Kind,
  type Plan,
} from "./backup.ts";
import { canon } from "./model.ts";
import { clearFiles, commit, each, getFile, holdPractice, listFiles, putFile, removeFiles, settle } from "./store.ts";
import { unzip, zip } from "./zip.ts";

const enc = new TextEncoder();
/** Everything the owner has, in one file. The courses folder in it can also be imported by itself. */
export async function makeBackup(): Promise<Blob> {
  const rows = await settle(),
    out: { path: string; body: Uint8Array<ArrayBuffer> }[] = [],
    saved = new Date().toISOString();
  const json = (path: string, v: unknown) => out.push({ path, body: enc.encode(JSON.stringify(v, null, 1)) });
  const { course_versions: _, ...data } = rows; // earlier versions of courses stay in the database only
  json("my-data.json", { app: "learning-lab", format: 2, saved, ...data });
  const live = (id: string | null): boolean => {
      const c = rows.categories.find(c => c.id === id);
      return !!c && !c.deleted_at && (!c.parent_id || live(c.parent_id));
    },
    order = (a: any, b: any) => a.position - b.position;
  const inside = (id: string | null) => rows.categories.filter(c => c.parent_id === id && live(c.id)).sort(order);
  json(
    "courses/library.json",
    inside(null).map(c => ({
      id: c.id,
      title: c.title,
      children: inside(c.id).map(s => ({
        id: s.id,
        title: s.title,
        courses: rows.courses
          .filter(x => x.category_id === s.id && !x.deleted_at)
          .sort(order)
          .map(x => x.slug),
      })),
    })),
  );
  for (const c of rows.courses) {
    const dir = courseDir(c),
      names = (await listFiles(c.id)).filter(f => f !== "course.json");
    // The outline may have been edited since the import, so course.json is written afresh. A removed course has none, so importing the folder doesn't bring it back.
    if (!c.deleted_at)
      json(dir + "course.json", {
        format: 1,
        id: c.slug,
        code: c.code,
        title: c.title,
        description: c.description,
        type: c.type,
        ...c.manifest,
      });
    await each(names, async f => {
      const b = await getFile(c.id, f).catch(() => {
        throw new Error(
          "The backup could not be made, because a course file could not be read. Check your connection, then try again.",
        );
      });
      out.push({ path: dir + f, body: new Uint8Array(await b.arrayBuffer()) });
    });
  }
  return zip([
    { path: "backup.json", body: enc.encode(JSON.stringify(await manifestOf(rows, out, saved), null, 1)) },
    ...out,
  ]);
}

type Missing = { course: string; from: string; paths: string[] };
export type Preview = {
  backup: Backup;
  plan: Plan;
  /** Files that courses already here have lost */ missing: Missing[];
};
/** Reads a backup and compares it with what is here. Changes nothing. */
export async function previewRestore(file: Blob): Promise<Preview> {
  const backup = await readBackup(await unzip(file));
  return compare(backup);
}
async function compare(backup: Backup): Promise<Preview> {
  const rows = await settle(),
    plan = planRestore(backup, rows),
    missing: Missing[] = [];
  await each(
    plan.courses.filter(c => !c.added),
    async c => {
      const old = rows.courses.find(x => x.id === c.to)!,
        wanted = [
          old.manifest.entry,
          "README.md",
          ...old.manifest.modules.flatMap((m: any) => m.lessons.map((l: any) => l.file)),
        ],
        has = new Set(await listFiles(c.to));
      const paths = wanted.filter(p => p && !has.has(p) && backup.files.get(c.from)!.has(p));
      if (paths.length) missing.push({ course: c.to, from: c.from, paths });
    },
  );
  return { backup, plan, missing };
}

export type Report = {
  added: Partial<Record<Kind, number>>;
  files: number;
  same: number;
  kept: Plan["items"];
  failed: Failed[];
};
/** Adds what is missing: all of it, or nothing. */
export async function runRestore(backup: Backup, step: (text: string) => void): Promise<Report> {
  step("Checking what is here now");
  const { plan, missing } = await compare(backup),
    fresh = plan.courses.filter(c => c.added); // things may have changed since the preview
  const jobs = [
    ...fresh.flatMap(c => [...backup.files.get(c.from)!.keys()].map(path => ({ ...c, path }))),
    ...missing.flatMap(m => m.paths.map(path => ({ to: m.course, from: m.from, path }))),
  ];
  // Only what this restore put there. New courses have folders nothing points at yet.
  const undo = async () => {
    for (const c of fresh) await clearFiles(c.to);
    for (const m of missing) await removeFiles(m.course, m.paths);
  };
  let n = 0;
  try {
    await each(jobs, async j => {
      await putFile(j.to, j.path, new Blob([backup.files.get(j.from)!.get(j.path)!]));
      step(`Uploading files, ${++n} of ${jobs.length}`);
    });
  } catch (e: any) {
    await undo().catch(() => {});
    throw new Error(`${e.message} Nothing was restored.`, { cause: e });
  }
  const count = Object.values(plan.rows).reduce((s, r) => s + r.length, 0);
  let added: Partial<Record<Kind, number>> = {};
  if (count) {
    step("Adding your records");
    const probe = (Object.keys(KINDS) as Kind[]).map(k => [k, plan.rows[k][0]] as const).find(([, r]) => r)!;
    const got = await commit(
      "restore_backup",
      { p: plan.rows },
      rows =>
        rows[probe[0]].some(x =>
          ["id", "course_id", "lesson_id", "path_id", "state"].every(
            k => probe[1][k] === undefined || canon(x[k] ?? null) === canon(probe[1][k]),
          ),
        ),
      undo,
    );
    added = got ?? Object.fromEntries((Object.keys(KINDS) as Kind[]).map(k => [k, plan.rows[k].length]));
  }
  const slugs = new Map(backup.rows.courses.map(c => [c.id, c.slug]));
  for (const h of backup.held)
    if (fresh.some(c => c.from === h.course_id)) holdPractice(slugs.get(h.course_id)!, h.state);
  return {
    added,
    files: jobs.length,
    same: plan.items.filter(i => i.is === "same").length,
    kept: plan.items.filter(i => i.is === "kept"),
    failed: backup.failed,
  };
}
