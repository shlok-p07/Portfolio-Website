import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import "../index.css";
import NuHire from "./NuHire.jsx";
import Shell from "../Shell.jsx";

hydrateRoot(
  document.getElementById("root"),
  <StrictMode>
    <Shell>
      <NuHire />
    </Shell>
  </StrictMode>,
);
