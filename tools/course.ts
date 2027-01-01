// Makes and checks a course's practice page.
// npm run course:build -- <course folder>   writes index.html from tools/practice.html, practice.json, course.json and the lessons
// npm run course:check -- <course folder>   says what is wrong with a course, in plain words
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { badFile, canon, isObj, lessonsOf, longDay, readPackage, weightText, type Module } from "../src/model.ts";
import { PIP } from "../src/pip.ts";

export type Question = {
  id: string;
  lesson: string;
  question: string;
  /** The right one first. The page mixes them */ answers: string[];
  why: string;
};
export type Practice = {
  intro?: string;
  questions: Question[];
  drills: {
    intro?: string;
    sets: {
      id: string;
      title: string;
      about: string;
      groups: string[];
      items: { text: string; answer: string; why: string }[];
    }[];
  };
  mock: {
    note?: string;
    exams: { name: string; questions: number; minutes: number }[];
    /** Asked only in the mock exam */ questions?: Question[];
  };
  about?: { title: string; facts?: [string, string][]; notes?: string[]; smallPrint?: string };
};
const COURSES = fileURLToPath(new URL("../courses/", import.meta.url)),
  TEMPLATE = new URL("practice.html", import.meta.url);
/** Made before these rules. What they lack is a warning, not an error. */
const OLD = new Set([
  "ccao-f",
  "ccdv-f",
  "ccar-f",
  "ccdv-p",
  "ccar-p",
  "ai-901",
  "ai-103",
  "ai-200",
  "ai-300",
  "ab-100",
  "udemy-picks",
]);
const LONGEST = 0.35,
  PARTS = ["What to know", "Worked example", "How to decide", "Common trap", "Try it"];

const read = (...f: string[]) =>
  readFileSync(join(...f), "utf8")
    .replace(/^\uFEFF/, "")
    .replaceAll("\r\n", "\n");
const esc = (s: unknown) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const full = (s: unknown): s is string => typeof s === "string" && !!s.trim();
const list = (v: unknown): any[] => (Array.isArray(v) ? v.map(x => (isObj(x) ? x : {})) : []);
const percent = (n: number, of: number) => `${n} of ${of} questions, ${Math.round((n / of) * 100)}%`;

/** Each module's part of 100, from the middle of its published range. Equal parts when there are no weights. */
function shares(modules: Module[]) {
  const mid = modules.map(m => (modules.every(x => x.weight) ? (m.weight![0] + m.weight![1]) / 2 : 1)),
    sum = mid.reduce((a, b) => a + b, 0);
  return mid.map(n => (n * 100) / sum);
}
/** How many of `n` questions each module gets: whole numbers, the largest remainders rounded up. */
export function spread(n: number, share: number[]) {
  const out = share.map(s => Math.floor((n * s) / 100)),
    order = share.map((s, i) => [((n * s) / 100) % 1, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let i = 0; out.reduce((a, b) => a + b, 0) < n; i++) out[order[i % order.length][1]]++;
  return out;
}
/** A lesson's opening text and its ## parts, without quizzes. */
function parts(md: string) {
  const [intro, ...rest] = md.replace(/^```quiz\n[^]*?\n```$/gm, "").split(/^## (?=\S)/m);
  return [
    { title: "", text: intro.trim() },
    ...rest.map(s => ({
      title: s.slice(0, (s + "\n").indexOf("\n")).trim(),
      text: s.slice((s + "\n").indexOf("\n")).trim(),
    })),
  ].filter(p => p.title || p.text);
}
const render = (md: string) => renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkGfm] }, md)).trim();
/** One paragraph stands beside its title. Anything longer gets a block of its own. */
function part({ title, text }: { title: string; text: string }, kind = "") {
  const rule = /^How to decide/i.test(title),
    html = render(rule ? text.replace(/^> ?/gm, "") : text),
    one = html.match(/^<p>([^]*)<\/p>$/)?.[1],
    single = one !== undefined && !one.includes("<p>");
  const name = title && `<b>${esc(title)}</b>`,
    attr = kind && ` class="${kind}"`;
  return single ? `<p${attr}>${name}${rule ? `<mark>${one}</mark>` : one}</p>` : `<div${attr}>${name}${html}</div>`;
}

