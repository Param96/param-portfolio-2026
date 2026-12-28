/* The inventor's castle: the courtyard on the Projects page, and the rooms behind it. Same brushes as places.js. */
/* global PLACES, STONE, ROOF, c, al, rr, ink, edges, wash, poly, spline, glow, tuft, flower, blade, bush, stone, mix, bounds, face, box, blob, shade, footing, windowPane, planks, shingles, bricks, post, pennant, crate, isLit, turret, battlement, ivy, pane, sky, mountains, hill, INK, GRASS, SKY, R, T, W, S, g */
const at = (x, y, s, draw) => { g.save(); g.translate(x, y); g.scale(s, s); draw(); g.restore(); };
const disc = (x, y, r, col, w = 2.6) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); if (w) { g.strokeStyle = INK[T]; g.lineWidth = w; g.stroke(); } };
/** A round-topped opening, `r` half as wide and `h` tall, standing on y. */
const archway = (x, y, r, h) => { const p = new Path2D(); p.moveTo(x - r, y); p.lineTo(x - r, y - h + r); p.arc(x, y - h + r, r, Math.PI, 0); p.lineTo(x + r, y); p.closePath(); return p; };
/** The stones set round an arch. */
function voussoirs(x, y, r, h, d, col = "#d8ccb6") {
  g.fillStyle = c(col); g.fill(archway(x, y, r + d, h + d)); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(archway(x, y, r + d, h + d));
  for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; ink([[x + Math.cos(a) * r, y - h + r + Math.sin(a) * r], [x + Math.cos(a) * (r + d), y - h + r + Math.sin(a) * (r + d)]], 1.6, INK[T], 0.55, false); }
  for (let v = y - h + r + 24; v < y; v += 24) for (const k of [-1, 1]) ink([[x + k * r, v], [x + k * (r + d), v]], 1.6, INK[T], 0.55, false);
}
/** A cog. The turning ones are drawn live; these are spares. */
function cog(x, y, r, n, col) { const p = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * 6.283, q = i % 4 < 2 ? r : r * 0.8; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } face(p, col, { n: 3, w: 2 }); disc(x, y, r * 0.34, c("#4a3a30"), 2); }
const flask = (x, y, s, col) => at(x, y, s, () => { face([[-5, -40], [5, -40], [5, -26], [16, -4], [12, 0], [-12, 0], [-16, -4], [-5, -26]], "#dff0ee", { n: 1, w: 2 }); face([[-10, -14], [10, -14], [15, -4], [11, -1], [-11, -1], [-15, -4]], col, { n: 1, w: 1.2 }); if (isLit()) glow(0, -8, 34, col, 0.6); });
function books(x, y, w, tall, seedCols = ["#8b2f39", "#2f7370", "#e8b850", "#31568c", "#7a4f33", "#5f7f45", "#c9a6e8"]) { let a = x; while (a < x + w - 6) { const t = rr(6, 11), q = tall * rr(0.68, 1); if (R() < 0.1) { a += t; continue; } box(a, y - q, t, q, seedCols[(R() * seedCols.length) | 0], { n: 1, w: 1.5 }); ink([[a + 1.5, y - q * 0.75], [a + t - 1.5, y - q * 0.75]], 1.4, c("#f3dfb2"), 0.8, false); a += t; } }
/** A drawing in white ink on blue paper. */
function blueprint(x, y, w, h, tilt = 0) { g.save(); g.translate(x, y); g.rotate(tilt); face([[0, 0], [w, 0], [w, h], [0, h]], "#27507a", { n: 4, w: 2.4 }); const chalk = "#dbe8fa", s = Math.min(w, h); g.strokeStyle = al(chalk, 0.85); g.lineWidth = 1.5; g.beginPath(); g.arc(w * 0.36, h * 0.46, s * 0.22, 0, 7); g.moveTo(w * 0.36 + s * 0.09, h * 0.46); g.arc(w * 0.36, h * 0.46, s * 0.09, 0, 7); g.moveTo(w * 0.62, h * 0.26); g.lineTo(w * 0.88, h * 0.26); g.moveTo(w * 0.62, h * 0.42); g.lineTo(w * 0.84, h * 0.42); g.moveTo(w * 0.62, h * 0.58); g.lineTo(w * 0.88, h * 0.58); g.moveTo(w * 0.12, h * 0.84); g.lineTo(w * 0.88, h * 0.84); g.stroke(); g.restore(); }

/** Uneven flagstones that get larger towards the viewer. `p` lists [x, y, half width] from far to near. */
function flags(p) {
  const at2 = (y) => { let i = 0; while (i < p.length - 2 && y > p[i + 1][1]) i++; const [x0, y0, w0] = p[i], [x1, y1, w1] = p[i + 1], u = (y - y0) / (y1 - y0); return [x0 + (x1 - x0) * u, w0 + (w1 - w0) * u]; }, rows = [];
  const side = (k) => p.map(([x, y, w]) => [x + w * k, y]); g.save(); g.fillStyle = al(INK[T], 0.22); g.fill(poly([...side(-1.07), ...side(1.07).reverse()])); g.clip(poly([...side(-1), ...side(1).reverse()])); g.fillStyle = c("#93866f"); g.fillRect(-100, p[0][1], W + 200, p[p.length - 1][1]);
  for (let y = p[0][1]; y < p[p.length - 1][1]; ) { const [, half] = at2(y), hgt = Math.max(5, half * 0.17); rows.push([y, hgt]); y += hgt; }
  rows.forEach(([y, hgt], j) => { const [x, half] = at2(y + hgt / 2), n = 6; for (let i = -1; i <= n; i++) { const a = x - half + ((i + (j % 2) * 0.5) * 2 * half) / n, wd = (2 * half) / n; g.fillStyle = c(["#cdbfa4", "#bfb096", "#d9ccb2", "#b9ab92", "#c8b99c"][(R() * 5) | 0]); g.strokeStyle = al(INK[T], 0.45); g.lineWidth = 1.2; g.beginPath(); g.roundRect(a + 1.4, y + 1, wd - 2.8, hgt - 1.6, hgt * 0.3); g.fill(); g.stroke(); } });
  g.restore();
}

/** Grass along the sides of the roads, except where one runs into another. */
function verges(roads) {
  const paths = roads.map((p) => poly([...p.map(([x, y, w]) => [x - w * 0.97, y]), ...p.map(([x, y, w]) => [x + w * 0.97, y]).reverse()]));
  roads.forEach((p) => { for (const k of [-1, 1]) for (let i = 0; i < p.length - 1; i++) { const [x0, y0, w0] = p[i], [x1, y1, w1] = p[i + 1]; for (let t = 0; t < 1; t += 0.16) { const w = w0 + (w1 - w0) * t, x = x0 + (x1 - x0) * t + k * w, y = y0 + (y1 - y0) * t; if (!paths.some((q) => g.isPointInPath(q, (x + k * 3) * S, y * S))) tuft(x, y + 3, rr(7, 13) * Math.min(1.8, 0.5 + w / 60), GRASS.map(c), true); } } });
}

/** The great keep, standing behind everything. */
function greatKeep(x, y, s) {
  const veil = document.createElement("canvas"); veil.width = g.canvas.width; veil.height = g.canvas.height; const page = g; g = veil.getContext("2d"); g.setTransform(page.getTransform()); g.lineCap = "round";
  at(x, y, s, () => {
    turret(-196, 0, 84, 322, "blue", 112, STONE[1]); turret(206, 0, 78, 356, "blue", 116, STONE[1]); bricks([[-160, 0], [-160, -300], [168, -300], [168, 0]], STONE[0], 380); battlement(-166, -296, 340, 9, STONE[1], 20);
    turret(54, -306, 92, 118, "red", 112, STONE[0]); turret(-86, -306, 54, 52, "teal", 78, STONE[0]); pane(54, -408, 24, 40); pane(-86, -346, 16, 27); [-110, -40, 34, 108].forEach((a) => pane(a, -262, 22, 38)); [-196, 206].forEach((a, i) => { pane(a, -290 - i * 30, 20, 36); pane(a, -214 - i * 30, 20, 36); });
    [[-150, "#c8372f"], [150, "#2f7370"]].forEach(([a, col]) => face([[a - 13, -276], [a + 13, -276], [a + 13, -196], [a, -210], [a - 13, -196]], col, { n: 2, w: 2.4 })); ivy(-150, 0, 260, 1);
  });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = al(SKY[T].haze, T === "night" ? 0.2 : 0.24); g.fillRect(0, 0, veil.width, veil.height); g = page; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(veil, 0, 0); g.restore();
}

