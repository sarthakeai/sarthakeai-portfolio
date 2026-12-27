import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/AboutStoryExperience.tsx", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function harness(mobile) {
  const states = [];
  let cursor = 0;
  let pauses = 0;
  const exports = {};
  const jsx = (type, props) => ({ type, props });
  vm.runInNewContext(javascript, {
    exports,
    window: { matchMedia: query => ({ matches: query.includes("reduced-motion") ? false : mobile }), getComputedStyle: () => ({ opacity: "1" }) },
    document: { body: {} },
    require: id => {
      if (id === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (id === "react-dom") return { createPortal: child => child };
      if (id === "react") return {
        useState(value) {
          const i = cursor++;
          // Simulate the settled hydration effect; opening/closing itself uses real component handlers.
          if (!(i in states)) states[i] = i === 3 ? true : value;
          return [states[i], next => { states[i] = typeof next === "function" ? next(states[i]) : next; }];
        },
        useRef: () => ({ current: null }), useCallback: callback => callback, useEffect() {}, useLayoutEffect() {},
      };
      if (id === "./media-playback") return { stopAllMedia() { pauses++; } };
      if (id === "./about-content") return { aboutStoryBio: { name: "Sarthak", details: " biography" }, aboutStoryParagraphs: ["Approved story"] };
      return {};
    },
  });
  return {
    get pauses() { return pauses; },
    render() {
      cursor = 0;
      const nodes = [];
      const visit = node => {
        if (Array.isArray(node)) { node.forEach(visit); return; }
        if (!node || typeof node !== "object") return;
        nodes.push(node);
        if (node.props.ref) node.props.ref.current = { parentElement: {} };
        [node.props.children].flat().forEach(visit);
      };
      visit(exports.AboutStoryExperience());
      return nodes;
    },
  };
}

for (const mobile of [false, true]) {
  test(`story portrait loads only for the opened ${mobile ? "phone" : "desktop/tablet"} layout and remains through exit`, () => {
    const h = harness(mobile);
    let nodes = h.render();
    assert.equal(nodes.filter(node => node.type === "img").length, 0);
    nodes.find(node => node.props.className === "about-story-trigger").props.onClick();
    assert.equal(h.pauses, 1);
    nodes = h.render();
    const images = nodes.filter(node => node.type === "img");
    assert.equal(images.length, 1);
    assert.equal(images[0].props.loading, "eager", "the chosen image starts immediately when opened");
    assert.doesNotMatch(images[0].props.sizes, /var\(/);
    const overlayClass = mobile ? "about-story-mobile-overlay editorial-overlay" : "about-story-overlay editorial-overlay";
    const close = nodes.filter(node => node.props["aria-label"] === "Close my story")[mobile ? 0 : 1];
    close.props.onClick();
    nodes = h.render();
    assert.equal(nodes.filter(node => node.type === "img").length, 1, "closing must retain the portrait until transition completion");
    const overlay = nodes.find(node => node.props.className === overlayClass);
    const target = {};
    overlay.props.onTransitionEnd({ target, currentTarget: target, propertyName: "opacity" });
    assert.equal(h.render().filter(node => node.type === "img").length, 0);
  });
}
