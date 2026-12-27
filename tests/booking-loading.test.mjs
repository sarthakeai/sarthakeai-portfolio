import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/BookingExperience.tsx", import.meta.url), "utf8");
test("booking embed and availability lookup use the current Calendly scheduling link", async () => {
  const route = await readFile(new URL("../app/api/calendly-availability/route.ts", import.meta.url), "utf8");
  const embedUrl = source.match(/export const CALENDLY_URL = "([^"]+)"/)?.[1];
  const availabilityUrl = route.match(/const CALENDLY_SCHEDULING_URL = "([^"]+)"/)?.[1];
  assert.equal(embedUrl, "https://calendly.com/sarthakeai/30min");
  assert.equal(availabilityUrl, embedUrl);
});
const effect = source.match(/useEffect\(\(\) => \{\r?\n {4}const handleCalendlyMessage[\s\S]*?\}, \[refreshAvailability\]\);/)?.[0];
assert.ok(effect);
const javascript = ts.transpileModule(effect, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;

function setup() {
  const frame = {};
  const state = { loaded: false, slow: true, flow: "calendar", height: null };
  const active = { current: false };
  const needsReset = { current: false };
  let heightWrites = 0;
  let listener;
  let cleanup;
  vm.runInNewContext(javascript, {
    useEffect(callback) { cleanup = callback(); },
    CALENDLY_ORIGIN: "https://calendly.com",
    calendarFrameRef: { current: { contentWindow: frame } },
    bookingActiveRef: active,
    calendarNeedsResetRef: needsReset,
    setCalendarLoaded: value => { state.loaded = value; },
    setCalendarSlow: value => { state.slow = value; },
    setCalendarFlow: value => { state.flow = value; },
    setCalendarHeight: value => { state.height = value; heightWrites++; },
    refreshAvailability() {},
    window: {
      addEventListener(_, callback) { listener = callback; },
      removeEventListener() { listener = undefined; },
    },
  });
  return { state, cleanup, needsReset, setActive(value) { active.current = value; }, heightWrites: () => heightWrites, send(event, options = {}) {
    listener?.({ origin: "https://calendly.com", source: frame, data: { event }, ...options });
  } };
}

test("booking loading backdrop stays until the trusted Calendly frame reports ready", () => {
  const h = setup();
  h.send("calendly.event_type_viewed", { origin: "https://example.com" });
  h.send("calendly.event_type_viewed", { source: {} });
  h.send("calendly.page_height", { data: { event: "calendly.page_height", payload: { height: 700 } } });
  assert.equal(h.state.loaded, false);
  assert.equal(h.state.height, 700);
  h.send("calendly.event_type_viewed");
  assert.equal(h.state.loaded, true);
  assert.equal(h.state.slow, false);
  assert.equal(h.state.flow, "calendar");
  h.cleanup();
});

test("booking can become ready in later flow states and ignores messages after cleanup", () => {
  for (const [event, flow] of [["calendly.date_and_time_selected", "details"], ["calendly.event_scheduled", "confirmation"]]) {
    const h = setup();
    h.send(event);
    assert.equal(h.state.loaded, true);
    assert.equal(h.state.flow, flow);
    assert.equal(h.needsReset.current, true, "a used or completed booking must get a fresh session after close");
    h.cleanup();
    h.send("calendly.event_type_viewed");
    assert.equal(h.state.flow, flow);
  }
});

test("Calendly CSS-pixel heights resize the frame; malformed and extreme heights are ignored", () => {
  const h = setup();
  const height = value => h.send("calendly.page_height", { data: { event: "calendly.page_height", payload: { height: value } } });
  height("602.4px");
  assert.equal(h.state.height, 603);
  for (const value of ["invalid", "500pxjunk", "20px", 2500, null]) {
    height(value);
    assert.equal(h.state.height, 603);
  }
  height(900);
  assert.equal(h.state.height, 900);
  assert.equal(h.state.loaded, false, "a sizing message alone must not hide the loader");
  h.cleanup();
});

const transpile = value => ts.transpileModule(value, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;

test("dismissal before the first visible frame completes without waiting for an impossible transition", () => {
  const callback = source.match(/const closeBooking = useCallback\([\s\S]*?\}, \[\]\);/)?.[0];
  assert.ok(callback);
  for (const [opacity, reduced, expected] of [["0", false, "closed"], ["0.4", false, "closing"], ["1", true, "closed"]]) {
    let phase = "open";
    const reset = { current: false };
    const context = {
      useCallback: fn => fn, calendarNeedsResetRef: reset,
      dialogRef: { current: { parentElement: {} } },
      setPhase(fn) { phase = fn(phase); },
      window: { matchMedia: () => ({ matches: reduced }), getComputedStyle: () => ({ opacity }) },
    };
    vm.createContext(context);
    vm.runInContext(transpile(`${callback}\nglobalThis.close = closeBooking;`), context);
    context.close();
    assert.equal(phase, expected);
    assert.equal(reset.current, false, "merely dismissing an untouched calendar must not discard its ready session");
  }
});

test("booking step and back-navigation heights cannot resize an open iframe", () => {
  const h = setup();
  const height = value => h.send("calendly.page_height", { data: { event: "calendly.page_height", payload: { height: value } } });
  height(699);
  h.setActive(true);
  h.send("calendly.event_type_viewed");
  for (const value of [768, 1208, 699, 768]) height(value);
  h.send("calendly.date_and_time_selected");
  assert.equal(h.state.flow, "details");
  assert.equal(h.state.loaded, true);
  assert.equal(h.state.height, 699);
  assert.equal(h.heightWrites(), 1, "step sizes must not cause React height updates");
  h.setActive(false);
  height(602);
  assert.equal(h.state.height, 602, "offscreen preparation still measures the next session");
  h.cleanup();
});

test("booking scroll lock preserves fractional width and the original scroll coordinate", () => {
  const lock = source.match(/useLayoutEffect\(\(\) => \{\r?\n {4}bookingActiveRef.current = bookingActive;[\s\S]*?\}, \[bookingActive, closeBooking\]\);/)?.[0];
  assert.ok(lock);
  const properties = new Map();
  const viewportListeners = new Map();
  const documentListeners = new Map();
  const style = { overflow: "", scrollBehavior: "smooth", getPropertyValue: key => properties.get(key) ?? "",
    setProperty: (key, value) => properties.set(key, value), removeProperty: key => properties.delete(key) };
  const root = { style, getBoundingClientRect: () => ({ width: 1424.6667 }) };
  const body = { style: { width: "", overflow: "", touchAction: "pan-y", position: "", top: "", paddingRight: "" },
    getBoundingClientRect: () => ({ width: 1424.6667 }) };
  const viewport = { innerWidth: 1440, scrollY: 1275.5,
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    addEventListener: (type, fn) => viewportListeners.set(type, fn),
    removeEventListener: type => viewportListeners.delete(type),
    scrollTo() { assert.fail("unchanged background scroll must not be reset"); } };
  let cleanup;
  vm.runInNewContext(transpile(lock), {
    useLayoutEffect(fn) { cleanup = fn(); }, bookingActive: true, bookingActiveRef: { current: false },
    closeBooking() {}, closeButtonRef: { current: null }, returnFocusRef: { current: null }, dialogRef: { current: null },
    window: viewport, document: { documentElement: root, body,
      addEventListener: (type, fn) => documentListeners.set(type, fn),
      removeEventListener: type => documentListeners.delete(type) },
  });
  assert.equal(viewport.scrollY, 1275.5);
  assert.equal(body.style.position, "");
  assert.equal(body.style.top, "");
  assert.equal(body.style.paddingRight, "");
  assert.equal(body.style.width, "1424.6667px");
  assert.equal(root.style.overflow, "hidden");
  viewport.innerWidth = 820;
  viewportListeners.get("resize")();
  assert.ok(Math.abs(parseFloat(body.style.width) - 804.6667) < 0.000001);
  cleanup();
  assert.equal(body.style.width, "");
  assert.equal(body.style.touchAction, "pan-y");
  assert.equal(root.style.overflow, "");
  assert.equal(root.style.scrollBehavior, "smooth");
  assert.equal(properties.size, 0);
  assert.equal(viewportListeners.size, 0);
  assert.equal(documentListeners.size, 0);
});

test("booking preparation stays deferred until booking intent so Calendly never blocks initial page load", () => {
  assert.doesNotMatch(source, /requestAnimationFrame\(prepareCalendar\)/);
  assert.match(source, /onFocus=[\s\S]*?context\.prepareCalendar\(\)/);
  assert.match(source, /onPointerEnter=[\s\S]*?context\.prepareCalendar\(\)/);
  assert.match(source, /onPointerDown=[\s\S]*?context\.prepareCalendar\(\)/);
});

test("a fresh booking session warms only after the close animation and resets once", () => {
  const resetEffect = source.match(/useEffect\(\(\) => \{\r?\n {4}if \(phase !== "closed" \|\| !calendarNeedsResetRef.current\)[\s\S]*?\}, \[phase\]\);/)?.[0];
  assert.ok(resetEffect);
  for (const phase of ["open", "closing", "closed"]) {
    const needsReset = { current: true };
    const state = { loaded: true, flow: "details", height: 1000, session: 1 };
    const frames = new Map();
    let cleanup;
    vm.runInNewContext(transpile(resetEffect), {
      phase, calendarNeedsResetRef: needsReset,
      calendarSessionStartedRef: { current: 0 },
      useEffect(callback) { cleanup = callback(); },
      setCalendarLoaded(value) { state.loaded = value; }, setCalendarSlow() {},
      setCalendarFlow(value) { state.flow = value; }, setCalendarHeight(value) { state.height = value; },
      setCalendarSession(callback) { state.session = callback(state.session); },
      window: { requestAnimationFrame(callback) { frames.set(1, callback); return 1; }, cancelAnimationFrame(id) { frames.delete(id); } },
    });
    if (phase !== "closed") {
      assert.equal(frames.size, 0, "the exiting iframe stays intact");
      continue;
    }
    const reset = frames.get(1);
    reset();
    assert.deepEqual(state, { loaded: false, flow: "calendar", height: null, session: 2 });
    assert.equal(needsReset.current, false);
    cleanup();
    assert.equal(frames.size, 0);
    reset();
    assert.equal(state.session, 2, "stale callbacks cannot reset a prepared session twice");
  }
});

test("a pristine closed calendar retains its loaded session without scheduling a reset", () => {
  const resetEffect = source.match(/useEffect\(\(\) => \{\r?\n {4}if \(phase !== "closed" \|\| !calendarNeedsResetRef.current\)[\s\S]*?\}, \[phase\]\);/)?.[0];
  let scheduled = 0;
  vm.runInNewContext(transpile(resetEffect), {
    phase: "closed", calendarNeedsResetRef: { current: false },
    useEffect: callback => callback(),
    window: { requestAnimationFrame() { scheduled++; } },
  });
  assert.equal(scheduled, 0);
});

test("only interaction with an open Calendly iframe marks the session for reset", () => {
  const mark = source.match(/const markCalendarInteraction = useCallback\([\s\S]*?\}, \[\]\);/)?.[0];
  const focusEffect = source.match(/useEffect\(\(\) => \{\r?\n {4}\/\/ Cross-origin clicks[\s\S]*?\}, \[markCalendarInteraction\]\);/)?.[0];
  assert.ok(mark && focusEffect);
  for (const active of [false, true]) {
    const frame = {};
    const document = { activeElement: {} };
    const reset = { current: false };
    let listener;
    let cleanup;
    vm.runInNewContext(transpile(`${mark}\n${focusEffect}`), {
      useCallback: callback => callback,
      useEffect(callback) { cleanup = callback(); },
      bookingActiveRef: { current: active }, calendarNeedsResetRef: reset,
      calendarFrameRef: { current: frame }, document,
      window: { addEventListener(_, callback) { listener = callback; }, removeEventListener() { listener = null; } },
    });
    listener();
    assert.equal(reset.current, false, "switching apps alone must not discard an untouched calendar");
    document.activeElement = frame;
    listener();
    assert.equal(reset.current, active);
    cleanup();
    assert.equal(listener, null);
  }
});

