/** Reading the tables. */
import { db } from "../db.ts";
import { apply, type Op, type Rows } from "../sync.ts";
import { lockedOut } from "./second-step.ts";
import { rebuild, server, set, setServer, state } from "./state.ts";
import { ADDED, KEYS, type Table } from "./types.ts";

async function readTable(t: Table) {
  // The API returns at most 1,000 rows a time
  for (let out: any[] = []; ;) {
    let q = db.from(t).select("*");
    for (const k of KEYS[t].split(",")) q = q.order(k);
    const { data, error } = await q.range(out.length, out.length + 999);
    if (error && ADDED.includes(t) && ["PGRST205", "42P01"].includes(error.code)) return undefined;
    if (error) throw error;
    out = out.concat(data);
    if (data.length < 1000) return out;
  }
}
/** What was saved while each read under way was going on. Its answer may be from before that. */
const reads = new Set<Op[]>(),
  newest: Partial<Record<Table, number>> = {};
let turns = 0;
export const land = (o: Op) => {
  setServer(apply(server!, o));
  reads.forEach(r => r.push(o));
};
/** Reads the given tables again, or everything. */
export async function reload(...tables: Table[]) {
  const meanwhile: Op[] = [];
  reads.add(meanwhile);
  try {
    await read(tables, meanwhile, ++turns);
  } finally {
    reads.delete(meanwhile);
  }
}
async function read(tables: Table[], meanwhile: Op[], turn: number) {
  const who = state.user?.id,
    all = !tables.length,
    list = all ? (Object.keys(KEYS) as Table[]) : tables;
  const got = await Promise.all(list.map(async t => [t, await readTable(t)] as const));
  if (state.user?.id !== who) return;
  // With an authenticator app switched on from another device, this sign-in reads nothing. That must not look like an empty library.
  if (all && !got.find(([t]) => t === "categories")![1]!.length && (await lockedOut())) {
    set({ step: "code" });
    return;
  }
  if (state.user?.id !== who) return;
  const fresh = got.filter(([t]) => (newest[t] ?? 0) < turn); // a later read may have been answered first
  for (const [t] of fresh) newest[t] = turn;
  setServer(meanwhile.reduce(apply, { ...server, ...Object.fromEntries(fresh) } as Rows), all);
  rebuild();
}
