import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { net, owner, pg, rows, signIn, store, wipe } from "./support/app.ts";
const { makeBackup, previewRestore, runRestore } = await import("../src/restore.ts"),
  { readBackup } = await import("../src/backup.ts"),
  { unzip, zip } = await import("../src/zip.ts"),
  { findPackages, importPackages } = await import("../src/packages.ts"),
  { lock, unlock } = await import("../src/lock.ts");

const other = await pg.addUser(randomUUID()),
  me = { id: owner },
  them = { id: other },
  enc = new TextEncoder(),
  when = "2026-12-01T10:00:00.000Z";
const TABLES = [
  "categories",
  "courses",
  "lesson_progress",
  "course_state",
  "notes",
  "bookmarks",
  "udemy_courses",
  "udemy_links",
  "paths",
  "path_courses",
  "objectives",
  "study_sessions",
  "reviews",
];
const practice = {
  P: {
    q: { "l1-1": [2, 1, 1, 1764583200000] },
    read: { l1: 1764583200000 },
    mocks: [{ t: 1764583200000, n: 30, r: 21 }],
  },
  X: { dr: { id: "d" } },
};
const manifest = (p: string, extra = {}) => ({
  modules: [
    {
      id: "m1",
      title: "One",
      weight: [40, 45],
      lessons: [
        { id: "l1", title: "First", file: `lessons/${p}1.md` },
        { id: "l2", title: "Second" },
      ],
    },
  ],
  ...extra,
});

