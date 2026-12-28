/**
 * Makes AVIF copies of the paintings that are clearly smaller that way, in public/world/avif, and lists them in
 * src/lib/avif.json. next.config.ts serves the copy to browsers that accept it. Run after repainting: node scripts/world/avif.cjs
 */
const fs = require("node:fs"), path = require("node:path"), sharp = require("sharp");
const from = path.join(__dirname, "../../public/world"), to = path.join(from, "avif"), KEPT = 0.75;

(async () => {
  fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(to);
  const kinds = {};
  for (const file of fs.readdirSync(from).filter((name) => /^[a-z]+-(dawn|day|dusk|night)\.webp$/.test(name))) (kinds[file.split("-")[0]] ??= []).push(file);
  const chosen = [];
  let before = 0, after = 0;
  // A painting's four hours go together, so the fade from one to the next compares like with like.
  await Promise.all([0, 1, 2].map(async (lane) => {
    for (const [i, [kind, files]] of Object.entries(kinds).entries()) {
      if (i % 3 !== lane) continue;
      const old = files.map((file) => fs.statSync(path.join(from, file)).size).reduce((a, b) => a + b);
      if (old < 60_000) continue;
      const made = await Promise.all(files.map((file) => sharp(path.join(from, file)).avif({ quality: 60, effort: 5 }).toBuffer()));
      const size = made.reduce((sum, { length }) => sum + length, 0);
      if (size > old * KEPT) continue;
      files.forEach((file, n) => fs.writeFileSync(path.join(to, file.replace(".webp", ".avif")), made[n]));
      chosen.push(kind); before += old; after += size;
    }
  }));
  fs.writeFileSync(path.join(__dirname, "../../src/lib/avif.json"), `${JSON.stringify(chosen.sort())}\n`);
  console.log(`${chosen.length} of ${Object.keys(kinds).length} paintings: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
})();
