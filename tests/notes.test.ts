import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, test } from "node:test";
import { local, net, owner, pg, rows, signIn, store, wipe } from "./support/app.ts";

const me = { id: owner },
  wait = (ms: number) => new Promise(r => setTimeout(r, ms));
let c = "";
beforeEach(async () => {
  await wipe();
  c = randomUUID();
  const top = randomUUID(),
    sub = randomUUID();
  await pg.as(me, async q => {
    await q("insert into public.categories (id, title, parent_id) values ($1, 'A', null), ($2, 'B', $1)", [top, sub]);
    await q("insert into public.courses (id, category_id, slug, code, title) values ($1, $2, 'x', 'X', 'X')", [c, sub]);
    await q("insert into public.notes (course_id, lesson_id, body) values ($1, 'l', 'Old text.')", [c]);
  });
  await signIn(me);
});
const shown = (l = "l") => store.peek().data!.notes.find(n => n.lesson === l)?.body,
  saved = async (l = "l") => (await rows("notes")).find(n => n.lesson_id === l)?.body;
const write = (s: string, l = "l") => store.setNote("x", l, s);
/** What another device saves. The clock of this Postgres counts whole milliseconds, so wait for the next one: no two devices save at the very same time. */
const elsewhere = async (body: string | null, l = "l") => {
  await wait(3);
  await pg.as(me, q =>
    body === null
      ? q("delete from public.notes where lesson_id = $1", [l])
      : q(
          "insert into public.notes (course_id, lesson_id, body, updated_at) values ($1, $2, $3, clock_timestamp()) on conflict (course_id, lesson_id) do update set body = excluded.body, updated_at = excluded.updated_at",
          [c, l, body],
        ),
  );
  await wait(3);
};
const send = async () => {
  for (let i = 0; i < 4 && store.hasUnsaved(); i++) await store.flush();
  assert.equal(store.hasUnsaved(), false);
};
/** Holds back the answers of reads of one table that start while this is on */
function slow(table: string) {
  const db = (globalThis as any).appDb,
    real = db.from;
  let on = true,
    free = () => {};
  const gate = new Promise<void>(r => {
    free = r;
  });
  db.from = (t: string) => {
    const q = real(t);
    if (t !== table || !on) return q;
    return {
      ...q,
      select: () => {
        const x = q.select(),
          range = x.range;
        x.range = (a: number, z: number) => {
          range(a, z);
          return {
            then: (f: any, g: any) =>
              x
                .then(async (r: any) => {
                  await gate;
                  return r;
                })
                .then(f, g),
          };
        };
        return x;
      },
    };
  };
  return {
    off: () => {
      on = false;
    },
    free: () => {
      db.from = real;
      free();
    },
  };
}

test("text typed while the library is being read isn't lost", async () => {
  const s = slow("notes"),
    reading = store.reload();
  await wait(60);
  s.off(); // back at the tab, and the read is slow
  write("Old text. A long paragraph typed now.");
  await store.flush();
  s.free();
  await reading;
  assert.equal(shown(), "Old text. A long paragraph typed now.");
  write(shown() + " x");
  await send();
  assert.equal(await saved(), "Old text. A long paragraph typed now. x");
});

test("a lesson finished while the library is being read stays finished", async () => {
  const s = slow("lesson_progress"),
    reading = store.reload();
  await wait(60);
  s.off();
  store.setProgress("x", p => ({ ...p, done: { l: Date.now() } }));
  await store.flush();
  s.free();
  await reading;
  assert.ok(store.getProgress("x").done.l);
});

test("an older read that ends last doesn't replace a newer one", async () => {
  const s = slow("courses"),
    first = store.reload();
  await wait(60);
  s.off();
  await store.save(
    () => (globalThis as any).appDb.from("courses").update({ title: "New name" }).eq("id", c),
    "courses",
  );
  s.free();
  await first;
  assert.equal(store.peek().data!.courses[0].title, "New name");
});

test("a note written on two devices keeps both texts, whichever is sent last", async () => {
  net.down = true;
  write("Old text. Offline words.");
  await store.flush();
  net.down = false;
  await elsewhere("Old text. Longer words from the phone.");
  await send();
  const both = await saved();
  assert.match(both, /Longer words from the phone\./);
  assert.match(both, /Offline words\./);
  assert.equal(shown(), both);
  write(both + " More.");
  await send();
  assert.equal(await saved(), both + " More."); // after that it is an ordinary note
});

