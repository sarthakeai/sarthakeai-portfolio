import { test, expect } from "@playwright/test";
import { calendarFixture } from "./calendly-fixture.mjs";

test("complete booking navigation preserves iframe and background geometry", async ({ page }) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Connect", exact: true }).first().click();
  const iframe = page.locator('iframe[title="Book a 30-minute call with Sarthak"]');
  const frame = page.frameLocator('iframe[title="Book a 30-minute call with Sarthak"]');
  await expect(page.locator('.booking-calendar[data-ready="true"]')).toBeVisible();
  const geometry = () => page.evaluate(() => {
    const frame=document.querySelector('iframe[title="Book a 30-minute call with Sarthak"]')!.getBoundingClientRect();
    return { width: frame.width, height: frame.height, bodyTop: document.body.getBoundingClientRect().top,
      bodyWidth: document.body.getBoundingClientRect().width };
  });
  const before = await geometry();
  await frame.getByRole("button", { name: "Pick available date" }).click();
  await frame.getByRole("button", { name: "7:30pm", exact: true }).click();
  await frame.getByRole("button", { name: "Next", exact: true }).click();
  await expect(frame.getByRole("heading", { name: "Enter Details" })).toBeVisible();
  expect(await geometry()).toEqual(before);
  await frame.getByRole("button", { name: "Back to times" }).click();
  await frame.getByRole("button", { name: "Back to dates" }).click();
  await expect(frame.getByRole("heading", { name: "Select a Date & Time" })).toBeVisible();
  expect(await geometry()).toEqual(before);
  await expect(iframe).toHaveCount(1);
  await page.getByRole("button", { name: "Close booking calendar" }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
  await page.getByRole("button", { name: "Connect", exact: true }).first().click();
  await expect(frame.getByRole("heading", { name: "Select a Date & Time" })).toBeVisible();
});

test("a failed calendar preserves an actionable fallback and a working close button", async ({ page }) => {
  await page.route("https://calendly.com/**", route => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Connect", exact: true }).first().click();
  await expect(page.getByRole("link", { name: "Open Calendly" })).toBeVisible({ timeout: 12_000 });
  await expect(page.getByRole("link", { name: "Open Calendly" })).toHaveAttribute("href", "https://calendly.com/sarthakeai/30min");
  await expect(page.locator(".booking-loading-state")).toHaveAttribute("data-slow", "true");
  expect(await page.locator(".booking-progress").evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("none");
  await page.getByRole("button", { name: "Close booking calendar" }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
});

test("the booking bar waits for Calendly, keeps the live count visible, and respects reduced motion", async ({ page }, info) => {
  test.skip(![390, 820, 1440].includes(info.project.use.viewport?.width ?? 0), "Cover phone, tablet and desktop.");
  await page.addInitScript(theme => localStorage.setItem("theme", theme), info.project.name.endsWith("dark") ? "dark" : "light");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 2 } }));
  let resume!: () => void;
  const pending = new Promise<void>(resolve => { resume = resolve; });
  await page.route("https://calendly.com/**", async route => {
    await pending;
    await route.fulfill({ contentType: "text/html", body: calendarFixture });
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: "Book a 30-minute call with Sarthak" });
    const bar = dialog.locator(".booking-progress");
    const badge = dialog.locator(".booking-availability");
    await expect(badge).toHaveText("2 slots left today");
    await expect(bar).toBeVisible();
    await expect(dialog.locator(".booking-loading")).toHaveText("Loading calendar…");
    const animation = () => bar.evaluate(el => getComputedStyle(el, "::before").animationName);
    expect(await animation()).toBe("booking-progress-sweep");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(animation).toBe("none");
    await expect(bar).toBeVisible();

    const panel = dialog.locator(".booking-calendar");
    await expect(panel).toHaveAttribute("data-ready", "false");
    if ((info.project.use.viewport?.width ?? 0) === 1440) {
      await expect(panel).toHaveAttribute("data-embed-gutters", "true");
      const height = (await panel.locator("iframe").boundingBox())!.height;
      expect(height).toBeCloseTo(698, 0);
    }
    const width = (await panel.boundingBox())!.width;
    resume();
    await expect(panel).toHaveAttribute("data-ready", "true");
    await expect(dialog.locator(".booking-loading-state")).toHaveCSS("opacity", "0");
    await expect(badge).toHaveText("2 slots left today");
    expect((await panel.boundingBox())!.width).toBe(width);
  } finally {
    resume();
  }
});
