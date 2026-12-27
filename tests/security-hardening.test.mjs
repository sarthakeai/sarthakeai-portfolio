import assert from "node:assert/strict";
import "./cloudflare-node-runtime.mjs";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as calendlyDay from "../app/calendly-day.mjs";

const headerSource = await readFile(new URL("../worker/security-headers.ts", import.meta.url), "utf8");
const headerContext = vm.createContext({ URL, Headers, Response });
vm.runInContext(ts.transpileModule(headerSource.replace("export function", "function"), {}).outputText, headerContext);
const secure = headerContext.withSecurityHeaders;
const limitSource = await readFile(new URL("../worker/api-rate-limit.ts", import.meta.url), "utf8");
const limitContext = vm.createContext({ URL, Response });
vm.runInContext(ts.transpileModule(limitSource.replace("export type", "type").replace("export async function", "async function"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText, limitContext);
const limitApi = limitContext.limitPublicApi;

test("API limiter rejects excess traffic, ignores spoofed forwarded IPs, and handles encoded route aliases", async () => {
  const keys = [];
  const limiter = { async limit({ key }) { keys.push(key); return { success: false }; } };
  for (const path of ["/api/calendly-availability?refresh=1", "/api/youtube-latest/", "/api/%63alendly-availability"]) {
    const response = await limitApi(new Request(`https://sarthakeai.com${path}`, {
      headers: { "CF-Connecting-IP": "192.0.2.1", "X-Forwarded-For": "forged" },
    }), limiter);
    assert.equal(response.status, 429);
    assert.equal(response.headers.get("Retry-After"), "60");
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  }
  assert.deepEqual(keys, [
    "sarthakeai-public-api:/api/calendly-availability:192.0.2.1",
    "sarthakeai-public-api:/api/youtube-latest:192.0.2.1",
    "sarthakeai-public-api:/api/calendly-availability:192.0.2.1",
  ]);
});

test("API protection fails closed in production while allowing ordinary pages and local previews", async () => {
  assert.equal((await limitApi(new Request("https://sarthakeai.com/api/youtube-latest"))).status, 503);
  assert.equal(await limitApi(new Request("http://localhost:3047/api/youtube-latest")), null);
  assert.equal(await limitApi(new Request("https://sarthakeai.com/work/shorts")), null);
  const request = new Request("https://sarthakeai.com/api/youtube-latest", { headers: { "CF-Connecting-IP": "192.0.2.1" } });
  assert.equal(await limitApi(request, { async limit() { return { success: true }; } }), null);
  assert.equal((await limitApi(request, { async limit() { throw new Error("private failure"); } })).status, 503);
});

test("production security headers protect documents without blocking calendar or video embeds", async () => {
  const response = secure(new Response("page", { headers: { "Content-Type": "text/html", "Vary": "RSC" } }),
    new Request("https://sarthakeai.com/work"));
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(response.headers.get("Strict-Transport-Security"), "max-age=31536000");
  assert.equal(response.headers.get("X-Frame-Options"), "SAMEORIGIN");
  assert.match(response.headers.get("Content-Security-Policy"), /frame-ancestors 'self'/);
  assert.doesNotMatch(response.headers.get("Content-Security-Policy"), /frame-src|script-src|default-src/);
  assert.equal(response.headers.get("Vary"), "RSC");
  assert.equal(await response.text(), "page");
});

test("local and hosted previews remain embeddable; HTTP does not receive HSTS", () => {
  for (const url of ["http://localhost:3000", "https://example.chatgpt.site", "https://preview.workers.dev"]) {
    const response = secure(new Response(null), new Request(url));
    assert.equal(response.headers.get("X-Frame-Options"), null);
    assert.equal(response.headers.get("Strict-Transport-Security"), null);
  }
  assert.equal(secure(new Response(null), new Request("http://sarthakeai.com")).headers.get("Strict-Transport-Security"), null);
});

test("security wrapper preserves range, redirect, and error response semantics", async () => {
  for (const status of [206, 301, 404, 416, 502]) {
    const response = secure(new Response("original", { status, headers: {
      "Content-Range": "bytes 0-7/100", Location: "https://sarthakeai.com/", "Cache-Control": "private, no-store",
    } }), new Request("https://sarthakeai.com/work/video.mp4"));
    assert.equal(response.status, status);
    assert.equal(response.headers.get("Content-Range"), "bytes 0-7/100");
    assert.equal(response.headers.get("Location"), "https://sarthakeai.com/");
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    assert.equal(await response.text(), "original");
  }
});

const routeSource = await readFile(new URL("../app/api/calendly-availability/route.ts", import.meta.url), "utf8");
const cacheFunction = routeSource.slice(routeSource.indexOf("async function getAvailableStartTimes("), routeSource.indexOf('export const dynamic'));
function availabilityHarness(request) {
  let now = 100_000;
  const context = vm.createContext({ Date: { now: () => now }, requestAvailableStartTimes: request,
    CACHE_TTL_MS: 60_000, MIN_REFRESH_INTERVAL_MS: 10_000,
    availabilityCache: null, lastAvailabilityAttempt: -Infinity });
  vm.runInContext(ts.transpileModule(cacheFunction, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return { load: context.getAvailableStartTimes, advance(ms) { now += ms; } };
}

test("concurrent refreshes respect cooldown without sharing request-scoped I/O", async () => {
  let calls = 0;
  let resolve;
  const harness = availabilityHarness(() => { calls++; return new Promise((done) => { resolve = done; }); });
  const first = harness.load("server-token", true);
  await assert.rejects(harness.load("server-token", true), /cooldown/);
  assert.equal(calls, 1);
  resolve(["slot"]);
  await first;
  await harness.load("server-token", true);
  assert.equal(calls, 1);
  harness.advance(10_001);
  const refreshed = harness.load("server-token", true);
  assert.equal(calls, 2);
  resolve(["new-slot"]);
  assert.deepEqual(await refreshed, ["new-slot"]);
});

test("an abandoned upstream request cannot strand a later visitor", async () => {
  let calls = 0;
  const harness = availabilityHarness(() => ++calls === 1 ? new Promise(() => {}) : Promise.resolve(["fresh-slot"]));
  void harness.load("server-token", false);
  harness.advance(10_001);
  assert.deepEqual(await harness.load("server-token", false), ["fresh-slot"]);
  assert.equal(calls, 2);
});

test("failed upstream requests cannot be hammered during retry cooldown and can recover", async () => {
  let calls = 0;
  const harness = availabilityHarness(async () => { calls++; throw new Error("upstream failed"); });
  await assert.rejects(harness.load("server-token", true), /upstream failed/);
  await assert.rejects(harness.load("server-token", true), /cooldown/);
  assert.equal(calls, 1);
  harness.advance(10_001);
  await assert.rejects(harness.load("server-token", true), /upstream failed/);
  assert.equal(calls, 2);
});

test("built worker applies headers to actual server-rendered pages", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  for (const path of ["/", "/work/shorts"]) {
    const response = await worker.fetch(new Request(`https://sarthakeai.com${path}`), env, ctx);
    assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(response.headers.get("X-Frame-Options"), "SAMEORIGIN");
    assert.equal(response.status, 200);
    await response.text();
  }
});

test("availability rejects malicious timezone inputs before accessing upstream services", async () => {
  let fetches = 0;
  const serverEnv = { CALENDLY_ACCESS_TOKEN: "test-private-token", CALENDLY_EVENT_TYPE_URI: "https://api.calendly.com/event_types/test" };
  const exports = {};
  const context = vm.createContext({ exports, URL, URLSearchParams, Response, AbortSignal,
    console: { error() {} },
    require(name) { return name === "cloudflare:workers" ? { env: serverEnv } : calendlyDay; },
    fetch: async () => { fetches++; throw new Error("upstream private details"); },
  });
  vm.runInContext(ts.transpileModule(routeSource, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
  } }).outputText, context);
  for (const zone of ["invalid-zone", "' OR 1=1 --", "<script>alert(1)</script>", "../.env"]) {
    const response = await exports.GET(new Request(`https://sarthakeai.com/api/calendly-availability?timeZone=${encodeURIComponent(zone)}`));
    assert.equal(response.status, 400);
    assert.equal(fetches, 0);
  }
  const response = await exports.GET(new Request("https://sarthakeai.com/api/calendly-availability?timeZone=UTC"));
  assert.equal(response.status, 502);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await response.json(), { availableSlots: null });
  assert.equal(fetches, 1);
});

