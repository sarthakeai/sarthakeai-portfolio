import "./cloudflare-node-runtime.mjs";
import assert from "node:assert/strict";
import test from "node:test";

test("actual document CSP uses unpredictable per-response nonces, including bootstrap and custom scripts", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const nonces = [];
  for (const path of ["/", "/work/shorts", "/"]) {
    const response = await worker.fetch(new Request(`https://sarthakeai.com${path}`, {
      headers: { "x-site-script-nonce": "attacker-supplied", "Content-Security-Policy": "script-src 'unsafe-inline'" },
    }), env, ctx);
    const policy = response.headers.get("Content-Security-Policy");
    const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
    assert.ok(nonce);
    nonces.push(nonce);
    assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval|attacker-supplied/);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    const html = await response.text();
    const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].filter(([, attrs]) => !attrs.includes('type="application/ld+json"'));
    assert.ok(scripts.length > 2);
    for (const [, attrs] of scripts) assert.ok(attrs.includes(`nonce="${nonce}"`), `Missing nonce: ${attrs}`);
  }
  assert.equal(new Set(nonces).size, 3);
});
