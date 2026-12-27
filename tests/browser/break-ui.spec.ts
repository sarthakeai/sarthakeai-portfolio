import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, info) => {
  const width = info.project.use.viewport?.width;
  test.skip(width !== 390 && width !== 1440, "Run the data regressions on the phone and laptop baselines.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/calendly-availability?*", route => route.fulfill({ json: { availableSlots: 3 } }));
});

test("failed logo and thumbnail assets leave usable placeholders", async ({ page }) => {
  await page.route("**/collaborators/swan-bitcoin*.svg", route => route.fulfill({ status: 404 }));
  await page.route("https://i.ytimg.com/**", route => route.fulfill({ status: 404 }));
  await page.goto("/");

  const logos = page.locator(".client-logo-set").first();
  await expect(logos.locator(".client-logo-name:visible")).toHaveText("Swan Bitcoin");
  await expect(logos.locator('img[alt="Swan Bitcoin"]:visible')).toHaveCount(0);
  const firstVideo = page.locator(".youtube-video-card").first();
  await expect(firstVideo.locator(".youtube-thumbnail-fallback")).toHaveText("Preview unavailable");
  await expect(firstVideo.getByRole("button", { name: /^Play / })).toBeEnabled();
});

test("contact rejects spaces and only sends the corrected values to the mock", async ({ page }) => {
  const contactPosts: Record<string, FormDataEntryValue>[] = [];
  await page.route("https://formspree.io/**", async route => {
    const request = route.request();
    if (request.method() === "POST") {
      const data = await new Request(request.url(), {
        method: "POST",
        headers: { "content-type": request.headers()["content-type"] },
        body: request.postData(),
      }).formData();
      contactPosts.push(Object.fromEntries(data));
    }
    await route.fulfill({ headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS" }, json: { ok: true } });
  });
  await page.goto("/#contact");

  const form = page.locator(".contact-form");
  const name = form.getByRole("textbox", { name: "Name" });
  const message = form.getByRole("textbox", { name: "Project details" });
  const submit = form.getByRole("button", { name: "Send message", exact: true });
  await name.fill("   ");
  await form.getByRole("textbox", { name: "Email" }).fill("a@b.test");
  await message.fill("   ");
  await submit.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await name.fill("  J  ");
  await submit.click();
  await expect(message).toBeFocused();
  await expect(message).toHaveAttribute("aria-invalid", "true");
  expect(contactPosts).toHaveLength(0);

  await message.fill("  Could we discuss this edit?  ");
  await submit.click();
  await expect(form.locator(".is-success")).toContainText("Thanks, I got your message.");
  await expect(form.locator(".is-success")).toContainText("a@b.test");
  await expect(form.locator(".is-success")).toContainText("Within 6 hours");
  expect(contactPosts).toEqual([{ name: "J", email: "a@b.test", message: "Could we discuss this edit?", _gotcha: "" }]);
  await form.getByRole("button", { name: "Send another message", exact: true }).click();
  await expect(form.getByRole("button", { name: "Send message", exact: true })).toBeVisible();
});
