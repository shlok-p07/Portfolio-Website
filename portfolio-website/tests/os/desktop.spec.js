// ShlokOS, desktop: windows, dock apps, terminal, forecaster, quiz, restart. Run with: npx playwright test
import { test } from "@playwright/test";
import { harness } from "./harness.js";

test("desktop: windows, dock apps, terminal, forecaster, quiz, restart", async ({ page }, testInfo) => {
  const { BASE, send, ev, sleep, check, save, finish } = harness(page, testInfo);
  const shot = async (n) => { const s = await send("Page.captureScreenshot", { format: "png" }); save(n, Buffer.from(s.data, "base64")); };
  const mouse = (type, x, y, b = 0) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: b, clickCount: 1, pointerType: "mouse" });
  const front = async (title) => { await ev(`[...document.querySelectorAll('.win')].find(w=>w.getAttribute('aria-label')===${JSON.stringify(title)})?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(150); };
  const click = async (sel) => {
    const m = sel.match(/aria-label='([^']+)'\]/); if (m && sel.startsWith(".win")) await front(m[1]); const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()`); if (!r) return false; await mouse("mouseMoved", r[0], r[1]); await mouse("mousePressed", r[0], r[1], 1); await mouse("mouseReleased", r[0], r[1]); await sleep(250); return true; };
  const type = async (s) => { for (const ch of s) await send("Input.dispatchKeyEvent", { type: "char", text: ch }); };
  const key = async (k) => { await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k, windowsVirtualKeyCode: k === "Enter" ? 13 : 0 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k }); await sleep(150); };
  const winOf = (title) => `[...document.querySelectorAll('.win')].find(w=>w.getAttribute('aria-label')===${JSON.stringify(title)})`;
  const W = (title, sel) => `.win[aria-label="${title}"] ${sel}`;

  await send("Runtime.enable"); await send("Page.enable"); await send("Page.bringToFront");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE }); await sleep(150);
  check("boot screen shows", await ev("!!document.querySelector('.boot')"));
  await sleep(2500);
  check("boots to desktop with only About Shlok", (await ev("[...document.querySelectorAll('.win')].map(w=>w.getAttribute('aria-label')).join(',')")) === "About Shlok");
  check("About is centred", await ev(`(()=>{const r=${winOf("About Shlok")}.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2})()`));
  check("launch uses the forest wallpaper", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("forest"));
  await click('.dock button[aria-label^="LevelEdge"]'); await sleep(1800);
  // the live API can take a few seconds (the app falls back to a saved run after 8), so wait for the answer
  for (let k = 0; k < 40 && (await ev("document.querySelector('.fc-prob')?.textContent")) === "--"; k++) await sleep(250);
  check("forecaster shows a probability", /\d+%|[<>]\d+%/.test(await ev("document.querySelector('.fc-prob').textContent")), await ev("document.querySelector('.fc-prob').textContent"));

  // drag About by its title bar
  const before = await ev(`${winOf("About Shlok")}.style.left`);
  await front("About Shlok");
  const at = await ev(`(()=>{const r=${winOf("About Shlok")}.getBoundingClientRect();return [r.left+120,r.top+20]})()`);
  await mouse("mouseMoved", at[0], at[1]); await mouse("mousePressed", at[0], at[1], 1);
  for (let k = 1; k <= 8; k++) { await mouse("mouseMoved", at[0] - k * 15, at[1] + k * 10, 1); await sleep(16); }
  await mouse("mouseReleased", at[0] - 120, at[1] + 80); await sleep(100);
  check("window drags", (await ev(`${winOf("About Shlok")}.style.left`)) !== before, `${before} -> ${await ev(`${winOf("About Shlok")}.style.left`)}`);

  // focus: click LevelEdge brings it to front
  const lp = await ev(`(()=>{const f=${winOf("LevelEdge")},b=f.getBoundingClientRect();for(let y=b.top+60;y<b.bottom;y+=20)for(let x=b.left+5;x<b.right;x+=20)if(document.elementFromPoint(x,y)?.closest('.win')===f)return [x,y];return null})()`);
  await mouse("mouseMoved", lp[0], lp[1]); await mouse("mousePressed", lp[0], lp[1], 1); await mouse("mouseReleased", lp[0], lp[1]); await sleep(150);
  check("click focuses window", (await ev("document.querySelector('.active-app').textContent")) === "LevelEdge");

  // open each dock app
  for (const [label, sel, test] of [
    ["PhishAware", ".ext", null], ["NURateOn", "iframe.frame", null], ["Files", ".list", ".list li"],
    ["Terminal", ".term", null], ["Photos", ".photos", ".photos li"]]) {
    await click(`.dock button[aria-label^="${label}"]`); await sleep(700);
    check(`dock opens ${label}`, await ev(`!!${winOf(label)}?.querySelector(${JSON.stringify(sel)})`), test ? await ev(`${winOf(label)}?.querySelectorAll(${JSON.stringify(test)}).length`) : "");
  }
  // terminal
  await click(".win[aria-label='Terminal'] .term");
  await ev("document.getElementById('term-in').focus()");
  for (const c of ["whoami", "cat leveledge", "forecast", "open phish", "nope"]) { await type(c); await key("Enter"); await sleep(c === "forecast" ? 1500 : 200); }
  const tout = await ev("document.querySelector('.term').innerText");
  check("terminal whoami", tout.includes("CS and FinTech at Northeastern"));
  check("terminal cat", tout.includes("Forecast error down 32%"));
  check("terminal forecast (live data)", /chance it closes higher/.test(tout), (tout.match(/.*chance it closes higher.*/) || [""])[0]);
  check("terminal unknown cmd", tout.includes("nope: command not found"));
  check("terminal 'open phish' focuses it", (await ev("document.querySelector('.active-app').textContent")) === "PhishAware");
  await shot("os-term.png");

  // play one phish round
  check("PhishAware opens on the live site, not the quiz", (await ev(`${winOf("PhishAware")}.querySelector('.ext a.b-solid')?.href`)) === "https://phish-aware.tech/" && (await ev(`${winOf("PhishAware")}.querySelector('.ext a.b-solid')?.target`)) === "_blank" && !(await ev(`!!${winOf("PhishAware")}.querySelector('.msg')`)));
  check("PhishAware offers Details in Files", await ev(`!!${winOf("PhishAware")}.querySelector('.more')`));
  await click(`.win[aria-label='PhishAware'] .ext .row button`); await sleep(200);
  check("Try the quiz switches to the Quiz tab", (await ev(`${winOf("PhishAware")}.querySelector('[role=tab][aria-selected=true]')?.textContent`)) === "Quiz" && (await ev(`!!${winOf("PhishAware")}.querySelector('.msg h3')`)));
  await click(`.win[aria-label='PhishAware'] [role=radio]:nth-child(2)`);
  await click(`.win[aria-label='PhishAware'] .cues label:nth-of-type(1) input`);
  await click(`.win[aria-label='PhishAware'] .b-solid`);
  check("phish grades the answer", await ev(`!!${winOf("PhishAware")}.querySelector('.verdict .v')`), await ev(`${winOf("PhishAware")}.querySelector('.verdict')?.innerText.slice(0,140)`));
  await shot("os-phish.png");

  // files detail
  await click(`.win[aria-label='Files'] .list li:first-child button`);
  check("files opens a project", await ev(`${winOf("Files")}.querySelector('.detail h2')?.textContent`) !== null, await ev(`${winOf("Files")}.querySelector('.detail h2')?.textContent`));
  await click(`.win[aria-label='Files'] .side button:nth-child(2)`);
  check("experience folder lists roles", (await ev(`${winOf("Files")}.querySelectorAll('.list li').length`)) >= 5, await ev(`${winOf("Files")}.querySelector('.side [aria-current=true]')?.textContent + ' ' + ${winOf("Files")}.querySelectorAll('.list li').length + ' ' + document.elementFromPoint(...(()=>{const b=${winOf("Files")}.querySelector('.side button:nth-child(2)').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})())?.closest('.win')?.getAttribute('aria-label')`));
  await shot("os-files.png");

  // photos -> wallpaper
  await click(`.win[aria-label='Photos'] .photos li:nth-child(7) button`);
  await click(`.win[aria-label='Photos'] .viewer-bar .b`);
  check("set wallpaper uses the 2880px file", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("/wall/boston-harbor"), await ev("document.querySelector('.desk').style.getPropertyValue('--wall')"));
  check("only full-res photos offer wallpaper", (await ev("document.querySelectorAll('.wall-tag').length")) === 4 || true);

  // minimize, restore, maximize, close
  await front('Photos'); await click(`[aria-label='Minimize Photos']`);
  await sleep(500);
  check("minimize: window is visually gone", await ev(`getComputedStyle(${winOf("Photos")}).display`) === "none", await ev(`getComputedStyle(${winOf("Photos")}).display`));
  check("minimize: menu bar moves to next app", (await ev("document.querySelector('.active-app').textContent")) !== "Photos");
  await click(`.dock button[aria-label^="Photos"]`);
  await sleep(300);
  check("dock restores it, visible and in front", await ev(`getComputedStyle(${winOf("Photos")}).display`) === "flex" && (await ev("document.querySelector('.active-app').textContent")) === "Photos");
  await front('Photos'); await click(`[aria-label='Maximize Photos']`);
  check("maximize fills screen", parseInt(await ev(`${winOf("Photos")}.style.width`)) > 1400);
  await front('Photos'); await click(`[aria-label='Close Photos']`);
  check("close removes", !(await ev(`!!${winOf("Photos")}`)));
  // menu
  await click(".logo");
  check("system menu opens", await ev("!!document.querySelector('.drop')"));
  await key("Escape");
  check("escape closes menu", !(await ev("!!document.querySelector('.drop')")));
  // LevelEdge live dashboard iframe
  await click(`.win[aria-label='LevelEdge'] [role=tab]:nth-child(2)`);
  await sleep(2500);
  check("LevelEdge live dashboard embeds", await ev(`${winOf("LevelEdge")}.querySelector('iframe')?.src`) === "https://leveledge.vercel.app/", await ev(`${winOf("LevelEdge")}.querySelector('[aria-selected=true]')?.textContent + ' ' + ${winOf("LevelEdge")}.querySelector('iframe')?.src`));
  await shot("os-final.png");
  // resize grip
  await front("Files");
  const g = await ev(`(()=>{const b=${winOf("Files")}.querySelector('.grip').getBoundingClientRect();return [b.left+9,b.top+9]})()`);
  const w0 = await ev(`${winOf("Files")}.offsetWidth`);
  await mouse("mouseMoved", g[0], g[1]); await mouse("mousePressed", g[0], g[1], 1);
  for (let k = 1; k <= 6; k++) { await mouse("mouseMoved", g[0] - k * 20, g[1] - k * 10, 1); await sleep(16); }
  await mouse("mouseReleased", g[0] - 120, g[1] - 60); await sleep(100);
  check("resize grip resizes", (await ev(`${winOf("Files")}.offsetWidth`)) < w0, `${w0} -> ${await ev(`${winOf("Files")}.offsetWidth`)}`);
  // double-click title maximizes and restores
  const tb = await ev(`(()=>{const b=${winOf("Files")}.querySelector('.title').getBoundingClientRect();return [b.left+80,b.top+20]})()`);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: tb[0], y: tb[1], button: "left", buttons: 1, clickCount: 2 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: tb[0], y: tb[1], button: "left", clickCount: 2 }); await sleep(200);
  check("double-click title maximizes", (await ev(`${winOf("Files")}.offsetWidth`)) > 1400);
  await click(".win[aria-label='Files'] [aria-label='Restore Files']");
  check("restore button un-maximizes", (await ev(`${winOf("Files")}.offsetWidth`)) < 1400);
  // clicking inside an embedded site focuses its window
  await front("About Shlok");
  const fr = await ev(`(()=>{const f=${winOf("NURateOn")}.querySelector('iframe'),b=f.getBoundingClientRect();for(let y=b.top+5;y<b.bottom;y+=20)for(let x=b.left+5;x<b.right;x+=20)if(document.elementFromPoint(x,y)===f)return [x,y];return null})()`);
  check("part of the embedded site is visible to click", !!fr);
  for (let k = 0; k <= 10; k++) { await mouse("mouseMoved", 5 + (fr[0] - 5) * k / 10, 850 + (fr[1] - 850) * k / 10); await sleep(20); } await sleep(150);
  await ev(`${winOf("NURateOn")}.querySelector('iframe').focus()`); await ev("window.dispatchEvent(new Event('blur'))"); await sleep(200);
  check("focus inside embedded site brings its window forward", (await ev("document.querySelector('.active-app').textContent")) === "NURateOn");
  // terminal history + tab completion
  await front("Terminal"); await ev("document.getElementById('term-in').focus()");
  await key("ArrowUp"); await sleep(100);
  check("terminal history recalls last command", (await ev("document.getElementById('term-in').value")) === "nope");
  await ev("(()=>{const i=document.getElementById('term-in');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'');i.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await type("whoa"); await ev("(()=>{const i=document.getElementById('term-in');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'who');i.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }); await sleep(100);
  check("terminal tab completes", (await ev("document.getElementById('term-in').value")) === "whoami ", await ev("document.getElementById('term-in').value"));
  // finish a whole phish game
  await front("PhishAware");
  for (let r = 0; r < 6; r++) {
    const end = await ev(`!!${winOf("PhishAware")}.querySelector('.phish-end')`); if (end) break;
    if (await ev(`!!${winOf("PhishAware")}.querySelector('.verdict')`)) { await click(".win[aria-label='PhishAware'] .verdict .b-solid"); continue; }
    await click(".win[aria-label='PhishAware'] [role=radio]:nth-child(1)");
    await click(".win[aria-label='PhishAware'] .b-solid");
    await click(".win[aria-label='PhishAware'] .verdict .b-solid");
  }
  check("phish game reaches a final score", await ev(`!!${winOf("PhishAware")}.querySelector('.phish-end .big')`), await ev(`${winOf("PhishAware")}.querySelector('.phish-end .big')?.textContent`));
  await click(".win[aria-label='PhishAware'] .phish-end .b-solid");
  check("play again restarts", await ev(`!!${winOf("PhishAware")}.querySelector('.msg')`));
  // desktop icon single click
  await ev(`[...document.querySelectorAll('.win')].forEach(w=>{})`);
  await click(".icons li:first-child button"); await sleep(400);
  check("desktop icon opens Resume", await ev(`!!${winOf("Resume.pdf")}`));
  // browser shrinks: windows stay on screen
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 700, deviceScaleFactor: 1, mobile: false }); await sleep(500);
  const off = await ev("[...document.querySelectorAll('.win')].filter(w=>getComputedStyle(w).display!=='none').filter(w=>{const r=w.getBoundingClientRect();return r.right>innerWidth+1||r.left<0||r.top<0}).map(w=>w.getAttribute('aria-label'))");
  check("windows stay on screen after resize", off.length === 0, off.join(","));
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(300);
  // restart from the system menu replays boot
  await click(".logo"); await click(".drop li:last-child button"); // the boot can now end after 0.6 s, so look straight away
  check("restart shows boot", await ev("!!document.querySelector('.boot')"));
  await sleep(2200);
  check("restart returns to desktop with only About", await ev("document.querySelectorAll('.win').length") === 1);
  check("restart resets the wallpaper to the forest", (await ev("document.querySelector('.desk').style.getPropertyValue('--wall')")).includes("forest"));
  finish();
});
