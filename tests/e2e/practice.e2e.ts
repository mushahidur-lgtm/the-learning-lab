// The real CCAO-F page inside the locked-down frame.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { firefox, webkit, chromium } from "playwright";
import { buildPage, checkCourse } from "../../tools/course.ts";
import { NASTY, smallCourse } from "../support/course.ts";
import { site, starts, until } from "./site.ts";

const s = await site({ courses: ["ccao-f"] });
after(s.close);
const state = async () => (await s.rows("course_state"))[0]?.state,
  frameOf = (p: any) => p.frameLocator("iframe.frame");
const PAST = {
  P: { q: { "s1-1": [2, 1, 1, 1764583200000], "s1-2": [0, 2, 0, 1764583200000] }, read: {}, drill: {}, mocks: [] },
};

test("it loads with the app's typeface and saved results in every engine", { concurrency: true }, async t => {
  await s.d.as(s.me, q =>
    q("insert into public.course_state (course_id, state) values ($1, $2)", [s.uuids["ccao-f"], JSON.stringify(PAST)]),
  );
  await Promise.all(
    Object.entries({ chromium, firefox, webkit }).map(([name, engine]) =>
      t.test(name, async x => {
        if (!(await starts(engine))) return x.skip(`${name} doesn't start on this computer`);
        const p = await s.device({ engine }),
          errors: string[] = [];
        p.on("pageerror", e => errors.push(e.message));
        await p.goto("/c/ccao-f/practice");
        await frameOf(p).locator("button").first().waitFor();
        await p.locator(".wait").waitFor({ state: "detached" });
        const f = p.frames().find(f => f !== p.mainFrame())!;
        assert.equal(
          await f.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              ["16px Atkinson Hyperlegible Next", "700 16px Corben", "16px Inter"].map(f =>
                document.fonts.load(f.replace(/px (.*)/, 'px "$1"')),
              ),
            );
            return ["Atkinson Hyperlegible Next", "Corben", "Inter"].every(n =>
              [...document.fonts].some(x => x.family.replace(/["']/g, "") === n && x.status === "loaded"),
            );
          }),
          true,
        );
        assert.deepEqual(errors, []);
      }),
    ),
  );
});

test("results saved by the page as it was before the template still load, every one of them", async () => {
  const old = JSON.parse(readFileSync(new URL("../fixtures/ccao-f-saved.json", import.meta.url), "utf8"));
  old.X.mk.end = Date.now() + 36e5; // else its time is up
  // The app keeps finished lessons in a table of their own and hands them to the page
  await s.d.as(s.me, async q => {
    await q("update public.course_state set state = $1", [JSON.stringify(old)]);
    for (const l of Object.keys(old.P.read))
      await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, $2) on conflict do nothing", [
        s.uuids["ccao-f"],
        l,
      ]);
  });
  const p = await s.device();
  await p.goto("/c/ccao-f/practice");
  const f = frameOf(p);
  await f.locator("#map button").first().waitFor();
  await p.locator(".wait").waitFor({ state: "detached" });
  await f.getByRole("link", { name: "Questions" }).click();
  await f.getByText("Question 2 of 10").waitFor();
  await f.getByRole("link", { name: "Drills" }).click();
  await f.getByText("2 of 8").waitFor();
  await f.getByRole("link", { name: "Mock exam" }).click();
  await f.getByText("2 of 20 answered").waitFor();
  await f.getByRole("link", { name: "Today" }).click();
  await f.getByRole("button", { name: "Take a mock exam" }).waitFor(); // what it offers when all 21 are finished
  await f.locator("#date").fill("2027-03-01");
  await until(async () => (await state()).P.date === "2027-03-01", "it is saved again");
  const now = await state();
  for (const k of ["q", "drill", "mocks"]) assert.deepEqual(now.P[k], old.P[k], k);
  assert.deepEqual(now.X, old.X);
  assert.equal((await s.rows("lesson_progress")).length, 21);
  await s.d.pg.query("delete from public.lesson_progress");
});

