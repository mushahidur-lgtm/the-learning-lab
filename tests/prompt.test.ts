import assert from "node:assert/strict";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { coursePrompt } from "../src/course-prompt.ts";
import { buildPage, checkCourse } from "../tools/course.ts";
import { smallCourse } from "./support/course.ts";

const skill = readFileSync(new URL("../.claude/skills/add-course/SKILL.md", import.meta.url), "utf8");

test("the course prompt holds the skill without its header, the topic and the link", () => {
  for (const s of [skill.replace(/\r?\n/g, "\n"), skill.replace(/\r?\n/g, "\r\n")]) {
    const p = coursePrompt(s, " AZ-900 ", " https://learn.microsoft.com/az-900 ");
    assert.match(p, /^# /);
    assert.doesNotMatch(p, /name: add-course/);
    assert.match(p, /Make the course for: AZ-900\nOfficial outline: https:\/\/learn\.microsoft\.com\/az-900\n$/);
  }
  assert.match(coursePrompt(skill, "Knots", ""), /Official outline: none given/);
});

test("what the prompt shows as examples makes a course that builds and passes the check", () => {
  const blocks = skill
    .replaceAll("\r\n", "\n")
    .split("```json\n")
    .slice(1)
    .map(b => JSON.parse(b.split("\n```")[0]));
  assert.equal(blocks.length, 2);
  const [course, practice] = blocks,
    more = (q: any, n: number) =>
      Array.from({ length: n }, (_, i) => ({ ...q, id: `${q.id}-${i}`, question: `${q.question} ${i}` })),
    [id] = course.modules[0].lessons.map((l: any) => l.id);
  const dir = smallCourse((c, p, files) => {
      Object.assign(c, course, { modules: [{ ...course.modules[0], weight: [100, 100] }] });
      Object.assign(p, practice, {
        questions: more(practice.questions[0], 3),
        mock: { ...practice.mock, questions: more(practice.mock.questions[0], 40) },
      });
      files[`lessons/${id}.md`] = files["lessons/a.md"];
      delete files["lessons/a.md"];
      delete files["lessons/b.md"];
    }),
    named = join(dir, "..", "az-900");
  renameSync(dir, named);
  writeFileSync(join(named, "index.html"), buildPage(named));
  assert.deepEqual(checkCourse(named), { errors: [], warnings: [] });
});
