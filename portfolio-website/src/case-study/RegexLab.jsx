import { useEffect, useRef, useState } from "react";

/* Run the bug yourself: the visitor's own browser times the screener's email
   pattern before and after the one-line fix, on a run of letters with no @.
   Each run is added to a table, so doubling the length shows the old
   pattern taking about four times as long while the fixed one stays flat.
   The work happens in a Web Worker, which is stopped if it overruns. */

const LENGTHS = [2500, 5000, 10000, 20000, 40000];
const LIMIT_MS = 10000;

const fmt = (ms) => (ms >= 100 ? `${Math.round(ms).toLocaleString()} ms` : `${ms.toFixed(ms < 1 ? 2 : 1)} ms`);

export default function RegexLab() {
  const [length, setLength] = useState(10000);
  const [runs, setRuns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const worker = useRef(null);
  const timer = useRef(0);

  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );

  const run = () => {
    setBusy(true);
    setError(null);
    const w = new Worker(new URL("./regexLab.worker.js", import.meta.url), { type: "module" });
    worker.current = w;
    const stop = (message) => {
      clearTimeout(timer.current);
      w.terminate();
      setBusy(false);
      if (message) setError(message);
    };
    timer.current = setTimeout(() => stop(`Stopped after ${LIMIT_MS / 1000} s. Try a shorter run.`), LIMIT_MS);
    w.onmessage = ({ data }) => {
      setRuns((r) => [data, ...r.filter((x) => x.length !== data.length)].sort((a, b) => a.length - b.length));
      stop();
    };
    w.onerror = () => stop("Your browser could not run the test.");
    w.postMessage({ length });
  };

  const max = Math.max(1, ...runs.map((r) => r.before));

  return (
    <section aria-labelledby="lab-title" className="border-2 border-ink bg-paper shadow-hard">
      <div className="border-b-2 border-ink bg-haze px-5 py-4 sm:px-6">
        <h3 id="lab-title" className="m-0 font-display text-[1.375rem] leading-tight font-semibold">
          Run it in your browser
        </h3>
        <p className="m-0 mt-1 max-w-[34rem] text-[0.9375rem] text-ink/80">
          Both versions of the email pattern, timed on your machine against a run of letters with no @ in it.
          Double the length and watch which one notices.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-3 p-0 font-mono text-[0.75rem] font-bold text-ink/65">Characters in the run</legend>
          <div className="flex flex-wrap gap-2">
            {LENGTHS.map((n) => (
              <label key={n} className="cursor-pointer">
                <input
                  type="radio"
                  name="lab-length"
                  value={n}
                  checked={length === n}
                  onChange={() => setLength(n)}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center border-2 border-ink bg-paper px-4 font-mono text-[0.875rem] font-bold tabular-nums text-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cta">
                  {n.toLocaleString()}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={run}
          disabled={busy}
          className="press mt-5 inline-flex min-h-11 cursor-pointer items-center border-2 border-ink bg-cta px-5 py-2.5 text-[0.9375rem] font-bold text-on-cta disabled:cursor-progress disabled:opacity-70"
        >
          {busy ? "Running both patterns…" : "Run both patterns"}
        </button>

        <div aria-live="polite" className="mt-6">
          {error && <p className="m-0 mb-4 font-medium text-ink">{error}</p>}
          {runs.length === 0 ? (
            <p className="m-0 text-[0.9375rem] text-ink/70">No runs yet. Start at 10,000, then try 20,000.</p>
          ) : (
            <table className="w-full border-collapse text-left text-[0.9375rem]">
              <caption className="sr-only">Time each pattern took, per run length</caption>
              <thead>
                <tr className="border-b-2 border-ink font-mono text-[0.75rem] text-ink/65">
                  <th scope="col" className="py-2 pr-4 font-bold">Characters</th>
                  <th scope="col" className="py-2 pr-4 font-bold">Before the fix</th>
                  <th scope="col" className="py-2 font-bold">After</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.length} className="border-b border-ink/15 align-middle">
                    <th scope="row" className="py-3 pr-4 font-mono font-bold tabular-nums">
                      {r.length.toLocaleString()}
                    </th>
                    <td className="w-[55%] py-3 pr-4">
                      <span className="flex items-center gap-3">
                        <span aria-hidden="true" className="h-3 min-w-1 bg-brand" style={{ width: `${(r.before / max) * 100}%` }} />
                        <span className="shrink-0 font-mono tabular-nums">{fmt(r.before)}</span>
                      </span>
                    </td>
                    <td className="py-3 font-mono tabular-nums">{fmt(r.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
