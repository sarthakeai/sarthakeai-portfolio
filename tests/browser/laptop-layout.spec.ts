import { test, expect, type Locator } from "@playwright/test";
import { calendarFixture } from "./calendly-fixture.mjs";

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.use.viewport?.width !== 1440, "Exercise the laptop layout from the desktop projects.");
  await page.setViewportSize({ width: 1280, height: 620 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(theme => localStorage.setItem("theme", theme), info.project.name.endsWith("dark") ? "dark" : "light");
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
});

test("all five Work cards and the first row of each project fit on a short laptop", async ({ page }) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.goto("/work");
  await page.evaluate(() => document.fonts.ready);

  const cards = page.locator(".work-index-card");
  await expect(cards).toHaveCount(5);
  for (const card of await cards.all()) await expect(card).toBeInViewport({ ratio: 1 });

  const links = await cards.locator(".work-index-media").evaluateAll(elements => elements.map(element => (element as HTMLAnchorElement).href));
  for (const link of links) {
    await page.goto(link);
    await page.evaluate(() => document.fonts.ready);
    const media = page.locator(".case-study-media > figure");
    const firstRow = link.endsWith("/shorts") ? 6 : await media.count();
    for (let index = 0; index < firstRow; index++) await expect(media.nth(index)).toBeInViewport({ ratio: 1 });
  }
});

test("the laptop opening keeps its spacing and lets the logo strip follow the intro", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".timeline-playhead.is-initialized").waitFor({ state: "attached" });
  const opening = () => page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const playhead = box(".timeline-playhead");
    const portrait = box(".hero-portrait");
    const title = box(".hero h1");
    const intro = box(".hero-intro");
    const actions = box(".hero-actions");
    const clients = box(".selected-clients");
    const logos = box(".client-strip");
    return {
      playheadTop: playhead.top,
      gaps: [portrait.top - playhead.bottom, title.top - portrait.bottom, intro.top - title.bottom, actions.top - intro.bottom, clients.top - actions.bottom],
      logosTop: logos.top,
      logosBottom: logos.bottom,
      titleSize: getComputedStyle(document.querySelector(".hero h1")!).fontSize,
    };
  });
  for (const [width, height] of [[1280, 620], [1366, 680], [1512, 704]]) {
    await page.setViewportSize({ width, height });
    const short = await opening();
    expect(short.gaps).toEqual([24, 24, 24, 32, 56]);
    expect(short.logosBottom).toBeGreaterThan(height);
    await page.setViewportSize({ width, height: 900 });
    expect(await opening()).toEqual(short);
  }
});

test("laptop editorial rails and Contact keep their alignment and spacing", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const measureEditorial = () => page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const testimonials = box(".client-testimonials .testimonials-list");
    const workHead = box("#work .section-head");
    const workLeft = box("#work .nonshort-category-motion-brand-animation").left;
    const workRight = box("#work .nonshort-category-podcast-interview").right;
    const aboutPhoto = box(".about-portrait");
    const aboutCopy = box(".about-copy");
    const quotePhoto = box(".testimonial-portrait");
    const call = box("#contact .contact-bottom");
    const email = box("#contact .contact-form-intro");
    const form = box("#contact .contact-form");
    const dividerEdges = ["#about", ".client-testimonials"].flatMap(selector => {
      const section = document.querySelector(selector)!;
      const { left, right } = section.getBoundingClientRect();
      const divider = getComputedStyle(section, "::before");
      return [left + parseFloat(divider.left) - workHead.left, right - parseFloat(divider.right) - workHead.right];
    });
    return {
      outer: innerWidth - aboutCopy.right - aboutPhoto.left,
      edges: [
        aboutPhoto.left - workLeft, aboutCopy.right - workRight,
        testimonials.left - workLeft, testimonials.right - workRight,
        quotePhoto.left - workLeft,
      ],
      pageLeftEdges: [
        box(".hero h1").left, box("#about .kicker").left, box(".testimonials-intro .kicker").left,
        box(".testimonials-intro h2").left, call.left, form.left,
      ].map(left => left - workHead.left),
      dividerEdges,
      portraitWidths: [aboutPhoto.width, quotePhoto.width],
      copyStarts: aboutCopy.left - box(".testimonial-copy").left,
      contactAlignment: [call, email, form].flatMap(row => [row.left - workHead.left, row.right - workHead.right]),
      stackedActions: call.bottom <= email.top + 1 && email.bottom <= form.top + 1,
      footerGap: box(".site-footer").top - box("#contact .contact-form-actions").bottom,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  for (const [width, height] of [[1280, 620], [1366, 768], [1512, 850], [1728, 960]]) {
    await page.setViewportSize({ width, height });
    const layout = await measureEditorial();
    // Browser layout can round the two sides by different fractions of a CSS pixel.
    for (const offset of [layout.outer, ...layout.edges, ...layout.pageLeftEdges, ...layout.dividerEdges, ...layout.contactAlignment, layout.copyStarts]) {
      expect(Math.abs(offset)).toBeLessThanOrEqual(1);
    }
    expect(layout.portraitWidths).toEqual([336, 336]);
    expect(layout.stackedActions).toBe(true);
    expect(layout.footerGap).toBeGreaterThanOrEqual(48);
    expect(layout.footerGap).toBeLessThanOrEqual(88);
    expect(layout.overflow).toBeLessThanOrEqual(1);
  }
});

