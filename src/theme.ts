/** Light is the default. "auto" follows the device. Kept in this browser only. */
export const THEMES = { light: "Light", dark: "Dark", auto: "Match this device" };
export type Theme = keyof typeof THEMES;
const KEY = "learning-lab-theme";
export function savedTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "auto" ? v : "light";
  } catch {
    return "light";
  }
}
export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
}
export function pickTheme(t: Theme) {
  applyTheme(t);
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* not remembered */
  }
}
/** A course's own page sits in a frame that only sees the device's setting, so it is told the app's. */
export const withTheme = (html: string, t: Theme) =>
  t === "auto" ? html : html.replace(/<html\b/i, `<html data-theme="${t}"`);
