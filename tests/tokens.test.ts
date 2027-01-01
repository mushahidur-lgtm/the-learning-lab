// Words and edges stay readable in the light and the dark theme, whatever the colours become.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8"),
  styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const tokens = new Map<string, [string, string]>();
for (const m of css.matchAll(/--([\w-]+): (?:light-dark\((#\w{6}), (#\w{6})\)|(#\w{6}));/g))
  tokens.set(m[1], m[4] ? [m[4], m[4]] : [m[2], m[3]]);
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const WORDS: Record<string, string> = {
  ink: "paper surface wash pick right glow danger-wash",
  grey: "paper surface",
  "grey-strong": "wash pick right",
  plum: "paper surface wash pick glow",
  "on-plum": "plum plum-hover",
  "teal-ink": "paper surface right",
  "on-teal": "teal teal-ink",
  danger: "paper surface danger-wash",
  "on-spark": "spark",
  "on-book": "book-1 book-2 book-3 book-4 book-5 book-6",
};
const EDGES: Record<string, string> = { control: "paper surface", teal: "paper surface track" };

test("every colour pair in use meets WCAG AA in both themes", () => {
  for (const [list, needs] of [
    [WORDS, 4.5],
    [EDGES, 3],
  ] as const)
    for (const [front, grounds] of Object.entries(list))
      for (const ground of grounds.split(" "))
        for (const i of [0, 1]) {
          const c = contrast(tokens.get(front)![i], tokens.get(ground)![i]);
          assert.ok(c >= needs, `${front} on ${ground}, ${["light", "dark"][i]}: ${c.toFixed(2)}, needs ${needs}`);
        }
});

test("the practice page has the app's colours", () => {
  const page = readFileSync(new URL("../tools/practice.html", import.meta.url), "utf8"),
    ours = new Set([...tokens.values()].flat());
  const look = page.slice(0, page.indexOf("</style>"));
  for (const c of look.match(/#[0-9a-f]{6}\b/g)!) assert.ok(ours.has(c), `${c} isn't in tokens.css`);
});

test("colours are typed only in tokens.css", () => {
  assert.deepEqual(styles.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi), null);
});
