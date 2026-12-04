import { useEffect, useRef, useState } from "react";
import { PROJECTS, EXPERIENCE, EXPERIENCE_ALSO, RESEARCH, PROFILE, CONTACT, TOOLKIT } from "../src/content.js";
import { PHOTOS } from "./photos.js";
import { SHORT, RESEARCH_SHORT, BUILT } from "./copy.js";
import { CUE_LABELS, SCENARIOS } from "./data.js";
import { mountForecast, getOutlook, model, fmt, day } from "./forecast.js";

const name = (p) => SHORT[p.title]?.title || p.title;
const P = (t) => PROJECTS.find((p) => p.title === t);
export const MAIL = CONTACT[0];
/* the plain one-page portfolio (src/), for people who would rather read than poke around; ShlokOS is "/" */
export const SIMPLE = "/simple/";
export { PHOTOS };
/* full-size exports of the originals (metadata stripped); the other photos are web-sized and would blur */
export const WALLS = { "/life/forest.webp": "/wall/forest.webp", "/life/wing.webp": "/wall/wing.webp", "/life/boston-harbor.webp": "/wall/boston-harbor.webp", "/life/seattle.webp": "/wall/seattle.webp", "/life/rainier.webp": "/wall/rainier.webp" };
/* 450 px: twice the size About shows it, 15 KB where the original is 41 KB; index.html preloads it */
const FACE = "/os/headshot.webp";
export const DEFAULT_WALL = "/wall/forest.webp";
/* icon: a 128 px square crop for the Photos app icon (2 KB, where the thumbnail is 110 KB) */
export const WALL_LIST = Object.entries(WALLS).map(([src, wall]) => ({ wall, thumb: src, icon: wall.replace("/wall/", "/wall/icon/"), caption: PHOTOS.find((p) => p.src === src).caption }));
export const MOD = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl ";
/* window shortcuts: Option on a Mac, Alt elsewhere (the browser keeps ⌘W and Ctrl+W for its tabs).
   Matched on the physical key, because Option turns letters into symbols on a Mac. */
export const ALT = MOD === "⌘" ? "⌥" : "Alt ";
export const SHORTCUTS = [
  { act: "close", code: "KeyW", key: "W", label: "Close the window" },
  { act: "min", code: "KeyM", key: "M", label: "Minimise it to the dock" },
  { act: "max", code: "ArrowUp", key: "↑", label: "Fill the screen" },
  { act: "restore", code: "ArrowDown", key: "↓", label: "Restore its size" },
  { act: "left", code: "ArrowLeft", key: "←", label: "Snap to the left half" },
  { act: "right", code: "ArrowRight", key: "→", label: "Snap to the right half" },
  { act: "next", code: "Backquote", key: "`", label: "Bring the next window forward" },
];
export const keyFor = (act) => { const s = SHORTCUTS.find((x) => x.act === act); return { show: `${ALT}${s.key}`, aria: `Alt+${s.code.replace(/^Key/, "")}` }; };
export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(MAIL.value); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { location.assign(MAIL.href); } };
  return [copied, copy];
}

