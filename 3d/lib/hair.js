// v667 (Martin 30.12.: „daj možnosť hrať aj bez šiltovky, zároveň možnosť zmeny typu vlasov“, „pridaj aj figúru chudý, svalnatý, tučný a obézny“):
// účesy a figúry vlastnej postavy. Účes = škrupina vlasov okolo lebky (stĺpce od temena po okraj), pripojí sa k sieti tela, takže má rovnakú textúru, tieň aj počet kreslení.
// Figúra = posun vrcholov tela, oblečenia a rúk okolo kostí; kosti a pohyby sa nemenia, úchop palice aj volantu ostáva.
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t, PI = Math.PI;
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }, noise = x => { const i = Math.floor(x), f = x - i; return mix(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1 };
export const HAIRS = { m: ["Krátke", "Vyholená hlava", "Nakrátko", "Cestička", "Dozadu", "Kučeravé", "Polodlhé", "Drdol"], f: ["Cop", "Drdol", "Rozpustené", "Mikádo", "Krátke", "Kučeravé", "Dva copy"] };
export const FIGS = { m: ["Bežný", "Chudý", "Svalnatý", "Tučný", "Obézny"], f: ["Bežná", "Chudá", "Svalnatá", "Tučná", "Obézna"] };
const UVR = [532, 1172, 468, 336];   // pramene vlasov v textúre (v pixeloch 1024 × 1536), rovnaké miesto u muža aj ženy

// časti siete podľa textúry
const px = (G, i) => { const U = G.body.attributes.uv; return [U.getX(i) * 1024, U.getY(i) * 1536] };
export const isCap = (G, i) => { const [u, v] = px(G, i); return u > 511 && v > 511 && v < 768.5 };
export const isTail = (G, i) => { if (G.who !== "f") return false; const [u, v] = px(G, i); return u < 257 && v > 767 && v < 1025 };
export const isBand = (G, i) => { const [u, v] = px(G, i); return G.who === "f" && u > 645 && u < 682 && v > 410 && v < 511 };
export const isOldHair = (G, i) => { const [u, v] = px(G, i); return G.who === "m" && u > 511 && v > 1155 };

// polomer lebky a vnútra šiltovky v smeroch (uhol okolo hlavy × uhol od temena), raz na model
const SK = new WeakMap(), NT = 144, NP = 61;
function skull(G) {
  if (SK.get(G)) return SK.get(G); const P = G.body.attributes.position.array, I = G.body.index.array, J = G.body.attributes.skinIndex.array, W = G.body.attributes.skinWeight.array, hd = G.bones.findIndex(b => b[0] === "head"), f = G.who === "f", C = [0, f ? 1.785 : 1.765, .035];
  const S = new Float32Array(NT * NP), K = new Float32Array(NT * NP).fill(9), B = G.body.attributes.uv; const dir = []; for (let p = 0; p < NP; p++) for (let t = 0; t < NT; t++) { const a = t / NT * 2 * PI, q = p / (NP - 1) * PI * .85; dir.push([Math.sin(a) * Math.sin(q), Math.cos(q), Math.cos(a) * Math.sin(q)]) }
  for (let n = 0; n < I.length; n += 3) { const v = [I[n], I[n + 1], I[n + 2]]; if (J[v[0] * 4] !== hd && P[v[0] * 3 + 1] < 1.56) continue; if (v.some(i => P[i * 3 + 1] < 1.55)) continue; const cap = isCap(G, v[0]), [u0, v0] = px(G, v[0]); if (!cap && (isTail(G, v[0]) || isBand(G, v[0]) || u0 > 511 && v0 < 1156)) continue;
    const q = v.map(i => [P[i * 3] - C[0], P[i * 3 + 1] - C[1], P[i * 3 + 2] - C[2]]); if (!cap && q.some(a => Math.abs(a[0]) > .084)) continue;
    const pol = q.map(a => Math.acos(a[1] / Math.hypot(...a))), azi = q.map(a => Math.atan2(a[0], a[2])), p0 = Math.max(0, Math.floor(Math.min(...pol) / (PI * .85) * (NP - 1)) - 1), p1 = Math.min(NP - 1, Math.ceil(Math.max(...pol) / (PI * .85) * (NP - 1)) + 1);
    let a0 = Math.min(...azi), a1 = Math.max(...azi); const all = p0 < 4; if (a1 - a0 > PI) { const z = azi.map(a => a < 0 ? a + 2 * PI : a); a0 = Math.min(...z); a1 = Math.max(...z) } let t0 = Math.floor(a0 / (2 * PI) * NT) - 1, t1 = Math.ceil(a1 / (2 * PI) * NT) + 1; if (all) { t0 = 0; t1 = NT - 1 }
    const [A, E, F] = q, e1 = E.map((x, j) => x - A[j]), e2 = F.map((x, j) => x - A[j]), nx = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], d0 = nx[0] * A[0] + nx[1] * A[1] + nx[2] * A[2], nn = nx[0] ** 2 + nx[1] ** 2 + nx[2] ** 2; if (nn < 1e-18) continue;
    for (let p = p0; p <= p1; p++) for (let t = t0; t <= t1; t++) { const o = p * NT + (t % NT + NT) % NT, d = dir[o], den = nx[0] * d[0] + nx[1] * d[1] + nx[2] * d[2]; if (Math.abs(den) < 1e-12) continue; const r = d0 / den; if (r <= 0) continue; const h = [d[0] * r - A[0], d[1] * r - A[1], d[2] * r - A[2]];
      const cr = (a, b) => (a[1] * b[2] - a[2] * b[1]) * nx[0] + (a[2] * b[0] - a[0] * b[2]) * nx[1] + (a[0] * b[1] - a[1] * b[0]) * nx[2], w = cr(h, e2) / nn, s = cr(e1, h) / nn; if (w < -.02 || s < -.02 || w + s > 1.02) continue; if (cap) { if (r < K[o]) K[o] = r } else if (r > S[o]) S[o] = r } }
  // diery (uši) sa vyplnia susedmi, potom vyhladiť
  for (let p = 1; p < NP; p++) for (let t = 0; t < NT; t++) { const o = p * NT + t; if (S[o] > 0) continue; let l = 1, r = 1; while (l < NT && !(S[p * NT + (t - l + NT) % NT] > 0)) l++; while (r < NT && !(S[p * NT + (t + r) % NT] > 0)) r++; S[o] = l < NT ? -(S[p * NT + (t - l + NT) % NT] * r + S[p * NT + (t + r) % NT] * l) / (l + r) : -S[o - NT] } let m = 0; for (let t = 0; t < NT; t++) { S[t] = Math.abs(S[t]) || .08; m = Math.max(m, S[t]) } for (let t = 0; t < NT; t++) S[t] = m;
  for (let i = 0; i < S.length; i++) S[i] = Math.abs(S[i]);
  // koľko miesta majú vlasy so šiltovkou: pod ňou po látku, pri okraji málo, ďalej plynule viac
  let M = new Float32Array(NT * NP); for (let i = 0; i < M.length; i++) M[i] = K[i] < 5 ? Math.max(-.004, K[i] - S[i] - .003) : .035; const box = (T, fn, n) => { for (let h = 0; h < n; h++) { const O = new Float32Array(T.length); for (let p = 0; p < NP; p++) for (let t = 0; t < NT; t++) { const g = (x, y) => T[Math.max(0, Math.min(NP - 1, p + y)) * NT + (t + x + NT) % NT]; O[p * NT + t] = fn(g(0, 0), g(1, 0), g(-1, 0), g(0, 1), g(0, -1)) } T = O } return T };
  const M0 = M; M = box(M, Math.min, 3); M = box(M, (...v) => v.reduce((a, b) => a + b) / 5, 14); for (let i = 0; i < M.length; i++) M[i] = Math.min(M[i], M0[i]);
  const at = (T, a, q) => { a = (a / (2 * PI) % 1 + 1) % 1 * NT; q = Math.max(0, Math.min(NP - 1.001, q / (PI * .85) * (NP - 1))); const i = a | 0, j = q | 0, u = a - i, v = q - j, k = (i + 1) % NT; return (T[j * NT + i] * (1 - u) + T[j * NT + k] * u) * (1 - v) + (T[j * NT + NT + i] * (1 - u) + T[j * NT + NT + k] * u) * v };
  const R = { C, hd, r: (a, q) => at(S, a, q), cap: (a, q) => at(M, a, q) }; SK.set(G, R); return R;
}

