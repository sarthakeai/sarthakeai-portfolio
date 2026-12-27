import { test, expect } from "@playwright/test";
import { calendarFixture } from "./calendly-fixture.mjs";

test.beforeEach(async ({ page }, info) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
  if (info.project.name.endsWith("dark")) {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  }
});

test("homepage matches the measured entrance and leaves its layout stable", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".hero-copy[data-home-intro]");
  const measured = await hero.evaluate(element => {
    const style = getComputedStyle(element);
    const sheet = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
    const frames = sheet.find(rule => rule instanceof CSSKeyframesRule && rule.name === style.animationName) as CSSKeyframesRule;
    return { duration: style.animationDuration, easing: style.animationTimingFunction,
      distance: getComputedStyle(element).getPropertyValue("--home-enter-distance").trim(),
      properties: [...frames.cssRules].flatMap(rule => [...(rule as CSSKeyframeRule).style]),
      nestedAnimations: [...element.querySelectorAll(".hero-reveal")].map(child => getComputedStyle(child).animationName) };
  });
  expect(measured.duration).toBe("0.6s");
  expect(measured.easing).toBe("cubic-bezier(0.25, 0.1, 0.25, 1)");
  expect(measured.distance).toBe("14px");
  expect(new Set(measured.properties)).toEqual(new Set(["transform"]));
  await expect(hero).toHaveCSS("opacity", "1");
  expect(measured.nestedAnimations.every(name => name === "none")).toBe(true);
  await expect.poll(() => hero.evaluate(element => getComputedStyle(element).transform)).toBe("none");
  await expect(hero).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const position = await hero.boundingBox();
  await page.getByRole("button", { name: "Connect", exact: true }).first().focus();
  expect(await hero.boundingBox()).toEqual(position);
});

test("reduced motion keeps the hero and scroll-reveal content immediately visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const selector of [".hero-copy", ".selected-clients .clients-intro", "#about .about-copy"]) {
    await expect(page.locator(selector)).toHaveCSS("animation-name", "none");
    await expect(page.locator(selector)).toHaveCSS("opacity", "1");
    await expect(page.locator(selector)).toHaveCSS("transform", "none");
  }
});

test("returning from a project restores the homepage scroll without replaying its entrance", async ({ page }) => {
  await page.goto("/");
  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(page.locator("#about .about-copy")).toHaveCSS("transform", "none");
  await expect(page.locator("#about .about-copy")).toHaveCSS("opacity", "1");
  const position = await page.evaluate(() => Math.round(window.scrollY));
  await page.goto("/work/21st-capital-introduction");
  await page.goBack();
  await expect(page.locator("#about")).toBeInViewport();
  await expect.poll(() => page.evaluate(saved => Math.abs(Math.round(window.scrollY) - saved), position)).toBeLessThanOrEqual(1);
  await expect(page.locator(".hero-copy")).toHaveCSS("transform", "none");
  await expect(page.locator("#about .about-copy")).toHaveCSS("opacity", "1");
});

test("server-rendered content remains usable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Hi, I’m Sarthak.", exact: true })).toBeVisible();
    await expect(page.locator(".hero-copy")).toHaveCSS("opacity", "1");
    await expect(page.locator(".hero-copy")).toHaveCSS("transform", "none");
    await expect(page.locator("#about .about-copy")).toHaveCSS("opacity", "1");
  } finally {
    await context.close();
  }
});

test("content blocks reveal once at the measured pace without moving their section or scroll position", async ({ page }) => {
  await page.goto("/");
  // The footer is intentionally excluded, even before it enters the viewport.
  for (const selector of [".footer-directory", ".footer-bottom"]) {
    await expect(page.locator(selector)).not.toHaveAttribute("data-reveal");
    await expect(page.locator(selector)).toHaveCSS("opacity", "1");
    await expect(page.locator(selector)).toHaveCSS("transform", "none");
  }
  const portrait = page.locator("#about .about-portrait");
  await expect(portrait).toHaveClass(/reveal-pending/);
  // The section/grid itself never moves or hides, including its divider.
  await expect(page.locator("#about")).toHaveCSS("transform", "none");
  await expect(page.locator("#about .about-grid")).toHaveCSS("opacity", "1");
  const pendingGeometry = await portrait.evaluate(element => ({
    transform: getComputedStyle(element).transform,
    duration: getComputedStyle(element).getPropertyValue("--home-enter-duration").trim(),
  }));
  expect(pendingGeometry.transform).toBe("matrix(1, 0, 0, 1, 0, 14)");
  expect(pendingGeometry.duration).toMatch(/^(600ms|0?\.6s)$/);
  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveClass(/is-visible/);
  await expect(portrait).toHaveCSS("transition-delay", /^0s(, 0s)?$/);
  const scroll = await page.evaluate(() => window.scrollY);
  await expect(portrait).toHaveCSS("opacity", "1");
  await expect(portrait).toHaveCSS("transform", "none");
  await expect(portrait).not.toHaveClass(/reveal-pending/);
  expect(Math.abs(await page.evaluate(() => window.scrollY) - scroll)).toBeLessThanOrEqual(1);
  // Scrolling away and back doesn't arm it again or replay the entrance.
  await page.locator("#youtube").scrollIntoViewIfNeeded();
  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).not.toHaveClass(/reveal-pending/);
  await expect(portrait).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("focus and a live reduced-motion change expose pending content immediately", async ({ page }) => {
  await page.goto("/");
  const story = page.getByRole("button", { name: "Read my story", exact: true });
  await story.focus();
  await expect(page.locator("#about .about-copy")).toHaveCSS("transform", "none");
  await expect(story).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".reveal-pending")).toHaveCount(0);
  for (const selector of [".testimonial-copy", ".youtube-video-stage", ".footer-directory"]) {
    await expect(page.locator(selector).first()).toHaveCSS("opacity", "1");
    await expect(page.locator(selector).first()).toHaveCSS("transform", "none");
  }
});

test("lower work and project content uses the same scroll reveal without changing page entrances", async ({ page }) => {
  for (const [path, selector] of [["/work", ".work-index-card"], ["/work/shorts", ".case-study-media > figure"]]) {
    await page.goto(path);
    const target = page.locator(selector).last();
    // A compact work grid may already fit in the initial desktop viewport.
    // Hydration deliberately leaves those first-paint entrances untouched.
    if (!await target.evaluate(element => element.classList.contains("work-scroll-reveal"))) {
      await expect(target).toHaveCSS("opacity", "1");
      continue;
    }
    await target.scrollIntoViewIfNeeded();
    await expect(target).not.toHaveClass(/work-reveal-pending/);
    await expect(target).toHaveCSS("animation-duration", /^(0\.6s|0s)$/);
    expect(await target.evaluate(element => getComputedStyle(element).getPropertyValue("--work-reveal-distance").trim())).toBe("14px");
    await expect(target).toHaveCSS("opacity", "1");
    await expect(target).toHaveCSS("transform", "none");
  }
});
