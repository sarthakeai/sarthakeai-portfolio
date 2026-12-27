import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/ConnectButton.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;

function setup(enabled = true, staticTouch = false) {
  const frames = new Map();
  const styles = new Map();
  let nextFrame = 0;
  let reads = 0;
  let cleanup;
  let change;
  let layoutChange;
  const preference = { matches: enabled, addEventListener(_, cb) { change = cb; }, removeEventListener() { change = undefined; } };
  const staticLayout = { matches: staticTouch, addEventListener(_, cb) { layoutChange = cb; }, removeEventListener() { layoutChange = undefined; } };
  const exports = {};
  vm.runInNewContext(javascript, {
    exports,
    require(name) {
      if (name === "react") return { useRef: (current) => ({ current }), useEffect(cb) { cleanup = cb(); } };
      if (name === "react/jsx-runtime") return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
      return { BookingTrigger: "button" };
    },
    window: { matchMedia: query => query.includes("any-pointer") ? staticLayout : preference },
    requestAnimationFrame(cb) { frames.set(++nextFrame, cb); return nextFrame; },
    cancelAnimationFrame(id) { frames.delete(id); },
  });
  const button = { style: { setProperty: (key, value) => styles.set(key, value), removeProperty: (key) => styles.delete(key) }, getBoundingClientRect() { reads++; return { left: 10, top: 20, width: 160, height: 48 }; } };
  const props = exports.ConnectButton({}).props;
  const pointer = (x, y, pointerType = "mouse") => ({ currentTarget: button, clientX: x, clientY: y, pointerType });
  return { props, pointer, frames, styles, reads: () => reads, flush() { for (const [id, cb] of frames) { frames.delete(id); cb(); } }, reduce() { preference.matches = false; change(); }, fold() { staticLayout.matches = true; layoutChange(); }, cleanup: () => cleanup() };
}

test("Connect stays static on tablet and foldable layouts, even with a mouse attached", () => {
  const s = setup(true, true);
  s.props.onPointerMove(s.pointer(170, 68));
  assert.equal(s.frames.size, 0);
  assert.equal(s.reads(), 0);
  s.cleanup();
  const desktop = setup();
  desktop.props.onPointerMove(desktop.pointer(170, 68));
  desktop.flush();
  desktop.fold();
  assert.equal(desktop.styles.has("--connect-x"), false);
  desktop.props.onPointerMove(desktop.pointer(170, 68));
  assert.equal(desktop.frames.size, 0);
  desktop.cleanup();
});

test("Connect motion ignores touch and reduced motion, preserving native taps", () => {
  for (const enabled of [true, false]) {
    const s = setup(enabled);
    s.props.onPointerMove(s.pointer(100, 30, enabled ? "touch" : "mouse"));
    assert.equal(s.frames.size, 0);
    assert.equal(s.reads(), 0);
    assert.equal(s.styles.size, 0);
    s.cleanup();
  }
});

test("Connect coalesces pointer samples, reads bounds once and keeps movement bounded", () => {
  const s = setup();
  s.props.onPointerEnter(s.pointer(40, 30));
  s.props.onPointerMove(s.pointer(170, 68));
  assert.equal(s.frames.size, 1);
  assert.equal(s.reads(), 1);
  s.flush();
  assert.equal(s.styles.get("--connect-x"), "3px");
  assert.equal(s.styles.get("--connect-y"), "2px");
  assert.equal(s.styles.get("--connect-light-x"), "160px");
  s.props.onPointerMove(s.pointer(80, 40));
  s.props.onPointerLeave();
  assert.equal(s.frames.size, 0);
  assert.equal(s.styles.has("--connect-x"), false);
  s.props.onPointerEnter(s.pointer(30, 40));
  assert.equal(s.reads(), 2);
  s.cleanup();
  assert.equal(s.frames.size, 0);
});

test("Enabling reduced motion immediately cancels motion already in flight", () => {
  const s = setup();
  s.props.onPointerMove(s.pointer(170, 68));
  s.flush();
  s.props.onPointerMove(s.pointer(10, 20));
  s.reduce();
  assert.equal(s.frames.size, 0);
  assert.equal(s.styles.has("--connect-x"), false);
  s.props.onPointerMove(s.pointer(170, 68));
  assert.equal(s.frames.size, 0);
  s.cleanup();
});