test("image optimizer cannot proxy arbitrary external or internal network targets", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  let assetFetches = 0;
  const env = {
    ASSETS: { fetch: async () => { assetFetches++; return new Response(null, { status: 404 }); } },
    PUBLIC_API_RATE_LIMITER: { async limit() { return { success: true }; } },
  };
  for (const target of ["https://example.com/test.jpg", "http://169.254.169.254/latest/meta-data/", "//example.com/test.jpg"]) {
    const query = new URLSearchParams({ url: target, w: "640", q: "75" });
    const response = await worker.fetch(new Request(`https://sarthakeai.com/_vinext/image?${query}`, {
      headers: { "CF-Connecting-IP": "192.0.2.1" },
    }), env, { waitUntil() {} });
    assert.equal(response.status, 400);
    await response.text();
  }
  assert.equal(assetFetches, 0);
});

test("worker blocks disallowed methods, oversized URLs, and malformed video range DoS without buffering assets", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  let assetFetches = 0;
  const env = {
    ASSETS: { fetch: async () => { assetFetches++; return new Response(new Uint8Array(1024), { status: 200 }); } },
    PUBLIC_API_RATE_LIMITER: { async limit() { return { success: true }; } },
  };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  for (const method of ["PUT", "DELETE", "PATCH"]) {
    const res = await worker.fetch(new Request("https://sarthakeai.com/", { method }), env, ctx);
    assert.equal(res.status, 405);
    assert.equal(res.headers.get("Permissions-Policy"), "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  }

  const longUrl = `https://sarthakeai.com/?q=${"a".repeat(2200)}`;
  assert.equal((await worker.fetch(new Request(longUrl), env, ctx)).status, 414);

  // Malformed multi-range and garbage Range headers must be rejected BEFORE fetching/buffering video bytes.
  for (const badRange of ["bytes=0-1, 2-3, 4-5", "bytes=garbage", "bytes=-", `bytes=0-${"9".repeat(70)}`]) {
    const res = await worker.fetch(new Request("https://sarthakeai.com/work/swan/swan-short-01-preview.mp4", {
      headers: { Range: badRange },
    }), env, ctx);
    assert.equal(res.status, 416);
  }
  assert.equal((await worker.fetch(new Request("https://sarthakeai.com/work/swan/swan-short-01-preview.mp4", { method: "POST" }), env, ctx)).status, 405);
  assert.equal((await worker.fetch(new Request("https://sarthakeai.com/api/calendly-availability", { method: "POST", headers: { "CF-Connecting-IP": "192.0.2.1" } }), env, ctx)).status, 405);
  assert.equal(assetFetches, 0);
});
