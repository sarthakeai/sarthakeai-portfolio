import assert from "node:assert/strict";
import "./cloudflare-node-runtime.mjs";
import { readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import test from "node:test";

test("all shipped browser JavaScript stays below the measured bundle budget", async () => {
  // Total across every route/lazy chunk, not an initial-transfer or CWV claim.
  const root = new URL("../dist/client/", import.meta.url);
  const files = (await readdir(root, { recursive: true })).filter(name => name.endsWith(".js"));
  let total = 0;
  let largest = 0;
  for (const file of files) {
    const size = gzipSync(await readFile(new URL(file.replaceAll("\\", "/"), root))).length;
    total += size;
    largest = Math.max(largest, size);
  }
  assert.ok(total < 200 * 1024, `Browser JS gzip ${total} exceeds 200 KiB budget`);
  assert.ok(largest < 80 * 1024, `Largest JS chunk gzip ${largest} exceeds 80 KiB budget`);
});

test("below-the-fold portfolio artwork does not compete with the hero for priority", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const response = await worker.fetch(new Request("http://localhost/"), {
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  const html = await response.text();
  const portfolio = html.slice(html.indexOf('id="work"'), html.indexOf('id="about"'));
  assert.ok(portfolio.length > 0);
  assert.doesNotMatch(portfolio, /fetchPriority="high"/i);
});
