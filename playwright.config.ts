import { defineConfig, devices } from "@playwright/test";
import { TEST_DATABASE_URL } from "./tests/e2e/support/database";

// Port, folder build, dan database-nya terpisah, jadi aman dijalankan selagi `pnpm dev` atau `pnpm hp` menyala.
const PORT = 5199;

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/support/global-setup.ts",
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ...(process.env.SCENARIO_DOCS ? [["./tests/e2e/support/scenario-reporter.ts"] as const] : []),
  ],
  use: {
    ...devices["Pixel 7"],
    baseURL: `http://localhost:${PORT}`,
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm build && pnpm exec react-router-serve build-e2e/server/index.js",
    env: { BUILD_DIR: "build-e2e", PORT: String(PORT), DATABASE_URL: TEST_DATABASE_URL },
    port: PORT,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
