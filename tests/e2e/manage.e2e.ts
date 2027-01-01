// Backup, restore, import, password recovery and two-step sign-in, through the screens.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { site, until } from "./site.ts";

const s = await site(),
  other = await site({ courses: [] }),
  dir = mkdtempSync(join(tmpdir(), "lab-")),
  A = s.uuids["ccao-f"];
after(() => Promise.all([s.close(), other.close()]));
await s.d.as(s.me, async q => {
  await q("insert into public.notes (course_id, lesson_id, body) values ($1, 's1', 'Keep me')", [A]);
  await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, 's1')", [A]);
});

test("a downloaded backup restores into an empty library, after a preview", async () => {
  const p = await s.device();
  await p.goto("/settings");
  const got = p.waitForEvent("download");
  await p.getByRole("button", { name: "Download a backup" }).click();
  const zip = join(dir, "backup.zip");
  await (await got).saveAs(zip);
  const q = await other.device();
  await q.goto("/settings");
  const pick = q.getByLabel("Restore a backup");
  writeFileSync(join(dir, "cut.zip"), readFileSync(zip).subarray(0, 5000));
  await pick.setInputFiles(join(dir, "cut.zip"));
  await q.getByText("can't be read as a zip").waitFor();
  await pick.setInputFiles(zip);
  await q.getByRole("heading", { name: /^Backup from/ }).waitFor();
  await q.getByText("Nothing has changed yet").waitFor();
  assert.equal((await other.rows("courses")).length, 0);
  await q.getByRole("button", { name: /^Restore \d+ records/ }).click();
  await q.getByText(/^\s*Restored\./).waitFor();
  assert.deepEqual(
    [(await other.rows("courses")).map(c => c.slug).sort(), (await other.rows("notes")).map(n => n.body)],
    [["ai-901", "ccao-f"], ["Keep me"]],
  );
  await q.goto("/c/ccao-f/l/s1");
  await q.locator(".prose h2, .prose p").first().waitFor();
  await q.goto("/settings");
  await pick.setInputFiles(zip);
  await q.getByText("Everything in this backup is already here").waitFor();
});

test("importing shows what changes, updates only what was chosen, and the version before can be used again", async () => {
  const src = fileURLToPath(new URL("../../courses/certifications/claude-cert/ccao-f/", import.meta.url)),
    pack = join(dir, "pack");
  cpSync(src, join(pack, "ccao-f"), { recursive: true });
  const file = join(pack, "ccao-f", "course.json"),
    c = JSON.parse(readFileSync(file, "utf8")),
    l = c.modules[0].lessons;
  writeFileSync(join(pack, "ccao-f", l[1].file), "# New text");
  const gone = l.shift();
  l.push({ id: "extra", title: "Extra lesson" });
  writeFileSync(file, JSON.stringify(c));
  const p = await s.device();
  await p.goto("/add");
  await p.getByLabel("Choose folder").setInputFiles(pack);
  await p.getByText("What changes in CCAO-F").click();
  for (const t of [
    "Extra lesson",
    "You have a note, a finished mark on it",
    "2 lessons would be replaced or taken out",
    "may include your own changes",
  ])
    await p.getByText(t).first().waitFor();
  assert.equal((await s.rows("courses")).find(x => x.id === A).content_version, 1);
  await p.getByRole("button", { name: "Import 1 course" }).click();
  await p.getByText("1 course imported").waitFor();
  assert.deepEqual(
    [
      (await s.rows("notes")).length,
      (await s.rows("lesson_progress")).length,
      (await s.rows("courses")).find(x => x.id === A).content_version,
    ],
    [1, 1, 2],
  );
  await p.goto(`/c/ccao-f/l/${l[0].id}`);
  await p.getByRole("heading", { name: "New text" }).waitFor();
  await p.goto("/c/ccao-f/edit");
  await p.getByRole("button", { name: "Use version 1" }).click();
  await p.getByRole("button", { name: "Use version 2" }).waitFor();
  await p.goto(`/c/ccao-f/l/${gone.id}`);
  await p.getByRole("heading", { level: 1, name: gone.title }).waitFor();
  assert.deepEqual(
    (await s.rows("notes")).map(n => n.body),
    ["Keep me"],
  );
});

