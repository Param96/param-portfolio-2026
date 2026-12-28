/* The places along the homepage path. Same brushes and light as paint.js. */
/* global BRANCHES, c, al, rr, rng, ink, edges, wash, poly, spline, glow, tuft, flower, bush, stone, blade, limb, cl, mix, INK, GRASS, SKY, R:writable, T, g */
const LEAF = { mass: ["#2f6440", "#3f7a45", "#27553a"], lit: ["#cfe38a", "#9cc65c", "#7fb04c", "#5f9440", "#4a7f3e"] };
const isLit = () => T !== "day";
const bounds = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; };
/** A flat painted face with hand-ruled edges. */
const face = (p, col, o = {}) => { wash(poly(p), c(col), bounds(p), { n: 14, ...o }); edges([...p, p[0]], o.w ?? 2.8); };
/** The same with a soft outline. */
const blob = (p, col, o = {}) => { wash(spline(p, true), c(col), bounds(p), { n: 12, ...o }); ink([...p, p[0], p[1]].map((q, i, a) => (i < a.length - 1 ? [(q[0] + a[i + 1][0]) / 2, (q[1] + a[i + 1][1]) / 2] : null)).filter(Boolean), o.w ?? 2.8, INK[T], 0.95, false); };
const box = (x, y, w, h, col, o) => face([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, o);
const shade = (x, y, rx, ry, a = 0.3) => { g.save(); g.filter = "blur(5px)"; g.fillStyle = al(INK[T], a); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); };
/** Grass and flowers that settle a building into the ground. */
function footing(x0, x1, y, k = 1) {
  for (let x = x0; x < x1; x += rr(7, 14)) tuft(x, y + rr(0, 7), rr(11, 21) * k, GRASS.map(c), true);
  for (let x = x0; x < x1; x += rr(26, 60)) { const h = rr(9, 20) * k; blade(x, y + 6, h, rr(-3, 3), 2, c("#4c7a36")); flower(x, y + 6 - h, rr(4, 6.4) * k, c(["#fff4ec", "#ffc6d2", "#ffd76e", "#c9a6e8"][(R() * 4) | 0]), { squash: 0.85 }); }
}
function windowPane(x, y, w, h, round) {
  const p = new Path2D(); if (round) { p.moveTo(x, y + h); p.lineTo(x, y + w / 2); p.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); p.lineTo(x + w, y + h); p.closePath(); } else p.rect(x, y, w, h);
  g.fillStyle = isLit() ? "#ffcf6b" : c("#5d6f78"); g.fill(p); g.save(); g.clip(p); g.fillStyle = isLit() ? al("#fff3c0", 0.7) : al("#cfe6ea", 0.35); g.fill(poly([[x, y + h * 0.7], [x + w * 0.8, y], [x + w, y], [x + w, y + h * 0.2], [x + w * 0.2, y + h], [x, y + h]])); g.restore();
  g.strokeStyle = INK[T]; g.lineWidth = 6; g.stroke(p); g.strokeStyle = c("#7a4f33"); g.lineWidth = 3; g.stroke(p); ink([[x + w / 2, y + 2], [x + w / 2, y + h]], 2.2, c("#5d3a26"), 1, false); ink([[x, y + h * 0.55], [x + w, y + h * 0.55]], 2.2, c("#5d3a26"), 1, false);
  if (isLit()) glow(x + w / 2, y + h / 2, w * 2.6, "#ffb54a", T === "night" ? 0.5 : 0.28, "source-atop");
}
function planks(x, y, w, h, n, dir = "h") { for (let i = 1; i < n; i++) { const k = i / n; if (dir === "h") ink([[x, y + h * k + rr(-1, 1)], [x + w, y + h * k + rr(-1, 1)]], 1.3, INK[T], 0.45); else ink([[x + w * k + rr(-1, 1), y], [x + w * k + rr(-1, 1), y + h]], 1.3, INK[T], 0.45); } }
function shingles(p, rows, cols, tones) {
  const [x, y, w, h] = bounds(p); wash(poly(p), c(tones[0]), [x, y, w, h], { n: 6 }); g.save(); g.clip(poly(p));
  for (let r = 0; r <= rows; r++) for (let i = -1; i <= cols; i++) { const sw = w / cols, sh = h / rows, sx = x + (i + (r % 2) * 0.5) * sw, sy = y + r * sh - 2; g.fillStyle = c(tones[(R() * tones.length) | 0]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw - 1, sy + sh * 0.8); g.quadraticCurveTo(sx + sw / 2, sy + sh * 1.35, sx + 1, sy + sh * 0.8); g.closePath(); g.fill(); g.strokeStyle = al(INK[T], 0.5); g.lineWidth = 1; g.stroke(); }
  g.restore(); edges([...p, p[0]], 3.6, 1);
}
function bricks(p, col, n) { const [x, y, w, h] = bounds(p); wash(poly(p), c(col), [x, y, w, h], { n: 20, shade: 0.28 }); g.save(); g.clip(poly(p)); for (let i = 0; i < n; i++) { const bx = rr(x, x + w), by = y + Math.round(rr(0, h) / 13) * 13, bw = rr(12, 24); g.fillStyle = al(c(mix(col, R() < 0.5 ? "#ffffff" : "#4b3a36", rr(0.1, 0.3))), 0.8); g.fillRect(bx, by, bw, 10); g.strokeStyle = al(INK[T], 0.4); g.lineWidth = 1; g.strokeRect(bx, by, bw, 10); } const s = g.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, al(INK[T], 0)); s.addColorStop(1, al(INK[T], 0.3)); g.fillStyle = s; g.fillRect(x, y, w, h); g.restore(); edges([...p, p[0]], 3); }
const post = (x, y0, y1, w, col = "#8c5c39") => { face([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1], [x - w / 2, y1]], col, { n: 4, w: 2.2 }); };
function pennant(x, y, w, h, col) { const p = [[x, y], [x + w * 0.5, y + h * 0.12], [x + w, y + h * 0.42], [x + w * 0.45, y + h * 0.66], [x, y + h]]; face(p, col, { n: 4, w: 2.2 }); }
function bunting(a, b, sag, n) { const at = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * u) * sag]; for (let i = 0; i < n; i++) { const p = at((i + 0.12) / n), q = at((i + 0.88) / n); face([p, q, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 17]], ["#c8372f", "#e8b850", "#2f7370", "#fbf1da"][i % 4], { n: 2, w: 1.6 }); } ink(Array.from({ length: 9 }, (_, i) => at(i / 8)), 2.2, INK[T], 1, false); }
function crate(x, y, w, h, fill) { box(x, y - h, w, h, "#b07c4e", { n: 5 }); planks(x, y - h, w, h, 3); if (fill) for (let i = 0; i < w / 9; i++) { const px = x + 6 + i * 9; g.fillStyle = c(fill[i % fill.length]); g.beginPath(); g.arc(px, y - h - 2 + rr(-3, 1), 6, 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.8); g.lineWidth = 1.6; g.stroke(); } }
/** Paints an item again on the far side of the tile, with the same strokes, so edges meet. */
function wrapped(i, x, y, reach, w, h, draw) { for (const dx of [0, -w, w]) for (const dy of h ? [0, -h, h] : [0]) { const px = x + dx, py = y + dy; if (px < -reach || px > w + reach || (h && (py < -reach || py > h + reach))) continue; R = rng(i * 7919 + 13); draw(px, py); } }