test("a new course's page works in the app, and its mock questions never reach Practice", async () => {
  const dir = smallCourse();
  writeFileSync(join(dir, "index.html"), buildPage(dir));
  assert.deepEqual(checkCourse(dir).errors, []);
  const p = await s.device(),
    errors: string[] = [];
  p.on("pageerror", e => errors.push(e.message));
  await p.goto("/add");
  await p.getByLabel("Choose folder").setInputFiles(dir);
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByRole("link", { name: "Open course" }).click();
  await p.goto("/c/tiny/practice");
  const f = frameOf(p);
  await f.locator("#map button").first().waitFor();
  await p.locator(".wait").waitFor({ state: "detached" });
  await f.getByText("Two domains, sized by exam weight").waitFor();
  await f.getByText("40–45%").waitFor();
  const id = (await s.rows("courses")).find(c => c.slug === "tiny").id,
    st = async () => (await s.rows("course_state")).find(c => c.course_id === id)?.state,
    qh = f.locator("section:not([hidden]) #qh"),
    answer = (n: number) => f.locator(`section:not([hidden]) [data-a="ans"][data-v="${n}"]`).click();
  await f.getByRole("link", { name: "Questions" }).click();
  await f.getByRole("button", { name: /^Ropes/ }).click();
  const missed = await qh.innerText();
  await answer(1);
  await f.getByRole("button", { name: "End set" }).click();
  const mock = async (n: number) => {
    await f.getByRole("link", { name: "Mock exam" }).click();
    await f.getByText("Its questions aren't in Practice.").waitFor();
    await f.locator('[data-a="mk"]').click();
    for (let i = 0; i < 4; i++) {
      assert.match(await qh.innerText(), /^Mock question/);
      await answer(1);
      if (i < 3) await f.getByRole("button", { name: "Next" }).click();
    }
    await f.getByRole("button", { name: "Submit" }).click();
    await f.getByText("0 of 4 right").waitFor();
    await until(async () => (await st())?.P.mocks.length === n, "the mock is saved");
    assert.equal(Object.keys((await st()).P.q).length, 1);
  };
  // "Missed questions" on the Questions page means answers given in Practice, also while the mock's results are open
  await mock(1);
  await f.getByRole("link", { name: "Questions" }).click();
  await f.getByRole("button", { name: "Missed questions (1)" }).click();
  await f.getByText("Question 1 of 1").waitFor();
  assert.equal(await qh.innerText(), missed);
  await f.getByRole("button", { name: "End set" }).click();
  await mock(2);
  await f.getByRole("button", { name: "Practise the skills you missed" }).click();
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) {
    seen.push(await f.locator("section:not([hidden]) #qh").innerText());
    await f.locator('section:not([hidden]) [data-a="ans"][data-v="0"]').click();
    await f.locator("section:not([hidden]) #nx").click();
  }
  await f.getByText("6 of 6 right").waitFor();
  assert.ok(seen.every(t => !t.startsWith("Mock")));
  assert.ok(seen.includes(NASTY));
  assert.deepEqual(errors, []);
  await until(async () => Object.keys((await st()).P.q).length === 6, "the answers are saved");
  await s.d.pg.query("delete from public.courses where slug = 'tiny'");
});

