/** Signing in, and what happens when the account, the connection or the tab changes. */
import { db } from "../db.ts";
import { forgetFiles } from "./files.ts";
import { refusedBefore, restore } from "./queue.ts";
import { reload } from "./read.ts";
import { needsCode } from "./second-step.ts";
import { flush } from "./send.ts";
import { loadedAt, server, set, startOver, state } from "./state.ts";

export function load() {
  set({ loadFailed: false });
  reload().then(
    () => flush(),
    () => {
      if (!server) set({ loadFailed: true });
    },
  );
}

/** Goes on with the sign-in. Nothing is read or sent before the second step: the database would answer with an empty library. */
export async function proceed() {
  const who = state.user?.id;
  if (!who) return;
  const code = await needsCode().catch(() => undefined);
  if (state.user?.id !== who) return;
  if (code === undefined) {
    set({ loadFailed: true });
    return;
  }
  if (code) {
    set({ step: "code" });
    return;
  }
  set({ step: recovering ? "password" : undefined });
  if (!recovering) load();
}
let recovering = false;
export const recovered = () => {
  recovering = false;
  return proceed();
};

db.auth.onAuthStateChange((event, session) => {
  const user = session?.user ?? null;
  if (event === "PASSWORD_RECOVERY") {
    recovering = true;
    if (state.user?.id === user?.id) {
      setTimeout(proceed);
      return;
    }
  }
  if (state.user !== undefined && state.user?.id === user?.id) return;
  if (!user) recovering = false;
  forgetFiles();
  startOver(user);
  restore();
  set({ refused: refusedBefore() });
  if (user) setTimeout(proceed); // the client is locked while this callback runs
});
addEventListener("online", () => {
  flush();
});
document.addEventListener("visibilitychange", () => {
  if (!state.user || state.step) return;
  if (document.visibilityState === "hidden") flush();
  // Another device may have moved on
  else if (server && Date.now() - loadedAt > 60000) reload().catch(() => {});
});
