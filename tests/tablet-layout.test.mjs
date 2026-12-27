import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("tablet-only overrides keep three shorts and the intentional About and testimonial layouts", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const tablet = css.match(/@media \(min-width: 48rem\) and \(max-width: 73\.75rem\) \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(tablet, "overrides are bounded to 768–1180px");
  assert.match(tablet, /\.shorts-grid \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\); \}/);
  assert.match(tablet, /\.shorts-grid > \.short-card:nth-child\(n \+ 4\) \{ display: none; \}/);
  assert.match(tablet, /grid-template-columns: minmax\(0, 2fr\) minmax\(0, 3fr\);/);
  assert.match(tablet, /grid-template-areas: "portrait label" "portrait title" "portrait intro" "portrait story" "portrait stats"/);
  assert.match(tablet, /\.about-copy \{ display: contents; \}/);
  assert.match(tablet, /\.about-portrait \{ width: 100%; height: 100%; margin: 0; \}/, "portrait fills the complete tablet copy column");
  assert.match(tablet, /\.about-stats \{[^}]*align-self: end;/, "statistics align with the portrait's lower edge");
  assert.match(tablet, /\.about-stats \{ grid-area: stats;/, "About statistics sit below the story button in the copy column");
  assert.match(tablet, /\.testimonial-entry \{ grid-template-columns: minmax\(0, 2fr\) minmax\(0, 3fr\);[^}]*align-items: start;/);
  assert.match(tablet, /\.testimonial-pull \{ max-width: none; font-size: clamp\(1\.5rem, 2\.5vw, 1\.875rem\);/);
  assert.match(tablet, /\.testimonial-entry:first-child \.testimonial-portrait \{ height: 100%; \}/, "the first portrait fills its taller tablet testimonial row");
  assert.equal((css.match(/\.short-card:nth-child\(n \+ 4\)/g) ?? []).length, 1, "the initial limit must not leak outside tablet");
});
