/* LevelEdge's live S&P 500 forecast, as an app. Every number is read from its
   API (or a saved run when the API is slow), never typed in. */
import { tradingDay } from "./market.js";

const QS = [0.025, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.975];
const KEYS = ["q025", "q050", "q100", "q250", "q500", "q750", "q900", "q950", "q975"];
const NS = "http://www.w3.org/2000/svg";
export const fmt = (n) => Math.round(n).toLocaleString("en-US");

let cached;
export function getOutlook() {
  if (cached) return cached;
  cached = (async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch("/le/api/outlook", { signal: ctl.signal });
      const d = await r.json();
      if (d.status !== "ok") throw new Error("not ok");
      return { d, live: true };
    } catch {
      return { d: await (await fetch("/os/outlook-snapshot.json")).json(), live: false };
    } finally { clearTimeout(timer); }
  })();
  return cached;
}

export function model(d) {
  const fan = [{ step: 0, ...Object.fromEntries(KEYS.map((k) => [k, d.spot])) }, ...d.fan];
  const [y, m, dd] = d.as_of_close.split("-").map(Number);
  const asOf = Date.UTC(y, m - 1, dd);
  const dateAfter = (n) => { let t = asOf, k = 0; while (k < n) { t += 864e5; if (tradingDay(t)) k++; } return new Date(t); };
  const pAbove = (f, K) => {
    const v = KEYS.map((k) => f[k]);
    if (K <= v[0]) return ">97%";
    if (K >= v[v.length - 1]) return "<3%";
    for (let i = 0; i < v.length - 1; i++) if (K <= v[i + 1]) {
      const F = QS[i] + ((K - v[i]) / (v[i + 1] - v[i])) * (QS[i + 1] - QS[i]);
      return `${Math.round((1 - F) * 100)}%`;
    }
  };
  return { fan, asOf, dateAfter, pAbove };
}
export const day = (dt, long) => dt.toLocaleDateString("en-US", { timeZone: "UTC", weekday: long ? "short" : undefined, month: "short", day: "numeric" });

