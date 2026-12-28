/* The Ancient Library: the Research page. One great nave in perspective, and the patterns behind the halls below it. Same brushes as places.js. */
/* global PLACES, c, al, rr, rng, ink, edges, wash, poly, glow, mix, bounds, face, box, blob, shade, limb, disc, at, archway, wrapped, globe, rolled, bricks, voussoirs, lancet, ladder, isLit, INK, R:writable, T, g */
const LIMESTONE = ["#cfc9b4", "#bdb8a5", "#ddd7c3"], WALNUT = ["#5d3d2c", "#6d4a35", "#432a20"], GILT = "#dcae4c", VAULT = "#24525f";
const SPINES = ["#7b2a38", "#24605f", "#c89a43", "#2f4a78", "#5b3a5e", "#4f6b45", "#8c5a3a", "#a9b7ac", "#e0d2ad", "#3b4a55"];
/** What stands behind the glass at each hour, from the top of the window to the sill. */
const GLASS = { dawn: ["#d6e2e0", "#fbe9c9", "#ffd2a0"], day: ["#d3ebee", "#eef5e6", "#fbf3d8"], dusk: ["#2f2a63", "#6b3f78", "#c06a68"], night: ["#0b1638", "#16295a", "#274a76"] };

/**
 * The nave. `s` is how large things look at a depth: `far` at the end wall, 1 where a visitor stands.
 * A point is x to the side, y above the eye (the floor is `eye` below it).
 */
const NAVE = {
  wide: { cx: 1200, horizon: 560, far: 0.26, near: 1.16, half: 1290, eye: 300, tall: 1500, rise: 580, gallery: 190, bridge: 0.31, bays: 6, window: { r: 288, top: 34, sill: 478 }, stair: [62, 124], rose: [812, 1], extras: "wide" },
  tall: { cx: 400, horizon: 596, far: 0.26, near: 2, half: 712, eye: 160, tall: 1880, rise: 420, gallery: 240, bridge: 0.3, bays: 5, window: { r: 164, top: 40, sill: 512 }, stair: [34, 78], rose: [768, 0.56], extras: "tall" },
};
const haze = () => ({ dawn: "#e8c8a4", day: "#cfd8cc", dusk: "#6a4d72", night: "#1c3150" }[T]);

