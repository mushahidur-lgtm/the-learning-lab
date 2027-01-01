// Everyday study through the screens: paths, backups, and what happens when something goes wrong.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { site, until } from "./site.ts";

const s = await site(),
  other = await site({ courses: [] }),
  A = s.uuids["ccao-f"],
  dir = mkdtempSync(join(tmpdir(), "lab-"));
after(async () => {
  await Promise.all([s.close(), other.close()]);
  rmSync(dir, { recursive: true, force: true });
});

test("the tutor page copies the skill with the chosen course, or one part of it", async () => {
  const p = await s.device({ permissions: ["clipboard-read", "clipboard-write"] }),
    copied = () => p.evaluate(async () => (await navigator.clipboard.readText()).replaceAll("\r\n", "\n")); // Windows changes the line ends
  await p.goto("/");
  await p.getByRole("link", { name: "Tutor" }).click();
  await p.getByLabel(/^Course/).selectOption({ label: "CCAO-F, Claude Certified Associate, Foundations" });
  await p.getByRole("button", { name: "Copy instructions" }).click();
  await p.getByText("Copied.").waitFor();
  const all = await copied();
  assert.match(all, /^# Socratic Tutor/);
  assert.match(all, /Teach me CCAO-F/);
  for (const t of ["Hallucination detection and verification", "Model and effort selection"])
    assert.ok(all.includes(`- ${t}`), t);
  await p.getByLabel(/^Part/).selectOption({ label: "Output evaluation and quality control" });
  assert.equal(await p.getByText("Copied.").count(), 0);
  await p.getByRole("button", { name: "Copy instructions" }).click();
  await p.getByText("Copied.").waitFor();
  const part = await copied();
  assert.ok(part.includes("- Hallucination detection") && !part.includes("- Model and effort selection"));
  await p.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("no"));
  });
  await p.getByRole("button", { name: "Copy instructions" }).click();
  await p.getByText("couldn't copy").waitFor();
  await p.locator("summary", { hasText: "See the text" }).click();
  assert.equal(await p.getByLabel("Instructions").inputValue(), part);
  assert.equal(await p.getByRole("link", { name: "Open Claude" }).getAttribute("href"), "https://claude.ai/new");
});

test("notes and bookmarks have no screens, and the ones saved before stay in the database", async () => {
  await s.d.as(s.me, async q => {
    await q("insert into public.notes (course_id, lesson_id, body) values ($1, 's1', 'Old words')", [A]);
    await q("insert into public.bookmarks (course_id, lesson_id) values ($1, 's1')", [A]);
  });
  const kept = async () => JSON.stringify([await s.rows("notes"), await s.rows("bookmarks")]),
    before = await kept(),
    p = await s.device();
  for (const path of ["/notes", "/bookmarks"]) {
    await p.goto(path);
    await p.getByRole("heading", { name: "Page not found" }).waitFor();
  }
  await p.goto("/c/ccao-f/l/s1");
  await p.locator(".prose p").first().waitFor();
  assert.equal(await p.getByText(/My note|Bookmark/).count(), 0);
  await p.getByRole("button", { name: /^Mark done/ }).click();
  await until(async () => (await s.rows("lesson_progress")).length === 1, "the lesson is done");
  await p.goto("/");
  await p.getByRole("heading", { name: "Recent activity" }).waitFor();
  assert.equal(await p.getByText(/My Notes|Bookmarks|Latest|Old words/i).count(), 0);
  assert.equal(await kept(), before);
});

