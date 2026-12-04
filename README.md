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
| Files | Projects, roles and research, plus a Code folder listing every repository. Each folder is also on the desktop and the phone's home screen by name, so nobody has to guess that "Files" holds them. |
| Terminal | `help`, `ls`, `cat leveledge`, `forecast`, `repos`, `open <app>`. |
| Spotlight | `⌘K` or `Ctrl+K` searches everything, folders included: "experience" lists the folder and every role. Typing a level such as `7000` gets LevelEdge's probability inline. |

Windows drag, resize, minimise, maximise and snap to screen edges. Right-click the desktop to change the wallpaper (my photos). A sticky note in the top-right corner welcomes visitors, says what to try and links the simple site. It drags anywhere and sits under the windows. Closing it hides it until the page loads again.

## Decisions worth knowing

- **The API goes through a same-origin proxy.** LevelEdge's Lambda sends no CORS headers. `/le/*` is a Vercel rewrite in production (`vercel.json`) and a Vite proxy in development and preview. If the API takes more than 8 seconds, the forecaster shows a saved run and says so.
- **Probabilities are read from the forecast's own quantiles.** The API returns nine quantiles (2.5% to 97.5%) for each horizon. The chance of closing above a level is interpolated linearly between the two quantiles around it, and anything beyond the outer quantiles is reported as `>97%` or `<3%` rather than extrapolated.
- **Embedded sites can't steal the keyboard.** A cross-origin iframe that calls `focus()` on load would swallow every shortcut, and the parent page receives no pointer events over that iframe. So when focus jumps into one, the OS checks where the pointer was last seen and whether Tab was just pressed. A person who clicked or tabbed in keeps focus there, and the window comes forward. Otherwise focus returns to where it was.
- **The boot screen is part of the HTML**, so it paints before any script runs. Its bar starts at first paint and runs 1.2 s, and the app picks it up where it is rather than restarting it. The screen ends once the bar is full and the wallpaper has decoded (or 1.5 s after the app starts, if the wallpaper is slow). Phones get a portrait crop of each wallpaper at the same pixel density, about a third of the bytes.
- **The first Tab stop is a skip link to the one-page site**, which reads best with a screen reader. The window open at launch doesn't take focus, so the keyboard order runs: skip link, menu bar, folders, welcome note, About, dock. (Safari's Tab skips links unless "Press Tab to highlight each item" is on; Option+Tab reaches them.)
- **PhishAware opens in a new tab** because `phish-aware.tech` sends `X-Frame-Options: DENY`. The others are embedded.

## Tests

`portfolio-website/tests/` holds Playwright tests for both front ends. They cover window management, keyboard shortcuts, focus, every app, Spotlight, snapping, wallpapers, the phone layout, the repository and demo links on both sites, the welcome note, finding each folder from the desktop, the phone and search, the skip link, lines that end on a lone word, and an axe-core audit for WCAG 2.2 A and AA on both front ends (desktop and phone, with every app window open). CI runs them in Chromium, Firefox and WebKit, after linting, against the production build.

```sh
cd portfolio-website
npm ci
npx playwright install chromium firefox webkit
npx playwright test          # builds, serves with vite preview, runs every browser
BASE_URL=https://www.shlokpatel.tech npx playwright test   # the same tests against production
```

## Performance

Measured with `node scripts/perf.mjs` against the production build in Chromium: the median of 5 cold loads, with Lighthouse's mobile throttling (150 ms round trip, 1.6 Mbps down, CPU slowed 4×). "Usable" means the first window or the home screen is on screen and accepting input. "Drawn" means it has also faded fully in and every image on the page has loaded.

| Page | First paint | Largest paint | Usable | Drawn | Transferred |
| --- | --- | --- | --- | --- | --- |
| ShlokOS, desktop | 532 ms | see below | 1,886 ms | 2,372 ms | 269 KB |
| ShlokOS, phone | 488 ms | 1,792 ms | 1,756 ms | 2,022 ms | 192 KB |
| Simple site, phone | 776 ms | 1,768 ms | | | 536 KB |

The ShlokOS rows include the boot screen's 1.2 s bar, which is there on purpose; on a fast connection it is most of the wait (the desktop is usable at about 1.3 s). In one earlier run, measured back to back on the same machine and settings, these four changes took the desktop from 3,511 to 2,793 ms drawn and from 455 to 269 KB, and a phone from 3,549 to 2,336 ms and from 325 to 192 KB:

- **The headshot is fetched during the boot screen.** It is the largest image on the first screen, and the browser used to find it only once the About window rendered, then wait another half second for it. `index.html` now preloads a 450 px copy (15 KB, twice the size About shows it; the original is 41 KB).
- **The Photos icon is a 2 KB crop, not the 110 KB photo.** It showed the current wallpaper by loading the full thumbnail for a 52 px tile.
- **The boot screen no longer restarts its timer when the app starts.** It has been on screen since first paint, so that time counts.
- **The forest wallpaper is re-encoded:** 148 KB from 199 KB, with SSIM 0.990 against the old file. The boot screen waits for it, so its bytes set when the desktop appears.

Chrome's largest-contentful-paint figure for the desktop is now the boot screen's wordmark, because it leaves out anything that fades in from transparent and the About window does. Read "Drawn" instead. The simple site's row is from an earlier run: it loads its fonts from Fontshare and Google Fonts, and on a throttled connection that sometimes never finishes. Layout shift is 0 on all three.

## Run it locally

```sh
cd portfolio-website
npm install
npm run dev        # ShlokOS at http://localhost:5173/, the simple site at /simple/
npm run build      # both pages, with the simple site prerendered
```

## License

Copyright (c) 2026 Shlok Patel. All rights reserved. See [LICENSE](./LICENSE). This code is not open source and may not be reused without permission.