test("the daily five: missed first, then unseen from other domains, the same all day and never from the mock", async () => {
  const t = 1764583200000,
    old = {
      q: { "s1-1": [0, 1, 0, t], "s9-1": [1, 2, 0, t], "s2-1": [1, 0, 1, t], "s5-1": [1, 0, 1, t] },
      read: {},
      drill: {},
      mocks: [],
    };
  await s.d.as(s.me, async q => {
    await q("delete from public.course_state");
    await q("insert into public.course_state (course_id, state) values ($1, $2)", [
      s.uuids["ccao-f"],
      JSON.stringify({ P: old }),
    ]);
  });
  const course = JSON.parse(readFileSync("courses/certifications/claude-cert/ccao-f/course.json", "utf8")),
    bank = JSON.parse(readFileSync("courses/certifications/claude-cert/ccao-f/practice.json", "utf8")).questions,
    part = (id: string) => course.modules.findIndex((m: any) => m.lessons.some((l: any) => l.id === id.split("-")[0]));
  const p = await s.device(),
    open = async (day: string) => {
      await p.clock.setFixedTime(new Date(day + "T12:00:00"));
      await p.goto("/c/ccao-f/practice");
      await frameOf(p).locator("#map button").first().waitFor();
      await p.locator(".wait").waitFor({ state: "detached" });
    },
    f = frameOf(p),
    five = async () => (await state()).X?.five;
  const answer = async (o: number) => {
    await f.locator(`#v-practice [data-a="ans"][data-v="${o}"]`).click();
    await f.locator("#v-practice #nx").click();
  };
  await open("2027-01-05");
  await f.getByRole("button", { name: "Daily five" }).click();
  await f.getByText("Question 1 of 5").waitFor();
  await until(async () => (await five())?.day === "2027-01-05", "the set is saved");
  const { ids } = await five();
  assert.deepEqual(ids.slice(0, 2).sort(), ["s1-1", "s9-1"]);
  assert.equal(new Set(ids.map(part)).size, 5, "five domains");
  assert.ok(ids.every((i: string) => bank.some((q: any) => q.id === i) && !["s2-1", "s5-1"].includes(i)));
  await answer(0);
  await answer(1);
  await f.getByRole("button", { name: "End set" }).click();
  await until(async () => !(await state()).X.pr, "the set is closed");
  await open("2027-01-05");
  await f.getByRole("button", { name: "Continue today's five" }).click();
  await f.getByText("Question 3 of 5").waitFor();
  for (let i = 0; i < 3; i++) await answer(0);
  await f.getByText("4 of 5 right").waitFor();
  await f.getByText("The next five come tomorrow.").waitFor();
  await f.getByText("More right than not, and now you know what to revisit.").waitFor(); // Pip, from src/pip.ts
  await until(async () => Object.keys((await five()).ans).length === 5, "all five are saved");
  assert.deepEqual((await five()).ids, ids);
  await f.getByRole("button", { name: "Choose another set" }).click();
  await f.getByText("Today's five: 4 of 5 right.").waitFor();
  // Another device chose its own five the same day, before the two met, and its set is open
  const mine = (await five()).ans,
    theirs = bank
      .map((q: any) => q.id)
      .filter((i: string) => !ids.includes(i))
      .slice(0, 5),
    X = {
      five: { day: "2027-01-05", ids: theirs, ans: {} },
      pr: {
        ids: theirs,
        label: "Daily five",
        ord: Object.fromEntries(theirs.map((i: string) => [i, [0, 1, 2, 3]])),
        ans: {},
        flag: {},
        i: 0,
        day: "2027-01-05",
      },
    };
  await p.evaluate(
    d =>
      document
        .querySelector<HTMLIFrameElement>("iframe.frame")!
        .contentWindow!.postMessage({ type: "course:load", merge: true, data: d }, "*"),
    { P: (await state()).P, X },
  );
  await f.getByText("Question 1 of 5").waitFor();
  await answer(0);
  await until(async () => !!(await state()).P.q[theirs[0]], "the answer is saved");
  assert.deepEqual([(await five()).ids, (await five()).ans], [ids, mine], "it isn't counted in this device's five");
  await f.getByRole("button", { name: "End set" }).click();
  await f.getByText("Today's five: 4 of 5 right.").waitFor();
  await until(async () => !(await state()).X.pr, "the other set is closed");
  await open("2027-01-06");
  await f.getByRole("button", { name: "Daily five" }).click();
  await until(async () => (await five()).day === "2027-01-06", "a new day has a new set");
  const next = (await five()).ids;
  assert.equal(next[0], ids[1], "the one missed yesterday comes first");
  assert.ok(next.slice(1).every((i: string) => !ids.includes(i)));
});

test("the daily five: when every answer is right, the questions answered longest ago come back first", async () => {
  const day = 864e5,
    now = new Date("2027-02-05T12:00:00").getTime(),
    bank = JSON.parse(readFileSync("courses/certifications/claude-cert/ccao-f/practice.json", "utf8")).questions.map(
      (q: any) => q.id as string,
    ),
    oldest = bank.slice(0, 5); // all from one domain, so spreading over domains can't choose them
  await s.d.as(s.me, async q => {
    await q("delete from public.course_state");
    await q("insert into public.course_state (course_id, state) values ($1, $2)", [
      s.uuids["ccao-f"],
      JSON.stringify({
        P: {
          q: Object.fromEntries(bank.map((i: string) => [i, [1, 0, 1, now - (oldest.includes(i) ? 30 : 2) * day]])),
          read: {},
          drill: {},
          mocks: [],
        },
      }),
    ]);
  });
  const p = await s.device();
  await p.clock.setFixedTime(new Date(now));
  await p.goto("/c/ccao-f/practice");
  await p.locator(".wait").waitFor({ state: "detached" });
  await frameOf(p).getByRole("button", { name: "Daily five" }).click();
  await until(async () => (await state()).X?.five, "the set is saved");
  assert.deepEqual((await state()).X.five.ids.sort(), oldest.sort());
});