test("two-step sign-in: set up, asked for at the next sign-in, and turned off again", async () => {
  const p = await s.device();
  await p.goto("/settings");
  await p.getByRole("button", { name: "Set up two-step sign-in" }).click();
  await p.getByAltText("Code to scan").waitFor();
  assert.ok(await p.locator(".qr").evaluate((i: HTMLImageElement) => i.naturalWidth > 0));
  const code = p.getByLabel("6-digit code");
  await code.fill("000000");
  await p.getByRole("button", { name: "Turn on" }).click();
  await p.getByText("That code isn't right").waitFor();
  await code.fill(s.CODE);
  await p.getByRole("button", { name: "Turn on" }).click();
  await p.getByText("Two-step sign-in is on").waitFor();
  const q = await s.device({ signedIn: false });
  await q.goto("/c/ccao-f");
  await q.getByLabel("Email").fill(s.user.email);
  await q.getByLabel("Password").fill("wrong");
  await q.getByRole("button", { name: "Sign in" }).click();
  await q.getByText("don't match").waitFor();
  await q.getByLabel("Password").fill(s.user.password);
  await q.getByRole("button", { name: "Sign in" }).click();
  await q.getByRole("heading", { name: "Enter your code" }).waitFor();
  assert.equal(await q.locator(".side, .topbar").count(), 0);
  await q.reload();
  await q.getByRole("heading", { name: "Enter your code" }).waitFor(); // a reload doesn't get past it
  await q.getByLabel("6-digit code").fill(s.CODE);
  await q.getByRole("button", { name: "Continue" }).click();
  await q.getByRole("link", { name: /^(Start|Resume) lesson/ }).waitFor();
  await p.reload();
  await p.getByRole("button", { name: "Remove", exact: true }).click();
  await p.getByRole("button", { name: "Remove", exact: true }).last().click();
  await p.getByText("was removed").waitFor();
});

test("signing out ends this sign-in, or the ones on every device", async () => {
  const p = await s.device();
  s.outs.length = 0;
  await p.goto("/settings");
  await p.getByRole("button", { name: "Sign out", exact: true }).click();
  await p.getByRole("heading", { name: "Sign in" }).waitFor();
  const q = await s.device();
  await q.goto("/settings");
  await q.getByRole("button", { name: "Sign out on all devices" }).click();
  assert.deepEqual(s.outs, ["local"]); // it asks first
  await q.getByRole("button", { name: "Sign out", exact: true }).last().click();
  await q.getByRole("heading", { name: "Sign in" }).waitFor();
  assert.deepEqual(s.outs, ["local", "global"]);
  await q.goto("/revision");
  await q.getByRole("heading", { name: "Sign in" }).waitFor();
});

test("a forgotten password: the same answer for any address, then a new password from the link", async () => {
  const p = await s.device({ signedIn: false });
  await p.goto("/");
  await p.getByRole("button", { name: "Forgot your password?" }).click();
  await p.getByLabel("Email").fill("nobody@example.test");
  await p.getByRole("button", { name: "Email me a link" }).click();
  await p.getByText("If that address has an account").waitFor();
  // The service makes only real accounts wait between two emails, so that answer must look the same
  await p.getByRole("button", { name: "Back to sign in" }).click();
  await p.getByRole("button", { name: "Forgot your password?" }).click();
  await p.getByLabel("Email").fill(s.user.email);
  await p.getByRole("button", { name: "Email me a link" }).click();
  await p.getByText("If that address has an account").waitFor();
  s.mail.length = 1;
  assert.deepEqual(s.mail, [s.home]);
  assert.equal(await p.getByRole("button", { name: /create|sign up/i }).count(), 0);
  await p.goto("/#access_token=x&type=recovery");
  await p.reload();
  await p.getByRole("heading", { name: "Choose a new password" }).waitFor();
  await p.getByLabel("New password").fill("a brand new password");
  await p.getByRole("button", { name: "Save password" }).click();
  await p.getByText(/^Good (morning|afternoon|evening)\./).waitFor();
  assert.equal(s.user.password, "a brand new password");
  const q = await s.device({ signedIn: false });
  await q.goto("/#error=access_denied&error_code=otp_expired");
  await q.getByText("That link has expired").waitFor();
});
void until;
