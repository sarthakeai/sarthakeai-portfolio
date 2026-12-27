import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/ClientLogoMarquee.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  fileName: "ClientLogoMarquee.tsx",
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function createHarness({ reducedMotion = false, compositor = false } = {}) {
  const refs = [];
  const frames = new Map();
  const cancelledFrames = new Set();
  let nextFrame = 1;
  let now = 0;
  let cleanup;
  let intersectionCallback;
  let resizeCallback;
  const stripListeners = new Map();
  const attributes = new Set();
  const firstSet = { getBoundingClientRect: () => ({ width: attributes.has("data-static") ? 160 : 200 }) };
  const track = { style: { removeProperty(name) { delete this[name]; } }, querySelector: () => firstSet };
  const animations = [];
  if (compositor) track.animate = (keyframes, options) => {
    let offset = 0;
    let started = now;
    const animation = {
      keyframes, options, cancelled: false,
      get currentTime() { return offset + now - started; },
      set currentTime(value) { offset = value; started = now; },
      cancel() { this.cancelled = true; },
    };
    animations.push(animation);
    return animation;
  };
  const strip = {
    clientWidth: 150,
    classList: { add() {}, remove() {} },
    hasAttribute: (name) => attributes.has(name),
    toggleAttribute(name, force) { if (force) attributes.add(name); else attributes.delete(name); },
    removeAttribute: (name) => attributes.delete(name),
    addEventListener(type, callback) { stripListeners.set(type, callback); },
    removeEventListener(type) { stripListeners.delete(type); },
    querySelector: () => firstSet,
    setPointerCapture() {},
    hasPointerCapture: () => false,
    releasePointerCapture() {},
  };
  const documentListeners = new Map();
  const document = {
    hidden: false,
    addEventListener(type, callback) { documentListeners.set(type, callback); },
    removeEventListener(type) { documentListeners.delete(type); },
  };
  const window = {
    matchMedia: () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: () => ({ columnGap: "40px" }),
    requestAnimationFrame(callback) {
      const id = nextFrame++;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      cancelledFrames.add(id);
      frames.delete(id);
    },
    clearTimeout() {},
    setTimeout() { return 1; },
  };
  class MockIntersectionObserver {
    constructor(callback) { intersectionCallback = callback; }
    observe() {}
    disconnect() {}
  }
  class MockResizeObserver {
    constructor(callback) { resizeCallback = callback; }
    observe() {}
    disconnect() {}
  }

  const react = {
    useRef: () => refs.shift(),
    useEffect: (effect) => { cleanup = effect(); },
  };
  const exports = {};
  refs.push({ current: strip }, { current: track });
  vm.runInNewContext(javascript, {
    exports,
    require(name) {
      if (name === "react") return react;
      if (name === "react/jsx-runtime") return { jsx: () => null };
      throw new Error(`Unexpected import: ${name}`);
    },
    window,
    document,
    performance: { now: () => now },
    IntersectionObserver: MockIntersectionObserver,
    ResizeObserver: MockResizeObserver,
  });
  exports.ClientLogoMarquee({ children: null });

  return {
    strip,
    track,
    frames,
    cancelledFrames,
    animations,
    resize(width) { strip.clientWidth = width; resizeCallback(); },
    advanceTime(delta) { now += delta; },
    listeners: stripListeners,
    setViewport(isIntersecting) { intersectionCallback([{ isIntersecting }]); },
    flushFrame(delta = 16) {
      const next = frames.entries().next().value;
      if (!next) return false;
      const [id, callback] = next;
      frames.delete(id);
      now += delta;
      callback(now);
      return true;
    },
    cleanup,
    makePointer(overrides) {
      return { isPrimary: true, pointerType: "touch", button: 0, pointerId: 1, clientX: 0, timeStamp: now, ...overrides };
    },
  };
}

test("a short logo track rests on wide viewports and resumes when it can fill the strip", () => {
  const harness = createHarness({ compositor: true });
  harness.setViewport(true);
  assert.equal(harness.animations.length, 1);
  harness.resize(250);
  assert.equal(harness.strip.hasAttribute("data-static"), true);
  assert.equal(harness.animations[0].cancelled, true);
  assert.equal(harness.track.style.transform, undefined);
  harness.listeners.get("pointerdown")(harness.makePointer({ clientX: 10 }));
  assert.equal(harness.frames.size, 0, "the static row does not grab or animate");
  harness.resize(250);
  assert.equal(harness.animations.length, 1, "measuring the same static row doesn't toggle it");
  harness.resize(195);
  assert.equal(harness.strip.hasAttribute("data-static"), false);
  assert.equal(harness.animations.length, 2);
  harness.cleanup();
});