test("an import that only changes the practice page says so", async () => {
  const dir = smallCourse();
  writeFileSync(join(dir, "index.html"), buildPage(dir));
  const p = await s.device(),
    choose = async () => {
      await p.goto("/add");
      await p.getByLabel("Choose folder").setInputFiles(dir);
    };
  await choose();
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByText("1 course imported.").waitFor();
  writeFileSync(join(dir, "index.html"), buildPage(dir) + "<!-- newer -->");
  await choose();
  await p.getByText("1 change", { exact: true }).waitFor();
  await p.getByText("What changes in TINY").click();
  await p
    .getByRole("listitem")
    .filter({ hasText: /^Practice page$/ })
    .waitFor();
  await s.d.pg.query("delete from public.courses where slug = 'tiny'");
});

test("in a narrow window the domains are still sized by exam weight", async () => {
  const p = await s.device({ viewport: { width: 700, height: 900 } });
  await p.goto("/c/ccao-f/practice");
  const bars = frameOf(p).locator("#map i");
  await bars.first().waitFor();
  const wide = await bars.evaluateAll((all: Element[]) => all.map(e => e.getBoundingClientRect().width)),
    weights = [15, 20, 15, 18, 15, 17];
  wide.forEach((x: number, i: number) => assert.ok(Math.abs(x / wide[1] - weights[i] / 20) < 0.02, `domain ${i + 1}`));
});

test("on a narrow phone no lesson text on the practice page is cut off or split inside a word", async () => {
  const p = await s.device({ viewport: { width: 360, height: 780 } });
  for (const c of ["claude-cert/ccdv-f", "microsoft-cert/ai-200"]) {
    await p.setContent(readFileSync(`courses/certifications/${c}/index.html`, "utf8"));
    const cut = await p.evaluate(() => {
      (window as any).learn();
      for (const v of document.querySelectorAll<HTMLElement>("[id^=v-]")) v.hidden = v.id !== "v-learn";
      document.querySelectorAll("details").forEach(d => (d.open = true));
      // Code blocks and tables scroll sideways by themselves.
      const wide = [...document.querySelectorAll(".les :not(pre, pre *, .scroll *)")]
        .filter(e => e.getBoundingClientRect().right > e.closest(".les")!.getBoundingClientRect().right)
        .map(e => e.textContent!.slice(0, 50));
      const text = document.createRange(),
        split: string[] = [];
      for (const cell of document.querySelectorAll(".les td, .les th"))
        for (const n of cell.childNodes)
          if (n instanceof Text)
            for (const m of n.data.matchAll(/[\p{L}\p{N}]+/gu)) {
              text.setStart(n, m.index);
              text.setEnd(n, m.index + m[0].length);
              if (text.getClientRects().length > 1) split.push(m[0]);
            }
      return [...wide, ...split];
    });
    assert.ok(await p.locator(".les table").count(), c);
    assert.deepEqual(cut, [], c);
  }
});

test("a reset clears the course, and Undo brings every result back", async () => {
  const id = s.uuids["ccao-f"];
  await s.d.as(s.me, async q => {
    await q("update public.course_state set state = $1", [JSON.stringify(PAST)]);
    await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, 's1') on conflict do nothing", [id]);
  });
  const p = await s.device();
  p.on("dialog", d => d.accept());
  await p.goto("/c/ccao-f/practice");
  await frameOf(p).locator("button").first().waitFor();
  await p.locator(".wait").waitFor({ state: "detached" });
  const f = p.frames().find(f => f !== p.mainFrame())!;
  // The page's own button, which asks once more and then sends an empty save before the reset itself
  await f.evaluate(() => {
    const b = () => document.getElementById("resetb")!.click();
    b();
    b();
  });
  await p.getByText("CCAO-F was reset").waitFor();
  await until(
    async () => (await s.rows("lesson_progress")).length === 0 && !Object.keys((await state()).P.q).length,
    "the reset is saved",
  );
  await p.getByRole("button", { name: "Undo" }).click();
  await p.locator(".wait").waitFor({ state: "detached" });
  await until(
    async () => (await s.rows("lesson_progress")).length === 1 && (await state()).P.q["s1-1"]?.[0] === 2,
    "everything is back",
  );
  await p.waitForTimeout(800);
  assert.equal((await state()).P.q["s1-2"][1], 2); // and the page doesn't clear it again
});