test("a note the database refuses is shown with its reason, survives a reload, and can be copied and discarded", async () => {
  const p = await s.device({ permissions: ["clipboard-read", "clipboard-write"] }),
    text = "Long words. ".repeat(9000),
    said = p.getByText("longer than the 100,000 characters");
  await p.goto("/");
  await p.getByRole("link", { name: "Tutor" }).waitFor();
  const row = { course_id: A, lesson_id: "s3", body: text, updated_at: new Date().toISOString() }; // left in the queue by the version that had notes
  await p.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [`learning-lab-out:${s.user.id}:notes:${A}:s3`, JSON.stringify({ t: "notes", row, seen: [] })],
  );
  await p.reload();
  await said.waitFor();
  await p.getByText("Your note on Prompt diagnosis and iteration, CCAO-F").waitFor();
  await p.reload();
  await said.waitFor();
  assert.equal(
    (await s.rows("notes")).some(n => n.lesson_id === "s3"),
    false,
  );
  await p.getByRole("button", { name: "Copy" }).click();
  await p.getByText("Copied.").waitFor();
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), text);
  await p.getByRole("button", { name: "Discard" }).click();
  await p.getByRole("button", { name: "Keep" }).click();
  assert.equal(await said.count(), 1);
  await p.getByRole("button", { name: "Discard" }).click();
  await p
    .getByRole("group", { name: /Discard/ })
    .getByRole("button", { name: "Discard" })
    .click();
  await said.waitFor({ state: "detached" });
  await p.reload();
  await p.getByRole("link", { name: "Tutor" }).waitFor();
  await p.waitForTimeout(500);
  assert.equal(await said.count(), 0);
});

test("lesson text changed on another device: nothing is overwritten, and either text or both can be kept", async () => {
  const path = `${s.user.id}/${A}/lessons/s5.md`,
    stored = () => new TextDecoder().decode(s.d.files.get(path) as Uint8Array),
    elsewhere = (t: string) => s.d.storage.upload(s.me, path, new TextEncoder().encode(t));
  const p = await s.device(),
    start = async (t: string) => {
      await p.getByRole("button", { name: "Edit text" }).click();
      await p.getByLabel(/^Text, in/).fill(t);
    },
    save = p.getByRole("button", { name: "Save text" }),
    other = p.getByLabel("The other version"),
    told = p.getByText("changed somewhere else since you started");
  await p.goto("/c/ccao-f/l/s5");
  await start("Mine one");
  await elsewhere("Phone one");
  await p.reload(); // the draft knows what it started from
  await p.getByRole("button", { name: "Edit text" }).click();
  await p.getByText("unsaved draft").waitFor();
  assert.equal(stored(), "Phone one");
  await save.click();
  await told.waitFor(); // the reload read the phone's text, and it still counts as a clash
  assert.equal(await other.inputValue(), "Phone one");
  assert.equal(stored(), "Phone one");
  await p.getByRole("button", { name: "Combine them" }).click();
  const both = await p.getByLabel(/^Text, in/).inputValue();
  assert.match(both, /^Phone one[^]+Mine one$/);
  await p.getByLabel(/^Text, in/).fill("One text");
  await save.click();
  await p.locator(".prose p", { hasText: "One text" }).waitFor();
  assert.equal(stored(), "One text");
  await start("Mine two");
  await elsewhere("Phone two");
  await save.click();
  await told.waitFor();
  await elsewhere("Phone three");
  await p.getByRole("button", { name: "Keep my version" }).click();
  await until(async () => (await other.inputValue()) === "Phone three", "it is compared again");
  assert.equal(stored(), "Phone three");
  await p.getByRole("button", { name: "Keep my version" }).click();
  await p.locator(".prose p", { hasText: "Mine two" }).waitFor();
  assert.equal(stored(), "Mine two");
  await start("Mine three");
  await elsewhere("Phone four");
  await save.click();
  await told.waitFor();
  await p.getByRole("button", { name: "Keep the other version" }).click();
  await p.getByRole("button", { name: "Drop mine" }).click();
  await p.locator(".prose p", { hasText: "Phone four" }).waitFor();
  assert.equal(stored(), "Phone four");
  assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes("draft"))), []);
});

