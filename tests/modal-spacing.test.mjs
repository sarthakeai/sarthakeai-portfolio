import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("project panels account for overlay insets in every responsive mode", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const panel = css.match(/\.video-modal-inner\s*\{([^}]+)\}/)?.[1];
  assert.ok(panel);
  assert.match(panel, /max-height: min\(var\(--project-modal-height-cap\), calc\(100dvh - var\(--project-modal-inset-top\) - var\(--project-modal-inset-bottom\)\)\)/,
    "a viewport percentage alone can overrun the padded overlay");
  assert.match(css, /\.video-modal\s*\{[^}]*padding: var\(--project-modal-inset-top\) [^;]+ var\(--project-modal-inset-bottom\);/,
    "panel bounds and overlay padding must share their vertical insets");
  assert.match(css, /\.video-modal\s*\{[^}]*--project-modal-inset-top: calc\(4\.5rem \+ env\(safe-area-inset-top\)\);[^}]*--project-modal-height-cap: 92dvh;/,
    "mobile panels retain header clearance and the existing height cap");
  assert.match(css, /\.video-modal:not\(\.video-modal-short-form\)\s*\{[^}]*--project-modal-inset-bottom: 0px;/,
    "full-width mobile panels still meet the bottom edge");
  assert.match(css, /\.short-form-project-viewer\s*\{[^}]*--project-modal-inset-top: 0px;[^}]*--project-modal-inset-bottom: max\(\.25rem, env\(safe-area-inset-bottom\)\);[^}]*--project-modal-height-cap: 84dvh;/,
    "shorts retain their bottom-sheet geometry and safe-area inset");
  const panelRules = [...css.matchAll(/(?:^|\n)\s*[^{\n]*\.video-modal-inner[^{\n]*\{([^}]+)\}/g)];
  for (const [, declarations] of panelRules) {
    assert.doesNotMatch(declarations, /max-height:\s*\d+(?:\.\d+)?dvh\s*;/,
      "a later responsive rule must not bypass the inset-aware panel bound");
  }
});
