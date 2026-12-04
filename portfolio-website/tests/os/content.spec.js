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
  await win(page, "Files").getByRole("button", { name: "Code", exact: true }).click();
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

// text blocks whose last line holds a single word (a widow), as "…last words"
const widows = (page, root) => page.locator(root).evaluate((box) => {
  const out = [];
  for (const el of box.querySelectorAll("p, li, dd, dt, h1, h2, h3, figcaption")) {
    const words = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) for (const m of n.data.matchAll(/\S+/g)) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const b = r.getClientRects()[0]; if (b?.width) words.push({ w: m[0], top: Math.round(b.top) });
    }
    const tops = [...new Set(words.map((x) => x.top))];
    if (words.length > 2 && tops.length > 1 && words.filter((x) => Math.abs(x.top - tops.at(-1)) < 4).length === 1) out.push(`…${words.slice(-3).map((x) => x.w).join(" ")}`);
  }
  return out;
});

test("About lists every language, and no line in About, the welcome note or Files ends on a lone word", async ({ page }) => {
  await boot(page);
  const about = win(page, "About Shlok");
  await expect(about.locator(".spec dt", { hasText: "Built" })).toHaveCount(0);
  await expect(about.locator(".spec div", { hasText: "Languages" }).locator("dd")).toHaveText("Python, TypeScript, JavaScript, Java, SQL, C++, HTML/CSS");
  expect(await widows(page, '.win[aria-label="About Shlok"]')).toEqual([]);
  // the note is tilted 1.5°, which offsets words on one line by a few pixels: read its lines untilted
  await page.locator(".note").evaluate(async (e) => { await Promise.all(e.getAnimations().map((a) => a.finished)); e.style.transform = "none"; });
  expect(await widows(page, ".note")).toEqual([]);
  await page.locator(".dock [aria-label^=Files]").click();
  const files = win(page, "Files");
  for (const folder of ["Projects", "Experience", "Research"]) {
    await files.locator(".side button", { hasText: folder }).click();
    for (let i = 0, n = await files.locator(".list button").count(); i < n; i++) {
      await files.locator(".list button").nth(i).click();
      expect(await widows(page, '.win[aria-label="Files"]'), `${folder} #${i + 1}`).toEqual([]);
      await files.locator(".back").click();
    }
  }
});

test("apps wear real icons, and Photos shows the current wallpaper", async ({ page }) => {
  await boot(page);
  for (const id of ["About", "LevelEdge", "PhishAware", "NURateOn", "Photos"]) {
    await expect(page.locator(`.dock [aria-label^="${id}"] .app-img img`), id).toHaveCount(1);
  }
  await expect(page.locator(".dock [aria-label^=Photos] img")).toHaveAttribute("src", "/wall/icon/forest.webp");
  await page.mouse.click(300, 820, { button: "right" });
  await page.locator(".ctx-walls [title=Sunrise]").click();
  await expect(page.locator(".dock [aria-label^=Photos] img")).toHaveAttribute("src", "/wall/icon/wing.webp");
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

test("both front ends set Clash Display and Satoshi from this site, and fetch nothing from a font service", async ({ page }) => {
  const away = [];
  page.on("request", (r) => { if (/fontshare|googleapis|gstatic/.test(r.url())) away.push(r.url()); });
  for (const [path, ready] of [["/", ".win"], ["/simple/", "main h1"]]) {
    await page.goto(path);
    await expect(page.locator(ready).first()).toBeVisible();
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, ""));
    });
    expect(loaded, path).toEqual(expect.arrayContaining(["Clash Display", "Satoshi"]));
    const own = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => /\.woff2$/.test(e.name)).every((e) => e.name.startsWith(location.origin)));
    expect(own, `${path} serves its fonts itself`).toBe(true);
  }
  expect(away).toEqual([]);
});