test("a first study guide and a first lesson text are saved and shown, and a guide changed elsewhere is a clash", async () => {
  await s.addCourse(
    {
      id: "bare",
      code: "BARE",
      title: "Bare",
      description: "",
      type: "standard",
      modules: [{ id: "m", title: "M", lessons: [{ id: "one", title: "One" }] }],
    },
    {},
  );
  const p = await s.device(),
    box = p.getByLabel(/^Text, in/),
    save = p.getByRole("button", { name: "Save text" }),
    shows = (t: string) => p.locator(".prose p", { hasText: t }).waitFor(),
    id = s.uuids.bare;
  await p.goto("/c/bare/guide");
  await p.getByRole("button", { name: "Write one" }).click();
  await box.fill("First guide");
  await save.click();
  await shows("First guide");
  await p.getByRole("button", { name: "Edit text" }).click();
  await box.fill("My guide");
  await s.d.storage.upload(s.me, `${s.user.id}/${id}/README.md`, new TextEncoder().encode("Phone guide"));
  await save.click();
  assert.equal(await p.getByLabel("The other version").inputValue(), "Phone guide");
  await p.getByRole("button", { name: "Keep my version" }).click();
  await shows("My guide");
  await p.goto("/c/bare/l/one");
  await p.getByRole("button", { name: "Write this lesson" }).click();
  await box.fill("First words");
  await save.click();
  await shows("First words");
  assert.equal(await box.count(), 0);
  assert.equal((await s.rows("courses")).find(c => c.id === id).manifest.modules[0].lessons[0].file, "lessons/one.md");
  await s.d.pg.query("delete from public.courses where id = $1", [id]); // the tests after this one count the courses
});

test("On this page leads to every heading, also with formatting, the same name twice, or ## in code", async () => {
  await s.addCourse(
    {
      id: "heads",
      code: "HEADS",
      title: "Heads",
      description: "",
      type: "standard",
      modules: [{ id: "m", title: "M", lessons: [{ id: "one", title: "One", file: "one.md" }] }],
    },
    {
      "one.md": new TextEncoder().encode(
        [
          "## Use `npm run` with **care**",
          "a",
          "## Example",
          "b",
          "```sh",
          "## not a heading",
          "```",
          "## Example",
          "c",
          "## Example 2",
          "d",
          "## Übung [link](https://example.test)",
          "e",
        ].join("\n\n"),
      ),
    },
  );
  const p = await s.device({ viewport: { width: 1400, height: 500 } });
  await p.goto("/c/heads/l/one");
  const toc = p.getByRole("navigation", { name: "On this page" }),
    links = toc.getByRole("link");
  await toc.waitFor();
  const names = ["Use npm run with care", "Example", "Example", "Example 2", "Übung link"];
  assert.deepEqual(await links.allTextContents(), names);
  const heads = p.locator(".prose h2"),
    ids = await heads.evaluateAll(e => e.map(x => x.id));
  assert.equal(new Set(ids).size, 5);
  for (let i = 0; i < 5; i++) {
    await links.nth(i).click();
    assert.equal(await heads.nth(i).evaluate(e => e === document.activeElement), true, names[i]);
  }
  await s.d.pg.query("delete from public.courses where slug = 'heads'");
});

