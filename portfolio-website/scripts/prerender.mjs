/* After both builds, write each page's rendered HTML into its empty root,
   so the content is there for visitors without JavaScript, crawlers and
   link unfurlers. Fails the build if a page is missing its root. */
import { readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const server = resolve("dist-server/entry-server.js");
const { PAGES, render } = await import(pathToFileURL(server).href);
const ROOT = '<div id="root"></div>';

for (const page of Object.keys(PAGES)) {
  const file = resolve("dist", page);
  const html = await readFile(file, "utf8");
  if (!html.includes(ROOT)) throw new Error(`${page}: no empty ${ROOT} to fill`);
  const body = render(page);
  await writeFile(file, html.replace(ROOT, `<div id="root">${body}</div>`));
  console.log(`prerendered ${page} (${(body.length / 1024).toFixed(0)} KB of HTML)`);
}
await rm("dist-server", { recursive: true, force: true });
