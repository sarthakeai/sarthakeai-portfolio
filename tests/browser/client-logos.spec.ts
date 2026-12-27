import { expect, test } from "@playwright/test";

const palettes = {
  "Swan Bitcoin": { light: [0x00305e], dark: [0xfbfbfb] },
  "21st Capital": { light: [0x01120f, 0xf2a900], dark: [0xf2a900, 0xffffff] },
  "Zimo Media": { light: [0x000000], dark: [0xffffff] },
} as const;

test("client logos stay transparent when the site switches themes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  const logos = page.locator(".client-logo-set img:visible");
  await expect(logos).toHaveCount(14);
  await page.locator(".client-logo-set img").evaluateAll(images => Promise.all(images.map(img => (img as HTMLImageElement).decode())));
  const firstSet = page.locator(".client-logo-set").first();
  const order = await firstSet.locator("img:visible").evaluateAll(images => images.map(img => (img as HTMLImageElement).alt));
  const swan = order.indexOf("Swan Bitcoin");
  expect(order.slice(swan - 1, swan + 2)).toEqual(["Bitcoin Treasuries", "Swan Bitcoin", "Simply Bitcoin"]);
  const lightSetWidth = await firstSet.evaluate(set => set.getBoundingClientRect().width);
  const readArtwork = () => firstSet.locator("img:visible").evaluateAll((images, names) =>
    images.flatMap(element => {
      const img = element as HTMLImageElement;
      if (!names.includes(img.alt)) return [];
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = Math.round(canvas.width * img.naturalHeight / img.naturalWidth);
      const context = canvas.getContext("2d")!;
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const colors = new Set<number>();
      let transparent = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] === 0) transparent++;
        if (pixels[i + 3] === 255) colors.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
      }
      return [{ name: img.alt as keyof typeof palettes, transparent, colors: [...colors].sort((a, b) => a - b) }];
    }), Object.keys(palettes));
  const readStyles = () => logos.evaluateAll(images => images.map(image => {
    const style = getComputedStyle(image);
    return {
      src: image.getAttribute("src")!,
      filter: style.filter,
      opacity: style.opacity,
      background: style.backgroundColor,
      shadow: style.boxShadow,
      width: style.width,
      height: style.height,
    };
  }));

  const light = await readStyles();
  const lightArtwork = await readArtwork();
  expect(lightArtwork).toHaveLength(3);
  for (const { name, colors, transparent } of lightArtwork) {
    expect(colors, name).toEqual(palettes[name].light);
    expect(transparent, name).toBeGreaterThan(0);
  }
  for (const logo of light) {
    expect(logo.filter, logo.src).toBe("none");
    expect(logo.background, logo.src).toBe("rgba(0, 0, 0, 0)");
    expect(logo.shadow, logo.src).toBe("none");
  }

  await page.getByRole("switch", { name: "Switch to dark mode", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(readStyles).toEqual(light.map(logo => ({
    ...logo,
    opacity: "1",
    src: logo.src.replace(/\/(swan-bitcoin|21st-capital|zimo-media|bitcoin-treasuries)\.svg$/, "/$1-dark.svg"),
  })));
  await expect.poll(readArtwork).toEqual(lightArtwork.map(logo => ({
    ...logo,
    colors: palettes[logo.name].dark,
  })));
  expect(await firstSet.evaluate(set => set.getBoundingClientRect().width)).toBeCloseTo(lightSetWidth);

  if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
    const swanLogo = page.getByRole("img", { name: "Swan Bitcoin", exact: true });
    await swanLogo.hover();
    await expect(swanLogo).toHaveCSS("filter", "none");
    await expect(swanLogo).toHaveCSS("opacity", "1");
    await expect(swanLogo).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  }

  await page.getByRole("switch", { name: "Switch to light mode", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(readStyles).toEqual(light);
  await expect.poll(readArtwork).toEqual(lightArtwork);
});