type Loaded = {
  errors: string[];
  warnings: string[];
  /** Too wrong to build a page from */ broken: boolean;
  course?: ReturnType<typeof readPackage>;
  practice?: Practice;
};
function look(dir: string): Loaded {
  const errors: string[] = [],
    warnings: string[] = [],
    out: Loaded = { errors, warnings, broken: false },
    stop = (s: string) => {
      errors.push(s);
      out.broken = true;
    };
  if (!existsSync(join(dir, "course.json"))) {
    stop(`There is no course.json in ${dir}. Name the course's own folder.`);
    return out;
  }
  const json = (f: string): any => {
    try {
      return JSON.parse(read(dir, f));
    } catch (e: any) {
      stop(`${f} isn't valid JSON: ${e.message}`);
    }
  };
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile() && !f.name.startsWith("."))
    .map(f => ({
      path: relative(dir, join(f.parentPath, f.name)).replaceAll("\\", "/"),
      size: readFileSync(join(f.parentPath, f.name)).length,
    }));
  for (const f of files) {
    const why = badFile(f.path, f.size);
    if (why) errors.push(`${f.path} can't be imported, because ${why}.`);
  }
  const raw = json("course.json"),
    has = files.some(f => f.path === "practice.json"),
    p = has ? json("practice.json") : undefined;
  if (out.broken) return out;
  try {
    out.course = readPackage(raw, new Set([...files.map(f => f.path), "index.html"]));
  } catch (e: any) {
    stop(e.message);
    return out;
  }
  const c = out.course,
    mods = c.manifest.modules,
    lessons = lessonsOf(c.manifest),
    old = OLD.has(c.slug),
    soft = (s: string) => {
      (old ? warnings : errors).push(s);
    };
  if (raw.id !== c.slug)
    errors.push(`The id "${raw.id}" may only have small letters, numbers and hyphens, such as "${c.slug}".`);
  for (const x of [...mods, ...lessons])
    if (!/^[\w-]+$/.test(x.id)) stop(`The id "${x.id}" may only have letters, numbers and hyphens.`);
  if (basename(dir) !== c.slug)
    errors.push(
      `The folder is called "${basename(dir)}", but the course's id is "${c.slug}". Give them the same name.`,
    );
  if (!relative(COURSES, dir).startsWith("..") && !read(COURSES, "library.json").includes(`"${c.slug}"`))
    errors.push(
      `courses/library.json doesn't name "${c.slug}" yet, so an import of the whole courses folder wouldn't know where it goes.`,
    );
  if (!files.some(f => f.path === "README.md")) soft("There is no README.md, the course's study guide.");

  // readPackage leaves out a weight or link it can't use, so look at what was written
  const weights = list(raw.modules).map((m, i) => ({ name: mods[i].title, w: m.weight }));
  for (const { name, w } of weights)
    if (w != null && (!mods.find(m => m.title === name)?.weight || w[0] > w[1]))
      errors.push(`The weight of "${name}" isn't usable. Write two percentages, from low to high, such as [20, 25].`);
  const some = weights.filter(x => x.w != null);
  if (some.length && some.length < weights.length)
    errors.push(
      `${weights
        .filter(x => x.w == null)
        .map(x => `"${x.name}"`)
        .join(", ")} has no weight, but other modules do. Give all of them one, or none.`,
    );
  else if (some.length && mods.every(m => m.weight)) {
    const [lo, hi] = [0, 1].map(k => mods.reduce((n, m) => n + m.weight![k], 0));
    if (lo > 102 || hi < 98)
      errors.push(
        `The exam weights add up to ${lo === hi ? lo : `${lo} to ${hi}`} percent. They should come to about 100.`,
      );
  }
  const s = c.manifest.source;
  if (!s)
    errors.push(
      "There is no source. Say where the outline comes from, with a label, a link and the date you checked it.",
    );
  else {
    if (!s.url) errors.push("The source has no link that starts with https://.");
    if (!longDay(s.checked) || s.checked > new Date(Date.now() + 864e5).toISOString().slice(0, 10))
      errors.push('The source has no usable date in "checked". Write the day you looked at it, such as 2026-12-31.');
    if (!s.official) warnings.push("The source is marked as unofficial.");
  }

  if (!lessons.length) errors.push("The course has no lessons.");
  const about = lessons.map(l => {
    const text = l.file ? read(dir, l.file).trim() : "",
      ps = parts(text);
    return {
      id: l.id,
      text,
      words: ps
        .map(x => `${x.title} ${x.text}`)
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length,
      lacks: PARTS.filter(n => !ps.some(x => x.title.toLowerCase().startsWith(n.toLowerCase()) && x.text)),
    };
  });
  const ids = (x: { id: string }[]) =>
      x.length > 1 && x.length === lessons.length ? "all of them" : x.map(l => l.id).join(", "),
    empty = about.filter(l => !l.text),
    written = about.filter(l => l.text);
  if (empty.length) errors.push(`These lessons have no text: ${ids(empty)}.`);
  for (const name of PARTS) {
    const without = written.filter(l => l.lacks.includes(name));
    if (without.length)
      soft(`"## ${name}" is missing in ${without.length} of ${lessons.length} lessons: ${ids(without)}.`);
  }
  const odd = written.filter(l => l.words < 300 || l.words > 600);
  if (odd.length)
    warnings.push(
      `Lessons should have about 300 to 600 words. These don't: ${odd.map(l => `${l.id} (${l.words})`).join(", ")}.`,
    );

  if (!has) {
    (raw.type === "interactive" ? errors.push.bind(errors) : soft)(
      "There is no practice.json, so the course has no practice questions, drills or mock exam.",
    );
    return out;
  }
  if (raw.type !== "interactive" || raw.entry !== "index.html")
    errors.push('With a practice.json, course.json needs "type": "interactive" and "entry": "index.html".');
  if (!isObj(p)) {
    stop("practice.json isn't a description of a practice page.");
    return out;
  }
  const practice = p as any as Practice,
    seen = new Set<string>(),
    bank = list(practice.questions),
    own = list(practice.mock?.questions);
  for (const q of [...bank, ...own]) {
    const name = full(q.id) ? `Question ${q.id}` : `The question "${String(q.question).slice(0, 40)}"`,
      a: unknown[] = Array.isArray(q.answers) ? q.answers : [];
    if (!full(q.id) || !/^[\w-]+$/.test(q.id)) stop(`${name} needs an id of letters, numbers and hyphens.`);
    else if (seen.has(q.id)) stop(`practice.json uses the question id "${q.id}" twice.`);
    seen.add(q.id);
    if (!full(q.question)) stop(`${name} has no question text.`);
    if (!lessons.some(l => l.id === q.lesson))
      stop(`${name} belongs to the lesson "${q.lesson}", which isn't in course.json.`);
    if (a.length !== 4 || !a.every(full))
      stop(`${name} needs exactly four answers with text. The right one comes first.`);
    else if (new Set(a.map(x => String(x).trim().toLowerCase())).size < 4)
      errors.push(`${name} has two answers that are the same.`);
    if (!full(q.why)) errors.push(`${name} doesn't explain why its answer is right. Fill in "why".`);
  }
  if (!bank.length) stop("practice.json has no questions.");
  const count = (id: string) => bank.filter(q => q.lesson === id).length,
    none = lessons.filter(l => !count(l.id)),
    few = lessons.filter(l => count(l.id) && count(l.id) < 3);
  if (none.length) errors.push(`These lessons have no practice questions: ${ids(none)}.`);
  if (few.length) soft(`These lessons have fewer than three practice questions: ${ids(few)}.`);
  const same = own.filter(q => bank.some(b => String(b.question).trim() === String(q.question).trim()));
  if (same.length) errors.push(`These mock questions are also in Practice: ${ids(same)}.`);
  for (const [where, qs] of [
    ["Practice", bank],
    ["the mock exam", own],
  ] as const) {
    const long = qs.filter(
      q =>
        Array.isArray(q.answers) &&
        q.answers.every(full) &&
        q.answers.slice(1).every((a: string) => a.trim().length < q.answers[0].trim().length),
    );
    if (qs.length && long.length / qs.length > LONGEST)
      errors.push(
        `The right answer is the longest one too often in ${where}: ${percent(long.length, qs.length)}. At most ${LONGEST * 100}% is fine, or its length gives it away. Shorten it, or lengthen a wrong one, in some of these: ${ids(long)}.`,
      );
  }

  const sets = list(practice.drills?.sets),
    drill = new Set<string>();
  if (!sets.length) stop('There are no sorting drills. Add at least one under "drills", "sets".');
  for (const d of sets) {
    const name = `The drill "${d.title ?? d.id}"`,
      groups: unknown[] = Array.isArray(d.groups) ? d.groups : [],
      items = list(d.items);
    if (!full(d.id) || !/^[\w-]+$/.test(d.id) || drill.has(d.id))
      stop(`${name} needs an id of its own, of letters, numbers and hyphens.`);
    drill.add(d.id);
    if (!full(d.title) || !full(d.about)) stop(`${name} needs a title and a line in "about".`);
    if (groups.length < 2 || !groups.every(full) || !items.length)
      stop(`${name} needs at least two groups, and items to sort.`);
    for (const i of items) {
      if (!full(i.text) || !groups.includes(i.answer))
        stop(`${name} has an item whose answer "${i.answer}" isn't one of its groups.`);
      if (!full(i.why)) errors.push(`${name} doesn't explain "${i.text}". Fill in "why".`);
    }
  }
  const exams = list(practice.mock?.exams),
    pool = own.length ? own : bank,
    share = shares(mods);
  if (!exams.length) stop('There is no mock exam. Add one under "mock", "exams".');
  const named = exams.map(e => ({ name: e.name, minutes: e.minutes }));
  if (canon(named) !== canon(list(raw.mock).map(e => ({ name: e.name, minutes: e.minutes }))))
    errors.push(
      `course.json should name the same mock exams as practice.json, so that a study plan can make time for them. Write: "mock": ${JSON.stringify(named)}`,
    );
  if (!own.length) soft("The mock exam has no questions of its own, so it asks the ones from Practice.");
  if (new Set(exams.map(e => e.questions)).size < exams.length)
    stop("Two mock exams have the same number of questions. Give each its own size.");
  for (const e of exams) {
    if (!full(e.name) || !Number.isInteger(e.questions) || e.questions < 1 || !(e.minutes > 0)) {
      stop("Each mock exam needs a name, a number of questions and a number of minutes.");
      continue;
    }
    if (e.questions > pool.length) {
      stop(`"${e.name}" asks ${e.questions} questions, but there are only ${pool.length}.`);
      continue;
    }
    if (e.questions < pool.length)
      spread(e.questions, share).forEach((n, i) => {
        const there = pool.filter(q => mods[i].lessons.some(l => l.id === q.lesson)).length;
        if (there < n) stop(`"${e.name}" needs ${n} questions on "${mods[i].title}", but there are only ${there}.`);
      });
  }
  out.practice = practice;
  return out;
}

