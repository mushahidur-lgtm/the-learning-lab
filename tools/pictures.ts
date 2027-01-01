// Takes the pictures for docs/user-guide from the built site, with the repo's courses and made-up study records. It never touches the live project.
// Run: npm run docs
import { mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright";
import { site } from "../tests/e2e/site.ts";

const OUT = fileURLToPath(new URL("../docs/user-guide/screenshots/", import.meta.url));
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const s = await site({ courses: ["ccao-f", "ccdv-f", "ccar-f", "ai-901", "ai-103", "udemy-picks"] }),
  id = s.uuids,
  ago = (days: number, minutes = 0) => new Date(Date.now() - days * 864e5 - minutes * 6e4).toISOString(),
  today = ago(0).slice(0, 10);
await s.d.as(s.me, async q => {
  const [{ id: top }] = await q("select parent_id as id from public.categories where id = $1", [s.sub]),
    sub: Record<string, string> = {};
  for (const [i, t] of ["Microsoft Cert", "Udemy Courses"].entries())
    sub[t] = (
      await q("insert into public.categories (title, parent_id, position) values ($1, $2, $3) returning id", [
        t,
        top,
        i + 1,
      ])
    )[0].id;
  await q("update public.courses set category_id = $1 where slug in ('ai-901', 'ai-103')", [sub["Microsoft Cert"]]);
  await q("update public.courses set category_id = $1 where slug = 'udemy-picks'", [sub["Udemy Courses"]]);
  for (const [c, n, from] of [
    ["ccao-f", 8, 9],
    ["ai-901", 7, 20],
    ["ccdv-f", 3, 1],
  ] as const) {
    const [{ manifest }] = await q("select manifest from public.courses where id = $1", [id[c]]),
      all = manifest.modules.flatMap((m: any) => m.lessons.map((l: any) => l.id));
    for (const [i, l] of all.slice(0, n).entries())
      await q("insert into public.lesson_progress (course_id, lesson_id, done_at) values ($1, $2, $3)", [
        id[c],
        l,
        ago(from, -i * 60),
      ]);
    const state =
      c === "ccao-f"
        ? {
            P: {
              q: {
                "s4-1": [1, 3, 0, Date.now() - 864e5],
                "s4-2": [1, 1, 1, Date.now() - 864e5],
                "s1-1": [2, 0, 1, Date.now() - 864e5],
                "s2-1": [1, 0, 1, Date.now() - 864e5],
              },
              read: {},
              drill: {},
              mocks: [{ t: Date.now() - 2 * 864e5, n: 20, r: 14 }],
            },
          }
        : null;
    await q("insert into public.course_state (course_id, at_lesson, last_studied, state) values ($1, $2, $3, $4)", [
      id[c],
      all[Math.min(n, all.length - 1)],
      ago(c === "ccao-f" ? 0 : from, 40),
      state && JSON.stringify(state),
    ]);
    await q("insert into public.study_sessions (course_id, started_at, ended_at) values ($1, $2, $3)", [
      id[c],
      ago(from, 90),
      ago(from, 42),
    ]);
  }
  await q(
    "insert into public.objectives (day, title, position, done_at) values ($1, 'Finish two CCAO-F lessons', 1, now()), ($1, 'Ten practice questions', 2, null)",
    [today],
  );
  const [{ id: path }] = await q(
    "insert into public.paths (title, position) values ('Claude first, then Azure', 1) returning id",
  );
  for (const [i, c] of ["ccao-f", "ccdv-f", "ai-901"].entries())
    await q("insert into public.path_courses (path_id, course_id, position) values ($1, $2, $3)", [path, id[c], i]);
  await q(
    "insert into public.udemy_courses (course_id, url, title, instructor, position) values ($1, 'https://www.udemy.com/course/example/', 'An example Udemy course', 'Example instructor', 1)",
    [id["ccao-f"]],
  );
});
const shoot = (p: Page, name: string) =>
  p.screenshot({ path: `${OUT}${name}.jpg`, type: "jpeg", quality: 72, animations: "disabled" });
const ready = async (p: Page, to: string) => {
  await p.goto(to);
  await p.locator("h1").first().waitFor();
  await p.waitForLoadState("networkidle");
};
const at = async (p: Page, text: string | RegExp) => {
  await p
    .getByRole("heading", { name: text })
    .first()
    .evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 24));
};

