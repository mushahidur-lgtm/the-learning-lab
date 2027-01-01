// The app itself: every page at three sizes, the keyboard, going offline and two devices.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { after, describe, test } from "node:test";
import type { Page } from "playwright";
import { site, until } from "./site.ts";

const s = await site(),
  axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8"),
  A = s.uuids["ccao-f"],
  day = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
after(s.close);
await s.d.as(s.me, async q => {
  await q(
    "insert into public.lesson_progress (course_id, lesson_id, done_at) values ($1, 's1', $2), ($1, 's2', $2), ($1, 's3', $3)",
    [A, day(9), day(0)],
  );
  await q(
    'insert into public.course_state (course_id, at_lesson, last_studied, state) values ($1, \'s3\', $2, \'{"P":{"q":{"s1-1":[1,4,0,1]}}}\')',
    [A, day(0)],
  );
  await q("insert into public.notes (course_id, lesson_id, body) values ($1, 's1', 'A note')", [A]);
  await q("insert into public.bookmarks (course_id, lesson_id) values ($1, 's2')", [A]);
  await q(
    "insert into public.objectives (day, title) values (current_date - 1, 'Read lesson four'), (current_date, $1)",
    ["A long objective that has to wrap ".repeat(5).trim()],
  );
  await q(
    "insert into public.study_sessions (course_id, started_at, ended_at) values ($1, now() - interval '80 minutes', now() - interval '40 minutes')",
    [A],
  );
  await q("insert into public.paths (title) values ('Path')");
});
const PAGES = [
  "/",
  "/library",
  "/revision",
  "/tutor",
  "/paths",
  "/settings",
  "/organise",
  "/add",
  "/help",
  "/plan?course=ccao-f",
  "/c/ccao-f",
  "/c/ccao-f/guide",
  "/c/ccao-f/l/s1",
  "/c/ccao-f/edit",
  "/c/ccao-f/practice",
];
/** Presses a key until something matching has the focus. */
const tabTo = async (p: Page, name: RegExp, key = "Tab") => {
  for (let i = 0; i < 80; i++) {
    await p.keyboard.press(key);
    if (
      name.test(
        await p.evaluate(() =>
          document.activeElement === document.body
            ? ""
            : ((document.activeElement as HTMLElement | null)?.getAttribute("aria-label") ??
              (document.activeElement as any)?.labels?.[0]?.textContent ??
              document.activeElement?.textContent ??
              ""),
        ),
      )
    )
      return;
  }
  throw new Error(`Tab never reached ${name}`);
};

