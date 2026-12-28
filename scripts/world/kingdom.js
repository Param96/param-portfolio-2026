/* The kingdom: castle, ruins, watchtower, arms rack and stone bridge. Same brushes as places.js. */
/* global PLACES, c, al, rr, ink, edges, wash, poly, spline, glow, tuft, bush, stone, mix, bounds, face, box, shade, footing, windowPane, planks, shingles, bricks, post, pennant, blob, isLit, INK, GRASS, SKY, R, T, g */
const STONE = ["#c3b6a0", "#b3a690", "#a89c8a"], ROOF = { blue: ["#3f5f8c", "#4f7196", "#31568c", "#5f83a8"], red: ["#8a4a35", "#a1583d", "#743b2c", "#b56a48"], teal: ["#2f7370", "#3f8a84", "#265e5c", "#4f9a90"] };
/** A flat ribbon of battlements. */
function battlement(x, y, w, n, col, tall = 15) { bricks([[x, y], [x, y - 13], [x + w, y - 13], [x + w, y]], col, Math.round(w / 7)); const s = w / (n * 2 - 1); for (let i = 0; i < n; i++) bricks([[x + i * 2 * s, y - 12], [x + i * 2 * s, y - 12 - tall], [x + i * 2 * s + s, y - 12 - tall], [x + i * 2 * s + s, y - 12]], col, 2); }
/** A tower with a pointed roof. Its spire tip is where a live flag goes. */
function turret(x, y, w, h, roof, tip, col = STONE[0]) {
  const r = w / 2; bricks([[x - r * 1.08, y], [x - r, y - h], [x + r, y - h], [x + r * 1.08, y]], col, Math.round((w * h) / 210));
  bricks([[x - r - 7, y - h + 4], [x - r - 7, y - h - 15], [x + r + 7, y - h - 15], [x + r + 7, y - h + 4]], STONE[1], 8);
  shingles([[x - r - 15, y - h - 12], [x, y - h - 12 - tip], [x + r + 15, y - h - 12]], Math.round(tip / 16), Math.round(w / 8), ROOF[roof]);
  ink([[x, y - h - 10 - tip], [x, y - h - 46 - tip]], 3, INK[T], 1, false);
}
const pane = (x, y, w = 15, h = 25) => windowPane(x - w / 2, y, w, h, true);
/** Ivy that climbs from a corner. */
function ivy(x, y, h, lean) { for (let i = 0; i < h / 3; i++) { const u = R(), vy = u * h; g.fillStyle = c(["#4f7d3e", "#6a9a4a", "#3c6434"][i % 3]); g.beginPath(); g.ellipse(x + lean * u * 10 + rr(-14, 14) * (1 - u), y - vy, 5, 3.5, rr(0, 3), 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.4); g.lineWidth = 0.8; g.stroke(); } }
/** A paved road, as a list of [x, y, half width] from far to near. */
function paving(p) {
  const side = (k) => p.map(([x, y, w]) => [x + w * k, y]), road = poly([...side(-1), ...side(1).reverse()]);
  g.save(); g.fillStyle = al(INK[T], 0.2); g.fill(poly([...side(-1.14), ...side(1.14).reverse()])); g.clip(road); g.fillStyle = c("#a99a80"); g.fillRect(0, 0, 1400, 700);
  for (let i = 0; i < p.length - 1; i++) { const [x0, y0, w0] = p[i], [x1, y1, w1] = p[i + 1]; for (let y = y0; y < y1; y += 5 + ((y0 + y1) / 2 - 300) * 0.022) { const u = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * u, x = x0 + (x1 - x0) * u, n = 5; for (let k = 0; k < n; k++) { const px = x - w + ((k + 0.5 + rr(-0.12, 0.12)) * 2 * w) / n; g.fillStyle = c(["#cdbfa4", "#bfb096", "#d9ccb2", "#b3a48c"][(R() * 4) | 0]); g.strokeStyle = al(INK[T], 0.42); g.lineWidth = 1.1; g.beginPath(); g.ellipse(px, y, (w / n) * 0.9, 3 + w * 0.045, 0, 0, 7); g.fill(); g.stroke(); } } }
  g.restore(); ink(side(-1), 2.4, INK[T], 0.7, false); ink(side(1), 2.4, INK[T], 0.7, false);
}
function marketStall(x, y, s, stripes, goods) {
  g.save(); g.translate(x, y); g.scale(s, s); post(-34, -62, 0, 5); post(34, -62, 0, 5); box(-38, -26, 76, 24, "#a06c43", { n: 4 }); planks(-38, -26, 76, 24, 3);
  goods.forEach((col, i) => { g.fillStyle = c(col); g.strokeStyle = INK[T]; g.lineWidth = 1.6; g.beginPath(); g.arc(-28 + i * 11.5, -30, 5.4, 0, 7); g.fill(); g.stroke(); });
  for (let i = 0; i < 6; i++) face([[-42 + i * 14, -62], [-36 + i * 12, -82], [-24 + i * 12, -82], [-28 + i * 14, -62], [-35 + i * 14, -54]], stripes[i % 2], { n: 2, w: 1.8 }); g.restore();
}
function castle(w, h) {
  const x = w / 2, y = 402, hz = SKY[T].haze;
  // The rise it stands on fades out into the meadow, so there is no edge to see.
  const mound = document.createElement("canvas"); mound.width = g.canvas.width; mound.height = g.canvas.height; const page = g; g = mound.getContext("2d"); g.setTransform(page.getTransform());
  const rise = spline([[60, 560], [150, 470], [300, 420], [470, 392], [700, 380], [930, 392], [1100, 420], [1250, 470], [1340, 560], [1180, 640], [700, 690], [220, 640]], true);
  wash(rise, c("#86b655"), [60, 380, 1280, 300], { n: 90, k: 0.1, edge: 0 }); for (let i = 0; i < 26; i++) { const a = rr(170, 1230), b = rr(440, 600); g.strokeStyle = al(c("#5b8a3e"), 0.3); g.lineWidth = 1.5; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 60, b - 9, a + 130, b + 3); g.stroke(); }
  g.globalCompositeOperation = "destination-in"; g.setTransform(1, 0, 0, 1, 0, 0); g.scale(mound.width / w, (mound.height / h) * 0.44); g.translate(x, 0); g.scale(1.75, 1); g.translate(-x, 0); const fade = g.createRadialGradient(x, 1150, 60, x, 1150, 370); fade.addColorStop(0, "#000"); fade.addColorStop(0.55, "#000c"); fade.addColorStop(1, "#0000"); g.fillStyle = fade; g.fillRect(-w, 0, w * 3, h * 3);
  g = page; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mound, 0, 0); g.restore();
  // Woods behind, pale with distance.
  for (const [n, lift, big, far] of [[17, 62, 50, 0.32], [21, 18, 42, 0.18]]) for (let i = 0; i < n; i++) { const a = x - 440 + (i * 880) / (n - 1) + rr(-12, 12), k = Math.abs(a - x) / 440; bush(a, y + 16 - lift * (1 - k * k) + k * k * 26, rr(0.75, 1.15) * big * (1 - k * 0.42), ["#4f7f46", "#5f8f4a", "#6a9a4a", "#7a9b48", "#4a7b52"][i % 5], far, 1); }
  // Back row: the great keep between its two tall towers.
  turret(x - 104, y, 58, 236, "blue", 86, STONE[1]); turret(x + 112, y, 52, 206, "blue", 78, STONE[1]);
  bricks([[x - 78, y], [x - 78, y - 214], [x + 88, y - 214], [x + 88, y]], STONE[0], 170); battlement(x - 84, y - 210, 178, 7, STONE[1]); turret(x + 6, y - 232, 62, 44, "red", 74, STONE[0]);
  pane(x + 6, y - 270, 18, 27); [-44, 6, 56].forEach((a) => pane(x + a, y - 188)); [-22, 34].forEach((a) => pane(x + a, y - 140)); pane(x - 104, y - 210); pane(x - 104, y - 148); pane(x + 112, y - 182); pane(x + 112, y - 128);
  // Curtain wall and corner towers.
  bricks([[x - 262, y + 8], [x - 258, y - 74], [x + 262, y - 74], [x + 266, y + 8]], STONE[1], 300); battlement(x - 262, y - 72, 526, 19, STONE[0], 13);
  turret(x - 262, y + 14, 72, 134, "red", 72); turret(x + 266, y + 14, 72, 122, "teal", 68); pane(x - 262, y - 96, 17, 28); pane(x + 266, y - 84, 17, 28); pane(x - 262, y - 44, 13, 20); [-196, -150, 156, 204].forEach((a) => pane(x + a, y - 50, 11, 19));
  ivy(x - 222, y + 6, 78, 1); ivy(x + 236, y + 12, 96, 1);
  // Gatehouse.
  turret(x - 62, y + 22, 46, 124, "blue", 52); turret(x + 62, y + 22, 46, 124, "blue", 52); bricks([[x - 40, y + 22], [x - 40, y - 96], [x + 40, y - 96], [x + 40, y + 22]], STONE[0], 60); battlement(x - 42, y - 92, 84, 4, STONE[1], 12); pane(x - 62, y - 70, 12, 21); pane(x + 62, y - 70, 12, 21);
  const arch = (r, top) => { const p = new Path2D(); p.moveTo(x - r, y + 22); p.lineTo(x - r, y - top); p.arc(x, y - top, r, Math.PI, 0); p.lineTo(x + r, y + 22); p.closePath(); return p; };
  g.fillStyle = c("#d8ccb6"); g.fill(arch(31, 24)); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(arch(31, 24)); g.fillStyle = isLit() ? "#ffcb6e" : c("#3a3a44"); g.fill(arch(23, 24)); g.stroke(arch(23, 24));
  g.save(); g.clip(arch(23, 24)); for (let i = -2; i <= 2; i++) ink([[x + i * 9, y - 52], [x + i * 9, y - 22]], 2.6, INK[T], 1, false); ink([[x - 24, y - 34], [x + 24, y - 34]], 2.4, INK[T], 1, false); g.restore();
  face([[x - 11, y - 88], [x + 11, y - 88], [x + 11, y - 70], [x, y - 60], [x - 11, y - 70]], "#c8372f", { n: 2, w: 2.2 }); ink([[x - 8, y - 72], [x, y - 80], [x + 8, y - 72]], 3.4, c("#e8b850"), 1, false);
  [-44, 44].forEach((a) => { face([[x + a - 9, y - 44], [x + a + 9, y - 44], [x + a + 9, y - 6], [x + a, y - 14], [x + a - 9, y - 6]], a < 0 ? "#2f7370" : "#c8372f", { n: 2, w: 2 }); });
  // Distance softens all of it a little.
  g.save(); g.globalCompositeOperation = "source-atop"; const mist = g.createLinearGradient(0, 40, 0, y + 30); mist.addColorStop(0, al(hz, T === "night" ? 0.16 : 0.2)); mist.addColorStop(1, al(hz, 0.02)); g.fillStyle = mist; g.fillRect(0, 0, w, y + 30); g.restore();
  // The road out of the gate, with the market beside it.
  for (let a = 42; a < 452; a += 23) for (const [d, r] of [[-7, 11], [6, 12]]) { g.fillStyle = c(["#cdbfa4", "#bfb096", "#d9ccb2"][(R() * 3) | 0]); g.strokeStyle = al(INK[T], 0.5); g.lineWidth = 1.3; g.beginPath(); g.ellipse(x + a + (d > 0 ? 11 : 0) + rr(-2, 2), y + 126 + d + Math.sin(a / 60) * 4, r, 5.4, 0, 0, 7); g.fill(); g.stroke(); }
  paving([[x, y + 22, 23], [x + 8, y + 50, 25], [x + 26, y + 82, 28], [x + 22, y + 122, 31], [x - 4, y + 166, 34], [x - 6, y + 204, 35], [x, h, 35]]);
  marketStall(x + 168, y + 74, 0.92, ["#c8372f", "#fbf1da"], ["#d9412f", "#e8b850", "#7fb04c", "#d9412f", "#e8a03a", "#7fb04c"]); marketStall(x + 262, y + 92, 1, ["#2f7370", "#fbf1da"], ["#c9a6e8", "#fff4ec", "#ffc6d2", "#ffd76e", "#c9a6e8", "#ffc6d2"]);
  bush(x - 330, y + 40, 40, "#5f8f4a", 0.06); bush(x - 384, y + 62, 32, "#d88a94", 0.05); bush(x + 356, y + 44, 44, "#4f7f46", 0.06); bush(x + 408, y + 66, 28, "#7a9b48", 0.05); [[-120, 60, 8], [-104, 66, 5], [104, 122, 9], [-92, 172, 10], [118, 130, 6]].forEach(([a, b, r]) => stone(x + a, y + b, r));
  for (let i = 0; i < 120; i++) { const a = rr(150, w - 150), b = rr(y + 34, h - 22); if ((a > x && a < x + 470 && Math.abs(b - y - 128) < 22) || Math.abs(a - x) < 66 || (a > x + 100 && a < x + 320 && b < y + 104)) continue; tuft(a, b, rr(7, 12) * (0.6 + (b - y) / 260), GRASS.map(c), b > y + 90); }
  if (isLit()) glow(x, y - 4, 120, "#ffb54a", T === "night" ? 0.42 : 0.24, "source-atop");
}
/** What is left of a library: an arch, a broken column and a fallen block with writing on it. */
function ruin(w, h) {
  const y = h - 26; shade(w / 2, y + 2, 150, 13);
  bricks([[42, y], [46, y - 176], [88, y - 180], [90, y]], STONE[0], 40); bricks([[196, y], [198, y - 150], [214, y - 138], [226, y - 158], [240, y - 146], [242, y]], STONE[1], 40);
  const vault = [...Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i / 8) * 2.1; return [143 + Math.cos(a) * 99, y - 172 - Math.sin(a) * 74]; }), ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI - 2.02 + (i / 8) * 2.02; return [143 + Math.cos(a) * 56, y - 172 - Math.sin(a) * 38]; })]; bricks(vault, STONE[0], 46);
  box(34, y - 14, 66, 14, STONE[2], { n: 3 }); box(188, y - 12, 62, 12, STONE[2], { n: 3 });
  bricks([[270, y], [272, y - 74], [284, y - 66], [296, y - 82], [306, y - 72], [308, y]], STONE[2], 12); box(262, y - 11, 54, 11, STONE[1], { n: 3 });
  face([[108, y + 4], [118, y - 32], [176, y - 40], [184, y - 2]], "#cfc3ac", { n: 6 }); [0, 1, 2].forEach((i) => ink([[126 + i, y - 25 + i * 8], [168 + i * 2, y - 31 + i * 8]], 1.8, INK[T], 0.55)); ivy(52, y, 176, 1); ivy(236, y, 110, -1); footing(24, 322, y + 6);
}
function watchtower(w, h) {
  const x = w / 2, y = h - 26; shade(x, y + 3, 78, 11); [[-58, -38], [58, 38]].forEach(([a, b]) => { limb([[x + a, y], [x + b, y - 214]], 13, 11); });
  [[-54, 34, -8, -112], [54, -34, -8, -112], [-48, 40, -108, -206], [48, -40, -108, -206]].forEach(([a, b, d, e]) => limb([[x + a, y + d], [x + b, y + e]], 7, 6)); box(x - 50, y - 114, 100, 9, "#8c5c39", { n: 3 });
  box(x - 66, y - 226, 132, 14, "#7a4f33", { n: 4 }); box(x - 58, y - 262, 116, 38, "#a06c43", { n: 6 }); planks(x - 58, y - 262, 116, 38, 7, "v"); [-50, 50].forEach((a) => post(x + a, y - 314, y - 260, 9)); if (isLit()) glow(x, y - 286, 70, "#ffb54a", 0.55, "source-over");
  shingles([[x - 78, y - 308], [x, y - 372], [x + 78, y - 308]], 4, 12, ROOF.red); ink([[x, y - 370], [x, y - 404]], 3, INK[T], 1, false);
  [-9, 9].forEach((a) => ink([[x + a, y + 2], [x + a, y - 224]], 4.4, c("#6b3f28"), 1, false)); for (let i = 0; i < 14; i++) ink([[x - 10, y - 10 - i * 16], [x + 10, y - 10 - i * 16]], 3.4, c("#8c5c39"), 1, false); bush(x - 64, y + 6, 22, "#5f9044", 0); footing(x - 84, x + 86, y + 6);
}
/** Two swords, a shield and a breastplate, kept for best. */
function rack(w, h) {
  const y = h - 24, x = w / 2; shade(x, y + 2, 98, 10); [-84, 84].forEach((a) => post(x + a, y - 158, y, 11)); box(x - 94, y - 164, 188, 13, "#8c5c39", { n: 4 }); box(x - 90, y - 62, 180, 11, "#7a4f33", { n: 4 });
  const sword = (a) => { face([[x + a - 5, y - 134], [x + a + 5, y - 134], [x + a + 4, y - 32], [x + a, y - 18], [x + a - 4, y - 32]], "#cfd6dd", { n: 2, w: 2.2 }); ink([[x + a, y - 128], [x + a, y - 34]], 1.4, INK[T], 0.4, false); box(x + a - 14, y - 141, 28, 7, "#e8b850", { n: 1, w: 2 }); box(x + a - 3.5, y - 160, 7, 20, "#7c3b2c", { n: 1, w: 2 }); g.fillStyle = c("#e8b850"); g.strokeStyle = INK[T]; g.lineWidth = 2; g.beginPath(); g.arc(x + a, y - 163, 5.4, 0, 7); g.fill(); g.stroke(); }; sword(-64); sword(-36);
  blob([[x + 6, y - 146], [x + 20, y - 146], [x + 34, y - 130], [x + 48, y - 146], [x + 62, y - 146], [x + 56, y - 122], [x + 62, y - 100], [x + 56, y - 74], [x + 34, y - 68], [x + 12, y - 74], [x + 6, y - 100], [x + 12, y - 122]], "#aeb7c1", { shade: 0.28 }); ink([[x + 34, y - 130], [x + 34, y - 74]], 1.8, INK[T], 0.6, false); ink([[x + 16, y - 104], [x + 34, y - 98], [x + 52, y - 104]], 1.8, INK[T], 0.6, false);
  const shield = [[x - 22, y - 62], [x + 34, y - 62], [x + 33, y - 30], [x + 6, y + 6], [x - 21, y - 30]]; face(shield, "#2f7370", { n: 6, w: 3.4 }); g.save(); g.clip(poly(shield)); g.fillStyle = c("#e8b850"); g.fill(poly([[x - 26, y - 20], [x + 6, y - 46], [x + 38, y - 20], [x + 38, y - 8], [x + 6, y - 34], [x - 26, y - 8]])); g.restore(); edges([...shield, shield[0]], 3.4); footing(x - 100, x + 104, y + 6);
}
/** A stone bridge seen along its length, the way the path runs over it. */
function stoneBridge(w, h) {
  const x = w / 2; shade(x, h - 26, 92, 9); const deck = [[x - 42, 14], [x + 42, 14], [x + 48, h - 16], [x - 48, h - 16]]; wash(poly(deck), c("#b8a98f"), bounds(deck), { n: 14 }); g.save(); g.clip(poly(deck));
  for (let j = 0; j < h / 13; j++) for (let i = 0; i < 6; i++) { g.fillStyle = c(["#cdbfa4", "#bfb096", "#d9ccb2", "#b3a48c"][(R() * 4) | 0]); g.strokeStyle = al(INK[T], 0.4); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x - 47 + i * 18 + (j % 2) * 8, 18 + j * 13, 9, 6.2, 0, 0, 7); g.fill(); g.stroke(); } g.restore();
  [-1, 1].forEach((k) => { const a = x + k * 46, b = x + k * 53; bricks([[a - k * 4, 16], [a + k * 13, 16], [b + k * 13, h - 6], [b - k * 4, h - 6]], STONE[1], 60); face([[a - k * 6, 6], [a + k * 11, 6], [b + k * 11, h - 26], [b - k * 6, h - 26]], "#cfc3ac", { n: 8 }); for (let i = 1; i < 9; i++) { const u = i / 9; ink([[a - k * 6 + (b - a) * u, 6 + (h - 32) * u], [a + k * 11 + (b - a) * u, 6 + (h - 32) * u]], 1.4, INK[T], 0.5, false); } });
  [[-53, 22], [53, 22], [-61, h - 12], [61, h - 12]].forEach(([a, b]) => { box(x + a - 11, b - 34, 22, 36, STONE[0], { n: 4 }); box(x + a - 14, b - 40, 28, 8, "#d8ccb6", { n: 2 }); });
}
Object.assign(PLACES, {
  castle: { size: [1400, 640], seed: 31, draw: castle }, ruin: { size: [340, 290], seed: 32, draw: ruin }, watchtower: { size: [200, 440], seed: 33, draw: watchtower },
  rack: { size: [230, 210], seed: 34, draw: rack }, bridge: { size: [170, 250], seed: 35, draw: stoneBridge },
});
