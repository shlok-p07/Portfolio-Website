// ShlokOS, wallpapers and the phone layout. Run with: npx playwright test
import { test } from "@playwright/test";
import { harness } from "./harness.js";

test("wallpapers and the phone layout", async ({ page }, testInfo) => {
  const { BASE, send, ev, sleep, check, save, finish } = harness(page, testInfo);
  await send("Runtime.enable"); await send("Page.enable"); await send("Page.bringToFront");
  // Retina desktop
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: BASE }); await sleep(3500);
  await ev("[...document.querySelectorAll('.dock button')].find(b=>b.getAttribute('aria-label').startsWith('Photos')).click()"); await sleep(500);
  check("5 photos marked as wallpapers", (await ev("document.querySelectorAll('.wall-tag').length")) === 5, await ev("document.querySelectorAll('.wall-tag').length"));
  await ev("document.querySelectorAll('.photos li button')[2].click()"); await sleep(200);
  check("low-res photo offers no wallpaper button", !(await ev("[...document.querySelectorAll('.viewer-bar .b')].some(b=>b.textContent.includes('wallpaper'))")), await ev("document.querySelector('.viewer-bar span').textContent"));
  await ev("localStorage.setItem('shlokos-wall','/wall/wing.webp')"); await send("Page.reload"); await sleep(1500);
  check("a choice saved by an older build is ignored at launch", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("/wall/forest"), await ev("document.querySelector('.desk').style.getPropertyValue('--wall')"));
  for (const w of ["forest", "wing", "rainier"]) {
    await ev(`sessionStorage.setItem('shlokos-wall','/wall/${w}.webp')`); await send("Page.reload"); await sleep(1800);
    await ev("document.querySelectorAll('.win').forEach(w=>w.style.visibility='hidden')"); await sleep(200);
    const s = await send("Page.captureScreenshot", { format: "png", clip: { x: 400, y: 200, width: 640, height: 400, scale: 1 } });
    save(`wall-${w}-2x.png`, Buffer.from(s.data, "base64"));
  }
  // phone flows
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.reload"); await sleep(1500);
  const tap = (txt) => ev(`[...document.querySelectorAll('.grid button')].find(b=>b.textContent.includes(${JSON.stringify(txt)})).click()`);
  for (const app of ["Projects", "Experience", "Research", "Code", "About", "PhishAware", "Terminal", "Photos", "NURateOn", "Resume"]) {
    await tap(app); await sleep(400);
    const ok = await ev("!!document.querySelector('.sheet .content > *')");
    await ev("document.querySelector('.sheet .back').click()"); await sleep(200);
    check(`phone: ${app} opens and Home returns`, ok && (await ev("!!document.querySelector('.home')")));
  }
  await tap("Photos"); await sleep(300);
  await ev("document.querySelectorAll('.photos li button')[5].click()"); await sleep(200);
  await ev("[...document.querySelectorAll('.viewer-bar .b')].find(b=>b.textContent.includes('wallpaper')).click()"); await sleep(300);
  check("phone: set wallpaper returns home with it", (await ev("!!document.querySelector('.home')")) && (await ev("document.querySelector('.phone').style.getPropertyValue('--wall')")).includes("/wall/"), await ev("document.querySelector('.phone').style.getPropertyValue('--wall')"));
  check("phone: no horizontal overflow", (await ev("document.documentElement.scrollWidth")) === 390);
  finish();
});
