/** Managing the library: waits for the database, and throws a readable message when it fails. */
import { db } from "../db.ts";
import { apply, type Rows } from "../sync.ts";
import { clearFiles, forgetFiles } from "./files.ts";
import { reload } from "./read.ts";
import { flush, hasUnsaved } from "./send.ts";
import { offerUndo, ops, server, state } from "./state.ts";
import type { Removed, Table } from "./types.ts";

export async function save<T extends { error: any; data?: any }>(run: () => PromiseLike<T>, ...tables: Table[]) {
  const { error, data } = await run();
  if (error)
    throw new Error(
      error.code === "23505"
        ? "That already exists."
        : /^2/.test(error.code ?? "")
          ? "The database didn't accept that. Check each field."
          : "Not saved. Check your connection, then try again.",
    );
  await reload(...tables).catch(() => {
    throw new Error("Saved, but the page could not refresh. Reload it.");
  });
  return data;
}
/**
 * Runs a database function that does everything or nothing. `landed` finds out from fresh rows whether it did,
 * for when the reply was lost: then neither "it worked" nor "it failed" may be assumed.
 */
export async function commit(fn: string, args: object, landed: (rows: Rows) => boolean, undo: () => Promise<unknown>) {
  const { data, error } = await db.rpc(fn, args).then(
    r => r,
    e => ({ data: null, error: e }),
  );
  if (!error) {
    await reload().catch(() => {});
    return data;
  }
  if (error.code) {
    // the database answered, so nothing was changed
    await undo().catch(() => {});
    throw new Error(
      error.code === "PGRST202"
        ? "The database hasn't had its update yet, so this can't be used. The README says how to run it."
        : error.code === "40001"
          ? "A course was changed somewhere else in the meantime. Nothing was changed. Try again."
          : `The database refused this, so nothing was changed. (${error.code})`,
    );
  }
  try {
    await reload();
  } catch {
    throw new Error(
      "The connection was lost, so it isn't known whether this finished. Reload the page when you are online again. Running it again is safe.",
    );
  }
  if (landed(server!)) return null;
  await undo().catch(() => {});
  throw new Error("The connection was lost. Nothing was changed. Try again.");
}
export async function remove(r: Omit<Removed, "at">) {
  const mark = (v: string | null) => save(() => db.from(r.table).update({ deleted_at: v }).eq("id", r.id), r.table);
  await mark(new Date().toISOString());
  offerUndo(`${r.name} removed.`, () => mark(null));
}
export const putBack = (r: Removed) =>
  save(() => db.from(r.table).update({ deleted_at: null }).eq("id", r.id), r.table);
export async function deleteForever(r: Removed) {
  const inside =
    r.table === "courses"
      ? [r.id]
      : (() => {
          const cats = [r.id, ...server!.categories.filter(c => c.parent_id === r.id).map(c => c.id)];
          return server!.courses.filter(c => cats.includes(c.category_id)).map(c => c.id as string);
        })();
  // Files first: the database can't remove them, and a failure here still leaves the course to retry
  for (const id of inside) await clearFiles(id);
  await save(() => db.from(r.table).delete().eq("id", r.id));
}

/** Sends what is waiting and reads everything again, so what follows starts from what is really saved. */
export async function settle() {
  await flush();
  await flush(); // the first may have been under way already
  if (hasUnsaved())
    throw new Error(
      "Some changes aren't saved online yet. Check your connection, wait for them to be sent, then try again.",
    );
  await reload().catch(() => {
    throw new Error("Your library could not be read. Check your connection, then try again.");
  });
  if (state.step) throw new Error("Enter the code from your authenticator app first, then try again.");
  forgetFiles(); // another device may have changed a text this one has already read
  if (!state.data!.upgraded)
    throw new Error("The database hasn't had its update yet, so this can't be used. The README says how to run it.");
  return snapshot();
}
/** Every saved row, with the changes still waiting on top. */
export const snapshot = (): Rows => [...ops.values()].reduce(apply, server!);
