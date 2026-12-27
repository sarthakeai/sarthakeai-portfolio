import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/browser",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 2,
  timeout: 90_000,
  use: { baseURL: "http://127.0.0.1:3048", actionTimeout: 10_000, navigationTimeout: 20_000,
    trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: {
    command: "npx wrangler dev --local --config dist/server/wrangler.json --ip 127.0.0.1 --port 3048 --var SECURITY_CSP_PREVIEW:1",
    url: "http://127.0.0.1:3048", reuseExistingServer: !process.env.CI, timeout: 60_000,
  },
  projects: [390, 430, 690, 820, 1024, 1440].flatMap(width => ["light", "dark"].map(colorScheme => ({
    name: `${width}-${colorScheme}`, use: { viewport: { width, height: width < 700 ? 932 : 1180 },
      isMobile: width < 700, hasTouch: width <= 1024, colorScheme: colorScheme as "light" | "dark" },
  }))),
});
