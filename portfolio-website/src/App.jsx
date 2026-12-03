import { useEffect } from "react";
import { PROJECTS, EXPERIENCE, EXPERIENCE_ALSO, RESEARCH, TOOLKIT, PROFILE, PROOF, CONTACT } from "./content";
import Contours from "./components/Contours";
import About from "./components/About";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import ToolPill from "./components/ToolPill";
import Details from "./components/Details";
import Explorer from "./components/Explorer";

// Proof first: the work, then the person, then the reference lists.
const NAV = [
  ["work", "Projects"],
  ["experience", "Experience"],
  ["research", "Research"],
  ["about", "About me"],
  ["education", "Education"],
  ["toolkit", "Toolkit"],
  ["contact", "Contact"],
];

const link = (label) => CONTACT.find((c) => c.label === label).href;
const EMAIL = link("Email");
const RESUME = link("Resume");

const list = (v) => (v ? v.split(", ") : []);

/* Experience and Projects share one explorer; these shape each section's
   entries for it. */
const EXPERIENCE_ITEMS = EXPERIENCE.map((j) => ({
  key: `${j.role}-${j.org}`,
  group: j.group,
  title: j.role,
  org: j.org,
  period: j.period,
  where: [j.context ? `${j.org}, ${j.context}` : j.org, j.location].filter(Boolean).join(" · "),
  overview: j.overview,
  points: j.points,
  tools: list(j.stack),
  logo: j.logo,
  mark: j.mark,
  repo: j.github,
  links: [
    j.demo && { label: "Live site", href: j.demo },
    j.github && { label: "Source code", href: j.github, primary: true },
  ].filter(Boolean),
}));

const PROJECT_ITEMS = PROJECTS.map((p) => ({
  key: p.title,
  group: "all",
  title: p.title,
  org: p.client ? `Client: ${p.client}` : p.org,
  period: p.period,
  where: p.client ? `Client project for ${p.client}` : p.org,
  overview: p.overview,
  points: p.highlights,
  tools: [...list(p.stack), ...list(p.skills)],
  logo: p.logo,
  mark: p.mark,
  repo: p.github,
  links: [
    p.demo && { label: "Live demo", href: p.demo },
    p.github && { label: "Source code", href: p.github, primary: true },
  ].filter(Boolean),
}));

const newTab = (href) =>
  /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

/* One container for every band of the page, so all left edges line up. */
const Wrap = ({ children, className = "" }) => (
  <div className={`mx-auto w-full max-w-[76rem] px-5 sm:px-8 ${className}`}>{children}</div>
);

const TONES = {
  accent: "bg-cta text-on-cta",
  primary: "bg-ink text-paper",
  plain: "bg-paper text-ink",
};

const Button = ({ href, tone = "plain", children }) => (
  <a
    href={href}
    {...newTab(href)}
    className={`press inline-flex items-center border-2 border-ink px-5 py-3 text-[0.9375rem] font-bold no-underline ${TONES[tone]}`}
  >
    {children}
    {/\.pdf$/i.test(href) && <span className="sr-only"> (PDF)</span>}
    {newTab(href).target && <span className="sr-only"> (opens in a new tab)</span>}
  </a>
);

const Section = ({ id, title, tone = "bg-paper", dark, children }) => (
  <section id={id} className={`scroll-mt-16 border-b-2 border-ink py-20 sm:py-24 ${tone}`}>
    <Wrap>
      <h2
        data-reveal="wipe"
        className={`m-0 mb-12 border-b-2 pb-6 font-display text-[clamp(2.5rem,6vw,4.25rem)] leading-[0.95] font-semibold tracking-[-0.02em] ${
          dark ? "border-white" : "border-ink"
        }`}
      >
        <span className="wipe block">{title}</span>
      </h2>
      <div data-reveal style={{ "--i": 1 }}>
        {children}
      </div>
    </Wrap>
  </section>
);


