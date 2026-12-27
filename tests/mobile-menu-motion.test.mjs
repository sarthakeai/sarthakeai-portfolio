import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../app/SiteHeader.tsx", import.meta.url), "utf8");
const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
test("theme changes update the root canvas as well as the page", async () => {
  const toggle = await readFile(new URL("../app/ThemeToggle.tsx", import.meta.url), "utf8");
  assert.match(toggle, /document\.documentElement\.style\.backgroundColor = "var\(--bg\)"/);
});
test("fixed mobile menu covers the scrollbar strip without widening its content", () => {
  assert.match(css, /\.site-header\.is-timeline-aware \.mobile-nav\s*\{[^}]*right: calc\(-1 \* var\(--document-scrollbar-gap, 0px\)\);[^}]*padding-right: calc\(var\(--page-gutter\) \+ var\(--document-scrollbar-gap, 0px\)\)/);
});
const effect = source.match(/useEffect\(\(\) => \{\n {4}if \(menuOpen \|\| !menuPresent\)[\s\S]*?\n {2}\}, \[menuOpen, menuPresent\]\);/)?.[0];
assert.ok(effect, "menu has a separate exit lifecycle");

test("entrance paints a resting frame and cancels pending reveals on close", () => {
  const entrance = source.match(/useEffect\(\(\) => \{\n {4}const nav = navRef.current;[\s\S]*?\n {2}\}, \[menuOpen\]\);/)?.[0];
  assert.ok(entrance);
  const frames = new Map();
  let id = 0;
  let cleanup;
  const nav = { dataset: {} };
  const run = open => vm.runInNewContext(entrance, {
    useEffect(fn) { cleanup = fn(); }, menuOpen: open, navRef: { current: nav },
    window: {
      requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
      cancelAnimationFrame(key) { frames.delete(key); },
    },
  });
  const paint = () => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(fn => fn()); };
  run(true);
  assert.equal(nav.dataset.revealed, undefined);
  paint();
  assert.equal(nav.dataset.revealed, undefined);
  paint();
  assert.equal(nav.dataset.revealed, "true");
  cleanup();
  run(false);
  assert.equal(nav.dataset.revealed, undefined);
  run(true);
  paint();
  cleanup();
  paint();
  assert.equal(nav.dataset.revealed, undefined);
});

function setup(duration = "0.28s") {
  let cleanup;
  let complete = 0;
  let timer;
  let timerDelay;
  let listener;
  const nav = {
    addEventListener(_, fn) { listener = fn; },
    removeEventListener() { listener = null; },
  };
  vm.runInNewContext(effect.replace("event: TransitionEvent", "event"), {
    useEffect(fn) { cleanup = fn(); }, menuOpen: false, menuPresent: true,
    navRef: { current: nav }, getComputedStyle: () => ({ transitionDuration: duration }),
    setMenuPresent(value) { assert.equal(value, false); complete++; },
    menuButtonRef: { current: { focus(options) { assert.equal(options.preventScroll, true); } } },
    window: {
      setTimeout(fn, delay) { timer = fn; timerDelay = delay; return 1; },
      clearTimeout() { timer = null; },
    },
  });
  return { nav, end: (target, propertyName) => listener?.({ target, propertyName }), cleanup,
    timeout: () => timer?.(), completed: () => complete, delay: () => timerDelay,
    listenersRemoved: () => listener === null && timer === null };
}

test("menu closes only after its own opacity transition, not child animations", () => {
  const state = setup();
  state.end({}, "opacity");
  state.end(state.nav, "transform");
  assert.equal(state.completed(), 0);
  state.end(state.nav, "opacity");
  assert.equal(state.completed(), 1);
  state.cleanup();
  assert.ok(state.listenersRemoved());
});

test("reopening/unmount cancels stale close callbacks; reduced motion uses its CSS duration", () => {
  const state = setup("0.08s");
  assert.equal(state.delay(), 130);
  state.cleanup();
  state.timeout();
  state.end(state.nav, "opacity");
  assert.equal(state.completed(), 0);
  const fallback = setup("0s");
  fallback.timeout();
  assert.equal(fallback.completed(), 1);
});

test("scroll lock and pending section scroll follow presence, not the early close intent", () => {
  assert.match(source, /if \(!menuPresent \|\| !isMobile\) return;/);
  assert.match(source, /\[isMobile, menuPresent\]/);
  assert.match(source, /if \(menuPresent \|\| !pendingMobileNavigation/);
});

test("menu preserves fractional width through folding and restores styles and resize listeners", () => {
  const lockEffect = source.match(/useLayoutEffect\(\(\) => \{\n {4}if \(!menuPresent \|\| !isMobile\)[\s\S]*?\n {2}\}, \[isMobile, menuPresent\]\);/)?.[0];
  assert.ok(lockEffect);
  for (const width of [374.6667, 390]) {
    for (const fixed of [true, false]) {
    let cleanup;
    const properties = new Map();
    const root = { getBoundingClientRect: () => ({ width }), style: {
      overflow: "", scrollbarGutter: "auto",
      getPropertyValue: key => properties.get(key) ?? "",
      setProperty: (key, value) => properties.set(key, value),
      removeProperty: key => properties.delete(key),
    } };
    const body = { getBoundingClientRect: () => ({ width }), style: { width: "", overflow: "", touchAction: "pan-y", paddingRight: "2px" } };
    const header = {};
    const listeners = new Map();
    const viewport = {
      innerWidth: 390,
      addEventListener(type, callback) { listeners.set(type, callback); },
      removeEventListener(type) { listeners.delete(type); },
    };
    vm.runInNewContext(lockEffect.replaceAll("<HTMLElement>", "").replace("event: KeyboardEvent", "event"), {
      useLayoutEffect(fn) { cleanup = fn(); }, menuPresent: true, isMobile: true,
      headerRef: { current: header },
      getComputedStyle: el => el === root ? { scrollbarGutter: "auto" }
        : el === body ? { paddingRight: "2px" } : { position: fixed ? "fixed" : "relative" },
      window: viewport,
      document: { documentElement: root, body, addEventListener() {}, removeEventListener() {} },
    });
    assert.equal(root.style.scrollbarGutter, "auto");
    assert.equal(body.style.paddingRight, "2px");
    assert.equal(body.style.width, width < 390 ? `${width}px` : "");
    assert.equal(properties.has("--document-scrollbar-gap"), fixed && width < 390);
    assert.equal(root.style.overflow, "hidden");
    viewport.innerWidth = 690;
    listeners.get("resize")?.();
    assert.equal(body.style.width, width < 390 ? `${width + 300}px` : "");
    viewport.innerWidth = 344;
    listeners.get("resize")?.();
    assert.equal(body.style.width, width < 390 ? `${width - 46}px` : "");
    cleanup();
    assert.equal(listeners.size, 0);
    assert.equal(root.style.scrollbarGutter, "auto");
    assert.equal(root.style.overflow, "");
    assert.equal(body.style.touchAction, "pan-y");
    assert.equal(body.style.paddingRight, "2px");
    assert.equal(body.style.width, "");
    assert.equal(properties.size, 0);
    }
  }
});