/** One of everything, tied together, made through the access rules as the owner. */
async function library(who = me) {
  const id = Object.fromEntries(["top", "sub", "a", "b", "gone", "u", "path"].map(k => [k, randomUUID() as string]));
  await pg.as(who, async q => {
    await q(
      "insert into public.categories (id, title, parent_id, position) values ($1, 'Certs', null, 1), ($2, 'Claude', $1, 2)",
      [id.top, id.sub],
    );
    const course = (c: string, slug: string, type: string, m: object, pos: number, gone: string | null) =>
      q(
        "insert into public.courses (id, category_id, slug, code, title, type, manifest, position, deleted_at) values ($1, $2, $3, $4, $4, $5, $6, $7, $8)",
        [c, id.sub, slug, slug.toUpperCase(), type, JSON.stringify(m), pos, gone],
      );
    await course(id.a, "a", "interactive", manifest("a", { entry: "index.html", entryLabel: "Practice" }), 1, null);
    await course(id.b, "b", "standard", manifest("b"), 2, null);
    await course(id.gone, "gone", "standard", manifest("g"), 3, when);
    await q(
      "insert into public.lesson_progress (course_id, lesson_id, done_at) values ($1, 'l1', $3), ($2, 'l1', $3)",
      [id.a, id.gone, when],
    );
    await q(
      "insert into public.course_state (course_id, at_lesson, last_studied, state, revision) values ($1, 'l1', $2, $3, 9)",
      [id.a, when, JSON.stringify(practice)],
    );
    await q("insert into public.notes (course_id, lesson_id, body, updated_at) values ($1, 'l1', $2, $3)", [
      id.a,
      'Zażółć 🎓\n"quoted"',
      when,
    ]);
    await q("insert into public.bookmarks (course_id, lesson_id, created_at) values ($1, 'l2', $2)", [id.b, when]);
    await q(
      "insert into public.udemy_courses (id, course_id, url, title, instructor, position, done_at) values ($1, $2, 'https://www.udemy.com/course/x/', 'X', 'I', 1, $3)",
      [id.u, id.a, when],
    );
    await q(
      "insert into public.udemy_links (udemy_id, target_id, url, title, position) values ($1, 'l1', 'https://www.udemy.com/course/x/', 'X', 1), ($1, null, 'https://www.udemy.com/course/x/', 'All', 2)",
      [id.u],
    );
    await q("insert into public.paths (id, title, position) values ($1, 'Path', 1)", [id.path]);
    await q("insert into public.path_courses (path_id, course_id, position) values ($1, $2, 1), ($1, $3, 2)", [
      id.path,
      id.b,
      id.a,
    ]);
    await q("insert into public.objectives (day, title, position, done_at) values ('2026-12-01', 'Read one', 1, $1)", [
      when,
    ]);
    await q(
      "insert into public.study_sessions (course_id, started_at, ended_at) values ($1, $2, '2026-12-01T10:30:00Z')",
      [id.a, when],
    );
    await q(
      "insert into public.reviews (course_id, lesson_id, due_on, step, rating, reviewed_at) values ($1, 'l1', '2026-12-08', 1, 'knew', $2)",
      [id.a, when],
    );
  });
  const put = (c: string, f: string, s: string) => pg.storage.upload(who, `${who.id}/${c}/${f}`, enc.encode(s));
  for (const [c, p] of [
    [id.a, "a"],
    [id.b, "b"],
    [id.gone, "g"],
  ]) {
    await put(c, `lessons/${p}1.md`, `# Text ${p}`);
    await put(c, "README.md", `Guide ${p}`);
  }
  await put(id.a, "index.html", "<html>practice</html>");
  await put(id.a, "@old-1/lessons/a1.md", "an earlier version");
  await signIn(who);
  return id;
}
/** A user's whole library with names in place of ids, so two libraries with different ids can be compared. */
async function shape(user: string) {
  const all = Object.fromEntries(await Promise.all(TABLES.map(async t => [t, await rows(t, user)]))) as Record<
      string,
      any[]
    >,
    name = new Map<string, string>();
  for (const [t, k] of [
    ["categories", "title"],
    ["courses", "slug"],
    ["udemy_courses", "title"],
    ["paths", "title"],
  ] as const)
    for (const r of all[t]) name.set(r.id, `${t}:${r[k]}`);
  const out: Record<string, any> = {};
  for (const t of TABLES)
    out[t] = all[t]
      .map(
        ({ user_id: _u, revision: _r, id: _i, hashes: _h, imported_at: _m, content_version: _v, folder: _f, ...r }) =>
          Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" ? (name.get(v) ?? v) : v])),
      )
      .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
  out.files = [...pg.files]
    .filter(([p]) => p.startsWith(user + "/"))
    .map(([p, b]) => [
      p
        .split("/")
        .slice(1)
        .map((s, i) => (i ? s : (name.get(s) ?? "NOBODY")))
        .join("/"),
      Buffer.from(b).toString(),
    ])
    .sort();
  return out;
}
const restore = async (file: Blob) => runRestore((await previewRestore(file)).backup, () => {});
const edit = async (file: Blob, change: (files: Map<string, Uint8Array<ArrayBuffer>>) => void) => {
  const f = await unzip(file);
  change(f);
  return zip([...f].map(([path, body]) => ({ path, body })));
};
/** As an older file without checksums, so what is inside can be changed */
const asOld = (file: Blob, change: (d: any) => void) =>
  edit(file, f => {
    const d = JSON.parse(Buffer.from(f.get("my-data.json")!).toString());
    delete d.format;
    change(d);
    f.set("my-data.json", enc.encode(JSON.stringify(d)));
    f.delete("backup.json");
  });

beforeEach(async () => {
  await wipe();
  await signIn(me);
});

test("a backup restored into an empty library gives the same library", async () => {
  await library();
  const before = await shape(owner),
    file = await makeBackup();
  await wipe();
  await signIn(me);
  assert.equal((await rows("courses")).length, 0);
  const report = await restore(file),
    after = await shape(owner);
  assert.deepEqual({ ...after, files: 0 }, { ...before, files: 0 });
  assert.deepEqual(
    after.files,
    before.files.filter(([p]: [string]) => !p.includes("@old")),
  ); // earlier versions aren't part of a backup
  assert.deepEqual([report.failed, report.kept, report.same], [[], [], 0]);
  assert.equal(
    Object.values(report.added).reduce((a, b) => a + b, 0),
    TABLES.reduce((n, t) => n + before[t].length, 0),
  );
  // And the app can use it
  const d = store.snapshot();
  assert.equal(d.course_state[0].state.P.mocks[0].r, 21);
  assert.equal(
    await (await store.getFile(d.courses.find((c: any) => c.slug === "a").id, "lessons/a1.md")).text(),
    "# Text a",
  );
});

