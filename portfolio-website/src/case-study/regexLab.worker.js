/* Times the screener's email pattern before and after the fix on a run of
   letters with no @ in it, the shape that froze the API. Runs off the main
   thread so the page stays responsive; the page stops it if it overruns. */

const BEFORE =
  /(?:mailto:)?[\p{L}\p{N}._%+-]+\s?@\s?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/giu;
const AFTER =
  /(?<![\p{L}\p{N}._%+-])(?:mailto:)?[\p{L}\p{N}._%+-]+\s?@\s?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/giu;

const time = (re, text) => {
  const start = performance.now();
  text.replace(re, "[EMAIL]");
  return performance.now() - start;
};

self.onmessage = ({ data: { length } }) => {
  const text = "a".repeat(length);
  time(AFTER, "warm up"); // first call compiles the pattern
  const after = time(AFTER, text);
  const before = time(BEFORE, text);
  self.postMessage({ length, before, after });
};
