import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Shell from "./Shell.jsx";

// The page arrives already rendered (scripts/prerender.mjs); React takes
// over the existing HTML instead of building it again.
hydrateRoot(
  document.getElementById("root"),
  <StrictMode>
    <Shell>
      <App />
    </Shell>
  </StrictMode>,
);
