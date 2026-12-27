import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

async function compile(name) {
  const source = await readFile(new URL(`../app/${name}.ts`, import.meta.url), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
}

const portfolioModule = await compile("portfolio-data");
const catalogueModule = await compile("case-study-data");

function load(source, dependencies = {}) {
  const exports = {};
  vm.runInNewContext(source, {
    exports,
    require(name) {
      assert.ok(Object.hasOwn(dependencies, name), `Unexpected import: ${name}`);
      return dependencies[name];
    },
  });
  return exports;
}

const portfolio = load(portfolioModule);
const loadCatalogue = (projects, selectedShortFormMedia = portfolio.selectedShortFormMedia) => load(catalogueModule, {
  "./portfolio-data": { ...portfolio, projects, selectedShortFormMedia },
});

test("one missing portfolio record is skipped without breaking the rest of the case studies", () => {
  const full = loadCatalogue(portfolio.projects);
  assert.equal(full.getNextCaseStudy("short-form-video").slug, "21st-capital-introduction");
  const reduced = loadCatalogue(portfolio.projects.filter(project => project.id !== "21st-capital-introduction"));
  assert.equal(reduced.getCaseStudy("21st-capital-introduction"), undefined);
  assert.equal(reduced.caseStudies.length, 4);
  assert.equal(reduced.getNextCaseStudy("short-form-video").slug, "xiaomi-13-pro-review");
  assert.equal(reduced.getCaseStudyPath("short-form-video"), "/work/shorts");
});

test("there is no empty short-form case study or self-referencing next project", () => {
  const reduced = loadCatalogue(portfolio.projects.filter(project => project.id === "youtube-long-form"), []);
  assert.equal(reduced.getCaseStudy("short-form-video"), undefined);
  assert.equal(reduced.caseStudies.length, 1);
  assert.equal(reduced.getNextCaseStudy("xiaomi-13-pro-review"), undefined);
  assert.equal(loadCatalogue([], []).caseStudies.length, 0);
});
