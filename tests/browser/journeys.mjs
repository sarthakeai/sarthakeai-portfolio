import assert from "node:assert/strict";

// Shared by Playwright CI and the Codex in-app browser. All browser actions use
// the supplied, already-authorized tab; this file never launches a browser.
async function observe(tab) { await tab.playwright.domSnapshot(); }
export async function checkShell(tab, baseURL, width, theme) {
  const p = tab.playwright;
  await tab.goto(baseURL);
  await p.getByRole("heading", { name: "Hi, I’m Sarthak.", exact: true }).waitFor({ state: "visible" });
  await observe(tab);
  const current = await p.evaluate(() => document.documentElement.dataset.theme);
  if (current !== theme) {
    await p.getByRole("switch", { name: `Switch to ${theme} mode`, exact: true }).click();
    await observe(tab);
  }
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false);
  const hasMobileMenu = await p.getByRole("button", { name: "Open navigation", exact: true }).isVisible();
  if (hasMobileMenu) {
    for (let i = 0; i < 2; i++) {
      await p.getByRole("button", { name: "Open navigation", exact: true }).click();
      await p.getByRole("button", { name: "Close navigation", exact: true }).waitFor({ state: "visible" });
      await observe(tab);
      await p.getByRole("button", { name: "Close navigation", exact: true }).click();
      await p.locator(".site-header:not(.menu-present)").waitFor({ state: "attached" });
      await observe(tab);
    }
  }
  for (let i = 0; i < 2; i++) {
    await p.getByRole("button", { name: "Connect", exact: true }).first().click();
    await p.getByRole("button", { name: "Close booking calendar", exact: true }).waitFor({ state: "visible" });
    await observe(tab);
    assert.equal(await p.locator('iframe[title="Book a 30-minute call with Sarthak"]').count(), 1);
    await p.getByRole("button", { name: "Close booking calendar", exact: true }).click();
    await p.locator('.booking-overlay[data-state="closed"]').waitFor({ state: "attached" });
    await observe(tab);
  }
  await p.getByRole("button", { name: "Read my story", exact: true }).click();
  await p.getByRole("button", { name: "Close my story", exact: true }).waitFor({ state: "visible" });
  await observe(tab);
  await p.getByRole("button", { name: "Close my story", exact: true }).click();
  await p.locator('.about-story-overlay[data-state="closed"]').waitFor({ state: "attached" });
  await p.locator('.about-story-mobile-overlay[data-state="closed"]').waitFor({ state: "attached" });
  await observe(tab);
  assert.equal(await p.evaluate(() => document.body.style.position === "fixed"), false);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false);
  return { width, theme, menu: hasMobileMenu, bookingCycles: 2, story: true, overflow: false };
}

export async function checkProjectLoop(tab, baseURL) {
  const p = tab.playwright;
  await tab.goto(`${baseURL}work`);
  await p.getByRole("link", { name: "Short-Form Edits", exact: true }).waitFor({ state: "visible" });
  await observe(tab);
  await p.getByRole("link", { name: "Short-Form Edits", exact: true }).click();
  await p.getByRole("heading", { name: "Short-Form Edits", exact: true }).waitFor({ state: "visible" });
  await observe(tab);
  assert.ok((await tab.url()).endsWith("/work/shorts"));
  const routes = ["21st-capital-introduction", "xiaomi-13-pro-review", "motion-brand-animation", "21st-capital-interview", "shorts"];
  for (const slug of routes) {
    await p.locator("a.case-study-next").click();
    await p.locator("h1").waitFor({ state: "visible" });
    await observe(tab);
    assert.ok((await tab.url()).endsWith(`/work/${slug}`));
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false);
  }
  await tab.back();
  await p.locator("h1").waitFor({ state: "visible" });
  await observe(tab);
  assert.ok((await tab.url()).endsWith("/work/21st-capital-interview"));
  await tab.forward();
  await p.getByRole("heading", { name: "Short-Form Edits", exact: true }).waitFor({ state: "visible" });
  await observe(tab);
  return { projectLoop: routes.length, backForward: true };
}