test("it can be restored into another account while the first still has the same ids", async () => {
  await library();
  const before = await shape(owner),
    file = await makeBackup();
  await signIn(them);
  await restore(file);
  const theirs = await shape(other);
  assert.deepEqual(
    [theirs.courses, theirs.notes, theirs.path_courses, theirs.udemy_links],
    [before.courses, before.notes, before.path_courses, before.udemy_links],
  );
  assert.deepEqual(await shape(owner), before);
});

test("restoring twice, or over the library it came from, adds nothing", async () => {
  await library();
  const file = await makeBackup(),
    before = await shape(owner);
  let r = await restore(file);
  assert.deepEqual([r.added, r.files, r.kept], [{}, 0, []]);
  assert.deepEqual(await shape(owner), before);
  await signIn(them);
  await restore(file);
  const once = await shape(other);
  r = await restore(file);
  assert.deepEqual([r.added, r.files], [{}, 0]);
  assert.deepEqual(await shape(other), once);
});

test("what is already here is never overwritten, and the preview says so", async () => {
  const id = await library(),
    file = await makeBackup();
  await pg.as(me, async q => {
    await q("update public.notes set body = 'newer words'");
    await q("update public.courses set title = 'My title' where id = $1", [id.a]);
    await q('update public.course_state set state = \'{"P":{"q":{"l1-1":[9,0,1,2]}}}\'');
    await q("delete from public.bookmarks");
    await q("update public.objectives set done_at = null");
  });
  await pg.storage.upload(me, `${owner}/${id.a}/lessons/a1.md`, enc.encode("edited since"));
  const before = await shape(owner),
    { plan } = await previewRestore(file);
  assert.deepEqual(await shape(owner), before); // looking changes nothing
  assert.deepEqual(
    plan.items.filter(i => i.is === "kept").map(i => i.kind),
    ["courses", "course_state", "notes", "objectives"],
  );
  assert.deepEqual(
    plan.items.filter(i => i.is === "add").map(i => [i.kind, i.name]),
    [["bookmarks", "B, l2"]],
  );
  const r = await restore(file),
    after = await shape(owner);
  assert.deepEqual(r.added.bookmarks, 1);
  assert.deepEqual({ ...after, bookmarks: 0 }, { ...before, bookmarks: 0 });
});

test("a course without practice results receives them, and lost files come back", async () => {
  const id = await library(),
    file = await makeBackup();
  await pg.as(me, q => q("update public.course_state set state = null, at_lesson = 'l2'"));
  await pg.storage.remove(me, [`${owner}/${id.b}/lessons/b1.md`]);
  const { missing } = await previewRestore(file);
  assert.deepEqual(
    missing.map(m => m.paths),
    [["lessons/b1.md"]],
  );
  const r = await restore(file),
    [s] = await rows("course_state");
  assert.deepEqual([s.state, s.at_lesson, s.revision, r.files], [practice, "l2", 10, 1]);
  assert.ok(pg.files.has(`${owner}/${id.b}/lessons/b1.md`));
});

test("a removed category comes back as new, so its courses aren't restored out of sight", async () => {
  const id = await library(),
    file = await makeBackup();
  await pg.as(me, async q => {
    await q("update public.categories set deleted_at = now()");
    await q("delete from public.courses where id = $1", [id.b]);
  });
  await restore(file);
  const b = (await rows("courses")).find(c => c.slug === "b"),
    cat = (await rows("categories")).find(c => c.id === b.category_id);
  assert.equal(cat.deleted_at, null);
});

