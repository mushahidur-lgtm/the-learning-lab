// The real CCAO-F page inside the locked-down frame.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { firefox, webkit, chromium } from "playwright";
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
