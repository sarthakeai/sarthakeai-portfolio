import assert from "node:assert/strict";
import test from "node:test";
import { createAvailabilityRequest } from "../app/availability-request.mjs";

test("initial load and Connect share one fetch and recover after completion", async () => {
  let calls = 0;
  let finish;
  const load = createAvailabilityRequest(async (_, options) => {
    assert.ok(options.signal instanceof AbortSignal);
    calls++;
    return new Promise(resolve => { finish = resolve; });
  });
  const initial = load("/api/calendly-availability");
  const connect = load("/api/calendly-availability");
  assert.equal(initial, connect);
  assert.equal(calls, 1);
  finish(Response.json({ availableSlots: 3 }));
  assert.equal(await connect, 3);
  const reopen = load("/api/calendly-availability");
  finish(Response.json({ availableSlots: 2 }));
  assert.equal(await reopen, 2);
  assert.equal(calls, 2);
});

test("rate limiting respects Retry-After and automatically permits requests after recovery", async () => {
  let now = 0;
  let calls = 0;
  const load = createAvailabilityRequest(async () => {
    calls++;
    return calls === 1 ? new Response(null, { status: 429, headers: { "Retry-After": "60" } })
      : Response.json({ availableSlots: 0 });
  }, () => now);
  await assert.rejects(load("/api"));
  assert.equal(await load("/api"), null);
  now = 59_999;
  assert.equal(await load("/api"), null);
  assert.equal(calls, 1);
  now = 60_001;
  assert.equal(await load("/api"), 0);
  assert.equal(calls, 2);
});

test("network errors and invalid payloads cannot poison future requests", async () => {
  for (const bad of [() => { throw new Error("offline"); }, () => Response.json({ availableSlots: -1 }), () => Response.json({ availableSlots: "3" })]) {
    let calls = 0;
    const load = createAvailabilityRequest(async () => ++calls === 1 ? bad() : Response.json({ availableSlots: 1 }));
    await assert.rejects(load("/api"));
    assert.equal(await load("/api"), 1);
  }
});