test("laptop YouTube has balanced spacing around the video divider", async ({ page }) => {
  await page.goto("/#youtube");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[1100, 650], [1366, 768], [1512, 850]]) {
    await page.setViewportSize({ width, height });
    const spacing = await page.evaluate(() => {
      const stage = document.querySelector(".youtube-video-stage")!;
      const dividerTop = stage.getBoundingClientRect().top;
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      return {
        before: dividerTop - box(".youtube-copy > p:last-child").bottom,
        after: box(".youtube-video-row").top - dividerTop - parseFloat(getComputedStyle(stage).borderTopWidth),
        channelAboveDivider: box(".youtube-cta").bottom < dividerTop,
      };
    });
    expect(spacing.before).toBeGreaterThanOrEqual(24);
    expect(spacing.before).toBeLessThanOrEqual(32);
    expect(spacing.before).toBeCloseTo(spacing.after, 1);
    expect(spacing.channelAboveDivider).toBe(true);
  }
});

test("homepage rails and opening height stay continuous past 1920px", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 704 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const measure = () => page.evaluate(async () => {
    const timeline = document.querySelector(".hero-timeline")!;
    await Promise.allSettled(timeline.getAnimations().map(animation => animation.finished));
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return {
      left: [".brand", ".hero-timeline", ".hero h1", ".client-strip", "#work .section-head"].map(selector => box(selector).left),
      vertical: [box(".hero").bottom, box(".client-strip").bottom, box("#work .section-head").top],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  for (const height of [704, 960]) {
    await page.setViewportSize({ width: 1920, height });
    const before = await measure();
    await page.setViewportSize({ width: 1921, height });
    const after = await measure();
    for (const layout of [before, after]) {
      expect(Math.max(...layout.left) - Math.min(...layout.left)).toBeLessThanOrEqual(1);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }
    for (const [index, y] of before.vertical.entries()) {
      expect(Math.abs(after.vertical[index] - y)).toBeLessThan(2);
    }
    expect(Math.abs(after.left[0] - before.left[0])).toBeLessThan(2);
  }
});

test("Work and single-video pages keep their layout across the laptop height breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto("/work");
  await page.evaluate(() => document.fonts.ready);
  const lastCard = page.locator(".work-index-card").last();
  const before = (await lastCard.boundingBox())!;
  await page.setViewportSize({ width: 1366, height: 801 });
  const after = (await lastCard.boundingBox())!;
  expect(Math.abs(after.y + after.height - before.y - before.height)).toBeLessThan(12);

  await page.setViewportSize({ width: 1512, height: 860 });
  await page.goto("/work/21st-capital-introduction");
  await page.evaluate(() => document.fonts.ready);
  const media = (await page.locator(".case-study-page > .case-study-media").boundingBox())!;
  const details = (await page.locator(".case-study-page > .case-study-meta").boundingBox())!;
  expect(media.y).toBeCloseTo(details.y);
  expect(media.x + media.width).toBeLessThan(details.x);
});

async function expectPanelToFit(panel: Locator) {
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect.poll(() => panel.evaluate(element => Math.max(
    element.scrollHeight - element.clientHeight,
    element.scrollWidth - element.clientWidth,
  ))).toBeLessThanOrEqual(1);
}

test("laptop overlays fit the screen and the shorts gallery has room to scroll", async ({ page }) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.goto("/");
  await page.locator(".about-story-overlay").waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  const story = page.getByRole("button", { name: "Read my story", exact: true });
  await story.click();
  const storyPanel = page.getByRole("dialog", { name: "My story", exact: true });
  await expect(storyPanel).toBeInViewport({ ratio: 1 });
  const storyClose = storyPanel.getByRole("button", { name: "Close my story", exact: true });
  const readingLayout = await storyPanel.evaluate(async panel => {
    const image = panel.querySelector<HTMLImageElement>(".about-story-portrait img")!;
    await image.decode();
    const portrait = image.getBoundingClientRect();
    const body = panel.querySelector<HTMLElement>(".about-story-body")!;
    const intro = panel.querySelector(".about-story-intro")!;
    const introBox = intro.getBoundingClientRect();
    const nodes = panel.querySelectorAll(".about-story-node").length;
    return {
      font: getComputedStyle(intro).fontSize,
      style: getComputedStyle(intro).fontStyle,
      beside: introBox.left > portrait.right && portrait.height >= panel.getBoundingClientRect().height - 4,
      nodes,
      verticalOverflow: body.scrollHeight - body.clientHeight,
      horizontalOverflow: panel.scrollWidth - panel.clientWidth,
    };
  });
  expect(readingLayout.font).toBe("16px");
  expect(readingLayout.style).toBe("italic");
  expect(readingLayout.beside).toBe(true);
  expect(readingLayout.nodes).toBe(5);
  expect(readingLayout.verticalOverflow).toBeGreaterThan(0);
  expect(readingLayout.horizontalOverflow).toBeLessThanOrEqual(1);
  await storyPanel.locator(".about-story-body").evaluate(el => el.scrollTo({ top: 320, behavior: "instant" }));
  await expect(storyClose).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(story).toBeFocused();

  const projects = page.getByRole("button", { name: /^View details for / });
  await expect(projects).toHaveCount(4);
  for (const trigger of await projects.all()) {
    await trigger.click();
    const panel = page.locator(".video-modal-inner");
    await expectPanelToFit(panel);
    const media = (await panel.locator(".video-modal-media").boundingBox())!;
    const role = (await panel.locator(".video-modal-role").boundingBox())!;
    expect(role.y).toBeGreaterThanOrEqual(media.y + media.height);
    expect(role.x).toBeCloseTo(media.x);
    const externalLink = panel.locator(":scope > .text-link");
    if (await externalLink.count()) {
      expect((await externalLink.boundingBox())!.y).toBeGreaterThanOrEqual(media.y + media.height);
    }
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }

  const seeMore = page.getByRole("button", { name: "See more", exact: true });
  await seeMore.click();
  const shorts = page.locator(".short-form-project-viewer .video-modal-inner");
  const shortsClose = shorts.getByRole("button", { name: "Close Short-form project", exact: true });
  const cards = shorts.locator("figure");
  await expect(cards).toHaveCount(16);
  await expect(shorts).toBeInViewport({ ratio: 1 });
  const firstRow = await cards.evaluateAll(figures => {
    const [first, second, , fourth, fifth] = figures.map(figure => figure.getBoundingClientRect());
    return { width: first.width, gap: second.left - first.right, firstY: first.y, fourthY: fourth.y, fifthY: fifth.y };
  });
  expect(firstRow.width).toBeGreaterThan(200);
  expect(firstRow.gap).toBe(18);
  expect(firstRow.fourthY).toBe(firstRow.firstY);
  expect(firstRow.fifthY).toBeGreaterThan(firstRow.firstY);
  expect(await shorts.evaluate(panel => panel.scrollWidth - panel.clientWidth)).toBeLessThanOrEqual(1);
  const closeAtOpen = (await shortsClose.boundingBox())!;
  const travel = await shorts.evaluate(panel => {
    const heading = panel.querySelector("h2")!;
    const description = panel.querySelector(".short-form-viewer-description")!;
    const card = panel.querySelector("figure")!;
    const positions = () => [heading, description, card].map(element => element.getBoundingClientRect().top);
    const before = positions();
    panel.scrollTo({ top: 240, behavior: "instant" });
    const after = positions();
    return { scrollTop: panel.scrollTop, distances: before.map((top, index) => top - after[index]) };
  });
  expect(travel.scrollTop).toBe(240);
  for (const distance of travel.distances) expect(distance).toBeCloseTo(travel.scrollTop);
  expect((await shortsClose.boundingBox())!.y).toBeCloseTo(closeAtOpen.y);
  const nextProject = shorts.getByRole("link", { name: /Next project/ });
  await nextProject.scrollIntoViewIfNeeded();
  await expect(nextProject).toBeInViewport({ ratio: 1 });
  await expect(shortsClose).toBeInViewport({ ratio: 1 });
  expect((await shortsClose.boundingBox())!.y).toBeCloseTo(closeAtOpen.y);
  await shortsClose.click();
  await expect(seeMore).toBeFocused();
});