function ground(w, h) {
  const base = c("#7aa94e"), pick = rng(77); g.fillStyle = base; g.fillRect(0, 0, w, h); const many = (n, seed, reach, make) => { for (let i = 0; i < n; i++) { const x = pick() * w, y = pick() * h; wrapped(seed + i, x, y, reach, w, h, make); } };
  many(120, 0, 330, (x, y) => { const r = rr(70, 230), col = R() < 0.55 ? c("#a9cf6a") : c("#5d9440"); g.fillStyle = al(col, rr(0.05, 0.13)); g.fill(spline(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283, q = r * rr(0.65, 1.2); return [x + Math.cos(a) * q * 1.35, y + Math.sin(a) * q * 0.62]; }), true)); });
  many(260, 1000, 60, (x, y) => { g.strokeStyle = al(c(R() < 0.5 ? "#b9da78" : "#5b8a3e"), 0.3); g.lineWidth = rr(1, 2); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y + rr(-6, 3), x + rr(24, 54), y + rr(-2, 5)); g.stroke(); });
  const soft = GRASS.map((q) => mix(c(q), base, 0.25));
  many(330, 2000, 40, (x, y) => tuft(x, y, rr(9, 22), soft, R() < 0.5));
  for (let k = 0; k < 15; k++) { const cx = pick() * w, cy = pick() * h, col = ["#fff4ec", "#ffc6d2", "#ffd76e", "#c9a6e8"][k % 4]; for (let i = 0; i < 7; i++) wrapped(4000 + k * 20 + i, cx + (pick() - 0.5) * 120, cy + (pick() - 0.5) * 70, 40, w, h, (x, y) => { const q = rr(9, 17); blade(x, y, q, rr(-3, 3), 1.8, c("#4c7a36")); flower(x, y - q, rr(3.6, 6), c(col), { squash: 0.82 }); }); }
  many(16, 6000, 30, (x, y) => stone(x, y, rr(4, 9)));
}
function hedge(w, h) {
  const pick = rng(5), rows = [[h - 46, 30, 46, 26], [h - 26, 22, 34, 30], [h - 12, 14, 22, 26]];
  rows.forEach(([y, s0, s1, n], r) => { for (let i = 0; i < n; i++) { const x = ((i + pick() * 0.7) / n) * w, col = ["#4a7b3c", "#5f9044", "#3f6f3c", "#86a046", pick() < 0.45 ? "#d88a94" : "#5f9044"][(pick() * 5) | 0]; wrapped(r * 500 + i, x, y + pick() * 9, 60, w, 0, (px, py) => bush(px, py, rr(s0, s1), col, 0.02)); } });
  for (let i = 0; i < 110; i++) wrapped(3000 + i, pick() * w, h - 3 - pick() * 9, 30, w, 0, (x, y) => tuft(x, y, rr(12, 24), GRASS.map(c), true));
}
function stream(w, h) {
  const mid = (x) => h * 0.5 + Math.sin((x / w) * 12.566) * 17, half = (x) => 52 + Math.sin((x / w) * 18.85 + 1) * 7, band = (e) => { const top = [], low = []; for (let x = -40; x <= w + 40; x += 20) { top.push([x, mid(x) - half(x) - e + Math.sin((x / w) * 188.5) * 3]); low.push([x, mid(x) + half(x) + e + Math.sin((x / w) * 150.8) * 3]); } return poly([...top, ...low.reverse()]); };
  const water = { dawn: ["#f3cfa6", "#8fb6bb"], day: ["#a9dff0", "#4aa3c4"], dusk: ["#f0a184", "#5b5a94"], night: ["#4f7fb0", "#122a58"] }[T], q = g.createLinearGradient(0, h * 0.3, 0, h * 0.75); q.addColorStop(0, water[1]); q.addColorStop(0.5, water[0]); q.addColorStop(1, water[1]);
  g.fillStyle = al(INK[T], 0.6); g.fill(band(20)); g.fillStyle = c("#8d7048"); g.fill(band(17)); g.fillStyle = c("#b39263"); g.fill(band(8)); g.save(); g.clip(band(0)); g.fillStyle = q; g.fillRect(0, 0, w, h); const pick = rng(9);
  for (let i = 0; i < 260; i++) wrapped(i, pick() * w, h * 0.22 + pick() * h * 0.56, 90, w, 0, (x, y) => { g.fillStyle = al(R() < 0.6 ? mix(water[0], "#ffffff", 0.5) : water[1], rr(0.12, 0.45)); g.beginPath(); g.ellipse(x, y, rr(12, 58), rr(1, 2.6), 0, 0, 7); g.fill(); }); g.lineWidth = 6; g.strokeStyle = al(INK[T], 0.4); g.stroke(band(0)); g.restore();
  for (let i = 0; i < 150; i++) { const x = pick() * w, up = pick() < 0.5, side = pick(); if (Math.abs(x - w / 2) < 70) continue; wrapped(900 + i, x, 0, 40, w, 0, (px) => { const wx = ((px % w) + w) % w, y = mid(wx) + (up ? -1 : 1) * (half(wx) + 9); if (side < 0.42) stone(px, y, rr(7, 16)); else tuft(px, y + 7, rr(16, 30), GRASS.map(c), true); }); }
  // Stepping stones where the path crosses.
  [[-14, -46, 25], [16, -12, 28], [-12, 24, 29], [15, 58, 26]].forEach(([dx, dy, r]) => { g.fillStyle = al(INK[T], 0.3); g.beginPath(); g.ellipse(w / 2 + dx, mid(w / 2) + dy + 9, r * 1.2, r * 0.6, 0, 0, 7); g.fill(); stone(w / 2 + dx, mid(w / 2) + dy, r); });
}
function oak(w, h) {
  const x = w / 2, y = h - 40; shade(x, y + 4, 250, 24, 0.35); const tone3 = (list) => list.forEach(([a, b, r]) => cl(x + a, b, r, r * 1.3, LEAF));
  tone3([[-250, 330, 125], [250, 330, 125], [-120, 190, 130], [120, 190, 130], [0, 130, 110], [-340, 430, 75], [340, 430, 75]]);
  limb([[x, y + 4], [x - 4, y - 90], [x + 4, y - 190], [x, y - 285]], 150, 92); [[[x - 40, y - 60], [x - 90, y - 8], [x - 170, y + 14]], [[x + 40, y - 60], [x + 92, y - 6], [x + 180, y + 16]], [[x - 10, y - 40], [x - 26, y + 8], [x - 60, y + 26]], [[x + 14, y - 40], [x + 36, y + 10], [x + 70, y + 28]]].forEach((p) => limb(p, 56, 7));
  // Lower boughs first, so the upper ones cross in front of them.
  ["data", "business", "softdev", "lead", "ai", "cloud", "aitools", "design", "research"].forEach((id, i) => limb(BRANCHES[id], [58, 58, 56, 56, 50, 50, 34, 34, 42][i], 10));
  g.save(); g.translate(x + 18, y - 176); g.fillStyle = INK[T]; g.beginPath(); g.ellipse(0, 0, 20, 27, 0, 0, 7); g.fill(); g.fillStyle = c("#3a2418"); g.beginPath(); g.ellipse(2, 3, 14, 20, 0, 0, 7); g.fill(); ink([[-23, 6], [-18, -25], [4, -34], [22, -17], [23, 12]], 3.5, c("#b98a62"), 0.8); g.restore();
  tone3([[-330, 330, 78], [330, 330, 78], [-215, 255, 88], [215, 255, 88], [-110, 96, 88], [112, 92, 88], [0, 92, 76], [-280, 440, 58], [285, 440, 58], [-140, 318, 50], [148, 312, 48], [0, 200, 62], [-385, 400, 46], [385, 400, 46]]);
  footing(x - 190, x + 200, y + 12); if (isLit()) glow(x, 420, 380, "#ffb54a", T === "night" ? 0.16 : 0.12, "source-atop");
}
function smallTree(w, h, leaf, crown) { const x = w / 2, y = h - 24; shade(x, y + 3, 70, 10); crown.slice(0, 3).forEach(([a, b, r]) => cl(x + a, b, r, r * 1.2, leaf)); limb([[x, y - 70], [x - 26, y - 130], [x - 56, y - 180]], 22, 7); limb([[x, y - 70], [x + 26, y - 125], [x + 58, y - 170]], 22, 7); limb([[x, y + 4], [x + 5, y - 50], [x - 4, y - 100], [x, y - 170]], 42, 16); [[-1, 40], [1, 44]].forEach(([d, r]) => limb([[x + d * 8, y - 18], [x + d * r * 0.6, y + 2], [x + d * r, y + 8]], 20, 4)); crown.slice(3).forEach(([a, b, r]) => cl(x + a, b, r, r * 1.35, leaf)); footing(x - 60, x + 60, y + 6, 0.9); }
function tower(w, h) {
  const x = w / 2 - 10, y = h - 30; shade(x, y + 2, 130, 16); bush(x - 105, y + 4, 34, "#4a7b3c", 0); bush(x + 118, y + 4, 28, "#5f9044", 0);
  bricks([[x - 78, y], [x - 62, y - 235], [x + 62, y - 235], [x + 78, y]], "#b9aa94", 130); box(x - 74, y - 250, 148, 18, "#8c5c39", { n: 5 });
  // Dome with its slit and telescope.
  limb([[x + 14, y - 300], [x + 70, y - 344], [x + 128, y - 386]], 30, 24); face([[x + 116, y - 404], [x + 140, y - 372], [x + 150, y - 380], [x + 126, y - 412]], "#e8b850", { n: 2 });
  const dome = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; return [x + Math.cos(a) * 74, y - 250 - Math.sin(a) * 84]; }); face(dome, "#2f7370", { n: 16, shade: 0.35, w: 3.2 }); [-0.5, 0.45].forEach((k) => ink(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * 1.57; return [x + 74 * k * Math.cos(a), y - 250 - Math.sin(a) * 84]; }), 1.6, INK[T], 0.6)); face([[x + 2, y - 330], [x + 30, y - 322], [x + 44, y - 262], [x + 12, y - 262]], isLit() ? "#ffd98a" : "#28424a", { n: 2 }); ink([[x, y - 334], [x, y - 352]], 3.4, INK[T], 1, false); g.fillStyle = c("#e8b850"); g.beginPath(); g.arc(x, y - 354, 5, 0, 7); g.fill();
  windowPane(x - 17, y - 205, 34, 46, true); windowPane(x + 22, y - 108, 26, 30); box(x - 44, y - 74, 46, 74, "#6b3f28", { n: 6 }); planks(x - 44, y - 74, 46, 74, 4, "v"); g.fillStyle = "#e8b850"; g.beginPath(); g.arc(x - 8, y - 36, 3, 0, 7); g.fill();
  crate(x + 58, y + 4, 44, 26, ["#fbf1da", "#dcc9a0"]); footing(x - 130, x + 140, y + 6); if (T !== "day") glow(x + 30, y - 296, 90, "#ffcf6b", 0.35, "source-atop");
}
function stall(w, h) {
  const x = w / 2, y = h - 28; shade(x, y + 2, 145, 15); post(x - 112, y - 190, y, 11); post(x + 112, y - 190, y, 11); box(x - 106, y - 176, 212, 100, "#4a3226", { n: 12, shade: 0.4 }); [[-70, -128], [-20, -128], [32, -128]].forEach(([a, b], i) => { box(x + a, y + b - 4, 34, 28, ["#c8372f", "#e8b850", "#2f7370"][i], { n: 2 }); }); box(x - 100, y - 100, 200, 7, "#a06c43", { n: 2, w: 1.8 });
  box(x - 122, y - 78, 244, 78, "#b07c4e", { n: 14, shade: 0.2 }); planks(x - 122, y - 78, 244, 78, 4); box(x - 130, y - 90, 260, 14, "#c99663", { n: 5 });
  for (let i = 0; i < 8; i++) { const a = x - 138 + i * 34.5, col = i % 2 ? "#fbf1da" : "#c8372f"; face([[a + 8, y - 236], [a + 38, y - 236], [a + 34.5, y - 176], [a, y - 176]], col, { n: 3, w: 2 }); blob([[a, y - 178], [a + 34.5, y - 178], [a + 32, y - 160], [a + 17, y - 152], [a + 3, y - 160]], col, { n: 2, w: 2 }); }
  // The idea lamp on its sign.
  post(x, y - 296, y - 236, 9); glow(x, y - 312, 74, "#ffd34d", isLit() ? 0.7 : 0.3); blob([[x - 23, y - 326], [x - 12, y - 346], [x + 12, y - 346], [x + 23, y - 326], [x + 17, y - 305], [x + 9, y - 294], [x - 9, y - 294], [x - 17, y - 305]], "#ffd76e", { n: 4, edge: 0.1 }); if (isLit()) glow(x, y - 322, 34, "#ffe9a0", 0.95); box(x - 9, y - 295, 18, 12, "#8d9199", { n: 2, w: 2 }); ink([[x - 7, y - 302], [x - 5, y - 320], [x, y - 312], [x + 5, y - 320], [x + 7, y - 302]], 2, INK[T], 0.8);
  [[-84, "#8b2f39"], [-60, "#2f7370"], [-36, "#dd9f3c"]].forEach(([a, col]) => box(x + a, y - 116, 20, 26, col, { n: 2, w: 2 })); crate(x + 26, y - 90, 58, 20, ["#c8372f", "#e8b850"]); crate(x + 96, y + 8, 52, 34, ["#e8b850", "#c8372f"]); footing(x - 145, x + 155, y + 8);
}
function stand(w, h) {
  const x = w / 2, y = h - 28; shade(x, y + 2, 165, 17); face([[x - 150, y - 30], [x + 150, y - 30], [x + 138, y], [x - 138, y]], "#a59c92", { n: 14, shade: 0.3 }); for (let i = 0; i < 9; i++) ink([[x - 130 + i * 32, y - 29], [x - 126 + i * 31, y - 2]], 1.3, INK[T], 0.45); box(x - 36, y - 16, 72, 16, "#c3b8a8", { n: 3 });
  box(x - 128, y - 190, 256, 160, "#5a4236", { n: 10, shade: 0.35, w: 0.1 }); box(x - 20, y - 92, 40, 62, "#8c5c39", { n: 4 }); planks(x - 20, y - 92, 40, 62, 3); [-128, -62, 62, 128].forEach((a) => post(x + a, y - 200, y - 30, 12, "#efe2c6")); for (const [a, b] of [[-122, -68], [68, 122]]) { ink([[x + a, y - 62], [x + b, y - 62]], 5, INK[T], 1, false); ink([[x + a, y - 62], [x + b, y - 62]], 2.4, c("#efe2c6"), 1, false); for (let i = 0; i < 6; i++) ink([[x + a + 5 + i * 9, y - 60], [x + a + 5 + i * 9, y - 32]], 2.6, INK[T], 0.9, false); }
  shingles([[x - 162, y - 198], [x - 52, y - 282], [x + 52, y - 282], [x + 162, y - 198]], 6, 18, ["#2f7370", "#3b8480", "#245c5a", "#4b918b"]); box(x - 40, y - 312, 80, 30, "#efe2c6", { n: 4 }); shingles([[x - 54, y - 310], [x, y - 356], [x + 54, y - 310]], 3, 7, ["#2f7370", "#3b8480", "#245c5a"]); ink([[x, y - 356], [x, y - 378]], 3, INK[T], 1, false); pennant(x + 1, y - 380, 34, 18, "#c8372f");
  blob([[x - 12, y - 286], [x - 9, y - 304], [x + 9, y - 304], [x + 12, y - 286]], "#e8b850", { n: 2, w: 2 }); bunting([x - 128, y - 190], [x, y - 190], 20, 6); bunting([x, y - 190], [x + 128, y - 190], 20, 6); footing(x - 165, x + 165, y + 8); if (isLit()) glow(x, y - 110, 150, "#ffb54a", T === "night" ? 0.42 : 0.2, "source-atop");
}
function lookout(w, h) {
  const x = w / 2, y = h - 28; shade(x, y + 2, 155, 16); blob([[x - 150, y + 4], [x - 146, y - 58], [x - 104, y - 92], [x - 84, y - 150], [x - 20, y - 178], [x + 52, y - 172], [x + 86, y - 124], [x + 126, y - 84], [x + 150, y - 30], [x + 146, y + 6]], "#9a948c", { n: 34, shade: 0.35, w: 3.4 }); [[[x - 96, y - 88], [x - 62, y - 70], [x - 44, y - 24]], [[x - 14, y - 172], [x + 4, y - 128], [x - 10, y - 90]], [[x + 82, y - 118], [x + 58, y - 78], [x + 72, y - 30]]].forEach((p) => ink(p, 3, INK[T], 0.6)); g.fillStyle = al("#ffffff", 0.16); g.fill(poly([[x - 82, y - 146], [x - 20, y - 176], [x + 48, y - 170], [x + 6, y - 150]]));
  blob([[x - 92, y - 146], [x - 40, y - 186], [x + 40, y - 186], [x + 78, y - 160], [x + 40, y - 158], [x - 30, y - 160]], "#7db24a", { n: 6, w: 2.2 }); for (let i = 0; i < 6; i++) box(x - 34 + i * 7, y - 20 - i * 25, 58 - i * 3, 13, "#c3b8a8", { n: 2, w: 2 });
  post(x + 30, y - 330, y - 172, 9); pennant(x + 34, y - 328, 92, 58, "#c8372f"); const s = [x + 72, y - 297]; g.fillStyle = c("#ffd76e"); g.fill(poly(Array.from({ length: 10 }, (_, i) => { const a = -1.57 + i * 0.6283, r = i % 2 ? 5 : 12; return [s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r]; })));
  // Brass spyglass on a tripod, looking out.
  [[-62, -52], [-48, -52], [-34, -52]].forEach(([a]) => ink([[x - 48, y - 226], [x + a, y - 174]], 4, INK[T], 1, false)); limb([[x - 28, y - 222], [x - 58, y - 238], [x - 92, y - 256]], 13, 21); face([[x - 98, y - 268], [x - 88, y - 246], [x - 96, y - 243], [x - 106, y - 264]], "#e8b850", { n: 2, w: 2 }); for (let i = 0; i < 18; i++) tuft(x + rr(-80, 66), y - rr(164, 184), rr(9, 17), GRASS.map(c), true); bush(x + 112, y - 62, 24, "#5f9044", 0); bush(x - 134, y + 4, 28, "#d88a94", 0); footing(x - 158, x + 158, y + 8);
}
function tent(w, h) {
  const x = w / 2, y = h - 28; shade(x, y + 2, 155, 16); ink([[x - 60, y - 190], [x - 172, y + 2]], 2.4, INK[T], 1, false); ink([[x + 60, y - 190], [x + 172, y + 2]], 2.4, INK[T], 1, false);
  const top = [x, y - 250]; [-140, -100, -60, -20, 20, 60, 100].forEach((a, i) => { const m = (k) => [x + a * k, 0][0]; face([[top[0] + a * 0.12, top[1] + Math.abs(a) * 0.1], [top[0] + (a + 40) * 0.12, top[1] + Math.abs(a + 40) * 0.1], [m(1) + 40, y - (Math.abs(a + 20) > 100 ? 4 : 0)], [m(1), y - 2]], i % 2 ? "#fbf1da" : "#dd9f3c", { n: 6, shade: 0.16, w: 2.4 }); });
  face([[x - 4, y - 176], [x + 6, y - 176], [x + 50, y], [x - 50, y]], "#3c2a2c", { n: 6 }); if (isLit()) glow(x, y - 50, 90, "#ffb54a", 0.7, "source-atop"); face([[x - 4, y - 178], [x - 50, y], [x - 74, y], [x - 34, y - 92]], "#fbf1da", { n: 4 }); face([[x + 6, y - 178], [x + 50, y], [x + 74, y], [x + 36, y - 92]], "#fbf1da", { n: 4 }); box(x - 30, y - 34, 60, 8, "#a06c43", { n: 2, w: 2 }); post(x - 22, y - 28, y, 5); post(x + 22, y - 28, y, 5); box(x - 18, y - 56, 34, 22, "#8d9199", { n: 2, w: 2 });
  post(x, y - 300, y - 246, 7); pennant(x + 3, y - 300, 58, 32, "#2f7370"); bunting([x - 58, y - 186], [x - 158, y - 40], 12, 6); bunting([x + 58, y - 186], [x + 158, y - 40], 12, 6);
  // A cogwheel leaning by the door.
  const k = [x + 112, y - 30]; blob(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283, r = i % 2 ? 24 : 33; return [k[0] + Math.cos(a) * r, k[1] + Math.sin(a) * r]; }), "#8d9199", { n: 4, w: 2.4 }); g.fillStyle = INK[T]; g.beginPath(); g.arc(k[0], k[1], 9, 0, 7); g.fill(); crate(x - 142, y + 6, 54, 34, ["#8d9199", "#e8b850"]); footing(x - 165, x + 165, y + 8);
}
function school(w, h) {
  const x = w / 2, y = h - 28; shade(x, y + 2, 185, 17); bush(x - 175, y + 2, 38, "#4a7b3c", 0); bush(x + 178, y + 2, 40, "#d88a94", 0); box(x - 150, y - 116, 300, 116, "#d9b98a", { n: 24, shade: 0.22 }); planks(x - 150, y - 116, 300, 116, 8); shingles([[x - 172, y - 110], [x - 122, y - 202], [x + 122, y - 202], [x + 172, y - 110]], 7, 24, ["#8b3f33", "#a1503d", "#743228", "#b0604a"]);
  face([[x - 52, y], [x - 52, y - 150], [x, y - 206], [x + 52, y - 150], [x + 52, y]], "#e6cb9d", { n: 12, shade: 0.18 }); ink([[x - 62, y - 142], [x, y - 214], [x + 62, y - 142]], 9, INK[T], 1, false); ink([[x - 60, y - 142], [x, y - 211], [x + 60, y - 142]], 5, c("#7a4633"), 1, false);
  box(x - 26, y - 262, 52, 62, "#efe2c6", { n: 5 }); g.fillStyle = al(INK[T], 0.85); g.fillRect(x - 16, y - 252, 32, 40); blob([[x - 11, y - 222], [x - 8, y - 243], [x + 8, y - 243], [x + 11, y - 222]], "#e8b850", { n: 2, w: 2 }); shingles([[x - 38, y - 260], [x, y - 306], [x + 38, y - 260]], 4, 6, ["#8b3f33", "#a1503d", "#743228"]); ink([[x, y - 306], [x, y - 328]], 3, INK[T], 1, false); pennant(x + 1, y - 330, 34, 19, "#2f7370");
  windowPane(x - 14, y - 166, 28, 34, true); box(x - 26, y - 78, 52, 78, "#2f7370", { n: 6 }); ink([[x, y - 77], [x, y]], 2, INK[T], 0.8, false); g.fillStyle = "#e8b850"; [-6, 6].forEach((a) => { g.beginPath(); g.arc(x + a, y - 38, 2.6, 0, 7); g.fill(); }); [-130, -92, 66, 104].forEach((a) => windowPane(x + a, y - 82, 26, 42)); box(x - 40, y - 8, 80, 12, "#a59c92", { n: 3 }); footing(x - 195, x - 45, y + 8); footing(x + 45, x + 200, y + 8);
}
function workshop(w, h) {
  const x = w / 2, y = h - 30; shade(x, y + 4, 290, 20); box(x - 250, y - 230, 500, 230, "#5d4030", { n: 30, shade: 0.35 }); planks(x - 250, y - 230, 500, 230, 13, "v");
  // Tool wall.
  box(x - 218, y - 206, 190, 92, "#b98d5f", { n: 10 }); [[-200, 0], [-172, 1], [-144, 2], [-114, 0], [-86, 1], [-58, 2]].forEach(([a, k]) => { const tx = x + a; ink([[tx, y - 194], [tx, y - 140]], 6, INK[T], 1, false); ink([[tx, y - 194], [tx, y - 141]], 3, c("#d8a870"), 1, false); if (k === 0) box(tx - 11, y - 148, 22, 14, "#8d9199", { n: 1, w: 2 }); if (k === 1) face([[tx - 8, y - 152], [tx + 8, y - 152], [tx + 5, y - 124], [tx - 5, y - 124]], "#aab0b8", { n: 1, w: 2 }); if (k === 2) face([[tx - 3, y - 156], [tx + 14, y - 150], [tx + 14, y - 132], [tx - 3, y - 128]], "#8d9199", { n: 1, w: 2 }); });
  windowPane(x + 6, y - 198, 74, 62); box(x + 104, y - 196, 118, 8, "#a06c43", { n: 1, w: 2 }); box(x + 104, y - 150, 118, 8, "#a06c43", { n: 1, w: 2 }); [["#c8372f", 108, 24], ["#2f7370", 134, 30], ["#e8b850", 158, 20], ["#4f86c6", 184, 27]].forEach(([col, a, t]) => box(x + a, y - 196 - t + 0, 19, t, col, { n: 1, w: 2 })); [[112, 26], [146, 18], [176, 30]].forEach(([a, t]) => box(x + a, y - 150 - t, 24, t, "#b98d5f", { n: 1, w: 2 }));
  // Bench, with a small machine half made.
  box(x - 60, y - 84, 250, 15, "#d0a06c", { n: 6 }); post(x - 40, y - 70, y - 4, 13, "#a06c43"); post(x + 170, y - 70, y - 4, 13, "#a06c43"); box(x - 34, y - 30, 198, 9, "#a06c43", { n: 3, w: 2 }); box(x + 90, y - 118, 52, 34, "#2f7370", { n: 3 }); g.fillStyle = "#ffd76e"; g.beginPath(); g.arc(x + 116, y - 101, 8, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke(); ink([[x + 128, y - 118], [x + 134, y - 138]], 2.6, INK[T], 1, false); g.fillStyle = c("#c8372f"); g.beginPath(); g.arc(x + 134, y - 140, 5, 0, 7); g.fill(); g.stroke(); crate(x + 10, y - 31, 56, 26, ["#8d9199", "#b98d5f"]); box(x + 20, y - 92, 44, 8, "#fbf1da", { n: 1, w: 1.6 });
  post(x - 250, y - 244, y, 17); post(x + 250, y - 244, y, 17); shingles([[x - 296, y - 226], [x - 236, y - 322], [x + 236, y - 322], [x + 296, y - 226]], 8, 34, ["#a1583d", "#8a4a35", "#743b2c", "#b56a48"]); box(x - 286, y - 236, 572, 14, "#7a4f33", { n: 6 });
  // Timber, barrel and saw horse outside.
  for (let i = 0; i < 4; i++) { const ly = y - 6 - i * 13; ink([[x - 312 + i * 7, ly], [x - 212 - i * 5, ly - 3]], 15, INK[T], 1, false); ink([[x - 311 + i * 7, ly], [x - 213 - i * 5, ly - 3]], 11, c(["#c99663", "#b07c4e"][i % 2]), 1, false); } blob([[x + 262, y + 4], [x + 254, y - 26], [x + 262, y - 62], [x + 304, y - 62], [x + 312, y - 26], [x + 304, y + 4]], "#a06c43", { n: 6, shade: 0.2 }); ink([[x + 258, y - 14], [x + 308, y - 14]], 4, INK[T], 0.9, false); ink([[x + 258, y - 46], [x + 308, y - 46]], 4, INK[T], 0.9, false);
  for (let i = 0; i < 40; i++) { g.fillStyle = al(c("#e6cb98"), 0.9); g.beginPath(); g.ellipse(x + rr(-60, 200), y + rr(-6, 8), rr(2, 6), rr(1, 2.4), rr(-1, 1), 0, 7); g.fill(); } footing(x - 330, x - 190, y + 8); footing(x + 215, x + 330, y + 8); if (isLit()) glow(x + 40, y - 140, 260, "#ffb54a", T === "night" ? 0.5 : 0.26, "source-atop");
}
function keep(w, h) {
  const x = w / 2, y = h - 30; shade(x, y + 2, 120, 15); bricks([[x - 76, y], [x - 68, y - 260], [x + 68, y - 260], [x + 76, y]], "#a39a92", 170); bricks([[x - 84, y - 258], [x - 84, y - 296], [x + 84, y - 296], [x + 84, y - 258]], "#b3a99e", 40); [-84, -42, 0, 42].forEach((a) => bricks([[x + a, y - 294], [x + a, y - 322], [x + a + 30, y - 322], [x + a + 30, y - 294]], "#b3a99e", 5));
  const p = new Path2D(); p.moveTo(x - 20, y - 162); p.lineTo(x - 20, y - 200); p.arc(x, y - 200, 20, Math.PI, 0); p.lineTo(x + 20, y - 162); p.closePath(); g.fillStyle = isLit() && T !== "night" ? "#ffcf6b" : c("#26262e"); g.fill(p); g.strokeStyle = INK[T]; g.lineWidth = 4; g.stroke(p); box(x - 28, y - 162, 56, 9, "#c3b8a8", { n: 2 });
  const d = new Path2D(); d.moveTo(x - 27, y); d.lineTo(x - 27, y - 56); d.arc(x, y - 56, 27, Math.PI, 0); d.lineTo(x + 27, y); d.closePath(); wash(d, c("#6b3f28"), [x - 27, y - 84, 54, 84], { n: 6 }); g.stroke(d); planks(x - 26, y - 72, 52, 72, 5, "v"); [[-24, -56], [-24, -22]].forEach(([a, b]) => ink([[x + a, y + b], [x + 24, y + b]], 4, INK[T], 1, false));
  for (let i = 0; i < 60; i++) { const vy = rr(0, 220); g.fillStyle = c(["#4f7d3e", "#6a9a4a", "#3c6434"][i % 3]); g.beginPath(); g.ellipse(x + 72 - vy * 0.03 + rr(-16, 6) * (1 - vy / 280), y - vy, 6, 4, rr(0, 3), 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.45); g.lineWidth = 0.8; g.stroke(); } footing(x - 105, x + 110, y + 8);
}
/** A cabin for working from home: a big lit window, a desk, and paper on a line. */
function cabin(w, h) {
  const x = w / 2, y = h - 30; shade(x, y + 3, 165, 16); box(x + 74, y - 292, 34, 70, "#a59c92", { n: 6 }); box(x + 68, y - 300, 46, 12, "#8d8379", { n: 2 });
  box(x - 122, y - 168, 244, 168, "#b98455", { n: 16, shade: 0.3 }); planks(x - 122, y - 168, 244, 168, 8); [-122, 122].forEach((a) => post(x + a, y - 172, y, 13, "#8c5c39"));
  shingles([[x - 162, y - 158], [x - 74, y - 262], [x + 74, y - 262], [x + 162, y - 158]], 6, 18, ["#3f5f8c", "#4f7196", "#31568c", "#5f83a8"]); box(x - 152, y - 168, 304, 12, "#7a4f33", { n: 4 });
  // The desk behind the window: screen, books and a lamp.
  box(x - 98, y - 132, 122, 88, isLit() ? "#ffd27a" : "#4d6470", { n: 6, w: 3.4 }); box(x - 74, y - 96, 50, 34, "#2b3442", { n: 2 }); box(x - 69, y - 91, 40, 24, isLit() ? "#bfe6ef" : "#8fc3d2", { n: 1, w: 1.4 }); ink([[x - 63, y - 84], [x - 44, y - 84]], 2, c("#fff8ee"), 1, false); ink([[x - 63, y - 78], [x - 38, y - 78]], 2, c("#fff8ee"), 1, false); ink([[x - 49, y - 62], [x - 49, y - 55]], 5, INK[T], 1, false);
  [["#c8372f", 24], ["#e8b850", 29], ["#2f7370", 21]].forEach(([col, t], i) => box(x - 12 + i * 10, y - 55 - t, 9, t, col, { n: 1, w: 1.6 })); box(x - 100, y - 56, 126, 9, "#a06c43", { n: 2, w: 2 }); ink([[x - 37, y - 132], [x - 37, y - 97]], 2.6, INK[T], 0.75, false); box(x - 106, y - 45, 138, 11, "#8c5c39", { n: 3 });
  for (let i = 0; i < 9; i++) { tuft(x - 98 + i * 15, y - 44, rr(10, 17), GRASS.map(c), true); flower(x - 94 + i * 15, y - 56 - rr(0, 7), rr(4, 6), c(["#ffc6d2", "#ffd76e", "#fff4ec"][i % 3])); }
  box(x + 48, y - 106, 54, 106, "#2f7370", { n: 6 }); planks(x + 48, y - 106, 54, 106, 4, "v"); g.fillStyle = "#e8b850"; g.beginPath(); g.arc(x + 57, y - 50, 3.4, 0, 7); g.fill(); windowPane(x + 63, y - 92, 24, 24, true); box(x + 40, y - 7, 70, 11, "#a59c92", { n: 3 });
  windowPane(x - 20, y - 236, 40, 44, true); for (let i = 0; i < 7; i++) { g.fillStyle = al("#f2ead9", 0.34 - i * 0.04); g.beginPath(); g.arc(x + 92 + i * 7 + Math.sin(i) * 6, y - 312 - i * 9, 7 + i * 1.6, 0, 7); g.fill(); }
  bush(x - 140, y + 4, 30, "#5f9044", 0); bush(x + 142, y + 4, 25, "#d88a94", 0); footing(x - 165, x + 165, y + 8); if (isLit()) glow(x - 36, y - 88, 130, "#ffb54a", T === "night" ? 0.5 : 0.26, "source-atop");
}
const PLACES = {
  ground: { size: [1200, 1200], seed: 1, draw: ground }, hedge: { size: [1400, 130], seed: 2, draw: hedge }, stream: { size: [1800, 210], seed: 3, draw: stream }, oak: { size: [900, 860], seed: 4, draw: oak },
  blossom: { size: [280, 330], seed: 5, draw: (w, h) => smallTree(w, h, undefined, [[-60, 120, 62], [60, 120, 62], [0, 80, 70], [-48, 86, 50], [48, 84, 50], [0, 60, 50], [-84, 130, 34], [84, 130, 34], [0, 120, 44]]) },
  alder: { size: [260, 330], seed: 6, draw: (w, h) => smallTree(w, h, LEAF, [[-46, 140, 60], [46, 140, 60], [0, 80, 62], [-36, 100, 48], [38, 98, 48], [0, 62, 46], [-66, 156, 32], [68, 156, 32], [0, 134, 46]]) },
  tower: { size: [340, 460], seed: 7, draw: tower }, stall: { size: [340, 390], seed: 8, draw: stall }, stand: { size: [360, 420], seed: 9, draw: stand }, lookout: { size: [340, 380], seed: 10, draw: lookout },
  tent: { size: [370, 350], seed: 11, draw: tent }, school: { size: [440, 380], seed: 12, draw: school }, workshop: { size: [680, 380], seed: 13, draw: workshop }, keep: { size: [240, 370], seed: 14, draw: keep }, cabin: { size: [380, 380], seed: 15, draw: cabin },
};
