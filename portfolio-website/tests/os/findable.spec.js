// Finding the work without knowing that "Files" holds it: the desktop and the phone's home screen name every
// folder, search finds a folder by its name, and the first Tab stop offers the one-page site.
import { test, expect } from "@playwright/test";

const FOLDERS = ["Projects", "Experience", "Research", "Code"];
const boot = async (page) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
};

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("each desktop folder opens Files at that folder", async ({ page }) => {
    await boot(page);
    for (const f of FOLDERS) {
      await page.getByRole("button", { name: `${f} folder` }).click();
      await expect(page.locator(".win[aria-label=Files] .side [aria-current=true]")).toHaveText(f);
    }
    await expect(page.locator(".win[aria-label=Files]")).toHaveCount(1);
  });

  test("Projects lists everything built, including work done inside a role, and each opens its entry", async ({ page }) => {
    await boot(page);
    await page.getByRole("button", { name: "Projects folder" }).click();
    const files = page.locator(".win[aria-label=Files]");
    const names = await files.locator(".list li b").allTextContents();
    for (const n of ["LevelEdge", "PhishAware", "NURateOn", "RL option hedging", "NUHire", "SGA Website", "Rainfall collaborative IDE", "Bruins prospect placement", "Lab check-in"]) expect(names, n).toContain(n);
    await files.locator(".list button", { hasText: "SGA Website" }).click();
    await expect(files.locator(".detail h2")).toHaveText("Lead Software Engineer, Student Government Association");
    // search lists such work once, under Experience, and finds it by the project's name
    await page.locator(".bar-search").click();
    await page.keyboard.type("nuhire");
    await expect(page.locator(".spot li", { hasText: "Experience" })).toHaveCount(1);
  });

  test("search finds a folder by its name, and lists what is in it", async ({ page }) => {
    await boot(page);
    await page.locator(".bar-search").click();
    await page.keyboard.type("experience");
    const first = page.locator(".spot li").first();
    await expect(first).toContainText("Experience");
    await expect(first).toContainText("Folder in Files");
    await expect(page.locator(".spot li", { hasText: "Travelers" })).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page.locator(".win[aria-label=Files] .side [aria-current=true]")).toHaveText("Experience");
  });

  test("the first Tab stop is a skip link to the one-page site, visible only when focused", async ({ page, browserName }) => {
    await boot(page);
    await expect(page.locator(".win[aria-label='About Shlok']")).toBeVisible();
    const skip = page.getByRole("link", { name: "Skip to the one-page version" });
    expect(await skip.evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
    // Safari's Tab skips links unless "Press Tab to highlight each item" is on; Option+Tab reaches them
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(skip).toBeFocused();
    expect(await skip.evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
    await expect(skip).toHaveAttribute("href", "/simple/");
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the home screen leads with every folder, and each opens Files there", async ({ page }) => {
    await boot(page);
    await expect(page.locator(".grid li").first()).toHaveText("Projects");
    for (const f of FOLDERS) {
      await page.getByRole("button", { name: `${f} folder` }).click();
      await expect(page.locator(".sheet .side [aria-current=true]")).toHaveText(f);
      await page.locator(".sheet .back").click();
    }
    await expect(page.locator(".grid button", { hasText: /^Files$/ })).toHaveCount(0);
  });
});