test("empty coalesced pointer samples fall back to the pointer event", () => {
  const harness = createHarness();
  harness.setViewport(true);
  harness.listeners.get("pointerdown")(harness.makePointer({ clientX: 10, timeStamp: 10 }));
  harness.listeners.get("pointermove")(harness.makePointer({
    clientX: 24,
    timeStamp: 26,
    getCoalescedEvents: () => [],
  }));

  assert.equal(harness.flushFrame(), true);
  assert.match(harness.track.style.transform, /translate3d\(-186px, 0, 0\)/);
  harness.cleanup();
});

test("steady autoplay uses the compositor without a per-frame JavaScript loop", () => {
  const harness = createHarness({ compositor: true });
  harness.setViewport(true);
  assert.equal(harness.frames.size, 0);
  assert.equal(harness.animations.length, 1);
  assert.equal(harness.animations[0].options.duration, 34000);
  harness.advanceTime(250);
  harness.setViewport(false);
  assert.equal(harness.animations[0].cancelled, true);
  const position = harness.track.style.transform;
  harness.advanceTime(1000);
  harness.setViewport(true);
  assert.equal(harness.animations.length, 2);
  assert.equal(harness.track.style.transform, position, "offscreen resume retains the exact position");
  harness.cleanup();
  assert.equal(harness.animations[1].cancelled, true);
});

test("drag takes ownership at the compositor position and momentum hands it back seamlessly", () => {
  const harness = createHarness({ compositor: true });
  harness.setViewport(true);
  harness.advanceTime(3400);
  harness.listeners.get("pointerdown")(harness.makePointer({ clientX: 10 }));
  assert.equal(harness.animations[0].cancelled, true);
  assert.ok(Math.abs(Number(harness.track.style.transform.match(/translate3d\(([-.\d]+)px/)[1]) + 20) < 0.00001);
  harness.listeners.get("pointermove")(harness.makePointer({ clientX: 24, timeStamp: 3416 }));
  harness.flushFrame();
  assert.ok(Math.abs(Number(harness.track.style.transform.match(/translate3d\(([-.\d]+)px/)[1]) + 6) < 0.00001);
  const release = harness.track.style.transform;
  harness.listeners.get("pointerup")(harness.makePointer({ clientX: 24 }));
  assert.equal(harness.track.style.transform, release);
  for (let i = 0; i < 600 && harness.frames.size; i++) harness.flushFrame();
  assert.equal(harness.animations.length, 2);
  assert.equal(harness.frames.size, 0);
  const position = Number(harness.track.style.transform.match(/translate3d\(([-.\d]+)px/)[1]);
  assert.ok(Math.abs(-harness.animations[1].currentTime / 34000 * 200 - position) < 0.00001);
  harness.cleanup();
});

test("offscreen marquee cancels its pending animation frame", () => {
  const harness = createHarness();
  harness.setViewport(true);
  assert.equal(harness.frames.size, 1);

  harness.setViewport(false);

  assert.equal(harness.frames.size, 0);
  assert.equal(harness.cancelledFrames.size, 1);
  harness.cleanup();
});

test("reduced motion remains still until manually dragged", () => {
  const harness = createHarness({ reducedMotion: true });
  harness.setViewport(true);
  assert.equal(harness.frames.size, 0);

  harness.listeners.get("pointerdown")(harness.makePointer({ clientX: 10, timeStamp: 10 }));
  harness.listeners.get("pointermove")(harness.makePointer({ clientX: 24, timeStamp: 26 }));
  assert.equal(harness.frames.size, 1);
  harness.flushFrame();

  assert.match(harness.track.style.transform, /translate3d\(-186px, 0, 0\)/);
  assert.equal(harness.frames.size, 0);
  harness.cleanup();
});

test("release momentum is identical at 60 and 120 Hz", () => {
  function simulate(hz) {
    const harness = createHarness();
    harness.setViewport(true);
    harness.listeners.get("pointerdown")(harness.makePointer({ clientX: 10 }));
    harness.listeners.get("pointermove")(harness.makePointer({ clientX: 24, timeStamp: 16 }));
    harness.flushFrame();
    const releasedPosition = harness.track.style.transform;
    harness.listeners.get("pointerup")(harness.makePointer({ clientX: 24 }));
    assert.equal(harness.track.style.transform, releasedPosition, "release must not reset position");
    for (let i = 0; i < hz; i++) harness.flushFrame(1000 / hz);
    const position = Number(harness.track.style.transform.match(/translate3d\(([-.\d]+)px/)[1]);
    harness.cleanup();
    assert.equal(harness.frames.size, 0);
    assert.equal(harness.listeners.size, 0);
    return position;
  }
  assert.ok(Math.abs(simulate(60) - simulate(120)) < 0.00001);
});
