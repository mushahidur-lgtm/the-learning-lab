import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { buildPage, checkCourse } from "../tools/course.ts";
import { NASTY, smallCourse } from "./support/course.ts";

const CCAO = fileURLToPath(new URL("../courses/certifications/claude-cert/ccao-f", import.meta.url)),
  text = (...f: string[]) => readFileSync(join(...f), "utf8").replaceAll("\r\n", "\n");
/** Built, so the only complaints are about what was spoiled. */
const checked = (change?: Parameters<typeof smallCourse>[0]) => {
  const dir = smallCourse(change);
  try {
    writeFileSync(join(dir, "index.html"), buildPage(dir));
  } catch {
    /* the check says why */
  }
  return checkCourse(dir);
};
const data = (html: string) =>
  new Function(
    html.slice(html.indexOf("const WEIGHED="), html.indexOf("</script>", html.indexOf("const WEIGHED="))) +
      ";return { WEIGHED, DOM, SK, QB, MQ, DR, MOCK }",
  )();

test("the CCAO-F page in the repository is what its data makes, with the same question ids as the saved results", () => {
  const page = buildPage(CCAO);
  assert.equal(text(CCAO, "index.html"), page);
  const saved = JSON.parse(text(fileURLToPath(new URL("fixtures/ccao-f-saved.json", import.meta.url)))),
    { QB, DR, MOCK } = data(page);
  assert.deepEqual(QB.map((q: any) => q[4]).sort(), Object.keys(saved.P.q).sort());
  assert.deepEqual(DR.map((d: any) => d[0]).sort(), Object.keys(saved.P.drill).sort());
  assert.deepEqual(
    MOCK.map((m: any) => m.slice(0, 4)),
    [
      [20, 34, "Short mock", [3, 4, 3, 4, 3, 3]],
      [60, 103, "Full mock", null],
    ],
  );
});

test("CCAO-F's mock exam has 60 questions of its own, spread like the exam", () => {
  const { QB, MQ, SK, DOM } = data(buildPage(CCAO));
  assert.equal(MQ.length, 60);
  assert.deepEqual(
    DOM.map((_: any, d: number) => MQ.filter((q: any) => SK.find((k: any) => k[0] === q[0])[1] === d).length),
    [9, 12, 9, 11, 9, 10],
  );
  assert.ok(
    SK.every((k: any) => MQ.filter((q: any) => q[0] === k[0]).length >= 2),
    "every lesson has at least two",
  );
  const said = new Set(QB.flatMap((q: any) => [q[1], q[4]]));
  assert.ok(
    MQ.every((q: any) => !said.has(q[1]) && !said.has(q[4])),
    "none is in Practice",
  );
});

test("in CCAO-F the length of an answer doesn't give it away, neither the longest nor the shortest", () => {
  const { questions: bank, mock } = JSON.parse(text(CCAO, "practice.json")),
    size = (q: any) => q.answers.map((a: string) => a.length);
  for (const questions of [bank, mock.questions])
    for (const [name, end] of [
      ["longest", Math.max],
      ["shortest", Math.min],
    ] as const) {
      const n = questions.filter((q: any) => size(q)[0] === end(...size(q))).length;
      assert.ok(
        n <= questions.length * 0.35,
        `the right answer is the ${name}, or tied for it, in ${n} of ${questions.length}`,
      );
    }
  const { errors, warnings } = checkCourse(CCAO);
  assert.deepEqual(errors, []);
  assert.ok(warnings.some(w => /s14.*s15.*s16.*s17/.test(w)));
});