test("a course that was only opened isn't in progress, and the dashboard leads with one really started", async () => {
  const c = await other.device();
  await other.addCourse(
    {
      id: "done1",
      code: "REAL",
      title: "Real",
      description: "",
      type: "standard",
      modules: [
        {
          id: "m",
          title: "M",
          lessons: [
            { id: "a", title: "First", file: "a.md" },
            { id: "b", title: "Second", file: "a.md" },
          ],
        },
      ],
    },
    { "a.md": new TextEncoder().encode("Text") },
  );
  await other.addCourse(
    {
      id: "look",
      code: "LOOK",
      title: "Look",
      description: "",
      type: "standard",
      modules: [
        {
          id: "m",
          title: "M",
          lessons: [
            { id: "a", title: "First look", file: "a.md" },
            { id: "b", title: "Second look", file: "a.md" },
          ],
        },
      ],
    },
    { "a.md": new TextEncoder().encode("Text") },
  );
  await c.goto("/c/done1/l/a");
  await c.getByRole("button", { name: /^Mark done/ }).click();
  await until(async () => (await other.rows("lesson_progress")).length === 1, "the lesson is done");
  await c.goto("/c/look/l/b");
  await until(
    async () => (await other.rows("course_state")).some(r => r.course_id === other.uuids.look),
    "the opening is remembered",
  );
  await c.goto("/");
  await c.getByRole("link", { name: "Resume lesson 2 of REAL" }).waitFor();
  assert.equal(await c.getByRole("heading", { name: "Also in progress" }).count(), 0);
  await c.getByText("Opened today, LOOK").waitFor();
  await c.goto("/library");
  const row = c.locator("a.book", { hasText: "LOOK" });
  await row.getByText("Not started").waitFor();
  assert.equal(await row.getByText("Last studied").count(), 0);
  await row.click();
  await c.getByRole("heading", { name: "Start here" }).waitFor();
  await c.getByRole("link", { name: /^Start lesson 2\s*: Second look/ }).waitFor();
  assert.equal(await c.getByText("Last studied").count(), 0);
  await other.d.pg.exec("delete from public.courses; delete from storage.objects");
  other.d.files.clear(); // a later test needs this library empty
});

test("a learning path is made, filled, reordered and followed", async () => {
  const p = await s.device();
  await p.goto("/paths");
  await p.getByLabel("Path name").fill("My plan");
  await p.getByRole("button", { name: "Add path" }).click();
  await p.getByRole("heading", { name: "My plan" }).waitFor();
  for (const n of [1, 2]) {
    await p.getByRole("button", { name: "Add to path" }).click();
    await until(async () => (await s.rows("path_courses")).length === n, `${n} in the path`);
  }
  const order = () => p.locator("ol.panel b").allTextContents();
  await until(async () => (await order()).length === 2, "both are shown");
  const was = await order();
  await p.getByRole("button", { name: `Move ${was[1]} up` }).click();
  await until(async () => (await order())[0] === was[1], "the order changed");
  await p.reload();
  await p.locator("ol.panel").waitFor();
  assert.deepEqual(await order(), was.reverse());
  await p.locator("ol.panel a").first().click();
  await p.getByRole("link", { name: /^(Start|Resume) lesson/ }).waitFor();
});

