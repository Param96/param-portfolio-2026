/* The Storyteller's Haven: the Blog page. A small settlement round one great tree, a long way into the forest. Same brushes as places.js. */
/* global PLACES, c, al, rr, rng, ink, edges, wash, poly, spline, glow, mix, bounds, face, box, blob, shade, limb, wrapped, bridge, hut, stone, bush, cl, tuft, flower, blade, post, planks, windowPane, footing, isLit, LEAF, SKY, INK, R:writable, T, g */
const FLAME = "#ffb14a", FERN = ["#3f7a45", "#2f6440", "#5b9448", "#27553a", "#7fae4e"], BARK = ["#6b4a34", "#5a3d2c", "#7d5a40"];
/** Leaves seen through `d` of mist. */
const misty = (d, lit = LEAF.lit) => ({ mass: LEAF.mass.map((q) => mix(q, SKY[T].haze, d)), lit: lit.map((q) => mix(q, SKY[T].haze, d)) });
const AUTUMN = ["#f3d27a", "#e0a24e", "#b9c45a", "#7fb04c", "#4a7f3e"];

const WOODS = {
  wide: { k: 1, gap: -290, tree: [392, 712, 1], hut: [596, 742, 1.16], fire: [20, 806, 1], benches: [[-172, 822, 1, -1], [218, 828, 1, 1]], board: [-372, 712, 0.92], shelf: [214, 742, 0.92], door: [806, 742, 0.92], bridge: { x: -588, y: 724, s: 0.84 }, river: [[-728, 596, 8], [-668, 632, 17], [-594, 690, 34], [-600, 760, 56], [-660, 830, 80], [-750, 930, 110]], trail: [[-290, 604, 9], [-250, 640, 17], [-300, 684, 28], [-232, 740, 46], [-60, 816, 92], [0, 930, 150]], spur: [[-226, 744, 24], [-350, 748, 22], [-460, 734, 19]], home: [[20, 800, 34], [250, 800, 24], [450, 784, 22], [592, 752, 17]], sun: [-290, 420] },
  tall: { k: 0.56, gap: -92, tree: [150, 676, 0.6], hut: [134, 700, 0.72], fire: [4, 806, 0.72], benches: [[-108, 806, 0.62, -1], [120, 822, 0.62, 1]], board: [-132, 676, 0.5], shelf: [44, 716, 0.52], door: [188, 762, 0.42], bridge: { x: -176, y: 730, s: 0.36 }, river: [[-232, 630, 6], [-204, 660, 12], [-178, 704, 19], [-176, 748, 30], [-204, 800, 44], [-262, 900, 62]], trail: [[-92, 612, 5], [-70, 640, 10], [-96, 676, 17], [-60, 724, 30], [0, 800, 62], [10, 930, 96]], spur: [[-70, 722, 12], [-96, 726, 11], [-124, 729, 9]], home: [[10, 790, 20], [70, 764, 14], [130, 712, 9]], sun: [-92, 430] },
};