// vlasová línia: výška y (m) okraja pri uhle a (0 = čelo, π = zátylok)
const line = (T, a) => { a = Math.abs(a); for (let i = 1; i < T.length; i++) if (a <= T[i][0]) { const [x0, y0] = T[i - 1], [x1, y1] = T[i]; return mix(y0, y1, ss(x0, x1, a)) } return T[T.length - 1][1] };
const D = PI / 180, LINE = {   // uhol v stupňoch → výška
  m: [[0, 1.811], [16, 1.813], [34, 1.82], [48, 1.806], [58, 1.782], [66, 1.735], [73, 1.732], [79, 1.753], [92, 1.757], [101, 1.73], [116, 1.69], [145, 1.674], [180, 1.672]],
  f: [[0, 1.822], [25, 1.816], [45, 1.80], [58, 1.775], [68, 1.745], [75, 1.748], [82, 1.78], [98, 1.782], [107, 1.745], [125, 1.70], [180, 1.692]] };
for (const k in LINE) LINE[k] = LINE[k].map(([a, y]) => [a * D, y]);
// účesy: t(a, y, k) hrúbka v m (k = 0 temeno … 1 okraj), flow = smer prameňov (r od temena, b dozadu, s cestička), end = dĺžka voľných vlasov { od uhla, výška konca, polomer dolu }, curl = kučery, lift = vlny povrchu
const top = (x, y, y0, y1) => ss(y0, y1, y);
const STYLE = {
  m: {
    0: { flow: "f", t: (a, y, k) => .006 + .011 * top(0, y, 1.77, 1.85) + .006 * ss(1.1, 0, Math.abs(a)) * ss(.2, .6, k), jag: .006, lift: .0016 },
    2: { flow: "r", t: () => .0032, jag: .002, lift: .0002, tight: 3 },
    3: { flow: "s", t: (a, y, k, x) => .006 + .016 * ss(1.775, 1.845, y) * mix(.45, mix(.75, 1.1, ss(-.08, .02, x)), ss(.042, .022, x)) + .007 * ss(1, .1, Math.abs(a)) * ss(.2, .6, k), jag: .005, lift: .002 },
    4: { flow: "b", t: (a, y, k) => .006 + .013 * ss(1.78, 1.85, y) + (.006 * ss(1, .2, Math.abs(a)) + .004 * ss(2, 3, Math.abs(a))) * ss(.2, .6, k), jag: .003, lift: .002, low: .012 },
    5: { flow: "r", t: (a, y) => .012 + .022 * ss(1.75, 1.84, y), jag: .006, lift: 0, curl: .008 },
    6: { flow: "c", t: (a, y) => .009 + .012 * ss(1.76, 1.85, y), jag: .012, lift: .003, end: { from: 74 * D, w: 14 * D, y: 1.625, r: .102, rb: .1 } },
    7: { flow: "b", t: (a, y) => .005 + .004 * ss(1.79, 1.85, y), jag: .003, lift: .0012, bun: [0, 1.826, -.06, .033] } },
  f: {
    0: { flow: "b", t: (a, y) => .006 + .012 * ss(1.79, 1.86, y), jag: .003, lift: .0014, tail: 1 },
    1: { flow: "b", t: (a, y) => .005 + .005 * ss(1.79, 1.86, y), jag: .003, lift: .0012, bun: [0, 1.862, -.058, .04] },
    2: { flow: "c", t: (a, y) => .009 + .014 * ss(1.77, 1.87, y), jag: .014, lift: .0035, end: { from: 70 * D, w: 16 * D, y: 1.505, r: .108, rb: .135, yb: 1.44 } },
    3: { flow: "c", t: (a, y) => .009 + .015 * ss(1.77, 1.87, y), jag: .004, lift: .0025, end: { from: 66 * D, w: 14 * D, y: 1.655, r: .104, rb: .108 }, fringe: 1 },
    4: { flow: "s", t: (a, y, k, x) => .008 + .015 * ss(1.775, 1.86, y) * mix(.5, 1, ss(.044, .024, x)) + .006 * ss(1.1, .1, Math.abs(a)) * ss(.2, .6, k), jag: .009, lift: .0025, low: -.008 },
    5: { flow: "c", t: (a, y) => .02 + .024 * ss(1.76, 1.86, y), jag: .012, lift: 0, curl: .010, end: { from: 68 * D, w: 14 * D, y: 1.615, r: .128, rb: .135 } },
    6: { flow: "p", t: (a, y) => .004 + .005 * ss(1.79, 1.86, y), jag: .003, lift: .0012, pig: 1 } } };

