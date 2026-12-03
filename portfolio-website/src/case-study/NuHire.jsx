import { CONTACT, PROFILE } from "../content";
import Contours from "../components/Contours";
import SiteFooter from "../components/SiteFooter";
import ThemeToggle from "../components/ThemeToggle";
import RegexLab from "./RegexLab";

/* NU Hire case study: the AI resume screener's two rules (no contact
   details leave the server, one upload can't stop a class), how each is
   enforced, and what broke on the way. Every figure is quoted from the
   pull request or decision doc it links to. */

const link = (label) => CONTACT.find((c) => c.label === label).href;
const PR = "https://github.com/Oasis-NEU/NUHire/pull/134";
const DECISION = "https://github.com/Oasis-NEU/NUHire/pull/124";
const REPO = "https://github.com/Oasis-NEU/NUHire";

const Ext = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-ink underline decoration-cta decoration-2 underline-offset-4 hover:text-cta">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const Code = ({ label, children }) => (
  <figure className="m-0 my-6 border-2 border-ink bg-paper shadow-hard">
    <figcaption className="border-b-2 border-ink bg-haze px-4 py-2 font-mono text-[0.75rem] font-bold text-ink/70">{label}</figcaption>
    <pre className="m-0 overflow-x-auto p-4 font-mono text-[0.8125rem] leading-[1.65] text-ink">
      <code>{children}</code>
    </pre>
  </figure>
);

