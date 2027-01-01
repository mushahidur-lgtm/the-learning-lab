/** What the database has no place for, so each browser remembers it by itself: two steps, whether a plan was made, each course's plan settings, and which finished courses were celebrated. */
type What = "backup" | "no-start" | "plan" | `plan-${string}` | `finished-${string}`;
const key = (user: string | undefined, what: What) => `learning-lab-${what}:${user}`;
export const recall = (user: string | undefined, what: What) => {
  try {
    return localStorage.getItem(key(user, what));
  } catch {
    return null;
  }
};
export const remembered = (user: string | undefined, what: What) => recall(user, what) !== null;
export function remember(user: string | undefined, what: What, value: boolean | string = true) {
  try {
    if (value) localStorage.setItem(key(user, what), value === true ? "yes" : value);
    else localStorage.removeItem(key(user, what));
  } catch {
    /* not remembered */
  }
}
