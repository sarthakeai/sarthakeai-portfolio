import { expect, test } from "@playwright/test";

test("the Shorts close button stays hit-testable through the end of the gallery", async ({ page }, testInfo) => {
  const theme = testInfo.project.use.colorScheme === "dark" ? "dark" : "light";
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 1 } }));
  await page.route("https://calendly.com/**", route => route.fulfill({ body: "" }));
  await page.goto("/");
  await expect(page.locator(".nav-desktop .availability-label")).toHaveText("1 slot left today");
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await page.evaluate(() => document.fonts.ready);

  const viewports = [page.viewportSize()!];
  if (viewports[0].width >= 1181) viewports.push({ width: 2560, height: 1300 });
  else if (testInfo.project.use.hasTouch && viewports[0].width >= 820) viewports.push({ width: 1366, height: 768 });
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const seeMore = page.getByRole("button", { name: "See more", exact: true });
    const mobileView = page.getByRole("button", { name: "View details for Vertical edits for Swan & Roxom", exact: true });
    const trigger = await seeMore.isVisible() ? seeMore : await mobileView.isVisible() ? mobileView : null;
    if (trigger) await trigger.click();
    else await page.goto("/work/short-form-video");

    const panel = page.getByRole("dialog", { name: "Short-form project viewer" }).locator(".video-modal-inner");
    const close = panel.getByRole("button", { name: "Close Short-form project", exact: true });
    const heading = panel.getByRole("heading", { name: /^Vertical edits/ });
    await expect(close).toBeFocused();
    await expect(close).toBeInViewport({ ratio: 1 });

    const journey = await panel.evaluate(scrollPanel => {
      const button = scrollPanel.querySelector<HTMLButtonElement>(".editorial-close")!;
      const top = button.getBoundingClientRect().top;
      const maxScroll = scrollPanel.scrollHeight - scrollPanel.clientHeight;
      const checkpoints = [0.25, 0.65, 1].map(progress => {
        scrollPanel.scrollTop = Math.round(maxScroll * progress);
        const box = button.getBoundingClientRect();
        const target = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { delta: Math.abs(box.top - top), reachable: button.contains(target) };
      });
      return { maxScroll, end: scrollPanel.scrollTop, checkpoints };
    });
    expect(journey.maxScroll).toBeGreaterThan(0);
    expect(journey.end).toBeCloseTo(journey.maxScroll, 0);
    for (const point of journey.checkpoints) {
      expect(point.delta).toBeLessThanOrEqual(1);
      expect(point.reachable).toBe(true);
    }
    await expect(heading).not.toBeInViewport();
    if (testInfo.project.use.hasTouch) await close.tap();
    else await close.click();
    await expect(panel).toHaveCount(0);
    if (trigger) await expect(trigger).toBeFocused();
    else await expect(page).toHaveURL(/\/work\/?$/);
  }
});
