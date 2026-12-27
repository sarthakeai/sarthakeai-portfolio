import { test, expect } from "@playwright/test";
import { calendarFixture } from "./calendly-fixture.mjs";

test("navbar contents stay aligned through availability updates, navigation and modal locks", async ({ page }) => {
  let slots = 3;
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: slots } }));
  await page.goto("/");
  const label = page.locator('.availability-label > span');
  await expect(label).toHaveText("3 slots left today");
  const positions = () => page.locator('.site-header').evaluate(header =>
    Array.from(header.querySelectorAll('.brand, .nav-desktop, .availability-cta, .theme-toggle')).map(el => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x * 10), width: Math.round(r.width * 10) };
    }));
  const before = await positions();
  slots = 0;
  await page.getByRole('button', { name: 'Connect', exact: true }).first().click();
  await expect(label).toHaveText("Book this week");
  expect(await positions()).toEqual(before);
  await page.getByRole('button', { name: 'Close booking calendar', exact: true }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
  expect(await positions()).toEqual(before);
  await page.getByRole('button', { name: 'Read my story', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Close my story', exact: true })).toBeVisible();
  expect(await positions()).toEqual(before);
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ ...viewport, width: viewport.width + 40 });
  await expect.poll(() => page.evaluate(() => {
    const gap = Number.parseFloat(document.documentElement.style.getPropertyValue('--document-scrollbar-gap')) || 0;
    return Math.abs(document.body.getBoundingClientRect().width - (window.innerWidth - gap));
  })).toBeLessThan(1);
  await page.setViewportSize(viewport);
  await expect.poll(positions).toEqual(before);
  await page.getByRole('button', { name: 'Close my story', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Close my story', exact: true })).toBeHidden();
  expect(await positions()).toEqual(before);
  await page.goto('/work');
  await expect(label).toHaveText("Book this week");
  expect(await positions()).toEqual(before);
});

test.beforeEach(async ({ page }, info) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
  await page.addInitScript(theme => localStorage.setItem("theme", theme), info.project.name.endsWith("dark") ? "dark" : "light");
});

test("availability recovers from failure and refreshes idle tabs without shifting the pill", async ({ page }) => {
  await page.clock.install();
  let slots = 4;
  let failing = true;
  let requests = 0;
  await page.route("**/api/calendly-availability?*", route => {
    requests++;
    return route.fulfill({ status: failing ? 502 : 200, json: { availableSlots: failing ? null : slots } });
  });
  await page.goto("/");
  const label = page.locator(".availability-label > span");
  await expect(label).toHaveText("View availability");
  const pill = page.locator(".availability-cta");
  const before = await pill.boundingBox();
  failing = false;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(label).toHaveText("4 slots left today");
  slots = 1;
  await page.clock.fastForward(60_000);
  await expect(label).toHaveText("1 slot left today");
  slots = 0;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(label).toHaveText("Book this week");
  expect(await pill.boundingBox()).toEqual(before);
  expect(requests).toBe(4);
});

