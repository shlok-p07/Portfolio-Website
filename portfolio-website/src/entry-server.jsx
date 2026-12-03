import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import NuHire from "./case-study/NuHire.jsx";
import Shell from "./Shell.jsx";

// Each built HTML page, by its path in dist, and what renders into it.
export const PAGES = { "index.html": App, "nuhire/index.html": NuHire };

export function render(page) {
  const Page = PAGES[page];
  return renderToString(
    <StrictMode>
      <Shell>
        <Page />
      </Shell>
    </StrictMode>,
  );
}