test("a broken package is refused with the reason, and a good one beside it can still be imported", async () => {
  const put = (path: string, text: string) => {
    mkdirSync(join(dir, "pack", path, ".."), { recursive: true });
    writeFileSync(join(dir, "pack", path), text);
  };
  const course = (id: string, file: string) =>
    JSON.stringify({
      format: 1,
      id,
      code: id.toUpperCase(),
      title: id,
      modules: [{ id: "m", title: "M", lessons: [{ id: "a", title: "A", file }] }],
    });
  put("cut/course.json", "{ not json");
  put("lost/course.json", course("lost", "missing.md"));
  put("climb/course.json", course("climb", "../good/a.md"));
  put("good/course.json", course("good", "a.md"));
  put("good/a.md", "# Good text");
  put("good/run.exe", "x");
  const p = await s.device();
  await p.goto("/add");
  await p.getByLabel("Choose folder").setInputFiles(join(dir, "pack"));
  for (const t of [/cut\/.*isn't valid JSON/, /lost\/.*no such file/, /climb\/.*no such file/, /run\.exe: left out/])
    await p.getByText(t).waitFor();
  assert.equal((await s.rows("courses")).length, 2);
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByText("1 course imported").waitFor();
  await p.goto("/c/good/l/a");
  await p.getByRole("heading", { name: "Good text" }).waitFor();
});

test("a restore that loses its connection changes nothing, says so, and works the second time", async () => {
  await s.d.as(s.me, q =>
    q("insert into public.notes (course_id, lesson_id, body) values ($1, 's2', 'Bring me back')", [A]),
  );
  const p = await s.device();
  await p.goto("/settings");
  const got = p.waitForEvent("download");
  await p.getByRole("button", { name: "Download a backup" }).click();
  const zip = join(dir, "backup.zip");
  await (await got).saveAs(zip);
  const q = await other.device();
  await q.goto("/settings");
  let n = 0;
  await q.route("**/__test/file", r =>
    r.request().postDataJSON().op === "upload" && ++n > 5 ? r.abort() : r.continue(),
  );
  await q.getByLabel("Restore a backup").setInputFiles(zip);
  const go = q.getByRole("button", { name: /^Restore \d+ records/ });
  await go.click();
  await q.getByText("Nothing was restored").waitFor();
  assert.deepEqual([(await other.rows("courses")).length, other.d.files.size], [0, 0]);
  await q.unroute("**/__test/file");
  await go.click();
  await q.getByText(/^\s*Restored\./).waitFor();
  assert.ok((await other.rows("notes")).some(x => x.body === "Bring me back"));
});

test("a backup with a password: a wrong one is refused, the right one restores everything into an empty library", async () => {
  await other.d.pg.exec("delete from public.paths; delete from public.categories; delete from storage.objects");
  other.d.files.clear();
  const p = await s.device(),
    save = p.getByRole("button", { name: "Download a backup" }),
    zip = join(dir, "locked.lab");
  await p.goto("/settings");
  await p.getByLabel("Protect it with a password").check();
  await p.getByLabel("Backup password").fill("twelve letters");
  await p.getByLabel("The same password again").fill("twelve lettres");
  await save.click();
  await p.getByText("The two passwords aren't the same").waitFor();
  await p.getByLabel("The same password again").fill("twelve letters");
  const got = p.waitForEvent("download");
  await save.click();
  const d = await got;
  assert.match(d.suggestedFilename(), /\.lab$/);
  await d.saveAs(zip);
  const q = await other.device();
  await q.goto("/settings");
  await q.getByLabel("Restore a backup").setInputFiles(zip);
  const box = q.getByLabel("Password of this backup");
  await box.fill("wrong password");
  await q.getByRole("button", { name: "Open it" }).click();
  await q.getByText("doesn't open").waitFor();
  await box.fill("twelve letters");
  await q.getByRole("button", { name: "Open it" }).click();
  await q.getByRole("button", { name: /^Restore \d+ records/ }).click();
  await q.getByText(/^\s*Restored\./).waitFor();
  for (const t of ["courses", "notes", "categories"] as const)
    assert.equal((await other.rows(t)).length, (await s.rows(t)).length, t);
});

test("messages that don't come from the course's own frame are ignored", async () => {
  await s.d.as(s.me, q =>
    q(
      'insert into public.course_state (course_id, state) values ($1, \'{"P":{"q":{"s1-1":[2,1,1,1764583200000]}}}\') on conflict (course_id) do update set state = excluded.state',
      [A],
    ),
  );
  const p = await s.device(),
    state = async () => JSON.stringify((await s.rows("course_state")).find(r => r.course_id === A).state);
  await p.goto("/c/ccao-f/practice");
  await p.locator(".wait").waitFor({ state: "detached" });
  await p.waitForTimeout(700);
  const before = await state(),
    at = p.url();
  await p.evaluate(async () => {
    const bad = [
      { type: "course:save", data: { P: { q: {} } } },
      { type: "course:reset", data: {} },
      { type: "course:open", lesson: "s3" },
      { type: "course:nonsense" },
    ];
    for (const m of bad) window.postMessage(m, "*"); // this window itself
  });
  // and another page the frame's address could be opened in
  const [popup] = await Promise.all([
    p.waitForEvent("popup"),
    p.evaluate(() => {
      window.open(location.origin + "/the-learning-lab/frame.html");
    }),
  ]);
  await popup.waitForLoadState();
  await popup.evaluate(() => {
    for (const m of [
      { type: "course:save", data: { P: { q: {} } } },
      { type: "course:reset", data: {} },
    ])
      opener.postMessage(m, "*");
  });
  await p.waitForTimeout(900);
  assert.equal(await state(), before);
  assert.equal(p.url(), at);
  assert.equal(await p.getByText("can't be saved").count(), 0);
});