test("a complete course passes, and its page can't be broken by its text", () => {
  assert.deepEqual(checked(), { errors: [], warnings: [] });
  const page = buildPage(smallCourse()),
    { DOM, SK, QB, MQ, MOCK } = data(page);
  assert.equal(page.split("</script>").length, 3);
  assert.doesNotMatch(page, /\{\{|ccao|alert\(1\)<\/script/i);
  assert.equal(
    QB[0][1],
    NASTY.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;"),
  );
  assert.deepEqual(
    [DOM.map((d: any) => [Math.round(d[1]), d[2]]), SK[0][2], QB.length, MQ.length, MOCK[0][3]],
    [
      [
        [43, "40–45%"],
        [58, "55–60%"],
      ].map(([n, l]) => [n, l]),
      "Tie &lt;it&gt;",
      6,
      4,
      null,
    ],
  );
  assert.match(SK[0][3], /<li>One <code>code<\/code><\/li>/);
});

test("a course without published weights doesn't claim to have any", () => {
  const page = buildPage(
      smallCourse(c => {
        for (const m of c.modules) delete m.weight;
      }),
    ),
    { DOM, WEIGHED } = data(page);
  assert.deepEqual(
    [DOM.map((d: any) => d.slice(1)), WEIGHED],
    [
      [
        [50, ""],
        [50, ""],
      ],
      false,
    ],
  );
  assert.match(page, /<h2>Two modules<\/h2>/);
  assert.doesNotMatch(page, /weighted like the exam|domains by weight/);
  for (const s of ["spread by domain weight", "heaviest domains"])
    assert.match(page, new RegExp(`WEIGHED\\?"[^"]*${s}`), s);
});

test("no course in the repository has something to fix", () => {
  const root = new URL("../courses/", import.meta.url),
    dirs = (readdirSync(root, { recursive: true }) as string[])
      .filter(f => f.endsWith("course.json"))
      .map(f => dirname(join(fileURLToPath(root), f)));
  assert.ok(dirs.length >= 11);
  assert.deepEqual(
    dirs.filter(d => checkCourse(d).errors.length).map(d => basename(d)),
    [],
  );
});

test("each mistake is found and explained in plain words", () => {
  const cases: [RegExp, Parameters<typeof smallCourse>[0]][] = [
    [
      /course\.json.*isn't valid JSON/,
      (_c, _p, f) => {
        f["course.json"] = "{ no";
      },
    ],
    [
      /"a" twice/,
      c => {
        c.modules[1].lessons[0].id = "a";
      },
    ],
    [
      /id "b 1"/,
      c => {
        c.modules[1].lessons[0].id = "b 1";
      },
    ],
    [
      /lessons\/b\.md/,
      (_c, _p, f) => {
        delete f["lessons/b.md"];
      },
    ],
    [
      /weights.*add up to 60 to 65/,
      c => {
        c.modules[1].weight = [20, 20];
      },
    ],
    [
      /"Ropes".*no weight/,
      c => {
        delete c.modules[1].weight;
      },
    ],
    [
      /weight of "Ropes"/,
      c => {
        c.modules[1].weight = [60, 55];
      },
    ],
    [
      /source.*link/,
      c => {
        c.source.url = "http://example.test";
      },
    ],
    [
      /source.*date/,
      c => {
        c.source.checked = "yesterday";
      },
    ],
    [
      /source/,
      c => {
        delete c.source;
      },
    ],
    [
      /type.*interactive/,
      c => {
        c.type = "standard";
      },
    ],
    [
      /practice\.json/,
      (_c, p) => {
        p.none = true;
      },
    ],
    [
      /"a-1" twice/,
      (_c, p) => {
        p.mock.questions[0].id = "a-1";
      },
    ],
    [
      /a-2.*four answers/,
      (_c, p) => {
        p.questions[1].answers.pop();
      },
    ],
    [
      /a-2.*the same/,
      (_c, p) => {
        p.questions[1].answers[2] = p.questions[1].answers[0];
      },
    ],
    [
      /a-2.*why/,
      (_c, p) => {
        p.questions[1].why = " ";
      },
    ],
    [
      /a-2.*lesson "zz"/,
      (_c, p) => {
        p.questions[1].lesson = "zz";
      },
    ],
    [
      /fewer than three.*b/,
      (_c, p) => {
        p.questions = p.questions.slice(0, 4);
      },
    ],
    [
      /no practice questions.*b/,
      (_c, p) => {
        p.questions = p.questions.slice(0, 3);
      },
    ],
    [
      /longest.*Practice.*3 of 6/,
      (_c, p) => {
        for (const q of p.questions.slice(0, 3)) q.answers[0] = "a right answer that is longest";
      },
    ],
    [
      /longest.*mock.*2 of 4/,
      (_c, p) => {
        for (const q of p.mock.questions.slice(0, 2)) q.answers[0] = "a right answer that is longest";
      },
    ],
    [
      /mock.*its own/,
      (_c, p) => {
        delete p.mock.questions;
      },
    ],
    [
      /also in Practice/,
      (_c, p) => {
        p.mock.questions[0].question = p.questions[1].question;
      },
    ],
    [
      /"Mock" asks 9/,
      (_c, p) => {
        p.mock.exams[0].questions = 9;
      },
    ],
    [
      /course\.json.*"mock"/,
      c => {
        c.mock[0].minutes = 9;
      },
    ],
    [
      /course\.json.*"mock"/,
      c => {
        delete c.mock;
      },
    ],
    [
      /drill/,
      (_c, p) => {
        p.drills.sets = [];
      },
    ],
    [
      /Sort.*"Maybe"/,
      (_c, p) => {
        p.drills.sets[0].items[0].answer = "Maybe";
      },
    ],
    [
      /Worked example/,
      (_c, _p, f) => {
        f["lessons/a.md"] = f["lessons/a.md"].replace("## Worked example", "Example");
      },
    ],
  ];
  for (const [why, spoil] of cases) {
    const { errors } = checked(spoil);
    assert.ok(
      errors.some(e => why.test(e)),
      `${why} isn't in ${JSON.stringify(errors)}`,
    );
  }
  assert.match(
    checked((_c, _p, f) => {
      f["lessons/a.md"] = f["lessons/a.md"].replace(/word /g, "");
    }).warnings.join(),
    /300 to 600.*a/,
  );
  const old = smallCourse();
  writeFileSync(join(old, "index.html"), "old");
  assert.match(checkCourse(old).errors.join(), /course:build/);
});
