import { test, expect } from "@playwright/test";

const apiFixture = `window.YT={Player:class {
 constructor(frame,options){this.events=options.events;queueMicrotask(()=>this.events.onReady({target:this}))}
 playVideo(){this.events.onStateChange({target:this,data:1})}
 pauseVideo(){this.events.onStateChange({target:this,data:2})}
 getCurrentTime(){return 1} getPlayerState(){return 2} destroy(){}
}};window.onYouTubeIframeAPIReady?.();`;

test("video playback intent pauses for modals and requires an explicit resume", async ({ page }) => {
  await page.route("https://www.youtube.com/iframe_api", route => route.fulfill({ contentType: "text/javascript", body: apiFixture }));
  await page.route("https://www.youtube-nocookie.com/embed/**", route => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Test player</title>" }));
  await page.goto("/");
  const card = page.locator('[data-youtube-video-id="LBFTXoNNu_Q"]');
  const play = card.getByRole("button", { name: "Play Redmi 12 5G Review: Worth It? (Hindi)", exact: true });
  await play.click();
  await expect(card.locator(".youtube-preview")).toHaveAttribute("data-hidden", "true");
  await page.getByRole("button", { name: "Connect", exact: true }).last().click();
  await expect(card.locator(".youtube-preview")).toHaveAttribute("data-hidden", "false");
  await page.getByRole("button", { name: "Close booking calendar" }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
  await expect(play).toBeVisible();
  await expect(card.locator(".youtube-preview")).toHaveAttribute("data-hidden", "false");
  await play.click();
  await expect(card.locator(".youtube-preview")).toHaveAttribute("data-hidden", "true");
});

test("a real touch gesture advances the phone carousel without starting playback", async ({ page, context }, info) => {
  test.skip(info.project.use.viewport!.width > 640, "The approved carousel only exists on phone layouts.");
  await page.goto("/");
  await page.locator(".youtube-video-stage").scrollIntoViewIfNeeded();
  const box = (await page.locator(".youtube-video-stage").boundingBox())!;
  const cdp = await context.newCDPSession(page);
  const x = box.x + box.width * .85;
  const y = box.y + Math.min(box.height / 2, 120);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - box.width * .7 * i / 12, y }] });
    // A ~60Hz swipe, rather than an instantaneous multi-card fling.
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.getByRole("status", { name: "Video 2 of 3", exact: true })).toBeVisible();
  await expect(page.locator('iframe[data-media-player="youtube"]')).toHaveCount(0);
  await expect(page.locator('[data-youtube-video-id="LBFTXoNNu_Q"]')).toHaveAttribute("inert", "");
});
