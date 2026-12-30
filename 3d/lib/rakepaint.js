// v697 (Martin 30.12.: „ako pohrabkám bunker, tak by mal bunker aj vyzerať, zachovaj štruktúru pohrabania“): ťah hrablí – jediný kód kreslenia
// pre mobil (airconsole/controller.html) aj pre piesok v 3D (bunkertrace.js), aby ryhy v bunkri boli presne tie, ktoré hráč nakreslil prstom.
// Ťah = { W: šírka hrablí v m, p: [[x, y]…] body v m, a: [[ax, ay]…] smer hrablí v bode }.
export const RAKE_W = .9, TEETH = 12;
export const stroke = W => ({ W, p: [], a: [] });
// pridá bod; smer hrablí sa natáča plynulo a ťah tam a späť ho nepreklápa (inak by sa ryhy v oblúku lámali)
export function addPt(s, x, y) {
  const n = s.p.length; s.p.push([x, y]); if (!n) { s.a.push(null); return n }
  const [x0, y0] = s.p[n - 1]; let dx = x - x0, dy = y - y0; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  let a = s.a[n - 1]; if (!a) { a = s.a[n - 1] = [dx, dy] } if (a[0] * dx + a[1] * dy < 0) { dx = -dx; dy = -dy }
  const k = Math.min(.85, d / (s.W * .45)); let ax = a[0] * (1 - k) + dx * k, ay = a[1] * (1 - k) + dy * k; const l = Math.hypot(ax, ay) || 1; s.a.push([ax / l, ay / l]); return n;
}
// nakreslí úsek i−1 → i. Kontext je v metroch; wipe(x) = ako vyzerá hladký piesok (vyplní pripravenú cestu); px = veľkosť bodu v metroch
export function drawSeg(x, s, i, wipe, px, dark = "rgba(120,90,48,.55)", lite = "rgba(255,250,232,.6)") {
  if (i < 1 || !s.p[i]) return; const [a, b] = [s.p[i - 1], s.p[i]], [m, n] = [s.a[i - 1], s.a[i]], h = s.W / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / d * px * .7, ey = (b[1] - a[1]) / d * px * .7;
  const P = (q, v, o, e) => [q[0] - v[1] * o - ex * e, q[1] + v[0] * o - ey * e];
  x.beginPath(); x.moveTo(...P(a, m, -h, 1)); x.lineTo(...P(a, m, h, 1)); x.lineTo(...P(b, n, h, 0)); x.lineTo(...P(b, n, -h, 0)); x.closePath(); wipe(x);
  if (!dark) return; const g = s.W / TEETH; x.lineCap = "butt"; x.lineWidth = Math.max(px, g * .3);
  for (const [c, q] of [[dark, 0], [lite, g * .32]]) { x.strokeStyle = c; x.beginPath(); for (let k = 0; k < TEETH; k++) { const o = (k + .5) * g - h + q - g * .16; x.moveTo(...P(a, m, o, 1)); x.lineTo(...P(b, n, o, 0)) } x.stroke() }
}
// prešiel úsek i−1 → i cez bod?
export function covers(s, i, x, y) {
  if (i < 1 || !s.p[i]) return false; const [a, b] = [s.p[i - 1], s.p[i]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (!d) return false;
  const px = x - a[0], py = y - a[1], u = (px * dx + py * dy) / d; return u > -.05 && u < d + .05 && Math.abs(px * dy - py * dx) / d < s.W / 2;
}
// body, ktoré treba prejsť: stopa [0, x, y, ux, uy], jama [1, …]
export const targets = ([k, x, y, ux, uy]) => k ? [[x, y], ...[...Array(6)].map((_, i) => { const c = Math.cos(i * Math.PI / 3) * .24, q = Math.sin(i * Math.PI / 3) * .13; return [x + ux * c - uy * q, y + uy * c + ux * q] })] : [[x + ux * .08, y + uy * .08], [x - ux * .1, y - uy * .1]];
