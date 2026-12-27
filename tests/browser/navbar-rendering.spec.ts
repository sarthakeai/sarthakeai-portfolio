import { test, expect } from '@playwright/test';
import { changedNavbarPixels } from './navbar-frame-diff.mjs';

test('hero button hover cannot flash the navbar in a compositor recording', async ({ page }, info) => {
  test.skip(page.viewportSize()!.width <= 800, 'Desktop hover rendering.');
  await page.route('https://calendly.com/**', route => route.fulfill({body:'<html></html>',contentType:'text/html'}));
  await page.route('**/api/calendly-availability?*', route => route.fulfill({json:{availableSlots:3}}));
  await page.addInitScript(theme => localStorage.setItem('theme', theme), info.project.name.endsWith('dark') ? 'dark' : 'light');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-transparency',value:'no-preference'}] });
  await page.goto('/');
  await page.locator('.availability-label > span').getByText('3 slots left today').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.locator('.hero-copy').evaluate(el => el.getAnimations({subtree:true}).filter(a => a.playState==='running').length)).toBe(0);
  const header = page.locator('.site-header');
  await expect(header).not.toHaveClass(/is-scrolled/);
  await expect.poll(() => header.evaluate(el => getComputedStyle(el,'::before').backdropFilter)).toBe('none');
  await expect(header).toHaveCSS('transform','none');
  await expect(page.locator('.site-header-inner')).not.toHaveCSS('transform','none');
  const clip = (await header.boundingBox())!;
  const changing = await header.evaluate(el => Array.from(el.querySelectorAll('.header-location time, .availability-dot')).map(node => {
    const r = node.getBoundingClientRect();
    // Pulse extends beyond its dot. Leave all label, border, and surrounding glass pixels tested.
    const pad = node.classList.contains('availability-dot') ? 8 : 1;
    return {x:r.x-pad,y:r.y-pad,width:r.width+2*pad,height:r.height+2*pad};
  }));
  const buttons = await Promise.all(['.hero-actions .button-secondary','.hero-connect'].map(s => page.locator(s).boundingBox()));
  expect(buttons.every(r => r && r.y + r.height < page.viewportSize()!.height)).toBe(true);
  await page.mouse.move(5, 400);
  const frames: Buffer[] = [];
  cdp.on('Page.screencastFrame', event => {
    frames.push(Buffer.from(event.data,'base64'));
    void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
  await expect.poll(() => frames.length).toBeGreaterThan(0);
  for (let cycle = 0; cycle < 8; cycle++) {
    const button = buttons[cycle%buttons.length]!;
    await page.mouse.move(button.x+button.width*.2,button.y+button.height/2);
    const target = page.locator(cycle%2===0 ? '.hero-actions .button-secondary' : '.hero-connect');
    await expect.poll(() => target.evaluate(el => el.matches(':hover'))).toBe(true);
    await page.mouse.move(button.x+button.width*.8,button.y+button.height/2,{steps:8});
    await page.waitForTimeout(100);
    await page.mouse.move(5,400);
    await page.waitForTimeout(100);
  }
  await cdp.send('Page.stopScreencast');
  expect(frames.length).toBeGreaterThan(10);
  const diffs: number[] = [];
  for (let i=1;i<frames.length;i++) {
    const changed=changedNavbarPixels(frames[0],frames[i],page.viewportSize()!.width,changing,clip.height);
    diffs.push(changed);
    if(changed) await info.attach(`changed-frame-${i}`,{body:frames[i],contentType:'image/png'});
  }
  await info.attach('unmasked-baseline',{body:frames[0],contentType:'image/png'});
  await info.attach('unmasked-last-frame',{body:frames[frames.length-1],contentType:'image/png'});
  await info.attach('frame-differences',{body:JSON.stringify(diffs),contentType:'application/json'});
  await info.attach('capture-metrics',{body:JSON.stringify({frames:frames.length,viewport:page.viewportSize(),header:clip,expectedLiveRegions:changing}),contentType:'application/json'});
  expect(diffs.every(n => n===0), `Unexpected changed navbar pixels: ${diffs}`).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test.describe('navbar over moving logos', () => {
  // At fractional display scaling, even the last physical pixel of the border can flicker.
  test.use({ deviceScaleFactor: 1.25 });

  test('the marquee stays animated without changing pixels in the navbar', async ({ page }, info) => {
    test.skip(info.project.use.viewport?.width !== 1440, 'Exercise the desktop navbar in both themes.');
    const width = 1366;
    await page.setViewportSize({ width, height: 768 });
    await page.addInitScript(theme => localStorage.setItem('theme', theme), info.project.name.endsWith('dark') ? 'dark' : 'light');
    await page.clock.setFixedTime(new Date('2026-12-01T10:00:00Z'));
    await page.route('**/api/calendly-availability?*', route => route.fulfill({ json: { availableSlots: 3 } }));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }] });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const header = page.locator('.site-header');
    const strip = page.locator('.client-strip');
    const track = strip.locator('.client-marquee-track');
    const top = await strip.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
    const barHeight = (await header.boundingBox())!.height;
    const scrollTo = (y: number) => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
    const glass = () => header.evaluate(el => getComputedStyle(el, '::before').backdropFilter);

    await scrollTo(top - barHeight - 100);
    await expect.poll(glass).toContain('blur(20px)');
    await scrollTo(top - 10);
    await expect(header).toHaveAttribute('data-over-client-logos', '');
    await expect.poll(glass).toBe('none');
    const background = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
    await expect(header).toHaveCSS('background-color', background);
    await expect.poll(() => header.evaluate(el => el.getAnimations({ subtree: true }).some(a => a instanceof CSSTransition && a.playState === 'running'))).toBe(false);
    const position = () => track.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41);
    const pulse = await header.locator('.nav-desktop .availability-dot').boundingBox();
    const changing = pulse ? [{ x: pulse.x - 10, y: pulse.y - 10, width: pulse.width + 20, height: pulse.height + 20 }] : [];
    const clip = { x: 0, y: 0, width, height: barHeight };
    const before = await page.screenshot({ clip });
    const beforePosition = await position();
    await expect.poll(async () => Math.abs(await position() - beforePosition)).toBeGreaterThan(15);
    const after = await page.screenshot({ clip });
    expect(changedNavbarPixels(before, after, width, changing)).toBe(0);

    await scrollTo(top + 240);
    await expect(header).not.toHaveAttribute('data-over-client-logos');
    await expect.poll(glass).toContain('blur(20px)');
  });
});