function air(w, h, X, n) {
  const k = SKY[T], q = g.createLinearGradient(0, 0, 0, 640), green = T === "night" ? "#1d4a52" : "#8fae7c"; k.stops.forEach((s, i) => q.addColorStop([0, 0.34, 0.7, 1][i], mix(s, green, T === "night" ? 0.18 : 0.3))); g.fillStyle = q; g.fillRect(0, 0, w, h);
  if (T === "night") for (let i = 0; i < w / 6; i++) { g.fillStyle = al("#fff8e0", rr(0.35, 1)); g.beginPath(); g.arc(rr(0, w), rr(0, 460), R() ** 4 * 2 + 0.5, 0, 7); g.fill(); }
  glow(X + n.sun[0], n.sun[1], 620 * (n.k + 0.2), T === "night" ? "#9fc4ff" : k.glow, { dawn: 0.95, day: 0.8, dusk: 0.95, night: 0.5 }[T]); glow(X + n.sun[0], n.sun[1] + 90, 260 * (n.k + 0.2), T === "night" ? "#cfe0ff" : "#fff6da", 0.55);
}
/** One line of trees, thinner and paler the further off it is, with a gap where the path goes. */
function rank(w, X, n, { base, d, wide, step, open, leaf }) {
  const col = BARK.map((q) => mix(q, SKY[T].haze, d)), list = []; for (let x = -60; x < w + 60; x += step * rr(0.7, 1.35)) list.push(x);
  const free = (x) => Math.abs(x - X - n.gap) > open;
  for (const x of list) if (free(x)) { const lean = rr(-26, 26), by = base + rr(-8, 14), ww = wide * rr(0.7, 1.3), p = [[x, by], [x + lean * 0.2, by - 200], [x + lean * 0.6, by - 420], [x + lean, -40]]; g.lineCap = "butt"; const L = p.map(([a, b], i) => [a - (ww / 2) * (1 - i * 0.14), b]), Q = p.map(([a, b], i) => [a + (ww / 2) * (1 - i * 0.14), b]).reverse(), sh = spline([...L, ...Q], true); g.lineCap = "round"; g.fillStyle = c(col[(R() * 3) | 0]); g.fill(sh); g.save(); g.clip(sh); for (let i = 0; i < 12; i++) { const a = x + rr(-ww, ww) * 0.6, b = rr(0, by); ink([[a, b], [a + 2, b + rr(40, 120)]], Math.max(1, ww * 0.06), mix(INK[T], SKY[T].haze, d), 0.4, false); } g.fillStyle = al(T === "night" ? "#8fb4e8" : SKY[T].glow, 0.28 * (1 - d * 0.6)); const side = x < X + n.gap ? 1 : -1; g.fillRect(x + (side > 0 ? ww * 0.22 : -ww * 0.5), -40, ww * 0.26, by + 40); g.restore(); if (d < 0.5) { ink(p.map(([a, b], i) => [a - (ww / 2) * (1 - i * 0.14), b]), 2.2, mix(INK[T], SKY[T].haze, d), 0.7, false); ink(p.map(([a, b], i) => [a + (ww / 2) * (1 - i * 0.14), b]), 2.2, mix(INK[T], SKY[T].haze, d), 0.7, false); } }
  // Their leaves meet overhead and stop short of the clearing.
  for (let x = -40; x < w + 40; x += step * 0.62) { const far = Math.min(1, Math.max(0, (Math.abs(x - X - n.gap) - open * 0.6) / (open * 1.6))), r = (54 + wide * 1.7) * (0.5 + far * 0.6); cl(x + rr(-14, 14), 20 + far * (base * 0.27) * rr(0.5, 1.1) - (1 - far) * 60, r, r * 0.8, leaf); }
  for (let i = 0; i < w / 26; i++) { const x = rr(0, w); if (Math.abs(x - X - n.gap) > open * 0.55) bush(x, base + rr(0, 18), rr(16, 34) * (1.3 - d), ["#3f7a45", "#4f8a4a", "#2f6440"][i % 3], d * (T === "dusk" ? 0.55 : 0.85), d < 0.4 ? 0.7 : 0); }
}
function rays(X, n, h) {
  if (T === "night") return; g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 9; i++) { const a = X + n.gap + (i - 4) * 92 * n.k + rr(-20, 20), wd = rr(26, 74) * n.k, q = g.createLinearGradient(0, 60, 0, h * 0.84); q.addColorStop(0, al(SKY[T].glow, 0)); q.addColorStop(0.35, al(SKY[T].glow, { dawn: 0.2, day: 0.2, dusk: 0.16 }[T])); q.addColorStop(1, al(SKY[T].glow, 0)); g.fillStyle = q; g.fill(poly([[a - wd * 0.3, 40], [a + wd * 0.3, 40], [a + wd + (i - 4) * 60 * n.k, h * 0.86], [a - wd + (i - 4) * 60 * n.k, h * 0.86]])); } g.restore();
}
function earth(w, h, top = 604) {
  const q = g.createLinearGradient(0, top, 0, h), e = []; q.addColorStop(0, c("#7fa95a")); q.addColorStop(0.42, c("#4f8a4a")); q.addColorStop(1, c("#2b5b3a")); for (let x = -30; x <= w + 30; x += 60) e.push([x, top + Math.sin(x * 0.009) * 9 + rr(-3, 3)]); g.fillStyle = q; g.fill(spline([[-40, h + 40], ...e, [w + 40, h + 40]], true));
  for (let i = 0; i < w / 4; i++) { const y = rr(top + 8, h), k = (y - top) / 300; g.fillStyle = al(c(FERN[(R() * 5) | 0]), rr(0.12, 0.36)); g.beginPath(); g.ellipse(rr(0, w), y, rr(26, 120) * (0.4 + k), rr(5, 16) * (0.4 + k), 0, 0, 7); g.fill(); }
}
const ribbon = (X, line, e = 0) => spline([...line.map(([x, y, r]) => [X + x - r - e, y]), ...line.map(([x, y, r]) => [X + x + r + e, y]).reverse()], true);
/** A trodden way, with stones let into it. */
function trail(X, line, flat = false) {
  const shape = (e) => (flat ? spline([...line.map(([x, y, r]) => [X + x, y - r * 0.4 - e]), ...line.map(([x, y, r]) => [X + x, y + r * 0.4 + e]).reverse()], true) : ribbon(X, line, e)); g.fillStyle = al(INK[T], 0.3); g.fill(shape(6)); g.fillStyle = c("#9d8152"); g.fill(shape(3)); g.fillStyle = c("#cdb07c"); g.fill(shape(0)); g.save(); g.clip(shape(0));
  for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < 26; j++) { const u = R(), [x0, y0, r0] = line[i], [x1, y1, r1] = line[i + 1], r = r0 + (r1 - r0) * u, x = X + x0 + (x1 - x0) * u + rr(-1, 1) * r, y = y0 + (y1 - y0) * u + (flat ? rr(-0.4, 0.4) * r : 0); if (j % 2) { g.fillStyle = al(c(R() < 0.5 ? "#e8d3a2" : "#8a6f46"), 0.4); g.beginPath(); g.ellipse(x, y, r * rr(0.1, 0.4), r * 0.07 + 1, 0, 0, 7); g.fill(); } else stone(x, y, Math.max(2.4, Math.min(24, r * rr(0.13, 0.27)))); } g.restore();
}
function river(X, n) {
  const wat = { dawn: ["#f3d6b0", "#7fb0ae"], day: ["#b5e4e6", "#4597a8"], dusk: ["#f0a184", "#4f5a8e"], night: ["#5d92bd", "#143055"] }[T], s = n.river; g.fillStyle = al(INK[T], 0.6); g.fill(ribbon(X, s, 9 * n.k + 2)); g.fillStyle = c("#7d6a48"); g.fill(ribbon(X, s, 7 * n.k + 1)); const p = ribbon(X, s), q = g.createLinearGradient(0, s[0][1], 0, 900); q.addColorStop(0, wat[0]); q.addColorStop(1, wat[1]); g.fillStyle = q; g.fill(p); g.save(); g.clip(p);
  for (let i = 0; i < 210; i++) { const y = rr(s[0][1], 900), k = (y - 580) / 320; g.fillStyle = al(R() < 0.6 ? mix(wat[0], "#ffffff", 0.5) : wat[1], rr(0.15, 0.5)); g.beginPath(); g.ellipse(X + rr(s[s.length - 1][0] - 140, s[0][0] + 200), y, rr(10, 56) * (0.3 + k), rr(0.8, 2.6) * (0.5 + k), 0, 0, 7); g.fill(); } g.lineWidth = 5; g.strokeStyle = al(INK[T], 0.4); g.stroke(p); g.restore();
  for (let i = 0; i < 60; i++) { const j = (R() * (s.length - 1)) | 0, u = R(), y = s[j][1] + (s[j + 1][1] - s[j][1]) * u, x = s[j][0] + (s[j + 1][0] - s[j][0]) * u, r = s[j][2] + (s[j + 1][2] - s[j][2]) * u, side = R() < 0.5 ? -1 : 1, k = (y - 560) / 330; if (R() < 0.5) stone(X + x + side * (r + 5), y, rr(8, 17) * (0.35 + k * 0.8) * (n.k + 0.2)); else tuft(X + x + side * (r + 9), y + 4, rr(15, 32) * (0.4 + k * 0.8) * (n.k + 0.2), FERN.map(c), true); }
}
/** The great tree. The settlement grew up round it. */
function elder(X, [tx, ty, s], n) {
  const at = (x, y) => [X + tx + x * s, ty + y * s], line = (p) => p.map((v) => at(...v)), wide = n.k === 1, leaf = { mass: LEAF.mass, lit: AUTUMN };
  shade(...at(0, 6), 300 * s, 30 * s, 0.36);
  for (const [x, y, r] of wide ? [[-420, -640, 130], [-250, -600, 140], [-60, -590, 150], [150, -580, 150], [340, -560, 150], [520, -520, 140], [690, -500, 130], [-560, -680, 90]] : [[-430, -590, 110], [-260, -640, 140], [-80, -640, 150], [110, -640, 150], [290, -610, 140], [450, -580, 110], [-160, -800, 140], [40, -830, 150], [230, -790, 140]]) cl(...at(x, y), r * s, r * s * 1.05, { mass: LEAF.mass, lit: ["#9cc65c", ...LEAF.lit.slice(1)] });
  limb(line([[70, -470], [230, -520], [400, -500], [560, -540]]), 74 * s, 16 * s); limb(line([[-60, -440], [-190, -500], [-340, -492], [-480, -540], [-600, -540]]), 80 * s, 13 * s); limb(line([[-250, -492], [-330, -560], [-380, -640]]), 34 * s, 10 * s); limb(line([[300, -508], [390, -600], [450, -680]]), 38 * s, 12 * s);
  limb(line([[0, 10], [-10, -120], [6, -260], [-6, -400], [10, -560], [0, -780]]), 236 * s, 150 * s);
  for (const p of [[[-70, -70], [-140, -10], [-236, 14], [-330, 20]], [[70, -70], [150, -14], [246, 10], [330, 16]], [[-30, -40], [-70, 20], [-140, 48]], [[34, -40], [80, 22], [160, 50]]]) limb(line(p), 78 * s, 8 * s);
  // A hollow, with a shelf of moss under it.
  const [hx, hy] = at(18, -300); g.save(); g.translate(hx, hy); g.scale(s, s); g.fillStyle = INK[T]; g.beginPath(); g.ellipse(0, 0, 35, 47, 0, 0, 7); g.fill(); g.fillStyle = c("#33211a"); g.beginPath(); g.ellipse(3, 5, 27, 38, 0, 0, 7); g.fill(); ink([[-40, 10], [-33, -40], [4, -58], [37, -32], [40, 18]], 6, c("#b98a62"), 0.75); g.restore();
  for (let i = 0; i < 64; i++) { const [x, y] = at(rr(-88, -10) + (i % 6 ? 0 : 60), rr(-520, 10)); g.fillStyle = al(c(FERN[i % 5]), 0.72); g.beginPath(); g.ellipse(x, y, rr(6, 22) * s, rr(3, 8) * s, rr(-0.5, 0.5), 0, 7); g.fill(); }
  for (const [x, y, r] of wide ? [[-520, -560, 70], [-420, -590, 92], [-300, -620, 104], [-140, -600, 96], [40, -620, 110], [220, -600, 108], [390, -570, 104], [540, -560, 100], [690, -560, 110], [-600, -520, 44], [610, -490, 60]] : [[-520, -560, 74], [-390, -570, 100], [-250, -570, 104], [-110, -590, 100], [40, -600, 110], [190, -580, 108], [340, -570, 108], [480, -560, 88], [-280, -700, 110], [-130, -740, 120], [30, -760, 124], [190, -730, 120], [330, -690, 104], [-120, -870, 100], [40, -900, 108], [180, -850, 96]]) cl(...at(x, y), r * s, r * s * 1.45, leaf);
}
/** A lantern on a cord. */
function lantern(x, top, len, s, seed = 0) {
  const y = top + len, sway = Math.sin(seed) * 5; ink([[x, top], [x + sway * 0.4, top + len / 2], [x + sway, y]], 2.4, INK[T], 0.95, false); g.save(); g.translate(x + sway, y); g.scale(s, s); face([[-13, 6], [13, 6], [15, 38], [-15, 38]], isLit() ? "#ffd98a" : "#d9cfae", { n: 2, w: 2.6 }); if (isLit()) { g.fillStyle = "#fff6cf"; g.beginPath(); g.ellipse(0, 24, 6, 9, 0, 0, 7); g.fill(); } edges([[0, 6], [0, 38]], 1.8); face([[-18, 6], [0, -8], [18, 6]], "#6b4632", { n: 2, w: 2.6 }); box(-17, 38, 34, 6, "#6b4632", { n: 1, w: 2.4 }); g.restore(); if (isLit()) { glow(x + sway, y + 22 * s, 120 * s, FLAME, T === "night" ? 0.62 : 0.42); glow(x + sway, y + 22 * s, 34 * s, "#fff0b8", 0.6); }
}
/** Books with nothing on their spines: only real writing gets a title. */
function spines(x, y, w, h) { let a = x; while (a < x + w - 7) { const bw = rr(7, 14), bh = h * rr(0.62, 0.94); if (R() < 0.12) { a += bw * 0.8; continue; } box(a, y - bh, Math.min(bw, x + w - a), bh, ["#a8453a", "#2f7370", "#c99a4e", "#5d4a7a", "#4f7d4e", "#d8c39a", "#7a3f2c"][(R() * 7) | 0], { n: 2, w: 1.7, edge: 0 }); if (R() < 0.6) ink([[a + 2, y - bh * 0.72], [a + bw - 2, y - bh * 0.72]], 1.6, c("#f0d9a0"), 0.8, false); a += bw; } }
const scene = (X, [x, y, s], draw) => { g.save(); g.translate(X + x, y); g.scale(s, s); draw(); g.restore(); };
function bookcase() {
  shade(0, 4, 84, 11); box(-70, -196, 140, 196, "#8a5d3c", { n: 12, w: 3.4, shade: 0.2 }); for (let r = 0; r < 4; r++) { const y = -14 - r * 44; box(-61, y - 37, 122, 38, "#3a261c", { n: 0, w: 2.2 }); spines(-58, y, 116, 34); box(-66, y, 132, 6, "#a87449", { n: 2, w: 2 }); }
  face([[-88, -190], [0, -238], [88, -190], [80, -180], [0, -222], [-80, -180]], "#6d4530", { n: 5, w: 3 }); for (let i = 0; i < 18; i++) { g.fillStyle = c(FERN[i % 5]); g.beginPath(); g.ellipse(rr(-76, 76), -190 - (1 - Math.abs(i - 9) / 9) * 34 + rr(-4, 4), rr(6, 13), rr(3, 6), 0, 0, 7); g.fill(); } footing(-74, 80, 6, 0.8);
}
function noticeboard() {
  shade(0, 4, 90, 10); post(-72, -186, 4, 12); post(72, -186, 4, 12); box(-88, -178, 176, 108, "#a5764c", { n: 14, w: 3.4 }); planks(-88, -178, 176, 108, 4); face([[-104, -176], [0, -218], [104, -176], [96, -166], [0, -204], [-96, -166]], "#6d4530", { n: 5, w: 3 });
  for (const [x, y, w, h, a, col] of [[-74, -164, 42, 52, -0.06, "#fbf1da"], [-22, -160, 48, 36, 0.05, "#f3dfb4"], [36, -164, 38, 54, 0.04, "#fff8e8"], [-20, -116, 46, 34, -0.05, "#f7e7c4"]]) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); box(-w / 2, -h / 2, w, h, col, { n: 3, w: 2 }); for (let i = 0; i < 4; i++) ink([[-w / 2 + 6, -h / 2 + 12 + i * 7], [w / 2 - rr(6, 18), -h / 2 + 12 + i * 7]], 1.3, INK[T], 0.4, false); g.fillStyle = c("#c8372f"); g.beginPath(); g.arc(0, -h / 2 + 3, 3.4, 0, 7); g.fill(); g.restore(); } footing(-90, 96, 6, 0.8);
}
/** A bench cut from one log. */
function bench(k) { shade(0, 6, 92, 10); for (const x of [-52, 52]) box(x - 13, -26, 26, 32, "#5d3f2c", { n: 3, w: 2.8 }); const p = [[-88, -44], [80, -46], [84, -24], [-86, -22]]; face(p, "#8d6243", { n: 12, w: 3.2, shade: 0.25 }); face([[-86, -46], [-70, -56], [88, -58], [80, -44]], "#c79a68", { n: 8, w: 2.8 }); ink([[-60, -51], [60, -52]], 1.6, INK[T], 0.4); g.fillStyle = c("#d8b27c"); g.beginPath(); g.ellipse(k > 0 ? 84 : -88, -35, 8, 13, 0, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.ellipse(k > 0 ? 84 : -88, -35, 3.6, 6.4, 0, 0, 7); g.lineWidth = 1.5; g.stroke(); footing(-90, 92, 9, 0.6); }
/** Stones and logs only: the flames are alive, and drawn on the page. */
function hearthstones() {
  g.fillStyle = al(INK[T], 0.42); g.beginPath(); g.ellipse(0, 4, 90, 28, 0, 0, 7); g.fill(); g.fillStyle = c("#6b563f"); g.beginPath(); g.ellipse(0, 1, 78, 23, 0, 0, 7); g.fill(); g.fillStyle = c("#2f2520"); g.beginPath(); g.ellipse(0, 0, 54, 15, 0, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; stone(Math.cos(a) * 68, Math.sin(a) * 19, 15); } for (const [p, wd] of [[[[-46, 8], [30, -20]], 17], [[[46, 8], [-28, -22]], 17], [[[-8, 12], [4, -30]], 15]]) { ink(p, wd + 5, INK[T], 1, false); ink(p, wd, c("#75503a"), 1, false); ink(p, wd * 0.3, c("#a87a54"), 0.7, false); }
  for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; stone(Math.cos(a) * 72, 5 + Math.sin(a) * 21, 18); } glow(0, -8, 120, FLAME, isLit() ? 0.7 : 0.34);
}
/** A round door in a bank of moss. It is not on any map. */
function burrowDoor() { blob([[-96, 8], [-90, -66], [-40, -112], [34, -114], [88, -64], [98, 8], [0, 14]], "#4b7f49", { n: 22, w: 3.2, shade: 0.24 }); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; stone(Math.cos(a) * 44, -34 + Math.sin(a) * 44, 12); } g.fillStyle = c("#7b4a2e"); g.beginPath(); g.arc(0, -34, 36, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(); for (const x of [-18, 0, 18]) ink([[x, -34 - Math.sqrt(1296 - x * x)], [x, -34 + Math.sqrt(1296 - x * x)]], 1.6, INK[T], 0.5, false); windowPane(-9, -56, 18, 18, true); g.fillStyle = "#e8b850"; g.beginPath(); g.arc(24, -30, 3.4, 0, 7); g.fill(); footing(-100, 104, 10, 1); }
function undergrowth(w, X, n, keep) {
  const spots = []; for (let i = 0; i < w * 0.62; i++) spots.push([rr(-10, w + 10), 622 + R() * 284]); spots.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { if (keep(x - X, y)) tuft(x, y, rr(9, 27) * (0.45 + (y - 620) / 270), FERN.map(c), y > 720); });
  for (let i = 0; i < w / 11; i++) { const x = rr(0, w), y = rr(640, 890), k = (y - 560) / 330; if (!keep(x - X, y)) continue; const col = ["#fff4ec", "#ffd76e", "#c9a6e8", "#ffc6d2", "#bfe0ff"][(R() * 5) | 0]; blade(x, y, 15 * k, rr(-3, 3), 1.8, c("#4c7a36")); flower(x, y - 15 * k, rr(3.4, 6.6) * k, c(col), { squash: 0.82 }); }
  for (let i = 0; i < w / 60; i++) { const x = rr(0, w), y = rr(660, 890), k = (y - 520) / 380; if (!keep(x - X, y)) continue; for (const [dx, s] of [[0, 1], [15, 0.7]]) { ink([[x + dx * k, y], [x + dx * k, y - 14 * s * k]], 7 * k, INK[T], 1, false); ink([[x + dx * k, y], [x + dx * k, y - 14 * s * k]], 4 * k, c("#f0e4cc"), 1, false); g.fillStyle = c("#c4543c"); g.beginPath(); g.ellipse(x + dx * k, y - 14 * s * k, 12 * s * k, 9 * s * k, 0, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke(); g.fillStyle = c("#fff4ec"); for (const q of [-5, 2]) { g.beginPath(); g.arc(x + dx * k + q * s * k, y - 18 * s * k, 1.7 * k, 0, 7); g.fill(); } } }
}
const fern = (x, y, s, k) => { for (let i = 0; i < 7; i++) { const a = -1.57 + (i - 3) * 0.36 + k * 0.1, L = s * rr(0.8, 1.15), p = Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [x + Math.cos(a) * L * u, y + Math.sin(a) * L * u + u * u * L * 0.34]; }), col = c(FERN[i % 5]); for (let j = 1; j < 6; j++) for (const q of [-1, 1]) { g.fillStyle = col; g.beginPath(); g.ellipse(p[j][0] + q * s * 0.07, p[j][1] + s * 0.02, s * 0.13 * (1.15 - j / 6), s * 0.042, a + q * 0.95, 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.4); g.lineWidth = 0.9; g.stroke(); } ink(p, Math.max(1.4, s * 0.026), INK[T], 0.8, false); } };
/** Two old trunks close by, so the scene is looked into and not at. */
function surround(w, X, n) { if (n.k < 1) { for (const k of [-1, 1]) { cl(X + k * 262, 6, 74, 90, LEAF); for (let i = 0; i < 4; i++) fern(X + k * rr(190, 290), 906, rr(46, 78), -k); } return; } for (const k of [-1, 1]) { limb([[X + k * 1120, 930], [X + k * 1096, 640], [X + k * 1112, 320], [X + k * 1090, -40]], 190, 150); for (const [x, y, r] of [[1080, 30, 170], [930, -6, 140], [800, -30, 100], [1160, 190, 130]]) cl(X + k * x, y, r, r * 1.2, LEAF); for (let i = 0; i < 9; i++) fern(X + k * rr(790, 1190), rr(880, 912), rr(74, 132), -k); } }
function light(w, h, X, n, spots) {
  const hz = SKY[T].haze, m = g.createLinearGradient(0, 500, 0, 700); m.addColorStop(0, al(hz, 0)); m.addColorStop(0.5, al(hz, { dawn: 0.42, day: 0.12, dusk: 0.22, night: 0.2 }[T])); m.addColorStop(1, al(hz, 0)); g.fillStyle = m; g.fillRect(0, 500, w, 200);
  if (T !== "night") glow(X + n.sun[0], n.sun[1], 760 * (n.k + 0.2), SKY[T].glow, T === "day" ? 0.2 : 0.36, "soft-light"); if (isLit()) for (const [x, y, r] of spots) { glow(X + x, y, r, FLAME, T === "night" ? 0.4 : 0.26); glow(X + x, y, r * 1.5, "#ffcf7a", T === "night" ? 0.5 : 0.3, "soft-light"); }
  const v = g.createLinearGradient(0, h - 170, 0, h); v.addColorStop(0, al(INK[T], 0)); v.addColorStop(1, al(INK[T], 0.46)); g.fillStyle = v; g.fillRect(0, h - 170, w, 170);
}
function forest(w, X, n) { rank(w, X, n, { base: 590, d: 0.72, wide: 17, step: 44, open: 120 * n.k, leaf: misty(0.66) }); rank(w, X, n, { base: 600, d: 0.5, wide: 30, step: 84, open: 190 * n.k, leaf: misty(0.44) }); rank(w, X, n, { base: 612, d: 0.24, wide: 52, step: 168, open: 330 * n.k, leaf: misty(0.2) }); }
const near = (line, x, y, room, flat) => line.some(([x0, y0, r0], i) => { const q = line[i + 1]; if (!q) return false; for (let u = 0; u <= 1; u += 0.1) { const r = r0 + (q[2] - r0) * u, dx = x - x0 - (q[0] - x0) * u, dy = y - y0 - (q[1] - y0) * u; if (flat ? Math.abs(dx) < 30 && Math.abs(dy) < r * 0.4 + room : Math.abs(dy) < 16 && Math.abs(dx) < r + room) return true; } return false; });

