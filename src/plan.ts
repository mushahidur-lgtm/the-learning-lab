import { isObj, lessonsOf, type Course } from "./model.ts";

/** What the form asks for. Dates and times are the learner's own. Days count from Sunday, 0. No exam date is "". */
export type Settings = {
  start: string;
  days: number[];
  time: string;
  minutes: number;
  per: number;
  exam: string;
  /** Minutes before, 0 for none */ remind: number;
};
export type Session = {
  uid: string;
  title: string;
  start: Date;
  end: Date;
  /** Where to begin, and what to do there */ link: string;
  about: string;
  lessons: string[];
};
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  WEEK = [1, 2, 3, 4, 5, 6, 0];
export const MINUTES = [15, 20, 30, 45, 60, 90, 120],
  PER = [1, 2, 3, 4, 5, 6],
  REMIND = [0, 10, 60, 1440];

/** The parts of a real date written as 2027-03-14. Never parse one with Date: that reads it as UTC. */
function parts(s: string) {
  const m = s
      .match(/^(\d{4})-(\d\d)-(\d\d)$/)
      ?.slice(1)
      .map(Number),
    d = m && new Date(m[0], m[1] - 1, m[2]);
  return m && d!.getMonth() === m[1] - 1 && d!.getDate() === m[2] ? (m as [number, number, number]) : undefined;
}
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayAfter = (d: Date) => isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));

/** Remembered settings, without what is damaged or past. `exam` is a date the learner already gave on the practice page. */
export function readSettings(kept: string | null, now: Date, exam = ""): Settings {
  const plain: Settings = {
      start: dayAfter(now),
      days: [1, 3, 5],
      time: "19:00",
      minutes: 45,
      per: 2,
      exam: "",
      remind: 10,
    },
    today = isoDay(now);
  let k: Record<string, unknown> = {};
  try {
    const v: unknown = JSON.parse(kept ?? "");
    if (isObj(v)) k = v;
  } catch {
    /* start afresh */
  }
  const days = Array.isArray(k.days) ? WEEK.filter(d => (k.days as unknown[]).includes(d)) : [],
    one = (v: unknown, of: number[], or: number) => (of.includes(v as number) ? (v as number) : or);
  const day = (v: unknown, from: string) => (typeof v === "string" && parts(v) && v >= from ? v : undefined);
  return {
    start: day(k.start, today) ?? plain.start,
    days: days.length ? days : plain.days,
    time: typeof k.time === "string" && TIME.test(k.time) ? k.time : plain.time,
    minutes: one(k.minutes, MINUTES, plain.minutes),
    per: one(k.per, PER, plain.per),
    exam: day(k.exam ?? exam, dayAfter(now)) ?? "",
    remind: one(k.remind, REMIND, plain.remind),
  };
}
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** What has to be put right before there can be a plan, for each field. */
export function problems(s: Settings, now: Date) {
  const out: Partial<Record<"start" | "days" | "time" | "exam", string>> = {};
  if (!parts(s.start)) out.start = "Choose a start date.";
  else if (s.start < isoDay(now)) out.start = "Choose today or a later day.";
  if (!s.days.length) out.days = "Choose at least one day.";
  if (!TIME.test(s.time)) out.time = "Choose a start time.";
  if (s.exam && !parts(s.exam)) out.exam = "Choose a date, or leave it empty.";
  else if (s.exam && !out.start && s.exam <= s.start) out.exam = "The exam has to be after the start date.";
  return out;
}

type Item = Omit<Session, "start" | "end"> & { kind: "study" | "revise" | "mock"; minutes: number; numbers: number[] };
/** "lesson 4", "lessons 4-5" or "lessons 1, 3-4" */
function range(ns: number[]) {
  const runs: number[][] = [];
  for (const n of ns)
    if (runs.at(-1)?.[1] === n - 1) runs.at(-1)![1] = n;
    else runs.push([n, n]);
  return `${ns.length === 1 ? "lesson" : "lessons"} ${runs.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(", ")}`;
}
const cut = <T>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

/** Unfinished lessons in course order, then the whole course again in one to four parts, then each mock exam. */
function items(c: Course, done: Record<string, number>, s: Settings, base: string): Item[] {
  const all = lessonsOf(c).map((l, i) => ({ ...l, n: i + 1 })),
    at = `${base}c/${encodeURIComponent(c.id)}`;
  // Named by what it is about, so a session is the same one when the plan is made again. shortcut: a course edited to begin elsewhere gets new names
  const uid = (kind: string, key: string | number) => `${c.id}.${kind}.${encodeURIComponent(key)}@learning-lab`;
  const lessons = (kind: "study" | "revise", verb: string, ls: typeof all, key: string | number): Item => ({
    kind,
    uid: uid(kind, key),
    title: `${verb} ${c.code}: ${range(ls.map(l => l.n))}`,
    link: `${at}/l/${encodeURIComponent(ls[0].id)}`,
    about: "Start here",
    lessons: ls.map(l => `${l.n}. ${l.title}`),
    minutes: s.minutes,
    numbers: ls.map(l => l.n),
  });
  if (!all.length) return [];
  return [
    ...cut(
      all.filter(l => !done[l.id]),
      s.per,
    ).map(ls => lessons("study", "Study", ls, ls[0].id)),
    ...cut(all, Math.ceil(all.length / Math.min(4, Math.ceil(all.length / 8)))).map((ls, i) =>
      lessons("revise", "Revise", ls, i + 1),
    ),
    ...(c.mock ?? []).map((m, i): Item => ({
      kind: "mock",
      uid: uid("mock", i + 1),
      title: `Mock exam ${c.code}: ${m.name}`,
      link: `${at}/practice`,
      about: `${m.minutes} minutes, on the practice page`,
      lessons: [],
      minutes: Math.max(s.minutes, m.minutes),
      numbers: [],
    })),
  ];
}
/** One date for each item. Counting days on the calendar keeps the time of day when the clocks change. */
function place(list: Item[], s: Settings, now: Date): Session[] {
  const day = parts(s.start),
    [h, min] = s.time.split(":").map(Number),
    out: Session[] = [];
  if (!day || !s.days.length || !TIME.test(s.time)) return [];
  for (let n = 0; out.length < list.length; n++) {
    const start = new Date(day[0], day[1] - 1, day[2] + n, h, min);
    if (!s.days.includes(start.getDay()) || start <= now) continue;
    const { uid, title, link, about, lessons, minutes } = list[out.length];
    out.push({ uid, title, link, about, lessons, start, end: new Date(+start + minutes * 6e4) });
  }
  return out;
}
export type Plan = {
  sessions: Session[];
  /** What comes too late for the exam and is left out, in words */ late: string;
  fix?: { text: string; change: Partial<Settings> };
};

