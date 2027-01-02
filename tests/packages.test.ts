import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { net, owner, pg, rows, signIn, store, wipe } from "./support/app.ts";
const { findPackages, importPackages, previewImport, switchVersion } = await import("../src/packages.ts");

const me = { id: owner },
  when = "2026-12-01T10:00:00Z",
  quiet = () => {};
beforeEach(async () => {
  await wipe();
  await signIn(me);
});
const cat = async (title: string, parent: string | null, gone = false) => {
  const id = randomUUID();
  await pg.as(me, q =>
    q("insert into public.categories (id, title, parent_id, position, deleted_at) values ($1, $2, $3, 1, $4)", [
      id,
      title,
      parent,
      gone ? when : null,
    ]),
  );
  return id;
};
type L = { id: string; title?: string; text?: string };
/** A chosen folder with one package in it, read the way the app reads it. */
async function pack(
  lessons: L[],
  {
    slug = "sql",
    title = "SQL",
    place = true,
    extra = {} as Record<string, string>,
    more = {} as Record<string, unknown>,
  } = {},
) {
  const course = {
    format: 1,
    id: slug,
    code: slug.toUpperCase(),
    title,
    description: "",
    type: "standard",
    modules: [
      {
        id: "m",
        title: "M",
        lessons: lessons.map(l => ({
          id: l.id,
          title: l.title ?? l.id,
          ...(l.text !== undefined && { file: `lessons/${l.id}.md` }),
        })),
      },
    ],
    ...more,
  };
  const files = {
    [`x/${slug}/course.json`]: JSON.stringify(course),
    ...(place && {
      "x/library.json": JSON.stringify([{ title: "Data", children: [{ title: "Databases", courses: [slug] }] }]),
    }),
    ...Object.fromEntries(
      lessons.filter(l => l.text !== undefined).map(l => [`x/${slug}/lessons/${l.id}.md`, l.text!]),
    ),
    ...Object.fromEntries(Object.entries(extra).map(([p, s]) => [`x/${slug}/${p}`, s])),
  };
  const { found, problems } = await findPackages(
    Object.entries(files).map(([path, s]) => ({ path, blob: new Blob([s]) })),
  );
  assert.deepEqual(problems, []);
  return found;
}
const text = async (slug: string, path: string) =>
  (await store.getFile((await rows("courses")).find(c => c.slug === slug).id, path)).text();
const V1 = [
    { id: "a", text: "one" },
    { id: "b", text: "two" },
    { id: "c", text: "three" },
  ],
  V2 = [
    { id: "a", text: "ONE" },
    { id: "b", text: "two" },
    { id: "d", text: "four" },
  ];
const study = async () => {
  const [c] = await rows("courses");
  await pg.as(me, async q => {
    for (const l of ["a", "c"]) {
      await q("insert into public.notes (course_id, lesson_id, body) values ($1, $2, 'my words')", [c.id, l]);
      await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, $2)", [c.id, l]);
    }
    await q('insert into public.course_state (course_id, state, revision) values ($1, \'{"P":{"q":{}}}\', 4)', [c.id]);
  });
};
const studied = async () => [await rows("notes"), await rows("lesson_progress"), await rows("course_state")];

test("importing again moves a course out of a removed category, to the live one library.json names", async () => {
  const t = await cat("Data", null),
    gone = await cat("Databases", t, true);
  await importPackages(await pack(V1), undefined, quiet);
  await pg.as(me, async q => {
    await q("update public.courses set category_id = $1", [gone]);
  });
  await signIn(me);
  const [change] = await previewImport(await pack(V1));
  assert.deepEqual([change.is, change.back], ["update", true]);
  await importPackages(await pack(V1), "other", quiet);
  const [c] = await rows("courses"),
    sub = (await rows("categories")).find(x => x.id === c.category_id);
  assert.deepEqual([sub.title, sub.deleted_at, sub.parent_id], ["Databases", null, t]);
});

test("importing again shows a course whose parent category was removed", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  await pg.as(me, q => q("update public.categories set deleted_at = now() where parent_id is null"));
  await signIn(me);
  await importPackages(await pack(V1), undefined, quiet);
  const cats = await rows("categories"),
    sub = cats.find(x => x.id === (store.snapshot().courses[0] as any).category_id),
    top = cats.find(x => x.id === sub.parent_id);
  assert.deepEqual([sub.deleted_at, top.deleted_at, top.title], [null, null, "Data"]);
});