test("mobile bar hides on scroll, desktop stays visible, and modals preserve both states", async ({ page }) => {
  await page.goto("/");
  const header = page.locator(".site-header");
  const top = await header.boundingBox();
  expect(top?.height).toBe(page.viewportSize()!.width <= 800 ? 56 : 60);
  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(header).toHaveClass(/is-scrolled/);
  const mobile = page.viewportSize()!.width <= 800;
  if (mobile) {
    await expect.poll(() => header.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(-0.999);
  } else {
    await expect.poll(() => header.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(0);
  }
  const reducedTransparency = await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches);
  await expect(header).toHaveCSS("backdrop-filter", "none");
  await expect.poll(() => header.evaluate(el => getComputedStyle(el, "::before").backdropFilter)).toBe(mobile || reducedTransparency ? "none" : "saturate(1.8) blur(20px)");
  const scrolled = await header.boundingBox();
  expect(scrolled?.height).toBe(top?.height);
  await page.getByRole("button", { name: "Connect", exact: true }).last().click();
  await expect(page.getByRole("button", { name: "Close booking calendar", exact: true })).toBeVisible();
  expect(await header.boundingBox()).toEqual(scrolled);
  await page.getByRole("button", { name: "Close booking calendar", exact: true }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
  expect(await header.boundingBox()).toEqual(scrolled);
  await page.getByRole("link", { name: "Return to top", exact: true }).click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
  await expect(header).not.toHaveClass(/is-scrolled/);
  await expect.poll(() => header.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("navigation marks the current page and keeps its mobile menu accessible", async ({ page }) => {
  await page.goto("/work/shorts");
  const menu = page.getByRole("button", { name: "Open navigation", exact: true });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.locator(".mobile-nav").getByRole("link", { name: /Work/ })).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Escape");
    await expect(page.locator(".site-header:not(.menu-present)")).toBeAttached();
    await expect(menu).toBeFocused();
  } else {
    const workLink = page.locator(".nav-desktop").getByRole("link", { name: "Work", exact: true });
    await expect(workLink).toHaveAttribute("aria-current", "page");
    await expect(workLink).toHaveCSS("text-decoration-line", "none");
    expect(await workLink.evaluate(element => getComputedStyle(element, "::after").content)).toBe("none");
    await page.goto("/");
    const aboutLink = page.locator(".nav-desktop").getByRole("link", { name: "About", exact: true });
    await aboutLink.click();
    await expect(aboutLink).toHaveAttribute("aria-current", "location");
  }
});

test("project-page header follows the mobile scroll setting and booking stays stable", async ({ page }) => {
  await page.goto("/work/shorts");
  await page.locator(".case-study-next").scrollIntoViewIfNeeded();
  const header = page.locator(".site-header");
  if (page.viewportSize()!.width <= 800) {
    await expect.poll(() => header.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
    await page.getByRole("link", { name: "Return to top", exact: true }).click();
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
  }
  await expect.poll(() => header.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(0);
  const menu = page.getByRole("button", { name: "Open navigation", exact: true });
  const mobile = await menu.isVisible();
  if (mobile) await menu.click();
  const before = await header.boundingBox();
  await page.getByRole("button", { name: /Book a call with Sarthak/ }).filter({ visible: true }).click();
  await expect(page.getByRole("button", { name: "Close booking calendar", exact: true })).toBeVisible();
  expect(await header.boundingBox()).toEqual(before);
  await page.getByRole("button", { name: "Close booking calendar", exact: true }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
  expect(await header.boundingBox()).toEqual(before);
});

test("glass treatment matches the reference and respects reduced transparency", async ({ page }) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "no-preference" }] });
  await page.goto("/");
  await page.locator("#about").scrollIntoViewIfNeeded();
  const header = page.locator('.site-header');
  await expect(header).toHaveCSS("backdrop-filter", "none");
  const mobile = page.viewportSize()!.width <= 800;
  await expect.poll(() => header.evaluate(el => getComputedStyle(el, "::before").backdropFilter)).toBe(mobile ? "none" : "saturate(1.8) blur(20px)");
  if (mobile) {
    await expect.poll(() => header.evaluate(el => getComputedStyle(el, "::before").backgroundColor)).toBe(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor));
  } else {
    await expect.poll(() => header.evaluate(el => getComputedStyle(el, "::before").backgroundColor)).toBe(test.info().project.name.endsWith("dark") ? "rgba(29, 29, 31, 0.7)" : "rgba(255, 255, 255, 0.7)");
  }
  await session.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
  await expect(page.locator(".site-header")).toHaveCSS("backdrop-filter", "none");
  await expect.poll(() => header.evaluate(el => getComputedStyle(el, "::before").backdropFilter)).toBe("none");
});

test('mobile refresh has no header entrance or leaking glass and keeps clear menu strokes', async ({ page }, info) => {
  test.skip(page.viewportSize()!.width > 800, 'Mobile-only surface and refresh regression.');
  await page.route('https://calendly.com/**', route => route.fulfill({ contentType:'text/html', body:calendarFixture }));
  await page.route('**/api/calendly-availability?*', route => route.fulfill({ json:{availableSlots:3} }));
  await page.addInitScript(theme => {
    localStorage.setItem('theme', theme);
    const runs: string[] = [];
    Object.assign(window, {__headerTransitionRuns:runs});
    document.addEventListener('transitionrun', event => {
      if (event.target instanceof Element && event.target.matches('.site-header')) runs.push(event.propertyName);
    });
  }, info.project.name.endsWith('dark') ? 'dark' : 'light');
  await page.goto('/');
  const header=page.locator('.site-header');
  await expect(page.locator('.availability-label > span')).toHaveText('3 slots left today');
  // Startup/browser restoration may correct the scroll position without a gesture.
  await page.evaluate(()=>window.scrollTo({top:100,behavior:'instant'}));
  await expect(header).toHaveClass(/is-past-timeline/);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await expect(header).not.toHaveClass(/is-past-timeline/);
  await expect(header).toHaveCSS('transition-property','none');
  expect(await page.evaluate(()=>(window as unknown as {__headerTransitionRuns:string[]}).__headerTransitionRuns)).not.toContain('transform');
  await page.evaluate(()=>window.scrollTo({top:400,behavior:'instant'}));
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await expect(header).toHaveCSS('transition-property','none');
  await expect(header).toHaveCSS('box-shadow','none');
  expect(await header.evaluate(el=>getComputedStyle(el,'::before').backdropFilter)).toBe('none');
  await expect(page.locator('.menu svg')).toHaveCSS('width','24px');
  const strokes = page.locator('.menu line');
  await expect(strokes).toHaveCount(2);
  for (const stroke of await strokes.all()) await expect(stroke).toHaveCSS('stroke-width','1px');
  await page.mouse.wheel(0,200);
  await expect(header).toHaveAttribute('data-scroll-interacted','true');
  await expect.poll(()=>header.evaluate(el=>el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
  await page.mouse.wheel(0,-1000);
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  await expect.poll(()=>header.evaluate(el=>Math.round(el.getBoundingClientRect().top))).toBe(0);
  for (let i=0;i<2;i++) {
    await page.getByRole('button',{name:'Open navigation',exact:true}).click();
    await expect(page.locator('.mobile-nav')).toHaveCSS('opacity','1');
    expect((await page.locator('.mobile-nav').boundingBox())!.height).toBeGreaterThanOrEqual(page.viewportSize()!.height);
    await page.getByRole('button',{name:'Close navigation',exact:true}).click();
    await expect(header).not.toHaveClass(/menu-present/);
  }
});

test('mobile menu icon holds its size, opacity and stroke color through a tap', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800, 'Mobile menu icon is visible at 800px and below.');
  await page.goto('/');
  const button = page.locator('.menu');
  const stroke = button.locator('line').first();
  await expect(button).toBeVisible();

  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.menu' });

  // Hold :active independently of the brief activation window of a touch tap.
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    await expect(stroke).toHaveCSS('transition-property', 'transform');
    await expect(stroke).toHaveCSS('transition-duration', reducedMotion === 'reduce' ? '0.08s' : '0.36s');
    const restingBounds = await button.boundingBox();
    const restingColor = await stroke.evaluate(path => getComputedStyle(path).stroke);
    await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] });
    expect(await button.boundingBox()).toEqual(restingBounds);
    await expect(button).toHaveCSS('opacity', '1');
    await expect(stroke).toHaveCSS('stroke', restingColor);
    await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });

    await button.tap();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(stroke).not.toHaveCSS('transform', 'none');
    await expect(stroke).toHaveCSS('stroke', restingColor);
    await expect(stroke).toHaveCSS('stroke-width', '1px');
    await button.tap();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(stroke).toHaveCSS('transform', 'none');
    await expect(stroke).toHaveCSS('stroke', restingColor);
  }
});

