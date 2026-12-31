import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseQuiz, readPackage } from "../src/model.ts";
import { coursePrompt } from "../src/course-prompt.ts";

const skill = readFileSync(new URL("../.claude/skills/add-course/SKILL.md", import.meta.url), "utf8");

test("the course prompt holds the skill without its header, the topic and the link", () => {
  for (const s of [skill.replace(/\r?\n/g, "\n"), skill.replace(/\r?\n/g, "\r\n")]) {
    const p = coursePrompt(s, " AZ-900 ", " https://learn.microsoft.com/az-900 ");
    assert.match(p, /^# /); assert.doesNotMatch(p, /name: add-course/); assert.match(p, /Make the course for: AZ-900\nOfficial outline: https:\/\/learn\.microsoft\.com\/az-900\n$/);
  }
  assert.match(coursePrompt(skill, "Knots", ""), /Official outline: none given/);
});

test("what the prompt shows as an example is a course the app can import", () => {
  const block = (kind: string) => skill.replaceAll("\r\n", "\n").split("```" + kind + "\n")[1].split("\n```")[0];
  const raw = JSON.parse(block("json")), files = new Set(["course.json", "README.md", ...raw.modules.flatMap((m: any) => m.lessons.map((l: any) => l.file))]);
  const p = readPackage(raw, files); assert.deepEqual([p.slug, p.type, !!p.manifest.source?.url, !!p.manifest.modules[0].weight], ["az-900", "standard", true, true]);
  const [q] = parseQuiz(block("quiz")); assert.deepEqual([q.options.length, q.options.filter(o => o.right).length, q.why.length > 0], [4, 1, true]);
});