/* ---------- glyphs: one stroke family for every app ---------- */
const G = {
  about: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 3.9-5.5 7-5.5s5.8 1.9 7 5.5" /></>,
  forecast: <><path d="M3 18l5-6 4 3 4-7 5 4" /><path d="M3 21h18" /></>,
  phish: <><path d="M14 3v10a5 5 0 0 1-10 0v-2l3 2" /><circle cx="14" cy="3" r="0.6" /><path d="M17 8c2 1 3 3 3 5" /></>,
  dining: <><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" /><path d="M16 3c-2 1.5-2.5 4-2.5 6.5H17V21" /></>,
  files: <><path d="M3 6.5h6l2 2h10V19H3z" /></>,
  terminal: <><path d="M3 4h18v16H3z" /><path d="M7 9l3 3-3 3M12.5 15H17" /></>,
  photos: <><path d="M3 5h18v14H3z" /><path d="M3 16l5-5 4 4 3-3 6 6" /><circle cx="16" cy="9" r="1.6" /></>,
  resume: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  mail: <><path d="M3 6h18v12H3z" /><path d="M3 7l9 6 9-6" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5.5 5.5" /></>,
  simple: <><path d="M4 4h16v16H4z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  wall: <><path d="M3 5h18v14H3z" /><path d="M3 16l5-5 4 4 3-3 6 6" /></>,
  copy: <><path d="M8 8h12v12H8z" /><path d="M16 8V4H4v12h4" /></>,
  code: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" /></>,
  keys: <><path d="M3 6h18v12H3z" /><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" /></>,
};
export const Ext = () => <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 2h6v6M10 2L3 9" /></svg>;
export const Glyph = ({ id, size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{G[id]}</svg>
);
const Btn = ({ href, children, solid }) => <a className={`b ${solid ? "b-solid" : ""}`} href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noopener">{children}{href?.startsWith("http") && <Ext />}</a>;

/* ---------- About Shlok ---------- */
function About() {
  const [copied, copy] = useCopy();
  const rows = [
    ["Degree", `B.S. Computer Science and Business Administration (FinTech), Northeastern, ${PROFILE.graduation}`],
    ["Next", "Software engineering co-op, Travelers, January to May 2027"],
    ["GPA", PROFILE.gpa],
    ["Honors", PROFILE.honors],
    ["Languages", TOOLKIT[0].items.join(", ")],
    ["Open to", "Summer 2027 internships"],
    ["Email", <><a href={MAIL.href}>{MAIL.value}</a> <button className="mini" onClick={copy}>{copied ? "Copied" : "Copy"}</button></>],
  ];
  return (
    <div className="about">
      <img className="about-face" src={FACE} alt="Shlok Patel in a suit and tie" />
      <div className="about-main">
        <h1>Shlok Patel</h1>
        <dl className="spec">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="row">
          <Btn solid href="/Shlok_Patel_Resume.pdf">Resume</Btn>
          <Btn href={CONTACT[1].href}>LinkedIn</Btn>
          <Btn href={CONTACT[2].href}>GitHub</Btn>
        </p>
        <p className="hint">Press <kbd>{MOD}K</kbd> to find anything.</p>
      </div>
    </div>
  );
}

/* ---------- LevelEdge ---------- */
/* project details live in one place, Files; app windows link there instead of repeating them */
const More = ({ open, title }) => <button className="more" onClick={() => open("files", { props: { start: "Projects", pick: title } })}>Details<span aria-hidden="true"> ›</span></button>;
function Tabs({ tabs, children, more }) {
  const [t, setT] = useState(0);
  return (
    <div className="tabs-app">
      <div className="tabs">
        {tabs.length > 1 && <span role="tablist">{tabs.map((x, i) => <button key={x} role="tab" aria-selected={t === i} onClick={() => setT(i)}>{x}</button>)}</span>}
        {more}
      </div>
      <div className="tab-body">{children(t, setT)}</div>
    </div>
  );
}
function Forecast({ level }) {
  const ref = useRef(null);
  useEffect(() => { let off; mountForecast(ref.current, { level }).then((f) => (off = f)); return () => off?.(); }, [level]);
  return <div className="fc" ref={ref} />;
}
const Frame = ({ src, title }) => <iframe className="frame" src={src} title={title} loading="lazy" />;
function LevelEdge({ open, level }) {
  const p = P("LevelEdge");
  return (
    <Tabs tabs={["Forecaster", "Live dashboard"]} more={<More open={open} title="LevelEdge" />}>
      {(t) => t === 0 ? <Forecast level={level} /> : <Frame src={p.demo} title="LevelEdge live dashboard" />}
    </Tabs>
  );
}

/* ---------- PhishAware: the live site first; the quiz is optional ----------
   phish-aware.tech sends X-Frame-Options: DENY, so it cannot run inside a window like the others; it opens in a new tab. */
function PhishAware({ open }) {
  const p = P("PhishAware");
  return (
    <Tabs tabs={["Live site", "Quiz"]} more={<More open={open} title="PhishAware" />}>
      {(t, setT) => t === 1 ? <Phish /> : (
        <div className="ext">
          <img className="ext-shot" src={p.shot} alt={p.shotAlt} />
          <p className="lead">{SHORT[p.title]?.line}</p>
          <p className="row"><Btn solid href={p.demo}>Open {new URL(p.demo).host}</Btn><button className="b" onClick={() => setT(1)}>Try the quiz</button></p>
          <p className="ext-note">Opens in a new tab; the site does not allow being shown inside other pages.</p>
        </div>
      )}
    </Tabs>
  );
}

/* the optional quiz: PhishAware's library scenarios and grader */
function Phish() {
  // shuffled once per game, in a lazy initializer so rendering stays pure
  const [order] = useState(() => [...SCENARIOS.keys()].sort(() => Math.random() - 0.5));
  const [i, setI] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const [cues, setCues] = useState([]);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({ right: 0, cues: 0, total: 0 });
  const done = i >= order.length;
  const s = SCENARIOS[order[i]];
  const grade = () => {
    const truth = s.cues.map((c) => c.type);
    const caught = cues.filter((c) => truth.includes(c)), missed = truth.filter((c) => !cues.includes(c)), wrong = cues.filter((c) => !truth.includes(c));
    const right = verdict === s.isPhish;
    setResult({ right, caught, missed, wrong });
    setScore((x) => ({ right: x.right + right, cues: x.cues + caught.length, total: x.total + truth.length }));
  };
  const next = () => { setI(i + 1); setVerdict(null); setCues([]); setResult(null); };
  if (done) return (
    <div className="phish-end">
      <p className="big">{score.right}/{order.length}</p>
      <p>verdicts right, and {score.cues} of {score.total} red flags caught.</p>
      <p className="muted">These are PhishAware's own library scenarios, graded on its eight-cue taxonomy. The real product writes new ones for each person's role, across six channels.</p>
      <p className="row"><button className="b b-solid" onClick={() => { setI(0); setScore({ right: 0, cues: 0, total: 0 }); }}>Play again</button><Btn href={P("PhishAware").demo}>Open PhishAware</Btn></p>
    </div>
  );
  return (
    <div className="phish">
      <div className="phish-top"><span>Message {i + 1} of {order.length}</span><span>{score.right} right so far</span></div>
      <article className="msg">
        <p className="msg-from"><b>{s.sender.split(" <")[0]}</b> <span>&lt;{s.sender.split("<")[1]}</span></p>
        <h3>{s.subject}</h3>
        <p>{s.body}</p>
        {s.link && <p><span className="msg-link">{s.link}</span></p>}
      </article>
      {!result ? (
        <>
          <p className="q">Is it phishing?</p>
          <p className="row" role="radiogroup" aria-label="Verdict">
            <button className="b" role="radio" aria-checked={verdict === false} onClick={() => setVerdict(false)}>Looks safe</button>
            <button className="b" role="radio" aria-checked={verdict === true} onClick={() => setVerdict(true)}>Phishing</button>
          </p>
          {verdict && (
            <fieldset className="cues"><legend>Which red flags do you see?</legend>
              {Object.entries(CUE_LABELS).map(([id, label]) => (
                <label key={id}><input type="checkbox" checked={cues.includes(id)} onChange={(e) => setCues(e.target.checked ? [...cues, id] : cues.filter((c) => c !== id))} />{label}</label>
              ))}
            </fieldset>
          )}
          <p className="row"><button className="b b-solid" disabled={verdict === null} onClick={grade}>Submit</button></p>
        </>
      ) : (
        <div className="verdict" aria-live="polite">
          <p className={`v ${result.right ? "ok" : "no"}`}>{result.right ? "Correct." : "Not quite."} This one was {s.isPhish ? "phishing" : "safe"}.</p>
          {s.cues.map((c) => (
            <p key={c.type} className="cue"><b>{result.caught.includes(c.type) ? "Caught" : "Missed"}: {CUE_LABELS[c.type]}.</b> {c.explanation}</p>
          ))}
          {result.wrong.length > 0 && <p className="cue muted">Not in this one: {result.wrong.map((c) => CUE_LABELS[c]).join(", ")}.</p>}
          <p className="row"><button className="b b-solid" onClick={next} autoFocus>{i + 1 < order.length ? "Next message" : "See score"}</button></p>
        </div>
      )}
    </div>
  );
}

/* ---------- Dining (NURateOn, live) ---------- */
function Dining({ open }) {
  const p = P("NURateOn");
  return <Tabs tabs={["Live app"]} more={<><span className="tabs-label">Live at {new URL(p.demo).host}</span><More open={open} title="NURateOn" /></>}>{() => <Frame src={p.demo} title="NURateOn live app" />}</Tabs>;
}

/* ---------- Files ---------- */
function Detail({ item }) {
  const kind = item.role && item.org ? "role" : item.advisor ? "research" : "project";
  const title = kind === "role" ? `${item.role}, ${item.org}` : item.title;
  const list = item.highlights || item.points || item.work || [];
  return (
    <div className="detail">
      {item.shot && <img className="detail-shot" src={item.shot} alt={item.shotAlt} />}
      <p className="meta">{item.period}{item.location ? ` · ${item.location}` : ""}{item.venue ? ` · ${item.venue}` : ""}{item.advisor ? ` · with ${item.advisor}` : ""}</p>
      <h2>{title}</h2>
      <p className="lead">{item.overview || item.summary}</p>
      {list.length > 0 && <ul>{list.map((h) => <li key={h}>{h}</li>)}</ul>}
      {item.stack && <p className="stack">{item.stack}</p>}
      <p className="row">{item.demo && <Btn solid href={item.demo}>Live site</Btn>}{item.github && <Btn href={item.github}>Code</Btn>}
        {item.codeOnRequest && <a className="b" href={onRequest(item)}>Code on request</a>}</p>
    </div>
  );
}
const onRequest = (item) => `${MAIL.href}?subject=${encodeURIComponent(`${item.org || item.title} code`)}`;
const repoName = (url) => new URL(url).pathname.slice(1).replace(/\/$/, "");
/* every repository in one place: public ones open on GitHub, private ones by email */
const CODE = [
  ...PROJECTS.filter((p) => p.github).map((p) => ({ key: p.github, label: repoName(p.github), sub: name(p), href: p.github })),
  ...EXPERIENCE.filter((e) => e.github || e.codeOnRequest).map((e) => e.github
    ? { key: e.github, label: repoName(e.github), sub: `${e.org} · ${e.role}`, href: e.github }
    : { key: e.org + "-code", label: e.org, sub: `${e.role} · private repository, code on request`, href: onRequest(e), request: true }),
].filter((x, i, all) => all.findIndex((y) => y.key === x.key) === i);
export const FOLDERS = {
  // newest first, whether built on my own or inside a role (those carry fromRole, so search lists them once)
  Projects: [
    ...PROJECTS.map((p) => ({ key: p.title, label: name(p), sub: SHORT[p.title]?.line, icon: p.logo, item: p })),
    ...BUILT.map((b) => { const e = EXPERIENCE.find((x) => x.org === b.org); return { key: b.title, label: b.title, sub: b.line, icon: e.logo, item: e, fromRole: true }; }),
  ].sort((a, b) => (b.item.start || "").localeCompare(a.item.start || "")),
  Experience: EXPERIENCE.map((e) => ({ key: e.org + e.role, label: e.org, sub: `${e.role} · ${e.period}`, icon: e.logo, item: e })),
  Research: RESEARCH.map((r) => { const s = RESEARCH_SHORT.find((x) => r.title.startsWith(x.match)); return { key: r.title, label: s?.label || r.title, sub: `${s?.venue || ""} · ${r.period}`, item: r }; }),
  Code: CODE,
};
export { CODE };
export function Files({ start = "Projects", pick }) {
  const [f, setF] = useState(start);
  const [sel, setSel] = useState(pick ?? null);
  const entry = FOLDERS[f].find((x) => x.key === sel);
  return (
    <div className="files">
      <nav className="side" aria-label="Folders">
        {Object.keys(FOLDERS).map((k) => <button key={k} aria-current={f === k} onClick={() => { setF(k); setSel(null); }}><Glyph id="files" size={16} />{k}</button>)}
      </nav>
      {entry ? (
        <div className="pane"><button className="back" onClick={() => setSel(null)}>‹ {f}</button><Detail item={entry.item} />
          {f === "Experience" && <p className="also">Also: {EXPERIENCE_ALSO.join("; ")}.</p>}</div>
      ) : (
        <ul className="list">
          {FOLDERS[f].map((x) => {
            const inner = <>
              <span className="li-icon">{x.icon ? <img src={x.icon} alt="" /> : <Glyph id={x.href ? (x.request ? "mail" : "code") : "resume"} size={18} />}</span>
              <span className="li-text"><b>{x.label}</b><span>{x.sub}</span></span>
              <span className="chev" aria-hidden="true">{x.href ? (x.request ? "" : <Ext />) : "›"}</span>
            </>;
            return <li key={x.key}>{x.href
              ? <a href={x.href} target={x.request ? undefined : "_blank"} rel="noopener" aria-label={`${x.label}, ${x.request ? "email to ask for the code" : "opens on GitHub"}`}>{inner}</a>
              : <button onClick={() => setSel(x.key)}>{inner}</button>}</li>;
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Keyboard shortcuts ---------- */
/* Each row lights up when its keys are pressed anywhere on the desktop. Clicking a row does the same
   thing to the window behind this one, so it can be tried without a keyboard. */
function Shortcuts({ act, behind }) {
  const [hit, setHit] = useState(null);
  useEffect(() => {
    let t;
    const on = (e) => { setHit(e.detail); clearTimeout(t); t = setTimeout(() => setHit(null), 600); };
    addEventListener("os-shortcut", on);
    return () => { removeEventListener("os-shortcut", on); clearTimeout(t); };
  }, []);
  return (
    <div className="keys">
      <p className="keys-lead">{behind ? <>Press the keys, or click a row to try it on <b>{behind}</b>.</> : "Open another window, then press the keys or click a row to try them on it."}</p>
      <ul className="keys-list">
        {SHORTCUTS.map((s) => (
          <li key={s.act}><button className={hit === s.act ? "is-hit" : ""} disabled={!behind} onClick={() => act(s.act, "keys")}>
            <kbd>{ALT}{s.key}</kbd><span>{s.label}</span>
          </button></li>
        ))}
        <li><span className="keys-row"><kbd>{MOD}K</kbd><span>Search everything</span></span></li>
        <li><span className="keys-row"><kbd>?</kbd><span>Show this list</span></span></li>
      </ul>
      <p className="keys-h">With the mouse</p>
      <ul className="keys-list is-mouse">
        <li><span className="keys-row"><span>Drag a title bar to a screen edge</span><span>Snap it</span></span></li>
        <li><span className="keys-row"><span>Double-click a title bar</span><span>Fill the screen</span></span></li>
        <li><span className="keys-row"><span>Drag the bottom-right corner</span><span>Resize it</span></span></li>
        <li><span className="keys-row"><span>Right-click the desktop</span><span>Change the wallpaper</span></span></li>
      </ul>
    </div>
  );
}

/* ---------- Terminal ---------- */
const APPS_FOR_CMD = ["about", "forecast", "phish", "dining", "files", "photos", "resume"];
function Terminal({ open }) {
  const [lines, setLines] = useState([{ t: "out", v: `ShlokOS terminal. Type help to see what it can do.` }]);
  const [v, setV] = useState("");
  const [hist, setHist] = useState([]);
  const [h, setH] = useState(-1);
  const end = useRef(null), input = useRef(null);
  // scroll only the terminal's own pane (braces matter: scrollIntoView can return a Promise)
  useEffect(() => { const box = end.current?.closest(".content"); if (box) box.scrollTop = box.scrollHeight; }, [lines]);
  const out = (...xs) => setLines((l) => [...l, ...xs.map((x) => ({ t: "out", v: x }))]);
  async function run(raw) {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    setLines((l) => [...l, { t: "in", v: raw }]);
    if (!cmd) return;
    switch (cmd.toLowerCase()) {
      case "help": return out("whoami      who this is", "ls          what is on this machine", "cat <name>  read a project, e.g. cat leveledge", "forecast    ask LevelEdge about the S&P 500, live", "open <app>  " + APPS_FOR_CMD.join(", "), "repos       every repository, with links", "contact     how to reach me", "clear       clear the screen");
      case "whoami": return out("shlok. CS and FinTech at Northeastern; software engineering co-op at Travelers from January 2027.");
      case "ls": return out(arg.startsWith("proj") ? PROJECTS.map((p) => name(p).toLowerCase().replace(/\s+/g, "-")).join("   ") : "projects/   experience/   research/   photos/   resume.pdf");
      case "cat": {
        const p = PROJECTS.find((x) => name(x).toLowerCase().replace(/\s+/g, "-").startsWith(arg.replace(/\s+/g, "-")) || x.title.toLowerCase().startsWith(arg));
        if (!arg || !p) return out(`cat: ${arg || "(nothing)"}: no such project. Try ls projects.`);
        return out(`${name(p)} · ${p.period}`, SHORT[p.title].line, ...SHORT[p.title].notes.map((n) => `  - ${n}`), p.demo ? `live: ${p.demo}` : `code: ${p.github}`);
      }
      case "forecast": {
        out("asking LevelEdge…");
        const { d, live } = await getOutlook();
        const { fan, dateAfter, pAbove } = model(d);
        const f = fan.find((x) => x.step === 21);
        return out(`S&P 500 closed at ${fmt(d.spot)} on ${day(new Date(d.as_of_close + "T00:00:00Z"))}.`, `${pAbove(f, d.spot)} chance it closes higher on ${day(dateAfter(21), true)}; 80% range ${fmt(f.q100)} to ${fmt(f.q900)}.`, live ? "(live from the API)" : "(saved run; the API was slow)", "open forecast to ask it anything.");
      }
      case "open": return APPS_FOR_CMD.includes(arg) ? (open(arg), out(`opening ${arg}`)) : out(`open: no app called ${arg || "(nothing)"}. Apps: ${APPS_FOR_CMD.join(", ")}`);
      case "repos": return out(...CODE.map((c) => `${c.label.padEnd(44)} ${c.request ? "on request: " + MAIL.value : c.href}`));
      case "contact": return out(`email     ${MAIL.value}`, `linkedin  ${CONTACT[1].href}`, `github    ${CONTACT[2].href}`);
      case "sudo": return arg.includes("hire") ? (out(`Permission granted. Opening a mail to ${MAIL.value}.`), location.assign(`${MAIL.href}?subject=${encodeURIComponent("Summer 2027")}`)) : out("sudo: nice try.");
      case "clear": return setLines([]);
      default: return out(`${cmd}: command not found. Type help.`);
    }
  }
  const onKey = (e) => {
    if (e.key === "Enter") { run(v); setHist([v, ...hist]); setH(-1); setV(""); }
    else if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(hist.length - 1, h + 1); if (hist[n] !== undefined) { setH(n); setV(hist[n]); } }
    else if (e.key === "ArrowDown") { e.preventDefault(); const n = h - 1; setH(Math.max(-1, n)); setV(n < 0 ? "" : hist[n]); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const all = ["help", "whoami", "ls", "cat", "forecast", "open", "repos", "contact", "clear"];
      const m = all.find((c) => c.startsWith(v)); if (m && v) setV(m + " ");
    }
  };
  return (
    <div className="term" onClick={() => input.current?.focus()}>
      {lines.map((l, i) => <p key={i} className={l.t}>{l.t === "in" ? <><span className="ps">shlok@os ~ %</span> {l.v}</> : l.v}</p>)}
      <p className="in live"><label className="ps" htmlFor="term-in">shlok@os ~ %</label>
        <input id="term-in" ref={input} value={v} onChange={(e) => setV(e.target.value)} onKeyDown={onKey} autoFocus spellCheck="false" autoComplete="off" autoCapitalize="off" aria-label="Terminal command" /></p>
      <span ref={end} />
    </div>
  );
}

/* ---------- Photos ---------- */
function Photos({ setWallpaper, wallpaper }) {
  const [i, setI] = useState(null);
  if (i !== null) {
    const p = PHOTOS[i];
    return (
      <div className="viewer">
        <div className="viewer-bar"><button className="back" onClick={() => setI(null)}>‹ All photos</button><span>{p.caption}</span>
          {WALLS[p.src] && (wallpaper === WALLS[p.src] ? <span className="now">Current wallpaper</span> : <button className="b" onClick={() => setWallpaper(WALLS[p.src])}>Set as wallpaper</button>)}</div>
        <img src={p.src} alt={p.alt} />
        <div className="viewer-nav"><button className="b" onClick={() => setI((i + PHOTOS.length - 1) % PHOTOS.length)} aria-label="Previous photo">‹</button><button className="b" onClick={() => setI((i + 1) % PHOTOS.length)} aria-label="Next photo">›</button></div>
      </div>
    );
  }
  return (
    <div className="photos">
      <p className="muted">I take these. The ones marked Wallpaper can go on the desktop.</p>
      <ul>{PHOTOS.map((p, k) => <li key={p.src}><button onClick={() => setI(k)} aria-label={`${p.caption}${WALLS[p.src] ? ", can be the wallpaper" : ""}`}><img src={p.src} alt="" />{WALLS[p.src] && <span className="wall-tag">Wallpaper</span>}</button></li>)}</ul>
    </div>
  );
}

/* ---------- Resume ---------- */
const Resume = () => (
  <div className="resume"><iframe src="/Shlok_Patel_Resume.pdf#view=FitH" title="Shlok Patel's resume" /><p className="row"><Btn solid href="/Shlok_Patel_Resume.pdf">Open the PDF</Btn></p></div>
);

/* app icons: the real thing where there is one (my photo, each project's logo, the current wallpaper) */
export function AppIcon({ id, size = 24, wallpaper }) {
  const a = APPS[id];
  const src = id === "photos" ? WALL_LIST.find((w) => w.wall === wallpaper)?.icon : a.icon;
  if (!src) return <Glyph id={a.glyph} size={size > 24 ? Math.round(size * 0.46) : size} />; // a line glyph on its tile, at the old size
  return <span className={`app-img ${a.fit === "contain" ? "is-contain" : ""}`} style={{ width: size, height: size }}><img src={src} alt="" /></span>;
}
export const APPS = {
  about: { title: "About Shlok", icon: FACE, glyph: "about", w: 760, h: 620, autoHeight: true, C: About },
  forecast: { title: "LevelEdge", icon: P("LevelEdge").logo, glyph: "forecast", w: 920, h: 600, C: LevelEdge },
  phish: { title: "PhishAware", icon: P("PhishAware").logo, glyph: "phish", w: 640, h: 640, C: PhishAware },
  dining: { title: "NURateOn", icon: P("NURateOn").logo, fit: "contain", glyph: "dining", w: 900, h: 620, C: Dining },
  files: { title: "Files", glyph: "files", w: 860, h: 560, C: Files },
  terminal: { title: "Terminal", glyph: "terminal", w: 660, h: 420, C: Terminal },
  photos: { title: "Photos", glyph: "photos", w: 820, h: 560, C: Photos },
  resume: { title: "Resume.pdf", glyph: "resume", w: 720, h: 680, C: Resume },
  keys: { title: "Keyboard shortcuts", glyph: "keys", w: 500, h: 560, autoHeight: true, desktopOnly: true, C: Shortcuts },
};
