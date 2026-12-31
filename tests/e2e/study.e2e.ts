// Everyday study through the screens: bookmarks, notes, paths, and what happens when something goes wrong.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { site, until } from "./site.ts";

const s = await site(), other = await site({ courses: [] }), A = s.uuids["ccao-f"], dir = mkdtempSync(join(tmpdir(), "lab-"));
after(async () => { await Promise.all([s.close(), other.close()]); rmSync(dir, { recursive: true, force: true }); });

test("a bookmark and a note are saved, survive a reload, and can be changed and taken away", async () => {
  const p = await s.device(); await p.goto("/c/ccao-f/l/s1"); await p.getByRole("button", { name: "Bookmark", exact: true }).click(); await p.getByLabel("My note").fill("First words");
  await until(async () => (await s.rows("bookmarks")).length === 1 && (await s.rows("notes"))[0]?.body === "First words", "both are saved");
  await p.reload(); assert.equal(await p.getByLabel("My note").inputValue(), "First words"); await p.getByRole("button", { name: "Bookmarked" }).waitFor(); // still signed in, too
  await p.getByLabel("My note").fill("Better words"); await until(async () => (await s.rows("notes"))[0].body === "Better words", "the change is saved");
  await p.goto("/bookmarks"); await p.getByRole("button", { name: /^Remove bookmark/ }).click(); await p.getByText("No bookmarks yet").waitFor(); await until(async () => (await s.rows("bookmarks")).length === 0, "it is gone");
  await p.goto("/c/ccao-f/l/s1"); await p.getByLabel("My note").fill(""); await until(async () => (await s.rows("notes")).length === 0, "an emptied note is gone");
});

test("a learning path is made, filled, reordered and followed", async () => {
  const p = await s.device(); await p.goto("/paths"); await p.getByLabel("Path name").fill("My plan"); await p.getByRole("button", { name: "Add path" }).click(); await p.getByRole("heading", { name: "My plan" }).waitFor();
  for (const n of [1, 2]) { await p.getByRole("button", { name: "Add to path" }).click(); await until(async () => (await s.rows("path_courses")).length === n, `${n} in the path`); }
  const order = () => p.locator("ol.panel b").allTextContents(); await until(async () => (await order()).length === 2, "both are shown"); const was = await order();
  await p.getByRole("button", { name: `Move ${was[1]} up` }).click(); await until(async () => (await order())[0] === was[1], "the order changed"); await p.reload(); await p.locator("ol.panel").waitFor(); assert.deepEqual(await order(), was.reverse());
  await p.locator("ol.panel a").first().click(); await p.getByRole("link", { name: /^(Start|Resume) lesson/ }).waitFor();
});

