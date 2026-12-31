// The real CCAO-F page inside the locked-down frame.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { firefox, webkit, chromium } from "playwright";
import { buildPage, checkCourse } from "../../tools/course.ts";
import { NASTY, smallCourse } from "../support/course.ts";
import { site, starts, until } from "./site.ts";

const s = await site({ courses: ["ccao-f"] }); after(s.close);
const state = async () => (await s.rows("course_state"))[0]?.state, frameOf = (p: any) => p.frameLocator("iframe.frame");
const PAST = { P: { q: { "s1-1": [2, 1, 1, 1764583200000], "s1-2": [0, 2, 0, 1764583200000] }, read: {}, drill: {}, mocks: [] } };

test("it loads with the app's typeface and saved results in every engine", { concurrency: true }, async t => {
  await s.d.as(s.me, q => q("insert into public.course_state (course_id, state) values ($1, $2)", [s.uuids["ccao-f"], JSON.stringify(PAST)]));
  await Promise.all(Object.entries({ chromium, firefox, webkit }).map(([name, engine]) => t.test(name, async x => {
    if (!await starts(engine)) return x.skip(`${name} doesn't start on this computer`);
    const p = await s.device({ engine }), errors: string[] = []; p.on("pageerror", e => errors.push(e.message));
    await p.goto("/c/ccao-f/practice"); await frameOf(p).locator("button").first().waitFor(); await p.locator(".wait").waitFor({ state: "detached" });
    const f = p.frames().find(f => f !== p.mainFrame())!;
    assert.equal(await f.evaluate(async () => { await document.fonts.ready; await document.fonts.load("16px Inter"); return [...document.fonts].some(x => x.family.replace(/["']/g, "") === "Inter" && x.status === "loaded"); }), true);
    assert.deepEqual(errors, []);
  })));
});

test("results saved by the page as it was before the template still load, every one of them", async () => {
  const old = JSON.parse(readFileSync(new URL("../fixtures/ccao-f-saved.json", import.meta.url), "utf8")); old.X.mk.end = Date.now() + 36e5; // else its time is up
  // The app keeps finished lessons in a table of their own and hands them to the page
  await s.d.as(s.me, async q => { await q("update public.course_state set state = $1", [JSON.stringify(old)]); for (const l of Object.keys(old.P.read)) await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, $2) on conflict do nothing", [s.uuids["ccao-f"], l]); });
  const p = await s.device(); await p.goto("/c/ccao-f/practice"); const f = frameOf(p); await f.locator("#map button").first().waitFor(); await p.locator(".wait").waitFor({ state: "detached" });
  await f.getByRole("link", { name: "Questions" }).click(); await f.getByText("Question 2 of 10").waitFor(); await f.getByRole("link", { name: "Drills" }).click(); await f.getByText("2 of 8").waitFor();
  await f.getByRole("link", { name: "Mock exam" }).click(); await f.getByText("2 of 20 answered").waitFor(); await f.getByRole("link", { name: "Today" }).click(); await f.getByRole("button", { name: "Take a mock exam" }).waitFor(); // what it offers when all 21 are finished
  await f.locator("#date").fill("2027-03-01"); await until(async () => (await state()).P.date === "2027-03-01", "it is saved again");
  const now = await state(); for (const k of ["q", "drill", "mocks"]) assert.deepEqual(now.P[k], old.P[k], k); assert.deepEqual(now.X, old.X); assert.equal((await s.rows("lesson_progress")).length, 21); await s.d.pg.query("delete from public.lesson_progress");
});

test("a new course's page works in the app, and its mock questions never reach Practice", async () => {
  const dir = smallCourse(); writeFileSync(join(dir, "index.html"), buildPage(dir)); assert.deepEqual(checkCourse(dir).errors, []);
  const p = await s.device(), errors: string[] = []; p.on("pageerror", e => errors.push(e.message)); await p.goto("/add"); await p.getByLabel("Choose folder").setInputFiles(dir); await p.getByRole("button", { name: "Import 1 course" }).click(); await p.getByRole("link", { name: "Open course" }).click();
  await p.goto("/c/tiny/practice"); const f = frameOf(p); await f.locator("#map button").first().waitFor(); await p.locator(".wait").waitFor({ state: "detached" }); await f.getByText("Two domains, sized by exam weight").waitFor(); await f.getByText("40–45%").waitFor();
  const id = (await s.rows("courses")).find(c => c.slug === "tiny").id, st = async () => (await s.rows("course_state")).find(c => c.course_id === id)?.state, qh = f.locator("section:not([hidden]) #qh"), answer = (n: number) => f.locator(`section:not([hidden]) [data-a="ans"][data-v="${n}"]`).click();
  await f.getByRole("link", { name: "Questions" }).click(); await f.getByRole("button", { name: /^Ropes/ }).click(); const missed = await qh.innerText(); await answer(1); await f.getByRole("button", { name: "End set" }).click();
  const mock = async (n: number) => {
    await f.getByRole("link", { name: "Mock exam" }).click(); await f.getByText("Its questions aren't in Practice.").waitFor(); await f.locator('[data-a="mk"]').click();
    for (let i = 0; i < 4; i++) { assert.match(await qh.innerText(), /^Mock question/); await answer(1); if (i < 3) await f.getByRole("button", { name: "Next" }).click(); }
    await f.getByRole("button", { name: "Submit" }).click(); await f.getByText("0 of 4 right").waitFor(); await until(async () => (await st())?.P.mocks.length === n, "the mock is saved"); assert.equal(Object.keys((await st()).P.q).length, 1);
  };
  // "Missed questions" on the Questions page means answers given in Practice, also while the mock's results are open
  await mock(1); await f.getByRole("link", { name: "Questions" }).click(); await f.getByRole("button", { name: "Missed questions (1)" }).click(); await f.getByText("Question 1 of 1").waitFor(); assert.equal(await qh.innerText(), missed); await f.getByRole("button", { name: "End set" }).click();
  await mock(2); await f.getByRole("button", { name: "Practise the skills you missed" }).click();
  const seen: string[] = []; for (let i = 0; i < 6; i++) { seen.push(await f.locator("section:not([hidden]) #qh").innerText()); await f.locator('section:not([hidden]) [data-a="ans"][data-v="0"]').click(); await f.locator("section:not([hidden]) #nx").click(); }
  await f.getByText("6 of 6 right").waitFor(); assert.ok(seen.every(t => !t.startsWith("Mock"))); assert.ok(seen.includes(NASTY)); assert.deepEqual(errors, []);
  await until(async () => Object.keys((await st()).P.q).length === 6, "the answers are saved"); await s.d.pg.query("delete from public.courses where slug = 'tiny'");
});

test("a reset clears the course, and Undo brings every result back", async () => {
  const id = s.uuids["ccao-f"]; await s.d.as(s.me, async q => { await q("update public.course_state set state = $1", [JSON.stringify(PAST)]); await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, 's1') on conflict do nothing", [id]); });
  const p = await s.device(); p.on("dialog", d => d.accept()); await p.goto("/c/ccao-f/practice"); await frameOf(p).locator("button").first().waitFor(); await p.locator(".wait").waitFor({ state: "detached" });
  const f = p.frames().find(f => f !== p.mainFrame())!;
  // The page's own button, which asks once more and then sends an empty save before the reset itself
  await f.evaluate(() => { const b = () => document.getElementById("resetb")!.click(); b(); b(); });
  await p.getByText("CCAO-F was reset").waitFor();
  await until(async () => (await s.rows("lesson_progress")).length === 0 && !Object.keys((await state()).P.q).length, "the reset is saved");
  await p.getByRole("button", { name: "Undo" }).click(); await p.locator(".wait").waitFor({ state: "detached" });
  await until(async () => (await s.rows("lesson_progress")).length === 1 && (await state()).P.q["s1-1"]?.[0] === 2, "everything is back");
  await p.waitForTimeout(800); assert.equal((await state()).P.q["s1-2"][1], 2); // and the page doesn't clear it again
});
