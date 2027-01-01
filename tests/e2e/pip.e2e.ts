// Pip: reactions to what you finish, one celebration for a course, and the setting that quiets or hides Pip.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import type { Page } from "playwright";
import { PIP } from "../../src/pip.ts";
import { site, until } from "./site.ts";

const s = await site({ courses: ["ai-901", "ccao-f"] });
after(s.close);
const course = (await s.rows("courses")).find(c => c.slug === "ai-901"),
  lessons = course.manifest.modules.flatMap((m: any) => m.lessons.map((l: any) => l.id)) as string[];
const done = (ids: string[]) =>
  s.d.as(s.me, async q => {
    await q("delete from public.lesson_progress");
    for (const l of ids)
      await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, $2)", [course.id, l]);
  });
const open = async (p: Page, id: string) => {
    await p.goto(`/c/ai-901/l/${id}`);
    await p.locator(".prose p").first().waitFor();
  },
  finish = (p: Page) => p.getByRole("button", { name: /^Mark done/ }).click();
/** The other tests run with reduced motion, so these have to ask for it */
const MOVES = { reducedMotion: "no-preference" } as const;
/** The movements set on Pip and the sparks, by name. Reading the style doesn't depend on catching one in time. */
const moves = (p: Page) =>
  p.evaluate(() =>
    [
      ...new Set(
        [...document.querySelectorAll(".pip, .sparks i")]
          .map(e => getComputedStyle(e).animationName)
          .filter(n => n !== "none"),
      ),
    ].sort(),
  );
/** Sparks in view, when nothing moves */
const sparks = (p: Page) =>
  p.locator(".sparks i").evaluateAll(all => all.filter(e => getComputedStyle(e).opacity === "1").length);

test("a finished lesson gets a small reaction that doesn't get in the way, and a module a bigger one", async () => {
  await done([]);
  const p = await s.device(MOVES);
  await open(p, lessons[0]);
  await finish(p);
  const peek = p.locator(".peek");
  await peek.getByText("Lesson 1 done.").waitFor();
  assert.equal(await peek.locator(".sparks").count(), 0);
  await finish(p);
  await peek.getByText("Lesson 2 done.").waitFor(); // at once, while Pip was still there
  await finish(p);
  await peek.getByText(PIP.module).waitFor();
  assert.ok((await peek.locator(".sparks .spark").count()) > 5);
  assert.deepEqual(await moves(p), ["cheer", "fly"]);
  await p.locator(".finished").waitFor();
  await peek.waitFor({ state: "detached", timeout: 5000 });
  await p.reload();
  await p.locator(".prose p").first().waitFor();
  assert.equal(await peek.count(), 0, "a reload isn't an achievement");
});

test("a finished course is celebrated once, and a key press ends it", async () => {
  await done(lessons.filter(l => l !== lessons[3]));
  const p = await s.device(MOVES),
    party = p.getByRole("dialog", { name: "You finished AI-901" });
  await open(p, lessons[3]);
  await finish(p);
  await party.waitFor();
  await party.getByText(PIP.course(7)).waitFor();
  assert.equal(await p.locator(".peek").count(), 0);
  await p.emulateMedia({ reducedMotion: "reduce" }); // the sparks at rest, at their widest
  await p.setViewportSize({ width: 360, height: 740 });
  const [over, edge] = await party.evaluate(e => [
    e.scrollWidth - e.clientWidth,
    e.querySelector("p")!.getBoundingClientRect().left - e.getBoundingClientRect().left,
  ]);
  assert.equal(over, 0, "nothing to scroll sideways on a small phone");
  assert.ok(edge >= 16, `words keep clear of the edge: ${edge}px`);
  await p.keyboard.press("Escape");
  await party.waitFor({ state: "detached" });
  await open(p, lessons[3]);
  await p.getByRole("button", { name: "Mark as not done" }).click();
  await finish(p);
  await until(async () => (await s.rows("lesson_progress")).length === 7, "it is done again");
  await p.waitForTimeout(500);
  assert.equal(await party.count(), 0, "only the first time");
});

test("Pip can be lively, quiet or hidden, and the choice stays in this browser", async () => {
  await done([]);
  const p = await s.device(MOVES),
    pick = async (n: string) => {
      await p.goto("/settings");
      await p.getByRole("radio", { name: n }).check({ force: true });
    },
    pips = p.locator(".pip, .face, .scene");
  await p.goto("/");
  await p.locator(".hero .pip").waitFor();
  assert.deepEqual(await moves(p), ["hop"], "one welcome");
  await p.getByRole("link", { name: "Settings" }).click();
  await p.getByRole("heading", { name: "Appearance" }).waitFor();
  await p.getByRole("link", { name: "Dashboard" }).click();
  await p.locator(".hero .pip").waitFor();
  assert.deepEqual(await moves(p), [], "only one");
  await pick("Quiet");
  await p.goto("/");
  await p.locator(".hero .pip").waitFor();
  assert.deepEqual(await moves(p), []);
  await open(p, lessons[0]);
  await finish(p);
  await p.locator(".peek .pip").waitFor();
  assert.deepEqual(await moves(p), []);
  await done(lessons.slice(0, 2));
  await open(p, lessons[2]);
  await finish(p);
  await p.locator(".peek.big").waitFor();
  assert.deepEqual(await moves(p), []);
  assert.ok((await sparks(p)) > 5, "quiet sparks");
  await pick("Hidden");
  await until(async () => (await pips.count()) === 0, "Pip leaves at once");
  for (const path of ["/", "/revision", "/paths", "/nowhere", "/library"]) {
    await p.goto(path);
    await p.locator("main h1").waitFor();
    assert.equal(await pips.count(), 0, path);
  }
  await open(p, lessons[3]);
  await finish(p);
  await p.getByRole("button", { name: /^Mark done/ }).waitFor();
  assert.equal(await p.locator(".peek").count(), 0);
  await p.goto("/c/ccao-f/practice");
  await p.frameLocator("iframe.frame").locator("#map button").first().waitFor();
  const f = p.frames().find(f => f !== p.mainFrame())!;
  assert.equal(await f.evaluate(() => document.documentElement.dataset.pip), "hidden");
  await pick("Lively");
  await p.locator(".face").first().waitFor();
});

test("with reduced motion nothing moves and nothing is missing", async () => {
  await done([]);
  const p = await s.device({ reducedMotion: "reduce" });
  await p.goto("/");
  await p.locator(".hero .pip").waitFor();
  assert.deepEqual(await moves(p), []);
  await open(p, lessons[0]);
  await finish(p);
  await p.locator(".peek").getByText("Lesson 1 done.").waitFor();
  assert.deepEqual(await moves(p), []);
  assert.equal(await p.locator(".peek .pip").evaluate(e => getComputedStyle(e).opacity), "1");
  await done(lessons.slice(0, 2));
  await open(p, lessons[2]);
  await finish(p);
  await p.locator(".peek.big").waitFor();
  assert.deepEqual(await moves(p), []);
  assert.ok((await sparks(p)) > 5, "the sparks are there, and still");
});
