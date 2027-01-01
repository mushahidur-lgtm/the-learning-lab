import assert from "node:assert/strict";
import test from "node:test";
import { withTheme } from "../src/theme.ts";

test("a course page is told the app's theme, unless it follows the device", () => {
  const page = `<!DOCTYPE html>\n<html lang="en"><head></head><body>a <html b</body></html>`;
  assert.equal(withTheme(page, "light"), page.replace("<html", `<html data-theme="light"`));
  assert.equal(withTheme(page, "auto"), page);
  assert.equal(withTheme(page, "auto", "hidden"), page.replace("<html", `<html data-pip="hidden"`));
  assert.equal(withTheme(page, "dark", "quiet"), page.replace("<html", `<html data-theme="dark" data-pip="quiet"`));
  assert.equal(withTheme("<p>No html tag</p>", "dark"), "<p>No html tag</p>");
});