test("the first course in an empty library gets the category it was given by name, and the preview says one is needed", async () => {
  const p = await pack(V1, { place: false });
  assert.deepEqual(
    [(await previewImport(p))[0].homeless, (await previewImport(await pack(V1)))[0].homeless],
    [true, false],
  );
  assert.deepEqual(await importPackages(p, { category: "Certifications", subcategory: "My courses" }, quiet), ["sql"]);
  const cats = await rows("categories"),
    sub = cats.find(c => c.title === "My courses");
  assert.deepEqual(
    [cats.length, sub.parent_id, (await rows("courses"))[0].category_id],
    [2, cats.find(c => c.title === "Certifications").id, sub.id],
  );
  assert.equal((await previewImport(await pack(V2, { place: false })))[0].homeless, false); // it already has a place
});

test("without library.json, a course goes to the chosen category, and is refused before any upload when there is none", async () => {
  const t = await cat("Data", null),
    pick = await cat("Other", t);
  await signIn(me);
  const p = await pack(V1, { place: false });
  await assert.rejects(importPackages(p, undefined, quiet), /Choose a category for SQL/);
  assert.equal(pg.files.size, 0);
  await importPackages(p, pick, quiet);
  assert.equal((await rows("courses"))[0].category_id, pick);
});

test("importing again leaves a visible course where the owner put it", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  const mine = await cat("Mine", (await rows("categories")).find(c => !c.parent_id).id);
  await pg.as(me, q => q("update public.courses set category_id = $1, position = 7", [mine]));
  await signIn(me);
  await importPackages(await pack(V2), undefined, quiet);
  const [c] = await rows("courses");
  assert.deepEqual([c.category_id, c.position], [mine, 7]);
});

test("the preview names what is new, changed, taken out and edited in the app, and changes nothing", async () => {
  await importPackages(await pack([...V1, { id: "e", text: "five" }, { id: "f", text: "six" }]), undefined, quiet);
  await study();
  const [c] = await rows("courses");
  await store.putFile(c.id, "lessons/b.md", new Blob(["my own words"]));
  const before = [await rows("courses"), [...pg.files.keys()]];
  const [x, y] = [
    ...(await previewImport(await pack([...V2, { id: "e", text: "five", title: "New name" }, { id: "f" }]))),
    ...(await previewImport(await pack(V1, { slug: "new" }))),
  ];
  assert.deepEqual(
    [x.is, x.added, x.changed, x.edited, x.textLost],
    ["update", ["d"], ["a", "New name"], ["b"], ["f"]],
  );
  assert.deepEqual(x.removed, [{ title: "c", kept: "a note, a finished mark" }]);
  assert.deepEqual([y.is, y.added], ["new", ["a", "b", "c"]]);
  assert.deepEqual([await rows("courses"), [...pg.files.keys()]], before);
});

test("the preview names every other part that changes, so its list is never empty", async () => {
  const page = { type: "interactive", entry: "index.html" },
    files = { "index.html": "<p>One</p>", "README.md": "Guide" };
  await importPackages(await pack(V1, { more: page, extra: files }), undefined, quiet);
  const named = async (o: Parameters<typeof pack>[1]) =>
    (await previewImport(await pack(V1, { more: page, extra: files, ...o })))[0].details;
  const lessons = V1.map(l => ({ id: l.id, title: l.id, file: `lessons/${l.id}.md` }));
  assert.deepEqual(await named({}), []);
  assert.deepEqual(await named({ extra: { ...files, "index.html": "<p>Two</p>", "practice.json": "{}" } }), [
    "Practice page",
  ]);
  assert.deepEqual(await named({ more: { ...page, mock: [{ name: "Full", minutes: 60 }] } }), [
    "Mock exams in the study plan",
  ]);
  assert.deepEqual(await named({ title: "SQL 2" }), ["Title, code or description"]);
  assert.deepEqual(await named({ more: { ...page, modules: [{ id: "m", title: "M", weight: [5, 10], lessons }] } }), [
    "Modules, exam weights or the order of lessons",
  ]);
  assert.deepEqual(await named({ more: { ...page, objectives: ["Know it"] } }), ["Objectives or prerequisites"]);
  assert.deepEqual(
    await named({ more: { ...page, source: { label: "Guide", official: true, checked: "2026-12-30" } } }),
    ["Outline source or text check"],
  );
  assert.deepEqual(await named({ extra: { ...files, "README.md": "New", "img/a.png": "x" } }), [
    "Study guide",
    "Other files: img/a.png",
  ]);
  // The owner's own words in the study guide would be replaced too
  await store.putFile((await rows("courses"))[0].id, "README.md", new Blob(["my guide"]));
  assert.deepEqual(await named({}), ["Study guide, which you edited in the app"]);
  assert.deepEqual(
    (
      await previewImport(
        await pack([...V1, { id: "d", text: "four" }], { more: page, extra: { "index.html": files["index.html"] } }),
      )
    )[0].details,
    [],
    "a new lesson isn't named twice",
  );
});

