/* The Signal: the Contact page. A messenger's outpost on a heather hill, with a long view. Same brushes as places.js. */
/* global PLACES, SKY, INK, c, al, rr, rng, ink, edges, wash, poly, spline, glow, mix, box, face, shade, limb, wrapped, hut, stone, bush, cl, tuft, flower, blade, post, planks, windowPane, footing, isLit, sky, mountains, hill, bricks, shingles, ivy, battlement, pennant, trail, near, lantern, scene, noticeboard, shards, fern, cloud, LEAF, FLAME, FERN, R:writable, T, g */
const HEATHER = ["#a565a8", "#8a4f98", "#c78bc0", "#74447f", "#b776a6"], MOOR = ["#7f9a4c", "#5f8240", "#98ab58", "#4f6f3a", "#b5b465"], SLATE = ["#4d5a74", "#5d6c86", "#3f4b63", "#6f7d94"], RUST = "#a6552e";

const HILL = {
  wide: { k: 1, tower: [470, 672, 1.04], hut: [664, 664, 0.62], tree: [-742, 700, 1], booth: [-476, 742, 1], board: [-300, 716, 0.84], desk: [206, 822, 0.98], crystal: [540, 768, 1], castle: [-176, 506, 1], beacons: [[-452, 506, 0.56], [120, 486, 0.42], [262, 520, 0.6]], posts: [[-34, 742, 0.8], [318, 744, 0.74]], wall: [[-660, 668], [-330, 660]], trail: [[462, 678, 9], [424, 690, 14], [338, 704, 19], [236, 722, 27], [150, 756, 40], [60, 812, 74], [-30, 930, 140]], spur: [[140, 752, 22], [20, 742, 20], [-130, 746, 22], [-290, 752, 22], [-440, 756, 18]], light: { sunLow: [1030, 446], sunHigh: [860, 150], moon: [760, 168] } },
  tall: { k: 0.58, tower: [116, 660, 0.66], hut: [188, 648, 0.34], tree: [-236, 664, 0.56], booth: [-142, 704, 0.6], board: [-52, 678, 0.46], desk: [66, 800, 0.58], crystal: [176, 740, 0.56], castle: [-60, 520, 0.6], beacons: [[-150, 520, 0.36], [30, 510, 0.3]], posts: [[-22, 742, 0.46]], wall: [[-230, 640], [-100, 636]], trail: [[112, 664, 5], [98, 676, 8], [66, 692, 12], [40, 716, 18], [20, 756, 28], [-6, 820, 50], [-30, 930, 92]], spur: [[26, 724, 12], [-30, 722, 11], [-90, 722, 10], [-132, 720, 9]], light: { sunLow: [330, 470], sunHigh: [300, 180], moon: [270, 190] } },
};

/** Something a long way off: one flat shape, with its lamps lit after dark. */
function faraway(x, y, s, d, shape, lamps) {
  const hz = SKY[T].haze, col = mix(c("#6d7391"), hz, d); g.save(); g.translate(x, y); g.scale(s, s); for (const p of shape) { g.fillStyle = col; g.fill(poly(p)); g.fillStyle = al(mix(col, SKY[T].glow, 0.5), T === "night" ? 0.16 : 0.34); const xs = p.map((v) => v[0]), a = Math.min(...xs), b = Math.max(...xs); g.save(); g.clip(poly(p)); g.fillRect(b - (b - a) * 0.34, -400, b, 460); g.restore(); g.strokeStyle = al(mix(INK[T], hz, Math.min(0.9, d + 0.1)), 0.7); g.lineWidth = 1.4; g.stroke(poly(p)); }
  if (isLit()) for (const [a, b, r] of lamps) { g.fillStyle = "#ffdf96"; g.fillRect(a - r / 2, b, r, r * 1.6); glow(a, b + r, r * 6, FLAME, 0.6); } g.restore();
}
const spire = (x, w, h, tip) => [[x - w, 6], [x - w, -h], [x - w * 1.25, -h], [x, -h - tip], [x + w * 1.25, -h], [x + w, -h], [x + w, 6]];
const farKeep = (x, y, s, d) => faraway(x, y, s, d, [spire(-96, 11, 66, 34), spire(92, 12, 58, 32), [[-110, 8], [-110, -36], [104, -36], [104, 8]], spire(-42, 14, 112, 46), spire(44, 13, 92, 42), [[-34, 8], [-34, -74], [38, -74], [38, 8]], spire(2, 17, 140, 58)], [[2, -120, 4], [-42, -92, 3], [44, -74, 3], [-14, -52, 4], [18, -52, 4], [-96, -46, 3], [92, -40, 3]]);
/** The next towers along: a signal lit on this hill is seen on that one. */
const farBeacon = (x, y, s, d) => faraway(x, y, s, d, [[[-13, 8], [-9, -84], [9, -84], [13, 8]], [[-15, -82], [-15, -92], [15, -92], [15, -82]], [[-14, -112], [0, -134], [14, -112]], [[-9, -90], [-9, -114], [-6, -114], [-6, -90]], [[6, -90], [6, -114], [9, -114], [9, -90]]], [[0, -108, 7]]);

