// A small complete course on disk, with text that would break a careless page. `change` can spoil it before it is written.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const NASTY = `Is "a < b && c" fine in <b>JS</b>? $& $' </script><script>alert(1)</script>`;
export function smallCourse(change: (c: any, p: any, files: Record<string, string>) => void = () => {}) {
  const lesson = (n: number) =>
    `Lesson ${n} in short.\n\n## What to know\n\n- One \`code\`\n- Two\n\n## Worked example\n\nHere.\n\n## How to decide\n\n> Pick the *first*.\n\n## Common trap\n\nHaste.\n\n## Try it\n\nDo it. ${"word ".repeat(300)}`;
  const c: any = {
    format: 1,
    id: "tiny",
    code: "TINY",
    title: "Tiny & small",
    description: "A small course.",
    type: "interactive",
    entry: "index.html",
    entryLabel: "Practice",
    source: { label: "Guide", url: "https://example.test/guide", official: true, checked: "2026-12-30" },
    mock: [{ name: "Mock", minutes: 8 }],
    modules: [
      {
        id: "m1",
        title: "Knots & bends",
        weight: [40, 45],
        lessons: [{ id: "a", title: "Tie <it>", file: "lessons/a.md" }],
      },
      { id: "m2", title: "Ropes", weight: [55, 60], lessons: [{ id: "b", title: "Rope", file: "lessons/b.md" }] },
    ],
  };
  const q = (id: string, l: string, question: string, right = "right one") => ({
    id,
    lesson: l,
    question,
    answers: [right, "a wrong one here", "another wrong one", "wrong as well"],
    why: "Because.",
  });
  const p: any = {
    intro: "Learn & practise.",
    questions: ["a", "b"].flatMap(l =>
      [1, 2, 3].map(n => q(`${l}-${n}`, l, l === "a" && n === 1 ? NASTY : `Question ${n} on ${l}?`)),
    ),
    drills: {
      sets: [
        {
          id: "sort",
          title: "Sort",
          about: "Sort these.",
          groups: ["Yes", "No"],
          items: [
            { text: "One", answer: "Yes", why: "It is." },
            { text: "Two", answer: "No", why: "It isn't." },
          ],
        },
      ],
    },
    mock: {
      exams: [{ name: "Mock", questions: 4, minutes: 8 }],
      questions: ["a", "b"].flatMap(l => [1, 2].map(n => q(`${l}-mock-${n}`, l, `Mock question ${n} on ${l}?`))),
    },
    about: { title: "The exam", facts: [["4", "questions"]], notes: ["Note."], smallPrint: "Independent study aid." },
  };
  const files: Record<string, string> = {
    "README.md": "Study guide.",
    "lessons/a.md": lesson(1),
    "lessons/b.md": lesson(2),
  };
  change(c, p, files);
  const dir = join(mkdtempSync(join(tmpdir(), "lab-course-")), "tiny");
  for (const [f, s] of Object.entries({
    "course.json": JSON.stringify(c),
    ...(!p.none && { "practice.json": JSON.stringify(p) }),
    ...files,
  })) {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    writeFileSync(join(dir, f), s);
  }
  return dir;
}
