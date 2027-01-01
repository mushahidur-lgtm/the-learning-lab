// The study plan and its calendar file. The clock is set to New York, which changes on 14 March and 7 November 2027.
process.env.TZ = "America/New_York";
import assert from "node:assert/strict";
import { test } from "node:test";
import { manifestFields, readPackage, type Course } from "../src/model.ts";
import { googleUrl, ics, plan, problems, readSettings, type Settings } from "../src/plan.ts";

const NOW = new Date("2027-01-01T12:00:00Z"),
  BASE = "https://example.test/lab/";
const course = (n: number, more: Partial<Course> = {}, title = (i: number) => `Lesson ${i}`) =>
  ({
    id: "ai-103",
    code: "AI-103",
    title: "AI",
    modules: [
      { id: "m", title: "M", lessons: Array.from({ length: n }, (_, i) => ({ id: `l${i + 1}`, title: title(i + 1) })) },
    ],
    ...more,
  }) as Course;
const set = (more: Partial<Settings> = {}): Settings => ({
  start: "2027-01-04",
  days: [1, 3],
  time: "19:00",
  minutes: 45,
  per: 2,
  exam: "",
  remind: 10,
  ...more,
});
const make = (c: Course, s = set(), done: Record<string, number> = {}, now = NOW) => plan(c, done, s, now, BASE);
/** Reads a calendar file back as a calendar would. */
const read = (file: string) =>
  file
    .replaceAll("\r\n ", "")
    .split("\r\nBEGIN:VEVENT\r\n")
    .slice(1)
    .map(e =>
      Object.fromEntries(
        e
          .replace(/(BEGIN:VALARM[^]*?)DESCRIPTION/, "$1ALARM")
          .split("\r\n")
          .filter(l => l.includes(":"))
          .map(l => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1)]),
      ),
    );

test("lessons that aren't done come in course order, then revision, then the mock exams", () => {
  const { sessions, late } = make(
    course(9, {
      mock: [
        { name: "Short", minutes: 34 },
        { name: "Full", minutes: 103 },
      ],
    }),
    set(),
    { l1: 5, l4: 5 },
  );
  assert.deepEqual(
    sessions.map(x => x.title),
    [
      "Study AI-103: lessons 2-3",
      "Study AI-103: lessons 5-6",
      "Study AI-103: lessons 7-8",
      "Study AI-103: lesson 9",
      "Revise AI-103: lessons 1-5",
      "Revise AI-103: lessons 6-9",
      "Mock exam AI-103: Short",
      "Mock exam AI-103: Full",
    ],
  );
  assert.equal(late, "");
  assert.equal(make(course(4), set(), { l2: 1 }).sessions[0].title, "Study AI-103: lessons 1, 3");
  assert.deepEqual(
    sessions.map(x => (+x.end - +x.start) / 6e4),
    [45, 45, 45, 45, 45, 45, 45, 103],
    "a mock gets the time it needs",
  );
  assert.ok(sessions.every(x => [1, 3].includes(x.start.getDay()) && x.start.getHours() === 19));
  assert.equal(sessions[0].link, "https://example.test/lab/c/ai-103/l/l2");
  assert.equal(sessions[7].link, "https://example.test/lab/c/ai-103/practice");
});

test("sessions keep their local time when the clocks change in March and November", () => {
  assert.deepEqual(
    [new Date("2027-03-13T12:00:00Z").getTimezoneOffset(), new Date("2027-03-15T12:00:00Z").getTimezoneOffset()],
    [300, 240],
    "the test runs on New York time",
  );
  const starts = (start: string) =>
    read(ics(make(course(4), set({ start, days: [0, 1, 6], per: 1 })).sessions, 10, NOW))
      .slice(0, 3)
      .map(e => [e.DTSTART, e.DTEND]);
  assert.deepEqual(starts("2027-03-13"), [
    ["20270314T000000Z", "20270314T004500Z"],
    ["20270314T230000Z", "20270314T234500Z"],
    ["20270315T230000Z", "20270315T234500Z"],
  ]);
  assert.deepEqual(starts("2027-11-06"), [
    ["20271106T230000Z", "20271106T234500Z"],
    ["20271108T000000Z", "20271108T004500Z"],
    ["20271109T000000Z", "20271109T004500Z"],
  ]);
});

