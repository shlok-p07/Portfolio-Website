/* Spotlight: one search box over every app, project, role, paper, wallpaper and action.
   Type a level such as 7000 and LevelEdge answers inline, from the same run the forecaster uses. */
import { useEffect, useMemo, useRef, useState } from "react";
import { APPS, AppIcon, FOLDERS, Glyph, MAIL, SIMPLE, WALL_LIST } from "./apps.jsx";
import { getOutlook, model, fmt, day } from "./forecast.js";

function index({ open, setWallpaper, restart }) {
  const items = [];
  const add = (group, label, sub, glyph, run, words = "", app) => items.push({ group, label, sub, glyph, run, app, hay: `${label} ${sub} ${words}`.toLowerCase() });
  for (const [id, a] of Object.entries(APPS)) if (!(a.desktopOnly && matchMedia("(max-width: 760px)").matches)) add("Apps", a.title, "Open", a.glyph, () => open(id), id, id);
  // a role is found by the name of what was built in it too ("nuhire", "sga website")
  const built = Object.fromEntries(FOLDERS.Projects.filter((x) => x.fromRole).map((x) => [x.item.org, x.label]));
  // each folder by name, so "projects" or "experience" finds the folder as well as what is in it
  for (const folder of Object.keys(FOLDERS)) add("Folders", folder, "Folder in Files", "files", () => open("files", { props: { start: folder } }), "folder files");
  for (const [folder, list] of Object.entries(FOLDERS)) for (const x of list) {
    if (x.href) { // the Code folder: straight to the repository (or an email for a private one)
      add("Code", x.label, x.sub, x.request ? "mail" : "code", () => (x.request ? location.assign(x.href) : window.open(x.href, "_blank", "noopener")), "code repo repository github source");
      continue;
    }
    if (x.fromRole) continue; // also in Experience, where search finds it
    const it = x.item;
    add(folder, x.label, x.sub || "", folder === "Projects" ? "files" : "resume", () => open("files", { props: { start: folder, pick: x.key } }),
      [folder, it.title, it.role, it.org, built[it.org], built[it.org]?.replace(/\s/g, ""), it.stack, it.overview, it.summary].filter(Boolean).join(" "));
  }
  for (const w of WALL_LIST) add("Wallpaper", w.caption, "Set as wallpaper", "wall", () => setWallpaper(w.wall), "wallpaper background photo");
  add("Actions", "Email Shlok", MAIL.value, "mail", () => location.assign(MAIL.href), "contact mail hire");
  add("Actions", "Copy email address", MAIL.value, "copy", () => navigator.clipboard?.writeText(MAIL.value), "contact mail clipboard");
  add("Actions", "Simple version", "The plain one-page portfolio", "simple", () => location.assign(SIMPLE), "portfolio website plain read classic");
  if (restart) add("Actions", "Restart", "Start ShlokOS again", "about", restart, "reboot reset");
  return items;
}

export function Spotlight({ close, open, setWallpaper, restart }) {
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const [o, setO] = useState(null);
  const input = useRef(null), list = useRef(null);
  const all = useMemo(() => index({ open, setWallpaper, restart }), [open, setWallpaper, restart]);
  useEffect(() => { input.current?.focus(); getOutlook().then(setO); }, []);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const out = [];
    // a number in the index's range is a question for LevelEdge
    const n = Number(t.replace(/[$,\s]/g, ""));
    if (o && /^\$?[\d,\s]{4,7}$/.test(t) && n > o.d.spot * 0.5 && n < o.d.spot * 1.5) {
      const { fan, dateAfter, pAbove } = model(o.d), f = fan.find((x) => x.step === 21);
      out.push({ group: "LevelEdge", glyph: "forecast", label: `${pAbove(f, n)} chance the S&P 500 closes above ${fmt(n)}`, sub: `on ${day(dateAfter(21), true)}, from the ${day(new Date(o.d.as_of_close + "T00:00:00Z"))} run. Open the forecaster at ${fmt(n)}`, run: () => open("forecast", { props: { level: n } }) });
    } else if (o && /^(s&?p|spx|spy|market|forecast)/.test(t)) {
      out.push({ group: "LevelEdge", glyph: "forecast", label: `S&P 500 closed at ${fmt(o.d.spot)}`, sub: "Type a level, such as " + fmt(Math.round(o.d.spot / 250) * 250 + 250) + ", to ask about it", run: () => open("forecast") });
    }
    if (!t) return [...out, ...all.filter((x) => x.group === "Apps" || x.label === "Simple version")];
    const words = t.split(/\s+/);
    const scored = all.map((x) => {
      const l = x.label.toLowerCase();
      if (!words.every((w) => x.hay.includes(w))) return null;
      return { x, s: l.startsWith(t) ? 0 : l.includes(t) ? 1 : 2 };
    }).filter(Boolean).sort((a, b) => a.s - b.s);
    return [...out, ...scored.map((r) => r.x)].slice(0, 9);
  }, [q, o, all, open]);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [at]);

  const go = (r) => { if (!r) return; close(); r.run(); };
  const key = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(results.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[at]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
  };
  return (
    <div className="spot-scrim" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="spot" role="dialog" aria-modal="true" aria-label="Search ShlokOS">
        <div className="spot-in">
          <Glyph id="search" size={20} />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={key} placeholder="Search apps, projects, roles, or type an S&P 500 level"
            role="combobox" aria-expanded="true" aria-controls="spot-list" aria-activedescendant={results[at] ? `spot-${at}` : undefined}
            aria-autocomplete="list" spellCheck="false" autoComplete="off" />
          <kbd>esc</kbd>
        </div>
        {results.length > 0 ? (
          <ul id="spot-list" ref={list} role="listbox" aria-label="Results">
            {results.map((r, i) => (
              <li key={r.group + r.label} id={`spot-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(r)}>
                <span className={`spot-ic ${r.app ? "is-app" : ""}`}>{r.app ? <AppIcon id={r.app} size={32} /> : <Glyph id={r.glyph} size={17} />}</span>
                <span className="spot-t"><b>{r.label}</b><span>{r.sub}</span></span>
                <span className="spot-g">{r.group}</span>
              </li>
            ))}
          </ul>
        ) : <p className="spot-none">Nothing called “{q}”. Try a project name, a company, or a number like 7000.</p>}
      </div>
    </div>
  );
}