// vráti { pos, nor, uv, idx, w } – nové vrcholy účesu; cap = má šiltovku (vlasy sa pod ňu zmestia)
export function hairMesh(G, n, cap) {
  const f = G.who === "f", H = STYLE[G.who][n], Q = skull(G), [, cy, cz] = Q.C, pos = [], nor = [], uv = [], idx = [], bw = []; if (!H) return null; const NA = 160, NK = H.end ? 40 : 28, L = LINE[G.who];
  const grid = (A, K, fn, uvf, closeA, flip, keep) => { const b = pos.length / 3, W = A + 1, g = []; for (let k = 0; k <= K; k++) for (let a = 0; a <= A; a++) g.push(fn(a, k));
    for (let k = 0; k <= K; k++) for (let a = 0; a <= A; a++) { const p = g[k * W + a], l = g[k * W + (a ? a - 1 : closeA ? A - 1 : 0)], r = g[k * W + (a < A ? a + 1 : closeA ? 1 : A)], u = g[Math.max(0, k - 1) * W + a], d = g[Math.min(K, k + 1) * W + a]; let x = (r[1] - l[1]) * (d[2] - u[2]) - (r[2] - l[2]) * (d[1] - u[1]), y = (r[2] - l[2]) * (d[0] - u[0]) - (r[0] - l[0]) * (d[2] - u[2]), z = (r[0] - l[0]) * (d[1] - u[1]) - (r[1] - l[1]) * (d[0] - u[0]); const s = (flip ? 1 : -1) / (Math.hypot(x, y, z) || 1); x *= s; y *= s; z *= s;
      if (Math.hypot(x, y, z) < .5) { y = 1; x = z = 0 } pos.push(p[0], p[1], p[2]); nor.push(x, y, z); const q = uvf(p, a / A, k / K); uv.push((UVR[0] + Math.max(0, Math.min(1, q[0])) * UVR[2]) / 1024, (UVR[1] + Math.max(0, Math.min(1, q[1])) * UVR[3]) / 1536); bw.push(p[1]) }
    for (let k = 0; k < K; k++) for (let a = 0; a < A; a++) { if (keep && !keep(a, k)) continue; const i = b + k * W + a; flip ? idx.push(i, i + 1, i + W, i + 1, i + W + 1, i + W) : idx.push(i, i + W, i + 1, i + 1, i + W, i + W + 1) } };
  const fold = x => { x = ((x % 2) + 2) % 2; return x > 1 ? 2 - x : x };
  // uhol od temena, kde povrch lebky klesne na výšku y
  const polar = (a, y) => { let lo = .1, hi = PI * .84; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (cy + Q.r(a, m) * Math.cos(m) > y) lo = m; else hi = m } return lo };
  if (n !== 1 || f) {
    const col = []; for (let i = 0; i <= NA; i++) { const a = (i % NA) / NA * 2 * PI - PI, aa = Math.abs(a); let y = line(L, a) - (H.low || 0) * ss(.9, 2.2, aa); const jg = H.jag * (.55 * noise(i * .9 % (NA * .9) + 3) + .45 * hash(i % NA + 5)); let e = 0; if (H.end) { e = ss(H.end.from - H.end.w, H.end.from + H.end.w * .35, aa); if (H.fringe) y -= .034 * ss(46 * D, 30 * D, aa) } y += jg; col.push({ a, aa, e, pe: polar(a, y), y }) }
    const eq = i => col[i % NA], pt = (i, k0) => { const c = eq(i), a = c.a, k = k0 / NK, E = H.end && c.e > 0 ? H.end : null, ks = E ? mix(1, .5, ss(0, .25, c.e)) : 1; let q, r, x, y, z, hang = 0;
      const base = (q, kk) => { let r = Q.r(a, q), yy = cy + r * Math.cos(q), xx = Math.sin(a) * Math.sin(q) * r, T = H.t(a, yy, kk, xx); const sw = H.end && !H.fringe ? ss(60 * D, 35 * D, Math.abs(a)) : 0; T *= ss(0, mix(.1, .5, sw), 1 - kk) * .92 + .08; const st = noise(a * 26 + yy * 5) + .6 * noise(a * 61 + yy * 9 + 7); T += H.lift * st * ss(0, .2, kk); if (H.curl) T += H.curl * (noise(a * 9 * Math.sin(q) + 40 * noise(yy * 26)) + noise(yy * 95 + noise(a * 12) * 3) + .4 * noise(a * 40 + yy * 170)) * ss(0, .12, 1 - kk) * .7; let R = r + Math.max(.0012, T); if (cap) R = Math.min(R, r + Q.cap(a, q)); return R };
      const qE = c.pe; if (!E || k <= ks) { const kk = E ? k / ks : k, qm = E ? Math.min(qE, polar(a, 1.765)) : qE, qq = kk * mix(qE, qm, E ? ss(0, .25, c.e) : 0); q = Math.max(.0001, qq); r = base(q, E ? kk * (1 - ss(0, .3, c.e)) : kk) }
      if (E && k > ks) { q = mix(qE, Math.min(qE, polar(a, 1.765)), ss(0, .25, c.e)); r = base(q, 1 - ss(0, .3, c.e)); const h = (k - ks) / (1 - ks), y0 = cy + r * Math.cos(q), rh = r * Math.sin(q), bk = ss(95 * D, 150 * D, c.aa), ye = mix(E.y, E.yb || E.y, bk) + H.jag * (noise(i * .7) + .6 * hash(i)) * .8, Y1 = mix(c.y, ye, c.e), R1 = mix(E.r, E.rb, bk), hh = h; y = mix(y0, Y1, hh); const wv = .004 * Math.sin(a * 13 + 2 * noise(a * 4)) * hh + H.lift * 1.6 * (noise(a * 26 + 9) + .5 * noise(a * 58)) + (H.curl ? H.curl * (noise(y * 85 + noise(a * 10) * 3) + noise(a * 14 + y * 30)) : 0), sk = y > 1.655 ? Q.r(a, polar(a, y)) * Math.sin(polar(a, y)) + .006 : 0, Rm = Math.max(sk, mix(rh, mix(rh, R1, c.e), ss(0, 1, hh))) + wv * ss(0, .2, hh) + (H.fringe ? .006 * Math.sin(hh * PI) : 0) - (n === 3 && f ? .012 * ss(.75, 1, hh) : 0);
        return [Math.sin(a) * Rm, y, cz + Math.cos(a) * Rm - .0 * hh] }
      return [Math.sin(a) * Math.sin(q) * r, cy + Math.cos(q) * r, cz + Math.cos(a) * Math.sin(q) * r] };
    const T = H.tight || 1, F = H.flow, uvf = (p, a, k) => { const X = p[0], Y = p[1] - cy, Z = p[2] - cz; if (F === "r" || F === "c") return [fold(a * 4 * T), k * .95 / T]; if (F === "b" || F === "p") { const u = Math.atan2(X, Y + .15); return [fold(u / PI * 3 + 10), fold((Z + .12) / .26 + 10)] }
      { const x0 = F === 's' ? .034 : 0, z0 = F === 's' ? -.02 : -.045, u = Math.atan2(X - x0, Z - z0); return [fold(u / PI * 2 + 10), Math.min(1, Math.hypot(X - x0, Z - z0, Y - .08) / .2)] } };
    grid(NA, NK, pt, uvf, true, false);
  }
  const ball = (x, y, z, r, sy = 1) => grid(28, 16, (a, k) => { const t = a / 28 * 2 * PI, q = k / 16 * PI, sw = 1 + .05 * Math.sin(3 * t + q * 5) + .03 * noise(a % 28 * 1.3 + k * .4); return [x + Math.sin(t) * Math.sin(q) * r * sw, y + Math.cos(q) * r * sy * sw, z + Math.cos(t) * Math.sin(q) * r * sw] }, (p, a, k) => [fold(a * 1.5 + k * 1.1), k * .5], true, false);
  if (H.bun && !(cap && !f)) ball(...H.bun, .88); else if (H.bun) ball(0, 1.735, -.07, .027, .9);   // pod mužskou šiltovkou je drdol nízko na zátylku
  if (H.pig) for (const s of [-1, 1]) { const A = [[.079, 1.735, -.004], [.094, 1.72, -.012], [.101, 1.66, -.012], [.1, 1.59, .0], [.098, 1.53, .014], [.096, 1.50, .02]], N = 34; grid(14, N, (a, k) => { const u = k / N * (A.length - 1), i = Math.min(A.length - 2, u | 0), v = u - i, c = A[i].map((q, j) => mix(q, A[i + 1][j], v)), t = a / 14 * 2 * PI, h = k / N, r = (.0145 * ss(-.05, .12, h) * (1 - .55 * ss(.8, 1, h)) + (h < .92 ? .0042 * Math.abs(Math.sin(h * 30 + (Math.cos(t) > 0 ? 0 : PI / 2))) : 0)) * (h > .985 ? .15 : 1); return [s * c[0] + Math.sin(t) * r, c[1], c[2] + Math.cos(t) * r] }, (p, a, k) => [fold(a * .7 + k * 3), k], true, false) }
  return { pos, nor, uv, idx, bw, hd: Q.hd, tail: !!H.tail };
}

