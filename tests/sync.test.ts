import assert from "node:assert/strict";
import { test } from "node:test";
import { afterSave, apply, opKey, rebase, unseen, type Op } from "../src/sync.ts";

const day = (n: number) => `2026-12-0${n}T00:00:00.000Z`;

test("waiting changes show on top of what is saved", () => {
  const rows = {
    notes: [{ course_id: "c", lesson_id: "a", body: "old", updated_at: day(1) }],
    lesson_progress: [{ course_id: "c", lesson_id: "a" }],
  };
  const note: Op = { t: "notes", row: { course_id: "c", lesson_id: "a", body: "new" } },
    undone: Op = { t: "lesson_progress", row: { course_id: "c", lesson_id: "a" }, del: true };
  const out = [note, undone].reduce(apply, rows);
  assert.deepEqual(
    [out.notes, out.lesson_progress],
    [[{ course_id: "c", lesson_id: "a", body: "new", updated_at: day(1) }], []],
  );
  assert.equal(rows.notes[0].body, "old");
  assert.notEqual(opKey(note), opKey({ ...note, row: { ...note.row, lesson_id: "b" } }));
});

test("two devices: the newest resume point wins and practice from both is kept", () => {
  const mine = { course_id: "c", at_lesson: "s2", last_studied: day(2), state: { q: "mine" }, revision: 1 };
  const saved = { course_id: "c", at_lesson: "s9", last_studied: day(5), state: { q: "theirs" }, revision: 4 };
  assert.deepEqual(rebase(mine, saved), {
    next: { course_id: "c", at_lesson: "s9", last_studied: day(5), revision: 4 },
    held: { q: "mine" },
  });
  assert.deepEqual(rebase({ ...mine, last_studied: day(6) }, { ...saved, state: null }), {
    next: { course_id: "c", at_lesson: "s2", last_studied: day(6), state: { q: "mine" }, revision: 4 },
  });
  const { state: _, ...lessonOnly } = mine;
  assert.equal(rebase(lessonOnly, saved).held, undefined);
  assert.equal(rebase(mine, null).next.revision, 0);
});

const ids = new Set(["s1", "s2", "s3"]);

test("a stale practice page keeps lessons finished on another device", () => {
  assert.deepEqual(afterSave({ s1: 1, s2: 2 }, { s1: 1 }, { s1: 1 }, ids), { s1: 1, s2: 2 });
  assert.deepEqual(afterSave({ s1: 1 }, undefined, {}, ids), { s1: 1 });
});

test("a practice page adds what it finished, and nothing that isn't a lesson", () => {
  assert.deepEqual(afterSave({ s1: 1 }, { s1: 1, s3: 3, gone: 4, s2: "x" }, { s1: 1 }, ids), { s1: 1, s3: 3 });
});

test("a stale practice page doesn't bring back a lesson marked not done elsewhere", () => {
  assert.deepEqual(afterSave({}, { s1: 1 }, { s1: 1 }, ids), {});
  assert.deepEqual(afterSave({}, { s1: 9 }, { s1: 1 }, ids), { s1: 9 }); // finished again since
});

test("an open practice page is sent only the lessons it doesn't have", () => {
  assert.deepEqual(unseen({ s1: 1, s2: 2 }, { s1: 1 }), { s2: 2 });
  assert.deepEqual(unseen({ s1: 1 }, { s1: 1, s2: 2 }), {});
});