test("opening uses the ready session and its measured height; a rapid reopen still resets safely", () => {
  const callback = source.match(/const openBooking = useCallback\([\s\S]*?\}, \[prepareCalendar, refreshAvailability\]\);/)?.[0];
  assert.ok(callback);
  for (const reason of ["ready", "interacted", "expired"]) {
    const needsReset = reason === "interacted";
    const shouldReset = reason !== "ready";
    const state = { loaded: true, height: 602, session: 1, prepared: 0, phase: "closed", pauses: 0 };
    const context = {
      useCallback: callback => callback,
      stopAllMedia() { state.pauses++; },
      calendarNeedsResetRef: { current: needsReset }, returnFocusRef: { current: null },
      calendarSessionStartedRef: { current: reason === "expired" ? 0 : 399999 },
      CALENDAR_REUSE_MAX_AGE_MS: 300000,
      Date: { now: () => 400000 },
      setCalendarSlow() {}, setCalendarFlow() {},
      setCalendarLoaded(value) { state.loaded = value; }, setCalendarHeight(value) { state.height = value; },
      setCalendarSession(callback) { state.session = callback(state.session); },
      setPhase(value) { state.phase = value; }, prepareCalendar() { state.prepared++; }, refreshAvailability() {},
    };
    vm.createContext(context);
    vm.runInContext(transpile(`${callback}\nglobalThis.open = openBooking;`), context);
    context.open({});
    assert.equal(state.phase, "open");
    assert.equal(state.loaded, !shouldReset);
    assert.equal(state.height, shouldReset ? null : 602);
    assert.equal(state.session, shouldReset ? 2 : 1);
    assert.equal(state.prepared, 1);
    assert.equal(state.pauses, 1, "opening pauses media even when the calendar was already prepared");
  }
});

