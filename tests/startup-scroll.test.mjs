import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
const scriptMatch = layout.match(/const startupScrollScript = `([\s\S]*?)`;/);
assert.ok(scriptMatch, "startup scroll script is present in the layout");
const startupScrollScript = scriptMatch[1];

function createTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, callback, options = {}) {
      const entries = listeners.get(type) ?? [];
      entries.push({ callback, once: options.once === true });
      listeners.set(type, entries);
    },
    removeEventListener(type, callback) {
      listeners.set(type, (listeners.get(type) ?? []).filter((entry) => entry.callback !== callback));
    },
    dispatch(type, detail = {}) {
      const entries = [...(listeners.get(type) ?? [])];
      for (const entry of entries) {
        entry.callback({ type, ...detail });
        if (entry.once) this.removeEventListener(type, entry.callback);
      }
    },
  };
}

function createEnvironment(hash, navigationType = "navigate") {
  const windowTarget = createTarget();
  const documentTarget = createTarget();
  const rafs = new Map();
  const scrollIntoViewCalls = [];
  const scrollToCalls = [];
  let nextFrame = 1;
  let resizeCallback;
  let resolveFonts;
  const fontsReady = new Promise((resolve) => { resolveFonts = resolve; });
  const root = { style: { scrollBehavior: "smooth" }, dataset: {} };
  const target = { scrollIntoView: (options) => scrollIntoViewCalls.push(options) };

  class MockResizeObserver {
    constructor(callback) { resizeCallback = callback; }
    observe() {}
    disconnect() {}
  }

  const window = Object.assign(windowTarget, {
    requestAnimationFrame(callback) {
      const id = nextFrame++;
      rafs.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) { rafs.delete(id); },
    scrollTo(...args) { scrollToCalls.push(args); },
  });
  const document = Object.assign(documentTarget, {
    readyState: "complete",
    body: {},
    documentElement: root,
    fonts: { ready: fontsReady },
    querySelector() { return target; },
  });
  const history = {
    scrollRestoration: "auto",
    replaceState() {},
  };
  const location = { hash, pathname: "/", search: "" };
  const context = {
    window,
    document,
    history,
    location,
    performance: { getEntriesByType: () => [{ type: navigationType }] },
    ResizeObserver: MockResizeObserver,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
  };

  vm.runInNewContext(startupScrollScript, context);
  const flushNextFrame = () => {
    const next = rafs.entries().next().value;
    if (!next) return;
    const [id, callback] = next;
    rafs.delete(id);
    callback(16);
  };

  return {
    scrollIntoViewCalls,
    scrollToCalls,
    history,
    showPersistedPage() { window.dispatch("pageshow", { persisted: true }); },
    root,
    dispatchInteraction(type) { window.dispatch(type); },
    flushNextFrame,
    settleDeferredWork: async () => {
      window.dispatch("load");
      document.dispatch("DOMContentLoaded");
      resizeCallback?.();
      resolveFonts();
      await Promise.resolve();
      await Promise.resolve();
      while (rafs.size) flushNextFrame();
    },
  };
}

test("Back/Forward navigation preserves native restoration without top or hash resets", async () => {
  for (const hash of ["", "#work"]) {
    const environment = createEnvironment(hash, "back_forward");
    await environment.settleDeferredWork();
    assert.equal(environment.history.scrollRestoration, "auto");
    assert.equal(environment.root.dataset.historyRestore, "true");
    assert.equal(environment.scrollToCalls.length, 0);
    assert.equal(environment.scrollIntoViewCalls.length, 0);
  }
});

test("reload prevents competing native restoration, then restores normal history behavior", async () => {
  const environment = createEnvironment("", "reload");
  assert.equal(environment.history.scrollRestoration, "manual");
  environment.dispatchInteraction("pageshow");
  await environment.settleDeferredWork();
  assert.equal(environment.history.scrollRestoration, "auto");
});

test("returning from the back-forward cache does not reset the saved position", async () => {
  const environment = createEnvironment("");
  await environment.settleDeferredWork();
  const calls = environment.scrollToCalls.length;
  environment.showPersistedPage();
  assert.equal(environment.scrollToCalls.length, calls);
});

for (const interaction of ["wheel", "touchstart", "pointerdown", "keydown"]) {
  test(`hash alignment stops after ${interaction}`, async () => {
    const environment = createEnvironment("#work");

    environment.flushNextFrame();
    environment.dispatchInteraction(interaction);
    await environment.settleDeferredWork();

    assert.equal(environment.scrollIntoViewCalls.length, 0);
  });

  test(`top reset stops after ${interaction}`, async () => {
    const environment = createEnvironment("");
    const callsBeforeInteraction = environment.scrollToCalls.length;

    environment.flushNextFrame();
    environment.dispatchInteraction(interaction);
    await environment.settleDeferredWork();

    assert.equal(environment.scrollToCalls.length, callsBeforeInteraction);
  });
}
