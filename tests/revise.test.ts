import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import type { Course } from "../src/model.ts";
import { owner, pg, rows, signIn, store, wipe } from "./support/app.ts";
const { dayOf, dueLessons, plusDays, rate, session, weakTopics } = await import("../src/revise.ts");

const course = (id: string, ...lessons: string[]) =>
  ({
    id,
    code: id,
    title: id,
    modules: [{ id: "m", title: "M", lessons: lessons.map(l => ({ id: l, title: l })) }],
  }) as unknown as Course;
const at = (day: string) => new Date(day + "T09:00").getTime(),
  review = (lesson: string, due: string, step = 1, rating: "knew" | "again" = "knew") => ({
    course: "c",
    lesson,
    due,
    step,
    rating,
    at: 0,
  });

test("days are counted on the calendar, across month ends and clock changes", () => {
  assert.deepEqual(
    [plusDays("2026-12-30", 3), plusDays("2027-02-28", 1), plusDays("2027-03-27", 2), dayOf(at("2027-10-31"))],
    ["2027-01-02", "2027-03-01", "2027-03-29", "2027-10-31"],
  );
});

test("a finished lesson is due after three days, then at longer gaps, and again tomorrow when it wasn't known", () => {
  const c = course("c", "a", "b", "x"),
    p = { c: { done: { a: at("2026-12-01"), b: at("2026-12-03") } } };
  const due = (today: string, ...r: ReturnType<typeof review>[]) => dueLessons([c], p, r, today).map(d => d.lesson.id);
  assert.deepEqual(
    [
      due("2026-12-03"),
      due("2026-12-04"),
      due("2026-12-06"),
      due("2026-12-06", review("a", "2026-12-07")),
      due("2026-12-30", review("x", "2026-12-01")),
    ],
    [[], ["a"], ["a", "b"], ["b"], ["a", "b"]],
  ); // x isn't finished
  let r = rate(undefined, "knew", "2026-12-01");
  assert.deepEqual(r, { rating: "knew", step: 1, due: "2026-12-08" });
  for (const d of ["2026-12-22", "2027-01-30", "2027-03-31", "2027-03-31"]) {
    r = rate(review("a", r.due, r.step), "knew", "2026-12-01");
    assert.equal(r.due, d);
  }
  assert.deepEqual(rate(review("a", "", 4), "again", "2026-12-31"), { rating: "again", step: 0, due: "2027-01-01" });
});

test("weak topics come only from answers and the owner's own word, and odd practice data is passed over", () => {
  const c = course("c", "s1", "s2", "s3", "s4"),
    state = {
      P: {
        q: {
          "s1-1": [1, 2, 0, 1],
          "s1-2": [0, 1, 0, 1],
          "s2-1": [4, 1, 1, 1],
          "s3-1": [0, 3, 0, 1],
          "s4-1": ["x", 9],
          "s9-1": [0, 9],
          junk: null,
        },
      },
    };
  assert.deepEqual(
    weakTopics([c], { c: { done: {}, state } }, [review("s2", "", 0, "again"), review("s3", "")]).map(w => [
      w.lesson.id,
      w.why,
    ]),
    [
      ["s1", "1 of 4 practice answers right"],
      ["s2", "You said it needs more work"],
    ],
  );
  assert.deepEqual(weakTopics([c], { c: { done: {}, state: { P: [1] } } }, []), []);
});

test("a session goes on until half an hour passes or the course changes", () => {
  const s = session([], "c", 1000, () => "1");
  assert.deepEqual(s, { id: "1", course: "c", from: 1000, to: 1000 });
  const more = session([s], "c", 1000 + 29 * 60e3, () => "2");
  assert.deepEqual([more.id, more.to], ["1", 1000 + 29 * 60e3]);
  assert.equal(session([more], "c", more.to + 30 * 60e3, () => "2").id, "2");
  assert.equal(session([more], "d", more.to + 1, () => "2").id, "2");
});

test("studying records one session that grows, and it, ratings and offline changes reach the database", async () => {
  await wipe();
  const top = randomUUID(),
    sub = randomUUID(),
    c = randomUUID();
  await pg.as({ id: owner }, async q => {
    await q("insert into public.categories (id, title, parent_id) values ($1, 'T', null), ($2, 'S', $1)", [top, sub]);
    await q("insert into public.courses (id, category_id, slug, code, title) values ($1, $2, 'c', 'C', 'C')", [c, sub]);
  });
  await signIn({ id: owner });
  store.setProgress("c", p => ({ ...p, at: "a" }));
  await store.flush();
  store.setNote("c", "a", "words");
  store.setProgress("c", p => ({ ...p, done: { a: Date.now() } }));
  store.setProgress("c", p => ({ ...p, at: "a" }), Date.parse("2026-01-01")); // brought in from an old file: not studying
  store.setReview("c", "a", { due: "2027-01-08", step: 1, rating: "knew" });
  await store.flush();
  await store.flush();
  assert.equal((await rows("study_sessions")).length, 1);
  assert.equal((await rows("reviews"))[0].step, 1);
  await store.reload();
  assert.deepEqual([store.peek().data!.reviews[0].due, store.peek().data!.sessions[0].course], ["2027-01-08", "c"]);
});