test('reload keeps the navbar visible on every startup frame, including delayed fonts', async ({ page }) => {
  await page.addInitScript(() => {
    const frames: { y:number; top:number; past:boolean; glass:string }[] = [];
    Object.assign(window, { __navbarStartupFrames:frames });
    const record = () => {
      const header = document.querySelector('.site-header');
      if (header) frames.push({ y:scrollY, top:header.getBoundingClientRect().top,
        past:header.classList.contains('is-past-timeline'), glass:getComputedStyle(header,'::before').backdropFilter });
      if (performance.now() < 1800) requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
  await page.route('**/fonts/*.woff2', async route => {
    await new Promise(resolve => setTimeout(resolve, 180));
    await route.continue();
  });
  await page.goto('/');
  await page.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
  await expect(page.locator('.site-header')).toHaveClass(/is-scrolled/);
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>performance.now())).toBeGreaterThan(1800);
  const frames=await page.evaluate(()=>(window as unknown as {__navbarStartupFrames:{y:number;top:number;past:boolean;glass:string}[]}).__navbarStartupFrames);
  expect(frames.length).toBeGreaterThan(5);
  expect(frames.filter(frame=>frame.y!==0 || frame.top!==0 || frame.past || frame.glass!=='none')).toEqual([]);
  expect(await page.evaluate(()=>history.scrollRestoration)).toBe('auto');
});

test('glass stays visually stable through idle ticks and a modal-trigger hover', async ({ page }) => {
  test.skip(page.viewportSize()!.width <= 800, 'The mobile header intentionally hides while scrolled.');
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }] });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Read my story', exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const header = page.locator('.site-header');
  await expect.poll(() => header.evaluate(el => getComputedStyle(el, '::before').backgroundColor)).toBe(test.info().project.name.endsWith('dark') ? 'rgba(29, 29, 31, 0.7)' : 'rgba(255, 255, 255, 0.7)');
  await page.mouse.move(0, 200);
  const clip = (await header.boundingBox())!;
  // Mask only the intentionally changing availability pill; the surrounding glass must not flash.
  const mask = [page.locator('.availability-cta')];
  const before = await page.screenshot({ clip, mask });
  await page.waitForTimeout(350);
  const idle = await page.screenshot({ clip, mask });
  expect(idle.equals(before)).toBe(true);
  await trigger.hover();
  const hovered = await page.screenshot({ clip, mask });
  expect(hovered.equals(before)).toBe(true);
});

test('mobile menu covers the viewport and unlocks when crossing the desktop breakpoint', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800, 'Mobile menu breakpoint regression.');
  await page.setViewportSize({width:800,height:932});
  await page.goto('/');
  await page.getByRole('button',{name:'Open navigation',exact:true}).click();
  const header=page.locator('.site-header');
  await expect(header).toHaveClass(/menu-open/);
  const menu=page.locator('.mobile-nav');
  const box=(await menu.boundingBox())!;
  expect(box.y).toBe(0);
  expect(box.height).toBeGreaterThanOrEqual(932);
  await expect.poll(()=>page.evaluate(()=>Boolean(document.elementFromPoint(20,900)?.closest('.mobile-nav')))).toBe(true);
  await page.setViewportSize({width:801,height:932});
  await expect(header).not.toHaveClass(/menu-present/);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.style.overflow)).not.toBe('hidden');
  await expect(page.locator('.nav-desktop').getByRole('link',{name:'Work',exact:true})).toBeVisible();
});
