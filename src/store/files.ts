/** Course files: private storage. {user}/{course}/..., or {user}/{course}/{folder}/... once a course has been imported again */
import { db } from "../db.ts";
import { canon, TYPES } from "../model.ts";
import { reload } from "./read.ts";
import { server, state } from "./state.ts";

const bucket = () => db.storage.from("courses"),
  at = (uuid: string, path = "") => `${state.user!.id}/${uuid}${path && "/" + path}`;
const folderOf = (uuid: string) => server?.courses.find(c => c.id === uuid)?.folder as string | null | undefined;
const inFolder = (folder: string | null | undefined, path: string) => (folder ? `${folder}/${path}` : path);
const files = new Map<string, Promise<Blob>>();
export const forgetFiles = () => files.clear();
export function getFile(uuid: string, path: string) {
  const k = at(uuid, inFolder(folderOf(uuid), path));
  let f = files.get(k);
  if (!f) {
    // Supabase keeps serving the old copy for a while after a save, whatever the browser asks for, so each download has its own address
    f = bucket()
      .download(k, { cacheNonce: crypto.randomUUID() })
      .then(({ data, error }) => {
        if (error) throw error;
        return data;
      });
    f.catch(() => files.delete(k));
    files.set(k, f);
  }
  return f;
}
/**
 * Saves a text over the one it was started from. When something else is stored by now, nothing is saved and that text comes back.
 * `base` is undefined when there was no text yet, and null when nobody knows what it was.
 * shortcut: a save from elsewhere between the check and the upload is still overwritten, because the file store can't do both at once. Needs file versions in the database.
 */
export async function saveText(
  uuid: string,
  path: string,
  text: string,
  base: string | undefined | null,
): Promise<{ other: string | undefined } | undefined> {
  const unread = new Error(
    "Not saved, because the stored text could not be read first. Check your connection, then try again. Your text is still here.",
  );
  const { data: row, error } = await db.from("courses").select("*").eq("id", uuid).maybeSingle();
  if (error || !row) throw unread;
  // Another device may have imported the course again, and then its files are somewhere else
  if (canon(row) !== canon(server?.courses.find(c => c.id === uuid)))
    await reload().catch(() => {
      throw unread;
    });
  files.delete(at(uuid, inFolder(folderOf(uuid), path)));
  const other = await getFile(uuid, path).then(
    b => b.text(),
    e => {
      if (isMissing(e)) return undefined;
      throw unread;
    },
  );
  if (other !== (base ?? undefined) && other !== text) return { other };
  await putFile(uuid, path, new Blob([text]));
}
export const isMissing = (e: any) => ["404", "NoSuchKey"].includes(e?.statusCode);
/** Writes to the course's current files, or to another folder of it. */
export async function putFile(uuid: string, path: string, body: Blob, folder = folderOf(uuid)) {
  const k = at(uuid, inFolder(folder, path));
  body = new Blob([body], { type: TYPES[path.split(".").pop()!.toLowerCase()] }); // the upload takes its type from the file itself
  const { error } = await bucket().upload(k, body, { upsert: true, cacheControl: "0" });
  if (error) throw new Error(`${path} was not saved. Check your connection, then try again.`);
  files.set(k, Promise.resolve(body));
}
async function listAll(dir: string, skip = false): Promise<string[]> {
  const all: { id: string | null; name: string }[] = [];
  // The list comes in pages
  for (;;) {
    const { data, error } = await bucket().list(dir, {
      limit: 1000,
      offset: all.length,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error("The course files could not be read. Check your connection, then try again.");
    all.push(...data);
    if (data.length < 1000) break;
  }
  return (
    await Promise.all(
      all
        .filter(f => !skip || !f.name.startsWith("@"))
        .map(f => (f.id ? [`${dir}/${f.name}`] : listAll(`${dir}/${f.name}`))),
    )
  ).flat();
}
/** The course's current files, without those of its earlier versions. */
export async function listFiles(uuid: string) {
  const folder = folderOf(uuid),
    dir = at(uuid, folder ?? "");
  return (await listAll(dir, !folder)).map(f => f.slice(dir.length + 1));
}
/** Deletes a course's files, or one folder of them. */
export async function clearFiles(uuid: string, folder = "") {
  const all = await listAll(at(uuid, folder));
  for (let i = 0; i < all.length; i += 1000) {
    const { error } = await bucket().remove(all.slice(i, i + 1000));
    if (error) throw new Error("The course files could not be deleted. Check your connection, then try again.");
  }
}
export async function removeFiles(uuid: string, paths: string[]) {
  const folder = folderOf(uuid);
  if (paths.length) await bucket().remove(paths.map(p => at(uuid, inFolder(folder, p))));
}
/** Runs a job for each item, a few at a time. */
export async function each<T>(list: T[], job: (x: T) => Promise<unknown>, atOnce = 6) {
  for (let i = 0; i < list.length; i += atOnce) await Promise.all(list.slice(i, i + atOnce).map(job));
}