function openAir(w, n) {
  const X = w / 2, o = { sunLow: [X + n.light.sunLow[0], n.light.sunLow[1]], sunHigh: [X + n.light.sunHigh[0], n.light.sunHigh[1]], moon: [X + n.light.moon[0], n.light.moon[1]] }; sky(o);
  for (let i = 0; i < 9 * (w > 1000 ? 1 : 0.4); i++) { const x = rr(0, w), y = rr(250, 410); g.fillStyle = al(SKY[T].cloud, rr(0.18, 0.4)); for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + rr(-120, 120), y + rr(-5, 5), rr(50, 170), rr(3, 8), 0, 0, 7); g.fill(); } }
  mountains(); return o;
}
/** Hills behind hills, each paler than the one before it. */
function country(w, X, n) {
  const mist = (y, a) => { const m = g.createLinearGradient(0, y - 50, 0, y + 46); m.addColorStop(0, al(SKY[T].haze, 0)); m.addColorStop(0.55, al(SKY[T].haze, a)); m.addColorStop(1, al(SKY[T].haze, 0)); g.fillStyle = m; g.fillRect(0, y - 50, w, 96); }, thick = { dawn: 0.62, day: 0.3, dusk: 0.4, night: 0.34 }[T];
  hill(452, 22, 0.0052, 0.6, "#7f86a8", 0.5, { ink: 1 }); mist(470, thick); hill(492, 20, 0.0044, 2.2, "#86779f", 0.34, { ink: 1.2 }); farKeep(X + n.castle[0], n.castle[1] - 26 * n.castle[2], n.castle[2], 0.42);
  const h = hill(520, 17, 0.0049, 3.6, "#7d8f66", 0.24, { ink: 1.4 }); for (let i = 0; i < w / 22; i++) { const x = rr(0, w); bush(x, h(x) + rr(2, 14), rr(5, 11), ["#4f7f46", "#5f7a4a", "#6f8b4c"][i % 3], 0.34, 0); } mist(540, thick * 0.9);
  n.beacons.forEach(([x, , s], i) => farBeacon(X + x, h(X + x) + 5, s, 0.3 - i * 0.05));
  const j = hill(562, 15, 0.0058, 5, "#6f9150", 0.1, { ink: 1.7, h: 300 }); for (let i = 0; i < w / 46; i++) { const x = rr(0, w); bush(x, j(x) + rr(4, 22), rr(10, 21), ["#4a7b3c", "#5f8a44", "#7c9448"][i % 3], 0.16, 0.6); } for (let i = 0; i < w / 3; i++) { const x = rr(0, w); g.fillStyle = al(mix(c(HEATHER[(R() * 5) | 0]), SKY[T].haze, 0.14), 0.4); g.beginPath(); g.ellipse(x, j(x) + rr(8, 60), rr(8, 26), rr(2, 5), 0, 0, 7); g.fill(); } mist(606, thick * 0.6);
}
/** The hill you are standing on, highest under the tower. */
function moorland(w, h, X, [tx, , s], top = 634) {
  const crest = (x) => top - 30 * Math.exp(-(((x - X - tx) / (330 * s)) ** 2)) - Math.sin((x - X) * 0.008) * 7, e = []; for (let x = -30; x <= w + 30; x += 30) e.push([x, crest(x) + rr(-2, 2)]);
  const q = g.createLinearGradient(0, top - 30, 0, h); q.addColorStop(0, c("#93a856")); q.addColorStop(0.4, c("#65853f")); q.addColorStop(1, c("#34532f")); g.fillStyle = q; g.fill(poly([[-40, h + 40], ...e, [w + 40, h + 40]])); ink(e, 2.4, INK[T], 0.7, false);
  for (let i = 0; i < w / 3; i++) { const x = rr(0, w), y = crest(x) + 8 + R() * (h - crest(x)), k = (y - top + 40) / 300; g.fillStyle = al(c(R() < 0.42 ? HEATHER[(R() * 5) | 0] : MOOR[(R() * 5) | 0]), rr(0.12, 0.34)); g.beginPath(); g.ellipse(x, y, rr(24, 110) * (0.35 + k), rr(4, 14) * (0.4 + k), 0, 0, 7); g.fill(); }
  return crest;
}
function sprigs(x, y, s) { for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * s * 1.1 + rr(-2, 2), hh = s * rr(0.7, 1.2); blade(x + a * 0.5, y, hh, a * 0.6, s * 0.09, c("#5a6b3a")); for (let j = 0; j < 5; j++) { const u = 0.4 + j * 0.14; g.fillStyle = c(HEATHER[(R() * 5) | 0]); g.beginPath(); g.ellipse(x + a * 0.5 + a * 0.6 * u * u + rr(-1, 1), y - hh * u, s * 0.085, s * 0.065, 0, 0, 7); g.fill(); } } }
function growth(w, X, n, crest, keep) {
  const spots = []; for (let i = 0; i < w * 0.7; i++) { const x = rr(-10, w + 10); spots.push([x, crest(x) + 6 + R() ** 0.8 * (906 - crest(x))]); }
  spots.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { if (!keep(x - X, y)) return; const k = (y - 590) / 300; if (R() < 0.36) sprigs(x, y, rr(12, 26) * (0.4 + k)); else tuft(x, y, rr(8, 25) * (0.4 + k), MOOR.map(c), y > 700); });
  for (let i = 0; i < w / 15; i++) { const x = rr(0, w), y = rr(650, 890), k = (y - 560) / 330; if (!keep(x - X, y)) continue; const col = ["#fff4ec", "#ffd76e", "#ffffff", "#ffc6d2"][(R() * 4) | 0]; blade(x, y, 15 * k, rr(-3, 3), 1.8, c("#4c7a36")); flower(x, y - 15 * k, rr(3, 5.8) * k, c(col), { squash: 0.82 }); }
  for (let i = 0; i < w / 90; i++) { const x = rr(0, w), y = rr(650, 890); if (keep(x - X, y)) stone(x, y, rr(7, 18) * (0.4 + (y - 600) / 320)); }
}
/** The shadow something tall throws towards you, away from the sun. */
function cast(X, [x, y, s], half, tall) { if (T === "night") return; const long = { dawn: 1.25, day: 0.62, dusk: 1.35 }[T] * tall * 0.42 * s, a = X + x, r = half * s; g.save(); g.filter = "blur(6px)"; const q = g.createLinearGradient(a, y, a - long, y + long * 0.34); q.addColorStop(0, al(INK[T], 0.42)); q.addColorStop(1, al(INK[T], 0.04)); g.fillStyle = q; g.fill(poly([[a - r, y - 3], [a + r, y + 5], [a + r * 0.7 - long, y + long * 0.34 + 7], [a - r * 0.9 - long, y + long * 0.34 - 5]])); g.restore(); }
/** A dry-stone wall, following the ground. */
function drystone(X, [[x0, y0], [x1, y1]], s) { const n = Math.round(Math.abs(x1 - x0) / (13 * s)); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const u = (i + (r % 2) * 0.5) / n; stone(X + x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - r * 9.5 * s + Math.sin(u * 9) * 2, (9.6 - r * 0.8) * s); } }

