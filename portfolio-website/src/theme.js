import { useSyncExternalStore } from "react";

/* Light or dark. Every visit starts dark, whatever the system setting,
   until the visitor picks a theme with the toggle; that choice is saved
   and used from then on. index.html sets data-theme on <html> before
   first paint; this keeps it in step afterwards.

   The page is rendered to HTML at build time, where there is no document,
   so the server snapshot is dark. A visitor who chose light hydrates as
   dark for one frame of React state, then the store reads data-theme and
   React updates the toggle without a mismatch. */

const KEY = "theme";
const BAR = { light: "#ffffff", dark: "#0d1219" }; // browser chrome, matches --paper
const listeners = new Set();

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const bar = document.querySelector('meta[name="theme-color"]');
  if (bar) bar.content = BAR[theme];
  listeners.forEach((l) => l());
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => document.documentElement.dataset.theme || "dark";
const readOnServer = () => "dark";

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, readOnServer);

  const setTheme = (next) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode or blocked storage: the switch still works for this visit.
    }
    applyTheme(next);
  };

  return [theme, setTheme];
}
