import { test, expect } from "@playwright/test";

for (const [route, entry] of [
  ["/", "/src/main.tsx"],
  ["/src/overlay/index.html", "/src/overlay/main.tsx"],
]) {
  test(`${route} loads its own WebView entry point`, async ({ page }) => {
    const module = page.waitForResponse((response) => {
      return new URL(response.url()).pathname === entry;
    });
    await page.goto(route);
    expect((await module).ok()).toBe(true);
    await expect(page.locator("#root")).toHaveCount(1);
  });
}