/** The clock tower. Its dial centre is at (0, -540); the hands and the works below it are drawn live. */
function clockTower() {
  shade(0, 4, 120, 14); bricks([[-92, 0], [-80, -462], [80, -462], [92, 0]], STONE[0], 420); box(-88, -262, 176, 13, STONE[1], { n: 4 });
  for (const k of [-1, 1]) bricks([[k * 98, 0], [k * 92, -190], [k * 72, -210], [k * 74, 0]], STONE[1], 40);
  for (let i = 0; i < 7; i++) face([[-92 + i * 28, -462], [-78 + i * 28, -462], [-82 + i * 28, -440], [-88 + i * 28, -440]], "#7a4f33", { n: 1, w: 2 });
  box(-104, -616, 208, 156, "#a06c43", { n: 18, shade: 0.2 }); planks(-104, -616, 208, 156, 13, "v"); box(-110, -474, 220, 15, "#7a4f33", { n: 4 }); box(-110, -624, 220, 14, "#7a4f33", { n: 4 }); post(-98, -612, -472, 12); post(98, -612, -472, 12);
  disc(0, -540, 61, c("#7c3b2c"), 3.4); disc(0, -540, 53, c("#e8b850"), 2.6); disc(0, -540, 46, isLit() ? "#fff0bd" : c("#fbf1da"), 2.4); if (isLit()) glow(0, -540, 120, "#ffcf6b", 0.42);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; ink([[Math.cos(a) * (i % 3 ? 40 : 36), -540 + Math.sin(a) * (i % 3 ? 40 : 36)], [Math.cos(a) * 44, -540 + Math.sin(a) * 44]], i % 3 ? 2 : 3.6, "#3a2a22", 1, false); }
  shingles([[-134, -612], [0, -792], [134, -612]], 11, 20, ROOF.blue); ink([[0, -790], [0, -846]], 4, INK[T], 1, false); disc(0, -792, 7, c("#e8b850"), 2.4);
  // The opening where the works can be seen.
  voussoirs(0, -330, 40, 98, 11); g.fillStyle = isLit() ? "#6b3d1c" : c("#33261f"); g.fill(archway(0, -330, 40, 98)); g.stroke(archway(0, -330, 40, 98)); if (isLit()) glow(0, -372, 60, "#ffb54a", 0.7); box(-56, -330, 112, 11, "#cfc3ac", { n: 2 });
  pane(-44, -232, 24, 42); pane(44, -232, 24, 42); pane(0, -168, 26, 46);
  voussoirs(0, 0, 31, 88, 10); g.fillStyle = c("#6b3f28"); g.fill(archway(0, 0, 31, 88)); g.stroke(archway(0, 0, 31, 88)); planks(-31, -64, 62, 64, 5, "v"); ink([[-30, -52], [2, -52]], 3.4, INK[T], 0.9, false); ink([[-30, -18], [2, -18]], 3.4, INK[T], 0.9, false); disc(20, -34, 3.4, c("#e8b850"), 1.6);
  ivy(-84, 0, 250, 1); ivy(86, 0, 130, -1); footing(-118, 118, 7);
}
/** The library: stone below, timber above, and a balcony with drawings hung out to dry. */
function library() {
  shade(0, 4, 250, 16); bricks([[-230, 0], [-230, -262], [230, -262], [230, 0]], STONE[0], 420); [-150, -40, 70].forEach((x) => { windowPane(x - 27, -196, 54, 104, true); box(x - 36, -92, 72, 10, "#cfc3ac", { n: 2 }); });
  voussoirs(168, 0, 32, 100, 10); g.fillStyle = isLit() ? "#ffcf6b" : c("#4b3527"); g.fill(archway(168, 0, 32, 100)); g.stroke(archway(168, 0, 32, 100)); g.save(); g.clip(archway(168, 0, 32, 100)); [-26, -52, -78].forEach((y) => { box(134, y, 68, 5, "#7a4f33", { n: 1, w: 1.6 }); books(137, y, 62, 20); }); g.restore();
  const wall = [[-246, -270], [-246, -400], [246, -400], [246, -270]]; face(wall, "#efe0c2", { n: 26, shade: 0.14 }); for (let i = 0; i <= 6; i++) post(-246 + i * 82, -400, -270, 12, "#7a4f33"); [[-246, -164], [82, 164]].forEach(([a, b]) => ink([[a + 6, -274], [b - 6, -396]], 9, c("#7a4f33"), 1, false)); box(-252, -404, 504, 13, "#7a4f33", { n: 4 }); box(-252, -276, 504, 15, "#7a4f33", { n: 4 });
  [-114, -32, 54, 210].forEach((x) => windowPane(x - 22, -376, 44, 66, true)); shingles([[-290, -392], [-226, -548], [226, -548], [290, -392]], 11, 40, ROOF.red);
  // Balcony, with a telescope and three drawings pegged to the rail.
  [30, 120, 210].forEach((x) => limb([[x, -214], [x + 4, -238], [x + 22, -258]], 12, 10)); box(8, -262, 244, 14, "#a06c43", { n: 6 }); planks(8, -262, 244, 14, 2);
  limb([[190, -262], [186, -300], [184, -326]], 7, 6); limb([[166, -314], [196, -336], [232, -360]], 15, 19);
  for (let i = 0; i <= 12; i++) post(14 + i * 19.4, -302, -260, 5.5, "#b98253"); box(6, -308, 248, 9, "#b98253", { n: 4 }); blueprint(26, -300, 58, 44, 0.03); blueprint(100, -300, 50, 56, -0.03);
  bricks([[-190, -470], [-190, -600], [-146, -600], [-146, -470]], STONE[1], 16); box(-196, -608, 56, 11, STONE[2], { n: 2 }); ivy(-224, 0, 240, 1); footing(-250, 130, 8);
}
/** The workshop, with its doors open. */
function workshopHall() {
  shade(0, 4, 280, 18); bricks([[-246, 0], [-242, -256], [242, -256], [246, 0]], STONE[0], 470); for (const k of [-1, 1]) bricks([[k * 262, 0], [k * 254, -170], [k * 226, -196], [k * 226, 0]], STONE[1], 40);
  shingles([[-288, -246], [-216, -448], [216, -448], [288, -246]], 13, 40, ROOF.teal); box(-222, -458, 444, 13, "#7a4f33", { n: 5 }); box(-276, -258, 552, 15, "#7a4f33", { n: 6 });
  // A dormer where something glows after dark.
  face([[-52, -290], [-52, -356], [0, -402], [52, -356], [52, -290]], "#efe0c2", { n: 8 }); face([[-70, -346], [0, -414], [70, -346], [58, -338], [0, -394], [-58, -338]], "#7a4f33", { n: 4 }); disc(0, -334, 25, isLit() ? "#a9f0f4" : c("#7fb8c4"), 3.4); disc(0, -334, 25, "#0000", 3.4); ink([[0, -358], [0, -310]], 3, c("#5d3a26"), 1, false); ink([[-24, -334], [24, -334]], 3, c("#5d3a26"), 1, false); if (isLit()) glow(0, -334, 110, "#7fe6f2", 0.55);
  bricks([[132, -400], [132, -540], [186, -540], [186, -380]], STONE[1], 26); box(124, -550, 70, 12, STONE[2], { n: 2 });
  // Entrance: the room behind it is lit at every hour.
  const X = -96, r = 84, h = 206; voussoirs(X, 0, r, h, 18); const p = archway(X, 0, r, h); g.save(); g.clip(p); const warm = g.createRadialGradient(X, -110, 10, X, -90, 170); warm.addColorStop(0, T === "day" ? "#f0b765" : "#ffd27a"); warm.addColorStop(0.55, T === "night" ? "#b0672c" : "#a9672f"); warm.addColorStop(1, "#4a2a1a"); g.fillStyle = warm; g.fillRect(X - r, -h, r * 2, h);
  box(X - 70, -138, 60, 6, "#7a4f33", { n: 1, w: 1.8 }); books(X - 68, -138, 56, 26); box(X + 14, -142, 58, 6, "#7a4f33", { n: 1, w: 1.8 }); flask(X + 26, -142, 0.62, "#6ec7d8"); flask(X + 44, -142, 0.74, "#e58a5a"); flask(X + 62, -142, 0.56, "#9ad06a"); blueprint(X - 60, -122, 48, 36, -0.04); cog(X + 46, -104, 17, 10, "#c08a4a"); cog(X + 24, -92, 11, 8, "#9aa1ab");
  box(X - 72, -52, 144, 11, "#c99663", { n: 3 }); post(X - 60, -42, 0, 9); post(X + 60, -42, 0, 9); box(X - 46, -66, 32, 14, "#fbf1da", { n: 1, w: 1.6 }); disc(X + 6, -64, 11, c("#e8b850"), 2); box(X + 24, -76, 26, 24, "#2f7370", { n: 1, w: 1.8 }); g.fillStyle = al("#ffd27a", 0.35); g.fillRect(X - r, -40, r * 2, 40);
  g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 4; g.stroke(p); glow(X, -84, 150, "#ffb54a", T === "day" ? 0.16 : 0.5);
  for (const k of [-1, 1]) { const a = X + k * (r + 3), b = a + k * 44, door = [[a, 0], [a, -h + 64], [b, -h + 78], [b, 12]]; face(door, "#7a4a2e", { n: 6, shade: 0.2, w: 3.2 }); for (const v of [0.33, 0.66]) ink([[a + (b - a) * v, 4], [a + (b - a) * v, -h + 70]], 1.5, INK[T], 0.5, false); for (const y of [-120, -34]) ink([[a, y], [b, y + 6]], 4.4, INK[T], 0.95, false); }
  // The sign over the door is a cog and a quill: it names nothing.
  box(X - 58, -h - 50, 116, 36, "#8c5c39", { n: 5, w: 3 }); cog(X - 26, -h - 32, 13, 9, "#e8b850"); ink([[X - 2, -h - 22], [X + 18, -h - 32], [X + 40, -h - 42]], 4.6, c("#fbf1da"), 1); ink([[X - 6, -h - 20], [X + 40, -h - 43]], 1.6, INK[T], 0.9, false);
  windowPane(60, -206, 68, 118, true); box(50, -88, 88, 11, "#cfc3ac", { n: 2 }); windowPane(162, -206, 46, 90, true); flask(78, -90, 0.8, "#e58a5a"); flask(106, -90, 0.66, "#6ec7d8"); ivy(-238, 0, 200, 1); ivy(236, 0, 150, -1); footing(-262, -190, 8); footing(20, 262, 8);
}
/** The forge, open at the front, with its fire always in. */
function forge() {
  shade(0, 4, 170, 13); box(-126, -150, 252, 150, "#5b463c", { n: 16, shade: 0.4 }); bricks([[-30, 0], [-30, -168], [96, -168], [96, 0]], "#9c7466", 130); bricks([[4, -160], [10, -330], [58, -330], [64, -160]], "#a57e6f", 60); box(2, -342, 64, 13, STONE[2], { n: 2 });
  const p = archway(33, -34, 40, 78); g.fillStyle = "#3a1710"; g.fill(p); g.save(); g.clip(p); glow(33, -44, 60, "#ff8a2c", 1, "source-over"); glow(33, -40, 34, "#ffe08a", 1, "source-over"); for (let i = 0; i < 9; i++) disc(4 + i * 7.4, -36 + rr(-3, 2), rr(4, 7), i % 3 ? "#5b2417" : "#ff9d3c", 1.4); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 3.4; g.stroke(p); box(-14, -34, 94, 10, STONE[1], { n: 2 }); glow(33, -52, 170, "#ff9a3c", T === "day" ? 0.32 : 0.62);
  [[-108, 0], [-92, 1], [-76, 2], [-58, 0]].forEach(([x, k]) => { ink([[x, -134], [x, -84]], 5, INK[T], 1, false); ink([[x, -134], [x, -85]], 2.4, c("#aab0b8"), 1, false); if (k === 0) disc(x, -80, 7, c("#8d9199"), 2); if (k === 1) box(x - 8, -92, 16, 11, "#8d9199", { n: 1, w: 1.8 }); if (k === 2) face([[x - 5, -86], [x + 5, -86], [x + 2, -68], [x - 2, -68]], "#aab0b8", { n: 1, w: 1.8 }); }); box(-118, -140, 74, 7, "#7a4f33", { n: 1, w: 2 });
  post(-126, -156, 2, 13); post(126, -156, 2, 13); shingles([[-154, -146], [-120, -214], [120, -214], [154, -146]], 5, 24, ROOF.red); box(-148, -154, 296, 12, "#7a4f33", { n: 4 });
  // Anvil on its block, and the quenching barrel.
  box(-104, -26, 44, 28, "#8c5c39", { n: 3 }); face([[-122, -50], [-54, -50], [-52, -42], [-66, -38], [-70, -26], [-94, -26], [-98, -38], [-116, -42]], "#6d7480", { n: 3, w: 2.6 }); blob([[104, 4], [98, -20], [104, -44], [138, -44], [144, -20], [138, 4]], "#a06c43", { n: 4 }); ink([[101, -10], [141, -10]], 3.4, INK[T], 0.9, false); ink([[101, -32], [141, -32]], 3.4, INK[T], 0.9, false); footing(-150, -110, 7, 0.8); footing(120, 160, 7, 0.8);
}
/** A glasshouse for the experiments that need light, or watching. */
function glasshouse() {
  shade(0, 4, 170, 13); bricks([[-140, 0], [-140, -58], [140, -58], [140, 0]], STONE[0], 90); const glass = isLit() ? "#ffe2a0" : c("#b9dde0"); face([[-136, -58], [-136, -190], [136, -190], [136, -58]], glass, { n: 14 });
  for (let i = 0; i < 9; i++) bush(-116 + i * 29, -56, rr(15, 28), ["#4a7b3c", "#6a9a4a", "#d88a94", "#86a046"][i % 4], 0, 1); flask(-40, -58, 1.1, "#6ec7d8"); flask(64, -58, 1.3, "#c9a6e8"); g.fillStyle = al(glass, 0.42); g.fillRect(-134, -188, 268, 130); for (let i = 0; i <= 6; i++) post(-136 + i * 45.3, -190, -58, 6, "#5b7f78"); box(-140, -128, 280, 5, "#5b7f78", { n: 1, w: 1.6 });
  const dome = Array.from({ length: 15 }, (_, i) => { const a = Math.PI - (i / 14) * Math.PI; return [Math.cos(a) * 146, -190 - Math.sin(a) * 104]; }); face(dome, glass, { n: 14, w: 3.2 }); [-0.62, -0.22, 0.22, 0.62].forEach((k) => ink(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * 1.57; return [146 * k * Math.cos(a), -190 - Math.sin(a) * 104]; }), 3, c("#5b7f78"), 1, false)); box(-150, -198, 300, 11, "#5b7f78", { n: 3 }); disc(0, -302, 9, c("#e8b850"), 2.4); if (isLit()) glow(0, -160, 210, "#ffd27a", 0.34); footing(-160, 160, 7);
}
/** The far wall and the way out to the forest. */
function farWall(cx, y, s, reach) {
  at(cx, y, s, () => { bricks([[-reach, 10], [-reach, -92], [reach, -92], [reach, 10]], STONE[1], reach); battlement(-reach, -90, reach * 2, Math.round(reach / 17), STONE[0], 15);
    const p = archway(0, 10, 36, 92); voussoirs(0, 10, 36, 92, 11); g.save(); g.clip(p); g.fillStyle = mix(c("#8fbf74"), SKY[T].haze, 0.45); g.fillRect(-40, -90, 80, 104); for (let i = 0; i < 7; i++) bush(-36 + i * 12, -14 + (i % 2) * 6, 17, "#5f8f4a", 0.35, 0); g.fillStyle = mix(c("#d3b27c"), SKY[T].haze, 0.2); g.fill(poly([[-9, -20], [9, -20], [32, 12], [-32, 12]])); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 3.4; g.stroke(p);
    turret(-74, 14, 50, 124, "blue", 58, STONE[0]); turret(74, 14, 50, 124, "blue", 58, STONE[0]); pane(-74, -86, 13, 23); pane(74, -86, 13, 23); });
  g.save(); g.globalCompositeOperation = "source-atop"; const m = g.createLinearGradient(0, y - 200 * s, 0, y + 20); m.addColorStop(0, al(SKY[T].haze, 0.24)); m.addColorStop(1, al(SKY[T].haze, 0.08)); g.fillStyle = m; g.fillRect(cx - reach * s, y - 108 * s, reach * 2 * s, 122 * s); g.restore();
}
/** Beds of flowers and herbs, edged with stone. */
function bed(x, y, w, s) { for (let i = 0; i < w / (17 * s); i++) { const a = x + i * 17 * s, col = ["#fff4ec", "#ffc6d2", "#ffd76e", "#c9a6e8", "#f08aa0"][i % 5]; tuft(a, y, rr(20, 32) * s, GRASS.map(c), true); const q = rr(20, 38) * s; blade(a, y, q, rr(-4, 4), 2 * s, c("#4c7a36")); flower(a, y - q, rr(5, 8) * s, c(col), { squash: 0.85 }); } for (let i = 0; i < w / (22 * s); i++) stone(x + i * 22 * s, y + 7 * s, 11 * s); }

