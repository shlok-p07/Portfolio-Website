import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

// What every page renders around its content, on the server and in the
// browser alike, so the two trees match when React hydrates.
export default function Shell({ children }) {
  return (
    <>
      {children}
      <Analytics />
      <SpeedInsights />
    </>
  );
}
