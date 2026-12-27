import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/SmoothScroll.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function harness(hash = "#contact", reducedMotion = false, pathname = "/", search = "") {
  const documentListeners = new Map();
  const windowListeners = new Map();
  const scrolls = [];
  const history = [];
  const historyMethods = [];
  const entries = [{ url: "/work", state: { key: "previous" } }, { url: hash, state: { key: "current" } }];
  let historyIndex = entries.length - 1;
  const cleanups = [];
  let frameRequests = 0;
  const addListener = listeners => (type, callback) => {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(callback);
  };
  const removeListener = listeners => (type, callback) => {
    listeners.get(type)?.delete(callback);
    if (listeners.get(type)?.size === 0) listeners.delete(type);
  };
  class Element {
    constructor(footer = false) { this.footer = footer; }
    closest(selector) { return this.footer && selector === '.footer-top-link[href="#top"]' ? this : null; }
  }
  const window = {
    scrollY: 1200,
    location: { hash, pathname, search },
    matchMedia: () => ({ matches: reducedMotion }),
    scrollTo(...args) { scrolls.push(args); },
    history: {
      get state() { return entries[historyIndex].state; },
      pushState(...args) {
        historyMethods.push("pushState");
        history.push(args);
        entries.splice(++historyIndex, entries.length, { url: args[2], state: args[0] });
        window.location.hash = args[2].includes("#") ? args[2].slice(args[2].indexOf("#")) : "";
      },
      replaceState(...args) {
        historyMethods.push("replaceState");
        history.push(args);
        entries[historyIndex] = { url: args[2], state: args[0] };
        window.location.hash = args[2].includes("#") ? args[2].slice(args[2].indexOf("#")) : "";
      },
    },
    addEventListener: addListener(windowListeners),
    removeEventListener: removeListener(windowListeners),
    requestAnimationFrame() { return ++frameRequests; },
    cancelAnimationFrame() {},
  };
  const document = {
    addEventListener: addListener(documentListeners),
    removeEventListener: removeListener(documentListeners),
  };
  const exports = {};
  vm.runInNewContext(javascript, {
    exports, window, document, Element,
    require(name) {
      assert.equal(name, "react", "scroll enhancement must not load another scroll controller");
      return { useEffect(effect) { cleanups.push(effect()); } };
    },
  });
  assert.equal(exports.SmoothScroll(), null);
  return {
    documentListeners, windowListeners, scrolls, history, historyMethods,
    get historyState() { return window.history.state; },
    get historyLength() { return entries.length; },
    back() { return entries[--historyIndex]; },
    get frameRequests() { return frameRequests; },
    setScrollTop(value) { window.scrollY = value; },
    event({ footer = false, ...overrides } = {}) {
      return {
        target: new Element(footer), button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false,
        defaultPrevented: false, propagationStopped: false,
        preventDefault() { this.defaultPrevented = true; },
        stopPropagation() { this.propagationStopped = true; },
        ...overrides,
      };
    },
    dispatch(type, event) {
      for (const callback of documentListeners.get(type) ?? []) callback(event);
      if (!event.propagationStopped) for (const callback of windowListeners.get(type) ?? []) callback(event);
    },
    cleanup() { cleanups.forEach(cleanup => cleanup?.()); },
  };
}

test("wheel and touch input remain native without starting a scroll animation loop", () => {
  const h = harness();
  for (const type of ["wheel", "touchstart", "touchmove", "touchend", "scroll"]) {
    const event = h.event();
    h.dispatch(type, event);
    assert.equal(event.defaultPrevented, false, type);
    assert.equal(event.propagationStopped, false, type);
  }
  assert.equal(h.scrolls.length, 0);
  assert.equal(h.frameRequests, 0);
  assert.deepEqual([...h.documentListeners.keys()], ["click"]);
  assert.equal(h.windowListeners.size, 0);
  h.cleanup();
});

test("ordinary section anchors receive no additional scroll or history operation", () => {
  const h = harness();
  const event = h.event();
  h.dispatch("click", event);
  assert.equal(event.defaultPrevented, false);
  assert.equal(event.propagationStopped, false);
  assert.equal(h.scrolls.length, 0);
  assert.equal(h.history.length, 0);
  assert.equal(h.windowListeners.has("click"), false);
  h.cleanup();
});

