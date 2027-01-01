// Nothing the owner wrote may be lost: refused changes, one change that keeps failing, and texts edited on two devices.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, test } from "node:test";
import { local, net, owner, pg, rows, signIn, store, wipe } from "./support/app.ts";

const me = { id: owner },
  wait = (ms: number) => new Promise(r => setTimeout(r, ms)),
  db = (globalThis as any).appDb,
  from = db.from,
  clock = Date.now;
let c = "";
beforeEach(async () => {
  db.from = from;
  Date.now = clock;
  await wipe();
  c = randomUUID();
  const top = randomUUID(),
    sub = randomUUID();
  await pg.as(me, async q => {
    await q("insert into public.categories (id, title, parent_id) values ($1, 'A', null), ($2, 'B', $1)", [top, sub]);
    await q("insert into public.courses (id, category_id, slug, code, title) values ($1, $2, 'x', 'X', 'X')", [c, sub]);
  });
  await signIn(me);
});
const lessons = async () => (await rows("lesson_progress")).map(r => r.lesson_id).sort(),
  notes = async () => Object.fromEntries((await rows("notes")).map(n => [n.lesson_id, n.body]));
const finish = (l: string) => store.setProgress("x", p => ({ ...p, done: { ...p.done, [l]: clock() } }));
const wipeQueue = async () => {
  db.from = from;
  local.clear();
  await signIn(me);
};
/** Answers writes of matching rows with this error, and counts them. */
function failing(match: (t: string, row: any) => boolean, error: object) {
  const n = { tries: 0 };
  db.from = (t: string) => {
    const q = from(t),
      write = (f: any) => (row: any) => {
        if (!match(t, row)) return f(row);
        n.tries++;
        return { select: async () => ({ data: null, error }) };
      };
    return { ...q, insert: write(q.insert), upsert: write(q.upsert) };
  };
  return n;
}

test("two texts that are too long together: what was written here is kept, across a reload, until it is discarded", async () => {
  const mine = "m".repeat(60_000),
    theirs = "t".repeat(60_000);
  net.down = true;
  store.setNote("x", "l", mine);
  await store.flush();
  net.down = false;
  await pg.as(me, q => q("insert into public.notes (course_id, lesson_id, body) values ($1, 'l', $2)", [c, theirs]));
  await store.flush();
  await store.flush();
  await store.flush();
  assert.equal((await notes()).l, theirs);
  assert.equal(store.hasUnsaved(), false);
  const [r, ...more] = store.peek().refused!;
  assert.equal(more.length, 0);
  assert.ok(r.text!.includes(mine) && r.text!.includes(theirs));
  assert.match(r.why, /100,000/);
  await signIn(me);
  assert.equal(store.peek().refused![0].text, r.text);
  assert.equal(store.hasUnsaved(), false); // not sent again
  store.discard(r.id);
  assert.equal(store.peek().refused!.length, 0);
  await signIn(me);
  assert.equal(store.peek().refused!.length, 0);
});

test("a change refused because its course is gone says so", async () => {
  net.down = true;
  store.setNote("x", "l", "My words");
  await store.flush();
  net.down = false;
  await pg.pg.query("delete from public.courses where id = $1", [c]);
  await store.flush();
  const r = store.peek().refused!.find(x => x.text)!;
  assert.equal(r.text, "My words");
  assert.match(r.why, /course was deleted/);
});

test("when the browser can't keep the refused text either, it stays on the page and says so", async () => {
  const real = local.set;
  local.set = () => {
    throw new Error("full");
  };
  try {
    store.setNote("x", "l", "w".repeat(100_001));
    await store.flush();
  } finally {
    local.set = real;
  }
  const [r] = store.peek().refused!;
  assert.equal(r.text!.length, 100_001);
  assert.equal(r.loose, true);
});

test("a refused text doesn't take the newer one with it that was typed while it was being sent", async () => {
  store.setNote("x", "l", "w".repeat(100_001));
  const sending = store.flush();
  store.setNote("x", "l", "Shorter now");
  await sending;
  await store.flush();
  await store.flush();
  assert.equal((await notes()).l, "Shorter now");
  assert.equal(store.peek().refused?.length ?? 0, 0);
});

test("one change that keeps failing doesn't hold up the others, isn't sent without pause, and goes later", async () => {
  const f = failing((t, r) => t === "lesson_progress" && r.lesson_id === "a", { code: "57014", message: "timeout" });
  finish("a");
  finish("b");
  store.setNote("x", "l", "After it");
  await store.flush();
  assert.deepEqual(await lessons(), ["b"]);
  assert.equal((await notes()).l, "After it");
  assert.equal(store.peek().waiting, "some");
  assert.ok(store.hasUnsaved());
  finish("c");
  await wait(1200);
  assert.deepEqual(await lessons(), ["b", "c"]);
  assert.equal(f.tries, 1); // a new change didn't wait for it
  db.from = from;
  Date.now = () => clock() + 20_000;
  await store.flush();
  assert.deepEqual(await lessons(), ["a", "b", "c"]);
  assert.equal(store.peek().waiting, undefined);
  assert.equal(store.hasUnsaved(), false);
});