function vault(n, P, w) {
  g.fillStyle = c(mix(VAULT, "#101a24", 0.25)); g.fillRect(0, 0, w, n.horizon);
  const rib = (s, d = 0) => { const p = new Path2D(), [x, y] = P(n.half - d, n.tall, s); p.ellipse(n.cx, y, x - n.cx, n.rise * s - d * s, 0, Math.PI, Math.PI * 2); return p; };
  for (let i = 0; i < 130; i++) { const x = n.cx + rr(-560, 560), y = rr(0, 190), r = rr(0.8, 2.2); g.fillStyle = al(c("#f0cf78"), rr(0.4, 0.95)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i <= n.bays; i++) { const s = 1 / (1 / n.near + ((1 / n.far - 1 / n.near) * i) / n.bays); for (const [wd, col] of [[46 * s + 5, INK[T]], [46 * s, mix(c(LIMESTONE[1]), haze(), 0.12)], [12 * s, c(LIMESTONE[2])]]) { g.strokeStyle = col; g.lineWidth = wd; g.stroke(rib(s, 20)); } }
}

/** One long wall of books, seen along its length. `k` is the side it stands on. */
function stacks(n, P, k) {
  const zNear = 1 / n.near, zFar = 1 / n.far, span = zFar - zNear, far = (z) => ((z - zNear) / span) ** 1.4;
  const spot = (z, y, out = 0) => P(k * (n.half - out), y, 1 / z), quad = (z0, z1, y0, y1, out = 0, out1 = out) => [spot(z0, y0, out), spot(z1, y0, out1), spot(z1, y1, out1), spot(z0, y1, out)];
  const paint = (p, col, z, line = 1.4) => { g.fillStyle = mix(c(col), haze(), far(z) * 0.34); g.fill(poly(p)); if (line) { g.strokeStyle = al(INK[T], 0.8); g.lineWidth = line; g.stroke(poly(p)); } };
  paint(quad(zNear, zFar, -n.eye, n.tall), WALNUT[2], zNear, 0);
  const bay = span / n.bays, stone = 0.13 * bay;
  const shelves = (from, to, rows) => {
    const step = (to - from) / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = from + r * step + step * 0.09, dark = Math.max(0, (y0 - n.gallery) / n.tall) * 0.5;
      for (let i = 0; i < n.bays; i++) {
        const a = zNear + i * bay + stone, b = zNear + (i + 1) * bay - 0.004;
        for (let z = a; z < b; ) {
          const t = rr(0.008, 0.017) * (0.72 + z * 0.3), col = SPINES[(R() * SPINES.length) | 0], roll = R();
          if (roll < 0.05) { z += t * 2.4; continue; }
          const high = step * rr(0.6, 0.86), p = quad(z, Math.min(b, z + t), y0, y0 + high); paint(p, mix(col, "#0d1418", dark), z, 0.35 + 1 / z);
          if (1 / z > 0.42 && roll > 0.3) for (const q of [0.22, 0.76]) { const [u, v] = [spot(z, y0 + high * q), spot(Math.min(b, z + t), y0 + high * q)]; g.strokeStyle = al(c("#efd38a"), 0.8); g.lineWidth = 1.7 / z; g.beginPath(); g.moveTo(...u); g.lineTo(...v); g.stroke(); }
          z += t;
        }
        // The board under them, with a lit edge.
        paint(quad(a, b, y0 - step * 0.09, y0), WALNUT[1], (a + b) / 2, 1.1); const e = [spot(a, y0), spot(b, y0)]; g.strokeStyle = al(c("#c08f5c"), 0.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...e[0]); g.lineTo(...e[1]); g.stroke();
      }
    }
  };
  shelves(n.gallery + 30, n.tall, n.extras === "wide" ? 10 : 13); shelves(-n.eye, n.gallery - 20, n.extras === "wide" ? 5 : 4);
  // Stone piers between the bays, with a lit face towards the nave.
  for (let i = n.bays; i >= 0; i--) {
    const z = zNear + i * bay, z1 = z + stone; paint(quad(z, z1, -n.eye, n.tall, 34), LIMESTONE[1], z, 2.4); paint([spot(z, -n.eye, 34), spot(z, -n.eye, -10), spot(z, n.tall, -10), spot(z, n.tall, 34)], LIMESTONE[2], z, 2.4);
    for (const y of [-n.eye, n.gallery - 60, n.gallery + 90]) paint([spot(z, y, 50), spot(z, y, -10), spot(z, y + 26, -10), spot(z, y + 26, 50)], LIMESTONE[0], z, 2);
    const top = n.gallery + 440, low = n.gallery + 175, cloth = i % 2 ? "#7b2a38" : "#24605f"; paint([spot(z, top, 40), spot(z, top, -4), spot(z, low, -4), spot(z, low - 40, 18), spot(z, low, 40)], cloth, z, 2); paint([spot(z, top, 44), spot(z, top, -8), spot(z, top - 16, -8), spot(z, top - 16, 44)], GILT, z, 1.6);
    const [mx, my] = spot(z, n.gallery + 320, 18), q = 11 / z; g.strokeStyle = c(GILT); g.lineWidth = 2 / z + 0.5; g.beginPath(); g.arc(mx, my, q, 0, 7); g.moveTo(mx - q, my); g.lineTo(mx + q, my); g.moveTo(mx, my - q * 1.7); g.lineTo(mx, my + q * 1.7); g.stroke();
  }
  // The gallery that runs the length of it.
  const walk = 74; paint([spot(zNear, n.gallery, 0), spot(zFar, n.gallery, 0), spot(zFar, n.gallery, walk), spot(zNear, n.gallery, walk)], WALNUT[1], zNear, 2); paint(quad(zNear, zFar, n.gallery - 30, n.gallery, walk), "#8a5f40", zNear, 2.6);
  for (let z = zNear; z < zFar; z += 0.028 * (0.6 + z * 0.35)) { const [x, y] = spot(z, n.gallery, walk), [, y1] = spot(z, n.gallery + 78, walk); g.strokeStyle = INK[T]; g.lineWidth = 7.4 / z; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y1); g.stroke(); g.strokeStyle = mix(c("#b98a4a"), haze(), far(z) * 0.3); g.lineWidth = 4 / z; g.stroke(); }
  paint(quad(zNear, zFar, n.gallery + 72, n.gallery + 88, walk), "#a9764a", zNear, 2.4);
  const veil = g.createLinearGradient(0, 0, 0, n.horizon); veil.addColorStop(0, al("#0d1520", T === "day" ? 0.36 : 0.46)); veil.addColorStop(1, al("#0d1520", 0)); g.fillStyle = veil; g.fill(poly(quad(zNear, zFar, -n.eye, n.tall)));
}

/** Marble squares, and the great compass let into the middle of them. */
function marble(n, P, w, h) {
  const top = P(0, -n.eye, n.far)[1]; g.fillStyle = c("#8b9a94"); g.fillRect(0, top, w, h - top); const cols = 14, cell = (n.half * 2) / cols, depth = 0.115; let j = 0;
  for (let z = 1 / n.far; z > 1 / (n.near * 1.5); z -= depth * (0.55 + z * 0.35), j++) {
    const z1 = Math.max(0.3, z - depth * (0.55 + z * 0.35)); for (let i = 0; i < cols; i++) { const x = -n.half + i * cell, p = [P(x, -n.eye, 1 / z), P(x + cell, -n.eye, 1 / z), P(x + cell, -n.eye, 1 / z1), P(x, -n.eye, 1 / z1)], pale = (i + j) % 2; if (p[2][0] < -80 || p[3][0] > w + 80) continue;
      const col = mix(c(mix(pale ? "#d3cbb2" : "#4f7d79", R() < 0.5 ? "#ffffff" : "#24302f", rr(0, 0.1))), haze(), 0.1); wash(poly(p), col, bounds(p), { n: 4, k: 0.08, edge: 0.12 }); g.strokeStyle = al(INK[T], 0.5); g.lineWidth = 0.7 + 1 / z1; g.stroke(poly(p)); if (R() < 0.4) { const [a, b] = [p[0], p[2]]; ink([[a[0] + (b[0] - a[0]) * 0.2, a[1] + 2], [(a[0] + b[0]) / 2 + rr(-8, 8), (a[1] + b[1]) / 2], [a[0] + (b[0] - a[0]) * 0.7, b[1] - 2]], 1, c(pale ? "#9fa99c" : "#7fa8a2"), 0.5); } }
  }
  const [y, s] = n.rose, ring = (r, wd, col) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.ellipse(n.cx, y, r * s, r * s * 0.2, 0, 0, 7); g.stroke(); };
  g.fillStyle = al(c("#1d4550"), 0.95); g.beginPath(); g.ellipse(n.cx, y, 300 * s, 60 * s, 0, 0, 7); g.fill(); ring(300, 7 * s, INK[T]); ring(298, 3.6 * s, c(GILT)); ring(252, 2 * s, c(GILT)); ring(168, 2.6 * s, c(GILT));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, long = i % 4 === 0 ? 246 : i % 2 ? 120 : 180, side = 0.12, q = (r, b) => [n.cx + Math.cos(b) * r * s, y + Math.sin(b) * r * s * 0.2]; for (const k of [-1, 1]) { g.fillStyle = c(k > 0 ? "#f0dcae" : GILT); g.fill(poly([[n.cx, y], q(60, a + side * k * 2.4), q(long, a)])); } }
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, x = n.cx + Math.cos(a) * 276 * s, v = y + Math.sin(a) * 55 * s; ink([[x - 5 * s, v + 3 * s], [x, v - 3.4 * s], [x + 4 * s, v + 3 * s]], 2 * s, c("#f0dcae"), 0.95, false); if (i % 2) ink([[x - 3 * s, v], [x + 6 * s, v - 1]], 1.6 * s, c("#f0dcae"), 0.95, false); }
}