const YARD = {
  wide: { sun: { sunLow: [968, 408], sunHigh: [1430, 92], moon: [1424, 112] }, wall: [1236, 646, 1.02, 1300], library: [452, 742, 1], clock: [732, 738, 0.74], keep: [1716, 640, 1.02], hall: [1712, 740, 0.98], forge: [1866, 806, 0.94], glass: [2170, 752, 1.1],
    roads: [[[1236, 656, 30], [1232, 690, 42], [1196, 740, 66], [1150, 806, 112], [1110, 906, 190]], [[1610, 744, 64], [1560, 770, 74], [1440, 812, 98], [1330, 862, 130], [1240, 906, 160]]], beds: [[840, 776, 180, 0.9], [300, 780, 300, 1], [2040, 790, 260, 1]], trees: [[96, 772, 1.3, 1], [984, 706, 0.62, 0], [1392, 700, 0.6, 1], [2336, 784, 1.4, 1], [2020, 742, 0.9, 0]] },
  tall: { sun: { sunLow: [230, 420], sunHigh: [560, 78], moon: [566, 84] }, wall: [404, 626, 0.62, 720], library: [70, 690, 0.5], clock: [246, 688, 0.4], keep: [548, 604, 0.58], hall: [546, 690, 0.54], forge: [640, 742, 0.6], glass: [770, 690, 0.5],
    roads: [[[404, 632, 18], [402, 652, 26], [394, 690, 44], [372, 760, 84], [340, 906, 170]], [[494, 692, 34], [484, 712, 40], [452, 752, 56], [420, 800, 80]]], beds: [[288, 700, 70, 0.55], [40, 730, 150, 0.7]], trees: [[318, 662, 0.34, 0], [20, 726, 0.6, 1]] },
};
function yard(w, h) {
  const o = YARD[w > h ? "wide" : "tall"], k = w > h ? 1 : 0.62, fromTop = rng(4); sky(o.sun); mountains(); hill(446, 24, 0.006, 1.2, "#6da07f", 0.36, { ink: 1.2 }); const far = hill(486, 28, 0.0042, 2.6, "#74ab5c", 0.2, { ink: 1.4 });
  for (let i = 0; i < w / 15; i++) { const x = rr(0, w); bush(x, far(x) + rr(6, 34), rr(12, 25), ["#4f7f46", "#5f8f4a", "#7a9b48", "#4a7b52"][i % 4], 0.24, 0); } for (let i = 0; i < w / 28; i++) bush((i + fromTop()) * 28, o.wall[1] - 66 * o.wall[2] + rr(-8, 14), rr(24, 40) * (k + 0.1), ["#4a7b3c", "#5f8f4a", "#7a9b48"][i % 3], 0.14, 1);
  greatKeep(...o.keep); farWall(...o.wall);
  // The court: grass worn thin where people walk.
  const top = o.wall[1] + 4; const lawn = g.createLinearGradient(0, top, 0, h); lawn.addColorStop(0, c("#8cbf5c")); lawn.addColorStop(1, c("#6ea044")); g.fillStyle = lawn; g.fillRect(0, top, w, h - top); wash(poly([[0, top], [w, top], [w, h], [0, h]]), c("#7fb352"), [0, top, w, h - top], { n: 70, k: 0.09, edge: 0, shade: 0.18 });
  const tufts = Array.from({ length: Math.round(w * 0.62) }, () => [rr(0, w), rr(top + 4, h)]).sort((a, b) => a[1] - b[1]); tufts.forEach(([x, y]) => { const u = (y - top) / (h - top); tuft(x, y, rr(6, 11) * (0.7 + u * 1.3), GRASS.map(c), u > 0.3); });
  o.trees.forEach(([x, y, s, green]) => { const kind = PLACES[green ? "alder" : "blossom"], [tw, th] = kind.size; at(x - (tw / 2) * s, y - (th - 24) * s, s, () => kind.draw(tw, th)); }); const put = (name, draw) => { const [x, y, s] = o[name]; at(x, y, s, draw); }; o.roads.toReversed().forEach(flags); verges(o.roads);
  put("library", library); put("clock", clockTower); put("glass", glasshouse); put("hall", workshopHall); o.beds.forEach((b) => bed(...b)); put("forge", forge);
  // One light over everything, and a darker foreground to stand on.
  const hz = SKY[T].haze, m = g.createLinearGradient(0, 380, 0, 680); m.addColorStop(0, al(hz, 0)); m.addColorStop(0.5, al(hz, { dawn: 0.26, day: 0.06, dusk: 0.14, night: 0.12 }[T])); m.addColorStop(1, al(hz, 0)); g.fillStyle = m; g.fillRect(0, 380, w, 300); if (T !== "night") glow(...(T === "day" ? o.sun.sunHigh : o.sun.sunLow), 640, SKY[T].glow, T === "day" ? 0.14 : 0.36, "soft-light");
  const v = g.createLinearGradient(0, 730, 0, 900); v.addColorStop(0, al(INK[T], 0)); v.addColorStop(1, al(INK[T], 0.36)); g.fillStyle = v; g.fillRect(0, 730, w, 170);
}
/** The inventor's table, out in the good light: a drawing, a half-built bird and too many cogs. */
function drafting(w, h) {
  const y = h - 26, x = w / 2; shade(x, y + 3, 170, 12); for (const k of [-1, 1]) { limb([[x + k * 118, y - 96], [x + k * 128, y - 40], [x + k * 140, y + 2]], 14, 11); limb([[x + k * 104, y - 96], [x + k * 96, y - 40], [x + k * 88, y - 2]], 12, 10); } box(x - 128, y - 42, 256, 9, "#8c5c39", { n: 3, w: 2.2 }); crate(x - 60, y - 42, 60, 26, ["#c08a4a", "#8d9199", "#e8b850"]); for (let i = 0; i < 4; i++) box(x + 18 + i * 14, y - 60 - (i % 2) * 4, 13, 18 + (i % 2) * 4, ["#fbf1da", "#dcc9a0"][i % 2], { n: 1, w: 1.8 });
  box(x - 168, y - 112, 336, 17, "#c99663", { n: 12 }); ink([[x - 164, y - 104], [x + 164, y - 104]], 1.4, INK[T], 0.4, false);
  face([[x - 150, y - 113], [x - 128, y - 170], [x + 22, y - 178], [x + 26, y - 113]], "#8c5c39", { n: 4 }); g.save(); g.transform(1, -0.05, 0.12, 1, 0, 0); blueprint(x - 158, y - 156, 142, 54); g.restore();
  // The bird, wings open, one of them still bare ribs.
  at(x + 92, y - 113, 1, () => { box(-26, -9, 52, 9, "#7a4f33", { n: 1, w: 2 }); ink([[0, -8], [0, -30]], 3.6, INK[T], 1, false); face([[2, -46], [30, -92], [64, -104], [54, -76], [30, -48]], "#e8b850", { n: 2, w: 2.4 }); ink([[10, -50], [44, -90]], 1.6, INK[T], 0.7, false); ink([[20, -48], [54, -80]], 1.6, INK[T], 0.7, false); [[-34, -98], [-50, -84], [-52, -66]].forEach(([a, b]) => ink([[-4, -46], [a / 2, b + 14], [a, b]], 2.6, c("#8a5a2c"), 1)); blob([[-24, -40], [-10, -56], [16, -54], [32, -40], [14, -26], [-12, -28]], "#c08a4a", { n: 3 }); disc(-26, -52, 12, c("#c08a4a"), 2.4); disc(-29, -54, 3.4, "#8fe6f2", 1.4); face([[-36, -52], [-50, -47], [-36, -45]], "#e8b850", { n: 1, w: 1.8 }); cog(8, -41, 8, 8, "#e8b850"); });
  cog(x + 42, y - 122, 10, 9, "#9aa1ab"); box(x - 164, y - 134, 16, 22, "#2f7370", { n: 1, w: 2 }); [[-160, -154], [-154, -158], [-150, -150]].forEach(([a, b]) => ink([[x - 156, y - 132], [x + a, y + b]], 2.4, c("#e8b850"), 1, false)); footing(x - 176, x - 100, y + 7, 0.8); footing(x + 96, x + 176, y + 7, 0.8);
}

