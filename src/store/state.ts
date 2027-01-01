/** What the app knows at this moment, and how the screens follow it. */
import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { apply, type Op, type Rows } from "../sync.ts";
import type { State } from "./types.ts";
import { view } from "./view.ts";

// Other files read these three and change them through the functions below
export let state: State = {};
/** The rows as the database last gave them */
export let server: Rows | undefined;
export let loadedAt = 0;
export const setServer = (rows: Rows, all = false) => {
  server = rows;
  if (all) loadedAt = Date.now();
};
/** Another account, or none: nothing of the last one stays in memory. */
export const startOver = (user: User | null) => {
  server = undefined;
  state = { user };
};
/** Changes the database hasn't confirmed yet */
export const ops = new Map<string, Op>();
const subs = new Set<() => void>();
export const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  subs.forEach(f => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
/** The state as it is now, for code outside the screens */
export const peek = () => state;
export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const useData = () => useStore().data!;
export const dismissUndo = () => set({ undo: undefined });
export const offerUndo = (text: string, run: () => Promise<void>) => set({ undo: { text, run } });

/** Shows the saved rows with the waiting changes on top. */
export const rebuild = () => {
  if (server) set({ data: view([...ops.values()].reduce(apply, server)) });
};