/** The end of the nave: a window tall enough to read the weather by, and the stairs that go down beneath it. */
function endWall(n, P) {
  const [x0, floor] = P(-n.half, -n.eye, n.far), x1 = 2 * n.cx - x0, [, spring] = P(n.half, n.tall, n.far), { r, top, sill } = n.window, X = n.cx;
  const wall = new Path2D(); wall.moveTo(x0, floor); wall.lineTo(x0, spring); wall.ellipse(X, spring, x1 - X, n.rise * n.far, 0, Math.PI, Math.PI * 2); wall.lineTo(x1, floor); wall.closePath(); g.save(); g.clip(wall); g.fillStyle = mix(c("#c4beaa"), haze(), 0.16); g.fillRect(x0, 0, x1 - x0, floor);
  for (let y = 0, j = 0; y < floor; y += 24, j++) for (let x = x0 - (j % 2) * 26; x < x1; x += 52) { g.fillStyle = al(c(mix("#c4beaa", R() < 0.5 ? "#ffffff" : "#5d6d6a", rr(0.02, 0.22))), 0.8); g.strokeStyle = al(INK[T], 0.28); g.lineWidth = 1; g.beginPath(); g.roundRect(x + 1, y + 1, 50, 22, 3); g.fill(); g.stroke(); } g.restore();
  const opening = (d) => archway(X, sill + (d ? 6 : 0), r + d, sill - top + d), band = r * 0.15;
  g.fillStyle = c(LIMESTONE[2]); g.fill(opening(17)); g.strokeStyle = INK[T]; g.lineWidth = 3.4; g.stroke(opening(17)); g.save(); g.clip(opening(0));
  const q = g.createLinearGradient(0, top, 0, sill); GLASS[T].forEach((col, i) => q.addColorStop(i / 2, col)); g.fillStyle = q; g.fillRect(X - r, top, r * 2, sill - top);
  if (T === "night") for (let i = 0; i < 70; i++) { g.fillStyle = al("#f7f0d0", rr(0.4, 1)); g.beginPath(); g.arc(X + rr(-r, r), rr(top, sill), rr(0.5, 1.7), 0, 7); g.fill(); }
  const arcY = top + r, low = { dawn: "#a9b7a0", day: "#a8c8ae", dusk: "#4b355f", night: "#12264a" }[T]; g.fillStyle = al(low, 0.75); g.beginPath(); g.moveTo(X - r, sill); for (let i = 0; i <= 12; i++) g.lineTo(X - r + (i * r) / 6, sill - 26 - Math.sin(i * 1.7) * 9 - (i % 3) * 5); g.lineTo(X + r, sill); g.fill();
  // The clear middle, leaded faintly, so that words can stand in front of it.
  g.strokeStyle = al(T === "day" || T === "dawn" ? "#5f7d7a" : "#c9d6f0", 0.17); g.lineWidth = 1.6; for (let a = -8; a <= 8; a++) { g.beginPath(); g.moveTo(X + a * 40 - 400, top); g.lineTo(X + a * 40 + 400, sill + 340); g.moveTo(X + a * 40 + 400, top); g.lineTo(X + a * 40 - 400, sill + 340); g.stroke(); }
  // Coloured lights all the way round the edge.
  const tones = ["#c0413e", "#2f8f8a", "#e6b23f", "#3564a8", "#7d4a8c", "#5f9a55"], bright = (col) => ({ dawn: mix(col, "#ffdca0", 0.24), day: mix(col, "#ffffff", 0.14), dusk: mix(col, "#40204a", 0.24), night: mix(col, "#0a1434", 0.42) }[T]);
  const light = (p, i) => { const mid = [0, 1, 2, 3].map((k) => [(p[k][0] + p[(k + 1) % 4][0]) / 2, (p[k][1] + p[(k + 1) % 4][1]) / 2]); g.lineWidth = 1.8; g.strokeStyle = INK[T]; p.forEach((v, k) => { g.fillStyle = bright(tones[(i + k) % 2 ? 1 : 3]); if (k % 2) g.fillStyle = bright(mix(tones[1], "#a9ddd0", 0.4)); const q = poly([mid[(k + 3) % 4], v, mid[k]]); g.fill(q); g.stroke(q); }); g.fillStyle = bright(i % 2 ? "#e6b23f" : "#b8393c"); g.fill(poly(mid)); g.stroke(poly(mid)); const x = (mid[0][0] + mid[2][0]) / 2, y = (mid[0][1] + mid[2][1]) / 2; g.fillStyle = bright(i % 2 ? "#fbe6a4" : "#ef9a86"); g.beginPath(); g.arc(x, y, band * 0.13, 0, 7); g.fill(); g.lineWidth = 2.6; g.stroke(poly(p)); };
  const m = 20; for (let i = 0; i < m; i++) { const a = Math.PI * (1 + i / m), b = Math.PI * (1 + (i + 1) / m), o = (v, d) => [X + Math.cos(v) * d, arcY + Math.sin(v) * d]; light([o(a, r), o(b, r), o(b, r - band), o(a, r - band)], i); }
  for (const k of [-1, 1]) for (let y = arcY, i = 0; y < sill; y += band * 1.15, i++) light([[X + k * r, y], [X + k * (r - band), y], [X + k * (r - band), y + band * 1.15], [X + k * r, y + band * 1.15]], i * 5 + (k > 0 ? 2 : 0)); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 4; g.stroke(opening(0)); g.strokeStyle = c(GILT); g.lineWidth = 2; g.stroke(archway(X, sill, r - band - 3, sill - top - band - 3));
  box(X - r - 26, sill, r * 2 + 52, 13, LIMESTONE[2], { n: 6 });
  // Stairs going down, and something down there that is not a candle.
  const [sr, sh] = n.stair; g.fillStyle = c(LIMESTONE[2]); g.fill(archway(X, floor, sr + 13, sh + 13)); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(archway(X, floor, sr + 13, sh + 13)); const p = archway(X, floor, sr, sh); g.save(); g.clip(p); g.fillStyle = "#0e1c26"; g.fillRect(X - sr, floor - sh, sr * 2, sh); glow(X, floor - sh * 0.36, sr * 1.5, "#58d6cf", 0.75);
  for (let i = 5; i >= 0; i--) { const v = floor - i * sh * 0.075, wd = sr * (1 - i * 0.1); box(X - wd, v - sh * 0.05, wd * 2, sh * 0.08, mix("#9fb2ab", "#14303a", i * 0.15), { n: 2, w: 1.6 }); } g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 3.4; g.stroke(p); glow(X, floor - 14, sr * 1.7, "#58d6cf", T === "day" ? 0.24 : 0.46);
  for (const k of [-1, 1]) { const a = X + k * (sr + 44); for (const [d, col] of [[7, INK[T]], [4, c(GILT)]]) { g.strokeStyle = col; g.lineWidth = d; g.beginPath(); g.moveTo(a, floor + 2); g.lineTo(a, floor - sh * 0.72); g.stroke(); } g.fillStyle = INK[T]; g.beginPath(); g.ellipse(a, floor - sh * 0.72, 12, 4, 0, 0, 7); g.fill(); face([[a - 5, floor - sh * 0.74], [a - 1, floor - sh * 0.95], [a + 5, floor - sh * 0.74]], "#ffb347", { n: 1, w: 1.6 }); glow(a, floor - sh * 0.82, 66, "#ffc565", isLit() ? 0.75 : 0.36); }
}

