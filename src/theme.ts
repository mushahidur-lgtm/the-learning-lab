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
/** How much Pip does. Kept in this browser only, like the theme. */
export const PIPS = { lively: "Lively", quiet: "Quiet", hidden: "Hidden" };
export type PipMode = keyof typeof PIPS;
const PIP_KEY = "learning-lab-pip";
let pip: PipMode | undefined;
const watching = new Set<() => void>();
export function savedPip(): PipMode {
  if (pip) return pip;
  try {
    const v = localStorage.getItem(PIP_KEY);
    return (pip = v === "quiet" || v === "hidden" ? v : "lively");
  } catch {
    return (pip = "lively");
  }
}
export function pickPip(v: PipMode) {
  pip = v;
  try {
    localStorage.setItem(PIP_KEY, v);
  } catch {
    /* not remembered */
  }
  watching.forEach(f => f());
}
export const watchPip = (f: () => void) => {
  watching.add(f);
  return () => {
    watching.delete(f);
  };
};

/** A course's own page sits in a frame that only sees the device's setting, so it is told the app's, and whether Pip is wanted. */
export const withTheme = (html: string, t: Theme, pip: PipMode = "lively") => {
  const told = (t === "auto" ? "" : ` data-theme="${t}"`) + (pip === "lively" ? "" : ` data-pip="${pip}"`);
  return told ? html.replace(/<html\b/i, `<html${told}`) : html;
};
