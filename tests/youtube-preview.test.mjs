import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/YouTubeShowcase.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(`${source}\nexport { NativeYouTubePlayer };`, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const mediaJavascript = ts.transpileModule(await readFile(new URL("../app/media-playback.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const ImageWithFallback = Symbol("ImageWithFallback");

function harness(component = "NativeYouTubePlayer", initialData, { apiReady = true, mobile = false, reducedMotion = false } = {}) {
  const hooks = [];
  const pending = [];
  const observers = [];
  const players = [];
  const ready = [];
  const disposed = [];
  const resources = [];
  const errors = [];
  const windowListeners = new Map();
  const mediaQueries = new Map();
  const timers = new Map();
  let timerId = 0;
  let cursor = 0;
  let clock = 0;
  let frameId = 0;
  const frames = new Map();
  const requestAnimationFrame = callback => { frames.set(++frameId, callback); return frameId; };
  const cancelAnimationFrame = id => frames.delete(id);
  const react = {
    useCallback(callback) { return callback; },
    useRef(value) { const i = cursor++; return hooks[i] ??= { current: value }; },
    useState(value) { const i = cursor++; hooks[i] ??= { value }; return [hooks[i].value, next => { hooks[i].value = typeof next === "function" ? next(hooks[i].value) : next; }]; },
    useEffect(callback, deps) {
      const i = cursor++;
      if (!hooks[i] || deps.some((dep, n) => dep !== hooks[i].deps[n])) {
        pending.push(() => { hooks[i]?.cleanup?.(); hooks[i] = { deps, cleanup: callback() }; });
      }
    },
  };
  class Observer {
    constructor(callback, options) { this.callback = callback; this.options = options; observers.push(this); }
    observe(target) { this.target = target; }
    disconnect() { this.disconnected = true; }
  }
  class Player {
    constructor(element, options) { this.element = element; this.events = options.events; players.push(this); }
    destroy() { this.destroyed = true; }
    playVideo() { this.played = true; }
    pauseVideo() { this.paused = true; }
  }
  const exports = {};
  const mediaExports = {};
  const jsx = (type, props) => ({ type, props });
  const context = {
    exports, console: { ...console, error: (...args) => errors.push(args) }, URLSearchParams, queueMicrotask, IntersectionObserver: Observer, ResizeObserver: Observer,
    performance: { now: () => clock }, requestAnimationFrame, cancelAnimationFrame,
    DOMMatrixReadOnly: class { constructor(value) { this.m41 = Number(value); } },
    getComputedStyle: row => ({ transform: row.style.transform?.match(/translate3d\(([-\d.]+)px/)?.[1] || String(parseFloat(row.style.getPropertyValue("--youtube-track-offset") || "0") / 100 * 390) }),
    document: {
      head: { querySelector() { return null; }, appendChild(node) { resources.push(node); } },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      activeElement: null,
      createElement(type) { return { type, addEventListener() {} }; },
    },
    window: {
      IntersectionObserver: Observer, YT: apiReady ? { Player } : undefined, location: { origin: "https://sarthakeai.com" },
      addEventListener(type, callback) { if (!windowListeners.has(type)) windowListeners.set(type, new Set()); windowListeners.get(type).add(callback); },
      removeEventListener(type, callback) { windowListeners.get(type)?.delete(callback); },
      dispatchEvent(event) { windowListeners.get(event.type)?.forEach(callback => callback(event)); },
      setTimeout(callback) { timers.set(++timerId, callback); return timerId; },
      clearTimeout(id) { timers.delete(id); },
      matchMedia: query => {
        if (!mediaQueries.has(query)) {
          const listeners = new Set();
          mediaQueries.set(query, { matches: query.includes("reduced-motion") ? reducedMotion : mobile,
            addEventListener(_, callback) { listeners.add(callback); }, removeEventListener(_, callback) { listeners.delete(callback); },
            update(matches) { this.matches = matches; listeners.forEach(callback => callback({ matches })); },
          });
        }
        return mediaQueries.get(query);
      },
    },
    CustomEvent: class { constructor(type, { detail }) { this.type = type; this.detail = detail; } },
    require: id => id === "react" ? react : id === "react/jsx-runtime" ? { jsx, jsxs: jsx } : id === "./media-playback" ? mediaExports : id === "./ImageWithFallback" ? { ImageWithFallback } : {},
  };
  vm.runInNewContext(mediaJavascript, { ...context, exports: mediaExports });
  vm.runInNewContext(javascript, context);
  const props = {
    video: { id: "LBFTXoNNu_Q", title: "Approved title", thumbnail: "https://i.ytimg.com/vi/LBFTXoNNu_Q/maxresdefault.jpg" },
    active: true,
    onPlayerReady: (...args) => ready.push(args),
    onPlayerStateChange() {},
    onPlayerDispose: (...args) => disposed.push(args),
    shouldSuppressActivation: () => false,
  };
  function render() {
    cursor = 0;
    const tree = exports[component](initialData ? { initialData } : props);
    const elements = [];
    function visit(node) {
      if (!node || typeof node !== "object") return;
      elements.push(node);
      if (node.props.ref) {
        const properties = new Map();
        node.props.ref.current ??= { type: node.type, clientWidth: 390, style: {
          get transform() { return properties.get("transform") ?? ""; },
          set transform(value) { properties.set("transform", value); },
          getPropertyValue: key => properties.get(key), setProperty: (key, value) => properties.set(key, value), removeProperty: key => properties.delete(key),
        } };
        for (const [key, value] of Object.entries(node.props.style ?? {})) node.props.ref.current.style.setProperty(key, value);
      }
      for (const child of [node.props.children].flat()) visit(child);
    }
    visit(tree);
    pending.splice(0).forEach(effect => effect());
    return elements;
  }
  return { render, observers, players, ready, disposed, timers, resources, errors, windowListeners,
    activate: id => mediaExports.activateMedia(id),
    stopAll: () => mediaExports.stopAllMedia(),
    setActive: value => { props.active = value; },
    setMobile: value => { mediaQueries.get("(max-width: 40rem)")?.update(value); },
    frames,
    advanceFrame(ms = 1000 / 60) { clock += ms; const pendingFrames = [...frames.values()]; frames.clear(); pendingFrames.forEach(callback => callback(clock)); },
    passiveScroll() {
      windowListeners.get("scroll")?.forEach(callback => callback());
      observers.forEach(observer => observer.callback([{ isIntersecting: true, intersectionRatio: 1 }]));
    },
    clickPlay: () => render().find(node => node.props.className === "youtube-drag-play-surface").props.onClick(),
    unmount: () => hooks.forEach(hook => hook?.cleanup?.()) };
}

test("YouTube scrolling keeps the thumbnail without mounting an iframe or loading the player API", async () => {
  const h = harness("NativeYouTubePlayer", undefined, { apiReady: false });
  const initial = h.render();
  const image = initial.find(node => node.type === ImageWithFallback);
  assert.equal(image.props.loading, "lazy");
  assert.equal(image.props.fetchPriority, "low");
  assert.equal(image.props.width / image.props.height, 16 / 9);
  assert.equal(image.props.fallback.props.children, "Preview unavailable");
  assert.equal(initial.some(node => node.type === "iframe"), false);
  h.passiveScroll();
  await Promise.resolve();
  assert.equal(h.render().some(node => node.type === "iframe"), false);
  assert.equal(h.players.length, 0);
  assert.equal(h.resources.length, 0);
  assert.equal(h.timers.size, 0);
  assert.equal(h.observers.length, 0, "cards must not mount players when they approach the viewport");
  h.unmount();
});

test("Iframe load and API readiness never uncover the poster before playback", async () => {
  const h = harness();
  h.clickPlay();
  const loading = h.render();
  const frame = loading.find(node => node.type === "iframe");
  assert.equal(frame.props.loading, "eager");
  assert.equal(frame.props.onLoad, undefined);
  assert.equal(frame.props.tabIndex, -1);
  assert.ok(loading.find(node => node.type === ImageWithFallback));
  assert.match(frame.props.src, /autoplay=0&controls=1/);
  assert.match(frame.props.src, /start=23/);
  await Promise.resolve();
  assert.equal(h.players.length, 1);
  h.players[0].events.onReady({ target: h.players[0] });
  const loaded = h.render().find(node => node.type === "iframe");
  assert.equal(loaded.props["aria-hidden"], true);
  assert.equal(loaded.props.tabIndex, -1);
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  assert.equal(h.ready.length, 1);
  assert.equal(h.players[0].played, true, "the initial click queues playback through API readiness");
  h.render();
  assert.equal(h.players.length, 1);
  h.unmount();
  assert.equal(h.players[0].destroyed, true);
  assert.equal(h.disposed.length, 1);
});

test("Unmount before API resolves never creates a stale player", async () => {
  const h = harness();
  h.clickPlay();
  h.render();
  h.unmount();
  await Promise.resolve();
  assert.equal(h.players.length, 0);
});

test("One click starts playback, preserving the poster through initial buffering", async () => {
  const h = harness();
  h.clickPlay();
  h.render();
  await Promise.resolve();
  h.players[0].events.onReady({ target: h.players[0] });
  assert.ok(h.render().find(node => node.props.className === "youtube-drag-play-surface"));
  assert.equal(h.players[0].played, true);
  h.players[0].events.onStateChange({ data: 3, target: h.players[0] });
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  h.players[0].events.onStateChange({ data: 1, target: h.players[0] });
  assert.equal(h.render().some(node => node.props.className === "youtube-drag-play-surface"), false);
  assert.equal(h.render().find(node => node.type === "iframe").props["aria-hidden"], false);
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], true);
  assert.equal(h.timers.size, 0);
  h.players[0].events.onStateChange({ data: 2, target: h.players[0] });
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], true);
  h.unmount();
});

test("A tap before API readiness is queued; blocked playback exposes native controls", async () => {
  const h = harness();
  h.clickPlay();
  h.render();
  await Promise.resolve();
  h.players[0].events.onReady({ target: h.players[0] });
  assert.equal(h.players[0].played, true);
  h.players[0].events.onAutoplayBlocked({ target: h.players[0] });
  assert.equal(h.render().find(node => node.type === "iframe").props["aria-hidden"], false);
  assert.equal(h.timers.size, 0);
  h.unmount();
});

test("An unavailable embed keeps the poster and offers a working YouTube link", () => {
  const h = harness();
  h.clickPlay();
  h.render();
  [...h.timers.values()][0]();
  const tree = h.render();
  assert.equal(tree.find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  assert.match(tree.find(node => node.type === "a").props.href, /watch\?v=LBFTXoNNu_Q&t=23s/);
  h.unmount();
});

test("A player error after activation preserves the poster and exposes the fallback link", async () => {
  const h = harness();
  h.clickPlay();
  h.render();
  await Promise.resolve();
  assert.equal(h.players.length, 1);
  h.players[0].events.onError({ data: 150, target: h.players[0] });
  const failed = h.render();
  assert.equal(failed.find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  assert.equal(failed.some(node => node.props.className === "youtube-drag-play-surface"), false);
  assert.match(failed.find(node => node.type === "a").props.href, /watch\?v=LBFTXoNNu_Q&t=23s/);
  assert.equal(h.timers.size, 0);
  assert.match(h.errors[0][0], /error 150/);
  h.unmount();
  assert.equal(h.players[0].destroyed, true);
});

test("The responsive showcase keeps video order, coordinates playback and bounds mobile navigation", () => {
  const videos = ["first", "second", "third"].map(id => ({ id, title: id, thumbnail: id }));
  const h = harness("YouTubeShowcase", { subscriberCount: 24500, videos });
  const tree = h.render();
  const cards = tree.filter(node => typeof node.type === "function" && node.type.name === "NativeYouTubePlayer");
  assert.deepEqual(cards.map(card => card.props.video), videos);
  assert.equal(tree.some(node => node.props.className === "youtube-navigation"), true);
  assert.equal(tree.some(node => node.props.className === "youtube-subscriber-stat"), false);
  const paused = [];
  cards.forEach(card => card.props.onPlayerReady(card.props.video.id, {
    pauseVideo() { paused.push(card.props.video.id); },
  }));
  cards[1].props.onPlayerStateChange("second", 1);
  assert.deepEqual(paused, ["first", "third"]);
  tree.find(node => node.props["aria-label"] === "Next YouTube video").props.onClick();
  let updated = h.render();
  assert.equal(updated.find(node => node.props["aria-label"] === "Previous YouTube video").props.disabled, false);
  updated.find(node => node.props["aria-label"] === "Next YouTube video").props.onClick();
  updated = h.render();
  assert.equal(updated.find(node => node.props["aria-label"] === "Next YouTube video").props.disabled, true);
  h.unmount();
});

const carouselData = { videos: ["first", "second", "third"].map(id => ({ id, title: id, thumbnail: id })) };
const carouselParts = h => {
  const tree = h.render();
  return {
    stage: tree.find(node => node.props.className === "youtube-video-stage"),
    row: tree.find(node => node.props.className === "youtube-video-row").props.ref.current,
    next: tree.find(node => node.props["aria-label"] === "Next YouTube video"),
    previous: tree.find(node => node.props["aria-label"] === "Previous YouTube video"),
  };
};
const positionOf = row => Number(row.style.transform?.match(/translate3d\(([-\d.]+)px/)?.[1] ?? 0);
const pointer = (x, type = "pointermove") => ({ pointerId: 1, pointerType: "touch", clientX: x, clientY: 0, type,
  target: { closest: () => false }, currentTarget: { setPointerCapture() {} } });

test("mobile carousel can reverse mid-flight without snapping and settles at 60/120Hz", () => {
  for (const hz of [60, 120]) {
    const h = harness("YouTubeShowcase", carouselData, { mobile: true });
    const first = carouselParts(h);
    first.next.props.onClick();
    for (let i = 0; i < 5; i++) h.advanceFrame(1000 / hz);
    const interrupted = positionOf(first.row);
    assert.ok(interrupted < 0 && interrupted > -390);
    carouselParts(h).previous.props.onClick();
    assert.equal(positionOf(first.row), interrupted, "retargeting preserves the displayed position");
    for (let i = 0; i < hz; i++) h.advanceFrame(1000 / hz);
    assert.equal(positionOf(first.row), 0);
    assert.equal(h.frames.size, 0, "no idle animation loop");
    h.unmount();
  }
});

test("mobile drag follows the finger, resists edges, and uses release direction", () => {
  const h = harness("YouTubeShowcase", carouselData, { mobile: true });
  const { stage, row } = carouselParts(h);
  stage.props.onPointerDown(pointer(200, "pointerdown"));
  h.advanceFrame(40);
  stage.props.onPointerMove(pointer(60));
  assert.equal(positionOf(row), -140);
  h.advanceFrame(40);
  stage.props.onPointerMove(pointer(100));
  assert.equal(positionOf(row), -100);
  stage.props.onPointerUp(pointer(100, "pointerup"));
  for (let i = 0; i < 90; i++) h.advanceFrame();
  assert.equal(positionOf(row), 0, "a last-moment reversal returns to the first slide");
  stage.props.onPointerDown(pointer(100, "pointerdown"));
  h.advanceFrame(30);
  stage.props.onPointerMove(pointer(200));
  assert.ok(positionOf(row) > 0 && positionOf(row) < 100, "the first edge resists rather than stops");
  stage.props.onPointerCancel(pointer(200, "pointercancel"));
  h.unmount();
  assert.equal(h.frames.size, 0, "unmount cancels pending motion");
});

test("reduced motion settles immediately and height-only resize does not cancel a slide", () => {
  const reduced = harness("YouTubeShowcase", carouselData, { mobile: true, reducedMotion: true });
  const parts = carouselParts(reduced);
  parts.next.props.onClick();
  assert.equal(positionOf(parts.row), -390);
  assert.equal(reduced.frames.size, 0);
  reduced.unmount();
  const h = harness("YouTubeShowcase", carouselData, { mobile: true });
  const normal = carouselParts(h);
  normal.next.props.onClick();
  h.observers.filter(observer => !observer.options).forEach(observer => observer.callback([]));
  assert.equal(h.frames.size, 1);
  for (let i = 0; i < 60; i++) h.advanceFrame();
  assert.equal(positionOf(normal.row), -390);
  h.unmount();
});

test("touch capture transfer from a play button does not terminate the swipe", () => {
  const h = harness("YouTubeShowcase", carouselData, { mobile: true });
  const { stage, row } = carouselParts(h);
  const button = { closest: () => false };
  const surface = { setPointerCapture() {} };
  const touch = (x, type) => ({ ...pointer(x, type), target: button, currentTarget: surface });
  stage.props.onPointerDown(touch(300, "pointerdown"));
  h.advanceFrame(20);
  stage.props.onPointerMove(touch(280, "pointermove"));
  // Touch implicitly captures the button first; transferring capture bubbles this event.
  stage.props.onLostPointerCapture(touch(280, "lostpointercapture"));
  h.advanceFrame(20);
  stage.props.onPointerMove(touch(60, "pointermove"));
  assert.equal(positionOf(row), -240, "the finger must keep controlling the track after capture transfer");
  h.advanceFrame(100);
  stage.props.onPointerUp(touch(60, "pointerup"));
  for (let i = 0; i < 90; i++) h.advanceFrame();
  assert.equal(positionOf(row), -390);
  assert.equal(carouselParts(h).previous.props.disabled, false);
  h.unmount();
});

test("touch direction waits for intentional movement and still permits vertical page scrolling", () => {
  for (const vertical of [false, true]) {
    const h = harness("YouTubeShowcase", carouselData, { mobile: true });
    const { stage, row } = carouselParts(h);
    stage.props.onPointerDown(pointer(200, "pointerdown"));
    h.advanceFrame(20);
    stage.props.onPointerMove({ ...pointer(201), clientY: vertical ? 12 : 2 });
    h.advanceFrame(20);
    stage.props.onPointerMove({ ...pointer(100), clientY: vertical ? 20 : 3 });
    assert.equal(positionOf(row), vertical ? 0 : -100);
    h.unmount();
  }
});

test("modal interruption cancels a pending play before API readiness, including a stale timeout", async () => {
  const h = harness();
  h.clickPlay();
  h.render();
  const staleTimeout = [...h.timers.values()][0];
  h.stopAll();
  await Promise.resolve();
  h.players[0].events.onReady({ target: h.players[0] });
  assert.notEqual(h.players[0].played, true);
  staleTimeout();
  const tree = h.render();
  assert.equal(tree.find(node => node.props.className === "youtube-drag-play-surface").props["aria-busy"], false);
  assert.equal(tree.some(node => node.props.className === "youtube-player-fallback"), false);
  assert.equal(h.timers.size, 0);
  h.unmount();
});

test("the latest video intent wins before PLAYING and old playback is stopped", async () => {
  const h = harness();
  h.clickPlay(); h.render(); await Promise.resolve();
  h.players[0].events.onReady({ target: h.players[0] });
  h.activate("portfolio-video");
  h.players[0].events.onStateChange({ data: 1, target: h.players[0] });
  assert.equal(h.players[0].paused, true);
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  h.clickPlay(); h.render();
  h.players[0].events.onStateChange({ data: 1, target: h.players[0] });
  assert.equal(h.render().find(node => node.props.className === "youtube-preview").props["data-hidden"], true);
  h.unmount();
  assert.equal(h.windowListeners.get("portfolio:media-playback").size, 0);
});

test("scrolling keeps playback; opening a modal pauses and requires another explicit play", async () => {
  const h = harness();
  h.clickPlay(); h.render(); await Promise.resolve();
  const player = h.players[0];
  player.events.onReady({ target: player });
  player.events.onStateChange({ data: 1, target: player });
  h.passiveScroll();
  assert.notEqual(player.paused, true);
  h.stopAll();
  assert.equal(player.paused, true);
  const tree = h.render();
  assert.equal(tree.find(node => node.props.className === "youtube-preview").props["data-hidden"], false);
  // A late API state event cannot resume a cancelled request.
  player.events.onStateChange({ data: 1, target: player });
  assert.ok(h.render().find(node => node.props.className === "youtube-drag-play-surface"));
  h.unmount();
});

test("leaving the active carousel slide cancels loading as well as ready players", async () => {
  const h = harness();
  h.clickPlay(); h.render();
  h.setActive(false);
  h.render();
  await Promise.resolve();
  h.players[0].events.onReady({ target: h.players[0] });
  assert.notEqual(h.players[0].played, true);
  const card = h.render().find(node => node.type === "article");
  assert.equal(card.props.inert, true);
  assert.equal(card.props["aria-hidden"], true);
  h.unmount();
});

test("only the selected phone slide is interactive; widening restores all three cards", () => {
  const h = harness("YouTubeShowcase", carouselData, { mobile: true });
  h.render();
  const activeCards = () => h.render().filter(node => typeof node.type === "function" && node.type.name === "NativeYouTubePlayer").map(node => node.props.active);
  assert.deepEqual(activeCards(), [true, false, false]);
  carouselParts(h).next.props.onClick();
  assert.deepEqual(activeCards(), [false, true, false]);
  h.setMobile(false);
  assert.deepEqual(activeCards(), [true, true, true]);
  h.setMobile(true);
  assert.deepEqual(activeCards(), [false, true, false]);
  h.unmount();
});