test("the same package again is unchanged, and a new study guide or title alone is an update", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  const is = async (p: ReturnType<typeof pack>) => {
    const [c] = await previewImport(await p);
    return [c.is, c.details];
  };
  assert.deepEqual(
    [
      await is(pack(V1)),
      await is(pack(V1, { title: "SQL 2" })),
      await is(pack(V1, { extra: { "README.md": "Guide" } })),
    ],
    [
      ["same", []],
      ["update", ["Title, code or description"]],
      ["update", ["Study guide"]],
    ],
  );
});

test("an update keeps progress, notes, practice, the guide written here and the version before it", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  await study();
  const before = await studied(),
    [c] = await rows("courses");
  await store.putFile(c.id, "README.md", new Blob(["my guide"]));
  await importPackages(await pack(V2, { title: "SQL 2" }), undefined, quiet);
  assert.deepEqual(await studied(), before);
  assert.deepEqual(
    [await text("sql", "lessons/a.md"), await text("sql", "README.md"), (await rows("courses"))[0].content_version],
    ["ONE", "my guide", 2],
  );
  assert.deepEqual(
    store.peek().data!.versions.map(v => [v.version, v.title, v.lessons]),
    [[1, "SQL", 3]],
  );
  // And back again, and forward
  await switchVersion(c.id, 1);
  assert.deepEqual(
    [
      await text("sql", "lessons/a.md"),
      await text("sql", "lessons/c.md"),
      (await rows("courses"))[0].title,
      store.peek().data!.versions[0].version,
    ],
    ["one", "three", "SQL", 2],
  );
  await switchVersion(c.id, 2);
  assert.equal(await text("sql", "lessons/a.md"), "ONE");
  assert.deepEqual(await studied(), before);
  // A third import doesn't reuse a number
  await switchVersion(c.id, 1);
  await importPackages(await pack([...V2, { id: "z", text: "z" }]), undefined, quiet);
  assert.deepEqual(
    [(await rows("courses"))[0].content_version, store.peek().data!.versions.map(v => v.version)],
    [3, [2, 1]],
  );
  // The list of current files leaves earlier versions out, and deleting for good takes them all
  assert.deepEqual((await store.listFiles(c.id)).sort(), [
    "README.md",
    "lessons/a.md",
    "lessons/b.md",
    "lessons/d.md",
    "lessons/z.md",
  ]);
  await store.clearFiles(c.id);
  assert.equal(pg.files.size, 0);
});