test("a first note on both devices keeps both", async () => {
  net.down = true;
  write("Mine", "n");
  await store.flush();
  net.down = false;
  await elsewhere("Theirs", "n");
  await send();
  assert.match(await saved("n"), /^Theirs[^]+Mine$/);
});

test("one text that holds the other isn't doubled", async () => {
  net.down = true;
  write("Old text. And more.");
  await store.flush();
  net.down = false;
  await elsewhere("Old text. And");
  await send();
  assert.equal(await saved(), "Old text. And more.");
});

test("emptying a note doesn't take away what another device wrote since, and writing brings back one deleted there", async () => {
  net.down = true;
  write("");
  await store.flush();
  net.down = false;
  await elsewhere("New from the phone");
  await send();
  assert.deepEqual([await saved(), shown()], ["New from the phone", "New from the phone"]);
  net.down = true;
  write("New from the phone, edited");
  await store.flush();
  net.down = false;
  await elsewhere(null);
  await send();
  assert.equal(await saved(), "New from the phone, edited");
  write("");
  await send();
  assert.equal(await saved(), undefined);
});

test("a save whose reply was lost isn't taken for another device, also after more edits", async () => {
  net.loseReply = "notes";
  write("Old text, changed once.");
  await store.flush();
  assert.ok(store.hasUnsaved());
  write("Changed twice.");
  await send();
  assert.equal(await saved(), "Changed twice.");
  net.loseReply = "notes";
  write("First words", "n");
  await store.flush();
  write("Other words", "n");
  await send();
  assert.equal(await saved("n"), "Other words");
});

test("words typed while a clash is being settled are kept too", async () => {
  net.down = true;
  write("Offline.");
  await store.flush();
  net.down = false;
  await elsewhere("Phone.");
  const going = store.flush();
  write("Offline. And typing on.");
  await going;
  await send();
  const all = await saved();
  assert.match(all, /Phone\./);
  assert.match(all, /And typing on\./);
});

test("a change kept by the version before this one is still sent, without losing the saved text", async () => {
  const op = {
    t: "notes",
    row: { course_id: c, lesson_id: "l", body: "From the old version", updated_at: "2026-12-30T10:00:00.000Z" },
  };
  local.set(`learning-lab-out:${owner}:notes:${c}:l`, JSON.stringify(op));
  await signIn(me);
  await send();
  assert.match(await saved(), /^Old text\.[^]+From the old version$/);
});

test("hours of writing offline don't make the request too long to send, and the text is saved once", async () => {
  net.down = true;
  for (let i = 0; i < 300; i++) {
    write(`Old text. Draft ${i}`);
    await store.flush();
    await wait(1);
  }
  const [kept] = [...local].filter(([k]) => k.includes(":notes:")).map(([, v]) => JSON.parse(v));
  assert.ok(kept.seen.length < 30, `${kept.seen.length} times kept`);
  net.down = false;
  await send();
  assert.equal(await saved(), "Old text. Draft 299");
});

test("the real Supabase library sends the note's known times whole", async () => {
  const { createClient } = await import("@supabase/supabase-js"),
    urls: URL[] = [],
    times = ["2026-12-31T18:34:27.123456+00:00", "2026-12-31T18:35:00.000Z"];
  const real = createClient("https://x.test", "k", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async u => {
        urls.push(new URL(String(u)));
        return new Response("[]", { headers: { "content-type": "application/json" } });
      },
    },
  });
  await real
    .from("notes")
    .update({ body: "x" })
    .match({ course_id: "c", lesson_id: "l" })
    .in("updated_at", times)
    .select();
  await real.from("notes").delete().match({ course_id: "c", lesson_id: "l" }).in("updated_at", times).select();
  for (const u of urls)
    assert.deepEqual(
      [u.searchParams.get("lesson_id"), u.searchParams.get("updated_at")!.replaceAll('"', "")],
      ["eq.l", `in.(${times.join(",")})`],
    );
  assert.equal(urls.length, 2);
});
