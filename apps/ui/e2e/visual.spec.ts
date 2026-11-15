import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const demos = readdirSync("demos").map((f) => f.replace(/\.tsx$/, ""));

for (const scheme of ["light", "dark"] as const) {
  for (const name of demos) {
    test(`${name} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(`/docs/components/${name}`);
      const preview = page.locator("[data-preview]");
      await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
      await expect(preview).toHaveScreenshot(`${name}-${scheme}.png`);
    });
  }
}
