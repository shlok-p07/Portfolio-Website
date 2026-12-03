# Portfolio-Website

Shlok Patel's portfolio, live at **[shlokpatel.tech](https://www.shlokpatel.tech)**. It has two front ends built from one content file:

- **[ShlokOS](https://www.shlokpatel.tech/)** (`/`, the home page): a small desktop operating system whose apps run the real work.
- **[The simple site](https://www.shlokpatel.tech/simple/)** (`/simple/`): one page, rendered to HTML at build time so it reads without JavaScript, for people who would rather read than poke around. ShlokOS links to it from the menu bar and the phone home screen.

Both read `portfolio-website/src/content.js`, so a fact changes in one place.

## What ShlokOS runs

| App | What it is |
| --- | --- |
| LevelEdge | The live S&P 500 forecast from [LevelEdge](https://github.com/krish1patel/LevelEdge)'s API. Drag the crosshair to ask for the chance of closing above any level on any horizon it forecasts. |
| PhishAware | A link to the live site, plus an optional five-message quiz built on PhishAware's own scenarios and eight-cue grader. |
| NURateOn | The live app, embedded. |
| Files | Projects, roles and research, plus a Code folder listing every repository. |
| Terminal | `help`, `ls`, `cat leveledge`, `forecast`, `repos`, `open <app>`. |
| Spotlight | `⌘K` or `Ctrl+K` searches everything. Typing a level such as `7000` gets LevelEdge's probability inline. |

Windows drag, resize, minimise, maximise and snap to screen edges. Right-click the desktop to change the wallpaper (my photos).

## Decisions worth knowing

- **The API goes through a same-origin proxy.** LevelEdge's Lambda sends no CORS headers. `/le/*` is a Vercel rewrite in production (`vercel.json`) and a Vite proxy in development and preview. If the API takes more than 8 seconds, the forecaster shows a saved run and says so.
- **Probabilities are read from the forecast's own quantiles.** The API returns nine quantiles (2.5% to 97.5%) for each horizon. The chance of closing above a level is interpolated linearly between the two quantiles around it, and anything beyond the outer quantiles is reported as `>97%` or `<3%` rather than extrapolated.
- **Embedded sites can't steal the keyboard.** A cross-origin iframe that calls `focus()` on load would swallow every shortcut, and the parent page receives no pointer events over that iframe. So when focus jumps into one, the OS checks where the pointer was last seen and whether Tab was just pressed. A person who clicked or tabbed in keeps focus there, and the window comes forward. Otherwise focus returns to where it was.
- **The boot screen is part of the HTML**, so it paints before any script runs. It ends once the wallpaper has decoded (at least 0.6 s, at most 1.5 s). Phones get a portrait crop of each wallpaper at the same pixel density, about a third of the bytes.
- **PhishAware opens in a new tab** because `phish-aware.tech` sends `X-Frame-Options: DENY`. The others are embedded.

## Tests

`portfolio-website/tests/` holds Playwright tests for both front ends. They cover window management, keyboard shortcuts, focus, every app, Spotlight, snapping, wallpapers, the phone layout, the repository and demo links on both sites, lines that end on a lone word, and an axe-core audit for WCAG 2.2 A and AA on both front ends (desktop and phone, with every app window open). CI runs them in Chromium, Firefox and WebKit, after linting, against the production build.

```sh
cd portfolio-website
npm ci
npx playwright install chromium firefox webkit
npx playwright test          # builds, serves with vite preview, runs every browser
BASE_URL=https://www.shlokpatel.tech npx playwright test   # the same tests against production
```

## Performance

Measured with `node scripts/perf.mjs` against the production build in Chromium: the median of 3 cold loads, with Lighthouse's mobile throttling (150 ms round trip, 1.6 Mbps down, CPU slowed 4×). "Usable" means the first window or the home screen is on screen and accepting input.

| Page | First paint | Largest paint | Usable | Transferred |
| --- | --- | --- | --- | --- |
| Simple site, phone | 776 ms | 1,768 ms | | 536 KB |
| ShlokOS, desktop | 452 ms | 2,516 ms | 2,076 ms | 453 KB |
| ShlokOS, phone | 456 ms | 1,928 ms | 2,042 ms | 323 KB |

Layout shift is 0 on all three.

## Run it locally

```sh
cd portfolio-website
npm install
npm run dev        # ShlokOS at http://localhost:5173/, the simple site at /simple/
npm run build      # both pages, with the simple site prerendered
```

## License

Copyright (c) 2026 Shlok Patel. All rights reserved. See [LICENSE](./LICENSE). This code is not open source and may not be reused without permission.
