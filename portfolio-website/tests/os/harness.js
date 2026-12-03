/* The ShlokOS suites were first written against the raw Chrome DevTools Protocol. This harness maps the
   handful of DevTools calls they use onto Playwright, so the same checks run in Chromium, Firefox and WebKit. */
import { expect } from "@playwright/test";
import { writeFileSync } from "node:fs";

export function harness(page, testInfo) {
  const BASE = new URL("/", testInfo.project.use.baseURL).href; // ShlokOS is the home page
  const origin = new URL(BASE).origin;
  const logs = [];
  // embedded sites (NURateOn, LevelEdge's dashboard) report their own errors through this page in WebKit;
  // count only errors that come from this origin, or that name no other host
  const here = new URL(origin).hostname;
  const otherHost = (t) => (t.match(/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?=[/:?])/gi) || []).some((h) => h !== here);
  page.on("pageerror", (e) => {
    const t = `${e.message}\n${e.stack || ""}`;
    if (!t.includes(origin) && otherHost(t)) return;
    logs.push(`exception: ${e.message}`);
  });
  page.on("console", (m) => { if (m.type() === "error" && (m.location().url || "").startsWith(origin)) logs.push(m.text().slice(0, 200)); });
  const held = new Set();
  const MOD = { 2: "Control", 4: "ControlOrMeta" };

  async function send(method, p = {}) {
    switch (method) {
      case "Runtime.enable": case "Page.enable": return {};
      case "Page.bringToFront": return page.bringToFront();
      case "Emulation.setDeviceMetricsOverride": return page.setViewportSize({ width: p.width, height: p.height });
      case "Emulation.setEmulatedMedia": return page.emulateMedia({ reducedMotion: p.features?.[0]?.value });
      case "Page.navigate": return page.goto(p.url, { waitUntil: "domcontentloaded" });
      case "Page.reload": return page.reload({ waitUntil: "domcontentloaded" });
      case "Runtime.evaluate": return { result: { value: await page.evaluate(p.expression) } };
      case "Page.captureScreenshot": return { data: (await page.screenshot(p.clip ? { clip: p.clip } : {})).toString("base64") };
      case "Input.dispatchMouseEvent": {
        const o = { button: p.button || "left", clickCount: p.clickCount || 1 };
        if (p.type === "mouseMoved") return page.mouse.move(p.x, p.y);
        if (p.type === "mousePressed") { await page.mouse.move(p.x, p.y); return page.mouse.down(o); }
        if (p.type === "mouseReleased") return page.mouse.up(o);
        break;
      }
      case "Input.dispatchKeyEvent": {
        if (p.type === "char") return page.keyboard.insertText(p.text);
        const mod = MOD[p.modifiers];
        if (p.type === "keyUp") { if (held.delete(p.key)) await page.keyboard.up(p.key); return; }
        if (mod) return page.keyboard.press(`${mod}+${p.key}`);
        held.add(p.key);
        return page.keyboard.down(p.key);
      }
    }
    throw new Error(`harness: no mapping for ${method}`);
  }
  const ev = async (e) => (await send("Runtime.evaluate", { expression: e })).result.value;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const check = (name, ok, info = "") => expect.soft(!!ok, info !== "" ? `${name} (${String(info).slice(0, 300)})` : name).toBe(true);
  const save = (file, buf) => writeFileSync(testInfo.outputPath(file), buf);
  const finish = () => expect(logs, "errors in the page console").toEqual([]);
  return { BASE, send, ev, sleep, check, save, finish };
}
