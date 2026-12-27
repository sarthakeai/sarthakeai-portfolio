import { test, expect, type Page } from '@playwright/test';

const position = (page: Page) => page.locator('.timeline-playhead').evaluate(el => {
  const head = el.getBoundingClientRect();
  const clip = document.querySelector('.timeline-clip-b')!.getBoundingClientRect();
  return { x: head.left + head.width / 2, y: head.top + 5, home: clip.left };
});

async function ready(page: Page) {
  await page.route('https://calendly.com/**', route => route.fulfill({ body: '<html></html>', contentType: 'text/html' }));
  await page.route('**/api/calendly-availability?*', route => route.fulfill({ json: { availableSlots: 3 } }));
  await page.goto('/');
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
}

async function dragAway(page: Page) {
  const p = await position(page);
  const ruler = (await page.locator('.timeline-ruler').boundingBox())!;
  const target = ruler.x + ruler.width * .2;
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(target, p.y, { steps: 8 });
  await page.mouse.up();
  return target;
}

test('released playhead waits half a second, returns to the seam, and follows the responsive default', async ({ page }) => {
  await ready(page);
  const target = await dragAway(page);
  // Verify the requested pause, rather than only testing the eventual resting point.
  await page.waitForTimeout(300);
  expect(Math.abs((await position(page)).x - target)).toBeLessThan(1);
  await page.waitForTimeout(450);
  const duringReturn = await position(page);
  expect(Math.abs(duringReturn.x - target)).toBeGreaterThan(1);
  expect(Math.abs(duringReturn.x - duringReturn.home)).toBeGreaterThan(5);
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ ...viewport, width: viewport.width + 40 });
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
});

test('grabbing it again cancels the pending return until the new drag is released', async ({ page }) => {
  await ready(page);
  await dragAway(page);
  const p = await position(page);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x + 25, p.y, { steps: 3 });
  await page.waitForTimeout(650);
  expect(Math.abs((await position(page)).x - (p.x + 25))).toBeLessThan(1);
  await page.mouse.up();
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
});

test('reduced motion restores the default after the same pause without sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  const target = await dragAway(page);
  await page.waitForTimeout(300);
  expect(Math.abs((await position(page)).x - target)).toBeLessThan(1);
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
  expect(await page.locator('.timeline-playhead').evaluate(el => el.getAnimations().length)).toBe(0);
});

test('a horizontal touch drag returns to the mobile default', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800, 'Touch gesture on a phone viewport.');
  await ready(page);
  const p = await position(page);
  const ruler = (await page.locator('.timeline-ruler').boundingBox())!;
  const target = ruler.x + ruler.width * .2;
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
  for (let step = 1; step <= 6; step++) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + (target - p.x) * step / 6, y: p.y }] });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(300);
  expect(Math.abs((await position(page)).x - target)).toBeLessThan(2);
  await expect.poll(async () => {
    const p = await position(page);
    return Math.abs(p.x - p.home);
  }).toBeLessThan(1);
});