// The ids that each course was published with. Progress hangs on them, so these lists must not change
const PUBLISHED = {
  "ai-901": {
    d1: [
      "describe-principles-of-responsible-ai",
      "identify-ai-model-components-and-configurations",
      "identify-ai-workloads",
    ],
    d2: [
      "implement-generative-ai-apps-and-agents-by-using-foundry",
      "implement-ai-solutions-for-text-and-speech-by-using-foundry",
      "implement-ai-solutions-with-computer-vision-and-image-generation-capabilities-by-using-foundry",
      "implement-ai-solutions-for-information-extraction-by-using-foundry",
    ],
  },
  "ai-103": {
    d1: [
      "choose-the-appropriate-foundry-services-for-generative-ai-and-agents",
      "set-up-ai-solutions-in-foundry",
      "manage-monitor-and-secure-ai-systems",
      "implement-responsible-ai-across-generative-ai-and-agentic-systems",
    ],
    d2: [
      "build-generative-applications-by-using-foundry",
      "build-agents-by-using-foundry",
      "optimize-and-operationalize-generative-ai-systems",
    ],
    d3: [
      "design-and-implement-image-and-video-generation-solutions",
      "design-and-implement-multimodal-understanding-workflows",
      "implement-responsible-ai-for-multimodal-content",
    ],
    d4: ["apply-language-model-text-analysis", "implement-speech-solutions"],
    d5: ["build-retrieval-and-grounding-pipelines", "extract-content-from-documents"],
  },
  "ai-200": {
    d1: ["implement-container-application-hosting", "implement-container-orchestrated-solutions"],
    d2: [
      "develop-ai-solutions-by-using-azure-cosmos-db-for-nosql",
      "develop-ai-solutions-by-using-azure-database-for-postgresql",
      "integrate-azure-managed-redis-in-ai-solutions",
    ],
    d3: ["develop-event-and-message-based-ai-solutions", "develop-and-implement-azure-functions"],
    d4: ["implement-secure-azure-solutions", "monitor-and-troubleshoot-azure-solutions"],
  },
  "ai-300": {
    d1: [
      "create-and-manage-resources-in-a-machine-learning-workspace",
      "create-and-manage-assets-in-a-machine-learning-workspace",
      "implement-iac-for-machine-learning",
    ],
    d2: [
      "orchestrate-model-training",
      "implement-model-registration-and-versioning",
      "deploy-machine-learning-models-for-production-environments",
      "monitor-and-maintain-machine-learning-models-in-production",
    ],
    d3: [
      "implement-foundry-environments-and-platform-configuration",
      "deploy-and-manage-foundation-models-for-production-workloads",
      "implement-prompt-versioning-and-management-with-source-control",
    ],
    d4: [
      "configure-evaluation-and-validation-for-generative-ai-applications-and-agents",
      "implement-observability-for-generative-ai-applications-and-agents",
    ],
    d5: [
      "optimize-retrieval-augmented-generation-rag-performance-and-accuracy",
      "implement-advanced-fine-tuning-and-model-customization",
    ],
  },
  "ab-100": {
    d1: [
      "analyze-requirements-for-ai-powered-business-solutions",
      "design-overall-ai-strategy-for-business-solutions",
      "evaluate-the-costs-and-benefits-of-an-ai-powered-business-solution",
    ],
    d2: [
      "design-ai-and-agents-for-business-solutions",
      "design-extensibility-of-ai-solutions",
      "orchestrate-configuration-for-prebuilt-agents-and-apps",
    ],
    d3: [
      "analyze-monitor-and-tune-ai-powered-business-solutions",
      "manage-the-testing-of-ai-powered-business-solutions",
      "design-the-alm-process-for-ai-powered-business-solutions",
      "design-responsible-ai-security-governance-risk-management-and-compliance",
    ],
  },
  "ccar-f": {
    d1: [
      "agentic-loops-for-autonomous-tasks",
      "coordinator-and-subagent-patterns",
      "subagent-invocation-context-passing-and-spawning",
      "multi-step-workflows-with-enforcement-and-handoff",
      "agent-sdk-hooks-for-interception-and-normalization",
      "task-decomposition-for-complex-workflows",
      "session-state-resumption-and-forking",
    ],
    d2: [
      "tool-descriptions-and-boundaries",
      "structured-error-responses-for-mcp-tools",
      "tool-distribution-and-tool-choice",
      "mcp-servers-in-claude-code-and-agents",
      "built-in-tools",
    ],
    d3: [
      "claude-md-hierarchy-scoping-and-modules",
      "custom-slash-commands-and-skills",
      "path-specific-rules",
      "plan-mode-or-direct-execution",
      "iterative-refinement",
      "claude-code-in-ci-cd-pipelines",
    ],
    d4: [
      "explicit-criteria-for-precision",
      "few-shot-prompting",
      "structured-output-with-tool-use-and-json-schemas",
      "validation-retry-and-feedback-loops",
      "batch-processing",
      "multi-instance-and-multi-pass-review",
    ],
    d5: [
      "preserving-information-in-long-conversations",
      "escalation-and-ambiguity-resolution",
      "error-propagation-across-agents",
      "context-in-large-codebases",
      "human-review-and-confidence-calibration",
      "provenance-and-uncertainty",
    ],
  },
  "ccdv-p": {
    d1: [
      "multi-agent-orchestration",
      "durable-execution-and-state-management",
      "architecture-selection-at-scale",
      "context-and-memory-architecture",
    ],
    d2: [
      "reliability-engineering-for-claude-services",
      "scale-and-throughput-management",
      "production-mcp-and-change-management",
      "retrieval-and-knowledge-grounding-at-scale",
    ],
    d3: ["telemetry-and-instrumentation", "production-monitoring-and-alerting", "trace-analysis-at-scale"],
    d4: ["complex-failure-diagnosis", "incident-response-and-learning-loops"],
    d5: ["evaluation-system-design", "llm-as-judge-engineering", "online-quality-measurement"],
    d6: ["cost-architecture-at-scale", "latency-engineering"],
    d7: [
      "runtime-guardrail-systems",
      "threat-defense-and-adversarial-testing-for-agentic-systems",
      "identity-secrets-and-audit-at-scale",
    ],
    d8: [
      "parallel-agent-orchestration-for-engineering-work",
      "verification-and-ai-code-review-operations",
      "unattended-and-event-driven-agent-operations",
      "organization-wide-coding-agent-configuration",
    ],
  },
};
for (const [slug, ids] of Object.entries(PUBLISHED))
  test(`${slug} goes from lessons only to a course with practice, and keeps all that was done in it`, async () => {
    const all = Object.values(ids).flat(),
      dir = new URL(
        `../courses/certifications/${slug.startsWith("cc") ? "claude-cert" : "microsoft-cert"}/${slug}/`,
        import.meta.url,
      ),
      library = {
        path: "x/library.json",
        blob: new Blob([`[{"title":"C","children":[{"title":"M","courses":["${slug}"]}]}]`]),
      },
      take = async (files: { path: string; blob: Blob }[]) => {
        const { found, problems } = await findPackages([...files, library]);
        assert.deepEqual(problems, []);
        await importPackages(found, undefined, quiet);
      };
    const before = {
      format: 1,
      id: slug,
      code: slug.toUpperCase(),
      title: slug,
      type: "standard",
      modules: Object.entries(ids).map(([id, ls]) => ({
        id,
        title: id,
        lessons: ls.map(l => ({ id: l, title: l, file: `lessons/${l}.md` })),
      })),
    };
    await take([
      { path: `x/${slug}/course.json`, blob: new Blob([JSON.stringify(before)]) },
      ...all.map(l => ({ path: `x/${slug}/lessons/${l}.md`, blob: new Blob(["old text"]) })),
    ]);
    const [c] = await rows("courses");
    assert.equal(c.type, "standard");
    await pg.as(me, async q => {
      for (const l of all) {
        await q("insert into public.lesson_progress (course_id, lesson_id) values ($1, $2)", [c.id, l]);
        await q("insert into public.notes (course_id, lesson_id, body) values ($1, $2, 'my words')", [c.id, l]);
        await q(
          "insert into public.reviews (course_id, lesson_id, due_on, step, rating) values ($1, $2, '2027-02-01', 1, 'knew')",
          [c.id, l],
        );
      }
      await q("insert into public.course_state (course_id, at_lesson) values ($1, $2)", [c.id, all[3]]);
    });
    const kept = async () => [
        await rows("lesson_progress"),
        await rows("notes"),
        await rows("reviews"),
        await rows("course_state"),
      ],
      was = await kept();
    await take(
      (readdirSync(dir, { recursive: true }) as string[])
        .map(p => p.replaceAll("\\", "/"))
        .filter(p => /\.\w+$/.test(p))
        .map(p => ({ path: `x/${slug}/${p}`, blob: new Blob([new Uint8Array(readFileSync(new URL(p, dir)))]) })),
    );
    const [now] = await rows("courses");
    assert.deepEqual([now.id, now.type, now.manifest.entry], [c.id, "interactive", "index.html"]);
    assert.deepEqual(
      now.manifest.modules.map((m: any) => [m.id, m.lessons.map((l: any) => l.id)]),
      Object.entries(ids),
    );
    assert.deepEqual(await kept(), was);
    assert.match(await text(slug, `lessons/${all[0]}.md`), /## Worked example/);
  });

test("a failed upload leaves every course as it was, with no files left over", async () => {
  await importPackages([...(await pack(V1)), ...(await pack(V1, { slug: "two" }))], undefined, quiet);
  await study();
  const before = [await rows("courses"), await studied(), [...pg.files.keys()].sort()];
  net.uploads = 4;
  await assert.rejects(
    importPackages([...(await pack(V2)), ...(await pack(V2, { slug: "two" }))], undefined, quiet),
    /Nothing was imported/,
  );
  assert.deepEqual([await rows("courses"), await studied(), [...pg.files.keys()].sort()], before);
  assert.equal(await text("sql", "lessons/a.md"), "one");
});

test("when one course can't be saved, none of them changes", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  const files = pg.files.size,
    [before] = await rows("courses");
  const bad = await pack(V1, { slug: "two" });
  bad[0].type = "broken" as any;
  await assert.rejects(importPackages([...(await pack(V2)), ...bad], undefined, quiet), /nothing was changed/);
  assert.deepEqual(
    [await rows("courses"), pg.files.size, (await rows("course_versions")).length],
    [[before], files, 0],
  );
});