test("when the database fails half way, nothing is left behind and it can be run again", async () => {
  await library();
  const file = await makeBackup(),
    want = await shape(owner);
  await wipe();
  await signIn(me);
  await pg.pg.exec(
    "create function public.boom() returns trigger language plpgsql as $$ begin raise exception 'boom'; end $$; create trigger boom before insert on public.reviews for each row execute function public.boom()",
  );
  try {
    await assert.rejects(restore(file), /nothing was changed/);
  } finally {
    await pg.pg.exec("drop function public.boom() cascade");
  }
  for (const t of TABLES) assert.equal((await rows(t)).length, 0, t);
  assert.equal(pg.files.size, 0);
  await restore(file);
  assert.deepEqual((await shape(owner)).notes, want.notes);
});

test("when the connection drops during the upload, nothing is left behind", async () => {
  await library();
  const file = await makeBackup();
  await wipe();
  await signIn(me);
  const { backup } = await previewRestore(file);
  net.uploads = 3;
  await assert.rejects(
    runRestore(backup, () => {}),
    /Nothing was restored/,
  );
  assert.deepEqual([pg.files.size, (await rows("courses")).length], [0, 0]);
});

test("when only the reply is lost, the restored files aren't cleaned away", async () => {
  await library();
  const file = await makeBackup(),
    before = await shape(owner);
  await wipe();
  await signIn(me);
  net.loseReply = "restore_backup";
  const r = await restore(file);
  assert.equal(r.added.courses, 3);
  assert.equal((await shape(owner)).files.length, before.files.length - 1);
});

