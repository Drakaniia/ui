import { defineConfig } from "@playwright/test";

// Baselines are per-OS (Playwright suffixes them with the platform); CI runs on windows-latest
// to match the committed win32 baselines. Run `bun run build` first.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: "http://localhost:3001" },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" } },
  webServer: { command: "bun run start", url: "http://localhost:3001", reuseExistingServer: !process.env.CI },
});
