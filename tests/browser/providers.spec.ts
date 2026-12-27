import { test, expect } from "@playwright/test";

test("real Calendly date/time/details/Back contract, without booking submission", async ({ page }) => {
  test.skip(process.env.RUN_LIVE_PROVIDERS !== "1", "Opt in: contacts a real third-party provider; never submits a booking.");
  await page.goto("/");
  await page.getByRole("button", { name: "Connect", exact: true }).first().click();
  const frame = page.frameLocator('iframe[title="Book a 30-minute call with Sarthak"]');
  await expect(frame.getByRole("heading", { name: /^Select a (Day|Date & Time)$/ })).toBeVisible({ timeout: 30_000 });
  const before = await page.locator(".booking-dialog").boundingBox();
  const background = await page.evaluate(() => document.body.getBoundingClientRect().top);
  await frame.getByRole("button", { name: /Times available$/ }).first().click();
  await frame.getByRole("button", { name: /^\d{1,2}:\d{2}\s*(am|pm)$/i }).first().click();
  await frame.getByRole("button", { name: /^Next/ }).click();
  await expect(frame.getByRole("heading", { name: "Enter Details", exact: true })).toBeVisible();
  expect(await page.locator(".booking-dialog").boundingBox()).toEqual(before);
  expect(await page.evaluate(() => document.body.getBoundingClientRect().top)).toBe(background);
  await frame.getByRole("button", { name: "Go to previous page", exact: true }).click();
  // Calendly uses a separate time-selection screen on narrow viewports.
  await expect(frame.getByRole("heading", { name: /^Select a (Time|Day|Date & Time)$/ })).toBeVisible();
  if (await frame.getByRole("heading", { name: "Select a Time", exact: true }).isVisible()) {
    await frame.getByRole("button", { name: "Go to previous page", exact: true }).click();
  }
  await expect(frame.getByRole("button", { name: /Times available$/ }).first()).toBeVisible();
  expect(await page.locator(".booking-dialog").boundingBox()).toEqual(before);
  expect(await page.evaluate(() => document.body.getBoundingClientRect().top)).toBe(background);
  await page.getByRole("button", { name: "Close booking calendar", exact: true }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
});

test("real YouTube API loads under the enforced script policy", async ({ page }) => {
  test.skip(process.env.RUN_LIVE_PROVIDERS !== "1", "Opt in: loads the real YouTube player API.");
  const policyErrors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error" && /Content Security Policy|script-src/.test(message.text())) policyErrors.push(message.text());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Play Redmi 12 5G Review: Worth It? (Hindi)", exact: true }).click();
  await expect.poll(() => page.evaluate(() => typeof (window as unknown as {
    YT?: { Player?: unknown }
  }).YT?.Player), { timeout: 30_000 }).toBe("function");
  await expect(page.locator('iframe[data-media-player="youtube"]')).toHaveCount(1);
  expect(policyErrors).toEqual([]);
});