test("a backup isn't made or restored while changes wait to be sent", async () => {
  const id = await library();
  void id;
  const file = await makeBackup();
  net.down = true;
  store.setNote("a", "l2", "offline words");
  await assert.rejects(makeBackup(), /aren't saved online yet/);
  await assert.rejects(previewRestore(file), /aren't saved online yet/);
  net.down = false;
  const { rows: saved } = await readBackup(await unzip(await makeBackup()));
  assert.deepEqual(saved.notes.map(n => n.body).includes("offline words"), true);
});

test("a change made on another device is in the backup", async () => {
  const id = await library();
  await pg.as(me, q =>
    q("insert into public.notes (course_id, lesson_id, body) values ($1, 'l2', 'from my phone')", [id.a]),
  );
  assert.ok((await readBackup(await unzip(await makeBackup()))).rows.notes.some(n => n.body === "from my phone"));
});

test("lesson text changed on another device is in the backup, also when this one has already read the old text", async () => {
  const id = await library();
  assert.equal(await (await store.getFile(id.a, "lessons/a1.md")).text(), "# Text a");
  await pg.storage.upload(me, `${owner}/${id.a}/lessons/a1.md`, enc.encode("from my phone"));
  assert.equal(
    Buffer.from((await unzip(await makeBackup())).get("courses/a/lessons/a1.md")!).toString(),
    "from my phone",
  );
});

test("no backup is made by a sign-in that still needs its code", async () => {
  await library();
  await pg.pg.query("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [owner]);
  await assert.rejects(makeBackup(), /code from your authenticator app/);
});

test("a backup made by the app before this version restores", async () => {
  // Written by exportAll of commit 4c3b2f5 from the library above
  const { readFileSync } = await import("node:fs"),
    r = await restore(new Blob([readFileSync(new URL("fixtures/backup-format-1.zip", import.meta.url))]));
  assert.deepEqual(r.failed, []);
  const got = await shape(owner);
  assert.deepEqual(
    [
      got.courses.map((c: any) => c.slug).sort(),
      got.notes[0].body,
      got.course_state[0].state,
      got.path_courses.length,
      got.udemy_links.length,
    ],
    [["a", "b", "gone"], 'Zażółć 🎓\n"quoted"', practice, 2, 2],
  );
  assert.ok(got.files.some(([p, t]: string[]) => p === "courses:a/lessons/a1.md" && t === "# Text a"));
});

test("damaged, foreign and newer files are refused with a reason", async () => {
  await library();
  const file = await makeBackup(),
    bytes = new Uint8Array(await file.arrayBuffer());
  const no = (f: Blob, why: RegExp) => assert.rejects(previewRestore(f), why);
  await no(new Blob(["not a zip"]), /can't be read as a zip/);
  await no(new Blob([]), /can't be read as a zip/);
  await no(file.slice(0, file.size - 500), /cut short|damaged/);
  const flipped = bytes.slice();
  flipped[flipped.length >> 1] ^= 255;
  await no(new Blob([flipped]), /damaged/);
  await no(await edit(file, f => f.delete("my-data.json")), /isn't a Learning Lab backup/);
  await no(
    await edit(file, f => f.set("courses/a/lessons/a1.md", enc.encode("swapped"))),
    /was changed after it was made/,
  );
  await no(await edit(file, f => f.delete("courses/b/README.md")), /incomplete/);
  const list = (ch: (l: any) => void) =>
    edit(file, f => {
      const l = JSON.parse(Buffer.from(f.get("backup.json")!).toString());
      ch(l);
      f.set("backup.json", enc.encode(JSON.stringify(l)));
    });
  await no(
    await list(l => {
      l.format = 3;
    }),
    /newer version/,
  );
  await no(
    await list(l => {
      l.app = "other";
    }),
    /another app/,
  );
  await no(
    await list(l => {
      l.format = "x";
    }),
    /which format/,
  );
  await no(
    await list(l => {
      l.rows.notes = 5;
    }),
    /some notes are missing/,
  );
  await no(await edit(file, f => f.delete("backup.json")), /format|list of contents/);
  await no(
    await asOld(file, d => {
      d.courses = "x";
    }),
    /no list of courses/,
  );
  assert.equal((await rows("courses")).length, 3);
});

test("bad records are reported and left out, with whatever belongs to them, and the rest is restored", async () => {
  await library();
  const file = await asOld(await makeBackup(), d => {
    d.notes.push({ course_id: d.courses[0].id, lesson_id: "", body: "x", updated_at: when }, null, { ...d.notes[0] });
    d.courses.find((c: any) => c.slug === "b").manifest.modules[0].title = "";
    d.udemy_courses[0].url = "javascript:alert(1)";
    d.course_state[0].state = { P: 5 };
    d.study_sessions[0].ended_at = "never";
    d.courses.find((c: any) => c.slug === "a").user_id = other; // who owns it is never read from the file
  });
  await wipe();
  await signIn(me);
  const r = await restore(file);
  assert.deepEqual(r.failed.map(f => f.kind).sort(), [
    "bookmarks",
    "course_state",
    "courses",
    "notes",
    "notes",
    "notes",
    "path_courses",
    "study_sessions",
    "udemy_courses",
    "udemy_links",
    "udemy_links",
  ]);
  assert.ok(r.failed.every(f => f.why.length > 5));
  assert.deepEqual((await rows("courses")).map(c => c.slug).sort(), ["a", "gone"]);
  assert.equal((await rows("notes")).length, 1);
  assert.equal((await rows("courses", other)).length, 0);
});

test("a file name that leads to another course is refused, and the rest is restored", async () => {
  const id = await library(),
    file = await asOld(
      await edit(await makeBackup(), f => {
        f.set(`courses/a/../${id.b}/lessons/b1.md`, enc.encode("planted"));
        f.set("courses/a/run.exe", enc.encode("x"));
      }),
      () => {},
    );
  await wipe();
  await signIn(me);
  const r = await restore(file);
  assert.deepEqual(
    r.failed.map(f => f.why.split(" ")[1]),
    ["name", "type"],
  );
  assert.equal((await rows("courses")).length, 3);
  assert.ok(![...pg.files].some(([p, b]) => p.includes("..") || Buffer.from(b).toString() === "planted"));
});

test("a backup made before formats existed still restores, also when packed again inside a folder", async () => {
  await library();
  const want = await shape(owner),
    file = await asOld(await makeBackup(), d => {
      for (const k of ["objectives", "study_sessions", "reviews"]) delete d[k];
    });
  const inFolder = await edit(file, f => {
    for (const [p, b] of [...f]) {
      f.delete(p);
      if (!p.startsWith("removed/")) f.set("learning-lab/" + p, b);
    }
  }); // those never held removed courses' files
  await wipe();
  await signIn(me);
  const r = await restore(inFolder),
    got = await shape(owner);
  assert.deepEqual([r.failed, got.lesson_progress, got.path_courses], [[], want.lesson_progress, want.path_courses]);
  assert.equal(got.courses.find((c: any) => c.slug === "gone").manifest.modules[0].lessons[0].file, undefined);
});

test("a course updated by an import comes back as it is now, and its older backup doesn't undo the update", async () => {
  const dir = new URL("../courses/certifications/claude-cert/ccdv-f/", import.meta.url),
    now = (readdirSync(dir, { recursive: true }) as string[])
      .map(p => p.replaceAll("\\", "/"))
      .filter(p => /\.\w+$/.test(p))
      .map(path => ({ path, body: readFileSync(new URL(path, dir)) })),
    lesson = now.find(f => f.path.startsWith("lessons/"))!.path;
  const take = async (files: { path: string; body: Buffer }[]) =>
    importPackages(
      (
        await findPackages([
          ...files.map(f => ({ path: "x/ccdv-f/" + f.path, blob: new Blob([new Uint8Array(f.body)]) })),
          {
            path: "x/library.json",
            blob: new Blob(['[{"title":"C","children":[{"title":"S","courses":["ccdv-f"]}]}]']),
          },
        ])
      ).found,
      undefined,
      () => {},
    );
  await take(now.map(f => (f.path === lesson ? { ...f, body: Buffer.from("the old text") } : f)));
  const first = await makeBackup();
  await take(now);
  const [c] = await rows("courses");
  assert.match(c.folder, /^@/, "the new files are beside the old ones");
  const second = await makeBackup(),
    text = async () => (await store.getFile((await rows("courses"))[0].id, lesson)).text(),
    want = now.find(f => f.path === lesson)!.body.toString();

  const r = await restore(first);
  assert.deepEqual([r.added, r.files, r.failed, await text()], [{}, 0, [], want]);

  await wipe();
  await signIn(me);
  await restore(second);
  assert.equal(await text(), want);
  const id = (await rows("courses"))[0].id,
    there = [...pg.files].map(([p, b]) => [p.split(`/${id}/`)[1], Buffer.from(b).toString("base64")]);
  assert.deepEqual(
    there.filter(([p]) => p !== "course.json").sort(),
    now
      .filter(f => f.path !== "course.json")
      .map(f => [f.path, f.body.toString("base64")])
      .sort(),
  );
});

test("a large backup with a password, 2,000 files and 40 MB, comes back whole", async () => {
  const id = await library();
  const big: [string, Uint8Array][] = [
    ...Array.from({ length: 2000 }, (_, i): [string, Uint8Array] => [`more/${i}.md`, enc.encode(`Text ${i}`)]),
    ...[1, 2].map((n): [string, Uint8Array] => [`big${n}.pdf`, new Uint8Array(20 * 1024 * 1024).fill(n)]),
  ];
  const at = (p: string) => `${owner}/${id.b}/${p}`;
  await pg.as(me, q =>
    q("insert into storage.objects select 'courses', unnest($1::text[])", [big.map(([p]) => at(p))]),
  );
  for (const [p, body] of big) pg.files.set(at(p), body);
  const file = await lock(await makeBackup(), "a long test password");
  assert.ok(file.size > 40e6);
  await wipe();
  await signIn(me);
  const r = await restore(await unlock(file, "a long test password"));
  assert.deepEqual(r.failed, []);
  const b = (await rows("courses")).find(c => c.slug === "b").id,
    mine = [...pg.files].filter(([p]) => p.includes(`/${b}/`));
  assert.equal(mine.length, 2004);
  assert.ok(mine.find(([p]) => p.endsWith("big2.pdf"))![1].every((x: number) => x === 2));
  assert.equal(Buffer.from(mine.find(([p]) => p.endsWith("more/1999.md"))![1]).toString(), "Text 1999");
});