const NUMBERS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];
/** The whole practice page. It has to hold everything, because the app's frame lets it load nothing. */
export function buildPage(dir: string) {
  const { course, practice: p, broken, errors } = look(dir);
  if (broken || !course || !p)
    throw new Error(errors.join("\n") || "This course has no practice.json, so there is no page to make.");
  const mods = course.manifest.modules,
    share = shares(mods),
    lessons = mods.flatMap((m, d) => m.lessons.map(l => ({ ...l, d, parts: l.file ? parts(read(dir, l.file)) : [] }))),
    isTry = (x: { title: string }) => /^Try it/i.test(x.title),
    weighed = mods.every(m => m.weight);
  const question = (q: Question) => [q.lesson, esc(q.question), q.answers.map(esc), esc(q.why), q.id],
    own = p.mock.questions ?? [],
    all = (own.length ? own : p.questions).length,
    a = p.about;
  const data = {
    WEIGHED: weighed,
    ID: course.slug,
    KEY: course.slug.replaceAll("-", ""),
    DOM: mods.map((m, i) => [esc(m.title), share[i], weighed ? weightText(m.weight!) : ""]),
    SK: lessons.map(l => [
      l.id,
      l.d,
      esc(l.title),
      l.parts
        .filter(x => !isTry(x))
        .map(x => part(x))
        .join(""),
      l.parts
        .filter(isTry)
        .map(x => part(x, "try"))
        .join(""),
    ]),
    QB: p.questions.map(question),
    MQ: own.map(question),
    DR: p.drills.sets.map(d => [
      d.id,
      esc(d.title),
      esc(d.about),
      d.groups.map(esc),
      d.items.map(i => [esc(i.text), d.groups.indexOf(i.answer), esc(i.why)]),
    ]),
    MOCK: p.mock.exams.map(e => [
      e.questions,
      e.minutes,
      esc(e.name),
      e.questions === all ? null : spread(e.questions, share),
    ]),
    MNOTE: esc(p.mock.note),
    DRI: esc(p.drills.intro ?? "These train the calls until they're quick."),
    PIP: {
      ...PIP.results,
      wrong: PIP.wrong,
      img: `data:image/webp;base64,${readFileSync(new URL("../src/mascot/owl-small.webp", import.meta.url)).toString("base64")}`,
    },
    TRY: lessons.some(l => l.parts.some(x => x.title === "Try it in Claude")) ? " in Claude" : "",
  };
  // One question or lesson a line, so a change shows up where it was made. "<" is written so that no text can end the script
  const lines = (v: unknown) =>
    (Array.isArray(v) && v.some(Array.isArray) ? `[\n${v.map(x => JSON.stringify(x)).join(",\n")}]` : JSON.stringify(v))
      .replaceAll("<", "\\u003c")
      .replaceAll("\u2028", "\\u2028")
      .replaceAll("\u2029", "\\u2029");
  const words: Record<string, string> = {
    code: esc(course.code),
    intro: esc(p.intro ?? course.description),
    first: esc(lessons[0].title),
    domains: `${NUMBERS[mods.length] ?? mods.length} ${weighed ? "domains, sized by exam weight" : mods.length === 1 ? "module" : "modules"}`,
    like: weighed ? ", weighted like the exam" : "",
    map: weighed ? "Exam domains by weight" : "Modules",
    description: esc(
      `Interactive study page for ${course.code}: ${lessons.length} skills, ${p.questions.length + own.length} original practice questions, sorting drills and timed mock exams.`,
    ),
    about: a
      ? `<h2>${esc(a.title)}</h2>\n${a.facts?.length ? `<div id="facts">${a.facts.map(([n, t]) => `<div><b class="num">${esc(n)}</b>${esc(t)}</div>`).join("")}</div>\n` : ""}<div class="stack">${(a.notes ?? []).map(n => `<p>${esc(n)}</p>\n`).join("")}${a.smallPrint ? `<p class="soft small">${esc(a.smallPrint)}</p>\n` : ""}`
      : `<div class="stack">`,
    // Settings, Import earlier progress reads such a file as CCAO-F's
    file: course.slug === "ccao-f" ? '<button data-a="file" id="fileb">Save progress to a file</button>' : "",
  };
  return read(fileURLToPath(TEMPLATE))
    .replace(
      "<!--NOTE-->",
      () =>
        "<!-- Made by npm run course:build from practice.json, course.json, the lessons and tools/practice.html. Change those instead. -->",
    )
    .replace(/\{\{(\w+)\}\}/g, (_, k) => words[k])
    .replace("/*DATA*/", () =>
      Object.entries(data)
        .map(([k, v]) => `const ${k}=${lines(v)};`)
        .join("\n"),
    );
}

