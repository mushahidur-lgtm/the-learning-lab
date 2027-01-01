import assert from "node:assert/strict";
import { test } from "node:test";
import { emptied, framed, isTime, MAX_STATE, readMessage, readPractice } from "../src/practice.ts";

const ids = new Set(["s1"]);
test("only known messages in the right shape get through", () => {
  assert.deepEqual(readMessage({ type: "course:open", lesson: "s1" }, ids), { type: "open", lesson: "s1" });
  assert.deepEqual(readMessage({ type: "course:save", data: { P: { q: {} }, extra: 1 } }, ids), {
    type: "save",
    state: { P: { q: {} } },
  });
  for (const x of [null, 5, "course:save", {}, { type: 5 }, { type: "other:save" }])
    assert.equal(readMessage(x, ids), null);
  for (const x of [
    { type: "course:open", lesson: "zz" },
    { type: "course:open" },
    { type: "course:save" },
    { type: "course:save", data: [] },
    { type: "course:reset", data: "x" },
    { type: "course:delete" },
  ])
    assert.equal(readMessage(x, ids)!.type, "bad", JSON.stringify(x));
});
test("practice data that could spoil the saved results is refused with a reason", () => {
  const loop: any = { P: {} };
  loop.P.self = loop;
  for (const x of [
    loop,
    { P: [] },
    { P: { q: [] } },
    { P: { read: 5 } },
    { P: { mocks: {} } },
    { X: "x" },
    { P: { n: "\u0000" } },
    { P: { n: "\ud800" } },
    { P: { n: "x".repeat(MAX_STATE) } },
  ])
    assert.equal(typeof readPractice(x), "string");
  assert.deepEqual(readPractice({ P: { q: { a: [1, 0, 1, 5] }, mocks: [] }, X: null }), {
    P: { q: { a: [1, 0, 1, 5] }, mocks: [] },
  });
  assert.deepEqual([1e300, -1, 0, NaN, "5", Date.now()].map(isTime), [false, false, false, false, false, true]);
});
test("losing every answer counts as emptied; the end of a set doesn't", () => {
  const full = { P: { q: { a: [1, 0] } }, X: { dr: {} } };
  assert.deepEqual(
    [
      emptied(full, { P: { q: {}, read: { s1: 5 } } }),
      emptied(full, { P: full.P, X: {} }),
      emptied({ P: { q: {} } }, { P: { q: {} } }),
      emptied(undefined, full),
    ],
    [true, false, false, false],
  );
});
test("web fonts are taken out and the app's fonts go in, before the page's own styles", () => {
  const out = framed(
    `<html><head lang="en"><link rel="stylesheet" href="https://fonts.example/x"><link href=//cdn.example/y><link rel="icon" href="data:,"><style>a{}</style></head>`,
    "@font-face{src:url(data:font)}",
  );
  assert.match(out, /<head lang="en"><style>@font-face.*data:font/);
  assert.doesNotMatch(out, /example/);
  assert.match(out, /rel="icon"/);
});
