// Automated accessibility audit (axe-core) of both front ends, in the states a visitor actually sees.
// Fails on any WCAG 2.2 A or AA violation. Embedded sites are out of scope: they are other projects' pages.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// fade-ins pass through low contrast on the way in; audit what a reader sees once they settle
// (time-based ones only: the scroll progress bar follows scrolling and never finishes)
const settle = (page) => page.evaluate(() => Promise.race([
  Promise.all(document.getAnimations()
    .filter((a) => a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity)
    .map((a) => a.finished.catch(() => {}))),
  new Promise((r) => setTimeout(r, 3000)),
]));
const audit = async (page) => {
  await settle(page);
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).exclude("iframe").analyze();
  return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
};
// scroll the whole page so sections that reveal on scroll are on screen at least once
const readAll = async (page) => {
  await page.goto("/simple/");
  for (let y = 0, h = 1; y < h; y += 600) { h = await page.evaluate((y) => (scrollTo(0, y), document.body.scrollHeight), y); await page.waitForTimeout(60); }
  await page.evaluate(() => scrollTo(0, 0));
};
const desktop = { width: 1440, height: 900 }, phone = { width: 390, height: 844 };
const os = async (page) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
  await expect(page.locator(".win, .home").first()).toBeVisible();
};

test.describe("desktop", () => {
  test.use({ viewport: desktop });
  test("ShlokOS: About on the desktop", async ({ page }) => {
    await os(page);
    expect(await audit(page)).toEqual([]);
  });
  test("ShlokOS: every app window open", async ({ page }) => {
    await os(page);
    for (const app of ["LevelEdge", "PhishAware", "Terminal", "Photos", "Files"]) await page.locator(`.dock [aria-label^="${app}"]`).click();
    await page.keyboard.press("Shift+Slash");
    await expect(page.locator('.win[aria-label="Keyboard shortcuts"]')).toBeVisible();
    // audited both while the forecast loads and once it has
    expect(await audit(page)).toEqual([]);
    await expect(page.locator('.win[aria-label="LevelEdge"] .fc-prob')).toHaveText(/%/, { timeout: 15_000 });
    expect(await audit(page)).toEqual([]);
  });
  test("ShlokOS: Spotlight and the desktop menu", async ({ page }) => {
    await os(page);
    await page.keyboard.press("ControlOrMeta+k");
    await page.locator(".spot input").fill("level");
    expect(await audit(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await page.mouse.click(200, 600, { button: "right" });
    await expect(page.locator(".ctx")).toBeVisible();
    expect(await audit(page)).toEqual([]);
  });
  test("simple site", async ({ page }) => {
    await readAll(page);
    expect(await audit(page)).toEqual([]);
  });
});

test.describe("phone", () => {
  test.use({ viewport: phone });
  test("ShlokOS: home screen", async ({ page }) => {
    await os(page);
    expect(await audit(page)).toEqual([]);
  });
  test("simple site", async ({ page }) => {
    await readAll(page);
    expect(await audit(page)).toEqual([]);
  });
});
