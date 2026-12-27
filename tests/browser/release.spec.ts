import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { checkShell, checkProjectLoop } from "./journeys.mjs";
import { calendarFixture } from "./calendly-fixture.mjs";

test("responsive shell, menus, modals, keyboard focus and accessibility", async ({ page, baseURL }, info) => {
  await page.route("https://calendly.com/**", route => route.fulfill({ contentType: "text/html", body: calendarFixture }));
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
  const issues: string[] = [];
  page.on("pageerror", error => issues.push(error.message));
  page.on("console", message => { if (message.type() === "error" && /Content Security Policy|Hydration|hydration/.test(message.text())) issues.push(message.text()); });
  const width = info.project.use.viewport!.width;
  const theme = info.project.name.endsWith("dark") ? "dark" : "light";
  const tab = { playwright: Object.assign(page, { domSnapshot: () => page.locator("body").innerText() }),
    goto: (url: string) => page.goto(url), url: () => Promise.resolve(page.url()), back: () => page.goBack(), forward: () => page.goForward() };
  await checkShell(tab, `${baseURL}/`, width, theme);
  await page.getByRole("button", { name: "Read my story", exact: true }).click();
  await expect(page.getByRole("button", { name: "Close my story", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Read my story", exact: true })).toBeFocused();
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations.filter(v => v.impact === "critical" || v.impact === "serious")).toEqual([]);
  expect(issues).toEqual([]);
});

test("back-to-top does not add a hash or a phantom history entry", async ({ page, baseURL }) => {
  await page.goto("/work/21st-capital-interview");
  await page.goto("/");
  await page.getByRole("link", { name: "Return to top", exact: true }).click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
  expect(page.url()).toBe(`${baseURL}/`);
  await page.goBack();
  await expect(page).toHaveURL(/\/work\/21st-capital-interview$/);
});

test("project routes form one loop and Back/Forward works", async ({ page, baseURL }) => {
  const tab = { playwright: Object.assign(page, { domSnapshot: () => page.locator("body").innerText() }),
    goto: (url: string) => page.goto(url), url: () => Promise.resolve(page.url()), back: () => page.goBack(), forward: () => page.goForward() };
  await checkProjectLoop(tab, `${baseURL}/`);
});
