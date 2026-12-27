import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("testimonial supporting text uses readable body type instead of display sizing", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const body = css.match(/\.testimonial-body\s*\{([^}]+)\}/)?.[1];
  assert.ok(body);
  for (const rule of ["max-width: 32rem", "font-size: 1rem", "font-weight: 400", "font-style: normal", "line-height: 1.6", "letter-spacing: normal", "text-wrap: wrap"]) assert.ok(body.includes(rule), rule);
  assert.match(body, /font-family: var\(--font-geist-sans\)/);
  assert.doesNotMatch(css, /\.testimonial-body\s*\{[^}]*font-size:\s*(?:clamp|1\.0625rem)/);
});
