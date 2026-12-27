import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

test("production modal CSS retains blur for Chrome/Android and Safari", async () => {
  const directory = new URL("../dist/client/_next/static/css/", import.meta.url);
  const files = (await readdir(directory)).filter(file => file.endsWith(".css"));
  const css = (await Promise.all(files.map(file => readFile(new URL(file, directory), "utf8")))).join("\n");
  const sharedRule = css.match(/\.editorial-overlay,\.video-modal\{([^}]+)\}/)?.[1];
  assert.ok(sharedRule, "all modal backdrops share the same production rule");
  assert.match(sharedRule, /(?:^|;)backdrop-filter:blur\(2px\)/);
  assert.match(sharedRule, /-webkit-backdrop-filter:blur\(2px\)/);
  assert.match(css, /prefers-reduced-transparency:reduce[^}]+\}\.editorial-overlay,\.video-modal\{[^}]*backdrop-filter:none/);
});