// --- figúry: násobky polomerov. to = trup [šírka, vpredu, vzadu] pri hrudi, páse a bokoch; belly = vyklenutie brucha (m); arm/leg = [hore, dolu]; neck, cheek
const FIG = {
  m: [0, { chest: [.92, .9, .92], waist: [.88, .84, .92], hip: [.92, .9, .9], belly: 0, arm: [.8, .86], leg: [.83, .88], neck: .9, cheek: -.004 }, { chest: [1.12, 1.2, 1.12], waist: [.98, .98, 1], hip: [1.02, 1, 1.04], belly: 0, arm: [1.3, 1.2], leg: [1.14, 1.1], neck: 1.16, cheek: .002 }, { chest: [1.12, 1.14, 1.08], waist: [1.27, 1.2, 1.12], hip: [1.15, 1.1, 1.12], belly: .06, arm: [1.2, 1.1], leg: [1.16, 1.08], neck: 1.15, cheek: .008 }, { chest: [1.24, 1.3, 1.18], waist: [1.55, 1.42, 1.28], hip: [1.36, 1.25, 1.25], belly: .115, arm: [1.42, 1.22], leg: [1.36, 1.2], neck: 1.32, cheek: .016 }],
  f: [0, { chest: [.92, .9, .92], waist: [.9, .88, .93], hip: [.91, .9, .9], belly: 0, arm: [.82, .86], leg: [.83, .87], neck: .93, cheek: -.003 }, { chest: [1.1, 1.05, 1.1], waist: [1.02, 1, 1.02], hip: [1.02, 1, 1.03], belly: 0, arm: [1.28, 1.17], leg: [1.13, 1.1], neck: 1.1, cheek: 0 }, { chest: [1.14, 1.14, 1.1], waist: [1.3, 1.2, 1.15], hip: [1.17, 1.12, 1.15], belly: .045, arm: [1.24, 1.12], leg: [1.18, 1.1], neck: 1.12, cheek: .007 }, { chest: [1.3, 1.3, 1.22], waist: [1.62, 1.42, 1.32], hip: [1.4, 1.28, 1.3], belly: .09, arm: [1.52, 1.25], leg: [1.4, 1.22], neck: 1.25, cheek: .014 }] };