test("embed gutter compensation follows actual width and ignores height-only resize callbacks", () => {
  const gutterEffect = source.match(/useEffect\(\(\) => \{\r?\n {4}if \(!calendarPrepared\) return;[\s\S]*?\}, \[calendarPrepared, calendarSession\]\);/)?.[0];
  assert.ok(gutterEffect);
  let width = 649.8;
  let writes = 0;
  let gutters;
  let resize;
  let cleanup;
  let disconnected = false;
  const calendar = { setAttribute(name, value) { assert.equal(name, "data-embed-gutters"); gutters = value; writes++; } };
  const frame = { parentElement: calendar, getBoundingClientRect: () => ({ width }) };
  vm.runInNewContext(transpile(gutterEffect), {
    calendarPrepared: true, calendarSession: 0, calendarFrameRef: { current: frame },
    useEffect(callback) { cleanup = callback(); },
    ResizeObserver: class {
      constructor(callback) { resize = callback; }
      observe(target) { assert.equal(target, frame); }
      disconnect() { disconnected = true; }
    },
  });
  assert.equal(gutters, "false");
  resize();
  assert.equal(writes, 1);
  width = 650;
  resize();
  assert.equal(gutters, "true");
  resize();
  assert.equal(writes, 2, "changing embed height must not create an observer feedback loop");
  width = 400;
  resize();
  assert.equal(gutters, "false", "the mobile calendar must never be offset");
  cleanup();
  assert.equal(disconnected, true);
});