test("the file follows the calendar standard, whatever is in a title", () => {
  const long = "Größe, Maß; und \\ «été» 日本語 🎓 ".repeat(9).trim(),
    c = course(2, { code: "É, 1;2" }, i => (i === 1 ? long : "Line\r\nbreak\nBEGIN:VEVENT")),
    file = ics(make(c).sessions, 60, NOW),
    enc = new TextEncoder();
  assert.ok(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:") && file.endsWith("END:VCALENDAR\r\n"));
  assert.doesNotMatch(file.replaceAll("\r\n", ""), /[\r\n]/);
  for (const line of file.split("\r\n")) {
    assert.ok(enc.encode(line).length <= 75, line);
    assert.doesNotThrow(() => encodeURIComponent(line), "no character is cut in two");
  }
  const e = read(file);
  assert.equal(e.length, 2);
  assert.equal(e[0].SUMMARY, "Study É\\, 1\\;2: lessons 1-2");
  assert.ok(e[0].DESCRIPTION.includes(long.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,")));
  assert.ok(e[0].DESCRIPTION.includes("Line\\nbreak\\nBEGIN:VEVENT"));
  for (const x of e) {
    assert.match(x.UID, /^\S+@\S+$/);
    assert.equal(x.DTSTAMP, "20270101T120000Z");
    assert.equal(x.TRIGGER, "-PT60M");
    assert.match(x.URL, /^https:/);
  }
  assert.doesNotMatch(ics(make(c).sessions, 0, NOW), /VALARM/);
});

test("a session keeps its UID when time passes, the time changes or earlier lessons are done", () => {
  const c = course(9, { mock: [{ name: "Full", minutes: 60 }] }),
    ids = (s: Settings, done = {}) => make(c, s, done).sessions.map(x => x.uid),
    a = ids(set());
  assert.equal(new Set(a).size, a.length);
  assert.deepEqual(ids(set({ time: "08:00", days: [2] })), a);
  assert.deepEqual(ids(set(), { l1: 1, l2: 1 }), a.slice(1));
  assert.ok(
    ids(set(), {}).every(u => !make(course(9, { id: "other", mock: c.mock })).sessions.some(x => x.uid === u)),
    "another course has others",
  );
});

test("a plan that doesn't fit leaves out what comes too late, says so, and offers a change that fits", () => {
  const c = course(12),
    s = set({ exam: "2027-01-20" }),
    r = make(c, s);
  assert.ok(r.sessions.every(x => x.end <= new Date(2027, 0, 20)));
  assert.match(r.late, /^3 sessions.*lessons 11-12.*2 revision sessions/);
  assert.ok(r.fix?.change);
  assert.equal(make(c, { ...s, ...r.fix!.change }).late, "");
  assert.match(r.fix!.text, /Tuesday/);
  assert.equal(ics(r.sessions, 0, NOW).split("BEGIN:VEVENT").length - 1, r.sessions.length);
  const no = make(course(80), set({ exam: "2027-01-08" }));
  assert.match(no.fix!.text, /exam date/);
  assert.equal(make(course(80), { ...set(), ...no.fix!.change }).late, "");
});

test("a course without lessons has no plan, and a finished one is revised", () => {
  assert.deepEqual(make(course(0)), { sessions: [], late: "" });
  assert.deepEqual(
    make(course(3, { mock: [{ name: "Full", minutes: 60 }] }), set(), { l1: 1, l2: 1, l3: 1 }).sessions.map(
      x => x.title,
    ),
    ["Revise AI-103: lessons 1-3", "Mock exam AI-103: Full"],
  );
});

test("a session that has already begun is skipped, and a plan without days or dates makes nothing", () => {
  const now = new Date(2027, 0, 4, 19, 1);
  assert.equal(make(course(2), set(), {}, now).sessions[0].start.getDate(), 6);
  for (const bad of [
    { days: [] },
    { start: "" },
    { start: "2026-12-31" },
    { start: "0202-01-04" },
    { time: "" },
    { start: "2027-02-31" },
    { exam: "2027-01-04" },
    { exam: "2027-02-30" },
  ]) {
    assert.deepEqual(make(course(2), set(bad)).sessions, []);
    assert.equal(Object.keys(problems(set(bad), NOW)).length, 1, JSON.stringify(bad));
  }
  assert.deepEqual(problems(set(), NOW), {});
  assert.ok(problems(set({ start: "2026-12-31" }), NOW).start);
});

test("remembered settings come back, without what is damaged or past", () => {
  const plain = readSettings(null, NOW);
  assert.equal(plain.start, "2027-01-02");
  assert.deepEqual(problems(plain, NOW), {});
  const kept = set({ exam: "2027-05-01", days: [2], remind: 1440 });
  assert.deepEqual(readSettings(JSON.stringify(kept), NOW), kept);
  const later = readSettings(JSON.stringify(kept), new Date(2027, 5, 1));
  assert.deepEqual([later.start, later.exam, later.days], ["2027-06-02", "", [2]]);
  for (const bad of [
    "{",
    "null",
    "[]",
    '{"start":5,"days":[9,"x"],"time":"25:00","minutes":1e9,"per":0,"exam":{},"remind":"y"}',
  ])
    assert.deepEqual(readSettings(bad, NOW), plain);
  assert.equal(readSettings(null, NOW, "2027-03-01").exam, "2027-03-01");
  assert.equal(readSettings(null, NOW, "2026-03-01").exam, "");
  assert.equal(
    readSettings(JSON.stringify(set()), NOW, "2027-03-01").exam,
    "",
    "an exam date the owner took out stays out",
  );
});

test("the Google link holds the title, the times and the first lesson, and never gets too long", () => {
  const [x] = make(course(2, {}, i => `R&D #${i}: é`)).sessions,
    u = new URL(googleUrl(x));
  assert.equal(u.origin, "https://calendar.google.com");
  assert.equal(u.searchParams.get("action"), "TEMPLATE");
  assert.equal(u.searchParams.get("text"), "Study AI-103: lessons 1-2");
  assert.equal(u.searchParams.get("dates"), "20270105T000000Z/20270105T004500Z");
  assert.match(u.searchParams.get("details")!, /https:\/\/example\.test\/lab\/c\/ai-103\/l\/l1[^]*1\. R&D #1: é/);
  const [y] = make(course(2, {}, () => "日本語🎓".repeat(900))).sessions;
  assert.ok(googleUrl(y).length < 8000);
  assert.match(new URL(googleUrl(y)).searchParams.get("details")!, /l\/l1\n/);
});

test("a course can say which mock exams it has, and an edit keeps that", () => {
  const raw = (mock: unknown) => readPackage({ id: "x", code: "X", title: "X", modules: [], mock }, new Set()).manifest;
  assert.deepEqual(raw([{ name: " Full ", minutes: 103, questions: 60 }]).mock, [{ name: "Full", minutes: 103 }]);
  assert.deepEqual(manifestFields(raw([{ name: "Full", minutes: 103 }])).mock, [{ name: "Full", minutes: 103 }]);
  for (const bad of [
    undefined,
    true,
    [],
    [{ name: "", minutes: 5 }],
    [{ name: "A", minutes: -1 }],
    [{ name: "A", minutes: 1e9 }],
  ])
    assert.ok(!("mock" in raw(bad)));
});
