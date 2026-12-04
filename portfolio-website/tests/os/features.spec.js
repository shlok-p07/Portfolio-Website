// ShlokOS, launch, Spotlight, snapping, right-click menu, simple version. Run with: npx playwright test
import { test } from "@playwright/test";
import { harness } from "./harness.js";

test("launch, Spotlight, snapping, right-click menu, simple version", async ({ page }, testInfo) => {
  const { BASE, send, ev, sleep, check, save, finish } = harness(page, testInfo);
  const shot = async (n) => { const s = await send("Page.captureScreenshot", { format: "png" }); save(n, Buffer.from(s.data, "base64")); };
  const mouse = (type, x, y, b = 0, button = "left") => send("Input.dispatchMouseEvent", { type, x, y, button, buttons: b, clickCount: 1, pointerType: "mouse" });
  const drag = async (x0, y0, x1, y1, mid) => { await mouse("mouseMoved", x0, y0); await mouse("mousePressed", x0, y0, 1); for (let k = 1; k <= 12; k++) { await mouse("mouseMoved", x0 + ((x1 - x0) * k) / 12, y0 + ((y1 - y0) * k) / 12, 1); await sleep(16); } const m = mid ? await mid() : null; await mouse("mouseReleased", x1, y1); await sleep(150); return m; };
  const key = async (k, mods = 0, code) => { await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: k, code: code || k, modifiers: mods, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38, k: 75 }[k] || 0 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: code || k, modifiers: mods }); await sleep(150); };
  const type = async (s) => { for (const ch of s) await send("Input.dispatchKeyEvent", { type: "char", text: ch }); await sleep(120); };
  const spot = async () => { await key("k", 4, "KeyK"); await sleep(250); };
  const win = (title) => `[...document.querySelectorAll('.win')].find(w=>w.getAttribute('aria-label')===${JSON.stringify(title)})`;
  const box = (title) => ev(`(()=>{const r=${win(title)}.getBoundingClientRect();return {x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)}})()`);
  const active = () => ev("document.querySelector('.active-app').textContent");

  await send("Runtime.enable"); await send("Page.enable"); await send("Page.bringToFront");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE }); await sleep(600);
  await ev("localStorage.clear(); sessionStorage.setItem('shlokos-booted','1')"); await send("Page.reload"); await sleep(2500);

  // --- first visit, simplified desktop
  check("first visit gets the forest wallpaper", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("/wall/forest.webp"));
  check("dock has 7 apps, no Mail", (await ev("document.querySelectorAll('.dock button').length")) === 7 && !(await ev("!!document.querySelector('.dock [aria-label^=Mail]')")));
  check("desktop icons: every Files folder by name, then Resume.pdf", (await ev("[...document.querySelectorAll('.icons button')].map(b=>b.textContent).join()")) === "Projects,Experience,Research,Code,Resume.pdf");
  check("About shows the email with a copy button", await ev(`${win("About Shlok")}.querySelector('.spec .mini')?.textContent === 'Copy'`));
  check("About no longer repeats the name in a Model row", !(await ev(`${win("About Shlok")}.innerText.includes('Model')`)));
  check("About hint fits inside its window", await ev(`(()=>{const c=${win("About Shlok")}.querySelector('.content');return c.scrollHeight<=c.clientHeight+1})()`), await ev(`(()=>{const c=${win("About Shlok")}.querySelector('.content');return c.scrollHeight+' vs '+c.clientHeight})()`));
  const simple = await ev("document.querySelector('.bar-pill')?.getAttribute('href')");
  check("menu bar links the simple version", simple === "/simple/", simple);
  const home = await ev("fetch('/simple/').then(r=>r.text()).then(t=>[t.includes('Projects') && t.includes('Experience'), t.length])");
  check("simple version serves the one-page portfolio", home[0], `${home[1]} bytes`);
  check("launch opens only About Shlok", (await ev("[...document.querySelectorAll('.win')].map(w=>w.getAttribute('aria-label')).join()")) === "About Shlok");
  await ev("document.querySelector('.dock [aria-label^=LevelEdge]').click()"); await sleep(1500);
  check("LevelEdge has 2 tabs and a Details link", (await ev(`${win("LevelEdge")}.querySelectorAll('[role=tab]').length`)) === 2 && (await ev(`!!${win("LevelEdge")}.querySelector('.more')`)));
  await shot("t3-desktop.png");

  // --- Spotlight
  await spot();
  check("Cmd+K opens Spotlight with focus in the box", (await ev("!!document.querySelector('.spot')")) && (await ev("document.activeElement === document.querySelector('.spot input')")));
  check("empty Spotlight lists apps", (await ev("document.querySelectorAll('.spot li').length")) >= 7);
  await key("ArrowDown");
  check("arrow keys move the selection", (await ev("document.querySelector('.spot li[aria-selected=true]')?.id")) === "spot-1");
  await key("Escape");
  check("Escape closes Spotlight", !(await ev("!!document.querySelector('.spot')")));
  await spot(); await type("nurate");
  check("'nurate' finds NURateOn first", (await ev("document.querySelector('.spot li b')?.textContent")) === "NURateOn", await ev("document.querySelector('.spot li b')?.textContent"));
  await key("Enter"); await sleep(500);
  check("Enter opens it", (await active()) === "NURateOn");
  await sleep(2500);
  check("the embedded NURateOn site does not keep keyboard focus", await ev("document.activeElement.tagName !== 'IFRAME'"), await ev("document.activeElement.tagName"));
  await spot(); await type("travelers");
  const tr = await ev("[...document.querySelectorAll('.spot li')].map(l=>l.querySelector('.spot-g').textContent+':'+l.querySelector('b').textContent)");
  check("'travelers' finds the role", tr.some((x) => x.startsWith("Experience:")), tr.join(" | "));
  await ev("[...document.querySelectorAll('.spot li')].find(l=>l.querySelector('.spot-g').textContent==='Experience').click()"); await sleep(500);
  check("picking a role opens Files at it", (await active()) === "Files" && /Travelers/.test(await ev(`${win("Files")}.querySelector('.detail h2')?.textContent`)), await ev(`${win("Files")}.querySelector('.detail h2')?.textContent`));
  await spot(); await type("7000"); await sleep(400);
  const ans = await ev("document.querySelector('.spot li')?.innerText");
  check("a level gets a LevelEdge answer", /^(\d+%|[<>]\d+%) chance the S&P 500 closes above 7,000/.test(ans || ""), (ans || "").replace(/\n/g, " / "));
  await key("Enter"); await sleep(1200);
  const ask = await ev(`${win("LevelEdge")}.querySelector('.fc-ask')?.textContent`);
  check("Enter opens the forecaster at that level", (await active()) === "LevelEdge" && ask?.includes("7,000"), ask);
  await spot(); await type("zzqx");
  check("no match says so", await ev("!!document.querySelector('.spot-none')"));
  await key("Escape");
  await ev("document.querySelector('.bar-search').click()"); await sleep(200);
  check("menu-bar search button opens Spotlight", await ev("!!document.querySelector('.spot')"));
  await key("Escape");

  // --- Details links go to Files (one place for project write-ups)
  await ev(`${win("NURateOn")}.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(100);
  check("NURateOn has no tab row, just the live app", (await ev(`${win("NURateOn")}.querySelectorAll('[role=tab]').length`)) === 0);
  await ev(`${win("NURateOn")}.querySelector('.more').click()`); await sleep(400);
  check("NURateOn Details opens its write-up in Files", (await active()) === "Files" && (await ev(`${win("Files")}.querySelector('.detail h2')?.textContent`))?.includes("NURateOn"), await ev(`${win("Files")}.querySelector('.detail h2')?.textContent`));

  // --- right-click menu
  await mouse("mouseMoved", 300, 820);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 300, y: 820, button: "right", buttons: 2, clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 300, y: 820, button: "right", clickCount: 1 }); await sleep(250);
  check("right-click on the desktop opens a menu", await ev("!!document.querySelector('.ctx')"));
  check("menu offers 5 wallpapers, current one checked", (await ev("document.querySelectorAll('.ctx-walls button').length")) === 5 && (await ev("document.querySelector('.ctx-walls [aria-checked=true]')?.title")) === "Fog in the firs, Mount Rainier");
  await shot("t3-ctx.png");
  await ev("document.querySelector('.ctx-walls [title=Sunrise]').click()"); await sleep(300);
  check("picking one sets it for this visit", (await ev("sessionStorage.getItem('shlokos-wall')")) === "/wall/wing.webp" && !(await ev("!!document.querySelector('.ctx')")));
  const fb = await box("Files");
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: fb.x + 300, y: fb.y + 200, button: "right", buttons: 2, clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: fb.x + 300, y: fb.y + 200, button: "right", clickCount: 1 }); await sleep(200);
  check("right-click inside a window leaves the browser menu alone", !(await ev("!!document.querySelector('.ctx')")));

  await send("Page.reload"); await sleep(2500);
  check("reloading in the same visit keeps the chosen wallpaper", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("wing"));
  await ev("sessionStorage.removeItem('shlokos-wall')"); await send("Page.reload"); await sleep(2500);
  check("a new launch is back on the forest", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("forest"));
  await ev("document.querySelector('.dock [aria-label^=LevelEdge]').click()"); await sleep(600);
  await ev("document.querySelector('.dock [aria-label^=Files]').click()"); await sleep(400);
  // --- snapping
  await ev(`${win("About Shlok")}.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(100);
  let a = await box("About Shlok"); const before = { w: a.w, h: a.h };
  const ghost = await drag(a.x + 150, a.y + 20, 2, 400, () => ev("(()=>{const g=document.querySelector('.snap-ghost');return g&&[g.offsetLeft,g.offsetWidth]})()"));
  check("dragging to the left edge previews the half", ghost && ghost[0] === 8 && ghost[1] === 708, JSON.stringify(ghost));
  a = await box("About Shlok");
  check("dropping snaps to the left half", a.x === 8 && a.y === 38 && a.w === 708 && a.h === 770, JSON.stringify(a));
  check("preview goes away after the drop", !(await ev("!!document.querySelector('.snap-ghost')")));
  await drag(a.x + 300, a.y + 20, 600, 300);
  a = await box("About Shlok");
  check("pulling it off the edge restores its size", a.w === before.w && a.h === before.h, JSON.stringify(a));
  await ev(`${win("LevelEdge")}.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(100);
  let l = await box("LevelEdge");
  await drag(l.x + 200, l.y + 20, 1438, 400);
  l = await box("LevelEdge");
  check("dropping on the right edge snaps right", l.x === 724 && l.w === 708, JSON.stringify(l));
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
  // poll rather than sleep a fixed time: a slow WebKit on CI applied the resize after 400 ms
  for (let i = 0; i < 30; i++) { await sleep(100); l = await box("LevelEdge"); if (l.x === 604 && l.w === 588 && l.h === 670) break; }
  check("a snapped window re-snaps when the browser resizes", l.x === 604 && l.w === 588 && l.h === 670, JSON.stringify(l));
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(400);
  await shot("t3-snap.png");
  await ev(`${win("Files")}.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(100);
  const f = await box("Files");
  await drag(f.x + 200, f.y + 20, 700, 4);
  check("dropping on the top edge maximizes", (await box("Files")).w === 1424);

  // --- Photos
  await ev("document.querySelector('.dock [aria-label^=Photos]').click()"); await sleep(400);
  check("forest is the first photo and marked Wallpaper", await ev(`${win("Photos")}.querySelector('.photos li button')?.getAttribute('aria-label')`) === "Fog in the firs, Mount Rainier, can be the wallpaper");
  await ev(`${win("Photos")}.querySelector('.photos li button').click()`); await sleep(200);
  await ev(`[...${win("Photos")}.querySelectorAll('.viewer-bar .b')].find(b=>b.textContent==='Set as wallpaper')?.click()`); await sleep(300);
  check("setting it from the viewer marks it current", (await ev(`${win("Photos")}.querySelector('.now')?.textContent`)) === "Current wallpaper" && (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("forest"));

  // --- phone
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(800);
  check("phone home links the simple version", (await ev("document.querySelector('.p-simple')?.getAttribute('href')")) === "/simple/");
  check("phone home has no Mail", !(await ev("[...document.querySelectorAll('.grid button')].some(b=>b.textContent==='Mail')")));
  await shot("t3-phone.png");
  await ev("document.querySelector('.p-search').click()"); await sleep(300); await type("7000"); await sleep(400);
  await key("Enter"); await sleep(1500);
  check("phone Spotlight opens the forecaster at a level", (await ev("document.querySelector('.sheet-bar b')?.textContent")) === "LevelEdge" && (await ev("document.querySelector('.fc-ask')?.textContent"))?.includes("7,000"));
  check("phone: no horizontal overflow", (await ev("document.documentElement.scrollWidth")) === 390);
  finish();
});