export const girth = (w, n) => FIG[w][n] ? (FIG[w][n].hip[0] + FIG[w][n].waist[0]) / 2 : 1;
const PLAY = .35;
const WELD = new WeakMap();
// g = sieť s polohami rovnakého poradia ako v modeli (telo, ruky, logo); vráti nové polohy
// play = postava pri údere: brucho sa v predklone stiahne, aby cez neprešli ruky s palicou
export function figure(G, g, P0, n, play) {
  let F = FIG[G.who][n]; if (!F) return P0; if (play) { const c = (v, k) => 1 + (v - 1) * k; F = { ...F, belly: F.belly * PLAY, waist: [c(F.waist[0], .8), c(F.waist[1], PLAY), F.waist[2]], chest: [c(F.chest[0], .9), c(F.chest[1], PLAY), F.chest[2]] } } const f = G.who === "f", P = P0.slice(), J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, B = nm => G.bones.find(b => b[0] === nm)[2], seg = {}; const kind = G.bones.map(([b]) => { const s = b.slice(-1); return /^(upperarm|lowerarm)/.test(b) ? "a" + s : /^(upperleg|lowerleg)/.test(b) ? "l" + s : /^(spine|root|clavicle|breast|pelvis)/.test(b) ? "t" : /^neck/.test(b) ? "n" : b === "head" ? "h" : "" });
  for (const s of "LR") { seg["a" + s] = [B("upperarm01." + s), B("lowerarm01." + s), B("wrist." + s)]; seg["l" + s] = [B("upperleg01." + s), B("lowerleg01." + s), B("foot." + s)] }
  const near = (Q, x, y, z) => { let o = null, bd = 9; for (let i = 0; i < 2; i++) { const a = Q[i], b = Q[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; let t = ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l; if (i) t = Math.max(0, t); else t = Math.min(1, t); const c = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], q = Math.hypot(x - c[0], y - c[1], z - c[2]); if (q < bd) { bd = q; o = [c, i + t] } } return o };
  const yW = f ? 1.17 : 1.14, yC = 1.40, yH = f ? .98 : .99, lv = (y, i) => y > yW ? mix(F.waist[i], F.chest[i], ss(yW, yC, y)) : mix(F.hip[i], F.waist[i], ss(yH - .04, yW, y));
  const uvs = g === G.body ? G.body.attributes.uv.array : null, U = i => uvs && uvs[i * 2] < 32767 && uvs[i * 2 + 1] > 21844 && uvs[i * 2 + 1] <= 32800;
  for (let i = 0; i < P.length / 3; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2]; if (y > 1.80) continue; let dx = 0, dy = 0, dz = 0; const K = {}; let sum = 0; for (let j = 0; j < 4; j++) { const w = W[i * 4 + j]; if (!w) continue; sum += w; const k = kind[J[i * 4 + j]]; if (k) K[k] = (K[k] || 0) + w } if (f && U(i)) { for (const k in K) delete K[k]; K.t = sum }   // sukňa sa rozširuje ako celok s bokmi
    for (const k in K) { const w = K[k] / sum; if (k === "t") { const zc = f ? .02 : .025, sx = (lv(y, 0) - 1) * (f && y < .98 ? mix(.45, 1, ss(.78, .98, y)) : 1), sz = lv(y, z > zc ? 1 : 2) - 1, nk = 1 - .75 * ss(1.46, 1.57, y), sh = 1 - ss(.13, .21, Math.abs(x)) * ss(1.38, 1.46, y); let bx = x * sx * nk * sh, bz = (z - zc) * sz * nk;
        if (F.belly) { const v = (y - (f ? 1.13 : 1.12)) / (y > 1.12 ? .15 : .10), c = Math.max(0, 1 - (x / .24) ** 2), h = F.belly * Math.exp(-v * v) * c * ss(.0, .07, z); bz += h; dy -= h * .12 * w } dx += bx * w; dz += bz * w }
      else if (k[0] === "a") { const [c, t] = near(seg[k], x, y, z), s = (t < 1 ? mix(F.arm[0], F.arm[1], ss(.55, 1.15, t)) : mix(F.arm[1], 1, ss(1.25, 1.8, t))) - 1, m = n === 2 ? 1 + .22 * Math.exp(-(((t - .42) / .22) ** 2)) : 1, q = s * m * ss(-.45, .12, t) + s * .45 * (1 - ss(-.45, .12, t)); dx += (x - c[0]) * q * w; dy += (y - c[1]) * q * w; dz += (z - c[2]) * q * w }
      else if (k[0] === "l") { const [c, t] = near(seg[k], x, y, z), s = (t < 1 ? mix(F.leg[0], F.leg[1], ss(.4, 1.1, t)) : mix(F.leg[1], 1 + (F.leg[1] - 1) * .3, ss(1.4, 1.95, t))) - 1, top = 1 - ss(.02, .3, t), hs = lv(Math.max(y, yH - .04), 0) - 1, bz = lv(Math.max(y, yH - .04), z > .02 ? 1 : 2) - 1, inn = x * c[0] < 0 || Math.abs(x) < Math.abs(c[0]) ? .55 : 1; dx += w * mix((x - c[0]) * s * inn, x * hs, top); dz += w * mix((z - c[2]) * s, (z - .02) * bz, top) }
      else if (k === "n" || k === "h") { const zc = f ? .012 : .02, s = (F.neck - 1) * (1 - ss(1.6, 1.68, y)) * mix(.55, 1, ss(1.5, 1.57, y)); dx += w * x * s; dz += w * (z - zc) * s; if (y > 1.58 && y < 1.75) { const my = f ? 1.687 : 1.6695, a = Math.abs(x), v = Math.exp(-(((y - my + .012) / .034) ** 2)), q = F.cheek * v * ss(.02, .058, a) * ss(-.03, .03, z) * (1 - ss(.09, .1, a)); dx += w * Math.sign(x) * q; const ch = Math.max(0, F.cheek) * Math.exp(-(((y - my + .062) / .02) ** 2)) * ss(.02, .06, z) * (1 - ss(.03, .07, a)); dy -= w * ch * .8; dz += w * ch * .25 } } }
    P[i * 3] = x + dx; P[i * 3 + 1] = y + dy; P[i * 3 + 2] = z + dz }
  return P;
}
// normály po zmene tvaru: k pôvodným sa pripočíta rozdiel plošných normál (švy ostanú hladké)
export function reNormal(g, P0, P, N0) {
  let M = WELD.get(g); const n = P0.length / 3, I = g.index.array; if (!M) { M = new Uint32Array(n); const H = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(P0[i * 3] * 2e4) + "," + Math.round(P0[i * 3 + 1] * 2e4) + "," + Math.round(P0[i * 3 + 2] * 2e4), q = H.get(k); if (q === undefined) { H.set(k, i); M[i] = i } else M[i] = q } WELD.set(g, M) }
  const acc = P => { const A = new Float32Array(n * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [M[I[t]], M[I[t + 1]], M[I[t + 2]]]) { A[i * 3] += x; A[i * 3 + 1] += y; A[i * 3 + 2] += z } } return A };
  const A = acc(P0), B = acc(P), N = N0.slice(); for (let i = 0; i < n; i++) { const o = i * 3; if (Math.abs(P[o] - P0[o]) + Math.abs(P[o + 1] - P0[o + 1]) + Math.abs(P[o + 2] - P0[o + 2]) < 1e-5) continue; const m = M[i] * 3, la = Math.hypot(A[m], A[m + 1], A[m + 2]) || 1, lb = Math.hypot(B[m], B[m + 1], B[m + 2]) || 1; const s = (A[m] * N0[o] + A[m + 1] * N0[o + 1] + A[m + 2] * N0[o + 2]) < 0 ? -1 : 1; let v = [0, 1, 2].map(j => N0[o + j] / 127 + s * (B[m + j] / lb - A[m + j] / la)); const l = Math.hypot(...v) || 1; for (let j = 0; j < 3; j++) N[o + j] = Math.round(v[j] / l * 127) }
  return N;
}
