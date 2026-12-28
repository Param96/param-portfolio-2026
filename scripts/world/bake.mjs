/**
 * Paints the scenery in public/world. Needs Node 22+ and a local Chrome:
 *   node scripts/world/bake.mjs [kind,kind] [time,time]
 */
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../../", import.meta.url);
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const HERO = ["wide", "tall", "tree", "rail", "cloud"];
const PLACES = ["ground", "hedge", "stream", "oak", "blossom", "alder", "tower", "stall", "stand", "lookout", "tent", "school", "workshop", "keep", "cabin", "castle", "ruin", "watchtower", "rack", "bridge", "yard", "yardtall", "drafting", "chamber", "storey", "examination", "chartroom", "records", "tinkering", "easel", "shopfront", "archive", "study", "scribe", "leave", "leavetall", "nave", "navetall", "plaster", "ledge", "hearth", "hearthtall", "nexus", "nexustall", "grotto", "roots", "seam", "away", "awaytall", "woods", "woodstall", "parting", "partingtall", "glade", "ferns", "outpost", "outposttall", "homeward", "homewardtall", "moor", "coping"];
const kinds = process.argv[2]?.split(",") ?? [...HERO, ...PLACES];
const times = process.argv[3]?.split(",") ?? ["dawn", "day", "dusk", "night"];
const scale = { wide: 1.4, tall: 1.6, tree: 1.4, rail: 1.6, cloud: 1.4, ground: 1, oak: 1, hedge: 1.2, stream: 1.1, castle: 1.2, yard: 1.4, yardtall: 1.6, chamber: 1.1, storey: 1.2, archive: 1.3, study: 1.2, leave: 1.3, leavetall: 1.6, nave: 1.4, navetall: 1.6, plaster: 1, ledge: 1.2, hearth: 1.3, hearthtall: 1.5, nexus: 1.4, nexustall: 1.6, grotto: 1, roots: 1.2, seam: 1.2, away: 1.3, awaytall: 1.6, woods: 1.4, woodstall: 1.6, parting: 1.3, partingtall: 1.6, glade: 1, ferns: 1.2, outpost: 1.4, outposttall: 1.6, homeward: 1.3, homewardtall: 1.6, moor: 1, coping: 1.2 };

const shared = ["palette.ts", "journey/branches.ts"].map((file) => stripTypeScriptTypes(readFileSync(new URL(`src/world/${file}`, root), "utf8")).replace(/^export /gm, "")).join("\n");
const source = `${shared}\n${readFileSync(new URL("./paint.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./places.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./kingdom.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./inventors.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./library.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./nexus.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./woods.js", import.meta.url), "utf8")}\n${readFileSync(new URL("./signal.js", import.meta.url), "utf8")}`;
const profile = mkdtempSync(join(tmpdir(), "world-bake-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });

try {
  const endpoint = await new Promise((resolve, reject) => {
    let log = "";
    browser.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/ws:\/\/\S+/);
      if (match) resolve(match[0]);
    });
    browser.once("exit", () => reject(new Error(`Chrome closed early: ${log.slice(-300)}`)));
  });
  const port = new URL(endpoint).port;
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((target) => target.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message);
  };
  const run = (expression) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, ({ result }) => (result.exceptionDetails ? reject(new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text)) : resolve(result.result.value)));
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, returnByValue: true } }));
    });

  await run(`${source};0`);
  for (const kind of kinds) {
    for (const time of times) {
      const image = Buffer.from((await run(`paint(${JSON.stringify(kind)},${JSON.stringify(time)},${scale[kind] ?? 1.5})`)).split(",")[1], "base64");
      writeFileSync(new URL(`public/world/${kind}-${time}.webp`, root), image);
      console.log(`${kind}-${time}.webp ${Math.round(image.length / 1024)} KB`);
    }
  }
  socket.close();
} finally {
  browser.kill();
  await new Promise((resolve) => (browser.exitCode === null ? browser.once("exit", resolve) : resolve()));
  // Chrome can still be writing to its temporary profile; what is left there is harmless.
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {}
}
