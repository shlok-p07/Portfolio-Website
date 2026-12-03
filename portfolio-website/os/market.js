/* NYSE trading days, for turning "n trading days out" into a date.
   Holidays from the NYSE calendar for 2026 and 2027; extend the list before 2028. */
const HOLIDAYS = new Set([
  "2026-01-01", "2026-01-19", "2026-02-16", "2026-04-03", "2026-05-25", "2026-06-19",
  "2026-07-03", "2026-09-07", "2026-11-26", "2026-12-25",
  "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31", "2027-06-18",
  "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24",
]);
const ymd = (t) => new Date(t).toISOString().slice(0, 10);
// t is UTC-midnight milliseconds
export const tradingDay = (t) => {
  const wd = new Date(t).getUTCDay();
  return wd !== 0 && wd !== 6 && !HOLIDAYS.has(ymd(t));
};
