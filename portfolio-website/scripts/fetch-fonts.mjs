// Copies Clash Display and Satoshi into public/fonts before each build, so the
// site serves them from its own domain.
//
// Both faces are Indian Type Foundry fonts under the ITF Free Font License.
// It allows self-hosting on your own site but not redistributing the files
// through a public repository, and not modifying or converting them. So the
// files are fetched here, byte for byte as Fontshare serves them, and are
// gitignored. If a download fails the build carries on: src/fonts.css lists
// Fontshare's copy of each file as the fallback.
import { mkdir, stat, writeFile } from "node:fs/promises";

const CDN = "https://cdn.fontshare.com/wf/";
const FILES = {
  "clash-display-600.woff2": "FPDAZ2S6SW4QMSRIIKNNGTPM6VIXYMKO/5HNPQ453FRLIQWV2FNOBUU3FKTDZQVSG/Z3MGHFHX6DCTLQ55LJYRJ5MDCZPMFZU6.woff2",
  "clash-display-700.woff2": "BFBSY7LX5W2U2EROCLVVTQP4VS7S4PC3/IIUX4FGTMD2LK2VWD3RVTAS4SSMUN7B5/53RZKGODFYDW3QHTIL7IPOWTBCSUEZK7.woff2",
  "satoshi-400.woff2": "TTX2Z3BF3P6Y5BQT3IV2VNOK6FL22KUT/7QYRJOI3JIMYHGY6CH7SOIFRQLZOLNJ6/KFIAZD4RUMEZIYV6FQ3T3GP5PDBDB6JY.woff2",
  "satoshi-500.woff2": "P2LQKHE6KA6ZP4AAGN72KDWMHH6ZH3TA/ZC32TK2P7FPS5GFTL46EU6KQJA24ZYDB/7AHDUZ4A7LFLVFUIFSARGIWCRQJHISQP.woff2",
  "satoshi-700.woff2": "LAFFD4SDUCDVQEXFPDC7C53EQ4ZELWQI/PXCT3G6LO6ICM5I3NTYENYPWJAECAWDD/GHM6WVH6MILNYOOCXHXB5GTSGNTMGXZR.woff2",
};

const dir = new URL("../public/fonts/", import.meta.url);
await mkdir(dir, { recursive: true });

const have = async (url) => (await stat(url).catch(() => null))?.size > 0;
const isWoff2 = (buf) => buf.subarray(0, 4).toString("latin1") === "wOF2";

const results = await Promise.all(
  Object.entries(FILES).map(async ([name, path]) => {
    const out = new URL(name, dir);
    if (await have(out)) return `${name}: cached`;
    try {
      const res = await fetch(CDN + path, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (!isWoff2(buf)) throw new Error("not a WOFF2 file");
      await writeFile(out, buf);
      return `${name}: ${Math.round(buf.length / 1024)} KB`;
    } catch (e) {
      return `${name}: FAILED (${e.message}), pages fall back to Fontshare`;
    }
  }),
);
console.log(`fonts\n  ${results.join("\n  ")}`);
