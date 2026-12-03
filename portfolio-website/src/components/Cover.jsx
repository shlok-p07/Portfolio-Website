import { siGithub } from "simple-icons";

/* Organisation branding for the experience section. Logos sit on white so
   every brand keeps its own colours; an organisation without a logo shows
   its mark set in the display face instead. Decorative: the text beside
   each logo already names the organisation. */

// A role-list entry's logo on its white plate.
export const LogoPlate = ({ logo, mark }) => (
  <span aria-hidden="true" className="flex h-12 w-20 shrink-0 items-center justify-center border-2 border-ink bg-plate px-1.5 py-1 text-on-plate">
    {logo ? (
      <img src={logo} alt="" className="h-9 w-auto max-w-[4.25rem] object-contain" />
    ) : (
      <span className="px-1 font-display text-[0.875rem] leading-none font-semibold tracking-[-0.01em]">{mark}</span>
    )}
  </span>
);

// The detail panel's header: the logo large, and the repository's name when
// the role has public code.
export default function LogoHeader({ mark, logo, repo }) {
  const repoName = repo && new URL(repo).pathname.split("/").filter(Boolean).at(-1);
  return (
    <div aria-hidden="true" className="flex min-h-36 items-center justify-between gap-4 border-b-2 border-ink bg-plate px-6 py-6 sm:min-h-40 sm:px-8">
      {logo ? (
        <img src={logo} alt="" className="logo-in h-20 w-auto max-w-[min(18rem,70%)] object-contain object-left sm:h-24" />
      ) : (
        <span className="logo-in font-display text-[3rem] leading-none font-semibold tracking-[-0.02em] text-on-plate sm:text-[3.5rem]">{mark}</span>
      )}
      {repoName && (
        <span className="inline-flex max-w-[45%] items-center gap-1.5 self-start border-2 border-on-plate bg-plate py-0.5 pr-2 pl-1.5 font-mono text-[0.6875rem] leading-5 font-bold text-on-plate">
          <svg viewBox="0 0 24 24" className="size-3 shrink-0 fill-current">
            <path d={siGithub.path} />
          </svg>
          <span className="truncate">{repoName}</span>
        </span>
      )}
    </div>
  );
}

const host = (href) => new URL(href).host.replace(/^www\./, "");

/* A project's detail header when it has a live site: the real page in a
   plain browser frame, opening the site on click. The capture is the whole
   page, so pointing at it or focusing it scrolls the page past inside the
   frame, the way a visitor would read it. Still for reduced motion. */
export function Screen({ shot, logo, mark, repo }) {
  const repoName = repo && new URL(repo).pathname.split("/").filter(Boolean).at(-1);
  return (
    <a
      href={shot.href}
      target="_blank"
      rel="noopener noreferrer"
      className="screen group block border-b-2 border-ink bg-plate text-ink no-underline"
    >
      <span className="flex items-center gap-3 border-b-2 border-ink bg-paper px-4 py-2.5 sm:px-5">
        <span aria-hidden="true" className="flex h-7 w-10 shrink-0 items-center justify-center border-2 border-ink bg-plate px-1 text-on-plate">
          {logo ? (
            <img src={logo} alt="" className="h-5 w-auto max-w-8 object-contain" />
          ) : (
            <span className="font-display text-[0.6875rem] font-semibold">{mark}</span>
          )}
        </span>
        <span className="min-w-0 truncate font-mono text-[0.8125rem] font-bold">{host(shot.href)}</span>
        {repoName && (
          <span aria-hidden="true" className="hidden items-center gap-1.5 font-mono text-[0.6875rem] text-ink/65 sm:inline-flex">
            <svg viewBox="0 0 24 24" className="size-3 shrink-0 fill-current">
              <path d={siGithub.path} />
            </svg>
            {repoName}
          </span>
        )}
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[0.8125rem] font-bold group-hover:underline">
          <span className="max-sm:hidden">Open live site</span>
          <span className="sm:hidden">Open</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
            <path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </span>
      <span className="block aspect-[16/10] overflow-hidden">
        <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" className="screen-img block size-full object-cover" />
      </span>
    </a>
  );
}