function woods(w, h) {
  const n = w > h ? WOODS.wide : WOODS.tall, X = w / 2, k = n.k; air(w, h, X, n); forest(w, X, n); earth(w, h); rays(X, n, h); river(X, n); trail(X, n.trail); trail(X, n.spur, true); trail(X, n.home, true);
  const b = { ...n.bridge, x: X + n.bridge.x }; bridge(b, "back"); bridge(b, "front");
  elder(X, n.tree, n); bush(X + n.hut[0] + 150 * n.hut[2], n.hut[1], 48 * n.hut[2], "#3f7a45", 0); hut(X + n.hut[0], n.hut[1], n.hut[2]); footing(X + n.hut[0] - 86 * n.hut[2], X + n.hut[0] - 26 * n.hut[2], n.hut[1] + 4, 1.1 * k); footing(X + n.hut[0] + 26 * n.hut[2], X + n.hut[0] + 108 * n.hut[2], n.hut[1] + 4, 1.1 * k);
  scene(X, n.door, burrowDoor); scene(X, n.shelf, bookcase); scene(X, n.board, noticeboard);
  undergrowth(w, X, n, (x, y) => !near(n.trail, x, y, 8) && !near(n.river, x, y, 10) && !near(n.spur, x, y, 5, true) && !near(n.home, x, y, 5, true) && Math.hypot((x - n.fire[0]) / 1.9, y - n.fire[1]) > 82 * k && !(y < n.hut[1] + 6 && Math.abs(x - n.hut[0] - 10) < 110 * n.hut[2]) && !(Math.abs(x - n.bridge.x) < 180 * n.bridge.s && Math.abs(y - n.bridge.y + 10) < 44 * n.bridge.s) && !(y < n.tree[1] - 6 && Math.abs(x - n.tree[0]) < 120 * n.tree[2]) && ![n.shelf, n.board, n.door].some(([a, bb, s]) => Math.abs(x - a) < 96 * s && y < bb + 4));
  for (const [x, y, s, side] of n.benches) scene(X, [x, y, s], () => bench(side)); scene(X, n.fire, hearthstones);
  (k === 1 ? [[46, 190, 164, 0.86], [118, 196, 82, 1.05], [204, 196, 176, 0.86], [604, 186, 104, 1], [716, 176, 196, 0.86], [862, 166, 110, 1.05]] : [[-126, 238, 58, 0.62], [-72, 250, 104, 0.52], [-10, 262, 60, 0.6], [196, 250, 96, 0.6]]).forEach(([x, y, len, s], i) => lantern(X + x, y, len, s, i * 1.7)); surround(w, X, n);
  light(w, h, X, n, [[n.fire[0], n.fire[1] - 20, 420 * k], [n.hut[0], n.hut[1] - 50 * n.hut[2], 260 * k]]);
}

