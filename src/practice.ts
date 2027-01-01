/** What an interactive course's own page may say to the app. The page isn't trusted, so everything it sends is checked here. */
import { isObj } from "./model.ts";

export type Practice = { P?: Record<string, unknown>; X?: Record<string, unknown> };
export type Message =
  | { type: "ready" }
  | { type: "open"; lesson: string }
  | { type: "save" | "reset"; state: Practice }
  | { type: "bad"; why: string };

/** Half of what the database allows, because Postgres adds spaces when it measures */
export const MAX_STATE = 500_000;
const DAY = 864e5;
/** A time a lesson can have been finished. Anything else would break the calendar or sort above every real one. */
export const isTime = (v: unknown): v is number => typeof v === "number" && v > 0 && v < Date.now() + DAY;

/** A copy that is safe to save, or the reason it isn't. */
export function readPractice(v: unknown): Practice | string {
  if (!isObj(v)) return "it isn't an object";
  let text: string;
  try {
    text = JSON.stringify(v);
  } catch {
    return "it can't be stored as JSON";
  }
  if (new TextEncoder().encode(text).length > MAX_STATE) return "it is too large";
  if (/\\u0000|\\ud[89a-f]/i.test(text)) return "it has characters the database can't store";
  const { P, X } = JSON.parse(text) as Record<string, unknown>;
  if ((P != null && !isObj(P)) || (X != null && !isObj(X))) return "its results aren't in the expected form";
  if (P && ["q", "read", "drill"].some(k => P[k] != null && !isObj(P[k])))
    return "its results aren't in the expected form";
  if (P && P.mocks != null && !Array.isArray(P.mocks)) return "its results aren't in the expected form";
  return { ...(isObj(P) && { P }), ...(isObj(X) && { X }) };
}

/** Null when the message isn't meant for the app. */
export function readMessage(data: unknown, lessons: Set<string>): Message | null {
  if (!isObj(data) || typeof data.type !== "string" || !data.type.startsWith("course:")) return null;
  switch (data.type) {
    case "course:ready":
      return { type: "ready" };
    case "course:open":
      return typeof data.lesson === "string" && lessons.has(data.lesson)
        ? { type: "open", lesson: data.lesson }
        : { type: "bad", why: "it names a lesson this course doesn't have" };
    case "course:save":
    case "course:reset": {
      const state = readPractice(data.data);
      return typeof state === "string"
        ? { type: "bad", why: state }
        : { type: data.type === "course:save" ? "save" : "reset", state };
    }
    default:
      return { type: "bad", why: "its type is unknown" };
  }
}

const results = (s: unknown) =>
  isObj(s) && isObj(s.P)
    ? Object.entries(s.P).reduce(
        (n, [k, v]) => n + (k !== "read" && v && typeof v === "object" ? Object.keys(v).length : 0),
        0,
      )
    : 0;
/** Whether anything was answered: a kept result, or an answer in a set, drill or mock that isn't finished. Setting an exam date or opening the page isn't practice. */
export const practised = (s: unknown) =>
  results(s) > 0 ||
  (isObj(s) &&
    isObj(s.X) &&
    Object.values(s.X).some(
      x => isObj(x) && (isObj(x.ans) ? Object.keys(x.ans).length > 0 : typeof x.p === "number" || Number(x.i) > 0),
    ));
/** Whether a save throws away every result there was. That is what a reset looks like, so the app then offers Undo. */
export const emptied = (before: unknown, after: unknown) => results(before) > 0 && results(after) === 0;

/** The page as it goes into the frame. Nothing outside may load there, so its links to web fonts are taken out and the app's own copy of Inter goes in. */
export function framed(html: string, font: string) {
  const own = html.replace(/<link\b[^>]*\bhref\s*=\s*["']?(?:https?:)?\/\/[^>]*>/gi, ""),
    face = font && `<style>@font-face{font-family:Inter;font-weight:100 900;src:url(${font}) format("woff2")}</style>`;
  return /<head\b[^>]*>/i.test(own) ? own.replace(/<head\b[^>]*>/i, h => h + face) : face + own;
}