test("a broken package is refused with the reason, and a good one beside it can still be imported", async () => {
  const put = (path: string, text: string) => { mkdirSync(join(dir, "pack", path, ".."), { recursive: true }); writeFileSync(join(dir, "pack", path), text); };
  const course = (id: string, file: string) => JSON.stringify({ format: 1, id, code: id.toUpperCase(), title: id, modules: [{ id: "m", title: "M", lessons: [{ id: "a", title: "A", file }] }] });
  put("cut/course.json", "{ not json"); put("lost/course.json", course("lost", "missing.md")); put("climb/course.json", course("climb", "../good/a.md")); put("good/course.json", course("good", "a.md")); put("good/a.md", "# Good text"); put("good/run.exe", "x");
  const p = await s.device(); await p.goto("/add"); await p.getByLabel("Choose folder").setInputFiles(join(dir, "pack"));
  for (const t of [/cut\/.*isn't valid JSON/, /lost\/.*no such file/, /climb\/.*no such file/, /run\.exe: left out/]) await p.getByText(t).waitFor();
  assert.equal((await s.rows("courses")).length, 2); await p.getByRole("button", { name: "Import 1 course" }).click(); await p.getByText("1 course imported").waitFor();
  await p.goto("/c/good/l/a"); await p.getByRole("heading", { name: "Good text" }).waitFor();
});

test("a restore that loses its connection changes nothing, says so, and works the second time", async () => {
  await s.d.as(s.me, q => q("insert into public.notes (course_id, lesson_id, body) values ($1, 's2', 'Bring me back')", [A]));
  const p = await s.device(); await p.goto("/settings"); const got = p.waitForEvent("download"); await p.getByRole("button", { name: "Download a backup" }).click(); const zip = join(dir, "backup.zip"); await (await got).saveAs(zip);
  const q = await other.device(); await q.goto("/settings"); let n = 0; await q.route("**/__test/file", r => r.request().postDataJSON().op === "upload" && ++n > 5 ? r.abort() : r.continue());
  await q.getByLabel("Restore a backup").setInputFiles(zip); const go = q.getByRole("button", { name: /^Restore \d+ records/ }); await go.click(); await q.getByText("Nothing was restored").waitFor();
  assert.deepEqual([(await other.rows("courses")).length, other.d.files.size], [0, 0]);
  await q.unroute("**/__test/file"); await go.click(); await q.getByText(/^\s*Restored\./).waitFor(); assert.ok((await other.rows("notes")).some(x => x.body === "Bring me back"));
});

test("a backup with a password: a wrong one is refused, the right one restores everything into an empty library", async () => {
  await other.d.pg.exec("delete from public.paths; delete from public.categories; delete from storage.objects"); other.d.files.clear();
  const p = await s.device(), save = p.getByRole("button", { name: "Download a backup" }), zip = join(dir, "locked.lab"); await p.goto("/settings"); await p.getByLabel("Protect it with a password").check();
  await p.getByLabel("Backup password").fill("twelve letters"); await p.getByLabel("The same password again").fill("twelve lettres"); await save.click(); await p.getByText("The two passwords aren't the same").waitFor();
  await p.getByLabel("The same password again").fill("twelve letters"); const got = p.waitForEvent("download"); await save.click(); const d = await got; assert.match(d.suggestedFilename(), /\.lab$/); await d.saveAs(zip);
  const q = await other.device(); await q.goto("/settings"); await q.getByLabel("Restore a backup").setInputFiles(zip); const box = q.getByLabel("Password of this backup"); await box.fill("wrong password"); await q.getByRole("button", { name: "Open it" }).click(); await q.getByText("doesn't open").waitFor();
  await box.fill("twelve letters"); await q.getByRole("button", { name: "Open it" }).click(); await q.getByRole("button", { name: /^Restore \d+ records/ }).click(); await q.getByText(/^\s*Restored\./).waitFor();
  for (const t of ["courses", "notes", "categories"] as const) assert.equal((await other.rows(t)).length, (await s.rows(t)).length, t);
});

test("messages that don't come from the course's own frame are ignored", async () => {
  await s.d.as(s.me, q => q("insert into public.course_state (course_id, state) values ($1, '{\"P\":{\"q\":{\"s1-1\":[2,1,1,1764583200000]}}}') on conflict (course_id) do update set state = excluded.state", [A]));
  const p = await s.device(), state = async () => JSON.stringify((await s.rows("course_state")).find(r => r.course_id === A).state); await p.goto("/c/ccao-f/practice"); await p.locator(".wait").waitFor({ state: "detached" }); await p.waitForTimeout(700); const before = await state(), at = p.url();
  await p.evaluate(async () => {
    const bad = [{ type: "course:save", data: { P: { q: {} } } }, { type: "course:reset", data: {} }, { type: "course:open", lesson: "s3" }, { type: "course:nonsense" }];
    for (const m of bad) window.postMessage(m, "*"); // this window itself
  });
  // and another page the frame's address could be opened in
  const [popup] = await Promise.all([p.waitForEvent("popup"), p.evaluate(() => { window.open(location.origin + "/the-learning-lab/frame.html"); })]); await popup.waitForLoadState();
  await popup.evaluate(() => { for (const m of [{ type: "course:save", data: { P: { q: {} } } }, { type: "course:reset", data: {} }]) opener.postMessage(m, "*"); });
  await p.waitForTimeout(900); assert.equal(await state(), before); assert.equal(p.url(), at); assert.equal(await p.getByText("can't be saved").count(), 0);
});

test("two devices write the same note: both texts are kept, and the box shows them", async () => {
  const a = await s.device(), b = await s.device(); for (const p of [a, b]) { await p.goto("/c/ccao-f/l/s4"); await p.getByLabel("My note").waitFor(); }
  await a.context().setOffline(true); await a.getByLabel("My note").fill("Written on the train"); await b.getByLabel("My note").fill("Written at home"); const body = async () => (await s.rows("notes")).find(n => n.lesson_id === "s4")?.body ?? "";
  await until(async () => await body() === "Written at home", "the second device saved"); await a.context().setOffline(false);
  await until(async () => /Written at home[^]+Written on the train/.test(await body()), "both are saved"); assert.equal(await a.getByLabel("My note").inputValue(), await body());
});
