import { StrictMode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { APPS, AppIcon, Glyph, WALLS, WALL_LIST, DEFAULT_WALL, SIMPLE, MOD, SHORTCUTS, keyFor, FOLDERS } from "./apps.jsx";
import { Spotlight } from "./spotlight.jsx";
import "./style.css";

const DOCK = ["about", "forecast", "phish", "dining", "files", "terminal", "photos"];
/* Files' folders, named on the desktop and the phone's home screen so nobody has to guess that "Files" holds them */
const FOLDER_NAMES = Object.keys(FOLDERS);
/* the first thing a keyboard reaches: the one-page site reads best with a screen reader */
const Skip = () => <a className="skip" href={SIMPLE}>Skip to the one-page version</a>;
const BAR = 30, DOCK_H = 84, EDGE = 8;
/* where a window lands when it is dropped on a screen edge */
const snapRect = (zone) => {
  const h = innerHeight - BAR - DOCK_H - 16, half = (innerWidth - 24) / 2;
  return zone === "left" ? { x: 8, y: BAR + 8, w: half, h } : zone === "right" ? { x: 16 + half, y: BAR + 8, w: half, h } : { x: 8, y: BAR + 8, w: innerWidth - 16, h };
};
/* one hook for Cmd/Ctrl+K, on desktop and phone */
const useSpotKey = (toggle) => useEffect(() => {
  const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); toggle(); } };
  addEventListener("keydown", k);
  return () => removeEventListener("keydown", k);
}, [toggle]);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const usePhone = () => {
  const q = "(max-width: 760px)";
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const on = () => setM(mq.matches); mq.addEventListener("change", on); return () => mq.removeEventListener("change", on); }, []);
  return m;
};

/* ---------- boot ---------- */
/* phones get a portrait crop of the same wallpaper, at the same pixel density */
const phoneWall = (w) => w.replace("/wall/", "/wall/phone/");
/* the boot screen runs its bar for BOOT_MS and ends once the bar is full and the wallpaper is decoded (or 1.5 s
   after the app starts, whichever is later, if the wallpaper is slow). On a page load the bar is already running:
   it is in the HTML and starts at first paint, so the app picks it up where it is instead of restarting it. It also
   waits for the type faces, inside the same 1.5 s cap. */
const BOOT_MS = 1200;
const FACES = ['600 34px "Clash Display"', '400 15px Satoshi', '700 15px Satoshi'];
function Boot({ done, wall, first }) {
  const [since] = useState(() => (first ? performance.now() - (performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now()) : 0));
  useEffect(() => {
    if (calm()) { const t = setTimeout(done, 0); return () => clearTimeout(t); }
    let over = false;
    const finish = () => { if (!over) { over = true; done(); } };
    const img = new Image();
    img.src = wall;
    const rest = Math.max(0, BOOT_MS - since);
    /* the faces too, so windows that measure their text (About sizes itself to fit) measure the real font */
    const faces = FACES.map((f) => document.fonts?.load(f).catch(() => {}));
    Promise.all([new Promise((r) => setTimeout(r, rest)), img.decode().catch(() => {}), ...faces]).then(finish);
    const cap = setTimeout(finish, Math.max(rest, 1500));
    return () => { over = true; clearTimeout(cap); };
  }, [done, wall, since]);
  return (
    <button className="boot" onClick={done} aria-label="Skip start-up">
      <span className="boot-mark">ShlokOS</span>
      <span className="boot-bar"><span style={{ animationDelay: `${-Math.round(since)}ms` }} /></span>
    </button>
  );
}

/* ---------- menu bar ---------- */
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id); }, []);
  return <span>{now.toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "2-digit" })} Boston</span>;
}
function MenuBar({ active, open, restart, search }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const off = (e) => { if (!e.target.closest(".os-menu")) setMenu(false); };
    const esc = (e) => e.key === "Escape" && setMenu(false);
    addEventListener("pointerdown", off); addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", off); removeEventListener("keydown", esc); };
  }, [menu]);
  const item = (label, fn) => <li><button onClick={() => { setMenu(false); fn(); }}>{label}</button></li>;
  return (
    <header className="bar">
      <div className="os-menu">
        <button className="logo" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu(!menu)}>ShlokOS</button>
        {menu && (
          <ul className="drop">
            {item("About Shlok", () => open("about"))}
            {item(<>Search <kbd>{MOD}K</kbd></>, search)}
            {item(<>Keyboard shortcuts <kbd>?</kbd></>, () => open("keys"))}
            {item("Simple version", () => location.assign(SIMPLE))}
            {item("Restart", restart)}
          </ul>
        )}
      </div>
      <b className="active-app">{active ? APPS[active].title : "Desktop"}</b>
      <span className="bar-right">
        <a className="bar-pill" href={SIMPLE}>Simple version</a>
        <button className="bar-search" onClick={search} aria-label={`Search (${MOD}K)`}><Glyph id="search" size={15} /></button>
        <Clock />
      </span>
    </header>
  );
}

