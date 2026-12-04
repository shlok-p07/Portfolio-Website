/* Lab load measurement for the built site, in Chromium, under Lighthouse's mobile throttling
   (150 ms round trip, 1.6 Mbps down, 0.75 Mbps up, CPU slowed 4x) and without it.
   Usage: npm run build && npx vite preview --port 4173, then: node scripts/perf.mjs [base URL]
   RUNS=5 sets the number of loads per page.
   Each page is loaded 3 times with a cold cache; the median of each figure is reported.
   "Drawn" is when the first screen is finished: the first window (or the phone's home screen) and the desktop
   under it have faded fully in, and every image on the page has loaded. Chrome's largest-paint figure leaves out anything that fades
   in from transparent (the About window does), so on its own it would flatter the desktop. */
import { chromium } from "@playwright/test";

const BASE = process.argv[2] || "http://127.0.0.1:4173";
const RUNS = Number(process.env.RUNS) || 3;
const PAGES = [
  { name: "simple site, phone", path: "/simple/", viewport: { width: 390, height: 844 } },
  { name: "ShlokOS, desktop", path: "/", viewport: { width: 1440, height: 900 }, ready: ".win" },
  { name: "ShlokOS, phone", path: "/", viewport: { width: 390, height: 844 }, ready: ".home" },
];
// ONLY=ShlokOS node scripts/perf.mjs   measures only the pages whose name contains the text
const ONLY = process.env.ONLY;
const SLOW = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (0.75 * 1024 * 1024) / 8 };

async function once(browser, page, throttled) {
  const ctx = await browser.newContext({ viewport: page.viewport });
  const tab = await ctx.newPage();
  const cdp = await ctx.newCDPSession(tab);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (throttled) {
    await cdp.send("Network.emulateNetworkConditions", SLOW);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  let bytes = 0;
  cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
  await tab.addInitScript((ready) => {
    window.__lcp = 0;
    window.__drawn = null;
    window.__ready = null;
    const tick = () => {
      const el = ready && document.querySelector(ready);
      if (el && !window.__ready) window.__ready = performance.now();
      const fading = (e) => e.getAnimations().some((a) => a.playState === "running");
      const done = el && [...document.images].every((i) => i.complete) && !fading(el) && !(el.parentElement && fading(el.parentElement));
      if (done) window.__drawn = performance.now(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  }, page.ready ?? null);
  await tab.goto(BASE + page.path, { waitUntil: "load", timeout: 120_000 });
  await tab.waitForTimeout(1500);
  if (page.ready) await tab.waitForFunction(() => window.__drawn, null, { timeout: 60_000 });
  const m = await tab.evaluate(() => ({
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
    lcp: window.__lcp || null,
    drawn: window.__drawn,
    ready: window.__ready,
    cls: performance.getEntriesByType("layout-shift").filter((e) => !e.hadRecentInput).reduce((s, e) => s + e.value, 0),
  }));
  await ctx.close();
  return { ...m, kb: bytes / 1024 };
}

const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
const ms = (x) => (x == null ? "n/a" : `${Math.round(x)} ms`);
const browser = await chromium.launch();
for (const throttled of [true, false]) {
  console.log(throttled ? "\nThrottled (Lighthouse mobile settings)" : "\nUnthrottled");
  for (const page of PAGES.filter((p) => !ONLY || p.name.includes(ONLY))) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await once(browser, page, throttled));
    const k = (f) => median(runs.map((r) => r[f]));
    console.log(`  ${page.name.padEnd(20)} FCP ${ms(k("fcp")).padStart(8)}  LCP ${ms(k("lcp")).padStart(8)}  CLS ${k("cls").toFixed(3)}  ${page.ready ? `usable ${ms(k("ready")).padStart(8)}  drawn ${ms(k("drawn")).padStart(8)}  ` : ""}transferred ${Math.round(k("kb"))} KB`);
  }
}
await browser.close();