/* Indoors. The castle is cut away, so every invention has a storey of its own. */
const ROOM = { x: 300, top: 352, floor: 492 };
/** Dressed stone that repeats in both directions. */
function chamber(w, h) {
  const pick = rng(3), row = 46; g.fillStyle = c("#7d6f60"); g.fillRect(0, 0, w, h);
  for (let j = 0; j < h / row; j++) { const cuts = [0]; while (cuts.at(-1) < w - 130) cuts.push(cuts.at(-1) + 62 + pick() * 58); cuts.push(w); const shift = pick() * 90; for (let i = 0; i < cuts.length - 1; i++) { const sw = cuts[i + 1] - cuts[i], col = c(mix(["#a99a84", "#a2937e", "#b0a18a", "#9b8d79"][(pick() * 4) | 0], "#b98d5f", 0.12)); for (const dx of [0, -w]) { const x = cuts[i] + shift + dx; if (x > w || x + sw < 0) continue; R = rng(j * 97 + i * 13); const p = new Path2D(); p.roundRect(x + 2, j * row + 2, sw - 4, row - 4, 6); wash(p, col, [x, j * row, sw, row], { n: 4, k: 0.1, edge: 0.16 }); g.strokeStyle = al(INK[T], 0.3); g.lineWidth = 1.6; g.stroke(p); } } }
  if (isLit()) { g.fillStyle = al("#ffb54a", T === "night" ? 0.1 : 0.08); g.fillRect(0, 0, w, h); }
}
/** Floorboards, and the beam that holds up the storey. */
function storey(w, h) {
  const boards = 46; g.fillStyle = c("#b07c4e"); g.fillRect(0, 0, w, boards); for (let i = 0; i < 90; i++) { g.fillStyle = al(c(i % 2 ? "#cf9a65" : "#7a4f33"), 0.16); wrapped(i, rng(i)() * w, 4 + rng(i + 9)() * (boards - 8), 90, w, 0, (x, y) => { g.beginPath(); g.ellipse(x, y, rr(26, 90), rr(1, 3), 0, 0, 7); g.fill(); }); }
  [15, 30].forEach((y) => { g.fillStyle = al(INK[T], 0.45); g.fillRect(0, y, w, 1.8); }); for (let i = 0; i < 12; i++) { g.fillStyle = al(INK[T], 0.5); g.fillRect(((i * 251) % w), (i % 3) * 15, 1.8, 15); } g.fillStyle = INK[T]; g.fillRect(0, 0, w, 2.6);
  const beam = g.createLinearGradient(0, boards, 0, h); beam.addColorStop(0, c("#8c5c39")); beam.addColorStop(1, c("#5a3a26")); g.fillStyle = beam; g.fillRect(0, boards, w, h - boards); for (let i = 0; i < 40; i++) wrapped(500 + i, rng(i + 40)() * w, boards + 6 + rng(i + 60)() * (h - boards - 12), 120, w, 0, (x, y) => { g.strokeStyle = al(INK[T], 0.22); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 80, y); g.quadraticCurveTo(x, y + rr(-3, 3), x + 80, y); g.stroke(); });
  g.fillStyle = INK[T]; g.fillRect(0, boards - 1, w, 3); g.fillRect(0, h - 3, w, 3); for (let x = 125; x < w; x += 250) { disc(x, boards + (h - boards) / 2, 6, c("#3f3a3d"), 2); disc(x - 1.5, boards + (h - boards) / 2 - 1.5, 2, al("#ffffff", 0.35), 0); }
}
/** A niche in the wall, lit from inside, so that what stands in front of it is the first thing seen. */
function niche(r = 158, top = 34) { const { x, floor } = ROOM, h = floor - top; voussoirs(x, floor, r, h, 20, "#cfc1a6"); const p = archway(x, floor, r, h); g.save(); g.clip(p); const q = g.createRadialGradient(x, 230, 20, x, 250, 300); q.addColorStop(0, T === "day" ? "#e9cf9d" : T === "dawn" ? "#eec592" : "#d9964f"); q.addColorStop(1, T === "night" ? "#38261f" : "#6d4c38"); g.fillStyle = q; g.fillRect(x - r, top - 4, r * 2, h + 8); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 3.6; g.stroke(p); }
const lay = (x, rx) => shade(x, ROOM.floor + 2, rx, 9, 0.34);
function gem(x, y, s, col) { at(x, y, s, () => { [[-22, -16, 0.7], [20, 18, 0.62], [0, 0, 1]].forEach(([dx, r, k]) => { g.save(); g.translate(dx, 0); g.rotate((r * Math.PI) / 180); g.scale(k, k); face([[-14, 0], [-16, -46], [0, -74], [16, -44], [13, 0]], isLit() ? col : mix(c(col), "#ffffff", 0.12), { n: 3, w: 3 }); ink([[-16, -46], [0, -38], [16, -44]], 1.6, INK[T], 0.6, false); ink([[0, -38], [0, -2]], 1.6, INK[T], 0.5, false); ink([[-9, -40], [-8, -12]], 3, "#ffffff", 0.55, false); g.restore(); }); glow(0, -34, 86, col, isLit() ? 0.6 : 0.22); }); }
function frame(x, y, w, h, inside) { box(x, y, w, h, "#8c5c39", { n: 4, w: 3 }); g.save(); const p = poly([[x + 9, y + 9], [x + w - 9, y + 9], [x + w - 9, y + h - 9], [x + 9, y + h - 9]]); g.clip(p); inside(x + w / 2, y + h / 2); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke(p); }
function shelfCase(x, w, top) { const { floor } = ROOM; lay(x + w / 2, w * 0.6); box(x, top, w, floor - top, "#7a4f33", { n: 10, shade: 0.2, w: 3.2 }); box(x + 7, top + 9, w - 14, floor - top - 20, "#3d2a20", { n: 3, w: 2 }); const n = Math.round((floor - top) / 66), step = (floor - top - 20) / n; for (let i = 1; i <= n; i++) { const y = top + 9 + i * step; books(x + 10, y - 3, w - 20, step * 0.76); box(x + 5, y - 4, w - 10, 7, "#a06c43", { n: 1, w: 1.8 }); } box(x - 7, top - 11, w + 14, 14, "#a06c43", { n: 3, w: 2.8 }); }
/** Every stand is this wide or wider at the top, because the live model is put down on it. */
function table(x0, x1, col = "#c99663") { const { top, floor } = ROOM; lay((x0 + x1) / 2, (x1 - x0) * 0.55); box(x0, top, x1 - x0, 19, col, { n: 8, w: 3.2 }); }

