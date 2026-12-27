import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/document-scroll-lock.ts", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

test("modal scroll locking cannot make a scrolled page look like the top", () => {
  const body = { style: { position: "", top: "" } };
  const window = { scrollY: 1450.5 };
  const exports = {};
  vm.runInNewContext(javascript, { exports, window, document: { body } });
  assert.equal(exports.getDocumentScrollTop(), 1450.5);
  body.style.position = "fixed";
  body.style.top = "-1450.5px";
  window.scrollY = 0;
  assert.equal(exports.getDocumentScrollTop(), 1450.5);
  // Restore before unlocking scroll fires, then return to the real page top.
  body.style.position = "";
  body.style.top = "";
  window.scrollY = 1450.5;
  assert.equal(exports.getDocumentScrollTop(), 1450.5);
  window.scrollY = 0;
  assert.equal(exports.getDocumentScrollTop(), 0);
  window.scrollY = -12;
  assert.equal(exports.getDocumentScrollTop(), 0);
});

test("a modal opened at the page top preserves that position", () => {
  const exports = {};
  vm.runInNewContext(javascript, {
    exports, window: { scrollY: 0 }, document: { body: { style: { position: "fixed", top: "-0px" } } },
  });
  assert.equal(exports.getDocumentScrollTop(), 0);
});

test("mobile header stays hidden through modal locking and returns only at the top", async () => {
  const header = await readFile(new URL("../app/SiteHeader.tsx", import.meta.url), "utf8");
  const effect = header.match(/useEffect\(\(\) => \{\s*(const mobileMedia = [\s\S]*?)\n {2}\}, \[pathname\]\);/)[1];
  const effectScript = ts.transpileModule(`(() => { ${effect} })()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const body = { style: { position: "", top: "" } };
  const listeners = new Map();
  let queued;
  let scrolled;
  let hidden;
  const window = {
    scrollY: 900,
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener() {},
    requestAnimationFrame: callback => { queued = callback; return 1; },
    cancelAnimationFrame() {},
  };
  const exports = {};
  const context = { exports, window, document: { body }, pathname: "/", setScrolled: value => { scrolled = value; }, setPastTimeline: value => { hidden = value; } };
  vm.runInNewContext(javascript, context);
  context.getDocumentScrollTop = exports.getDocumentScrollTop;
  vm.runInNewContext(effectScript, context);
  const scroll = () => { listeners.get("scroll")(); queued(); };
  assert.equal(scrolled, true);
  assert.equal(hidden, true);
  body.style.position = "fixed";
  body.style.top = "-900px";
  window.scrollY = 0;
  scroll();
  assert.equal(scrolled, true);
  assert.equal(hidden, true);
  body.style.position = "";
  body.style.top = "";
  window.scrollY = 900;
  scroll();
  assert.equal(scrolled, true);
  assert.equal(hidden, true);
  window.scrollY = 30;
  scroll();
  assert.equal(scrolled, true);
  assert.equal(hidden, true);
  window.scrollY = 0;
  scroll();
  assert.equal(scrolled, false);
  assert.equal(hidden, false);
  window.scrollY = 20;
  scroll();
  assert.equal(scrolled, false);
  window.scrollY = 21;
  scroll();
  assert.equal(scrolled, true);
  assert.equal(hidden, true);
});
