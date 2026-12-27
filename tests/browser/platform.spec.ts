import { test, expect } from "@playwright/test";

test("the Story modal displays the full tablet photo", async ({ page }, info) => {
  test.skip(![820, 1024].includes(info.project.use.viewport!.width), "Exercise tablet layouts.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".about-story-overlay").waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Read my story", exact: true }).click();
  const portrait = page.locator(".about-story-portrait img");
  await expect(portrait).toBeVisible();
  const dimensions = await portrait.evaluate(async image => {
    const photo = image as HTMLImageElement;
    await photo.decode();
    const { width, height } = photo.getBoundingClientRect();
    const expectedWidth = height * photo.naturalWidth / photo.naturalHeight;
    return { widthDifference: Math.abs(width - expectedWidth), fit: getComputedStyle(photo).objectFit };
  });
  // Responsive image candidates can round their density-corrected dimensions.
  expect(dimensions.widthDifference).toBeLessThan(1);
  expect(["contain", "cover"]).toContain(dimensions.fit);
});

test("theme follows system preference by default; manual switch overrides and persists, with zoom and selection intact", async ({ page }, info) => {
  const system = info.project.name.endsWith("dark") ? "dark" : "light";
  const otherSystem = system === "dark" ? "light" : "dark";
  const themeColor = (mode: "dark" | "light") => (mode === "dark" ? "#161614" : "#ffffff");
  const rootBg = (mode: "dark" | "light") => (mode === "dark" ? "rgb(22, 22, 20)" : "rgb(255, 255, 255)");
  const toggleTo = (mode: "dark" | "light") => `Switch to ${mode} mode`;

  await page.goto("/");
  const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
  expect(viewport).toContain("viewport-fit=cover");
  expect(viewport).not.toMatch(/user-scalable=no|maximum-scale=1(?:[,\s]|$)/);
  const chrome = page.locator('meta[name="theme-color"]');
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", system);
  await expect(chrome).toHaveAttribute("content", themeColor(system));
  await expect(root).toHaveCSS("background-color", rootBg(system));

  // Follows live OS theme changes before any manual override.
  await page.emulateMedia({ colorScheme: otherSystem });
  await expect(root).toHaveAttribute("data-theme", otherSystem);
  await expect(chrome).toHaveAttribute("content", themeColor(otherSystem));
  await page.emulateMedia({ colorScheme: system });
  await expect(root).toHaveAttribute("data-theme", system);

  // Manual toggle overrides OS preference and persists across reloads.
  await page.getByRole("switch", { name: toggleTo(otherSystem), exact: true }).click();
  await expect(root).toHaveAttribute("data-theme", otherSystem);
  await expect(chrome).toHaveAttribute("content", themeColor(otherSystem));
  await page.emulateMedia({ colorScheme: system });
  await expect(root).toHaveAttribute("data-theme", otherSystem);
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", otherSystem);
  await expect(chrome).toHaveAttribute("content", themeColor(otherSystem));

  // Toggling back to match the OS clears the manual override.
  await page.getByRole("switch", { name: toggleTo(system), exact: true }).click();
  await expect(root).toHaveAttribute("data-theme", system);
  await expect(chrome).toHaveAttribute("content", themeColor(system));
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();

  const button = page.getByRole("button", { name: "Connect", exact: true }).first();
  expect(await button.evaluate(el => getComputedStyle(el).userSelect)).toBe("none");
  expect(await page.locator(".hero-intro").evaluate(el => getComputedStyle(el).userSelect)).not.toBe("none");
  expect(await page.getByRole("textbox", { name: "Email", exact: true }).evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
});

test("theme controls remain usable when browser storage is unavailable", async ({ page }, info) => {
  const system = info.project.name.endsWith("dark") ? "dark" : "light";
  const otherSystem = system === "dark" ? "light" : "dark";
  const themeColor = (mode: "dark" | "light") => (mode === "dark" ? "#161614" : "#ffffff");

  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Blocked for test", "SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Blocked for test", "SecurityError"); };
    Storage.prototype.removeItem = () => { throw new DOMException("Blocked for test", "SecurityError"); };
  });
  await page.goto("/");
  const chrome = page.locator('meta[name="theme-color"]');
  await expect(chrome).toHaveAttribute("content", themeColor(system));
  await page.getByRole("switch", { name: `Switch to ${otherSystem} mode`, exact: true }).click();
  await expect(chrome).toHaveAttribute("content", themeColor(otherSystem));
  await page.getByRole("switch", { name: `Switch to ${system} mode`, exact: true }).click();
  await expect(page.getByRole("switch", { name: `Switch to ${otherSystem} mode`, exact: true })).toBeVisible();
  await expect(chrome).toHaveAttribute("content", themeColor(system));
});

test("unfolding mid-slide clears phone motion before the tablet grid is displayed", async ({ page }, info) => {
  const width = info.project.use.viewport!.width;
  test.skip(width > 640, "Only phone layouts have a sliding track.");
  await page.goto("/");
  await page.getByRole("button", { name: "Next YouTube video", exact: true }).click();
  const row = page.locator(".youtube-video-row");
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect.poll(() => row.evaluate(el => getComputedStyle(el).transform)).toBe("none");
  const cards = await page.locator(".youtube-video-card").all();
  const boxes = await Promise.all(cards.map(card => card.boundingBox()));
  expect(boxes[0]!.y).toBeCloseTo(boxes[1]!.y, 0);
  expect(boxes[2]!.y).toBeCloseTo(boxes[0]!.y, 0);
  expect(boxes[1]!.width).toBeCloseTo(boxes[0]!.width, 0);
  expect(boxes[2]!.width).toBeCloseTo(boxes[0]!.width, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.setViewportSize({ width, height: 932 });
  await expect(page.getByRole("status", { name: "Video 2 of 3", exact: true })).toBeVisible();
  await expect.poll(() => row.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBeLessThan(0);
});