/** A hanging walkway from one gallery to the other. */
function skywalk(n, P) {
  const s = n.bridge, [a, y] = P(-n.half + 60, n.gallery, s), b = 2 * n.cx - a, line = (d) => Array.from({ length: 13 }, (_, i) => [a + ((b - a) * i) / 12, y + d + Math.sin((i / 12) * Math.PI) * 12 * (s / 0.3)]), k = n.extras === "wide" ? 1 : 0.72;
  for (let i = 1; i < 24; i++) { const u = i / 24, x = a + (b - a) * u, v = y + Math.sin(u * Math.PI) * 12; ink([[x, v], [x, v - 30 * k]], 3.8 * k, INK[T], 1, false); ink([[x, v], [x, v - 30 * k]], 1.8 * k, c("#c08a4a"), 1, false); }
  const run = (d, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); line(d).forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.stroke(); }; for (const [d, w] of [[-30 * k, 5 * k], [0, 12 * k]]) { run(d, w + 4, INK[T]); run(d, w, c(d ? "#b98a4a" : "#8a5f40")); }
}

/** An iron stair, winding up to the gallery. */
function winding(x, y, top, r) {
  const n = 15, rise = (y - top) / n; ink([[x, y + 4], [x, top - 60]], 13, INK[T], 1, false); ink([[x, y + 3], [x, top - 59]], 8, c("#8b7046"), 1, false); shade(x, y + 5, r * 1.1, 10);
  const rail = []; for (let i = 0; i < n; i++) { const a = -0.6 + i * 0.52, q = (v, d) => [x + Math.cos(v) * d, y - i * rise + Math.sin(v) * d * 0.24], p = [q(a, 5), q(a, r), q(a + 0.5, r), q(a + 0.5, 5)], back = Math.sin(a) < 0; face(p.map(([u, v]) => [u, v]), back ? "#5f4836" : "#a9764a", { n: 2, w: 2 }); const [ex, ey] = q(a + 0.25, r - 3); ink([[ex, ey], [ex, ey - 42]], 3.6, INK[T], 1, false); rail.push([ex, ey - 42]); } ink(rail, 7, INK[T], 1, false); ink(rail, 3.4, c(GILT), 1, false);
}
/** The great telescope. Its eyepiece is by the visitor and its eye is on the window. */
function telescope(x, y, s) {
  at(x, y, s, () => { shade(0, 4, 120, 12); for (const [a, b] of [[-92, 2], [88, 4], [14, 8]]) limb([[0, -128], [a * 0.5, -60], [a, b]], 13, 10); disc(0, -132, 17, c(GILT), 3); g.save(); g.translate(0, -146); g.rotate(-0.5); box(-122, -24, 104, 48, "#8f6a34", { n: 8, w: 3.2, shade: 0.3 }); box(-22, -31, 148, 62, "#c2934a", { n: 12, w: 3.4, shade: 0.32 }); box(124, -38, 26, 76, GILT, { n: 4, w: 3.2 }); box(-32, -35, 14, 70, GILT, { n: 2, w: 3 }); box(-150, -13, 30, 26, "#3b3438", { n: 2, w: 3 }); ink([[-12, -18], [116, -18]], 5, c("#f7e2a8"), 0.75); g.fillStyle = T === "day" ? c("#bfe6ea") : "#a5f2ee"; g.beginPath(); g.ellipse(151, 0, 8, 31, 0, 0, 7); g.fill(); g.strokeStyle = INK[T]; g.lineWidth = 3; g.stroke(); g.restore(); disc(-34, -94, 13, c(GILT), 2.6); disc(-34, -94, 5, c("#3b3438"), 1.6); });
}
/** The long reading table, with someone's question still open on it. */
function table(x, y, s) {
  at(x, y, s, () => { shade(0, 4, 210, 13); for (const k of [-1, 1]) { box(k * 150 - 17, -90, 34, 92, WALNUT[0], { n: 5, w: 3 }); disc(k * 150, -52, 10, c(GILT), 2.4); } box(-140, -40, 280, 13, WALNUT[2], { n: 4, w: 2.6 }); box(-192, -110, 384, 23, "#8a5f40", { n: 16, w: 3.4 }); ink([[-184, -100], [184, -100]], 1.6, INK[T], 0.4, false);
    face([[-86, -111], [-74, -146], [4, -139], [82, -146], [94, -111]], "#6d3b2c", { n: 3, w: 2.8 }); face([[-76, -115], [-66, -152], [4, -143], [4, -114]], "#f7ebcb", { n: 3, w: 2.2 }); face([[4, -114], [4, -143], [74, -152], [84, -115]], "#f1e2bc", { n: 3, w: 2.2 });
    for (let i = 0; i < 4; i++) { ink([[-60 + i, -144 + i * 7], [-8, -138 + i * 6]], 1.4, INK[T], 0.6, false); } g.strokeStyle = al(c("#24605f"), 0.95); g.lineWidth = 1.8; for (const [a, b] of [[24, -130], [44, -138], [62, -128], [42, -122]]) { g.beginPath(); g.arc(a, b, 3, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(24, -130); g.lineTo(44, -138); g.lineTo(62, -128); g.lineTo(42, -122); g.closePath(); g.stroke();
    [["#7b2a38", 84], ["#24605f", 74], [GILT, 62]].forEach(([col, wd], i) => box(-184 + i * 5, -128 - i * 17, wd, 17, col, { n: 2, w: 2.4 })); face([[116, -111], [112, -134], [121, -141], [139, -141], [148, -134], [144, -111]], "#2f4a78", { n: 2, w: 2.4 }); ink([[130, -138], [146, -176], [170, -208]], 3, INK[T], 1, false); face([[141, -166], [146, -194], [176, -218], [171, -188]], "#e8efe6", { n: 2, w: 2.2 }); rolled(-10, -64, 120); });
}
/** A pile of books that has given up on the shelf. */
const pile = (x, y, s, n) => at(x, y, s, () => { shade(0, 3, 60, 7); for (let i = 0; i < n; i++) box(-50 + ((i * 7) % 12), -17 * (i + 1), 96 - i * 5, 17, SPINES[(i * 3 + n) % SPINES.length], { n: 2, w: 2.4 }); });
/** A low bookcase that stands on the floor by itself. */
function lowcase(x, y, w, rows) { const step = 40, h = rows * step + 16; shade(x, y + 3, w * 0.6, 7); box(x - w / 2, y - h, w, h, WALNUT[0], { n: 8, w: 3 }); box(x - w / 2 - 5, y - h - 9, w + 10, 11, "#8a5f40", { n: 3, w: 2.6 }); for (let r = 0; r < rows; r++) { const v = y - 8 - r * step; box(x - w / 2 + 7, v - step + 6, w - 14, step - 6, WALNUT[2], { n: 1, w: 1.8 }); for (let a = x - w / 2 + 9; a < x + w / 2 - 14; ) { const t = rr(6, 10), q = rr(21, 30); box(a, v - q, t, q, SPINES[(R() * SPINES.length) | 0], { n: 1, w: 1.3 }); a += t; } } }

/** A lantern let down from the vault on a chain. */
function hanging(x, y, s) { ink([[x, -4], [x, y - 34 * s]], 3.4 * s, INK[T], 1, false); face([[x - 15 * s, y - 20 * s], [x, y - 40 * s], [x + 15 * s, y - 20 * s]], GILT, { n: 1, w: 2.4 * s }); face([[x - 13 * s, y - 20 * s], [x + 13 * s, y - 20 * s], [x + 9 * s, y + 18 * s], [x - 9 * s, y + 18 * s]], isLit() ? "#ffd88a" : "#f3dfae", { n: 1, w: 2.4 * s }); ink([[x, y - 20 * s], [x, y + 18 * s]], 2 * s, INK[T], 0.9, false); disc(x, y + 23 * s, 4.4 * s, c(GILT), 1.8 * s); glow(x, y, (isLit() ? 170 : 90) * s, "#ffc565", isLit() ? 0.75 : 0.42); }
/** Leaves that got in through the window and liked it here. */
function vine(p, n, s) { ink(p, 4 * s, c("#4b5a36"), 1, false); for (let i = 0; i < n; i++) { const u = R() * (p.length - 1), k = Math.floor(u), t = u - k, x = p[k][0] + (p[k + 1][0] - p[k][0]) * t + rr(-13, 13) * s, y = p[k][1] + (p[k + 1][1] - p[k][1]) * t + rr(-8, 15) * s; g.save(); g.translate(x, y); g.rotate(rr(0, 6)); g.fillStyle = c(["#4f7d3e", "#6f9a4b", "#3c6a48", "#8bb05a"][i % 4]); g.beginPath(); g.ellipse(0, 0, 8 * s, 4.6 * s, 0, 0, 7); g.fill(); g.strokeStyle = al(INK[T], 0.65); g.lineWidth = 1.1; g.stroke(); g.restore(); } }

function nave(w, h) {
  const n = NAVE[w > h ? "wide" : "tall"], P = (x, y, s) => [n.cx + x * s, n.horizon - y * s]; vault(n, P, w); endWall(n, P); marble(n, P, w, h); for (const k of [-1, 1]) stacks(n, P, k); skywalk(n, P);
  for (const k of [-1, 1]) { const q = n.extras === "wide" ? 1 : 0.62, r = n.window.r + 20, cy = n.window.top + n.window.r, on = (a, d = 0) => [n.cx + k * Math.cos(a) * (r + d), cy - Math.sin(a) * (r + d)]; vine([[n.cx + k * r, n.window.sill + 4], [n.cx + k * (r + 8), cy + 60], on(0.1, 6), on(0.5, 0), on(0.9, 6), on(1.16 + (k > 0 ? 0.2 : 0), 0)], 120, q); vine([[n.cx + k * r, n.window.sill], [n.cx + k * (r + 10), n.window.sill + 50], [n.cx + k * (r - 6), n.window.sill + 100]], 34, q); }
  if (n.extras === "wide") for (const [x, y, s] of [[-352, 250, 0.8], [352, 232, 0.8], [-520, 180, 1.1], [520, 196, 1.1]]) hanging(n.cx + x, y, s); else for (const [x, y, s] of [[-186, 120, 0.7], [186, 96, 0.7]]) hanging(n.cx + x, y, s);
  const daylight = T === "day" || T === "dawn";
  // The window's colours, thrown down the floor; after dark it is the lamps that colour things.
  if (daylight) { const y = n.rose[0], k = n.rose[1]; ["#c0413e", "#e6b23f", "#2f8f8a", "#3564a8", "#e6b23f"].forEach((col, i) => glow(n.cx + (i - 2) * 105 * k, y - 66 * k - (i % 2) * 24, 130 * k, col, 0.26, "soft-light")); g.save(); g.globalCompositeOperation = "screen"; const b = g.createLinearGradient(0, n.window.sill - 180, 0, h); b.addColorStop(0, al("#fff2cc", 0)); b.addColorStop(0.4, al("#fff2cc", T === "dawn" ? 0.3 : 0.2)); b.addColorStop(1, al("#fff2cc", 0)); g.fillStyle = b; g.fill(poly([[n.cx - n.window.r, n.window.sill - 180], [n.cx + n.window.r, n.window.sill - 180], [n.cx + n.window.r * 2.1, h], [n.cx - n.window.r * 2.1, h]])); g.restore(); }
  if (n.extras === "wide") { winding(n.cx - 474, 704, 452, 58); telescope(n.cx + 500, 842, 0.96); table(n.cx - 556, 846, 0.94); globe(n.cx + 742, 862, 1.2); pile(n.cx + 352, 842, 0.8, 4); pile(n.cx - 846, 872, 1.1, 5); globe(n.cx - 980, 880, 1.2); pile(n.cx + 936, 884, 1.2, 6); lowcase(n.cx + 1090, 872, 190, 4); }
  else { lowcase(n.cx - 142, 668, 92, 2); lowcase(n.cx + 142, 668, 92, 2); telescope(n.cx + 146, 806, 0.5); table(n.cx - 136, 750, 0.42); pile(n.cx - 268, 820, 0.7, 5); globe(n.cx + 290, 800, 0.8); }
  if (isLit()) { const k = T === "night" ? 1 : 0.7; for (const q of [-1, 1]) for (let i = 0; i < n.bays; i++) { const s = 1 / (1 / n.near + ((1 / n.far - 1 / n.near) * (i + 0.06)) / n.bays), [x, y] = P(q * (n.half - 60), n.gallery + 150, s); glow(x, y, 330 * s + 40, "#ffb54a", 0.5 * k); glow(x, y + 250 * s, 360 * s + 30, "#ff9f45", 0.26 * k, "soft-light"); disc(x, y, 9 * s + 2, "#ffe2a0", 1.6); } glow(n.cx, n.rose[0], 420 * n.rose[1], "#ffb54a", 0.2 * k); }
  const v = g.createLinearGradient(0, h - 190, 0, h); v.addColorStop(0, al(INK[T], 0)); v.addColorStop(1, al(INK[T], 0.4)); g.fillStyle = v; g.fillRect(0, h - 190, w, 190);
}

/** The wall of the halls below: the vault's own blue, with its gilt sky wearing thin. Repeats both ways. */
function plaster(w, h) {
  const pick = rng(31), base = c("#1f4753"); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) wrapped(i, pick() * w, pick() * h, 190, w, h, (x, y) => { g.fillStyle = al(R() < 0.5 ? c("#2f6470") : c("#15323f"), rr(0.05, 0.16)); g.beginPath(); g.ellipse(x, y, rr(40, 180), rr(20, 90), rr(0, 3), 0, 7); g.fill(); });
  for (let i = 0; i < 120; i++) wrapped(1000 + i, pick() * w, pick() * h, 20, w, h, (x, y) => { g.fillStyle = al(c("#e6c069"), rr(0.18, 0.6)); g.beginPath(); g.arc(x, y, rr(0.7, 2), 0, 7); g.fill(); });
  for (let i = 0; i < 6; i++) { const cx = (((i % 3) + 0.5) / 3) * w, cy = (Math.floor(i / 3) + 0.5) * (h / 2), stars = Array.from({ length: 5 }, () => [cx + (pick() - 0.5) * 190, cy + (pick() - 0.5) * 190]); g.strokeStyle = al(c("#e6c069"), 0.26); g.lineWidth = 1.3; g.beginPath(); stars.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); for (const [x, y] of stars) { g.fillStyle = al(c("#f0d48a"), 0.75); g.fill(poly(Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * 6.283, q = k % 2 ? 2 : 6.4; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }))); } }
}
/** One long shelf that goes round every hall. Repeats sideways. */
function ledge(w, h) {
  box(-20, 0, w + 40, h, WALNUT[2], { n: 0, w: 0.1 }); g.fillStyle = c(WALNUT[2]); g.fillRect(0, 0, w, h); const floor = h - 26, pick = rng(17);
  for (let x = 0, i = 0; x < w; i++) { const roll = pick(), t = 11 + pick() * 14, q = 74 + pick() * 40; R = rng(i * 91 + 7); if (roll < 0.06 && x < w - 150 && x > 40) { rolled(x + 44, floor, 74); rolled(x + 48, floor - 15, 62, 0.03); x += 94; continue; } if (roll < 0.1) { x += 16; continue; } const wd = Math.min(t, w - x); if (wd < 7) { x = w; break; } const col = SPINES[(pick() * SPINES.length) | 0]; box(x, floor - q, wd, q, col, { n: 3, w: 2, shade: 0.2 }); for (const k of [0.16, 0.24, 0.8]) ink([[x + 2, floor - q * k], [x + wd - 2, floor - q * k]], 1.8, c("#efd38a"), 0.8, false); x += wd; }
  for (const [y, tall, col] of [[0, 15, "#8a5f40"], [floor, 14, "#8a5f40"], [floor + 13, 13, WALNUT[0]]]) { g.fillStyle = c(col); g.fillRect(0, y, w, tall); g.fillStyle = INK[T]; g.fillRect(0, y, w, 2.6); g.fillRect(0, y + tall - 1.4, w, 2.6); } for (let x = 30; x < w; x += 60) disc(x, 7.5, 3.4, c(GILT), 1.6);
  const d = g.createLinearGradient(0, 14, 0, 70); d.addColorStop(0, al("#0d1520", 0.6)); d.addColorStop(1, al("#0d1520", 0)); g.fillStyle = d; g.fillRect(0, 14, w, 60); if (isLit()) { g.fillStyle = al("#ffb54a", 0.1); g.fillRect(0, 0, w, h); }
}
/** The fireside room, on the way out. The fire itself is drawn live, with its hearth at the middle, 60 from the floor line. */
function hearth(w, h) {
  const wide = w > h, X = w / 2, floor = 716, k = wide ? 1 : 0.72; plaster(w, h); const d = g.createLinearGradient(0, 0, 0, floor); d.addColorStop(0, al("#0d1520", 0.42)); d.addColorStop(0.6, al("#0d1520", 0)); g.fillStyle = d; g.fillRect(0, 0, w, floor);
  // Panelling, and a floor worn by slippers.
  box(-20, floor - 176, w + 40, 176, WALNUT[0], { n: 60, w: 2, shade: 0.24 }); box(-20, floor - 188, w + 40, 15, "#8a5f40", { n: 20, w: 2.6 }); for (let x = X % 118 - 118; x < w; x += 118) box(x + 14, floor - 154, 90, 128, WALNUT[1], { n: 4, w: 2.2, shade: 0.12 });
  for (let i = 0; floor + i * 23 < h; i++) { box(-10, floor + i * 23, w + 20, 24, ["#8a5f40", "#7d5538", "#946848"][i % 3], { n: 40, w: 1.8 }); for (let q = 0; q < 9; q++) { const x = (q * 290 + i * 137) % w; ink([[x, floor + i * 23], [x, floor + i * 23 + 23]], 2, INK[T], 0.6, false); } }
  // The rug.
  const ry = 806, rug = (rx, col, line = 3) => { g.fillStyle = c(col); g.beginPath(); g.ellipse(X, ry, rx, rx * 0.17, 0, 0, 7); g.fill(); g.strokeStyle = line > 2 ? INK[T] : c(GILT); g.lineWidth = line; g.stroke(); }; const rx = wide ? 440 : 250; for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.283, x = X + Math.cos(a) * rx, y = ry + Math.sin(a) * rx * 0.17; ink([[x, y], [x + Math.cos(a) * 15, y + Math.sin(a) * 7 + 3]], 3, c("#e0d2ad"), 1, false); } rug(rx, "#7b2a38"); rug(rx * 0.9, "#7b2a38", 2); rug(rx * 0.76, "#1d5058"); rug(rx * 0.7, "#1d5058", 2); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, x = X + Math.cos(a) * rx * 0.83, y = ry + Math.sin(a) * rx * 0.141; g.fillStyle = c(GILT); g.fill(poly([[x - 9, y], [x, y - 5], [x + 9, y], [x, y + 5]])); }
  // Shelves to either side, with the wall left plain where the card hangs.
  const cases = wide ? [[-1010, 330, 13], [540, 210, 13], [790, 210, 13], [1050, 250, 13]] : [[-250, 150, 11], [250, 150, 11], [-370, 70, 11], [370, 70, 11]]; for (const [x, wd, rows] of cases) lowcase(X + x, floor + 4, wd, rows);
  if (wide) { ladder(X + 640, floor + 14, X + 676, 190); lancet(X + 330, 470, 62, 330); }
  // The chimney piece.
  at(X, floor, k, () => {
    shade(0, 6, 260, 12); bricks([[-150, -300], [-128, -floor / k - 6], [128, -floor / k - 6], [150, -300]], LIMESTONE[1], 150); bricks([[-208, 4], [-208, -300], [208, -300], [208, 4]], LIMESTONE[0], 150); for (const q of [-1, 1]) { box(q * 182 - 30, -292, 60, 296, LIMESTONE[2], { n: 8, w: 3 }); box(q * 182 - 37, -26, 74, 30, LIMESTONE[1], { n: 4, w: 2.8 }); }
    voussoirs(0, 0, 112, 218, 22, LIMESTONE[2]); const p = archway(0, 0, 112, 218); g.fillStyle = "#23130e"; g.fill(p); g.save(); g.clip(p); glow(0, -46, 170, "#ff8a2c", 0.95); glow(0, -30, 90, "#ffd27a", 0.8); for (const [a, b, c1] of [[-52, -16, "#6b3f28"], [-14, -13, "#7d4a2e"], [-34, -34, "#5a3222"]]) box(a, b, 88, 17, c1, { n: 3, w: 2.6 }); g.restore(); g.strokeStyle = INK[T]; g.lineWidth = 4; g.stroke(p);
    box(-244, -326, 488, 30, "#8a5f40", { n: 14, w: 3.4 }); box(-230, -298, 460, 11, WALNUT[0], { n: 6, w: 2.4 });
    // A chart of the sky over it, and a few things nobody has the heart to move.
    disc(0, -486, 92, c(GILT), 3.6); disc(0, -486, 80, c("#143b4d"), 2.6); g.strokeStyle = al(c("#f0d48a"), 0.8); g.lineWidth = 1.6; for (const r of [28, 54]) { g.beginPath(); g.arc(0, -486, r, 0, 7); g.stroke(); } g.beginPath(); [[-44, -506], [-14, -530], [20, -508], [48, -520], [36, -462], [-8, -448]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); [[-44, -506], [-14, -530], [20, -508], [48, -520], [36, -462], [-8, -448], [0, -486]].forEach(([a, b], i) => { g.fillStyle = c("#fbe6a4"); g.beginPath(); g.arc(a, b, i === 6 ? 9 : 4, 0, 7); g.fill(); });
    [["#7b2a38", 15], ["#24605f", 13], ["#c89a43", 17], ["#2f4a78", 14]].reduce((x, [col, t], i) => { box(x, -326 - 54 + (i % 2) * 7, t, 54 - (i % 2) * 7, col, { n: 1, w: 2 }); return x + t; }, -196); rolled(166, -326, 76); rolled(164, -341, 62, 0.04);
  });
  if (!wide) return finish(); const cx = X + 316; at(cx, 790, 1, () => { shade(0, 4, 100, 10); for (const q of [-66, 58]) box(q, -18, 13, 22, WALNUT[0], { n: 1, w: 2.4 }); blob([[-74, -20], [-84, -128], [-66, -196], [0, -214], [70, -196], [88, -128], [78, -20]], "#24605f", { n: 12, w: 3.2, shade: 0.2 }); blob([[-56, -34], [-60, -78], [0, -88], [62, -78], [60, -34]], "#2f7a76", { n: 6, w: 2.8 }); for (const q of [-1, 1]) blob([[q * 58, -16], [q * 54, -88], [q * 74, -108], [q * 98, -98], [q * 98, -20]], "#1d5058", { n: 5, w: 3 }); [[-24, -168], [24, -168], [0, -138]].forEach(([a, b]) => disc(a, b, 4, c(GILT), 1.6)); }); pile(cx + 148, 800, 0.9, 4); finish();
  function finish() { glow(X, floor - 40, wide ? 560 : 330, "#ffa347", isLit() ? 0.42 : 0.2); glow(X, floor + 60, wide ? 420 : 240, "#ffb54a", isLit() ? 0.34 : 0.2, "soft-light"); const v = g.createLinearGradient(0, h - 120, 0, h); v.addColorStop(0, al(INK[T], 0)); v.addColorStop(1, al(INK[T], 0.4)); g.fillStyle = v; g.fillRect(0, h - 120, w, 120); }
}
Object.assign(PLACES, {
  hearth: { size: [2400, 900], seed: 75, draw: hearth }, hearthtall: { size: [800, 900], seed: 76, draw: hearth },
  nave: { size: [2400, 900], seed: 71, draw: nave }, navetall: { size: [800, 900], seed: 72, draw: nave },
  plaster: { size: [780, 780], seed: 73, draw: plaster }, ledge: { size: [1200, 158], seed: 74, draw: ledge },
});
