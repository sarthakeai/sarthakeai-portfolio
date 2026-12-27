import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/MotionController.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;

function setup({ reduced = false, supported = true, restored = false, positions = [100, 150, 300, 1000] } = {}) {
  const listeners = new Map();
  const observed = new Set();
  let reads = 0;
  let callback;
  let cleanup;
  class Element {
    constructor(top) {
      this.top = top;
      this.classes = new Set();
      this.classList = {
        add: (...names) => names.forEach((name) => this.classes.add(name)),
        remove: (...names) => names.forEach((name) => this.classes.delete(name)),
      };
    }
    getBoundingClientRect() { reads++; return { top: this.top, bottom: this.top + 100 }; }
    closest() { return this; }
  }
  const elements = positions.map((top) => new Element(top));
  const motion = {
    matches: reduced,
    addEventListener: (type, fn) => listeners.set(`motion:${type}`, fn),
    removeEventListener: (type) => listeners.delete(`motion:${type}`),
  };
  class Observer {
    constructor(fn) { callback = fn; }
    observe(element) { observed.add(element); }
    unobserve(element) { observed.delete(element); }
    disconnect() { observed.clear(); }
  }
  const document = {
    documentElement: { dataset: { historyRestore: restored ? "true" : undefined } },
    querySelectorAll(selector) {
      assert.equal(selector, ".work-index-page [data-work-reveal], .case-study-page [data-project-reveal], .case-study-page > .case-study-media > figure");
      return elements;
    },
    addEventListener: (type, fn) => listeners.set(type, fn),
    removeEventListener: (type) => listeners.delete(type),
  };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, document, Element, IntersectionObserver: Observer,
    window: { innerHeight: 844, matchMedia: () => motion, ...(supported ? { IntersectionObserver: Observer } : {}) },
    require: () => ({ useLayoutEffect: (fn) => { cleanup = fn(); }, useEffect: () => {} }),
  });
  exports.MotionController();
  return { elements, observed, listeners, motion, cleanup, reads: () => reads, enter: (element, isIntersecting = true) => callback([{ target: element, isIntersecting }]) };
}

test("hydration leaves visible CSS entrances alone and arms only offscreen cards", () => {
  const state = setup();
  assert.equal(state.elements[0].classes.size, 0);
  const pending = state.elements[3];
  assert.ok(pending.classes.has("work-reveal-pending"));
  assert.ok(state.observed.has(pending));
  state.enter(pending, false);
  assert.ok(pending.classes.has("work-reveal-pending"));
  state.enter(pending);
  assert.ok(!pending.classes.has("work-reveal-pending"));
  assert.equal(state.observed.size, 0);
  assert.equal(state.reads(), 4);
  state.cleanup();
  assert.equal(state.listeners.size, 0);
  assert.ok(state.elements.every((element) => element.classes.size === 0));
});

test("reduced motion, unsupported observers, and non-work pages stay visible without initialization", () => {
  for (const options of [{ reduced: true }, { supported: false }, { positions: [] }]) {
    const state = setup(options);
    assert.ok(state.elements.every((element) => element.classes.size === 0));
    assert.equal(state.observed.size, 0);
    assert.equal(state.reads(), 0);
  }
});

test("keyboard focus reveals a pending card and live reduced-motion changes settle all cards", () => {
  const state = setup({ positions: [1000, 1400] });
  state.listeners.get("focusin")({ target: state.elements[0] });
  assert.ok(state.elements[0].classes.has("work-reveal-settled"));
  assert.equal(state.observed.size, 1);
  state.motion.matches = true;
  state.listeners.get("motion:change")();
  assert.ok(state.elements.every((element) => element.classes.has("work-reveal-settled")));
  assert.ok(state.elements.every((element) => !element.classes.has("work-reveal-pending")));
  assert.equal(state.observed.size, 0);
});

test("content above a restored viewport does not replay", () => {
  const state = setup({ positions: [-200, 100] });
  assert.ok(state.elements[0].classes.has("work-reveal-settled"));
  assert.equal(state.elements[1].classes.size, 0);
});

test("history restoration does not arm entrance transforms or observers", () => {
  const state = setup({ restored: true });
  assert.equal(state.reads(), 0);
  assert.equal(state.observed.size, 0);
  assert.ok(state.elements.every((element) => element.classes.size === 0));
});

test("cards on the viewport edge cannot be hidden by their own entrance transform", () => {
  const state = setup({ positions: [820, 844, 873, 875] });
  assert.ok(state.elements.slice(0, 3).every((element) => element.classes.size === 0));
  assert.ok(state.elements[3].classes.has("work-reveal-pending"));
});

test("work animations are scoped, compositor-only, and content remains server-rendered", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/work/page.tsx", import.meta.url), "utf8");
  const shortCard = await readFile(new URL("../app/WorkShortFormCard.tsx", import.meta.url), "utf8");
  assert.match(page, /<h1 data-work-reveal="text">/);
  assert.match(page, /<article className="work-index-card" data-work-reveal="card"/);
  assert.match(shortCard, /<article className="work-index-card" data-work-reveal="card"/);
  assert.doesNotMatch(page, /use client|<(?:article|section)[^>]*aria-hidden|display: none/);
  const frames = css.match(/@keyframes work-index-enter\s*\{[\s\S]*?\n\}/)?.[0];
  assert.ok(frames);
  assert.doesNotMatch(frames, /width:|height:|margin:|padding:|filter:/);
  assert.match(css, /--reveal-slide-distance: 30px;/);
  assert.match(css, /\.work-index-page \[data-work-reveal\] \{ --work-reveal-distance: var\(--reveal-slide-distance\);/);
  // The initial CSS selector is present in the server HTML before hydration;
  // it must not depend on any class that React adds after the first paint.
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*\.work-index-page \[data-work-reveal\] \{ animation: work-index-enter/);
  assert.doesNotMatch(css, /work-reveal-ready/);
});

test("dedicated project entrances reuse CSS-first motion without changing shared players or modals", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const project = await readFile(new URL("../app/ProjectCaseStudy.tsx", import.meta.url), "utf8");
  const media = await readFile(new URL("../app/CaseStudyMedia.tsx", import.meta.url), "utf8");
  assert.match(project, /<h1 data-project-reveal>\{displayTitle\}<\/h1>/);
  assert.equal((project.match(/<div data-project-reveal>/g) ?? []).length, 6);
  assert.equal((project.match(/<section data-project-reveal/g) ?? []).length, 2);
  assert.match(project, /className="case-study-navigation" data-project-reveal/);
  assert.doesNotMatch(project, /use client|preventDefault|requestAnimationFrame|setTimeout/);
  assert.doesNotMatch(media, /data-project-reveal|work-reveal/);
  assert.match(css, /\.case-study-page \[data-project-reveal\], \.case-study-page > \.case-study-media > figure \{ --work-reveal-distance: 10px;/);
  assert.match(css, /\.case-study-page \[data-project-reveal\], \.case-study-page > \.case-study-media > figure \{ animation: work-index-enter 1400ms cubic-bezier\(\.16, 1, \.3, 1\) both;/);
  assert.match(css, /\.case-study-meta > \[data-project-reveal\]:nth-child\(2\) \{ animation-delay: 100ms;/);
  assert.match(css, /\.case-study-meta > \[data-project-reveal\]:nth-child\(3\) \{ animation-delay: 200ms;/);
  assert.doesNotMatch(css, /\.case-study-page[^{}]*\{[^{}]*(?:animation|transition):[^{}]*(?:width|height|filter|scale\()/);
});