describe("layout", { concurrency: 3 }, () => {
  for (const [name, size] of Object.entries({
    desktop: { width: 1440, height: 900 },
    tablet: { width: 768, height: 1024 },
    mobile: { width: 390, height: 844 },
  }))
    for (const colorScheme of ["light", "dark"] as const)
      test(`${name}, ${colorScheme}: every page fits, has no accessibility faults and no errors`, async () => {
        const p = await s.device({ viewport: size, colorScheme, hasTouch: name !== "desktop" });
        await p.addInitScript(t => {
          try {
            localStorage.setItem("learning-lab-theme", t);
          } catch {
            /* the course frame has no storage */
          }
        }, colorScheme);
        const errors: string[] = [],
          bad: string[] = [];
        p.on("pageerror", e => errors.push(e.message));
        p.on("console", m => m.type() === "error" && errors.push(m.text()));
        for (const path of PAGES) {
          await p.goto(path);
          await p.locator("main h1, iframe.frame").first().waitFor();
          await p.locator(".wait, .loading").waitFor({ state: "detached" });
          await p.waitForTimeout(150);
          if (
            colorScheme === "dark" &&
            !(await p.evaluate(() => getComputedStyle(document.body).backgroundColor.startsWith("rgb(29, 32, 68")))
          )
            bad.push(`${path}: not dark`);
          const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (wide > 0) bad.push(`${path}: ${wide}px too wide`);
          await p.evaluate(axe); // evaluate isn't bound by the page's policy, a script tag would be
          const found = await p.evaluate(() =>
            (globalThis as any).axe
              .run(
                { exclude: [["iframe"]] },
                { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"], iframes: false },
              )
              .then((r: any) =>
                r.violations.flatMap((v: any) => v.nodes.map((n: any) => `${v.id}: ${n.html.slice(0, 120)}`)),
              ),
          );
          bad.push(...found.map((f: string) => `${path}: ${f}`));
        }
        assert.deepEqual(bad, []);
        assert.deepEqual(errors, []);
      });
});

test("signed out: the sign-in page fits every size and has no accessibility faults", async () => {
  for (const [width, height] of [
    [1920, 1000],
    [1440, 900],
    [1024, 768],
    [390, 844],
    [360, 740],
  ])
    for (const colorScheme of ["light", "dark"] as const) {
      const p = await s.device({ signedIn: false, viewport: { width, height } });
      await p.addInitScript(t => localStorage.setItem("learning-lab-theme", t), colorScheme);
      await p.goto("/");
      await p.getByRole("heading", { name: "Sign in" }).waitFor();
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px fits`);
      await p.evaluate(axe);
      assert.deepEqual(
        await p.evaluate(() =>
          (globalThis as any).axe
            .run({ runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })
            .then((r: any) => r.violations.map((v: any) => v.id)),
        ),
        [],
      );
      assert.ok(
        (await p.getByRole("button", { name: "Sign in" }).boundingBox())!.y < height,
        `${width}px shows the button without scrolling`,
      );
      await p.close();
    }
});

test("the shelf: every course once, its full name in view, upright when there is room and lying flat on a phone", async () => {
  // The longest names there are, all studied, so each book also says when
  const long = await site({ courses: ["ai-300", "ai-103", "ab-100", "ccar-p"] });
  await long.d.as(long.me, async q => {
    for (const id of Object.values(long.uuids)) {
      const [c] = await q("select manifest from public.courses where id = $1", [id]);
      await q("insert into public.lesson_progress (course_id, lesson_id, done_at) values ($1, $2, $3)", [
        id,
        c.manifest.modules[0].lessons[0].id,
        day(6),
      ]);
      await q("insert into public.course_state (course_id, last_studied) values ($1, $2)", [id, day(6)]);
    }
  });
  for (const [width, upright] of [
    [1440, true],
    [1024, true],
    [768, true],
    [390, false],
    [360, false],
  ] as const) {
    const p = await long.device({ viewport: { width, height: 900 } });
    await p.goto("/library?sort=recent"); // with the category and the last day on each book
    const books = p.locator("a.book");
    await books.first().waitFor();
    assert.equal(await books.count(), (await long.rows("courses")).length);
    const seen = await books.evaluateAll(all =>
      all.map(e => {
        const b = e.getBoundingClientRect(),
          n = e.querySelector(".name")!;
        // A word broken over two lines has two boxes
        const words = document.createRange(),
          text = n.firstChild!;
        const broken = [...n.textContent!.matchAll(/\S+/g)].some(x => {
          words.setStart(text, x.index);
          words.setEnd(text, x.index + x[0].length);
          return words.getClientRects().length > 1;
        });
        return {
          tall: b.height > b.width,
          inside: b.left >= 0 && b.right <= innerWidth,
          whole: !broken && n.scrollHeight <= n.clientHeight + 1 && e.scrollHeight <= e.clientHeight + 1,
          name: n.textContent,
        };
      }),
    );
    for (const x of seen) assert.deepEqual([x.tall, x.inside, x.whole], [upright, true, true], `${width}px: ${x.name}`);
    await p.close();
  }
  await long.close();
});

test("the course map shows what is done, what is next and what is due, and opens a lesson", async () => {
  const p = await s.device();
  await p.goto("/c/ccao-f");
  const map = p.getByRole("region", { name: "Course map" }),
    stops = map.getByRole("link");
  await stops.first().waitFor();
  assert.equal(await stops.count(), 21);
  const said = await stops.locator(".sr").allTextContents(),
    name = (t: string) => t.replace(/\s+/g, " ").trim();
  assert.equal(name(said[0]), "Lesson 1: Prompt construction, done, due for revision");
  assert.equal(name(said[2]), "Lesson 3: Prompt diagnosis and iteration, done");
  assert.equal(name(said[3]), "Lesson 4: Output evaluation and fitness for purpose, up next");
  assert.equal(said.filter(t => t.includes("done")).length, 3);
  assert.equal(said.filter(t => t.includes("up next")).length, 1);
  await stops.nth(8).focus();
  await map.getByText("9. Model and effort selection", { exact: true }).waitFor();
  await p.keyboard.press("Enter");
  await p.waitForURL("**/c/ccao-f/l/s9");
  const phone = await s.device({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await phone.goto("/c/ccao-f");
  const parts = phone.getByRole("region", { name: "Course map" }).locator("ol > li > ol");
  await parts.first().waitFor();
  const tops = await parts.evaluateAll(all => all.map(e => e.getBoundingClientRect().top));
  assert.equal(tops.length, 6);
  assert.ok(
    tops.every((t, i) => !i || t > tops[i - 1]),
    "on a phone the path runs down",
  );
  const ai = await s.device();
  await ai.goto("/c/ccao-f/edit");
  const { "course.json": raw, ...files } = s.folder("udemy-picks");
  await s.addCourse(JSON.parse(Buffer.from(raw).toString()), files);
  await ai.goto("/c/udemy-picks");
  await ai.getByRole("region", { name: "Course map" }).getByRole("link").first().waitFor(); // a course without exam weights or a practice page has one too
  assert.equal(await ai.getByRole("link", { name: "Practice", exact: true }).count(), 0);
  await s.d.pg.query("delete from public.courses where slug = 'udemy-picks'");
});

test("by keyboard alone: add an objective, tick it, revise a lesson, mark a lesson done", async () => {
  const p = await s.device();
  await p.goto("/");
  await p.getByRole("heading", { name: "Today" }).waitFor();
  await tabTo(p, /^What do you want/);
  await p.keyboard.type("Do it by keyboard");
  await p.keyboard.press("Enter");
  await p.getByText("Do it by keyboard").waitFor();
  await p.keyboard.press("Tab");
  await tabTo(p, /^Do it by keyboard/, "Shift+Tab");
  assert.notEqual(await p.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle), "none");
  await p.keyboard.press("Space");
  await until(
    async () => (await s.rows("objectives")).some(o => o.title === "Do it by keyboard" && o.done_at),
    "the objective is ticked",
  );
  await p.waitForTimeout(400);
  const focus = () =>
    p.evaluate(() => {
      const e = document.activeElement as any;
      return e.labels?.[0]?.textContent ?? e.textContent;
    });
  assert.equal(await focus(), "Do it by keyboard"); // saving didn't take the focus away
  await tabTo(p, /lessons? to revise/, "Shift+Tab");
  await p.keyboard.press("Enter");
  await p.waitForURL("**/revision");
  await p.getByRole("heading", { name: "Due back" }).waitFor();
  assert.match(await p.locator(".stamp").first().innerText(), /\d/); // the day it was due, like a stamp in a library book
  await tabTo(p, /^Knew it/);
  await p.keyboard.press("Enter");
  await until(async () => (await s.rows("reviews")).length === 1, "the rating is saved");
  assert.match(await focus(), /^Knew it/); // on to the next lesson
  await p.goto("/");
  await p.getByText("Do it by keyboard").waitFor();
  await tabTo(p, /^Remove Do it/);
  await p.keyboard.press("Enter");
  await p.getByText("Do it by keyboard").waitFor({ state: "detached" });
  assert.match(await focus(), /^What do you want/);
  await p.goto("/c/ccao-f/l/s4");
  await p.getByRole("heading", { level: 1 }).waitFor();
  await tabTo(p, /^Mark done/);
  await p.keyboard.press("Enter");
  await p.waitForURL("**/s5");
  await until(async () => (await s.rows("lesson_progress")).some(l => l.lesson_id === "s4"), "the lesson is done");
});

test("offline: study goes on, survives a closed page, and is sent once back online", async () => {
  const done = async () => (await s.rows("lesson_progress")).filter(l => l.course_id === s.uuids["ai-901"]).length;
  const p = await s.device();
  await p.goto("/c/ai-901");
  await p.locator(".lessons a").first().click();
  const mark = p.getByRole("button", { name: /^Mark done/ });
  await mark.waitFor();
  await p.waitForTimeout(700);
  const first = p.url();
  await p.context().setOffline(true);
  await mark.click();
  await p.getByText("aren't saved online yet").waitFor();
  assert.equal(await done(), 0);
  await p.context().setOffline(false);
  await until(async () => (await done()) === 1, "sent after reconnecting");
  await p.getByText("aren't saved online yet").waitFor({ state: "detached" });
  assert.notEqual(p.url(), first);
  // The queue is in the browser, so closing the page while offline loses nothing
  await p.context().setOffline(true);
  await mark.click();
  await p.waitForTimeout(300);
  assert.equal(await done(), 1);
  const c = p.context();
  await p.close();
  await c.setOffline(false);
  const again = await c.newPage();
  await again.goto(s.home);
  await until(async () => (await done()) === 2, "sent by the next visit");
});

test("two devices: finished lessons from both are kept, and each sees the other's", async () => {
  const [laptop, phone] = [await s.device(), await s.device({ viewport: { width: 390, height: 844 } })];
  for (const p of [laptop, phone]) {
    await p.goto("/c/ccao-f/l/s6");
    await p.getByRole("heading", { level: 1 }).waitFor();
  }
  await phone.goto("/c/ccao-f/l/s7");
  await phone.getByRole("heading", { level: 1 }).waitFor();
  await Promise.all([
    laptop.getByRole("button", { name: /^Mark done/ }).click(),
    phone.getByRole("button", { name: /^Mark done/ }).click(),
  ]);
  await until(
    async () => (await s.rows("lesson_progress")).filter(l => ["s6", "s7"].includes(l.lesson_id)).length === 2,
    "both lessons are saved",
  );
  for (const p of [laptop, phone]) {
    await p.goto("/c/ccao-f");
    await until(
      async () =>
        (await p.locator('.lessons a[href$="/l/s6"] >> text=Done').count()) === 1 &&
        (await p.locator('.lessons a[href$="/l/s7"] >> text=Done').count()) === 1,
      "each device shows both",
    );
  }
});