/** The signal tower. The lamp itself is alive, and drawn on the page: its middle is at 0, -372. */
function signalTower() {
  shade(0, 4, 112, 15, 0.36); const lit = T === "night" || T === "dusk";
  bricks([[-66, 6], [-60, -70], [-50, -190], [-46, -304], [46, -304], [50, -190], [60, -70], [66, 6]], "#c3b6a0", 210);
  g.save(); g.clip(poly([[-66, 6], [-60, -70], [-50, -190], [-46, -304], [46, -304], [50, -190], [60, -70], [66, 6]])); const q = g.createLinearGradient(-66, 0, 66, 0); q.addColorStop(0, al(INK[T], 0.46)); q.addColorStop(0.42, al(INK[T], 0.1)); q.addColorStop(0.72, al(SKY[T].glow, 0.18)); q.addColorStop(1, al(INK[T], 0.16)); g.fillStyle = q; g.fillRect(-80, -320, 160, 340); g.restore();
  for (const [x, y] of [[4, -112], [-14, -186], [10, -254]]) windowPane(x - 9, y - 26, 18, 32, true);
  box(-58, -312, 116, 12, "#a89c8a", { n: 5, w: 2.8 }); for (let i = 0; i < 7; i++) { const x = -52 + i * 17.3; face([[x - 5, -300], [x + 5, -300], [x + 2, -286], [x - 2, -286]], "#8f8370", { n: 2, w: 2 }); }
  // The gallery, and behind its rail an open lamp room.
  g.fillStyle = al(mix(c("#3c4a5c"), lit ? "#ffcf7a" : "#dbe7ea", lit ? 0.5 : 0.32), 0.82); g.fill(poly([[-34, -314], [-34, -408], [34, -408], [34, -314]])); for (const x of [-37, -14, 14, 37]) post(x, -412, -312, x > -20 && x < 20 ? 4 : 8, "#5b4031");
  ink([[-64, -338], [64, -338]], 4.6, INK[T], 1, false); ink([[-64, -338], [64, -338]], 2.2, c("#8c5c39"), 1, false); for (let i = 0; i < 9; i++) ink([[-60 + i * 15, -338], [-60 + i * 15, -313]], 2.6, INK[T], 0.95, false);
  box(-48, -420, 96, 11, "#8c5c39", { n: 4, w: 2.8 }); shingles([[-62, -416], [0, -486], [62, -416]], 6, 13, SLATE); ink([[0, -484], [0, -520]], 3.4, INK[T], 1, false); g.fillStyle = c("#e8b850"); g.beginPath(); g.arc(0, -500, 5, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke();
  face([[-20, 6], [-20, -42], [-10, -58], [10, -58], [20, -42], [20, 6]], "#6b3f28", { n: 6, w: 3 }); planks(-19, -44, 38, 48, 4, "v"); ink([[-25, 4], [-25, -44], [-12, -64], [12, -64], [25, -44], [25, 4]], 5, c("#e0d4bc"), 1, false); g.fillStyle = "#e8b850"; g.beginPath(); g.arc(12, -22, 2.8, 0, 7); g.fill(); face([[-32, 10], [-28, 2], [28, 2], [32, 10]], "#9b938a", { n: 3, w: 2.4 });
  // A mast of signal flags down one side.
  ink([[50, -300], [118, 0]], 1.8, INK[T], 0.9, false); [["#c8372f", 0.14], ["#e8b850", 0.3], ["#2f7370", 0.46], ["#f3ead6", 0.62]].forEach(([col, u]) => { const x = 50 + 68 * u, y = -300 + 300 * u; face([[x, y], [x + 25, y + 5], [x + 21, y + 14], [x + 28, y + 25], [x + 4, y + 21]], col, { n: 3, w: 2 }); });
  ivy(-52, 4, 176, 1); bush(-84, 10, 24, "#5f7a40", 0); bush(88, 10, 20, "#6f8b4c", 0); footing(-74, 80, 8, 1); if (lit) glow(0, -370, 150, FLAME, 0.5); if (T === "dawn") glow(0, -370, 70, FLAME, 0.3);
}
/** The telephone booth: old timber, small panes, and a lamp somebody always leaves on. */
function phoneBooth() {
  const lit = isLit(), dark = c("#33251f"); shade(0, 4, 74, 12, 0.36); box(-56, -10, 112, 16, "#8a8178", { n: 5, w: 3 }); box(-48, -194, 96, 184, RUST, { n: 14, w: 3.4, shade: 0.26 });
  // Inside: a warm back wall, a shelf, the telephone and its cord.
  g.fillStyle = mix(c("#a8713c"), "#ffc668", lit ? 0.72 : 0.4); g.fillRect(-34, -172, 68, 156); const q = g.createRadialGradient(0, -158, 4, 0, -130, 120); q.addColorStop(0, al("#fff3c4", lit ? 0.95 : 0.7)); q.addColorStop(1, al("#fff3c4", 0)); g.fillStyle = q; g.fillRect(-34, -172, 68, 156); planks(-34, -172, 68, 156, 5, "v");
  box(-15, -128, 30, 42, "#3b2a24", { n: 3, w: 2.4 }); g.fillStyle = c("#e8d3a2"); g.beginPath(); g.arc(0, -106, 9, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 8; i++) { g.fillStyle = dark; g.beginPath(); g.arc(Math.cos(i * 0.785) * 5.6, -106 + Math.sin(i * 0.785) * 5.6, 1.3, 0, 7); g.fill(); } ink([[-17, -132], [-10, -138], [10, -138], [17, -132]], 8, dark, 1, false); ink([[-14, -134], [14, -134]], 2, c("#8a6a58"), 0.8, false); ink([[-12, -88], [-22, -66], [-8, -56], [-18, -44]], 2.2, dark, 1, false); box(-32, -62, 64, 7, "#8c5c39", { n: 2, w: 2.2 }); face([[8, -62], [12, -72], [28, -70], [26, -62]], "#f7e7c4", { n: 2, w: 1.8 });
  // Glazing bars, and one pane cracked.
  for (const x of [-36, -12, 12, 36]) { ink([[x, -174], [x, -16]], 6, INK[T], 1, false); ink([[x, -174], [x, -16]], 3.2, c("#b96a3c"), 1, false); } for (const y of [-174, -134, -94, -54, -16]) { ink([[-37, y], [37, y]], 6, INK[T], 1, false); ink([[-37, y], [37, y]], 3.2, c("#b96a3c"), 1, false); } ink([[18, -90], [24, -78], [21, -70], [30, -60]], 1.2, "#fff8e8", 0.8, false); g.fillStyle = al("#ffffff", 0.18); for (const x of [-33, -9, 15]) g.fill(poly([[x, -170], [x + 9, -170], [x + 2, -138], [x, -138]]));
  box(-56, -208, 112, 18, "#8d4526", { n: 6, w: 3 }); box(-38, -205, 76, 12, "#f3e2b8", { n: 2, w: 2 }); for (let i = 0; i < 9; i++) ink([[-31 + i * 7.6, -202], [-31 + i * 7.6 + rr(-1, 2), -196]], 2.2, c("#5a2c1c"), 0.9, false); face([[-60, -206], [-44, -232], [44, -232], [60, -206]], "#743a22", { n: 9, w: 3.2 }); face([[-20, -230], [-12, -246], [12, -246], [20, -230]], "#8d4526", { n: 3, w: 2.8 }); ink([[0, -246], [0, -262]], 3, INK[T], 1, false);
  g.fillStyle = "#e8b850"; g.beginPath(); g.arc(30, -96, 3, 0, 7); g.fill(); for (let i = 0; i < 26; i++) { g.fillStyle = al(c(FERN[i % 5]), 0.85); g.beginPath(); g.ellipse(-46 + rr(-7, 9), -rr(0, 124), 6, 4, rr(0, 3), 0, 7); g.fill(); } footing(-58, 62, 8, 1); glow(0, -110, lit ? 190 : 110, FLAME, { dawn: 0.32, day: 0.16, dusk: 0.5, night: 0.62 }[T]);
}
/** The writing desk, out in the weather because the view is better. The quill and the lamp are on the page. */
function writingDesk() {
  shade(0, 4, 108, 13, 0.38); for (const [a, b] of [[-82, -74], [82, 74]]) { limb([[a, 6], [b, -66]], 13, 11); limb([[a * 0.74, -4], [b * 0.78, -66]], 9, 8); } box(-84, -78, 168, 24, "#8a5d3c", { n: 10, w: 3.2 }); for (const x of [-52, 0, 52]) { box(x - 23, -75, 46, 17, "#a87449", { n: 3, w: 2 }); g.fillStyle = c("#e8b850"); g.beginPath(); g.arc(x, -66, 2.6, 0, 7); g.fill(); } face([[-98, -76], [-86, -92], [86, -92], [98, -76]], "#c08a58", { n: 10, w: 3.2 }); ink([[-70, -84], [40, -85]], 1.4, INK[T], 0.35);
  box(-90, -128, 60, 37, "#7a4f33", { n: 5, w: 2.8 }); for (const [x, col] of [[-86, "#fbf1da"], [-76, "#f3dfb4"], [-64, "#fff8e8"], [-52, "#f7e7c4"], [-42, "#fbf1da"]]) { face([[x, -96], [x, -136 - (x % 3) * 2], [x + 9, -138], [x + 9, -96]], col, { n: 1, w: 1.8 }); } box(-90, -110, 60, 19, "#8c5c39", { n: 3, w: 2.4 });
  face([[-20, -80], [-10, -91], [34, -91], [30, -80]], "#fbf1da", { n: 3, w: 2 }); for (let i = 0; i < 3; i++) ink([[-8 + i, -88 + i * 3], [24 - i * 4, -88 + i * 3]], 1.1, INK[T], 0.5, false); for (const [x, y, a, col] of [[52, -92, -0.08, "#f3dfb4"], [56, -98, 0.05, "#fbf1da"], [50, -104, -0.03, "#f7e7c4"]]) { g.save(); g.translate(x, y); g.rotate(a); box(-17, -5, 36, 7, col, { n: 1, w: 1.8 }); g.restore(); } g.fillStyle = c("#a4262c"); g.beginPath(); g.arc(52, -109, 4.4, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 1.6; g.stroke();
  // A stool, and letters that missed the basket.
  box(-28, -40, 56, 9, "#a87449", { n: 4, w: 2.6 }); for (const x of [-20, 20]) limb([[x, -32], [x * 1.25, 12]], 7, 6); for (const [x, y, a] of [[-116, 6, 0.2], [112, 10, -0.3]]) { g.save(); g.translate(x, y); g.rotate(a); box(-13, -8, 26, 16, "#fbf1da", { n: 2, w: 2 }); ink([[-13, -8], [0, 2], [13, -8]], 1.6, INK[T], 0.8, false); g.restore(); } footing(-94, 98, 10, 0.8);
}
/** The apple tree at the end of the wall. */
function appleTree(k) {
  shade(0, 6, 170, 20, 0.36); const wide = k === 1, leaf = { mass: LEAF.mass, lit: ["#d3dc74", "#a9c455", "#8bb04a", "#6b9441", "#4d7a38"] };
  for (const [x, y, r] of [[-120, -300, 100], [60, -330, 110], [170, -270, 90], [-10, -400, 100]]) cl(x, y, r, r, leaf); limb([[0, 10], [-10, -90], [8, -180], [0, -270]], 88, 52); limb([[4, -170], [70, -236], [160, -262]], 40, 12); limb([[-4, -190], [-70, -256], [-140, -284]], 40, 12); limb([[2, -240], [20, -320], [10, -390]], 38, 12); for (const p of [[[-24, -30], [-60, 4], [-110, 14]], [[24, -30], [66, 6], [120, 14]]]) limb(p, 34, 6);
  for (const [x, y, r] of [[-190, -270, 70], [-110, -330, 84], [-20, -360, 90], [80, -350, 88], [170, -300, 78], [226, -246, 54], [-60, -440, 76], [50, -450, 80], [130, -410, 66], ...(wide ? [[-240, -340, 80]] : [])]) cl(x, y, r, r * 1.4, leaf);
  for (const [x, y] of [[-170, -236], [-96, -262], [-30, -300], [44, -286], [120, -262], [196, -222], [-130, -350], [10, -392], [96, -366], [160, -330], [-60, -416]]) { g.fillStyle = c("#c8372f"); g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 2; g.stroke(); g.fillStyle = al("#ffffff", 0.5); g.beginPath(); g.ellipse(x - 3, y - 3.5, 2.6, 1.8, -0.5, 0, 7); g.fill(); ink([[x, y - 9], [x + 2, y - 15]], 2, INK[T], 1, false); } footing(-90, 96, 12, 1);
}
function evening(w, h, X, n, spots) {
  const hz = SKY[T].haze, m = g.createLinearGradient(0, 470, 0, 690); m.addColorStop(0, al(hz, 0)); m.addColorStop(0.5, al(hz, { dawn: 0.3, day: 0.06, dusk: 0.16, night: 0.12 }[T])); m.addColorStop(1, al(hz, 0)); g.fillStyle = m; g.fillRect(0, 470, w, 220);
  const s = T === "day" ? n.light.sunHigh : n.light.sunLow; if (T !== "night") glow(X + s[0], s[1], 900 * (n.k + 0.1), SKY[T].glow, T === "day" ? 0.2 : 0.42, "soft-light"); if (isLit()) for (const [x, y, r] of spots) { glow(X + x, y, r, FLAME, T === "night" ? 0.36 : 0.22); glow(X + x, y, r * 1.5, "#ffcf7a", T === "night" ? 0.5 : 0.3, "soft-light"); }
  const v = g.createLinearGradient(0, h - 170, 0, h); v.addColorStop(0, al(INK[T], 0)); v.addColorStop(1, al(INK[T], 0.46)); g.fillStyle = v; g.fillRect(0, h - 170, w, 170);
}
function lampposts(X, list) { for (const [x, y, s] of list) { shade(X + x, y + 4, 20 * s, 4 * s); post(X + x, y - 132 * s, y + 4, 8 * s); ink([[X + x, y - 130 * s], [X + x + 30 * s, y - 132 * s]], 6 * s, INK[T], 1, false); lantern(X + x + 28 * s, y - 132 * s, 12 * s, 0.9 * s, x); footing(X + x - 16 * s, X + x + 18 * s, y + 6, 0.8 * s); } }

function outpost(w, h) {
  const n = w > h ? HILL.wide : HILL.tall, X = w / 2, k = n.k; openAir(w, n); country(w, X, n); const crest = moorland(w, h, X, n.tower), beside = ([a, b, s], half, tall, x, y) => Math.abs(x - a) < half * s && y < b + 5 * s && y > b - tall * s;
  drystone(X, n.wall, k === 1 ? 1 : 0.62); hut(X + n.hut[0], n.hut[1], n.hut[2]); trail(X, n.trail); trail(X, n.spur, true); cast(X, n.tower, 60, 400); cast(X, n.booth, 46, 220); cast(X, n.board, 70, 170); cast(X, n.desk, 80, 90); cast(X, n.tree, 60, 330); cast(X, n.hut, 80, 140); scene(X, n.tree, () => appleTree(k)); scene(X, n.tower, signalTower); scene(X, n.board, noticeboard); scene(X, n.booth, phoneBooth);
  growth(w, X, n, crest, (x, y) => !near(n.trail, x, y, 8) && !near(n.spur, x, y, 5, true) && !beside(n.tower, 74, 80, x, y) && !beside(n.booth, 58, 90, x, y) && !beside(n.board, 92, 80, x, y) && !beside(n.hut, 110, 60, x, y) && !beside(n.desk, 112, 100, x, y) && !beside(n.tree, 60, 90, x, y));
  lampposts(X, n.posts); scene(X, n.crystal, () => { for (const [x, y, r] of [[-44, 4, 13], [40, 6, 15], [-18, 12, 11], [18, 12, 12]]) stone(x, y, r); shards(0, 0, 1.25, "#7fe3e0"); for (const [x, y, r] of [[-30, 14, 10], [2, 18, 12], [32, 15, 9]]) stone(x, y, r); }); scene(X, n.desk, writingDesk);
  if (k === 1) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = X + s * rr(760, 1190); (i % 3 ? sprigs : (a, b, q) => fern(a, b, q * 1.3, -s))(x, rr(880, 908), rr(58, 100)); } else for (let i = 0; i < 9; i++) sprigs(X + (i % 2 ? 1 : -1) * rr(120, 290), rr(886, 908), rr(34, 54));
  evening(w, h, X, n, [[n.booth[0], n.booth[1] - 100 * n.booth[2], 250 * k], [n.tower[0], n.tower[1] - 372 * n.tower[2], 420 * k], [n.hut[0], n.hut[1] - 30, 130 * k]]);
}

const HOMEWARD = {
  wide: { k: 1, tower: [-506, 634, 0.5], hut: [-360, 640, 0.6], castle: [430, 506, 0.9], beacons: [[90, 486, 0.46], [690, 500, 0.6]], posts: [[-196, 728, 0.8], [180, 768, 0.96], [600, 812, 1.12]], wall: [[-300, 652], [140, 664]], trail: [[-498, 640, 8], [-400, 660, 13], [-240, 704, 23], [30, 752, 37], [380, 796, 54], [800, 850, 82], [1240, 920, 120]], light: { sunLow: [250, 462], sunHigh: [420, 150], moon: [330, 170] } },
  tall: { k: 0.58, tower: [-124, 634, 0.34], hut: [-52, 642, 0.36], castle: [96, 516, 0.5], beacons: [[10, 500, 0.3]], posts: [[-34, 696, 0.48], [84, 752, 0.62]], wall: [[-20, 640], [180, 644]], trail: [[-120, 640, 4], [-78, 664, 8], [-6, 704, 14], [58, 756, 22], [148, 812, 34], [300, 900, 56]], light: { sunLow: [70, 470], sunHigh: [120, 180], moon: [110, 190] } },
};
/** Until our paths cross again: the tower small on its hill behind you, still lit, and the road home. */
function homeward(w, h) {
  const n = w > h ? HOMEWARD.wide : HOMEWARD.tall, X = w / 2; openAir(w, n); country(w, X, n); const crest = moorland(w, h, X, n.tower, 648); drystone(X, n.wall, n.k === 1 ? 0.8 : 0.5); cast(X, n.tower, 60, 400); cast(X, n.hut, 80, 140); hut(X + n.hut[0], n.hut[1], n.hut[2]); scene(X, n.tower, signalTower); trail(X, n.trail, true);
  growth(w, X, n, crest, (x, y) => !near(n.trail, x, y, 8, true) && !(y < n.tower[1] + 8 && x < n.hut[0] + 90 * n.hut[2] && x > n.tower[0] - 60 * n.k)); lampposts(X, n.posts); for (let i = 0; i < (n.k === 1 ? 14 : 6); i++) sprigs(X + (i % 2 ? 1 : -1) * rr(n.k === 1 ? 420 : 100, n.k === 1 ? 1180 : 290), rr(886, 908), rr(54, 96) * (n.k + 0.05));
  evening(w, h, X, n, [[n.tower[0], n.tower[1] - 372 * n.tower[2], 360 * n.k], [n.hut[0], n.hut[1] - 30, 150 * n.k]]);
}
/** Heather underfoot, below everything further down the page. Repeats both ways, and stays quiet behind words. */
function moor(w, h) {
  const pick = rng(83), many = (count, seed, reach, draw) => { for (let i = 0; i < count; i++) wrapped(seed + i, pick() * w, pick() * h, reach, w, h, draw); }; g.fillStyle = c("#3b3a4c"); g.fillRect(0, 0, w, h);
  many(120, 0, 210, (x, y) => { g.fillStyle = al(c(["#4b3f5e", "#2f3a3e", "#554668", "#3d4a40"][(R() * 4) | 0]), rr(0.12, 0.28)); g.beginPath(); g.ellipse(x, y, rr(60, 200), rr(24, 80), rr(-0.4, 0.4), 0, 7); g.fill(); });
  many(210, 500, 34, (x, y) => { const s = rr(12, 24); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * s; blade(x + a * 0.4, y, s * rr(0.7, 1.1), a * 0.6, 1.8, al(c("#6b7450"), 0.5)); for (let j = 0; j < 4; j++) { const u = 0.45 + j * 0.16; g.fillStyle = al(c(HEATHER[(R() * 5) | 0]), 0.34); g.beginPath(); g.ellipse(x + a * 0.4 + a * 0.6 * u * u, y - s * u, 2.1, 1.6, 0, 0, 7); g.fill(); } } }); many(16, 2000, 22, (x, y) => stone(x, y, rr(5, 11), 0));
}
/** The top of a dry-stone wall, with heather growing over it: the edge between two parts of the hill. Repeats sideways. */
function coping(w, h) {
  const pick = rng(89); for (let i = 0; i < 24; i++) { const x0 = pick() * w; wrapped(i, x0, 0, 70, w, 0, (x) => sprigs(x, h - 58 + rr(-4, 8), rr(40, 72))); }
  g.fillStyle = c("#2b2836"); g.fillRect(0, h - 58, w, 60); for (let r = 0; r < 3; r++) { const n = [22, 26, 30][r]; for (let i = 0; i < n; i++) wrapped(100 + r * 50 + i, ((i + (r % 2) * 0.5) / n) * w, 0, 40, w, 0, (x) => stone(x, h - 14 - (2 - r) * -0 - r * 21, (w / n) * 0.56)); }
  for (let i = 0; i < 30; i++) { const x0 = pick() * w; wrapped(500 + i, x0, 0, 30, w, 0, (x) => { g.fillStyle = al(c(FERN[(R() * 5) | 0]), 0.7); g.beginPath(); g.ellipse(x, h - 62 + rr(-4, 6), rr(8, 22), rr(3, 6), 0, 0, 7); g.fill(); }); } g.fillStyle = c("#3b3a4c"); g.fillRect(0, h - 4, w, 5);
}
Object.assign(PLACES, { outpost: { size: [2400, 900], seed: 111, draw: outpost }, outposttall: { size: [800, 900], seed: 112, draw: outpost }, homeward: { size: [2400, 900], seed: 113, draw: homeward }, homewardtall: { size: [800, 900], seed: 114, draw: homeward }, moor: { size: [900, 900], seed: 115, draw: moor }, coping: { size: [1200, 170], seed: 116, draw: coping } });