const Part = ({ id, title, children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t-2 border-ink pt-10 pb-4 first:border-t-0 first:pt-0">
    <h2 id={`${id}-title`} className="m-0 mb-5 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.015em] text-balance">
      {title}
    </h2>
    <div className="prose-case">{children}</div>
  </section>
);

const Facts = ({ rows }) => (
  <dl className="m-0 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-1">
    {rows.map(([k, v]) => (
      <div key={k} className="border-t border-ink/20 pt-3">
        <dt className="font-mono text-[0.75rem] font-bold text-ink/65">{k}</dt>
        <dd className="m-0 mt-1 font-medium">{v}</dd>
      </div>
    ))}
  </dl>
);

const TIMINGS = [
  ["Letters, no spaces", "122,716 ms", "27 ms"],
  ["a.a.a.a…", "187,213 ms", "15 ms"],
  ["a-a-a-a…", "191,409 ms", "12 ms"],
];

export default function NuHire() {
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-cta px-4 py-2 font-bold text-on-cta focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6">
          <a href="/" className="flex min-w-0 items-center gap-3 font-display text-[1.125rem] font-semibold text-ink no-underline">
            <img src="/sp.svg" alt="" className="size-9 shrink-0 border-2 border-ink bg-[#fff]" />
            <span className="truncate max-[30rem]:sr-only">{PROFILE.name}</span>
          </a>
          <div className="flex items-center gap-3">
            <a href="/#experience" className="hidden min-h-11 items-center px-2 font-bold text-ink underline decoration-2 underline-offset-[6px] hover:decoration-cta sm:inline-flex">
              All work
            </a>
            <ThemeToggle />
            <a
              href={link("Resume")}
              className="whitespace-nowrap border-2 border-ink bg-cta px-4 py-2 text-[0.9375rem] font-bold text-on-cta no-underline transition-colors hover:bg-ink hover:text-paper"
            >
              Resume<span className="sr-only"> (PDF)</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <section className="relative overflow-hidden border-b-2 border-ink bg-paper text-ink">
          <Contours className="absolute inset-0 size-full" />
          <div className="pointer-events-none relative mx-auto w-full max-w-[76rem] px-5 py-16 sm:px-8 sm:py-24">
            <p className="rise m-0 font-mono text-[0.8125rem] font-bold text-ink/70" style={{ "--i": 0 }}>
              <a href="/#experience" className="pointer-events-auto text-ink/70 underline decoration-1 underline-offset-4 hover:text-ink">
                NU Hire
              </a>{" "}
              · AI resume screener · Sep 2026 to now
            </p>
            <h1
              className="rise m-0 mt-5 max-w-[16ch] font-display text-[clamp(2.75rem,7.5vw,6rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-balance"
              style={{ "--i": 1 }}
            >
              The resume that could freeze a class.
            </h1>
            <p className="rise m-0 mt-6 max-w-[40rem] text-[1.25rem] leading-[1.5] font-medium text-ink/85" style={{ "--i": 2 }}>
              NU Hire is a hiring simulation for Khoury College. In a live class, student teams screen resumes,
              interview candidates and negotiate an offer. I lead its AI resume screener, which has two rules: a
              student's contact details never leave our server, and one bad upload can't stop the class. Here is
              how each is enforced, and what broke on the way.
            </p>
          </div>
        </section>

        <div className="mx-auto grid w-full max-w-[76rem] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
          <article className="min-w-0 max-w-[38rem]">
            <Part id="privacy" title="No resume reaches the model with contact details in it">
              <p>
                The screener asks Gemini to explain each score, so resume text leaves our server. Student resumes
                carry real names, emails, phone numbers and home addresses. A rule like "strip it first" usually
                lives in code review, and code review misses things. So I put it in the type system instead.
              </p>
              <Code label="api/src/config/contactInfo.ts and gemini.ts">{`declare const stripped: unique symbol;

export type StrippedText = { readonly text: string; readonly [stripped]: true };

export function stripContactInfo(text: string, names: readonly string[]): StrippedText

export interface GeminiClient {
  generate(instructions: string, resume: StrippedText): Promise<string>;
}`}</Code>
              <p>
                The brand is a symbol no other file can name, so the only thing that makes a{" "}
                <code>StrippedText</code> is <code>stripContactInfo</code>. The Gemini client accepts nothing else,
                and <code>askGemini</code> is the one call path. Handing the client raw text, or a plain{" "}
                <code>{"{ text }"}</code> object, fails <code>tsc</code> before it can ever run.
              </p>
            </Part>

            <Part id="scoring" title="Scores that don't depend on the model">
              <p>
                Before writing the screener I wrote a <Ext href={DECISION}>one-page decision doc</Ext> comparing
                three approaches on accuracy, cost and what data leaves our servers: keyword matching, HackerRank's
                open-source <code>hiring-agent</code>, and asking an AI model for the score.
              </p>
              <p>
                HackerRank's tool was out: its own README says it is "Not an ATS", it scores against a fixed rubric
                for a role name rather than a job description, and it pulls candidates' GitHub profiles. An AI score
                would differ between groups in the same class and cost money per class. A prototype keyword scorer
                gave identical results on every run and scored 10 resumes against 5 postings, twice, in 9 ms.
              </p>
              <p>
                The team adopted it: ranking is deterministic keyword matching against a curated term list per
                posting, and Gemini only writes the explanation. If the API fails mid-class, students still get their
                scores.
              </p>
            </Part>

            <Part id="attack" title="What broke when I attacked it">
              <p>
                The first version passed its tests. Then I tried to get contact details past it, and these got
                through:
              </p>
              <ul>
                <li>phones written with en dashes, spaced dashes, a hidden soft hyphen, or in UK, Indian and German layouts</li>
                <li>emails spelled out as "jordan [at] example [dot] com", or split by a zero-width space</li>
                <li>links and emails that a narrow resume column broke across two lines</li>
                <li>names written as "José" when the record said "Jose", or letter-spaced as "J O R D A N"</li>
              </ul>
              <p>It also removed things it shouldn't have:</p>
              <ul>
                <li>a candidate named An lost every "an" in their resume</li>
                <li>
                  <code>ASP.NET/C#</code> was read as a link, and a 9-digit student ID as a phone number
                </li>
                <li>"Medium: Oil on canvas" on an art resume lost the medium</li>
              </ul>
              <p>
                Text is now folded to one Unicode form and stripped of invisible characters before matching, broken
                links are joined back first, and short name parts only match when capitalised. To test it the way
                production sees it, I printed six made-up resumes in the layouts parsers are known to get wrong (two
                columns, tables, headers and footers, icons, ligatures, a narrow column) to PDF and extracted them
                with the same library the API uses.
              </p>
            </Part>

            <Part id="freeze" title="One upload could stop the class">
              <p>
                Node runs JavaScript on one thread, and a regular expression runs to completion before anything else
                does. Four of the stripper's patterns could start matching at every character of a long run of
                letters. On a run with no @ in it, the email pattern read to the end of the run from every starting
                point, so the work grew with the square of the length.
              </p>
              <p>
                A student uploading 200 KB of text with no spaces would have frozen the API, and every student's
                socket with it, for minutes:
              </p>
              <figure className="m-0 my-6 overflow-x-auto border-2 border-ink bg-paper shadow-hard">
                <table className="w-full border-collapse text-left text-[0.9375rem]">
                  <caption className="border-b-2 border-ink bg-haze px-4 py-2 text-left font-mono text-[0.75rem] font-bold text-ink/70">
                    200 KB per input, measured in the pull request
                  </caption>
                  <thead>
                    <tr className="border-b-2 border-ink font-mono text-[0.75rem] text-ink/65">
                      <th scope="col" className="px-4 py-2 font-bold">Input</th>
                      <th scope="col" className="px-4 py-2 font-bold">Before</th>
                      <th scope="col" className="px-4 py-2 font-bold">After</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono tabular-nums">
                    {TIMINGS.map(([k, b, a]) => (
                      <tr key={k} className="border-b border-ink/15 last:border-b-0">
                        <th scope="row" className="px-4 py-2.5 font-sans font-medium">{k}</th>
                        <td className="px-4 py-2.5">{b}</td>
                        <td className="px-4 py-2.5 font-bold">{a}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </figure>
              <p>
                The fix is one lookbehind per pattern. It anchors each match to the start of a run, so a pattern is
                tried once per run instead of once per character:
              </p>
              <Code label="The email pattern, before and after">{`- /(?:mailto:)?[\\p{L}\\p{N}._%+-]+\\s?@ …/giu
+ /(?<![\\p{L}\\p{N}._%+-])(?:mailto:)?[\\p{L}\\p{N}._%+-]+\\s?@ …/giu`}</Code>
              <div className="my-8">
                <RegexLab />
              </div>
            </Part>

            <Part id="results" title="Where it landed">
              <ul>
                <li>Across 8 made-up resumes printed to PDF, 0 of 87 contact details survived, and no content was wrongly removed.</li>
                <li>3,000 more generated resumes were all fully stripped, and 77 strings that must survive came through unchanged.</li>
                <li>
                  The stripper has 132 tests. Run against the first version, 32 of them fail, and the timing tests
                  run for minutes.
                </li>
                <li>A realistic 800 KB document takes about 320 ms.</li>
              </ul>
            </Part>

            <Part id="limits" title="What it still gets wrong">
              <p>
                There's no general way to recognise a name, so the caller passes the candidate's own names from
                their record. A different person named in the resume, such as a reference, is not removed. It also
                over-strips a few things, listed in the code so nobody is surprised: a name part that is also a word,
                like "May", wherever it's capitalised; a company written as a domain; any run of 10 or more digits.
              </p>
            </Part>
          </article>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-2 border-ink bg-paper p-5 shadow-hard">
              <Facts
                rows={[
                  ["Role", "Software engineer, lead on the resume screener"],
                  ["Team", "Ten engineers"],
                  ["Pilot", "CS 1210, Spring 2027"],
                  ["Stack", "TypeScript, Express, Socket.IO, MySQL, Gemini"],
                ]}
              />
              <div className="mt-6 flex flex-col gap-3">
                <a href={PR} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-11 items-center justify-center border-2 border-ink bg-ink px-4 py-2.5 text-[0.9375rem] font-bold text-paper no-underline">
                  Read the pull request<span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a href={REPO} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-11 items-center justify-center border-2 border-ink bg-paper px-4 py-2.5 text-[0.9375rem] font-bold text-ink no-underline">
                  Source code<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
            <nav aria-label="On this page" className="mt-8 hidden lg:block">
              <ul className="m-0 list-none border-l-2 border-ink p-0 pl-4">
                {[
                  ["privacy", "Contact details"],
                  ["scoring", "Scoring"],
                  ["attack", "What broke"],
                  ["freeze", "The freeze"],
                  ["results", "Where it landed"],
                  ["limits", "Known limits"],
                ].map(([id, label]) => (
                  <li key={id} className="mt-2 first:mt-0">
                    <a href={`#${id}`} className="text-[0.9375rem] font-medium text-ink/80 no-underline hover:text-ink hover:underline">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>

        <section className="border-t-2 border-ink bg-haze py-16">
          <div className="mx-auto flex w-full max-w-[76rem] flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
            <p className="m-0 max-w-[36rem] font-display text-[clamp(1.5rem,3.5vw,2.25rem)] leading-[1.1] font-semibold">
              Want the decisions behind the other projects?
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="/#work" className="press inline-flex items-center border-2 border-ink bg-paper px-5 py-3 text-[0.9375rem] font-bold text-ink no-underline">
                See all projects
              </a>
              <a href={link("Email")} className="press inline-flex items-center border-2 border-ink bg-cta px-5 py-3 text-[0.9375rem] font-bold text-on-cta no-underline">
                Email me
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter name={PROFILE.name} github={link("GitHub")} linkedin={link("LinkedIn")} email={link("Email")} resume={link("Resume")} />
    </>
  );
}