/** Where pictures are looked at twice. The two portraits are almost the same. */
function examination() {
  const { top, floor } = ROOM; niche(); const face2 = (odd) => (x, y) => { g.fillStyle = c(odd ? "#a9c4b8" : "#b9c9d8"); g.fillRect(x - 60, y - 60, 120, 120); blob([[x - 34, y + 60], [x - 26, y + 24], [x, y + 16], [x + 26, y + 24], [x + 34, y + 60]], "#7c3b2c", { n: 2, w: 2 }); disc(x, y - 4, 23, c("#e6b48d"), 2.2); blob([[x - 25, y - 6], [x - 20, y - 30], [x + 6, y - 34], [x + 26, y - 14], [x + 20, y - 12], [x - 8, y - 18]], "#4a2b22", { n: 1, w: 2 }); disc(x - 8, y - 3, 2.6, INK[T], 0); disc(x + 9, y - 3, 2.6, odd ? "#3f8a84" : INK[T], 0); ink(odd ? [[x - 7, y + 10], [x, y + 7], [x + 8, y + 10]] : [[x - 7, y + 7], [x, y + 11], [x + 8, y + 7]], 2.2, INK[T], 1); };
  frame(16, 74, 98, 116, face2(false)); frame(486, 74, 98, 116, face2(true)); ink([[65, 74], [65, 40]], 2, INK[T], 0.8, false); ink([[535, 74], [535, 40]], 2, INK[T], 0.8, false);
  table(150, 450); [[166, 176], [424, 434]].forEach(([a, b]) => { limb([[(a + b) / 2, top + 18], [(a + b) / 2, floor]], 19, 15); }); box(170, floor - 48, 260, 11, "#a06c43", { n: 4, w: 2.4 }); disc(218, floor - 74, 25, c("#8d9199"), 2.8); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; disc(218 + Math.cos(a) * 14, floor - 74 + Math.sin(a) * 14, 5.4, c("#4a4a50"), 1.6); } books(262, floor - 48, 130, 38);
  gem(66, floor - 2, 1.24, "#7fdcf0"); lay(536, 50); box(496, floor - 92, 82, 92, "#8c5c39", { n: 6, w: 3 }); planks(496, floor - 92, 82, 92, 3); flask(514, floor - 92, 1, "#6ec7d8"); flask(546, floor - 92, 1.24, "#e58a5a");
}
/** The chart room. The coast on the wall is made up. */
function chartroom() {
  const { top, floor } = ROOM; niche(); const chart = (x, y) => { g.fillStyle = c("#dccaa0"); g.fillRect(x - 80, y - 80, 160, 160); blob([[x - 52, y - 60], [x - 8, y - 50], [x - 14, y - 22], [x - 34, y - 6], [x - 56, y - 14]], "#f3ead2", { n: 2, w: 1.8 }); blob([[x + 4, y + 22], [x + 34, y + 14], [x + 48, y + 44], [x + 14, y + 58]], "#f3ead2", { n: 2, w: 1.8 }); g.setLineDash([6, 6]); g.strokeStyle = c("#a5351f"); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 40, y + 52); g.bezierCurveTo(x - 30, y + 14, x + 6, y + 12, x + 12, y - 14); g.bezierCurveTo(x + 18, y - 40, x + 30, y - 46, x + 46, y - 52); g.stroke(); g.setLineDash([]); };
  frame(6, 66, 118, 142, chart); disc(536, 128, 46, c("#a06c43"), 3); disc(536, 128, 33, c("#cfc1a6"), 2.6); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; ink([[536, 128], [536 + Math.cos(a) * 62, 128 + Math.sin(a) * 62]], 7, INK[T], 1, false); ink([[536, 128], [536 + Math.cos(a) * 60, 128 + Math.sin(a) * 60]], 3.4, c("#c99663"), 1, false); } disc(536, 128, 10, c("#e8b850"), 2.6);
  table(154, 446, "#a06c43"); box(166, top + 18, 268, floor - top - 18, "#7a4f33", { n: 10, shade: 0.2, w: 3 }); [0, 1, 2].forEach((i) => { box(178, top + 30 + i * 36, 244, 28, "#8c5c39", { n: 3, w: 2.2 }); disc(258, top + 44 + i * 36, 4, c("#e8b850"), 1.8); disc(342, top + 44 + i * 36, 4, c("#e8b850"), 1.8); });
  lay(68, 52); limb([[68, floor - 60], [68, floor - 4]], 11, 13); limb([[68, floor - 14], [36, floor]], 9, 7); limb([[68, floor - 14], [100, floor]], 9, 7); disc(68, floor - 104, 46, c("#6fb0cc"), 3.2); blob([[40, floor - 126], [64, floor - 142], [76, floor - 118], [58, floor - 98]], "#8bb45a", { n: 2, w: 1.8 }); blob([[74, floor - 96], [98, floor - 102], [94, floor - 76], [78, floor - 72]], "#8bb45a", { n: 2, w: 1.8 }); g.strokeStyle = INK[T]; g.lineWidth = 7; g.beginPath(); g.arc(68, floor - 104, 54, -1.2, 1.9); g.stroke(); g.strokeStyle = c("#e8b850"); g.lineWidth = 3.4; g.stroke();
  lay(534, 54); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(534, floor - 9 - i * 12, 44 - i * 2, 11, 0, 0, 7); g.fillStyle = c(i % 2 ? "#d8c08c" : "#c7ab72"); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2.4; g.stroke(); } [[-16, -0.12], [2, 0.05], [18, 0.2]].forEach(([dx, r]) => { g.save(); g.translate(534 + dx, floor - 46); g.rotate(r); box(-8, -86, 16, 88, "#fbf1da", { n: 2, w: 2.2 }); box(-9, -52, 18, 7, "#c8372f", { n: 1, w: 1.6 }); g.restore(); });
}
/** The records room: ledgers to the ceiling. */
function records() {
  const { top, floor } = ROOM; niche(150); shelfCase(4, 118, 66); shelfCase(478, 118, 66); table(152, 448, "#c99663"); for (const x of [172, 304]) { box(x, top + 18, 124, floor - top - 18, "#8c5c39", { n: 6, shade: 0.16, w: 3 }); [0, 1, 2].forEach((i) => { box(x + 10, top + 28 + i * 36, 104, 29, "#a06c43", { n: 2, w: 2 }); box(x + 40, top + 35 + i * 36, 44, 13, "#fbf1da", { n: 1, w: 1.5 }); }); }
  [[130, 0], [136, 1], [128, 2]].forEach(([x, i]) => box(x - 4, floor - 14 - i * 13, 44, 13, ["#8b2f39", "#2f7370", "#e8b850"][i], { n: 1, w: 2 })); ink([[442, floor - 4], [476, 96]], 8, INK[T], 1, false); ink([[442, floor - 4], [476, 96]], 4.4, c("#a06c43"), 1, false); ink([[470, floor - 4], [500, 96]], 8, INK[T], 1, false); ink([[470, floor - 4], [500, 96]], 4.4, c("#a06c43"), 1, false); for (let i = 1; i < 9; i++) { const u = i / 9.5; ink([[442 + 34 * u, floor - 4 - (floor - 100) * u], [470 + 30 * u, floor - 4 - (floor - 100) * u]], 6, INK[T], 1, false); ink([[442 + 34 * u, floor - 4 - (floor - 100) * u], [470 + 30 * u, floor - 4 - (floor - 100) * u]], 3, c("#c99663"), 1, false); }
}
/** The tinkerer's bench. */
function tinkering() {
  const { top, floor } = ROOM; niche(); box(4, 74, 116, 168, "#b98d5f", { n: 8, w: 3 }); [[24, 0], [48, 1], [74, 2], [100, 0]].forEach(([x, k]) => { ink([[x, 92], [x, 154]], 6, INK[T], 1, false); ink([[x, 92], [x, 153]], 3, c("#d8a870"), 1, false); if (k === 0) box(x - 11, 146, 22, 15, "#8d9199", { n: 1, w: 2 }); if (k === 1) face([[x - 8, 144], [x + 8, 144], [x + 4, 176], [x - 4, 176]], "#aab0b8", { n: 1, w: 2 }); if (k === 2) disc(x, 162, 12, "#0000", 5); }); cog(40, 208, 21, 11, "#c08a4a"); cog(76, 212, 15, 9, "#9aa1ab"); cog(102, 200, 11, 8, "#e8b850");
  [[92, "#7a4f33"], [172, "#7a4f33"]].forEach(([y, col]) => box(482, y, 112, 10, col, { n: 2, w: 2.4 })); box(490, 62, 30, 30, "#2f7370", { n: 2, w: 2 }); box(526, 70, 24, 22, "#c8372f", { n: 2, w: 2 }); disc(573, 78, 14, c("#e8b850"), 2.4); crate(488, 172, 48, 28, ["#c08a4a", "#8d9199"]); gem(566, 172, 0.46, "#c9a6e8"); blueprint(486, 208, 104, 78, 0.03);
  table(134, 466, "#d0a06c"); [154, 446].forEach((x) => limb([[x, top + 18], [x, floor]], 21, 17)); box(166, floor - 44, 268, 11, "#a06c43", { n: 4, w: 2.4 }); crate(182, floor - 43, 76, 34, ["#c08a4a", "#8d9199", "#e8b850"]); box(286, floor - 88, 58, 45, "#5d6f78", { n: 3, w: 2.4 }); disc(315, floor - 66, 12, c("#ffd76e"), 2.2); cog(392, floor - 66, 22, 11, "#c08a4a"); face([[438, top], [438, top - 20], [452, top - 20], [452, top - 8], [470, top - 8], [470, top - 20], [482, top - 20], [482, top]], "#6d7480", { n: 2, w: 2.6 });
  lay(60, 54); box(14, floor - 74, 92, 74, "#b07c4e", { n: 5, w: 3 }); planks(14, floor - 74, 92, 74, 4); [[36, -80], [62, -88], [84, -78]].forEach(([x, y], i) => cog(x, floor + y, [15, 19, 13][i], 9, ["#9aa1ab", "#c08a4a", "#e8b850"][i])); lay(540, 46); blob([[500, floor + 1], [492, floor - 40], [502, floor - 84], [578, floor - 84], [588, floor - 40], [580, floor + 1]], "#a06c43", { n: 6, w: 3 }); ink([[497, floor - 22], [583, floor - 22]], 5, INK[T], 0.9, false); ink([[497, floor - 62], [583, floor - 62]], 5, INK[T], 0.9, false); [[520, -0.16], [540, 0.02], [558, 0.16]].forEach(([x, r]) => { g.save(); g.translate(x, floor - 82); g.rotate(r); box(-5, -72, 10, 76, "#d8a870", { n: 1, w: 2 }); g.restore(); });
}
/** An easel. The picture on it is a real screenshot, so this one is left blank. */
function easel(w, h) {
  const y = h - 14, x = w / 2; shade(x, y, 170, 9); limb([[x, 18], [x, y - 40]], 13, 13); limb([[x - 26, 24], [x - 90, y * 0.6], [x - 142, y]], 14, 16); limb([[x + 26, 24], [x + 90, y * 0.6], [x + 142, y]], 14, 16); box(x - 26, 14, 52, 15, "#8c5c39", { n: 2, w: 2.6 });
  box(22, 58, w - 44, 268, "#a06c43", { n: 12, w: 3.4 }); box(36, 72, w - 72, 240, "#fbf1da", { n: 2, w: 2.4 }); box(10, 326, w - 20, 17, "#8c5c39", { n: 6, w: 3 }); [["#c8372f", 60], ["#2f7370", 78], ["#e8b850", 96]].forEach(([col, a]) => { box(w - a - 30, 314, 13, 12, col, { n: 1, w: 1.8 }); });
}
/** A shopfront for work done for somebody else. The board over the window is left blank for a name. */
function shopfront(w, h) {
  const y = h - 14, x = w / 2; shade(x, y, 190, 9); box(30, 96, w - 60, y - 96, "#e3cfa8", { n: 16, shade: 0.16, w: 3.2 }); post(38, 96, y, 15, "#7a4f33"); post(w - 38, 96, y, 15, "#7a4f33"); box(18, 26, w - 36, 74, "#5a3a26", { n: 6, w: 3.4 }); for (let i = 0; i < 10; i++) { const a = 26 + (i * (w - 52)) / 10, b = 26 + ((i + 1) * (w - 52)) / 10; face([[a, 104], [b, 104], [b - 3, 146], [(a + b) / 2, 158], [a - 3, 146]], i % 2 ? "#fbf1da" : "#2f7370", { n: 2, w: 2.2 }); }
  windowPane(62, 176, 150, 108); box(54, 284, 166, 12, "#a06c43", { n: 3, w: 2.4 }); [[78, "#e8b850"], [104, "#c08a4a"], [130, "#2f7370"], [158, "#e8b850"], [184, "#c08a4a"]].forEach(([a, col], i) => { box(a - 8, 254 - (i % 2) * 6, 17, 28 + (i % 2) * 6, col, { n: 1, w: 2 }); box(a - 4, 245 - (i % 2) * 6, 9, 10, "#6b3f28", { n: 1, w: 1.8 }); });
  box(254, 176, 92, y - 176, "#6b3f28", { n: 8, w: 3.2 }); windowPane(270, 192, 60, 62); box(268, 276, 64, y - 292, "#7a4a2e", { n: 3, w: 2 }); disc(334, 272, 4.4, c("#e8b850"), 2); [[100, 0], [168, 0]].forEach(([a]) => { blob([[a - 28, y + 1], [a - 34, y - 28], [a - 28, y - 60], [a + 28, y - 60], [a + 34, y - 28], [a + 28, y + 1]], "#a06c43", { n: 5, w: 3 }); ink([[a - 31, y - 14], [a + 31, y - 14]], 4.4, INK[T], 0.9, false); ink([[a - 31, y - 45], [a + 31, y - 45]], 4.4, INK[T], 0.9, false); });
}
/** A bookcase as high as you like, standing on y. */
function stack(x, y, w, rows, step = 70) {
  const h = rows * step + 22; shade(x + w / 2, y + 2, w * 0.56, 8, 0.3); box(x, y - h, w, h, "#7a4f33", { n: 12, shade: 0.2, w: 3.2 }); box(x - 7, y - h - 13, w + 14, 15, "#8c5c39", { n: 5, w: 3 }); box(x + 9, y - h + 9, w - 18, h - 20, "#3d2a20", { n: 3, w: 2 });
  for (let i = 1; i <= rows; i++) { const v = y - h + 9 + i * step; books(x + 13, v - 2, w - 26, step - 17); box(x + 9, v - 3, w - 18, 8, "#8c5c39", { n: 2, w: 2 }); }
}
function ladder(x0, y0, x1, y1) { for (const d of [0, 34]) { ink([[x0 + d, y0], [x1 + d, y1]], 9, INK[T], 1, false); ink([[x0 + d, y0 - 1], [x1 + d, y1 + 1]], 5, c("#b07c4e"), 1, false); } const n = Math.round((y0 - y1) / 34); for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; ink([[x, y], [x + 34, y]], 7, INK[T], 1, false); ink([[x + 1, y], [x + 33, y]], 3.6, c("#cf9a65"), 1, false); } }
/** A tall window with the hour outside it. */
function lancet(x, y, r, h) {
  voussoirs(x, y, r, h, 17, "#cfc1a6"); const p = archway(x, y, r, h), q = g.createLinearGradient(0, y - h, 0, y), [top, low] = { dawn: ["#9fc3dc", "#ffd9a8"], day: ["#5fb0e6", "#d4efff"], dusk: ["#4a3d86", "#f08a6c"], night: ["#0f1d4a", "#2f4a80"] }[T]; q.addColorStop(0, top); q.addColorStop(1, low); g.save(); g.clip(p); g.fillStyle = q; g.fillRect(x - r, y - h, r * 2, h);
  if (T === "night") for (let i = 0; i < 16; i++) disc(x + rr(-r, r), y - h + rr(10, h * 0.7), rr(0.8, 2), "#f7f0d0", 0); g.fillStyle = c("#5f8f6a"); g.beginPath(); g.ellipse(x - 10, y + 16, r * 1.5, 46, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = INK[T]; g.lineWidth = 3.6; g.stroke(p); ink([[x, y - h], [x, y]], 5, INK[T], 1, false); for (let v = y - 54; v > y - h + r * 0.6; v -= 54) ink([[x - r, v], [x + r, v]], 4, INK[T], 1, false); box(x - r - 26, y, r * 2 + 52, 15, "#cfc3ac", { n: 3 });
}
function chandelier(x, y, r) {
  ink([[x, -5], [x, y - 62]], 5, INK[T], 1, false); for (const k of [-1, 0, 1]) ink([[x, y - 62], [x + k * r * 0.92, y - 4]], 3, INK[T], 1, false); g.beginPath(); g.ellipse(x, y, r, r * 0.2, 0, 0, 7); g.strokeStyle = INK[T]; g.lineWidth = 17; g.stroke(); g.strokeStyle = c("#7a4f33"); g.lineWidth = 11; g.stroke();
  [-1, -0.62, -0.2, 0.22, 0.64, 1].forEach((k, i) => { const a = x + k * r, b = y + (i % 2 ? 10 : -6) * (1 - Math.abs(k)) - 6; box(a - 6, b - 26, 12, 26, "#fbf1da", { n: 1, w: 2 }); face([[a - 5, b - 27], [a, b - 47], [a + 5, b - 27]], "#ffb347", { n: 1, w: 1.8 }); glow(a, b - 34, isLit() ? 92 : 40, "#ffc565", isLit() ? 0.5 : 0.3); });
}
function globe(x, y, s) { at(x, y, s, () => { shade(0, 2, 44, 7); limb([[-30, 0], [0, -26], [30, 0]], 8, 8); limb([[0, -8], [0, -44]], 9, 8); disc(0, -86, 42, c("#5b9bc4"), 3.2); blob([[-24, -104], [-4, -116], [8, -98], [-6, -82], [-26, -86]], "#7aa94e", { n: 3, w: 2 }); blob([[10, -84], [30, -92], [32, -70], [16, -58]], "#7aa94e", { n: 3, w: 2 }); g.strokeStyle = INK[T]; g.lineWidth = 7; g.beginPath(); g.arc(0, -86, 49, -1.2, 1.9); g.stroke(); g.strokeStyle = c("#e8b850"); g.lineWidth = 3.4; g.stroke(); }); }
const rolled = (x, y, w, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); box(-w / 2, -15, w, 15, "#fbf1da", { n: 3, w: 2.4 }); box(-w / 2 - 5, -17, 8, 19, "#a5351f", { n: 1, w: 2 }); box(w / 2 - 3, -17, 8, 19, "#a5351f", { n: 1, w: 2 }); g.restore(); };
/** The Builder's Archives: two floors of books, with the middle of the wall left clear for the title. */
function archive(w, h) {
  const floor = 706, walk = 352; chamber(w, floor); const dim = g.createLinearGradient(0, 0, 0, floor); dim.addColorStop(0, al("#1c1210", 0.5)); dim.addColorStop(0.5, al("#1c1210", 0.12)); dim.addColorStop(1, al("#1c1210", 0.3)); g.fillStyle = dim; g.fillRect(0, 0, w, floor);
  for (let i = 0; i < 6; i++) { box(-10, floor + i * 20, w + 20, 21, ["#b07c4e", "#a57045", "#b98556"][i % 3], { n: 40, w: 1.8 }); for (let k = 0; k < 9; k++) { const x = (k * 290 + i * 137) % w; ink([[x, floor + i * 20], [x, floor + i * 20 + 20]], 2, INK[T], 0.6, false); } }
  // Tall windows between the cases, on both floors at once.
  lancet(556, 640, 74, 560); lancet(w - 556, 640, 74, 560); lancet(96, 640, 74, 560); lancet(w - 96, 640, 74, 560);
  const cases = [[212, 236], [672, 212]];
  for (const [x, wd] of cases) for (const k of [0, 1]) { const a = k ? w - x - wd : x; stack(a, walk - 4, wd, 4, 66); stack(a, floor, wd, 4, 74); }
  // The gallery.
  for (const [a, b] of [[-10, 902], [w - 902, w + 10]]) { box(a, walk - 4, b - a, 20, "#a06c43", { n: 16, w: 3.2 }); box(a, walk + 15, b - a, 10, "#6b3f28", { n: 8, w: 2.6 }); for (let x = a + 24; x < b; x += 27) { box(x - 3.5, walk - 58, 7, 55, "#8c5c39", { n: 1, w: 2 }); disc(x, walk - 31, 6, c("#a06c43"), 1.8); } box(a, walk - 68, b - a, 12, "#a06c43", { n: 10, w: 3 }); }
  for (const x of [458, 654, 894]) for (const a of [x, w - x]) { post(a, walk + 24, floor, 17, "#7a4f33"); for (const k of [-1, 1]) ink([[a + k * 34, walk + 26], [a, walk + 66]], 11, INK[T], 1, false), ink([[a + k * 32, walk + 27], [a, walk + 64]], 6.4, c("#8c5c39"), 1, false); }
  ladder(706, floor, 758, walk + 44); ladder(w - 366, floor, w - 330, walk + 44); ladder(238, walk - 4, 268, 74);
  chandelier(400, 176, 104); chandelier(w - 400, 176, 104);
  // On the floor: globe, chests, scrolls and glowing stones.
  globe(966, floor + 34, 1.06); crate(1000 + 420, floor + 34, 104, 62); rolled(1452, floor - 28, 86); rolled(1490, floor - 26, 70, 0.1); rolled(1470, floor - 42, 76, -0.05); gem(1566, floor + 36, 0.98, "#7fd0e6"); gem(872, floor + 22, 0.72, "#c9a6e8");
  [[486, 1], [w - 640, 0.9], [w - 180, 1]].forEach(([x, s], i) => { crate(x, floor + 32, 92 * s, 54 * s); rolled(x + 44, floor + 32 - 54 * s, 76, 0.04); if (i !== 1) gem(x + 128, floor + 34, 0.62, ["#8fd08a", "", "#f0a85c"][i]); }); globe(330, floor + 32, 0.9); globe(w - 300, floor + 34, 0.86);
  [[1160, 3], [1080, 2]].forEach(([x, n]) => { for (let i = 0; i < n; i++) box(x - 34 + i * 4, floor + 24 - i * 15, 74 - i * 7, 15, ["#8b2f39", "#2f7370", "#e8b850"][(i + n) % 3], { n: 1, w: 2.2 }); });
  if (isLit()) { glow(w / 2, floor - 60, 620, "#ffb54a", 0.2); [212, 672, w - 448, w - 884].forEach((x) => glow(x + 110, walk + 150, 260, "#ffb54a", 0.2)); } else for (const x of [96, 556, w - 556, w - 96]) { g.save(); g.globalCompositeOperation = "screen"; const q = g.createLinearGradient(x, 200, x + 190, floor + 60); q.addColorStop(0, al("#fff2c4", 0)); q.addColorStop(0.25, al("#fff2c4", 0.3)); q.addColorStop(1, al("#fff2c4", 0)); g.fillStyle = q; g.fill(poly([[x - 70, 140], [x + 70, 140], [x + 330, floor + 80], [x + 80, floor + 80]])); g.restore(); }
}
/* The way out: the study where the chronicle is handed over, and the view back over the kingdom. */
/** Boards running away from the viewer's feet to the bottom of the picture. */
function floorboards(w, y, h) { for (let i = 0; y + i * 20 < h; i++) { box(-10, y + i * 20, w + 20, 21, ["#b07c4e", "#a57045", "#b98556"][i % 3], { n: 40, w: 1.8 }); for (let k = 0; k < 9; k++) { const x = (k * 290 + i * 137) % w; ink([[x, y + i * 20], [x, y + i * 20 + 20]], 2, INK[T], 0.6, false); } } }
/** The study. The panel hangs on the left; the desk stands before the alcove, 300 right of the middle. */
function study(w, h) {
  const floor = h - 110, X = w / 2 + 300; chamber(w, floor); const dim = g.createLinearGradient(0, 0, 0, floor); dim.addColorStop(0, al("#1c1210", 0.45)); dim.addColorStop(1, al("#1c1210", 0.14)); g.fillStyle = dim; g.fillRect(0, 0, w, floor); floorboards(w, floor, h);
  // The alcove, with a shelf of rolled chronicles on each side of the light.
  const r = 262, top = 570; voussoirs(X, floor, r, top, 26, "#cfc1a6"); const p = archway(X, floor, r, top); g.save(); g.clip(p); const q = g.createRadialGradient(X, floor - 250, 30, X, floor - 230, 460); q.addColorStop(0, T === "day" ? "#e6c78f" : T === "dawn" ? "#eec592" : "#d9964f"); q.addColorStop(1, T === "night" ? "#38261f" : "#6d4c38"); g.fillStyle = q; g.fillRect(X - r, floor - top, r * 2, top);
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const y = floor - 92 - i * 92, a = k < 0 ? X - r : X + 118; box(a, y, 144, 11, "#8c5c39", { n: 3, w: 2.6 }); if ((i + (k > 0)) % 2) for (let n = 0; n < 5; n++) disc(a + 24 + n * 23, y - 12, 11, c("#fbf1da"), 2.4), disc(a + 24 + n * 23, y - 12, 4, c("#d9bd86"), 1.6); else books(a + 12, y - 1, 118, 54); }
  g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 4; g.stroke(p);
  for (const x of [X - r - 128, X + r + 128]) { const flag = [[x - 34, 70], [x + 34, 70], [x + 34, 292], [x, 258], [x - 34, 292]]; ink([[x - 48, 68], [x + 48, 68]], 9, INK[T], 1, false); ink([[x - 46, 67], [x + 46, 67]], 4.6, c("#e8b850"), 1, false); face(flag, x < X ? "#7a2531" : "#2f7370", { n: 5, w: 3 }); cog(x, 156, 20, 10, "#e8b850"); ink([[x - 14, 214], [x + 14, 196]], 4, c("#fbf1da"), 1); }
  lancet(120, floor - 70, 74, 470); lancet(720, floor - 70, 74, 470); lancet(w - 130, floor - 70, 74, 470); stack(268, floor, 300, 7, 72); stack(w - 446, floor, 212, 7, 72); ladder(w - 390, floor, w - 348, 110); globe(890, floor + 40, 0.9); crate(604, floor + 34, 104, 60); rolled(652, floor - 26, 84); rolled(664, floor - 41, 70, -0.05); globe(w - 236, floor + 36, 0.8);
  if (isLit()) { glow(X, floor - 230, 520, "#ffb54a", 0.34); glow(420, 330, 320, "#ffb54a", 0.16); } else for (const x of [120, 720, w - 130]) { g.save(); g.globalCompositeOperation = "screen"; const b = g.createLinearGradient(x, 200, x + 190, h); b.addColorStop(0, al("#fff2c4", 0)); b.addColorStop(0.25, al("#fff2c4", 0.28)); b.addColorStop(1, al("#fff2c4", 0)); g.fillStyle = b; g.fill(poly([[x - 70, 120], [x + 70, 120], [x + 330, h], [x + 80, h]])); g.restore(); }
}
/** The archivist's desk. The chronicle stands on its slope, drawn live. */
function scribe(w, h) {
  const y = h - 24, x = w / 2, top = y - 142; shade(x, y + 3, 260, 15); box(x - 210, top + 20, 420, y - top - 20, "#7a4f33", { n: 18, shade: 0.24, w: 3.4 }); for (const k of [-1, 1]) { box(x + k * 146 - 56, top + 32, 112, y - top - 36, "#8c5c39", { n: 6, w: 2.8 }); for (let i = 0; i < 3; i++) { box(x + k * 146 - 47, top + 40 + i * 34, 94, 28, "#a56f3f", { n: 3, w: 2.2 }); disc(x + k * 146, top + 54 + i * 34, 4.6, c("#e8b850"), 2); } }
  const p = archway(x, y, 72, 92); g.fillStyle = c("#33231b"); g.fill(p); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(p); rolled(x - 6, y - 4, 92); rolled(x + 8, y - 20, 74, 0.05); box(x - 240, top, 480, 22, "#c99663", { n: 14, w: 3.6 }); ink([[x - 232, top + 8], [x + 232, top + 8]], 1.6, INK[T], 0.4, false);
  // Books, ink and wax; the slope that the chronicle leans on.
  [["#8b2f39", 96], ["#2f7370", 84], ["#e8b850", 70]].forEach(([col, wd], i) => box(x - 222 + i * 5, top - 18 - i * 17, wd, 17, col, { n: 2, w: 2.4 })); face([[x - 86, top], [x - 70, top - 42], [x + 70, top - 42], [x + 86, top]], "#8c5c39", { n: 4, w: 3 });
  face([[x + 116, top], [x + 112, top - 26], [x + 122, top - 34], [x + 142, top - 34], [x + 152, top - 26], [x + 148, top]], "#31568c", { n: 2, w: 2.6 }); ink([[x + 132, top - 32], [x + 150, top - 74], [x + 178, top - 112]], 3, INK[T], 1, false); face([[x + 144, top - 60], [x + 150, top - 92], [x + 182, top - 120], [x + 178, top - 88]], "#fbf1da", { n: 2, w: 2.4 }); box(x + 176, top - 12, 34, 12, "#a5351f", { n: 1, w: 2.2 }); disc(x + 193, top - 20, 8, c("#e8b850"), 2.2);
}
const LEAVE = {
  wide: { sun: { sunLow: [980, 408], sunHigh: [1390, 160], moon: [1390, 180] }, keep: [1070, 596, 0.6], wall: [1200, 622, 0.86, 1500], clock: [716, 736, 0.64], hall: [1560, 744, 0.72], arch: [1200, 452, 850, 372], roads: [[[1200, 630, 22], [1204, 660, 34], [1240, 710, 60], [1236, 770, 98], [1180, 830, 150], [1120, 910, 220]], [[1490, 748, 50], [1440, 768, 60], [1360, 796, 74], [1280, 830, 90]], [[716, 740, 26], [780, 764, 40], [900, 798, 56], [1040, 838, 80]]], beds: [[870, 752, 170, 0.8], [1700, 780, 260, 0.9], [420, 790, 230, 1]], trees: [[500, 790, 1.3, 1], [930, 700, 0.6, 0], [1360, 690, 0.52, 1], [1900, 800, 1.3, 0], [300, 760, 1, 1]] },
  tall: { sun: { sunLow: [320, 420], sunHigh: [520, 210], moon: [520, 220] }, keep: [364, 604, 0.44], wall: [408, 622, 0.6, 760], clock: [216, 700, 0.44], hall: [572, 712, 0.44], arch: [400, 440, 268, 330], roads: [[[408, 628, 16], [410, 652, 24], [420, 700, 42], [410, 770, 72], [380, 910, 140]], [[530, 714, 32], [500, 732, 38], [450, 766, 50]], [[216, 704, 18], [270, 726, 28], [350, 764, 42]]], beds: [[286, 716, 80, 0.55], [620, 742, 120, 0.6]], trees: [[120, 750, 0.8, 1], [312, 672, 0.36, 0], [700, 752, 0.76, 0]] },
};
/** The kingdom, seen from under the workshop's own arch. */
function leave(w, h) {
  const o = LEAVE[w > h ? "wide" : "tall"], k = w > h ? 1 : 0.62, fromTop = rng(8); sky(o.sun); mountains(); hill(446, 24, 0.006, 2.1, "#6da07f", 0.36, { ink: 1.2 }); const far = hill(492, 30, 0.0042, 0.7, "#74ab5c", 0.2, { ink: 1.4 });
  for (let i = 0; i < w / 15; i++) { const x = rr(0, w); bush(x, far(x) + rr(6, 34), rr(12, 25), ["#4f7f46", "#5f8f4a", "#7a9b48", "#4a7b52"][i % 4], 0.24, 0); } greatKeep(...o.keep); for (let i = 0; i < w / 28; i++) bush((i + fromTop()) * 28, o.wall[1] - 66 * o.wall[2] + rr(-8, 14), rr(22, 36) * (k + 0.1), ["#4a7b3c", "#5f8f4a", "#7a9b48"][i % 3], 0.14, 1); farWall(...o.wall);
  const top = o.wall[1] + 4, lawn = g.createLinearGradient(0, top, 0, h); lawn.addColorStop(0, c("#8cbf5c")); lawn.addColorStop(1, c("#7fb352")); g.fillStyle = lawn; g.fillRect(0, top, w, h - top); wash(poly([[0, top], [w, top], [w, h], [0, h]]), c("#7fb352"), [0, top, w, h - top], { n: 70, k: 0.09, edge: 0, shade: 0.1 });
  Array.from({ length: Math.round(w * 0.6) }, () => [rr(0, w), rr(top + 4, h)]).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { const u = (y - top) / (h - top); tuft(x, y, rr(6, 11) * (0.7 + u * 1.3), GRASS.map(c), u > 0.3); });
  o.trees.forEach(([x, y, s, green]) => { const kind = PLACES[green ? "alder" : "blossom"], [tw, th] = kind.size; at(x - (tw / 2) * s, y - (th - 24) * s, s, () => kind.draw(tw, th)); }); o.roads.toReversed().forEach(flags); verges(o.roads); for (const [name, draw] of [["clock", clockTower], ["hall", workshopHall]]) { const [x, y, s] = o[name]; at(x, y, s, draw); } o.beds.forEach((b) => bed(...b));
  const hz = SKY[T].haze, m = g.createLinearGradient(0, 380, 0, 680); m.addColorStop(0, al(hz, 0)); m.addColorStop(0.5, al(hz, { dawn: 0.26, day: 0.06, dusk: 0.14, night: 0.12 }[T])); m.addColorStop(1, al(hz, 0)); g.fillStyle = m; g.fillRect(0, 380, w, 300); if (T !== "night") glow(...(T === "day" ? o.sun.sunHigh : o.sun.sunLow), 640, SKY[T].glow, T === "day" ? 0.14 : 0.36, "soft-light");
  // The arch: the same dressed stone as the rooms above, with its own shadow just inside.
  const [ax, ay, rx, ry] = o.arch, open = (d) => { const p = new Path2D(); p.moveTo(ax - rx - d, h + 20); p.lineTo(ax - rx - d, ay); p.ellipse(ax, ay, rx + d, ry + d, 0, Math.PI, Math.PI * 2); p.lineTo(ax + rx + d, h + 20); p.closePath(); return p; }, band = 34 * (k + 0.1);
  g.save(); g.clip(open(0)); g.strokeStyle = al("#1c1210", 0.34); g.lineWidth = 60 * k; g.filter = "blur(14px)"; g.stroke(open(0)); g.restore();
  const wall = new Path2D(); wall.rect(-10, -10, w + 20, h + 40); wall.addPath(open(0)); g.save(); g.clip(wall, "evenodd"); chamber(w, h); const deep = g.createLinearGradient(0, 0, 0, h * 0.5); deep.addColorStop(0, al("#1c1210", 0.42)); deep.addColorStop(1, al("#1c1210", 0.1)); g.fillStyle = deep; g.fillRect(0, 0, w, h); g.restore();
  const n = w > h ? 45 : 27, ring = (a, d) => [ax + Math.cos(a) * (rx + d), ay + Math.sin(a) * (ry + d)]; for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / n), b = Math.PI * (1 + (i + 1) / n), key = i === (n - 1) / 2; face([ring(a, 0), ring(a, band * (key ? 1.35 : 1)), ring(b, band * (key ? 1.35 : 1)), ring(b, 0)], ["#cfc1a6", "#c2b498", "#d8ccb4"][i % 3], { n: 3, w: 2.8 }); }
  for (const q of [-1, 1]) for (let y = ay, i = 0; y < h; y += 46 * k, i++) box(q < 0 ? ax - rx - band : ax + rx, y, band, 46 * k, ["#cfc1a6", "#c2b498", "#d8ccb4"][i % 3], { n: 3, w: 2.6 });
  // Ivy has found its way in.
  for (let i = 0; i < (w > h ? 150 : 90); i++) { const left = i % 2, a = Math.PI * (left ? 1.02 + R() * R() * 0.3 : 1.98 - R() * R() * 0.3), [x, y] = ring(a, rr(-10, 26) * k); g.fillStyle = c(["#4f7d3e", "#6a9a4a", "#3c6434"][i % 3]); g.beginPath(); g.ellipse(x, y, 9 * k, 6 * k, rr(0, 3), 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.5); g.lineWidth = 0.9; g.stroke(); }
}
const room = (seed, draw) => ({ size: [600, 520], seed, draw });
Object.assign(PLACES, {
  yard: { size: [2400, 900], seed: 51, draw: yard }, yardtall: { size: [800, 900], seed: 52, draw: yard }, drafting: { size: [380, 240], seed: 53, draw: drafting },
  chamber: { size: [920, 552], seed: 54, draw: chamber }, storey: { size: [1000, 96], seed: 55, draw: storey },
  examination: room(56, examination), chartroom: room(57, chartroom), records: room(58, records), tinkering: room(59, tinkering),
  archive: { size: [2400, 820], seed: 62, draw: archive },
  study: { size: [2400, 760], seed: 63, draw: study }, scribe: { size: [540, 300], seed: 64, draw: scribe },
  leave: { size: [2400, 900], seed: 65, draw: leave }, leavetall: { size: [800, 900], seed: 66, draw: leave },
  easel: { size: [460, 480], seed: 60, draw: easel }, shopfront: { size: [400, 440], seed: 61, draw: shopfront },
});