export function plan(c: Course, done: Record<string, number>, s: Settings, now: Date, base: string): Plan {
  if (Object.keys(problems(s, now)).length) return { sessions: [], late: "" };
  const list = items(c, done, s, base),
    all = place(list, s, now),
    e = s.exam && parts(s.exam),
    limit = e ? new Date(e[0], e[1] - 1, e[2]) : undefined;
  const sessions = limit ? all.filter(x => x.end <= limit) : all;
  if (sessions.length === all.length) return { sessions, late: "" };
  const rest = list.slice(sessions.length),
    left = rest.flatMap(x => (x.kind === "study" ? x.numbers : [])),
    of = (k: Item["kind"], one: string) => {
      const n = rest.filter(x => x.kind === k).length;
      return n ? `${n} ${one}${n === 1 ? "" : "s"}` : "";
    };
  const what = [left.length ? range(left) : "", of("revise", "revision session"), of("mock", "mock exam")].filter(
    Boolean,
  );
  return {
    sessions,
    fix: fits(c, done, s, now, base) ?? {
      change: { exam: dayAfter(all.at(-1)!.end) },
      text: "Even a session every day with six lessons each doesn't fit. It fits with a later exam date",
    },
    late: `${rest.length} ${rest.length === 1 ? "session doesn't" : "sessions don't"} fit before your exam and ${rest.length === 1 ? "is" : "are"} left out: ${what.length > 1 ? `${what.slice(0, -1).join(", ")} and ${what.at(-1)}` : what[0]}.`,
  };
}
/** The smallest change that makes everything fit: more days first, then more lessons in a session. */
function fits(c: Course, done: Record<string, number>, s: Settings, now: Date, base: string): Plan["fix"] {
  const free = WEEK.filter(d => !s.days.includes(d)),
    most = PER.at(-1)! - s.per,
    limit = new Date(...(([y, m, d]) => [y, m - 1, d] as const)(parts(s.exam)!));
  for (let cost = 1; cost <= free.length + most; cost++)
    for (let more = Math.min(cost, free.length); more >= Math.max(0, cost - most); more--)
      for (let i = 0; i < Math.max(1, more && free.length); i++) {
        const extra = WEEK.filter(d => Array.from({ length: more }, (_, k) => free[(i + k) % free.length]).includes(d)),
          per = s.per + cost - more,
          next = { ...s, days: WEEK.filter(d => s.days.includes(d) || extra.includes(d)), per };
        if (!place(items(c, done, next, base), next, now).every(x => x.end <= limit)) continue;
        const names = extra.map(d => DAYS[d]),
          days = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
        return {
          change: { days: next.days, per },
          text: `It fits with ${[more && `sessions on ${days} as well`, per > s.per && `${per} lessons per session`].filter(Boolean).join(", and ")}`,
        };
      }
}

const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
const details = (x: Session) => `${x.about}: ${x.link}${x.lessons.length ? `\n\n${x.lessons.join("\n")}` : ""}`;
const escaped = (s: string) =>
  s
    .replace(/\r\n?/g, "\n")
    .replace(/[\0-\x08\x0b-\x1f\x7f]/g, "")
    .replace(/[\\;,]/g, "\\$&")
    .replaceAll("\n", "\\n");
/** RFC 5545: a line has at most 75 bytes, without cutting a character in two. The space before each next part counts. */
function fold(line: string) {
  let out = "",
    size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > 75) {
      out += "\r\n ";
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
}
/** A calendar file (RFC 5545) with one event for each session. Times are in UTC, so no calendar has to know the time zone. */
export const ics = (sessions: Session[], remind: number, now: Date) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Learning Lab//Study plan//EN",
    "CALSCALE:GREGORIAN",
    ...sessions.flatMap(x => [
      "BEGIN:VEVENT",
      `UID:${x.uid}`,
      `DTSTAMP:${utc(now)}`,
      `DTSTART:${utc(x.start)}`,
      `DTEND:${utc(x.end)}`,
      `SUMMARY:${escaped(x.title)}`,
      `DESCRIPTION:${escaped(details(x))}`,
      `URL:${x.link}`,
      ...(remind
        ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escaped(x.title)}`, `TRIGGER:-PT${remind}M`, "END:VALARM"]
        : []),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");

/** Google's own event page, filled in. It has no dependable way to set a reminder. */
export function googleUrl(x: Session) {
  let text = [...details(x)];
  while (encodeURIComponent(text.join("")).length > 5000) text = text.slice(0, Math.floor(text.length * 0.9)); // a very long address isn't opened
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: [...x.title].slice(0, 200).join(""), dates: `${utc(x.start)}/${utc(x.end)}`, details: text.join("") })}`;
}
