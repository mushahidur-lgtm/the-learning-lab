import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  activity,
  badFile,
  callouts,
  canon,
  cleanProgress,
  EMPTY,
  filterCourses,
  finished,
  freeId,
  lessonsOf,
  moved,
  parseQuiz,
  parseWeight,
  readOld,
  readPackage,
  stats,
  studied,
  weightText,
  type Course,
  readDraft,
} from "../src/model.ts";

const root = new URL("../courses/", import.meta.url);
const tree: { id: string; title: string; children: { id: string; title: string; courses: string[] }[] }[] = JSON.parse(
  readFileSync(new URL("library.json", root), "utf8"),
);
const dirs = tree.flatMap(c => c.children.flatMap(s => s.courses.map(id => ({ dir: `${c.id}/${s.id}/${id}/`, c, s }))));
const raw = (dir: string) => JSON.parse(readFileSync(new URL(dir + "course.json", root), "utf8"));
const filesIn = (dir: string) =>
  new Set(
    readdirSync(new URL(dir, root), { recursive: true, withFileTypes: true })
      .filter(f => f.isFile())
      .map(f => relative(fileURLToPath(new URL(dir, root)), join(f.parentPath, f.name)).replaceAll("\\", "/")),
  );
const courses: Course[] = dirs.map(({ dir, c, s }, position) => {
  const { slug, manifest, ...p } = readPackage(raw(dir), filesIn(dir));
  return {
    ...p,
    ...manifest,
    id: slug,
    uuid: slug,
    category: c.title,
    subcategory: s.title,
    categoryId: s.id,
    position,
  };
});

test("the library holds the ten requested certifications and the Udemy picks", () => {
  const codes = courses.map(c => c.code); // there may be more
  for (const x of [
    "CCAO-F",
    "CCDV-F",
    "CCAR-F",
    "CCDV-P",
    "CCAR-P",
    "AI-901",
    "AI-103",
    "AI-200",
    "AI-300",
    "AB-100",
    "UDEMY",
  ])
    assert.ok(codes.includes(x), x);
});

test("every package is complete", () => {
  for (const { dir } of dirs) assert.ok(filesIn(dir).has("README.md"), dir);
  for (const c of courses)
    assert.ok(
      lessonsOf(c).every(l => l.file),
      `${c.code} has a lesson without text`,
    );
  for (const c of courses.filter(c => c.modules.every(m => m.weight))) {
    const lo = c.modules.reduce((s, m) => s + m.weight![0], 0),
      hi = c.modules.reduce((s, m) => s + m.weight![1], 0);
    assert.ok(lo <= 100 && hi >= 100, `${c.code} weights ${lo}-${hi}`);
  }
});

test("progress picks the next lesson and status", () => {
  const c = courses[0],
    ls = lessonsOf(c);
  assert.equal(stats(c, EMPTY).status, "Not started");
  const s = stats(c, { done: { [ls[0].id]: 1, gone: 1 }, last: 1 });
  assert.deepEqual([s.done, s.next, s.status], [1, ls[1], "In progress"]);
  assert.equal(stats(c, { done: Object.fromEntries(ls.map(l => [l.id, 1])) }).status, "Completed");
  assert.equal(
    stats({ ...c, modules: [{ id: "m", title: "M", lessons: [{ id: "l", title: "L" }] }] }, EMPTY).status,
    "Outline only",
  );
});

test("a course counts as started after a finished lesson or a practice answer, not after a look", () => {
  const c = courses[0],
    l = lessonsOf(c)[5].id,
    on = (p: object) => stats(c, { done: {}, at: l, last: 5, ...p }),
    q = { "s1-1": [1, 0, 1, 5] };
  for (const state of [
    undefined,
    { P: { q: {}, read: {}, drill: {}, mocks: [], date: "2027-02-01", dt: 5, reset: 0 }, X: {} },
    { P: { read: { s1: 5 } } },
    { X: { pr: { ids: ["s1-1"], ans: {}, i: 0 }, dr: { id: "layer", i: 0, r: 0, p: null } } },
    { X: { mk: { ids: ["s1-1", "s1-2"], ans: {}, flag: {}, i: 1 } } },
    "damaged",
  ])
    assert.deepEqual(
      [on({ state }).started, on({ state }).status, on({ state }).next?.id],
      [false, "Not started", l],
      String(JSON.stringify(state)),
    ); // and the lesson opened last is still next
  for (const state of [
    { P: { q } },
    { P: { drill: { layer: [3, 5] } } },
    { P: { mocks: [{ t: 5, n: 20, r: 9 }] } },
    { X: { mk: { ids: ["s1-1"], ans: { "s1-1": 2 }, i: 0 } } },
    { X: { dr: { id: "layer", i: 1, r: 1, p: null } } },
    { X: { dr: { id: "layer", i: 0, r: 0, p: 2 } } },
  ])
    assert.deepEqual([on({ state }).started, on({ state }).status], [true, "In progress"], JSON.stringify(state));
  assert.equal(on({ done: { [l]: 5 } }).started, true);
});

