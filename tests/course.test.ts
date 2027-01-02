import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { buildPage, checkCourse, checkLibrary } from "../tools/course.ts";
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

for (const { slug, each, split, mocks, folder = "microsoft-cert", eachMock = 2 } of [
  {
    slug: "ai-901",
    each: 8,
    split: [17, 23],
    mocks: [
      [20, 22, "Short mock", [9, 11]],
      [40, 45, "Full mock", null],
    ],
  },
  {
    slug: "ai-103",
    each: 6,
    split: [14, 17, 7, 6, 6],
    mocks: [
      [25, 50, "Short mock", [7, 9, 3, 3, 3]],
      [50, 100, "Full mock", null],
    ],
  },
  {
    slug: "ai-200",
    each: 7,
    split: [12, 14, 12, 12],
    mocks: [
      [25, 60, "Short mock", [6, 7, 6, 6]],
      [50, 120, "Full mock", null],
    ],
  },
  {
    slug: "ai-300",
    each: 6,
    split: [9, 15, 12, 7, 7],
    mocks: [
      [25, 60, "Short mock", [5, 8, 6, 3, 3]],
      [50, 120, "Full mock", null],
    ],
  },
  {
    slug: "ab-100",
    each: 6,
    split: [20, 18, 12],
    mocks: [
      [25, 60, "Short mock", [10, 9, 6]],
      [50, 120, "Full mock", null],
    ],
  },
  {
    slug: "ccar-f",
    folder: "claude-cert",
    each: 5,
    eachMock: 1,
    split: [16, 11, 12, 12, 9],
    mocks: [
      [30, 60, "Short mock", [8, 5, 6, 6, 5]],
      [60, 120, "Full mock", null],
    ],
  },
  {
    slug: "ccdv-p",
    folder: "claude-cert",
    each: 5,
    eachMock: 1,
    split: [10, 12, 7, 6, 7, 5, 7, 6],
    mocks: [
      [20, 34, "Short mock", [4, 4, 2, 2, 2, 2, 2, 2]],
      [60, 103, "Full mock", null],
    ],
  },
])
  test(`${slug}: the mock exams follow the exam weights with their own questions, and every lesson has enough practice`, () => {
    const dir = fileURLToPath(new URL(`../courses/certifications/${folder}/${slug}`, import.meta.url)),
      page = buildPage(dir),
      { QB, MQ, SK, DOM, MOCK } = data(page),
      count = (qs: any[], lesson: string) => qs.filter(q => q[0] === lesson).length;
    assert.equal(text(dir, "index.html"), page);
    assert.deepEqual(
      DOM.map((_: any, d: number) => MQ.filter((q: any) => SK.find((k: any) => k[0] === q[0])[1] === d).length),
      split,
    );
    assert.deepEqual(
      MOCK.map((m: any) => m.slice(0, 4)),
      mocks,
    );
    assert.ok(SK.every((k: any) => count(QB, k[0]) >= each && count(MQ, k[0]) >= eachMock));
    const said = new Set(QB.flatMap((q: any) => [q[1], q[4]]));
    assert.ok(MQ.every((q: any) => !said.has(q[1]) && !said.has(q[4])));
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

test("no course in the repository has something to fix, and library.json names them all", () => {
  const all = checkLibrary(fileURLToPath(new URL("../courses", import.meta.url)));
  assert.ok(all.length >= 12, "library.json and eleven courses");
  assert.deepEqual(
    all.filter(c => c.errors.length),
    [],
  );
});

/** A courses folder with one good course in it, and library.json as given. */
const library = (ids: unknown, change?: Parameters<typeof smallCourse>[0]) => {
  const dir = smallCourse(change),
    root = dirname(dir);
  try {
    writeFileSync(join(dir, "index.html"), buildPage(dir));
  } catch {
    /* the check says why */
  }
  writeFileSync(
    join(root, "library.json"),
    typeof ids === "string"
      ? ids
      : JSON.stringify([{ id: "c", title: "C", children: [{ id: "s", title: "S", courses: ids }] }]),
  );
  return root;
};
const wrong = (root: string) =>
  checkLibrary(root)
    .flatMap(c => c.errors.map(e => `${c.name}: ${e}`))
    .join("\n");

test("library.json and the folders have to agree", () => {
  assert.equal(wrong(library(["tiny"])), "");
  assert.match(wrong(library("{ no")), /^library\.json: .*isn't valid JSON/);
  for (const shape of [
    "{}",
    "[]",
    '[{"id":"c","title":"C"}]',
    '[{"id":"c","title":"C","children":[{"id":"s","title":"S"}]}]',
  ])
    assert.match(wrong(library(shape)), /^library\.json: .*children.*courses/, shape);
  assert.match(wrong(library(["tiny", "gone"])), /^library\.json: .*"gone".*no folder/);
  assert.match(wrong(library(["tiny", "tiny"])), /^library\.json: .*"tiny" twice/);
  assert.match(wrong(library(["tiny", 7])), /^library\.json: .*7/);
  // "s" is a category's id, which isn't the same as a course's
  assert.match(
    wrong(
      library([], c => {
        c.id = "s";
      }),
    ),
    /library\.json doesn't name "s"/,
  );
  const twice = library(["tiny"]);
  cpSync(join(twice, "tiny"), join(twice, "more", "tiny"), { recursive: true });
  assert.match(wrong(twice), /"tiny" is the id of 2 folders/);
});

test("one broken course doesn't hide what is wrong with another", () => {
  const root = library(["tiny", "other", "odd"]),
    other = smallCourse((c, p) => {
      c.id = "other";
      p.questions[1].why = "";
    }),
    write = (id: string, text: string) => {
      mkdirSync(join(root, id));
      writeFileSync(join(root, id, "course.json"), text);
    };
  cpSync(other, join(root, "other"), { recursive: true });
  write("odd", "null");
  const said = wrong(root);
  assert.match(said, /^other: practice\.json: Question a-2 .*why/m);
  assert.match(said, /^odd: course\.json/m);
});

test("an older course is only warned about what the newer rules ask, and library.json says which are older", () => {
  const root = library("", (_c, _p, f) => {
      delete f["README.md"];
    }),
    groups = (more: object) =>
      JSON.stringify([{ id: "c", title: "C", children: [{ id: "s", title: "S", courses: ["tiny"], ...more }] }]);
  writeFileSync(join(root, "library.json"), groups({}));
  assert.match(wrong(root), /README\.md/);
  writeFileSync(join(root, "library.json"), groups({ older: ["tiny"] }));
  assert.equal(wrong(root), "");
  assert.match(
    checkLibrary(root)
      .flatMap(c => c.warnings)
      .join(),
    /README\.md/,
  );
  writeFileSync(join(root, "library.json"), groups({ older: ["gone"] }));
  assert.match(wrong(root), /library\.json: .*older.*"gone"/);
});

test("the command that publishing waits for fails when a course is broken, and names the course and the file", () => {
  const run = (root: string) =>
    spawnSync(process.execPath, [fileURLToPath(new URL("../tools/course.ts", import.meta.url)), "check", root], {
      encoding: "utf8",
    });
  const good = run(library(["tiny"]));
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /tiny: every check passed/);
  const bad = run(
    library(["tiny"], (_c, p) => {
      p.questions[1].lesson = "zz";
    }),
  );
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /tiny: 2 problems[^]*practice\.json: Question a-2/);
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
      /course\.json.*"format": 1/,
      c => {
        c.format = 2;
      },
    ],
    [
      /course\.json.*"type".*"interactiv"/,
      c => {
        c.type = "interactiv";
      },
    ],
    [
      /course\.json.*"Ropes" has no lessons/,
      c => {
        c.modules[1].lessons = [];
      },
    ],
    [
      /course\.json.*600 minutes/,
      (c, p) => {
        c.mock[0].minutes = p.mock.exams[0].minutes = 700;
      },
    ],
    [
      /lessons\/a\.md shows the picture "\.\.\/gone\.png"/,
      (_c, _p, f) => {
        f["lessons/a.md"] += "\n\n![A knot](../gone.png)";
      },
    ],
    [
      /README\.md links to "lessons\/b\.md"/,
      (_c, _p, f) => {
        f["README.md"] += " See [the next lesson](lessons/b.md).";
      },
    ],
    [
      /lessons\/b\.md links to "#nowhere"/,
      (_c, _p, f) => {
        f["lessons/b.md"] += "\n\n[Up](#nowhere)";
      },
    ],
    [
      /notes\.docx can't be imported/,
      (_c, _p, f) => {
        f["notes.docx"] = "x";
      },
    ],
    [
      /practice\.json: The drill "Sort"/,
      (_c, p) => {
        p.drills.sets[0].groups = ["Yes"];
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

test("links and pictures that work are left alone, and a very large file gets a remark", () => {
  const { errors, warnings } = checked((_c, _p, f) => {
    f["pictures/a knot.png"] = "x".repeat(2e6 + 1);
    f["lessons/a.md"] +=
      "\n\n![A knot](../pictures/a%20knot.png) [Up](#h-common-trap) [Guide](https://example.test) `[not](a-link.md)`\n\n```text\n[nor](this.md)\n```";
  });
  assert.deepEqual(errors, []);
  assert.match(warnings.join(), /pictures\/a knot\.png is 2 MB/);
});
