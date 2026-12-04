// The welcome note: a sticky note in the desktop's top-right corner that greets a visitor, says what to do,
// and links the simple site. It drags anywhere on screen, sits under the windows, and closes until the next load.
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });
const box = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
const settled = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline).map((a) => a.finished)));
const boot = async (page) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
  await expect(page.locator(".win[aria-label='About Shlok']")).toBeVisible();
};

test("the note greets, points at the simple site, and clears the About window at 1440 and 1280 wide", async ({ page }) => {
  await boot(page);
  const note = page.getByRole("complementary", { name: "Hi, thanks for stopping by" });
  await expect(note).toBeVisible();
  await expect(note.getByRole("link", { name: /The simple version/ })).toHaveAttribute("href", "/simple/");
  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.reload();
    await expect(note).toBeVisible();
    await settled(page);
    const n = await box(note), a = await box(page.locator(".win[aria-label='About Shlok']"));
    expect(n.l, `at ${width}px the note starts right of About`).toBeGreaterThan(a.r);
    expect(n.r).toBeLessThanOrEqual(width);
  }
});

test("its ⌘K and ? open search and the shortcuts window", async ({ page }) => {
  await boot(page);
  const note = page.locator(".note");
  await note.locator(".note-k").first().click();
  await expect(page.locator(".spot")).toBeVisible();
  await page.keyboard.press("Escape");
  await note.getByRole("button", { name: "?" }).click();
  await expect(page.locator(".win[aria-label='Keyboard shortcuts']")).toBeVisible();
});

test("it drags, stays on screen, sits under windows, and ignores the desktop's right-click menu", async ({ page }) => {
  await boot(page);
  await settled(page);
  const note = page.locator(".note");
  const h = await box(note.locator("h2"));
  const start = await box(note);
  await page.mouse.move(h.l + 10, h.t + 8);
  await page.mouse.down();
  await page.mouse.move(h.l - 300, h.t + 150, { steps: 6 });
  await page.mouse.up();
  const moved = await box(note);
  expect(Math.round(start.l - moved.l)).toBeGreaterThan(280);
  expect(Math.round(moved.t - start.t)).toBeGreaterThan(130);

  // dragged far past the right edge, it stops at the screen's edge
  await page.mouse.move(moved.l + 40, moved.t + 30);
  await page.mouse.down();
  await page.mouse.move(moved.l + 3000, moved.t - 2000, { steps: 6 });
  await page.mouse.up();
  const edge = await box(note);
  expect(edge.r).toBeLessThanOrEqual(1440);
  expect(edge.t).toBeGreaterThanOrEqual(30);

  // dropped over About, About stays on top of it
  const a = await box(page.locator(".win[aria-label='About Shlok']"));
  await page.mouse.move(edge.l + 40, edge.t + 30);
  await page.mouse.down();
  await page.mouse.move(a.l + 300, a.t + 200, { steps: 8 });
  await page.mouse.up();
  const over = await box(note);
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest(".win"), [over.l + 60, over.t + 60])).toBe(true);

  await page.mouse.move(over.l + 60, over.t + 60);
  await page.locator(".win[aria-label='About Shlok']").getByRole("button", { name: "Close About Shlok" }).click();
  await note.click({ button: "right", position: { x: 40, y: 40 } });
  await expect(page.locator(".ctx")).toHaveCount(0);
});

test("closing it hides it until the page loads again, and Restart brings it back", async ({ page }) => {
  await boot(page);
  await page.getByRole("button", { name: "Close the welcome note" }).click();
  await expect(page.locator(".note")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".note")).toBeVisible();
  await page.getByRole("button", { name: "Close the welcome note" }).click();
  await page.locator(".logo").click();
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.locator(".note")).toBeVisible({ timeout: 5000 });
});

test("phones get no note; their home screen already links the simple site", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".home")).toBeVisible({ timeout: 5000 });
  await expect(page.locator(".note")).toHaveCount(0);
  await expect(page.locator(".p-simple")).toHaveAttribute("href", "/simple/");
});