// Side by side, each on its own device
await Promise.all(
  [
    async () => {
      const out = await s.device({ signedIn: false, viewport: { width: 1280, height: 800 } });
      await out.goto("/");
      await out.getByRole("heading", { name: "Sign in" }).waitFor();
      await shoot(out, "01-sign-in");
      await out.getByRole("button", { name: "Forgot your password?" }).click();
      await shoot(out, "02-reset-password");
      const dark = await s.device({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
      await ready(dark, "/settings");
      await dark.getByRole("radio", { name: "Dark" }).check({ force: true });
      await ready(dark, "/");
      await shoot(dark, "24-dark");
    },
    async () => {
      const p = await s.device({ viewport: { width: 1280, height: 800 } });
      for (const [name, to] of [
        ["03-dashboard", "/"],
        ["04-library", "/library"],
        ["05-course-overview", "/c/ccao-f"],
        ["06-lesson", "/c/ccao-f/l/s9"],
        ["08-revision", "/revision"],
        ["09-learning-paths", "/paths"],
        ["10-tutor", "/tutor"],
        ["27-plan-study-time", "/plan?course=ccao-f"],
        ["12-organise", "/organise"],
        ["13-add-course", "/add"],
        ["15-edit-course", "/c/ccao-f/edit"],
        ["16-settings", "/settings"],
      ] as const) {
        await ready(p, to);
        await shoot(p, name);
      }
    },
    async () => {
      const p = await s.device({ viewport: { width: 1280, height: 800 } });
      await ready(p, "/c/ccao-f/l/s5");
      await p.locator(".pn").scrollIntoViewIfNeeded();
      await p.evaluate(() => scrollBy(0, 260));
      await shoot(p, "07-lesson-buttons");
      await ready(p, "/c/ccao-f/guide");
      await shoot(p, "25-study-guide");
      await ready(p, "/c/ccao-f");
      await at(p, "On Udemy");
      await shoot(p, "26-udemy");
      await ready(p, "/add");
      await p
        .getByLabel("Choose folder")
        .setInputFiles(fileURLToPath(new URL("../courses/certifications/claude-cert", import.meta.url)));
      await p.getByRole("button", { name: /^Import \d+ course/ }).waitFor();
      await p.getByRole("button", { name: /^Import \d+ course/ }).scrollIntoViewIfNeeded();
      await shoot(p, "14-import-preview");
      await ready(p, "/settings");
      await at(p, "Password and two-step sign-in");
      await shoot(p, "17-two-step-sign-in");
      await at(p, "Your data");
      await p.getByLabel("Protect it with a password").check();
      await shoot(p, "18-backup");
    },
    async () => {
      const p = await s.device({ viewport: { width: 1280, height: 800 } });
      await p.goto("/c/ccao-f/practice");
      await p.locator(".wait").waitFor({ state: "detached" });
      const f = p.frameLocator("iframe").first();
      await f.getByRole("heading").first().waitFor();
      await p.waitForTimeout(500);
      await shoot(p, "19-practice-today");
      await f.getByRole("link", { name: "Questions" }).click();
      await shoot(p, "20-practice-questions");
      await f.getByRole("button", { name: /10 questions/ }).click();
      await f.locator(".opts button").first().click();
      await p.waitForTimeout(200);
      await shoot(p, "21-practice-answer");
      await f.getByRole("link", { name: "Drills" }).click();
      await shoot(p, "22-drills");
      await f.getByRole("link", { name: /Mock/ }).click();
      await shoot(p, "23-mock-exam");
      const phone = await s.device({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      for (const [name, to] of [
        ["phone-dashboard", "/"],
        ["phone-lesson", "/c/ccao-f/l/s9"],
        ["phone-library", "/library"],
      ] as const) {
        await ready(phone, to);
        await shoot(phone, name);
      }
      await phone.getByRole("button", { name: "Menu" }).click();
      await phone.waitForTimeout(200);
      await shoot(phone, "phone-menu");
    },
  ].map(f => f()),
);
await s.close();
console.log("Pictures taken");
process.exit(0);
