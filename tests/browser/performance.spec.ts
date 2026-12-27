import { test, expect } from "@playwright/test";
import { calendarFixture } from "./calendly-fixture.mjs";

test("first-party performance budgets under CPU and network throttling", async ({ page, context }, info) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150,
    downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 });
  await page.addInitScript((theme) => {
    localStorage.setItem("theme", theme);
    const metrics = { lcp: 0, cls: 0, lcpElement: "" };
    Object.assign(window, { __releaseMetrics: metrics });
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as (PerformanceEntry & { element?: Element })[]) {
        metrics.lcp = entry.startTime;
        metrics.lcpElement = `${entry.element?.tagName ?? ""}.${entry.element?.className ?? ""}`;
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) metrics.cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  }, info.project.name.endsWith("dark") ? "dark" : "light");
  await page.goto("/");
  await page.getByRole("heading", { name: "Hi, I’m Sarthak.", exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  // Observation window, not a production delay or an animation workaround.
  await page.waitForTimeout(3000);
  const metrics = await page.evaluate(() => {
    const m = (window as unknown as { __releaseMetrics: { lcp: number; cls: number } }).__releaseMetrics;
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    return { ...m, ttfb: n.responseStart - n.requestStart };
  });
  await info.attach("lab-performance.json", { body: JSON.stringify({ ...metrics,
    cpuSlowdown: 4, networkMbps: 1.6, latencyMs: 150, providers: "mocked" }), contentType: "application/json" });
  console.log(JSON.stringify({ project: info.project.name, ...metrics }));
  expect(metrics.cls).toBeLessThanOrEqual(0.1);
  expect(metrics.lcp).toBeGreaterThan(0);
  expect(metrics.lcp).toBeLessThanOrEqual(2500);
});