export async function mountForecast(root, { level } = {}) {
  root.innerHTML = `
    <div class="fc-read" aria-live="polite"><p class="fc-prob">--</p><p class="fc-ask">Loading the latest run.</p><p class="fc-range"></p></div>
    <svg class="fc-chart" role="img" tabindex="0" aria-label="LevelEdge forecast chart, loading the latest run."></svg>
    <p class="fc-foot"></p>`;
  const svg = root.querySelector("svg");
  const [prob, askEl, range, foot] = ["fc-prob", "fc-ask", "fc-range", "fc-foot"].map((c) => root.querySelector("." + c));
  const { d, live } = await getOutlook();
  const { fan, asOf, dateAfter, pAbove } = model(d);
  const hist = d.history, spot = d.spot;
  const STEPS = fan.map((f) => f.step), MAXS = STEPS[STEPS.length - 1];
  let G, qLayer, revealed = false;
  let q = { i: STEPS.indexOf(21), level: level ?? spot };

  const el = (tag, a, p) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p?.append(n); return n; };
  function geometry() {
    const W = svg.clientWidth || 600, H = svg.clientHeight || 300, L = 2, R = 60, T = 10, B = 26;
    const split = L + (W - L - R) * 0.5;
    const lo = Math.min(...hist.map((h) => h.close), fan.at(-1).q025), hi = Math.max(...hist.map((h) => h.close), fan.at(-1).q975);
    const pad = (hi - lo) * 0.04, y0 = lo - pad, y1 = hi + pad;
    return { W, H, L, R, T, B, split, y0, y1,
      xh: (i) => L + ((split - L) * i) / (hist.length - 1), xf: (s) => split + ((W - R - split) * s) / MAXS,
      y: (v) => T + ((y1 - v) / (y1 - y0)) * (H - T - B), inv: (py) => y1 - ((py - T) / (H - T - B)) * (y1 - y0) };
  }
  const band = (g, lo, hi, cls) => el("polygon", { class: cls, points: [...fan.map((f) => `${G.xf(f.step)},${G.y(f[hi])}`), ...fan.slice().reverse().map((f) => `${G.xf(f.step)},${G.y(f[lo])}`)].join(" ") }, g);
  function draw() {
    G = geometry();
    q.level = Math.min(G.y1, Math.max(G.y0, q.level));
    svg.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    svg.replaceChildren();
    for (let v = Math.ceil(G.y0 / 250) * 250; v < G.y1; v += 250) {
      el("line", { x1: G.L, x2: G.W - G.R, y1: G.y(v), y2: G.y(v), class: "fc-grid" }, svg);
      el("text", { x: G.W - G.R + 8, y: G.y(v) + 4, class: "fc-tick" }, svg).textContent = fmt(v);
    }
    const cone = el("g", { class: revealed ? "fc-cone" : "fc-cone reveal" }, svg); revealed = true;
    band(cone, "q025", "q975", "fc-b95"); band(cone, "q100", "q900", "fc-b80"); band(cone, "q250", "q750", "fc-b50");
    el("polyline", { class: "fc-med", points: fan.map((f) => `${G.xf(f.step)},${G.y(f.q500)}`).join(" ") }, cone);
    el("polyline", { class: "fc-hist", points: hist.map((h, i) => `${G.xh(i)},${G.y(h.close)}`).join(" ") }, svg);
    el("line", { x1: G.split, x2: G.split, y1: G.T, y2: G.H - G.B, class: "fc-today" }, svg);
    const ty = G.H - 8;
    el("text", { x: G.L, y: ty, class: "fc-tick" }, svg).textContent = day(new Date(hist[0].date + "T00:00:00Z"));
    el("text", { x: G.split, y: ty, class: "fc-tick fc-strong", "text-anchor": "middle" }, svg).textContent = `${day(new Date(asOf))} close`;
    el("text", { x: G.xf(MAXS), y: ty, class: "fc-tick", "text-anchor": "end" }, svg).textContent = day(dateAfter(MAXS));
    for (const s of STEPS.slice(1)) el("rect", { x: G.xf(s) - 1, y: G.H - G.B + 2, width: 2, height: 4, class: "fc-snap" }, svg);
    qLayer = el("g", {}, svg);
    paint();
  }
  function paint() {
    const f = fan[q.i], s = f.step, when = dateAfter(s), txt = pAbove(f, q.level);
    prob.textContent = txt;
    askEl.innerHTML = `chance the S&P 500 closes above <b>${fmt(q.level)}</b>${Math.abs(q.level - spot) < 3 ? ", its latest close," : ""} on <b>${day(when, true)}</b>.`;
    range.textContent = `${s} trading day${s > 1 ? "s" : ""} out · median ${fmt(f.q500)} · 80% range ${fmt(f.q100)} to ${fmt(f.q900)}`;
    svg.setAttribute("aria-label", `LevelEdge forecast. ${txt} chance the S&P 500 closes above ${fmt(q.level)} on ${day(when, true)}. Arrow keys change the date and level.`);
    qLayer.replaceChildren();
    const x = G.xf(s), y = G.y(q.level);
    el("line", { x1: x, x2: x, y1: G.T, y2: G.H - G.B, class: "fc-q" }, qLayer);
    el("line", { x1: G.split, x2: G.W - G.R, y1: y, y2: y, class: "fc-q" }, qLayer);
    el("circle", { cx: x, cy: y, r: 4.5, class: "fc-dot" }, qLayer);
    const tag = el("g", { transform: `translate(${G.W - G.R + 3}, ${y - 10})`, class: "fc-tag" }, qLayer);
    el("rect", { width: G.R - 3, height: 20, rx: 4 }, tag);
    el("text", { x: 6, y: 14 }, tag).textContent = fmt(q.level);
  }
  const near = (px) => { const s = ((px - G.split) / (G.W - G.R - G.split)) * MAXS; let b = 1; STEPS.forEach((v, i) => { if (i && Math.abs(v - s) < Math.abs(STEPS[b] - s)) b = i; }); return b; };
  const ask = (e) => {
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * G.W, py = ((e.clientY - r.top) / r.height) * G.H;
    q = { i: near(Math.max(px, G.split)), level: Math.min(G.y1, Math.max(G.y0, G.inv(py))) };
    paint();
  };
  const move = (e) => { if (e.pointerType === "mouse" || e.buttons) ask(e); };
  const key = (e) => {
    const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, e.shiftKey ? 100 : 25], ArrowDown: [0, e.shiftKey ? -100 : -25] }[e.key];
    if (!k) return;
    e.preventDefault();
    q = { i: Math.min(STEPS.length - 1, Math.max(1, q.i + k[0])), level: Math.min(G.y1, Math.max(G.y0, q.level + k[1])) };
    paint();
  };
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerdown", ask);
  svg.addEventListener("keydown", key);
  // redraw on the next frame: redrawing inside the observer's callback can resize the readout and loop (WebKit reports it)
  let raf = 0;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); });
  ro.observe(svg);
  const fw = d.forward?.horizons?.["5"], ho = d.record?.["5"]?.holdout;
  foot.innerHTML = `${fw?.n ? `Since ${day(new Date(d.forward.first + "T00:00:00Z"))}, ${Math.round(fw.cover80 * fw.n)} of ${fw.n} resolved one-week forecasts closed inside its 80% range` : ""}${ho?.n ? `; ${Math.round(ho.cover80 * 100)}% across ${ho.n} held-out ones` : ""}. <a href="${d.forward?.view_url}" target="_blank" rel="noopener">Public log</a>. As of the ${day(new Date(asOf))} close${live ? "" : " (saved run)"}. Research, not investment advice.`;
  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}