const EXIT = {
  wide: { k: 1, gap: 210, hut: [-540, 646, 0.72], tree: [-650, 642, 0.46], fire: [-300, 812, 0.9], benches: [[-478, 832, 0.86, -1]], trail: [[-530, 652, 9], [-430, 672, 15], [-250, 712, 26], [40, 760, 40], [400, 800, 56], [820, 850, 84], [1260, 920, 120]], sun: [210, 440] },
  tall: { k: 0.56, gap: 60, hut: [-128, 640, 0.4], tree: [-168, 638, 0.26], fire: [-92, 812, 0.6], benches: [], trail: [[-110, 646, 5], [-70, 668, 8], [0, 704, 14], [60, 756, 22], [150, 812, 34], [300, 900, 56]], sun: [60, 440] },
};
/** The Forest Exit: the settlement small behind you, one last fire, and the way out. */
function parting(w, h) {
  const n = w > h ? EXIT.wide : EXIT.tall, X = w / 2; air(w, h, X, n); rank(w, X, n, { base: 590, d: 0.72, wide: 17, step: 44, open: 230 * n.k, leaf: misty(0.66) }); rank(w, X, n, { base: 602, d: 0.46, wide: 32, step: 96, open: 430 * n.k, leaf: misty(0.4) }); earth(w, h); rays(X, n, h);
  elder(X, n.tree, { k: 0.5 }); hut(X + n.hut[0], n.hut[1], n.hut[2]); trail(X, n.trail, true); undergrowth(w, X, n, (x, y) => !near(n.trail, x, y, 8, true) && Math.hypot((x - n.fire[0]) / 1.9, y - n.fire[1]) > 78 * n.k && !(y < n.hut[1] + 4)); for (const [x, y, s, side] of n.benches) scene(X, [x, y, s], () => bench(side)); scene(X, n.fire, hearthstones);
  for (const [x, y, s] of n.k === 1 ? [[-60, 742, 0.86], [330, 772, 1], [700, 806, 1.15]] : [[-34, 690, 0.5], [78, 744, 0.62]]) { shade(X + x, y + 4, 20 * s, 4 * s); post(X + x, y - 132 * s, y + 4, 8 * s); ink([[X + x, y - 130 * s], [X + x + 30 * s, y - 132 * s]], 6 * s, INK[T], 1, false); lantern(X + x + 28 * s, y - 132 * s, 12 * s, 0.9 * s, x); footing(X + x - 16 * s, X + x + 18 * s, y + 6, 0.8 * s); }
  surround(w, X, n); light(w, h, X, n, [[n.fire[0], n.fire[1] - 20, 340 * n.k], [n.hut[0], n.hut[1] - 40, 150 * n.k]]);
}
/** The forest floor, under everything further in. Repeats both ways, and stays quiet behind words. */
function glade(w, h) {
  const pick = rng(71), many = (count, seed, reach, draw) => { for (let i = 0; i < count; i++) wrapped(seed + i, pick() * w, pick() * h, reach, w, h, draw); }; g.fillStyle = c("#24472f"); g.fillRect(0, 0, w, h);
  many(110, 0, 210, (x, y) => { g.fillStyle = al(c(["#33613c", "#1a3626", "#3d6b3e"][(R() * 3) | 0]), rr(0.1, 0.24)); g.beginPath(); g.ellipse(x, y, rr(60, 200), rr(26, 90), rr(0, 3), 0, 7); g.fill(); });
  many(190, 500, 40, (x, y) => tuft(x, y, rr(10, 24), ["#3a6b40", "#2f5a38", "#477a45"].map(c), false));
  many(120, 1000, 26, (x, y) => { const r = rr(6, 13), a = rr(0, 6.3); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = al(c(["#a8793c", "#8a5a34", "#6f8a44", "#b99a4e"][(R() * 4) | 0]), 0.55); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.8, r, 0); g.quadraticCurveTo(0, r * 0.8, -r, 0); g.fill(); g.strokeStyle = al(INK[T], 0.35); g.lineWidth = 1; g.stroke(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore(); });
  many(14, 2000, 20, (x, y) => stone(x, y, rr(4, 9), 0));
}
/** Ferns and roots along the edge between two clearings. Repeats sideways. */
function ferns(w, h) {
  const pick = rng(73); for (let i = 0; i < 26; i++) { const x0 = pick() * w; wrapped(i, x0, 0, 120, w, 0, (x) => fern(x, h - 26 + rr(-6, 8), rr(48, 92), rr(-1, 1))); }
  const e = (x) => h - 34 + Math.sin((x / w) * 6.283 * 3) * 7, line = Array.from({ length: 61 }, (_, i) => [(i / 60) * w, e((i / 60) * w)]), bank = poly([...line, [w, h + 9], [0, h + 9]]); g.fillStyle = c("#4b3a2a"); g.fill(bank); ink(line, 4, INK[T], 1, false);
  for (let i = 0; i < 120; i++) { const x0 = pick() * w; wrapped(300 + i, x0, 0, 30, w, 0, (x) => { g.fillStyle = c(FERN[(R() * 5) | 0]); g.beginPath(); g.ellipse(x, e(x0) + rr(-2, 12), rr(9, 24), rr(5, 10), 0, 0, 7); g.fill(); }); } for (let i = 0; i < 26; i++) { const x0 = pick() * w; wrapped(700 + i, x0, 0, 24, w, 0, (x) => stone(x, e(x0) + rr(14, 26), rr(5, 12))); }
  g.fillStyle = c("#24472f"); g.fillRect(0, h - 5, w, 6);
}
Object.assign(PLACES, { woods: { size: [2400, 900], seed: 101, draw: woods }, woodstall: { size: [800, 900], seed: 102, draw: woods }, parting: { size: [2400, 900], seed: 103, draw: parting }, partingtall: { size: [800, 900], seed: 104, draw: parting }, glade: { size: [900, 900], seed: 105, draw: glade }, ferns: { size: [1200, 170], seed: 106, draw: ferns } });