test("two devices importing at once: the second is told, and nothing is lost", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  const late = await pack(V2),
    step = async () => {};
  let hit = false;
  await assert.rejects(
    importPackages(late, undefined, t => {
      if (!hit && t.startsWith("Switching")) {
        hit = true;
        void pg.pg.exec("update public.courses set content_version = 2");
      }
      void step;
    }),
    /changed somewhere else/,
  );
  assert.equal(await text("sql", "lessons/a.md"), "one");
});

test("when only the reply is lost, the import still counts and its files stay", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  net.loseReply = "import_courses";
  await importPackages(await pack(V2), undefined, quiet);
  assert.equal(await text("sql", "lessons/a.md"), "ONE");
});

test("the courses folder imports whole, and importing it again finds nothing to do", async () => {
  const root = new URL("../courses/", import.meta.url);
  const entries = (readdirSync(root, { recursive: true }) as string[])
    .map(f => f.replaceAll("\\", "/"))
    .filter(f => /\.\w+$/.test(f))
    .map(path => ({ path: "courses/" + path, blob: new Blob([readFileSync(new URL(path, root))]) }));
  const { found, problems } = await findPackages(entries);
  assert.deepEqual(problems, []);
  await importPackages(found, undefined, quiet);
  const cats = await rows("categories"),
    at = (slug: string) =>
      cats.find(x => x.id === store.snapshot().courses.find((c: any) => c.slug === slug).category_id).title;
  assert.deepEqual(
    [(await rows("courses")).length, at("ai-103"), at("udemy-picks")],
    [11, "Microsoft Cert", "Udemy Courses"],
  );
  assert.ok((await previewImport(found)).every(c => c.is === "same"));
});

