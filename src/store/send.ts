/** Saving study changes: shown at once, kept in this browser, and sent one after another. */
import { db } from "../db.ts";
import { bothNotes, rebase, type Op, type StateRow } from "../sync.ts";
import { drop, keep, refuse } from "./queue.ts";
import { land } from "./read.ts";
import { lockedOut } from "./second-step.ts";
import { ops, rebuild, server, set, state } from "./state.ts";

let timer = 0,
  busy: Promise<void> | undefined;
const later = (ms: number) => {
  clearTimeout(timer);
  timer = window.setTimeout(flush, ms);
};
/** Held results wait for the course's page, and study records for their tables. Neither may keep other changes back. */
const sendable = (o: Op) => o.t !== "held" && ((o.t !== "study_sessions" && o.t !== "reviews") || !!server?.[o.t]);
/** When a change last failed on its own. It waits its turn, without holding up the others. */
const failed = new WeakMap<Op, number>(),
  RETRY = 15000,
  resting = (o: Op) => Date.now() - (failed.get(o) ?? 0) < RETRY - 1000;
/** Not about one change: the sign-in has expired, or the database can't be reached. No code at all means there was no answer. */
const EVERY = /^(PGRST[03]|42501|08|53|57P)/;
export function flush(): Promise<void> {
  return (busy ??= (async () => {
    clearTimeout(timer);
    for (const [k, o] of [...ops]) {
      if (!state.user || state.step || !server || !sendable(o) || resting(o) || ops.get(k) !== o) continue; // a newer change to the same thing goes in the next round
      try {
        await send(k, o);
      } catch (e: any) {
        if (e?.code === "42501" && (await lockedOut().catch(() => false))) {
          set({ step: "code" });
          return;
        }
        if (ops.get(k) !== o) continue; // a newer change took its place, and is judged by itself
        // These codes mean it was refused for good, for example because the course is gone. Anything else can be tried again.
        // 42501 is "not allowed", which an expired sign-in also gives, so that change is kept
        if (/^(22|23|42(?!501))/.test(e?.code ?? "")) refuse(k, o, e.code);
        else if (e?.code && !EVERY.test(e.code)) failed.set(o, Date.now());
        // It may still be this change alone, so the others go first next time
        else {
          ops.delete(k);
          ops.set(k, o);
          set({ waiting: "offline" });
          later(RETRY);
          return;
        }
      }
    }
    const left = server && !state.step ? [...ops.values()].filter(sendable) : [],
      rest = left.some(resting);
    if (left.length) later(rest && left.every(resting) ? RETRY : 300);
    if (state.waiting !== (rest ? "some" : undefined)) set({ waiting: rest ? "some" : undefined });
  })().finally(() => {
    busy = undefined;
  }));
}
async function send(k: string, o: Op) {
  const done = (saved: Op) => {
    land(saved);
    if (ops.get(k) === o) drop(k);
  };
  if (o.t === "course_state") {
    const { revision, ...row } = o.row,
      next = { ...row, revision: revision + 1 };
    const q = revision
      ? db.from(o.t).update(next).eq("course_id", row.course_id).eq("revision", revision)
      : db.from(o.t).insert(next);
    const { data, error } = await q.select();
    if (error && error.code !== "23505") throw error;
    const now = ops.get(k) as { row: StateRow } | undefined;
    if (data?.length) {
      land({ t: o.t, row: data[0] });
      if (now === o) drop(k);
      else if (now) keep({ t: o.t, row: { ...now.row, revision: revision + 1 } });
      return;
    }
    // Another device saved first
    const cur = await db.from(o.t).select("*").eq("course_id", row.course_id).maybeSingle();
    if (cur.error) throw cur.error;
    if (cur.data) land({ t: o.t, row: cur.data });
    const r = rebase((ops.get(k) as { row: StateRow }).row, cur.data);
    keep({ t: o.t, row: r.next });
    if (r.held !== undefined) keep({ t: "held", row: { course_id: row.course_id, state: r.held } });
    rebuild();
    return;
  }
  if (o.t === "held") return;
  if (o.t === "notes") return sendNote(k, o as NoteOp, () => done(o));
  const gone = "del" in o && o.del,
    { data, error } = await (gone
      ? db.from(o.t).delete().match({ course_id: o.row.course_id, lesson_id: o.row.lesson_id }).select()
      : db
          .from(o.t)
          .upsert(o.row as any)
          .select());
  if (error) throw error;
  // Nothing deleted: it was gone already, or this sign-in may no longer see it
  if (gone && !data?.length && (await lockedOut())) throw { code: "42501" };
  done(o);
}
export type NoteOp = Extract<Op, { del?: boolean }> & { t: "notes" };
/** Saves a note only over a text this browser knows. If another device wrote in the meantime, both texts are kept. */
async function sendNote(k: string, o: NoteOp, done: () => void) {
  if (ops.get(k) !== o) return; // replaced by a newer edit, which comes next
  const { course_id, lesson_id } = o.row,
    notes = () => db.from("notes"),
    first = !o.seen?.length && !o.del,
    at = o.row.updated_at as string;
  // The reply may be lost, and then the saved text is our own. They travel in the address, so only the first and the latest are kept
  if (!o.seen?.includes(at)) {
    const all = [...(o.seen ?? []), at];
    o.seen = all.length > 21 ? [all[0], ...all.slice(-20)] : all;
    keep(o);
  }
  const { data, error } = await (
    first
      ? notes().insert(o.row as any)
      : (o.del ? notes().delete() : notes().update(o.row as any))
          .match({ course_id, lesson_id })
          .in("updated_at", o.seen!)
  ).select();
  if (error && error.code !== "23505") throw error;
  if (data?.length) return done();
  const cur = await notes().select("*").match({ course_id, lesson_id }).maybeSingle();
  if (cur.error) throw cur.error;
  if (!cur.data) {
    // deleted elsewhere, or this sign-in may no longer see it
    if (o.del) {
      if (await lockedOut()) throw { code: "42501" };
      return done();
    }
    const again = await notes()
      .insert(o.row as any)
      .select();
    if (again.error?.code === "23505") return; // written just now, so the next try finds it
    if (again.error) throw again.error;
    return done();
  }
  land({ t: "notes", row: cur.data });
  if (ops.get(k) === o) {
    const body = o.del ? cur.data.body : bothNotes(cur.data.body, o.row.body as string);
    if (body === cur.data.body) drop(k);
    else
      keep({ t: "notes", row: { ...o.row, body, updated_at: new Date().toISOString() }, seen: [cur.data.updated_at] });
  }
  rebuild();
}
export function change(list: Op[]) {
  list.forEach(keep);
  rebuild();
  if (state.waiting !== "offline") later(400);
}

export const hasUnsaved = () => [...ops.values()].some(sendable);
