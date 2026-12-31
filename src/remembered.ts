/** Two things the database has no place for, so each browser remembers them by itself. */
const key = (user: string | undefined, what: "backup" | "no-start") => `learning-lab-${what}:${user}`;
export const remembered = (user: string | undefined, what: "backup" | "no-start") => { try { return localStorage.getItem(key(user, what)) !== null; } catch { return false; } };
export function remember(user: string | undefined, what: "backup" | "no-start", on = true) {
  try { if (on) localStorage.setItem(key(user, what), "yes"); else localStorage.removeItem(key(user, what)); } catch { /* not remembered */ }
}