test("files a course can't hold are named and left out, and the computer's own files are passed over", async () => {
  await cat("Data", null);
  const course = {
    format: 1,
    id: "sql",
    code: "SQL",
    title: "SQL",
    modules: [{ id: "m", title: "M", lessons: [{ id: "a", title: "A", file: "a.md" }] }],
  };
  const { found, problems } = await findPackages(
    Object.entries({
      "x/library.json": JSON.stringify([{ title: "Data", children: [{ title: "Databases", courses: ["sql"] }] }]),
      "x/sql/course.json": JSON.stringify(course),
      "x/sql/a.md": "one",
      "x/sql/run.exe": "x",
      "x/sql/50%.md": "x",
      "x/sql/.DS_Store": "x",
      "x/sql/img/Thumbs.db": "x",
    }).map(([path, s]) => ({ path, blob: new Blob([s]) })),
  );
  assert.deepEqual(
    problems.map(p => p.split(":")[0]),
    ["x/sql/run.exe", "x/sql/50%.md"],
  );
  await importPackages(found, undefined, quiet);
  assert.deepEqual(await store.listFiles((await rows("courses"))[0].id), ["a.md"]);
});

test("a course with more than a thousand files in one folder is listed whole", async () => {
  await importPackages(await pack(V1), undefined, quiet);
  const [c] = await rows("courses");
  await pg.pg.query(
    "insert into storage.objects select 'courses', $1 || lpad(n::text, 5, '0') || '.png' from generate_series(1, 1001) n",
    [`${owner}/${c.id}/img/`],
  );
  assert.equal((await store.listFiles(c.id)).filter(f => f.startsWith("img/")).length, 1001);
});