/** Everything that is wrong with a course (errors), and what could be better (warnings). */
export function checkCourse(dir: string): { errors: string[]; warnings: string[] } {
  const { errors, warnings, broken, practice } = look(dir),
    page = join(dir, "index.html");
  if (practice && !broken) {
    if (!existsSync(page)) errors.push("The practice page isn't made yet. Run npm run course:build for this folder.");
    else if (read(page) !== buildPage(dir))
      errors.push("The practice page is older than its data. Run npm run course:build for this folder again.");
  }
  return { errors, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [what, folder] = process.argv.slice(2),
    dir = folder && resolve(process.env.INIT_CWD ?? ".", folder);
  if (!dir || (what !== "build" && what !== "check")) {
    console.error(
      "Name the course folder, for example:\nnpm run course:check -- courses/certifications/claude-cert/ccao-f",
    );
    process.exit(1);
  }
  if (what === "build")
    try {
      writeFileSync(join(dir, "index.html"), buildPage(dir));
      console.log(`Made ${join(dir, "index.html")}`);
    } catch (e: any) {
      console.error(`The page wasn't made:\n${e.message}`);
      process.exitCode = 1;
    }
  else {
    const { errors, warnings } = checkCourse(dir),
      show = (title: string, l: string[]) => {
        if (l.length) console.log(`\n${title}\n${l.map(x => `- ${x}`).join("\n")}`);
      };
    console.log(
      errors.length
        ? `${basename(dir)}: ${errors.length} ${errors.length === 1 ? "problem" : "problems"} to fix.`
        : warnings.length
          ? `${basename(dir)}: nothing has to be fixed, but ${warnings.length} ${warnings.length === 1 ? "thing" : "things"} could be better.`
          : `${basename(dir)}: every check passed.`,
    );
    show("To fix:", errors);
    show("Could be better:", warnings);
    if (errors.length) process.exitCode = 1;
  }
}
