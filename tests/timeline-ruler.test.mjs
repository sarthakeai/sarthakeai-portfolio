import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../app/HeroTimeline.tsx", import.meta.url), "utf8");
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText, { exports, require: () => ({}) });
const { getRulerGeometry } = exports;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

test("all 36 ruler ticks have identical physical-pixel gaps and aligned stroke edges", () => {
  for (const width of [339.479, 379.479, 746.208, 1093.041748, 1838.7]) {
    for (const ratio of [1, 1.25, 1.5, 1.75, 2, 3]) {
      const left = 54.8125;
      const height = 24.125;
      const geometry = getRulerGeometry(width, height, left, ratio);
      assert.equal(geometry.ticks.length, 36);
      const stroke = geometry.strokeWidth * ratio;
      const centers = geometry.ticks.map((tick) => left * ratio + tick.x / 36 * width * ratio);
      const step = centers[1] - centers[0];
      close(step, Math.round(step));
      for (let index = 0; index < centers.length; index++) {
        close(centers[index] - stroke / 2, Math.round(centers[index] - stroke / 2));
        if (index) close(centers[index] - centers[index - 1], step);
        const length = (100 - geometry.ticks[index].top) / 100 * height * ratio;
        close(length, Math.round(length));
        if (index >= 6) close(geometry.ticks[index].top, geometry.ticks[index - 6].top);
      }
      assert.ok(geometry.ticks[0].x > 0 && geometry.ticks.at(-1).x < 36);
    }
  }
});

test("zero-sized rulers are left alone until they can be measured", () => {
  assert.equal(getRulerGeometry(0, 24, 0), null);
  assert.equal(getRulerGeometry(1000, 0, 0), null);
});
