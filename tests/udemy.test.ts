import test from "node:test";
import assert from "node:assert/strict";
import { udemyChoices, udemyCourseUrl } from "../src/model.ts";

test("any address inside a Udemy course leads back to that course", () => {
  const home = "https://www.udemy.com/course/sql-basics/";
  for (const s of [
    home,
    "https://www.udemy.com/course/sql-basics",
    " https://www.udemy.com/course/sql-basics/?couponCode=X ",
    "https://www.udemy.com/course/sql-basics/learn/lecture/12#overview",
  ])
    assert.equal(udemyCourseUrl(s), home);
  assert.equal(udemyCourseUrl("https://example.com/a?b=1"), "https://example.com/a?b=1");
  assert.equal(udemyCourseUrl("https://example.com/udemy.com/course/x/"), "https://example.com/udemy.com/course/x/");
});

test("a lesson offers each saved Udemy course once, and prefers this course's own copy", () => {
  const u = (id: string, course: string, slug: string, targets: string[] = []) => ({
    id,
    course,
    url: `https://www.udemy.com/course/${slug}/`,
    title: slug,
    links: targets.map(t => ({ target_id: t, url: `https://www.udemy.com/course/${slug}/` })),
  });
  const all = [
    u("1", "other", "sql"),
    u("2", "here", "sql"),
    u("3", "other", "dax"),
    u("4", "here", "dbt", ["l1"]),
    u("5", "here", "etl", ["l2"]),
  ];
  assert.deepEqual(
    udemyChoices(all, "here", "l1").map(x => x.id),
    ["2", "5", "3"],
  );
});