test("sorted by last studied, a course that was only opened comes after the ones really started", () => {
  const [a, b, c] = courses,
    one = lessonsOf(b)[0].id;
  assert.deepEqual(
    filterCourses(
      [a, c, b],
      { [a.id]: { done: {}, last: 9 }, [b.id]: { done: { [one]: 5 }, last: 5 } },
      "",
      "",
      "recent",
    ).map(x => x.id),
    [b.id, a.id, c.id],
  );
});

test("resume goes where the reader was, then onwards, then back to skipped lessons", () => {
  const c = courses[0],
    ls = lessonsOf(c),
    done = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 1]));
  assert.equal(stats(c, { done: {}, at: "s6" }).next?.id, "s6");
  assert.equal(stats(c, { done: done("s10"), at: "s10" }).next?.id, "s11");
  assert.equal(stats(c, { done: done("s21"), at: "s21" }).next?.id, ls[0].id);
  assert.equal(stats(c, { done: {}, at: "removed" }).next?.id, ls[0].id);
});

test("damaged saved progress is dropped, the rest is kept", () => {
  assert.deepEqual(cleanProgress({ a: {}, b: null, c: { done: { s1: 1 } }, d: { done: [] } }), {
    c: { done: { s1: 1 } },
  });
  for (const v of [null, 3, "x", []]) assert.deepEqual(cleanProgress(v), {});
});

test("search, filter and sort", () => {
  assert.deepEqual(
    filterCourses(courses, {}, "architect found", "", "library").map(c => c.code),
    ["CCAR-F"],
  );
  for (const q of ["ccaof", "CCAO-F", "ccao f"])
    assert.equal(filterCourses(courses, {}, q, "", "library")[0]?.code, "CCAO-F", q);
  assert.equal(
    filterCourses(courses, {}, "", "microsoft-cert", "library").length,
    courses.filter(c => c.categoryId === "microsoft-cert").length,
  );
  assert.equal(filterCourses(courses, { "ai-200": { done: {}, last: 5 } }, "", "", "recent")[0].code, "AI-200");
});

test("labels", () => {
  assert.equal(weightText([20, 20]), "20%");
  assert.equal(weightText([40, 45]), "40–45%");
  assert.equal(studied(new Date(2026, 0, 1, 23).getTime(), new Date(2026, 0, 2, 1)), "yesterday");
});