test("the footer top link scrolls smoothly without adding a scroll-restoration Back entry", () => {
  const h = harness();
  const routerState = h.historyState;
  const event = h.event({ footer: true });
  h.dispatch("click", event);
  assert.equal(event.defaultPrevented, true);
  assert.equal(event.propagationStopped, true);
  assert.equal(h.scrolls.length, 1);
  assert.equal(h.scrolls[0].length, 1);
  assert.equal(h.scrolls[0][0].top, 0);
  assert.equal(h.scrolls[0][0].behavior, "smooth");
  assert.deepEqual(h.history[0], [routerState, "", "/"]);
  assert.deepEqual(h.historyMethods, ["replaceState"]);
  assert.equal(h.historyState, routerState, "preserve the current router history state");
  assert.equal(h.historyLength, 2);
  h.dispatch("click", h.event({ footer: true }));
  assert.equal(h.scrolls.length, 2);
  assert.equal(h.history.length, 1);
  assert.equal(h.historyLength, 2);
  assert.equal(h.back().url, "/work", "Back must reach the real previous page, not undo back-to-top");
  assert.equal(h.frameRequests, 0);
  h.cleanup();
});

test("the footer top link returns immediately when reduced motion is requested", () => {
  const h = harness("#contact", true);
  h.dispatch("click", h.event({ footer: true }));
  assert.equal(h.scrolls[0][0].behavior, "instant");
  assert.equal(h.scrolls[0][0].top, 0);
  assert.equal(h.frameRequests, 0);
  h.cleanup();
});

test("returning to top never adds a hash to a clean URL", () => {
  const h = harness("");
  h.dispatch("click", h.event({ footer: true }));
  assert.equal(h.history.length, 0);
  assert.equal(h.scrolls[0][0].top, 0);
  h.cleanup();
});

test("old top hashes are removed while project paths and query parameters survive", () => {
  const h = harness("#top", false, "/work/shorts", "?preview=1");
  const state = h.historyState;
  h.dispatch("click", h.event({ footer: true }));
  assert.deepEqual(h.history[0], [state, "", "/work/shorts?preview=1"]);
  assert.equal(h.historyLength, 2);
  h.cleanup();
});

test("wheel or touch input cancels only the active return and releases its listeners", () => {
  for (const input of ["wheel", "touchstart"]) {
    const h = harness();
    h.dispatch("click", h.event({ footer: true }));
    const event = h.event();
    h.dispatch(input, event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(h.scrolls.at(-1)[0].behavior, "instant");
    assert.equal(h.scrolls.at(-1)[0].top, 1200);
    assert.equal(h.windowListeners.size, 0);
    h.cleanup();
  }
});

test("completed returns remove temporary cancellation listeners", () => {
  const h = harness();
  h.dispatch("click", h.event({ footer: true }));
  h.dispatch("scrollend", h.event());
  assert.equal(h.windowListeners.size, 0);
  h.cleanup();
});

test("reaching the top cleans up without scrollend support", () => {
  const h = harness();
  h.dispatch("click", h.event({ footer: true }));
  h.setScrollTop(0);
  h.dispatch("scroll", h.event());
  assert.equal(h.windowListeners.size, 0);
  assert.equal(h.scrolls.length, 1, "completion must not start another scroll");
  h.cleanup();
});

test("keyboard scrolling can interrupt the return without leaving the page stuck", () => {
  const h = harness();
  h.dispatch("click", h.event({ footer: true }));
  h.dispatch("keydown", h.event({ key: "Tab" }));
  assert.equal(h.scrolls.length, 1);
  h.dispatch("keydown", h.event({ key: "PageDown" }));
  assert.equal(h.scrolls.at(-1)[0].behavior, "instant");
  assert.equal(h.windowListeners.size, 0);
  h.cleanup();
});

test("modified and non-primary footer clicks retain normal browser behavior", () => {
  const h = harness();
  for (const overrides of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { button: 2 }]) {
    const event = h.event({ footer: true, ...overrides });
    h.dispatch("click", event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(event.propagationStopped, false);
  }
  assert.equal(h.scrolls.length, 0);
  assert.equal(h.history.length, 0);
  h.cleanup();
});

test("non-element click targets are ignored and unmount removes the footer handler", () => {
  const h = harness();
  h.dispatch("click", h.event({ target: {} }));
  assert.equal(h.scrolls.length, 0);
  h.cleanup();
  assert.equal(h.documentListeners.size, 0);
  assert.equal(h.windowListeners.size, 0);
  h.dispatch("click", h.event({ footer: true }));
  assert.equal(h.scrolls.length, 0);
});
