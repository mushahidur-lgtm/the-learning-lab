// The first visit: an empty library, the first course, the Get started card and Help.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { site, until } from "./site.ts";

const [s, hand] = await Promise.all([site({ courses: [] }), site({ courses: [] })]),
  dir = mkdtempSync(join(tmpdir(), "lab-")),
  axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
after(async () => {
  await Promise.all([s.close(), hand.close()]);
  rmSync(dir, { recursive: true, force: true });
});
for (const x of [s, hand]) await x.d.pg.query("delete from public.categories"); // as on the first day: not even a category

test("an empty library fits every size, with no accessibility faults", async () => {
  await Promise.all(
    (
      [
        ["light", 1280],
        ["dark", 390],
      ] as const
    ).map(async ([colorScheme, width]) => {
      const p = await s.device({ viewport: { width, height: 844 }, colorScheme });
      await p.addInitScript(t => localStorage.setItem("learning-lab-theme", t), colorScheme);
      for (const path of ["/", "/library", "/add", "/help", "/plan", "/paths", "/tutor", "/revision"]) {
        await p.goto(path);
        await p.locator("main h1").waitFor();
        await p.locator(".wait, .loading").waitFor({ state: "detached" });
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} is too wide`);
        await p.evaluate(axe);
        assert.deepEqual(
          await p.evaluate(() =>
            (globalThis as any).axe
              .run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })
              .then((r: any) =>
                r.violations.flatMap((v: any) => v.nodes.map((n: any) => `${v.id}: ${n.html.slice(0, 120)}`)),
              ),
          ),
          [],
          path,
        );
      }
    }),
  );
});

test("from an empty library to a first course, a first lesson and a backup, each ticked when it is done", async () => {
  mkdirSync(join(dir, "one"));
  writeFileSync(join(dir, "one", "a.md"), "Text");
  writeFileSync(
    join(dir, "one", "course.json"),
    JSON.stringify({
      format: 1,
      id: "one",
      code: "ONE",
      title: "One",
      modules: [{ id: "m", title: "M", lessons: [{ id: "a", title: "First", file: "a.md" }] }],
    }),
  );
  const p = await s.device(),
    card = p.getByRole("region", { name: "Get started" }),
    ticked = (n: number) =>
      until(async () => (await card.getByText("Done", { exact: true }).count()) === n, `${n} steps are ticked`);
  await p.goto("/");
  await card.waitFor();
  await ticked(0);
  assert.equal(await p.locator("main .btn").count(), 1);
  assert.equal(await card.getByRole("button", { name: "Hide" }).count(), 0);
  await p.locator("main").getByRole("link", { name: "Add a course" }).click();
  await p.getByLabel("Choose folder").setInputFiles(join(dir, "one"));
  const place = p.locator("section", { has: p.getByLabel("Choose folder") });
  await place.getByLabel("Category", { exact: true }).waitFor();
  await place.getByLabel("Subcategory", { exact: true }).fill("Knots");
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByText("1 course imported").waitFor();
  assert.deepEqual((await s.rows("categories")).map(c => c.title).sort(), ["Certifications", "Knots"]);
  await p.getByRole("link", { name: "Open course" }).click();
  await p.waitForURL("**/c/one");
  await p.goto("/");
  await ticked(1);
  await card.getByRole("link", { name: "Finish a first lesson" }).click();
  await p.getByRole("button", { name: /^Mark done/ }).click();
  await p.goto("/");
  await ticked(2);
  await card.getByRole("link", { name: "Plan study time" }).click();
  const plan = p.waitForEvent("download");
  await p.getByRole("button", { name: "Download calendar file" }).click();
  await plan;
  await p.goto("/");
  await ticked(3);
  await card.getByRole("link", { name: "Download a backup" }).click();
  const got = p.waitForEvent("download");
  await p.getByRole("button", { name: "Download a backup" }).click();
  await got;
  await p.goto("/");
  await ticked(4);
  await card.getByRole("button", { name: "Hide" }).click();
  await card.waitFor({ state: "detached" });
  await p.getByText("bring it back in Settings").waitFor();
  assert.equal(await p.evaluate(() => document.activeElement?.id), "main");
  await p.reload();
  await p.getByRole("heading", { name: "Your shelf" }).waitFor();
  assert.equal(await card.count(), 0);
  await p.goto("/settings");
  await p.getByLabel("Show the Get started card").check();
  await p.goto("/");
  await ticked(4);
});

test("after an import, study time is planned, previewed and downloaded, and the choices are kept", async () => {
  mkdirSync(join(dir, "plan"));
  writeFileSync(
    join(dir, "plan", "course.json"),
    JSON.stringify({
      format: 1,
      id: "plan",
      code: "AI-1",
      title: "Plan",
      mock: [{ name: "Full mock", minutes: 103 }],
      modules: [
        {
          id: "m",
          title: "M",
          lessons: Array.from({ length: 8 }, (_, i) => ({
            id: "l" + (i + 1),
            title: i ? "Lesson " + (i + 1) : "Été, start; go",
          })),
        },
      ],
    }),
  );
  const p = await s.device({ timezoneId: "America/New_York" });
  await p.clock.setFixedTime(new Date("2027-03-01T15:00:00Z"));
  await p.goto("/add");
  await p.getByLabel("Choose folder").setInputFiles(join(dir, "plan"));
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByRole("link", { name: "Plan study time" }).click();
  await p.waitForURL("**/plan?course=plan");
  const rows = p.locator(".plan li"),
    count = (n: number) => until(async () => (await rows.count()) === n, `${n} sessions`);
  await count(6);
  assert.match(
    await rows.first().innerText(),
    /Wed, March 3, 2027, 7:00.PM to 7:45.PM\s+Study AI-1: lessons 1-2\s+1\. Été, start; go, 2\. Lesson 2/,
  );
  assert.match(await rows.last().innerText(), /7:00.PM to 8:43.PM\s+Mock exam AI-1: Full mock/);
  const google = new URL(
    (await rows
      .first()
      .getByRole("link", { name: /^Add to Google Calendar/ })
      .getAttribute("href"))!,
  );
  assert.deepEqual(
    [google.host, google.searchParams.get("dates")],
    ["calendar.google.com", "20270304T000000Z/20270304T004500Z"],
  );
  await p.getByLabel("Exam date").fill("2027-03-10");
  await p.getByText(/^3 sessions don't fit/).waitFor();
  await count(3);
  await p.getByRole("button", { name: "Change the plan" }).focus();
  await p.keyboard.press("Enter");
  await count(6);
  assert.equal(await p.getByText(/don't fit/).count(), 0);
  await p.getByLabel("Start date").focus();
  const t0 = performance.now();
  for (const k of "03042027") {
    await p.keyboard.press(k);
    if (await p.getByText("Choose today or a later day.").count())
      assert.equal(await rows.count(), 0, "no plan beside an error");
  }
  await p.getByLabel("Start date").and(p.locator("[value='2027-03-04']")).waitFor();
  await rows.first().waitFor();
  assert.ok(performance.now() - t0 < 5000, "typing a date stays quick");
  await p.getByLabel("Exam date").fill("");
  await p.getByRole("checkbox", { name: "Sunday" }).check();
  await p.getByLabel("Reminder").selectOption("60");
  await p.reload();
  await rows.first().waitFor();
  assert.ok(await p.getByRole("checkbox", { name: "Sunday" }).isChecked());
  assert.equal(await p.getByLabel("Reminder").inputValue(), "60");
  const wait = p.waitForEvent("download"),
    shown = await rows.count();
  await p.getByRole("button", { name: "Download calendar file" }).click();
  const got = await wait,
    file = readFileSync(await got.path(), "utf8");
  assert.equal(got.suggestedFilename(), "plan-study-plan.ics");
  assert.equal(file.split("BEGIN:VEVENT\r\n").length - 1, shown);
  assert.match(file, /SUMMARY:Study AI-1: lessons 1-2\r\n/);
  assert.match(file, /TRIGGER:-PT60M/);
  assert.match(file.replaceAll("\r\n ", ""), /1\. Été\\, start\\; go/);
  const link = file.replaceAll("\r\n ", "").match(/URL:(\S+)/)![1];
  await p.goto(link);
  await p.getByRole("heading", { name: "Été, start; go" }).waitFor();
  await p.goto("/plan?course=plan");
  for (const d of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])
    await p.getByRole("checkbox", { name: d }).uncheck();
  await p.getByText("Choose at least one day.").waitFor();
  await count(0);
  await s.d.pg.query("delete from public.courses where slug = 'plan'");
});

test("Pip keeps you company only when loading takes more than a second", async () => {
  const p = await s.device();
  let go = () => {};
  const held = new Promise<void>(r => (go = r));
  await p.route(/\/sql$/, async r => {
    await held;
    await r.continue();
  });
  await p.goto("/library");
  await p.getByText("Loading the library").waitFor();
  assert.equal(await p.locator(".perch .pip").count(), 0);
  await p.locator(".perch .pip").waitFor({ timeout: 3000 });
  go();
  await p.locator("main h1").waitFor();
  assert.equal(await p.locator(".perch").count(), 0);
});

test("a course started by hand in an empty library makes its category, once", async () => {
  const p = await hand.device();
  await p.goto("/add");
  await p.getByText("Fill in the details").click();
  const form = p.locator("form", { has: p.getByLabel("Short code") });
  await form.getByLabel("Short code").fill("KNOTS");
  await form.getByLabel("Title").fill("Knots");
  let fail = true;
  await p.route("**/__test/sql", r => {
    const { call } = r.request().postDataJSON();
    return fail && call.t === "courses" && call.op === "insert"
      ? r.fulfill({ json: { data: null, error: { code: "23514", message: "no" } } })
      : r.continue();
  });
  await form.getByRole("button", { name: "Add course" }).click();
  await form.getByRole("alert").waitFor();
  fail = false;
  await form.getByRole("button", { name: "Add course" }).click();
  await p.waitForURL("**/c/knots/edit");
  assert.deepEqual([(await hand.rows("categories")).length, (await hand.rows("courses")).length], [2, 1]);
});

test("the Claude Code choice copies a prompt with the topic, and Help is in the menu", async () => {
  const p = await hand.device({ permissions: ["clipboard-read", "clipboard-write"] });
  await p.goto("/help");
  await p.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Help" }).waitFor();
  for (const h of ["Add a course", "Study", "Practise", "Revise", "Plan in a calendar", "Back up"])
    await p.getByRole("heading", { name: h, exact: true }).waitFor();
  await p.goto("/add");
  const copy = p.getByRole("button", { name: "Copy prompt" });
  assert.equal(await p.getByLabel("Prompt").count(), 0);
  await p.getByLabel("Exam code or topic").fill("AZ-900");
  await p.getByLabel("Official link").fill("https://example.test/az");
  await copy.click();
  await p.getByText("Copied").waitFor();
  const text = (await p.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n");
  assert.equal(text, await p.getByLabel("Prompt").inputValue());
  assert.match(text, /AZ-900\nOfficial outline: https:\/\/example\.test\/az/);
});