const Points = ({ items }) => (
  <ul className="m-0 list-none p-0">
    {items.map((t, i) => (
      <li key={i} className="mt-3 flex gap-3 first:mt-0">
        <span aria-hidden="true" className="mt-[0.65em] size-1.5 shrink-0 bg-brand" />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

/* The single layout every details panel uses, top to bottom and always in
   this order: Organization and Dates, Overview, Highlights, Skills and tools,
   then any actions. Blocks are divided by hairlines. */
const Block = ({ title, children }) => (
  <section className="border-t border-ink/15 pt-5">
    <h4 className="m-0 mb-3 font-mono text-[0.75rem] font-bold text-ink/60">{title}</h4>
    {children}
  </section>
);

const KeyFacts = ({ rows }) => (
  <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4">
    {rows.map(([k, v]) => (
      <div key={k} className="min-w-0">
        <dt className="font-mono text-[0.6875rem] text-ink/55">{k}</dt>
        <dd className="m-0 mt-0.5 leading-snug font-medium">{v}</dd>
      </div>
    ))}
  </dl>
);

const Panel = ({ org, orgLabel = "Organization", dates, venue, overview, highlights, tools, actions }) => (
  <div className="flex flex-col gap-5">
    <KeyFacts
      rows={[
        [orgLabel, org],
        dates && ["Dates", dates],
        venue && ["Venue", venue],
      ].filter(Boolean)}
    />
    <Block title="Overview">
      <p className="m-0">{overview}</p>
    </Block>
    <Block title="Highlights">
      <Points items={highlights} />
    </Block>
    {tools.length > 0 && (
      <Block title="Skills and tools">
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {tools.map((t) => (
            <ToolPill key={t} name={t} />
          ))}
        </ul>
      </Block>
    )}
    {actions}
  </div>
);

/* The second study's design as a matrix of conditions: four assistants by
   four languages, each cell holding the three tasks. Setup, not results. */
const STUDY = {
  tools: ["Claude Code", "Copilot", "Cursor", "ChatGPT"],
  langs: ["Python", "Java", "Prolog", "TypeScript"],
  tasks: ["G", "D", "R"],
};
const StudyMatrix = () => (
  <figure
    className="m-0 w-full"
    role="img"
    aria-label="Study design: four AI assistants across four programming languages, each tested on generation, debugging and refactoring"
  >
    <div aria-hidden="true" className="grid grid-cols-[4.75rem_repeat(4,minmax(0,1fr))] gap-1.5 font-mono text-[0.6875rem]">
      <span />
      {STUDY.tools.map((t) => (
        <span key={t} className="truncate pb-1 text-center font-bold">
          {t}
        </span>
      ))}
      {STUDY.langs.map((l) => (
        <div key={l} className="contents">
          <span className="self-center font-bold">{l}</span>
          {STUDY.tools.map((t) => (
            <span key={t} className="flex justify-center gap-1 border border-ink/20 bg-paper py-1.5">
              {STUDY.tasks.map((k) => (
                <span key={k} className="grid size-[1.125rem] place-items-center bg-brand text-[0.5625rem] font-bold text-on-brand">
                  {k}
                </span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
    <figcaption aria-hidden="true" className="mt-3 font-mono text-[0.6875rem] text-ink/60">
      G generation, D debugging, R refactoring
    </figcaption>
  </figure>
);

/* The phishing study's training loop: scenarios arrive on six channels, the
   learner works through three steps, and the system adapts. Setup, not
   results, like the study matrix. */
const CHANNELS = ["Email", "SMS", "Voice", "QR", "Social", "Web"];
const STEPS = ["Classify", "Flag cues", "Confidence"];
const TrainingLoop = () => (
  <figure
    className="m-0 w-full"
    role="img"
    aria-label="Training loop: scenarios across six channels; learners classify each message, flag its red-flag cues and rate their confidence; the system then adapts practice to their weakest tactics"
  >
    <div aria-hidden="true" className="font-mono text-[0.6875rem]">
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {CHANNELS.map((c) => (
          <span key={c} className="border border-ink/20 bg-paper py-1.5 text-center font-bold">
            {c}
          </span>
        ))}
      </div>
      <div className="relative mt-3 grid grid-cols-3 gap-1.5 pr-7">
        {STEPS.map((s, i) => (
          <span key={s} className="border-2 border-ink bg-paper px-1.5 py-2 text-center font-bold">
            <span className="text-ink/60">{i + 1}</span> {s}
          </span>
        ))}
        <svg viewBox="0 0 24 64" className="absolute top-1/2 right-0 h-16 w-6" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 14H14V54H2" />
          <path d="M7 49 2 54l5 5" strokeLinecap="square" />
        </svg>
      </div>
      <div className="mt-6 mr-7 bg-brand px-3 py-2 text-center font-bold text-on-brand">
        Adapt: weakest tactics, spaced repetition
      </div>
    </div>
    <figcaption aria-hidden="true" className="mt-3 font-mono text-[0.6875rem] text-ink/60">
      Six channels, eight gradeable cues, one adaptive loop
    </figcaption>
  </figure>
);

/* AUROC on a fixed 0.65–0.80 axis, with the p-value printed beside it rather
   than hidden: the gain is suggestive, not significant. */
const AurocChart = () => {
  const x = (v) => ((v - 0.65) / 0.15) * 100;
  return (
    <figure className="m-0 w-full">
      <div className="relative mx-3 h-16">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 bg-brand"
          style={{ left: `${x(0.72)}%`, width: `${x(0.774) - x(0.72)}%` }}
        />
        {[
          [0.72, "bg-paper", "Baseline 0.720", "-top-1"],
          [0.774, "bg-brand", "Fused 0.774", "top-11"],
        ].map(([v, tone, label, at]) => (
          <div key={v} className="absolute top-1/2" style={{ left: `${x(v)}%` }}>
            <span className={`absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink ${tone}`} />
            <span className={`absolute -translate-x-1/2 -translate-y-8 font-mono text-[0.75rem] font-bold whitespace-nowrap ${at}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
      <div className="mx-3 mt-2 flex justify-between font-mono text-[0.6875rem] text-ink/60">
        <span>0.65</span>
        <span>AUROC</span>
        <span>0.80</span>
      </div>
    </figure>
  );
};

// Each research entry names its figure.
const VISUALS = { auroc: AurocChart, study: StudyMatrix, loop: TrainingLoop };
const ResearchVisual = ({ kind }) => {
  const Visual = VISUALS[kind];
  return <Visual />;
};

/* Scroll reveals: sections, headings and cards ease in as they enter the
   view. Only armed when motion is welcome, so without JavaScript, with
   reduced motion or before this runs, everything is simply visible. */
function useReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    root.classList.add("reveal-ready");
    return () => io.disconnect();
  }, []);
}

function App() {
  useReveal();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 bg-cta px-4 py-2 font-bold text-on-cta focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <SiteHeader name={PROFILE.name} nav={NAV} resume={RESUME} />

      <main id="main" tabIndex={-1} className="outline-none">
        <section className="relative overflow-hidden border-b-2 border-ink bg-paper text-ink">
          <Contours className="absolute inset-0 size-full" />
          <Wrap className="pointer-events-none relative grid items-center gap-14 py-16 sm:py-20 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-10 lg:min-h-[calc(100svh-4.25rem)] lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
            <div className="pointer-events-auto">
              <p
                className="rise m-0 inline-block border-2 border-ink bg-paper px-3 py-1 text-[0.9375rem] font-bold text-ink shadow-[3px_3px_0_0_var(--color-brand)]"
                style={{ "--i": 0 }}
              >
                Computer Science and FinTech, Northeastern University
              </p>
              <h1
                className="rise m-0 mt-6 font-display text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.92] font-semibold tracking-[-0.03em]"
                style={{ "--i": 1 }}
              >
                {PROFILE.name}
              </h1>
              <p
                className="rise m-0 mt-6 max-w-[38rem] text-[1.25rem] leading-[1.5] font-medium text-ink/80"
                style={{ "--i": 2 }}
              >
                {PROFILE.intro}
              </p>
              <ul className="rise m-0 mt-7 max-w-[40rem] list-none p-0" style={{ "--i": 3 }} aria-label="Selected results">
                {PROOF.map((p) => (
                  <li key={p.href} className="border-t border-ink/20 last:border-b">
                    <a href={p.href} {...newTab(p.href)} className="group flex flex-col gap-0.5 py-2.5 text-ink no-underline">
                      <span className="text-[1rem] leading-[1.45]">
                        <strong className="font-bold tabular-nums">{p.figure}</strong>{" "}
                        <span className="text-ink/80">{p.text}</span>
                      </span>
                      <span className="font-mono text-[0.75rem] font-bold text-ink/65 group-hover:text-ink group-hover:underline">
                        {p.source}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="rise mt-8 flex flex-wrap gap-4" style={{ "--i": 4 }}>
                <Button href={EMAIL} tone="accent">
                  Email me
                </Button>
                <Button href={RESUME}>Download resume</Button>
                <Button href={link("LinkedIn")}>LinkedIn</Button>
              </div>
            </div>

            <div className="drop pointer-events-auto relative mx-auto w-full max-w-[21rem] md:mx-0">
              <figure className="m-0 border-2 border-ink bg-[#fff] p-3 text-black shadow-[10px_10px_0_0_var(--color-brand)]">
                <img
                  src="/headshot.webp"
                  alt="Shlok Patel in a dark suit and tie"
                  width="740"
                  height="740"
                  className="block aspect-square w-full border-2 border-ink object-cover object-center"
                />
                <figcaption className="mt-3 flex justify-between font-mono text-[0.75rem] font-bold">
                  <span>Boston, MA</span>
                  <span>42.34° N, 71.09° W</span>
                </figcaption>
              </figure>
            </div>
          </Wrap>
        </section>







        <Section id="work" tone="bg-haze" title="Projects">
          <Explorer
            id="proj"
            label="Project type"
            groups={[["all", "Projects", "Projects"]]}
            items={PROJECT_ITEMS}
            pointsLabel="Technical details"
          />
        </Section>

        <Section id="experience" title="Experience">
          <Explorer
            id="exp"
            label="Experience type"
            groups={[
              ["professional", "Professional experience", "Professional"],
              ["student", "Student organizations", "Student orgs"],
            ]}
            items={EXPERIENCE_ITEMS}
            pointsLabel="Contributions"
          />
          <div className="mt-10 border-t-2 border-ink pt-6">
            <h3 className="m-0 font-mono text-[0.75rem] font-bold text-ink/65">Also</h3>
            <ul className="m-0 mt-3 max-w-[68ch] list-none p-0">
              {EXPERIENCE_ALSO.map((t) => (
                <li key={t} className="mt-2 flex gap-3 first:mt-0 text-[0.9375rem] text-ink/85">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-brand" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="research" tone="bg-haze" title="Research">
          <div className="flex flex-col gap-8">
            {RESEARCH.map((r, i) => (
              <article
                key={r.title}
                data-reveal
                style={{ "--i": i }}
                className="grid border-2 border-ink bg-paper shadow-hard lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
              >
                <div className="flex items-center border-b-2 border-ink bg-haze p-6 sm:p-8 lg:border-r-2 lg:border-b-0">
                  <ResearchVisual kind={r.visual} />
                </div>
                <div className="flex flex-col p-6 sm:p-8">
                  {r.venue && <p className="m-0 mb-3 font-mono text-[0.75rem] text-ink/60">{r.venue}</p>}
                  <h3 className="m-0 font-display text-[1.5rem] leading-[1.15] font-semibold">{r.title}</h3>
                  <p className="m-0 mt-2 text-[0.9375rem] text-ink/65">
                    {r.group}. Advised by {r.advisor}.
                  </p>
                  <div className="mt-auto pt-6">
                    <Details title={r.title} meta="Research">
                      <Panel
                        org={r.group}
                        venue={r.venue}
                        overview={r.summary}
                        highlights={r.work}
                        tools={list(r.stack)}
                      />
                    </Details>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="about" title="About me">
          <About />
        </Section>

        <Section id="education" tone="bg-haze" title="Education">
          <article className="grid grid-cols-2 gap-4 border-2 border-ink bg-paper p-6 shadow-hard sm:gap-6 sm:p-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.75fr)_minmax(0,0.75fr)] lg:items-center">
            <div className="col-span-2 lg:col-span-1">
              <h3 className="m-0 font-display text-[1.25rem] leading-[1.25] font-semibold">{PROFILE.degree}</h3>
              <p className="m-0 mt-1 text-[0.9375rem] text-ink/65">{PROFILE.school}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <p className="m-0 text-[0.9375rem] font-medium">{PROFILE.honors}</p>
                <Details title="Coursework and certifications" meta="Education">
                  <div className="flex flex-col gap-5">
                    {Object.entries(PROFILE.coursework).map(([group, courses]) => (
                      <Block key={group} title={group}>
                        <Points items={courses} />
                      </Block>
                    ))}
                    <Block title="Certifications">
                      <Points items={PROFILE.certifications.split(", ")} />
                    </Block>
                  </div>
                </Details>
              </div>
            </div>
            {[
              ["GPA", PROFILE.gpa],
              ["Graduating", PROFILE.graduation],
            ].map(([k, v]) => (
              <dl key={k} className="m-0 bg-haze p-4">
                <dt className="font-mono text-[0.75rem] text-ink/65">{k}</dt>
                <dd className="m-0 mt-1 font-display text-[1.25rem] font-semibold whitespace-nowrap sm:text-[1.5rem]">{v}</dd>
              </dl>
            ))}
          </article>
        </Section>

        <Section id="toolkit" title="Toolkit">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLKIT.map((g, i) => (
              <section key={g.label} data-reveal style={{ "--i": i }} className="border-2 border-ink bg-paper p-4" aria-label={g.label}>
                <h3 className="m-0 mb-3 font-mono text-[0.75rem] font-bold text-ink/65">{g.label}</h3>
                <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                  {g.items.map((t) => (
                    <ToolPill key={t} name={t} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Section>

        <section id="contact" className="relative scroll-mt-16 overflow-hidden border-t-2 border-ink bg-paper py-24 text-ink sm:py-28">
          <Contours className="absolute inset-0 size-full" />
          <Wrap className="pointer-events-none relative">
            <h2 data-reveal="wipe" className="m-0 font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.03em]">
              <span className="wipe block">Get in touch.</span>
            </h2>
            <p className="m-0 mt-6 max-w-[36rem] text-[1.25rem] leading-[1.5] font-medium text-ink/80">
              I'm looking for an internship from {PROFILE.availability}. Email is the fastest way to
              reach me.
            </p>
            <div className="pointer-events-auto mt-9 flex flex-wrap gap-4">
              <Button href={EMAIL} tone="accent">
                {CONTACT[0].value}
              </Button>
              <Button href={link("LinkedIn")}>LinkedIn</Button>
              <Button href={link("GitHub")}>GitHub</Button>
            </div>
          </Wrap>
        </section>
      </main>

      <SiteFooter
        name={PROFILE.name}
        github={link("GitHub")}
        linkedin={link("LinkedIn")}
        email={EMAIL}
        resume={RESUME}
      />
    </>
  );
}

export default App;
