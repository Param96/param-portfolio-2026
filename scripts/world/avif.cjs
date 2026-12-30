/**
 * Makes AVIF copies of the paintings that are clearly smaller that way, in public/world/avif, and lists them in
 * src/lib/avif.json. next.config.ts serves the copy to browsers that accept it. Run after repainting: node scripts/world/avif.cjs
 * That takes some minutes. To do only some of them, name them: node scripts/world/avif.cjs slim bough
 */
const fs = require("node:fs"), path = require("node:path"), sharp = require("sharp");
const from = path.join(__dirname, "../../public/world"), to = path.join(from, "avif"), KEPT = 0.75;
const LIST = path.join(__dirname, "../../src/lib/avif.json"), only = process.argv.slice(2);
const TIMES = ["dawn", "day", "dusk", "night"];
/** Copies for a phone held upright: the middle of the tall scene, which is all it shows, and the tree in front of it. */
const PHONE = { slim: ["tall", { left: 178, top: 0, width: 924, height: 1440 }], bough: ["tree"] };
const quality = (kind) => (kind in PHONE ? 40 : 45);

(async () => {
  if (!only.length) fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(to, { recursive: true });
  for (const [kind, [source, part]] of Object.entries(PHONE)) if (!only.length || only.includes(kind)) for (const time of TIMES) {
    const painting = sharp(path.join(from, `${source}-${time}.webp`));
    await (part ? painting.extract(part) : painting).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(from, `${kind}-${time}.webp`));
  }
  const kinds = {};
  for (const file of fs.readdirSync(from).filter((name) => /^[a-z]+-(dawn|day|dusk|night)\.webp$/.test(name))) (kinds[file.split("-")[0]] ??= []).push(file);
  if (only.length) for (const kind of Object.keys(kinds)) if (!only.includes(kind)) delete kinds[kind];
  const chosen = only.length ? JSON.parse(fs.readFileSync(LIST, "utf8")).filter((kind) => !only.includes(kind)) : [];
  let before = 0, after = 0;
  // A painting's four hours go together, so the fade from one to the next compares like with like.
  await Promise.all([0, 1, 2].map(async (lane) => {
    for (const [i, [kind, files]] of Object.entries(kinds).entries()) {
      if (i % 3 !== lane) continue;
      const old = files.map((file) => fs.statSync(path.join(from, file)).size).reduce((a, b) => a + b);
      if (old < 60_000) continue;
      const made = await Promise.all(files.map((file) => sharp(path.join(from, file)).avif({ quality: quality(kind), effort: 6 }).toBuffer()));
      const size = made.reduce((sum, { length }) => sum + length, 0);
      if (size > old * KEPT) continue;
      files.forEach((file, n) => fs.writeFileSync(path.join(to, file.replace(".webp", ".avif")), made[n]));
      chosen.push(kind); before += old; after += size;
    }
  }));
  fs.writeFileSync(LIST, `${JSON.stringify(chosen.sort())}\n`);
  console.log(`${chosen.length} kinds of painting have a smaller copy. Made now: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
})();
