/**
 * Draws the site's icons and the pictures for shared links from its own lotus, fonts and paintings. Needs a local Chrome:
 *   node scripts/world/brand.mjs
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../../", import.meta.url)), at = (path) => join(root, path);
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WOOD = "#5b3823", GOLD = "#ffd98a", INK = "#2a1d18";

/** The signboard's lotus, with fuller petals so that it still reads at sixteen pixels. */
const petals = (scale) => `<g transform="translate(32 32) scale(${scale})" fill="${GOLD}">${[0, 60, 120, 180, 240, 300].map((turn) => `<path d="M0-3.4C-8.6-11-7.4-20 0-27C7.4-20 8.6-11 0-3.4Z" transform="rotate(${turn})"/>`).join("")}</g>`;
const icon = (corner, scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${corner}" fill="${WOOD}"/>${petals(scale)}</svg>`;
const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 64) * 4 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico file is a short list of pictures in one file. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(pictures.length, 4);
  let offset = head.length;
  pictures.forEach(([size, data], i) => {
    const row = 6 + 16 * i;
    head.writeUInt8(size, row); head.writeUInt8(size, row + 1); head.writeUInt16LE(1, row + 4); head.writeUInt16LE(32, row + 6);
    head.writeUInt32LE(data.length, row + 8); head.writeUInt32LE(offset, row + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pictures.map(([, data]) => data)]);
}

mkdirSync(at("public/icons"), { recursive: true });
mkdirSync(at("public/social"), { recursive: true });
const tab = icon(14, 1.06);
writeFileSync(at("src/app/icon.svg"), tab);
writeFileSync(at("src/app/favicon.ico"), ico(await Promise.all([16, 32, 48].map(async (size) => [size, await png(tab, size)]))));
writeFileSync(at("src/app/apple-icon.png"), await png(icon(0, 0.92), 180)); // iOS rounds the corners itself.
writeFileSync(at("public/icons/icon-192.png"), await png(tab, 192));
writeFileSync(at("public/icons/icon-512.png"), await png(tab, 512));
writeFileSync(at("public/icons/maskable-512.png"), await png(icon(0, 0.74), 512)); // Android may cut it to a circle.

const PAGES = { home: ["wide", "Param Patel", "The Unfolding Mind"], projects: ["yard", "Projects", "Param Patel"], research: ["nave", "Research", "Param Patel"], "ai-lab": ["nexus", "AI Lab", "Param Patel"], blog: ["woods", "Blog", "Param Patel"], contact: ["outpost", "Contact", "Param Patel"] };
const inline = (path, type) => `data:${type};base64,${readFileSync(at(path)).toString("base64")}`;
const work = mkdtempSync(join(tmpdir(), "brand-"));
try {
  for (const [name, [painting, title, line]] of Object.entries(PAGES)) {
    const page = join(work, `${name}.html`), shot = join(work, `${name}.png`);
    writeFileSync(page, `<!doctype html><style>
      @font-face { font-family: F; src: url(${inline("src/app/fonts/fraunces-latin.woff2", "font/woff2")}); font-weight: 400 700; }
      * { margin: 0; box-sizing: border-box; } body { width: 1200px; height: 630px; overflow: hidden; display: grid; place-items: center; background: ${INK} url(${inline(`public/world/${painting}-day.webp`, "image/webp")}) 50% 100% / cover; font-family: F, serif; }
      .board { position: relative; display: grid; justify-items: center; gap: 6px; min-width: 620px; padding: 34px 74px 38px; border: 6px solid ${INK}; border-radius: 22px 18px 24px 17px; background: repeating-linear-gradient(2deg, #0000 0 26px, #0002 26px 28px), linear-gradient(#91603a, #7a4d2c); box-shadow: 0 10px 0 ${INK}, 0 26px 50px #0007; color: #fff3dc; text-align: center; }
      .board::before, .board::after { content: ""; position: absolute; bottom: 100%; width: 9px; height: 300px; background: #c79a5e; border: 3px solid ${INK}; } .board::before { left: 90px; } .board::after { right: 90px; }
      svg { width: 84px; } h1 { font: 700 84px/1.08 F; letter-spacing: -.01em; } p { font: 600 36px/1.3 F; color: ${GOLD}; } small { margin-top: 10px; font: 600 25px/1 F; opacity: .9; }
    </style><div class="board"><svg viewBox="4 4 56 56">${petals(1)}</svg><h1>${title}</h1><p>${line}</p><small>parampatel.in</small></div>`);
    execFileSync(chrome, ["--headless=new", "--hide-scrollbars", `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${shot}`, `file://${page}`], { stdio: "ignore", timeout: 40_000 });
    await sharp(shot).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 82, mozjpeg: true }).toFile(at(`public/social/${name}.jpg`));
  }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