test("a package that would break the library is refused with a reason", () => {
  const ok = {
      id: "x",
      code: "X",
      title: "X",
      modules: [{ id: "m", title: "M", lessons: [{ id: "a", title: "A", file: "lessons/a.md" }] }],
    },
    files = new Set(["lessons/a.md", "../secret.md"]);
  assert.equal(readPackage(ok, files).manifest.modules[0].lessons[0].file, "lessons/a.md");
  const lesson = (l: object) => ({ ...ok, modules: [{ id: "m", title: "M", lessons: [l] }] });
  assert.throws(() => readPackage([], files), /isn't a course/);
  assert.throws(() => readPackage({ ...ok, title: " " }, files), /"title"/);
  assert.throws(() => readPackage(lesson({ id: "m", title: "A" }), files), /twice/);
  assert.throws(() => readPackage(lesson({ id: "a", title: "A", file: "b.md" }), files), /no such file/);
  assert.throws(() => readPackage(lesson({ id: "a", title: "A", file: "../secret.md" }), files), /no such file/);
  assert.throws(() => readPackage({ ...ok, type: "interactive" }, files), /no such file/);
  assert.equal(
    readPackage({ ...ok, source: { label: "s", url: "javascript:alert(1)" } }, files).manifest.source?.url,
    undefined,
  );
});

test("small helpers", () => {
  assert.deepEqual(["20", " 15-20% ", "", "abc", "30-20", "0", "101"].map(parseWeight), [
    [20, 20],
    [15, 20],
    undefined,
    null,
    null,
    null,
    null,
  ]);
  assert.equal(freeId("AZ-900: Intro!", ["az-900-intro"]), "az-900-intro-2");
  assert.equal(freeId("数学", []), "item");
  const l = [{ position: 1 }, { position: 2 }, { position: 3 }];
  assert.deepEqual([moved(l, 2, -1), moved(l, 1, -1), moved(l, 0, 1), moved(l, 0, -1)], [1.5, 0, 2.5, undefined]);
  assert.equal(canon({ b: [{ d: 1, c: 2 }], a: 1 }), canon({ a: 1, b: [{ c: 2, d: 1 }] }));
  assert.deepEqual(parseQuiz("Why?\n- [x] A\n- [ ] B\n> Because.\n\nno options here"), [
    {
      text: "Why?",
      options: [
        { text: "A", right: true },
        { text: "B", right: false },
      ],
      why: "Because.",
    },
  ]);
});

test("old saves are read in both forms", () => {
  assert.deepEqual(readOld({ P: { read: { s1: 5, s2: 0 } }, X: {} })["ccao-f"].done, { s1: 5 });
  assert.deepEqual(readOld({ "ccao-f": { done: { s1: 5 } }, bad: 1 }), { "ccao-f": { done: { s1: 5 } } });
  assert.deepEqual(readOld("nonsense"), {});
});

test("an outline draft keeps lesson text written since", () => {
  const saved = {
    code: "A",
    title: "T",
    about: "",
    where: "c",
    goals: "",
    before: "",
    mods: [{ id: "m", title: "M", weight: "", lessons: [{ id: "l", title: "L", file: "lessons/l.md" }] }],
  };
  const old = JSON.stringify({
    ...saved,
    title: "Changed",
    mods: [
      {
        id: "m",
        title: "M",
        weight: "",
        lessons: [
          { id: "l", title: "New name" },
          { id: "x", title: "Added" },
        ],
      },
    ],
  });
  const d = readDraft(old, saved)!;
  assert.equal(d.title, "Changed");
  assert.deepEqual(d.mods[0].lessons, [
    { id: "l", title: "New name", file: "lessons/l.md" },
    { id: "x", title: "Added" },
  ]);
  assert.equal(readDraft(null, saved), null);
});

test("recent activity comes from real progress, newest first", () => {
  const c = courses[0],
    [a, b, d] = lessonsOf(c),
    rows = activity(
      courses,
      { [c.id]: { done: { [a.id]: 10, [b.id]: 30, gone: 99 }, at: d.id, last: 40 }, removed: { done: { x: 1 } } },
      9,
    );
  assert.deepEqual(
    rows.map(r => [r.lesson.id, r.done, r.at]),
    [
      [d.id, false, 40],
      [b.id, true, 30],
      [a.id, true, 10],
    ],
  );
  // Finishing a lesson isn't listed a second time as opening it
  assert.equal(activity(courses, { [c.id]: { done: { [a.id]: 10 }, at: a.id, last: 12 } }, 9).length, 1);
  assert.equal(activity(courses, { [c.id]: { done: { [a.id]: 1, [b.id]: 2 } } }, 1).length, 1);
  assert.deepEqual(activity(courses, {}, 9), []);
});

test("finished lists whole courses and modules, never empty ones", () => {
  const c = courses[0],
    m = c.modules[0],
    done = Object.fromEntries(m.lessons.map((l, i) => [l.id, i + 1]));
  assert.deepEqual(
    finished(courses, { [c.id]: { done } }).map(f => [f.course.id, f.module?.id, f.at]),
    [[c.id, m.id, m.lessons.length]],
  );
  const all = finished([c], { [c.id]: { done: Object.fromEntries(lessonsOf(c).map(l => [l.id, 5])) } });
  assert.deepEqual([all.length, all[0].module], [1, undefined]); // the course stands for its modules
  assert.deepEqual(finished([{ ...c, modules: [{ id: "e", title: "E", lessons: [] }] }], { [c.id]: { done: {} } }), []);
});

test("a quote that names its kind becomes a callout, others stay quotes", () => {
  const quote = (value: string) =>
    ({ type: "blockquote", children: [{ type: "paragraph", children: [{ type: "text", value }] }] }) as any;
  const tree = {
    children: [
      quote("[!TIP] Try it"),
      quote("[!WARNING]\nCareful"),
      quote("[!OTHER] x"),
      quote("A rule"),
      { type: "blockquote", children: [] },
    ] as any[],
  };
  callouts()(tree);
  assert.deepEqual(
    tree.children.map(q => q.data?.hProperties.className),
    [["callout", "tip"], ["callout", "warning"], undefined, undefined, undefined],
  );
  assert.deepEqual(
    tree.children.slice(0, 3).map(q => q.children[0].children[0].value),
    ["Try it", "Careful", "[!OTHER] x"],
  );
});

test("a file is refused for a name that could lead elsewhere, a type a course can't hold, or its size", () => {
  for (const ok of ["README.md", "lessons/a 1.md", "img/image (1).png", "a/..b.md", "x.JPG"])
    assert.equal(badFile(ok), undefined, ok);
  for (const p of [
    "../a.md",
    "a/../b.md",
    "./a.md",
    "a//b.md",
    "/a.md",
    "a/",
    "..",
    "a\\b.md",
    "a?b.md",
    "a#b.md",
    "a%2e.md",
    "a\u0000.md",
    "é.png",
    "@old/a.md",
  ])
    assert.match(badFile(p)!, /name/, p);
  assert.match(badFile("run.exe")!, /type/);
  assert.match(badFile("noend")!, /type/);
  assert.match(badFile("a.png", 21 * 1024 * 1024)!, /20 MB/);
});