/* ---------- windows ---------- */
function Win({ w, app, focus, close, minimize, update, onZone, wallpaper, children }) {
  const ref = useRef(null);
  const latest = useRef(focus);
  useLayoutEffect(() => { latest.current = focus; });
  useEffect(() => {
    const el = ref.current;
    // leave focus where an app's own autoFocus put it (the terminal prompt). The window open at launch takes no
    // focus, so a keyboard's first Tab reaches the skip link and the menu bar rather than About's buttons.
    if (!w.quiet && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    // native, in the capture phase: apps that redraw their own DOM on pointerdown
    // (the forecaster) detach the target before React could see the event
    const on = () => latest.current();
    el.addEventListener("pointerdown", on, true);
    return () => el.removeEventListener("pointerdown", on, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // windows that hold a fixed page (About) take the height of their content, whatever the browser's font metrics
  useLayoutEffect(() => {
    if (!app.autoHeight) return;
    const el = ref.current, body = el.querySelector(".content")?.firstElementChild;
    if (!body) return;
    const h = Math.min(body.offsetHeight + (el.offsetHeight - el.querySelector(".content").clientHeight), innerHeight - BAR - DOCK_H - 16);
    if (Math.abs(h - w.h) > 1) update({ h, y: Math.max(BAR + 12, Math.round(w.y + (w.h - h) / 2)) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = (e, mode) => {
    if (e.button !== 0 || w.max) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, o = { ...w };
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    let zone = null, moved = false;
    const mv = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === "size") return update({ w: Math.max(360, o.w + dx), h: Math.max(240, o.h + dy), snap: null });
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved && o.snap) {
        // pulling a snapped window off its edge gives it back its old size, under the pointer
        const f = (sx - o.x) / o.w;
        Object.assign(o, o.restore, { x: sx - f * o.restore.w, snap: null });
      }
      moved = true;
      update({ x: Math.min(innerWidth - 80, Math.max(80 - o.w, o.x + dx)), y: Math.min(innerHeight - DOCK_H - 30, Math.max(BAR + 4, o.y + dy)), w: o.w, h: o.h, snap: null });
      const z = ev.clientX <= EDGE ? "left" : ev.clientX >= innerWidth - EDGE ? "right" : ev.clientY <= BAR + 2 ? "max" : null;
      if (z !== zone) { zone = z; onZone(z); }
    };
    const up = () => {
      el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      if (zone === "max") update({ max: true });
      else if (zone) update({ ...snapRect(zone), snap: zone, restore: { w: o.w, h: o.h } });
      if (zone) onZone(null);
    };
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up);
  };
  const style = w.max ? { left: 8, top: BAR + 8, width: innerWidth - 16, height: innerHeight - BAR - DOCK_H - 16, zIndex: w.z }
    : { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z };
  return (
    <section ref={ref} className={`win ${w.top ? "is-top" : ""} ${w.going ? "is-going" : ""} ${w.snapped ? "is-snapped" : ""}`} style={style} role="dialog" aria-label={app.title}
      tabIndex={-1} hidden={w.min} onAnimationEnd={(e) => { if (e.animationName === "to-dock") update({ min: true, going: false }); }}>
      <div className="title" onPointerDown={(e) => drag(e, "move")} onDoubleClick={() => update({ max: !w.max })}>
        <span className="title-name"><AppIcon id={app.id} size={16} wallpaper={wallpaper} />{app.title}</span>
        <span className="ctl" onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={minimize} aria-label={`Minimize ${app.title}`} title={`Minimise (${keyFor("min").show})`} aria-keyshortcuts={keyFor("min").aria}><svg viewBox="0 0 12 12"><path d="M2.5 6h7" /></svg></button>
          <button onClick={() => update({ max: !w.max })} aria-label={w.max ? `Restore ${app.title}` : `Maximize ${app.title}`} title={w.max ? `Restore (${keyFor("restore").show})` : `Fill the screen (${keyFor("max").show})`} aria-keyshortcuts={keyFor(w.max ? "restore" : "max").aria}><svg viewBox="0 0 12 12"><path d="M2.5 2.5h7v7h-7z" /></svg></button>
          <button className="x" onClick={close} aria-label={`Close ${app.title}`} title={`Close (${keyFor("close").show})`} aria-keyshortcuts={keyFor("close").aria}><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" /></svg></button>
        </span>
      </div>
      <div className="content">{children}</div>
      {!w.max && <span className="grip" title="Drag to resize" onPointerDown={(e) => drag(e, "size")} aria-hidden="true" />}
    </section>
  );
}

/* ---------- the desktop ---------- */
function Desktop({ wallpaper, setWallpaper, restart }) {
  const [wins, setWins] = useState([]);
  const [zone, setZone] = useState(null);
  const [spot, setSpot] = useState(false);
  const [ctx, setCtx] = useState(null);
  const toggleSpot = useCallback(() => setSpot((v) => !v), []);
  useSpotKey(toggleSpot);
  const z = useRef(10);
  const top = wins.filter((w) => !w.min && !w.going).sort((a, b) => b.z - a.z)[0];
  const open = useCallback((id, { at, width, props, quiet } = {}) => {
    setWins((ws) => {
      const has = ws.find((w) => w.id === id);
      z.current += 1;
      if (has) return ws.map((w) => (w.id === id ? { ...w, min: false, going: false, z: z.current, ...(props && { props }) } : w));
      const a = APPS[id], n = ws.length;
      const W = Math.min(width || a.w, innerWidth - 40), H = Math.min(a.h, innerHeight - BAR - DOCK_H - 30);
      const x = at ? at(W, H).x : Math.max(16, (innerWidth - W) / 2 + (n % 5) * 28 - 56);
      const y = at ? at(W, H).y : Math.max(BAR + 12, (innerHeight - DOCK_H - H) / 2 + (n % 5) * 24 - 30);
      return [...ws, { id, x, y, w: W, h: H, z: z.current, min: false, max: false, props, quiet }];
    });
  }, []);
  // first screen: the forecaster already running, with About on top of it
  useEffect(() => {
    // launch with About alone, centred above the dock
    open("about", { quiet: true, at: (W, H) => ({ x: Math.round((innerWidth - W) / 2), y: Math.max(BAR + 12, Math.round((innerHeight - DOCK_H - H + BAR) / 2)) }) });
  }, [open]);
  const set = (id, patch) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  // Clicks inside an embedded site never reach this page; the page losing focus to an iframe is the signal.
  // This page sees no pointer events over a cross-origin frame, so the test is where the pointer was last seen
  // here: a person clicking in had to cross the frame's edge (or pressed Tab). Then bring its window forward.
  // Otherwise the embedded site grabbed focus on load, which would swallow every shortcut: take it back.
  useEffect(() => {
    let tabAt = 0, last = null, px = -1e4, py = -1e4;
    const kd = (e) => { if (e.key === "Tab") tabAt = performance.now(); };
    const pm = (e) => { px = e.clientX; py = e.clientY; };
    const fin = (e) => { if (e.target.tagName !== "IFRAME") last = e.target; };
    const blur = () => setTimeout(() => {
      const f = document.activeElement;
      const win = f?.tagName === "IFRAME" && f.closest(".win");
      if (!win) return;
      const r = f.getBoundingClientRect(), M = 120;
      const near = px > r.left - M && px < r.right + M && py > r.top - M && py < r.bottom + M;
      if (near || performance.now() - tabAt < 600) win.dispatchEvent(new PointerEvent("pointerdown"));
      else (last?.isConnected ? last : win).focus({ preventScroll: true });
    });
    addEventListener("keydown", kd, true); addEventListener("pointermove", pm, true); addEventListener("focusin", fin); addEventListener("blur", blur);
    return () => { removeEventListener("keydown", kd, true); removeEventListener("pointermove", pm, true); removeEventListener("focusin", fin); removeEventListener("blur", blur); };
  }, []);
  // keep every window reachable when the browser window shrinks
  const [, setVp] = useState(0);
  useEffect(() => {
    const fit = () => {
      setVp((v) => v + 1);
      setWins((ws) => ws.map((w) => {
        if (w.snap) return { ...w, ...snapRect(w.snap) };
        const W = Math.min(w.w, innerWidth - 16), H = Math.min(w.h, innerHeight - BAR - DOCK_H - 16);
        return { ...w, w: W, h: H, x: Math.min(Math.max(8, w.x), innerWidth - W - 8), y: Math.min(Math.max(BAR + 4, w.y), innerHeight - DOCK_H - H) };
      }));
    };
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  const focus = (id) => { if (top?.id !== id) { z.current += 1; set(id, { z: z.current }); } };
  // a window shortcut, applied to the front window (or the front one that isn't `skip`)
  const act = useCallback((kind, skip) => {
    dispatchEvent(new CustomEvent("os-shortcut", { detail: kind }));
    setWins((ws) => {
      const shown = ws.filter((w) => !w.min && !w.going && w.id !== skip).sort((a, b) => b.z - a.z);
      const t = shown[0];
      if (!t) return ws;
      if (kind === "close") return ws.filter((w) => w.id !== t.id);
      if (kind === "next") {
        if (shown.length < 2 && !skip) return ws;
        z.current += 1;
        const back = shown[shown.length - 1];
        return ws.map((w) => (w.id === back.id ? { ...w, z: z.current } : w));
      }
      const r = t.restore ?? { w: t.w, h: t.h };
      const patch = kind === "min" ? (calm() ? { min: true } : { going: true })
        : kind === "max" ? { max: true }
        : kind === "restore" ? (t.max ? { max: false } : t.snap ? { ...r, snap: null, x: Math.round((innerWidth - r.w) / 2), y: Math.max(BAR + 12, Math.round((innerHeight - DOCK_H - r.h) / 2)) } : {})
        : { ...snapRect(kind), snap: kind, max: false, restore: r };
      return ws.map((w) => (w.id === t.id ? { ...w, ...patch } : w));
    });
  }, []);
  useEffect(() => {
    const k = (e) => {
      const typing = e.target.closest?.("input, textarea, [contenteditable]");
      if (e.key === "?" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); return open("keys"); }
      if (!e.altKey || e.metaKey || e.ctrlKey) return;
      const s = SHORTCUTS.find((x) => x.code === e.code);
      // in a text field, Option/Alt + arrows still move the caret by word
      if (!s || (typing && e.code.startsWith("Arrow"))) return;
      e.preventDefault();
      act(s.act);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [act, open]);
  // right-click on the bare desktop (not on a window, the dock or the bar)
  const onCtx = (e) => {
    if (e.target.closest(".win, .dock, .bar, .ctx, .spot-scrim, .note")) return;
    e.preventDefault();
    setCtx({ x: Math.min(e.clientX, innerWidth - 250), y: Math.min(e.clientY, innerHeight - 330) });
  };
  return (
    <div className="desk" style={{ "--wall": `url(${wallpaper})` }} onContextMenu={onCtx}>
      <Skip />
      <MenuBar active={top?.id} open={open} restart={restart} search={toggleSpot} />
      <ul className="icons" aria-label="Desktop">
        {FOLDER_NAMES.map((f) => (
          <li key={f}><button onClick={() => open("files", { props: { start: f } })} aria-label={`${f} folder`}><span className="icon-tile is-folder"><Glyph id="files" size={26} /></span><span className="icon-label">{f}</span></button></li>
        ))}
        <li><button onClick={() => open("resume")}><span className="icon-tile"><Glyph id="resume" size={26} /></span><span className="icon-label">Resume.pdf</span></button></li>
      </ul>
      <Note search={() => setSpot(true)} open={open} />
      {zone && <div className="snap-ghost" style={(({ x, y, w, h }) => ({ left: x, top: y, width: w, height: h }))(snapRect(zone))} aria-hidden="true" />}
      {wins.map((w) => {
        const a = APPS[w.id], C = a.C;
        return (
          <Win key={w.id} w={{ ...w, top: top?.id === w.id, snapped: !!w.snap }} app={{ ...a, id: w.id }} wallpaper={wallpaper} focus={() => focus(w.id)} update={(p) => set(w.id, p)} onZone={setZone}
            close={() => setWins((ws) => ws.filter((x) => x.id !== w.id))} minimize={() => set(w.id, calm() ? { min: true } : { going: true })}>
            <C key={JSON.stringify(w.props ?? null)} {...w.props} open={open} setWallpaper={setWallpaper} wallpaper={wallpaper} act={act}
              behind={w.id === "keys" ? APPS[wins.filter((x) => !x.min && !x.going && x.id !== "keys").sort((a, b) => b.z - a.z)[0]?.id]?.title : undefined} />
          </Win>
        );
      })}
      <nav className="dock" aria-label="Apps">
        {DOCK.map((id) => {
          const running = wins.some((w) => w.id === id);
          return (
            <button key={id} onClick={() => open(id)} aria-label={`${APPS[id].title}${running ? ", open" : ""}`} className={running ? "is-running" : ""}>
              <span className="icon-tile"><AppIcon id={id} size={52} wallpaper={wallpaper} /></span>
              <span className="tip" aria-hidden="true">{APPS[id].title}</span>
            </button>
          );
        })}
      </nav>
      {ctx && <DeskMenu at={ctx} close={() => setCtx(null)} open={open} search={() => setSpot(true)} wallpaper={wallpaper} setWallpaper={setWallpaper} />}
      {spot && <Spotlight close={() => setSpot(false)} open={open} setWallpaper={setWallpaper} restart={restart} />}
    </div>
  );
}

/* ---------- the welcome note: a sticky note in the top-right corner, on the desktop layer under the windows ---------- */
/* drag it anywhere; closing it is the one-click alternative to dragging it out of the way, until the next page load */
function Note({ search, open }) {
  const [closed, setClosed] = useState(false);
  const [at, setAt] = useState(null); // null: its place in the corner, from the stylesheet
  const [held, setHeld] = useState(false);
  const ref = useRef(null);
  const clamp = useCallback(({ x, y }) => {
    const el = ref.current;
    return { x: Math.min(Math.max(8, x), innerWidth - el.offsetWidth - 8), y: Math.min(Math.max(BAR + 8, y), innerHeight - DOCK_H - el.offsetHeight) };
  }, []);
  useEffect(() => {
    const fit = () => setAt((p) => p && clamp(p));
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [clamp]);
  if (closed) return null;
  const grab = (e) => {
    if (e.button !== 0 || e.target.closest("a, button")) return;
    e.preventDefault();
    const el = ref.current, sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    el.setPointerCapture(e.pointerId);
    setHeld(true);
    const mv = (ev) => setAt(clamp({ x: ox + ev.clientX - sx, y: oy + ev.clientY - sy }));
    const up = () => { setHeld(false); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  return (
    <aside ref={ref} className={`note ${held ? "is-held" : ""}`} aria-labelledby="note-h" onPointerDown={grab}
      style={at ? { left: at.x, top: at.y, right: "auto" } : undefined}>
      <h2 id="note-h">Hi, thanks for stopping by</h2>
      <p>This is my portfolio, built as a small desktop. My projects, experience and research are in the folders on the left, and each app in the dock runs my real work.</p>
      <p><button className="note-k" onClick={search}>{MOD}K</button> searches everything, and <button className="note-k" onClick={() => open("keys")}>?</button> lists the window shortcuts. Drag the windows around, and this note too.</p>
      <p className="note-q">Rather just read?</p>
      <a className="note-go" href={SIMPLE}>The simple version<span aria-hidden="true">›</span></a>
      <p className="note-sign">Shlok</p>
      <button className="note-x" onClick={() => setClosed(true)} aria-label="Close the welcome note" title="Close"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg></button>
    </aside>
  );
}

/* ---------- right-click menu on the desktop ---------- */
function DeskMenu({ at, close, open, search, wallpaper, setWallpaper }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector("button")?.focus();
    const off = (e) => { if (!e.target.closest(".ctx")) close(); };
    const key = (e) => {
      if (e.key === "Escape") return close();
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const bs = [...ref.current.querySelectorAll("button")], i = bs.indexOf(document.activeElement);
      bs[(i + (e.key === "ArrowDown" ? 1 : bs.length - 1)) % bs.length].focus();
    };
    addEventListener("pointerdown", off); addEventListener("keydown", key); addEventListener("blur", close);
    return () => { removeEventListener("pointerdown", off); removeEventListener("keydown", key); removeEventListener("blur", close); };
  }, [close]);
  const act = (fn) => () => { close(); fn(); };
  return (
    <div ref={ref} className="ctx" role="menu" aria-label="Desktop" style={{ left: at.x, top: at.y }}>
      <button role="menuitem" onClick={act(search)}>Search<kbd>{MOD}K</kbd></button>
      <button role="menuitem" onClick={act(() => open("keys"))}>Keyboard shortcuts<kbd>?</kbd></button>
      <button role="menuitem" onClick={act(() => open("terminal"))}>Open Terminal</button>
      <button role="menuitem" onClick={act(() => open("about"))}>About Shlok</button>
      <button role="menuitem" onClick={act(() => location.assign(SIMPLE))}>Simple version</button>
      <p className="ctx-h">Wallpaper</p>
      <div className="ctx-walls">
        {WALL_LIST.map((w) => (
          <button key={w.wall} role="menuitemradio" aria-checked={wallpaper === w.wall} aria-label={w.caption} title={w.caption} onClick={act(() => setWallpaper(w.wall))}>
            <img src={w.thumb} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- phone: a home screen, apps open full screen ---------- */
function Phone({ wallpaper, setWallpaper }) {
  const [app, setApp] = useState(null);
  const [props, setProps] = useState(null);
  const [spot, setSpot] = useState(false);
  const toggleSpot = useCallback(() => setSpot((v) => !v), []);
  useSpotKey(toggleSpot);
  const open = useCallback((id, o) => { setApp(id); setProps(o?.props ?? null); }, []);
  const A = app && APPS[app];
  return (
    <div className="phone" style={{ "--wall": `url(${phoneWall(wallpaper)})` }}>
      {!A && <Skip />}
      <header className="p-bar"><Clock /></header>
      {!A ? (
        <main className="home">
          <h1>Shlok Patel</h1>
          <button className="p-search" onClick={() => setSpot(true)}><Glyph id="search" size={17} />Search projects, roles, or an S&amp;P 500 level</button>
          <ul className="grid">
            {FOLDER_NAMES.map((f) => (
              <li key={f}><button onClick={() => open("files", { props: { start: f } })} aria-label={`${f} folder`}><span className="icon-tile is-folder"><Glyph id="files" size={28} /></span><span>{f}</span></button></li>
            ))}
            {[...DOCK.filter((id) => id !== "files"), "resume"].map((id) => (
              <li key={id}><button onClick={() => open(id)}><span className="icon-tile"><AppIcon id={id} size={60} wallpaper={wallpaper} /></span><span>{APPS[id].title.replace("About Shlok", "About")}</span></button></li>
            ))}
          </ul>
          <a className="p-simple" href={SIMPLE}><span><b>Rather just read?</b>The simple one-page portfolio</span><span aria-hidden="true">›</span></a>
        </main>
      ) : (
        <section className="sheet" role="dialog" aria-label={A.title}>
          <div className="sheet-bar"><button className="back" onClick={() => setApp(null)}>‹ Home</button><b>{A.title}</b><span /></div>
          <div className="content"><A.C key={JSON.stringify(props)} {...props} open={open} wallpaper={wallpaper} setWallpaper={(w) => { setWallpaper(w); setApp(null); }} /></div>
        </section>
      )}
      {spot && <Spotlight close={() => setSpot(false)} open={open} setWallpaper={setWallpaper} />}
    </div>
  );
}

function OS() {
  const [booted, setBooted] = useState(() => sessionStorage.getItem("shlokos-booted") === "1");
  const [wallpaper, setWall] = useState(() => {
    // every launch starts on the forest; a choice lasts only for this visit (and Restart is a new launch)
    localStorage.removeItem("shlokos-wall"); // older builds kept the choice forever
    const w = sessionStorage.getItem("shlokos-wall");
    return Object.values(WALLS).includes(w) ? w : DEFAULT_WALL;
  });
  const [gen, setGen] = useState(0);
  const phone = usePhone();
  const done = useCallback(() => { sessionStorage.setItem("shlokos-booted", "1"); setBooted(true); }, []);
  const setWallpaper = (w) => { sessionStorage.setItem("shlokos-wall", w); setWall(w); };
  const restart = () => { for (const k of ["shlokos-booted", "shlokos-wall"]) sessionStorage.removeItem(k); setWall(DEFAULT_WALL); setBooted(false); setGen((g) => g + 1); };
  if (!booted) return <Boot done={done} first={gen === 0} wall={phone ? phoneWall(wallpaper) : wallpaper} />;
  return phone ? <Phone key={gen} wallpaper={wallpaper} setWallpaper={setWallpaper} /> : <Desktop key={gen} wallpaper={wallpaper} setWallpaper={setWallpaper} restart={restart} />;
}

createRoot(document.getElementById("root")).render(<StrictMode><OS /></StrictMode>);
