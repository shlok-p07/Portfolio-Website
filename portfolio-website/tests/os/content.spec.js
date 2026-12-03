// ShlokOS and the simple site: repositories, live demos, real app icons. Run with: npx playwright test
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });
const win = (page, title) => page.locator(`.win[aria-label="${title}"]`);
const boot = async (page) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
  await expect(win(page, "About Shlok")).toBeVisible();
};

test("every repository is in Files > Code, and private ones are on request", async ({ page }) => {
  await boot(page);
  await page.locator(".dock [aria-label^=Files]").click();
  await win(page, "Files").getByRole("button", { name: "Code" }).click();
  const rows = win(page, "Files").locator(".list a");
  for (const repo of ["shlok-p07/Phish-Aware", "krish1patel/LevelEdge", "shlok-p07/Reinforcement-Learning---Derivative-Hedging", "Oasis-NEU/NuRateOn", "Oasis-NEU/NUHire", "SGAOperations/website-development"]) {
    const row = rows.filter({ hasText: repo });
    await expect(row, repo).toHaveCount(1);
    await expect(row).toHaveAttribute("href", `https://github.com/${repo}`);
    await expect(row).toHaveAttribute("target", "_blank");
  }
  await expect(rows.filter({ hasText: "f26-group-8" }), "the Oasis mentoring repo is not listed").toHaveCount(0);
  const rainfall = rows.filter({ hasText: "Rainfall Learning" });
  await expect(rainfall).toContainText("code on request");
  await expect(rainfall).toHaveAttribute("href", /^mailto:.*subject=Rainfall%20Learning%20code$/);
});

test("the terminal lists the repositories", async ({ page }) => {
  await boot(page);
  await page.locator(".dock [aria-label^=Terminal]").click();
  await page.locator("#term-in").fill("repos");
  await page.locator("#term-in").press("Enter");
  const out = page.locator(".term");
  await expect(out).toContainText("https://github.com/Oasis-NEU/NUHire");
  await expect(out).toContainText("https://github.com/SGAOperations/website-development");
  await expect(out).toContainText("Rainfall Learning");
  await expect(out).toContainText("on request:");
});

test("RL hedging links its public Streamlit dashboard; Rainfall offers its code on request", async ({ page }) => {
  await boot(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page.locator(".spot input").fill("hedging");
  await page.locator(".spot li", { hasText: "RL option hedging" }).first().click();
  await expect(win(page, "Files").locator(".detail a", { hasText: "Live site" })).toHaveAttribute("href", "https://reinforcementlearning-terminal.streamlit.app/");
  await page.keyboard.press("ControlOrMeta+k");
  await page.locator(".spot input").fill("rainfall");
  await page.locator(".spot li", { hasText: "Lead Software Engineer" }).first().click();
  await expect(win(page, "Files").locator(".detail a", { hasText: "Code on request" })).toHaveAttribute("href", /subject=Rainfall%20Learning%20code/);
});

test("About's Built row opens the live apps", async ({ page }) => {
  await boot(page);
  await win(page, "About Shlok").getByRole("button", { name: "PhishAware" }).click();
  await expect(page.locator(".active-app")).toHaveText("PhishAware");
});

test("apps wear real icons, and Photos shows the current wallpaper", async ({ page }) => {
  await boot(page);
  for (const id of ["About", "LevelEdge", "PhishAware", "NURateOn", "Photos"]) {
    await expect(page.locator(`.dock [aria-label^="${id}"] .app-img img`), id).toHaveCount(1);
  }
  await expect(page.locator(".dock [aria-label^=Photos] img")).toHaveAttribute("src", "/life/forest.webp");
  await page.mouse.click(300, 820, { button: "right" });
  await page.locator(".ctx-walls [title=Sunrise]").click();
  await expect(page.locator(".dock [aria-label^=Photos] img")).toHaveAttribute("src", "/life/wing.webp");
});

test("the simple site links the same work", async ({ page }) => {
  await page.goto("/simple/");
  await page.getByRole("tab", { name: /Derivative Hedging/ }).click();
  await expect(page.locator('a[href="https://reinforcementlearning-terminal.streamlit.app/"]')).toBeVisible();
  await page.getByRole("tab", { name: /NU Hire/ }).click();
  await expect(page.locator('a[href="https://github.com/Oasis-NEU/NUHire"]')).toBeVisible();
  await page.getByRole("tab", { name: /^Student/ }).click();
  await page.getByRole("tab", { name: /Student Government/ }).click();
  await expect(page.locator('a[href="https://github.com/SGAOperations/website-development"]')).toBeVisible();
  await page.getByRole("tab", { name: /Rainfall Learning/ }).click();
  await expect(page.locator('a[href*="subject=Rainfall%20Learning%20code"]', { hasText: "Code on request" })).toBeVisible();
});
