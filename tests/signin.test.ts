import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, test } from "node:test";
import { net, owner, pg, rows, signIn, store, wipe } from "./support/app.ts";

const course = randomUUID();
beforeEach(async () => {
  await wipe();
  const top = randomUUID(),
    sub = randomUUID();
  await pg.as({ id: owner }, async q => {
    await q("insert into public.categories (id, title, parent_id) values ($1, 'T', null), ($2, 'S', $1)", [top, sub]);
    await q("insert into public.courses (id, category_id, slug, code, title) values ($1, $2, 'x', 'X', 'X')", [
      course,
      sub,
    ]);
    await q("insert into public.notes (course_id, lesson_id, body) values ($1, 'l', 'old')", [course]);
  });
  await signIn({ id: owner });
});
const turnOn = () => pg.pg.query("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [owner]);

test("two-step sign-in turned on elsewhere: waiting changes are kept, not refused or taken as done", async () => {
  await turnOn();
  store.setNote("x", "l", "   ");
  store.setNote("x", "m", "new");
  await store.flush();
  assert.equal(store.peek().step, "code");
  assert.equal(store.peek().refused?.length, 0);
  assert.ok(store.hasUnsaved());
  assert.deepEqual(
    (await rows("notes")).map(n => n.body),
    ["old"],
  );
  await signIn({ id: owner, aal: "aal2" });
  await store.flush();
  await store.flush();
  assert.deepEqual(
    (await rows("notes")).map(n => n.body),
    ["new"],
  );
});

test("a sign-in that may read nothing asks for the code instead of showing an empty library", async () => {
  await turnOn();
  await store.reload();
  assert.equal(store.peek().step, "code");
  assert.equal(store.peek().data!.courses.length, 1);
});

test("the app still loads and saves on a database without the second migration", async () => {
  await pg.pg.exec(
    "alter table public.study_sessions rename to hidden_a; alter table public.reviews rename to hidden_b",
  );
  try {
    await store.reload();
    store.setReview("x", "l", { due: "2027-01-01", step: 1, rating: "knew" });
    store.setNote("x", "m", "saved anyway");
    await store.flush();
    assert.equal(store.peek().data!.upgraded, false);
    assert.ok((await rows("notes")).some(n => n.body === "saved anyway"));
  } finally {
    await pg.pg.exec(
      "alter table public.hidden_a rename to study_sessions; alter table public.hidden_b rename to reviews",
    );
  }
  void net;
});