test("without a connection it stops at the first change", async () => {
  const f = failing(() => true, { code: "", message: "TypeError: Failed to fetch" });
  finish("a");
  finish("b");
  await store.flush();
  assert.equal(f.tries, 1);
  assert.equal(store.peek().waiting, "offline");
});

test("an expired sign-in or a database that is down stops it too, because nothing else would get through", async () => {
  for (const code of ["PGRST301", "PGRST002", "42501", "57P03", "53300", "08006"]) {
    await wipeQueue();
    const f = failing(() => true, { code, message: "no" });
    finish("a" + code.toLowerCase());
    finish("b" + code.toLowerCase());
    await store.flush();
    assert.equal(f.tries, 1, code);
    assert.equal(store.peek().waiting, "offline", code);
    assert.ok(store.hasUnsaved());
  }
});

test("a change the network itself won't carry goes to the back, so the others still get through", async () => {
  failing((t, r) => t === "lesson_progress" && r.lesson_id === "a", { message: "413 Too Large" });
  finish("a");
  finish("b");
  await store.flush();
  await store.flush();
  assert.deepEqual(await lessons(), ["b"]);
});

test("two changes to one lesson arrive in order, also when the first is on its way", async () => {
  finish("a");
  const sending = store.flush();
  store.setProgress("x", p => ({ ...p, done: {} }));
  await sending;
  for (let i = 0; i < 3; i++) await store.flush();
  assert.deepEqual(await lessons(), []);
  assert.equal(store.hasUnsaved(), false);
});

const path = "lessons/a.md",
  stored = async () =>
    new TextDecoder().decode((await pg.storage.download(me, `${owner}/${c}/${path}`)).data as Uint8Array),
  elsewhere = (s: string, folder = "") =>
    pg.storage.upload(me, `${owner}/${c}/${folder}${path}`, new TextEncoder().encode(s));
test("a text is saved when nobody else changed it", async () => {
  assert.equal(await store.saveText(c, path, "One", undefined), undefined);
  assert.equal(await stored(), "One");
  assert.equal(await store.saveText(c, path, "Two", "One"), undefined);
  assert.equal(await stored(), "Two");
  assert.equal(await store.saveText(c, path, "Two", "One"), undefined); // the reply was lost, and it is sent again
});

test("a text changed on another device isn't overwritten, also when this browser still has the old one", async () => {
  await store.putFile(c, path, new Blob(["Start"]));
  assert.equal(await (await store.getFile(c, path)).text(), "Start");
  await elsewhere("From the phone");
  assert.deepEqual(await store.saveText(c, path, "From here", "Start"), { other: "From the phone" });
  assert.equal(await stored(), "From the phone");
  assert.equal(await (await store.getFile(c, path)).text(), "From the phone"); // what the page shows next
  assert.equal(await store.saveText(c, path, "From here", "From the phone"), undefined);
  assert.equal(await stored(), "From here");
});

test("a text that is new here but already written elsewhere, or taken away there, is a clash too", async () => {
  await elsewhere("Already there");
  assert.deepEqual(await store.saveText(c, path, "Mine", undefined), { other: "Already there" });
  await pg.storage.remove(me, [`${owner}/${c}/${path}`]);
  assert.deepEqual(await store.saveText(c, path, "Mine", "Already there"), { other: undefined });
  await elsewhere("Something");
  assert.deepEqual(await store.saveText(c, path, "Mine", null), { other: "Something" }); // a draft from before starting texts were kept
});

test("after the course was imported again elsewhere, the text is compared with and saved to its new files", async () => {
  await store.putFile(c, path, new Blob(["Start"]));
  await elsewhere("New edition", "@v2/");
  await pg.as(me, q => q("update public.courses set folder = '@v2' where id = $1", [c]));
  assert.deepEqual(await store.saveText(c, path, "Mine", "Start"), { other: "New edition" });
  assert.equal(await stored(), "Start");
  assert.equal(await store.saveText(c, path, "Mine", "New edition"), undefined);
  assert.equal(await (await store.getFile(c, path)).text(), "Mine");
  assert.equal(await stored(), "Start");
});

test("when the stored text can't be read, nothing is saved", async () => {
  await store.putFile(c, path, new Blob(["Start"]));
  net.down = true;
  await assert.rejects(store.saveText(c, path, "Mine", "Start"), /Not saved/);
  net.down = false;
  assert.equal(await stored(), "Start");
});
