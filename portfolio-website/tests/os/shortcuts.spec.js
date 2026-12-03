// Window shortcuts: Option/Alt plus a key acts on the front window, and the Keyboard shortcuts window
// lights up each row as it is pressed and runs it on the window behind when clicked.
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });
const win = (page, title) => page.locator(`.win[aria-label="${title}"]`);
const rect = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; });

test("window shortcuts snap, fill, restore, minimise and close the front window", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
  await expect(win(page, "About Shlok")).toBeVisible();
  await expect(win(page, "About Shlok").locator(".about-main p").first()).not.toHaveText(/Software engineer/);
  await expect(win(page, "About Shlok").locator(".hint")).toHaveText(/^Press (⌘|Ctrl )K to find anything\.$/);

  await page.locator(".dock [aria-label^=Files]").click();
  const files = win(page, "Files");
  await expect(files.getByRole("button", { name: "Close Files" })).toHaveAttribute("aria-keyshortcuts", "Alt+W");
  await page.keyboard.press("Alt+ArrowLeft");
  await expect.poll(() => rect(files)).toEqual({ x: 8, w: 708 });
  await page.keyboard.press("Alt+ArrowRight");
  await expect.poll(() => rect(files)).toEqual({ x: 724, w: 708 });
  await page.keyboard.press("Alt+ArrowUp");
  await expect.poll(() => rect(files)).toEqual({ x: 8, w: 1424 });
  await page.keyboard.press("Alt+ArrowDown");
  await page.keyboard.press("Alt+ArrowDown");
  await expect.poll(async () => (await rect(files)).w).toBe(860);

  // the shortcuts window: ? opens it, a pressed shortcut lights its row, a click runs it on the window behind
  await page.keyboard.press("Shift+Slash");
  const keys = win(page, "Keyboard shortcuts");
  await expect(keys.locator(".keys-lead")).toContainText("Files");
  await keys.getByRole("button", { name: /Snap to the left half/ }).click();
  await expect.poll(() => rect(files)).toEqual({ x: 8, w: 708 });
  await expect(keys.getByRole("button", { name: /Snap to the left half/ })).toHaveClass(/is-hit/);
  await keys.getByRole("button", { name: /Close the window/ }).click();
  await expect(files).toHaveCount(0);
  await expect(keys.locator(".keys-lead")).toContainText("About Shlok");

  await page.keyboard.press("Alt+KeyW");
  await expect(keys).toHaveCount(0);
  await page.keyboard.press("Alt+KeyM");
  await expect(win(page, "About Shlok")).toBeHidden();
});

test("Option/Alt arrows still move the caret in the terminal", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("shlokos-booted", "1"));
  await page.reload();
  await page.locator(".dock [aria-label^=Terminal]").click();
  const term = win(page, "Terminal");
  await expect(term).toBeVisible();
  await term.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  const before = await rect(term);
  await page.locator("#term-in").fill("open about");
  await page.keyboard.press("Alt+ArrowLeft");
  expect(await rect(term)).toEqual(before);
});
