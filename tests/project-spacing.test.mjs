import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("project spacing stays compact and does not double-count the mobile header", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const project = css.match(/\.case-study-page\s*\{([^}]+)\}/)?.[1];
  assert.ok(project);
  assert.match(project, /--case-study-content-gap: clamp\(1\.5rem, 3vw, 2\.5rem\)/);
  assert.match(project, /--case-study-section-gap: clamp\(2rem, 4vw, 3rem\)/);
  assert.match(project, /padding-top: calc\(var\(--site-header-height\) \+ var\(--case-study-section-gap\)\)/);
  assert.match(css, /@media \(max-width: 50rem\)\s*\{[^}]*\.standalone-page\s*\{[^}]*\}[\s\S]*?\.standalone-page\.case-study-page\s*\{\s*padding-top: 2rem;/);
  assert.match(css, /\.case-study-page > \.standalone-page-header\s*\{[^}]*padding-bottom: var\(--case-study-content-gap\)/);
  assert.match(css, /\.case-study-page > \.case-study-media\s*\{[^}]*padding-top: var\(--case-study-content-gap\)/);
  assert.match(css, /\.case-study-page > \.standalone-page-header \+ \.case-study-media\s*\{\s*padding-top: 0;/);
  for (const selector of ["case-study-story", "case-study-navigation"]) {
    assert.match(css, new RegExp(`\\.${selector}\\s*\\{[^}]*margin-top: var\\(--case-study-section-gap\\)`));
  }
});

test("Work heading stays compact below the mobile header while desktop keeps its spacing", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 50rem\)\s*\{[\s\S]*?\.standalone-page\.work-index-page \{ padding-top: 1\.5rem; \}/);
  assert.doesNotMatch(css, /@media \(max-width: 40rem\)\s*\{\s*\.standalone-page\.work-index-page/);
  assert.match(css, /\.work-index-page \{ padding-top: clamp\(7rem, 8vw, 8\.5rem\); \}/);
});