test("the compact booking frame exposes the calendar time-zone control on open", async ({ page }) => {
  // A six-row month places the time-zone selector at this offset in the desktop embed.
  const tallCalendar = `<!doctype html><html><body style="height:698px;margin:0">
    <button style="position:absolute;top:575px;height:21px;left:30%">Time zone</button>
    <script>parent.postMessage({event:"calendly.event_type_viewed"},"*")</script>
    </body></html>`;
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: tallCalendar }));
  await page.goto("/");
  await page.getByRole("button", { name: "Connect", exact: true }).first().click();
  const calendar = page.locator('.booking-calendar[data-ready="true"]');
  const zone = calendar.frameLocator("iframe").getByRole("button", { name: "Time zone", exact: true });
  await expect(zone).toBeVisible();
  const stage = (await calendar.boundingBox())!;
  const control = (await zone.boundingBox())!;
  expect(control.y).toBeGreaterThanOrEqual(stage.y);
  expect(control.y + control.height).toBeLessThanOrEqual(stage.y + stage.height);
  const edges = await page.locator(".booking-dialog").evaluate(dialog => {
    const style = getComputedStyle(dialog);
    return { top: style.borderTopWidth, bottom: style.borderBottomWidth, sameColor: style.borderTopColor === style.borderBottomColor };
  });
  expect(edges).toEqual({ top: "1px", bottom: "1px", sameColor: true });
  await page.setViewportSize({ width: 1512, height: 860 });
  await expect.poll(async () => (await calendar.boundingBox())!.height).toBeLessThan(660);
  await page.getByRole("button", { name: "Close booking calendar", exact: true }).click();
  await expect(page.locator('.booking-overlay[data-state="closed"]')).toBeAttached();
});

