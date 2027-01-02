// v667 (Martin 30.12.: „daj možnosť hrať aj bez šiltovky, zároveň možnosť zmeny typu vlasov“, „pridaj aj figúru chudý, svalnatý, tučný a obézny“):
// účesy a figúry vlastnej postavy. Účes = škrupina vlasov okolo lebky (stĺpce od temena po okraj), pripojí sa k sieti tela, takže má rovnakú textúru, tieň aj počet kreslení.
// Figúra = posun vrcholov tela, oblečenia a rúk okolo kostí; kosti a pohyby sa nemenia, úchop palice aj volantu ostáva.
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t, PI = Math.PI;
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }, noise = x => { const i = Math.floor(x), f = x - i; return mix(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1 };
export const HAIRS = { m: ["Krátke strapaté", "Nakrátko", "Ofina", "Do strany", "Husté kučery", "Kučeravé", "Polodlhé", "Dozadu", "Vyholená hlava", "Plešina"], f: ["Cop", "Drdol", "Dlhé rozpustené", "Mikádo", "Polovičný cop", "Vrkoč cez plece", "Dva copy", "Dlhé vlny"] };
export const FIGS = { m: ["Normálny", "Chudý", "Svalnatý", "", "Obézny", "Vyšportovaný"], f: ["Normálna", "Chudá", "Svalnatá", "", "Obézna", "Vyšportovaná"] }, FIGO = [1, 0, 2, 5, 4];   // v686 (Martin 30.12., obrázky „Select body type“ spredu a zozadu): päť typov, „tučný“ (3) sa zmenil na obézneho

// časti siete podľa textúry
const px = (G, i) => { const U = G.body.attributes.uv; return [U.getX(i) * 1024, U.getY(i) * 1536] };
export const isCap = (G, i) => { const [u, v] = px(G, i); return u > 511 && v > 511 && v < 768.5 };
export const isTail = (G, i) => { if (G.who !== "f") return false; const [u, v] = px(G, i); return u < 257 && v > 767 && v < 1025 };
export const isBand = (G, i) => { const [u, v] = px(G, i); return G.who === "f" && u > 645 && u < 682 && v > 410 && v < 511 };
export const isOldHair = (G, i) => { const [u, v] = px(G, i); return G.who === "m" && u > 511 && v > 1155 };

// polomer lebky a vnútra šiltovky v smeroch (uhol okolo hlavy × uhol od temena), raz na model
const SK = new WeakMap(), NT = 144, NP = 61;
export function skull(G) {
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
export const lineM = a => { a = Math.abs(a); return line(LINE.m, a > PI ? 2 * PI - a : a) };
const line = (T, a) => { a = Math.abs(a); for (let i = 1; i < T.length; i++) if (a <= T[i][0]) { const [x0, y0] = T[i - 1], [x1, y1] = T[i]; return mix(y0, y1, ss(x0, x1, a)) } return T[T.length - 1][1] };
const D = PI / 180, LINE = {   // uhol v stupňoch → výška
  m: [[0, 1.802], [30, 1.803], [44, 1.801], [51, 1.793], [57, 1.772], [62, 1.751], [67, 1.736], [71, 1.734], [75, 1.740], [80, 1.742], [87, 1.741], [92, 1.733], [97, 1.717], [104, 1.700], [116, 1.685], [145, 1.674], [180, 1.672]],
  f: [[0, 1.814], [25, 1.811], [45, 1.798], [58, 1.775], [68, 1.745], [75, 1.748], [82, 1.78], [98, 1.782], [107, 1.745], [125, 1.70], [180, 1.692]] };
for (const k in LINE) LINE[k] = LINE[k].map(([a, y]) => [a * D, y]);
// v668 (Martin 30.12., obrázok 15 účesov: „sprav to takto“): účes = tenká tmavá spodná vrstva + samostatné pramene (zužujúce sa pásiky s oblúkovým prierezom). Boky muža sú strihané do stratena – namaľované na koži (scalp).
// spodná vrstva: t hrúbka, end = dĺžka voľných vlasov { od uhla, výška konca, polomer dolu }, top = len vršok hlavy (boky sú namaľované), fade = [výška, kde vlasy miznú, kde sú plné]
const T0 = (lo, hi) => (a, y) => lo + (hi - lo) * ss(1.78, 1.86, y);
const FD = [1.742, 1.802];
const STYLE = {
  m: {
    0: { t: T0(.0016, .004), top: 1.79, fade: FD }, 1: { t: T0(.0012, .003), top: 1.80, fade: FD, buzz: 1 }, 2: { t: T0(.002, .006), top: 1.785, fade: [1.735, 1.775] }, 3: { t: T0(.0016, .005), top: 1.79, fade: FD }, 4: { t: T0(.004, .009), top: 1.79, fade: FD },
    5: { t: T0(.003, .007), top: 1.76, fade: [1.70, 1.738] }, 6: { t: T0(.003, .006), fade: [1.68, 1.70] }, 7: { t: T0(.0016, .004), top: 1.79, fade: FD }, 8: { none: 1 }, 9: { t: T0(.0016, .004), top: 1.79, fade: [1.685, 1.712] } } };
// v752 (Martin 2.1.: „pridaj do účesov aj plešinu“, fotka zozadu): holé miesto na temene, okolo neho vlasy rednú; d = smer od stredu lebky; 1 = plné vlasy, 0 = holá koža
const BC = nrm0([0, .86, -.51]); function nrm0(a) { const l = Math.hypot(...a); return a.map(v => v / l) }
export const bald = d => { const c = d[0] * BC[0] + d[1] * BC[1] + d[2] * BC[2], g = Math.acos(Math.max(-1, Math.min(1, c))) + .05 * Math.sin(Math.atan2(d[0], d[2]) * 3 + 1) + .03 * Math.sin(Math.atan2(d[0], d[2]) * 7), fw = ss(.45, .85, d[2] / (Math.hypot(d[0], d[2]) || 1)); return ss(.38, .86, g) * (1 - fw * (1 - .55 * ss(.38, .70, d[1]))) };
// ucho muža: body ušnice (vlasy ho plynule obkopujú, na ušnicu sa nemaľuje) – v691
export const earM = (x, y, z) => y < 1.7455 && y > 1.685 && z < .061 && (z > .037 || z > .014 && Math.abs(x) > .0790 - Math.max(0, 1.745 - y) * .3);
export const scalpC = [0, 1.765, .035];
// hustota vlasov na koži muža v bode (uhol, výška): ostrá línia nad čelom, dostratena nad ušami
export function density(n, a, y, cap) {   // cap = so šiltovkou: strih začína nižšie, aby spod nej bolo vidno vlasy
  const H = STYLE.m[n]; if (!H || H.none) return 0; const l = line(LINE.m, Math.abs(a)) + .0004 * (Math.sin(a * 41) + Math.sin(a * 97 + 1)), dc = cap ? Math.max(0, H.fade[0] - 1.692) : 0, lo = cap || H.buzz || n === 5 || n === 6 || n === 9 ? 0 : n === 2 ? .012 : .022, [f0, f1] = H.fade.map((v, i) => v - dc * (i ? 1.25 : 1) - lo * (i ? 1 : .7)), q = Math.max(-1, Math.min(1, (y - 1.765) / .093)), bl = n === 9 ? bald([Math.sin(a) * Math.sqrt(1 - q * q), q, Math.cos(a) * Math.sqrt(1 - q * q)]) : 1, fr = 1 - ss(50 * D, 60 * D, a = Math.abs(a)); return bl * ss(l - .003, l + .004, y) * mix(ss(f0 - .045 * ss(1.9, 2.8, a), f1 - .012 * ss(1.9, 2.8, a), y), 1, fr) }

const add3 = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];


// --- figúry: násobky polomerov. to = trup [šírka, vpredu, vzadu] pri hrudi, páse a bokoch; belly = vyklenutie brucha (m); arm/leg = [hore, dolu]; neck, cheek
const FIG = {
  m: [0, { chest: [.87, .85, .90], waist: [.84, .82, .91], hip: [.88, .87, .88], belly: 0, arm: [.72, .80], leg: [.79, .85], neck: .87, cheek: -.004, calf: -.06 },
    { chest: [1.19, 1.20, 1.18], waist: [1.13, 1.10, 1.12], hip: [1.15, 1.08, 1.14], belly: 0, arm: [1.56, 1.42], leg: [1.26, 1.18], neck: 1.27, cheek: .004, mus: 1, trap: .016, calf: .30, glu: .010 }, 0,
    { chest: [1.25, 1.27, 1.20], waist: [1.37, 1.32, 1.26], hip: [1.34, 1.26, 1.26], belly: .088, hem: .10, arm: [1.46, 1.36], leg: [1.38, 1.36], neck: 1.32, cheek: .016, calf: .07 },
    { chest: [1.07, 1.08, 1.06], waist: [.92, .92, .97], hip: [.97, .97, 1.03], belly: 0, arm: [1.20, 1.12], leg: [1.01, 1.02], neck: 1.07, cheek: .001, mus: .8, trap: .006, calf: .08, glu: .008 }],
  // v722 (Martin 30.12.: „žene nedávajme toľké bicáky“): štíhlejšie ruky, amus = svaly na rukách
  f: [0, { chest: [.90, .89, .91], waist: [.88, .86, .92], hip: [.89, .88, .88], belly: 0, arm: [.77, .83], leg: [.80, .85], neck: .92, cheek: -.003, calf: -.05 },
    { chest: [1.14, 1.08, 1.14], waist: [1.06, 1.03, 1.06], hip: [1.06, 1.03, 1.08], belly: 0, arm: [1.10, 1.08], amus: .35, leg: [1.20, 1.14], neck: 1.15, cheek: 0, mus: .9, trap: .009, calf: .22, glu: .008 }, 0,
    { chest: [1.3, 1.3, 1.22], waist: [1.48, 1.36, 1.28], hip: [1.38, 1.27, 1.28], belly: .078, hem: .06, arm: [1.24, 1.12], leg: [1.4, 1.22], neck: 1.25, cheek: .014, calf: .08 },
    { chest: [1.06, 1.03, 1.06], waist: [.95, .93, .97], hip: [1, .99, 1.04], belly: 0, arm: [.98, 1.0], amus: .35, leg: [1.08, 1.05], neck: 1.04, cheek: -.001, mus: 1, trap: .004, calf: .16, glu: .006 }] };
export const muscles = (w, n) => FIG[w][n] && FIG[w][n].mus ? n === 5 ? 1 : .62 : 0;
export const girth = (w, n) => FIG[w][n] ? (FIG[w][n].hip[0] + FIG[w][n].waist[0]) / 2 : 1;
// v683 (Martin 30.12.: „zápästia má príliš úzke v pomere s predlaktím“): predlaktie sa k zápästiu zužuje miernejšie, podľa figúry; rovnako sa rozšíri rukavica aj hodinky
export function wrists(G, A, n) { const P = A.array, a1 = FIG[G.who][n] ? FIG[G.who][n].arm[1] : 1, w = (G.who === "f" ? 1.12 : 1.18) * (1 + (a1 - 1) * .75) - 1, sg = ["L", "R"].map(s => { const B = m => G.bones.find(b => b[0] === m + s)[2], a = B("lowerarm01."), b = B("wrist."), d = b.map((v, j) => v - a[j]), l = Math.hypot(...d); return { a, l, d: d.map(v => v / l) } });
  for (let i = 0; i < P.length; i += 3) { const s = sg[P[i] > 0 ? 0 : 1], q = [P[i] - s.a[0], P[i + 1] - s.a[1], P[i + 2] - s.a[2]], t = q[0] * s.d[0] + q[1] * s.d[1] + q[2] * s.d[2], u = t / s.l; if (u < .5 || u > 1.2) continue; const r = q.map((v, j) => v - s.d[j] * t); if (Math.hypot(...r) > .09) continue; const k = w * ss(.52, .9, u) * (1 - ss(.97, 1.18, u)); for (let j = 0; j < 3; j++) P[i + j] += r[j] * k } return A }
const PLAY = .35;
const WELD = new WeakMap();
// v693 (Martin 30.12.: „keď tancoval a dvihol dohora ruky, mal v podpazušiach diery“): v podpazuší sa stretá posun trupu a ruky; zmena tvaru sa tam vyhladí, aby sa látka pri zdvihnutých rukách nepokrčila dovnútra
const PIT = new WeakMap();
const pit = (g, hem) => { let M = PIT.get(g); if (!M) { const Q = g.attributes.position.array, I = g.index.array, H = new Map(), id = new Int32Array(Q.length / 3).fill(-1), wt = [], nb = []; const dm = i => Math.hypot(Math.abs(Q[i * 3]) - .175, (Q[i * 3 + 1] - 1.38) * .9, Q[i * 3 + 2] * .75), X = hem, w = i => (1 - ss(.045, .125, dm(i))) * (1 - ss(X - .035, X - .004, Math.abs(Q[i * 3])));
    const at = i => { if (id[i] >= 0) return id[i]; const k = [0, 1, 2].map(j => Math.round(Q[i * 3 + j] * 2e4)).join(); let q = H.get(k); if (q === undefined) { q = wt.length; H.set(k, q); wt.push(w(i)); nb.push(new Set()) } return id[i] = q };
    for (let t = 0; t < I.length; t += 3) { if (!(w(I[t]) > 0 || w(I[t + 1]) > 0 || w(I[t + 2]) > 0)) continue; const v = [at(I[t]), at(I[t + 1]), at(I[t + 2])]; for (let j = 0; j < 3; j++) { nb[v[j]].add(v[(j + 1) % 3]); nb[v[j]].add(v[(j + 2) % 3]) } }
    PIT.set(g, M = { id, wt, nb: nb.map(s => [...s]) }) } return M };
// váhy kostí v podpazuší sa plynule prelejú z trupu do ruky (raz pre každý model hneď po načítaní)
export function pitWeights(g, hem) {   // hem = |x| začiatku lemu rukáva (lem má dve vrstvy, tie sa nesmú pohnúť rôzne)
  const M = pit(g, hem), n = M.wt.length, J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, one = W instanceof Float32Array ? 1 : W instanceof Uint16Array ? 65535 : 255, B = [], sl = new Map(); for (let i = 0; i < M.id.length; i++) if (M.id[i] >= 0) for (let j = 0; j < 4; j++) if (W[i * 4 + j] && !sl.has(J[i * 4 + j])) { sl.set(J[i * 4 + j], B.length); B.push(J[i * 4 + j]) }
  const m = B.length; let D = new Float32Array(n * m); const set = new Uint8Array(n); for (let i = 0; i < M.id.length; i++) { const q = M.id[i]; if (q < 0 || set[q]) continue; set[q] = 1; for (let j = 0; j < 4; j++) if (W[i * 4 + j]) D[q * m + sl.get(J[i * 4 + j])] += W[i * 4 + j] / one }
  for (let k = 0; k < PITN; k++) { const E = D.slice(); for (let i = 0; i < n; i++) { const w = M.wt[i]; if (!w) continue; const q = M.nb[i]; for (let j = 0; j < m; j++) { let s = 0; for (const u of q) s += D[u * m + j]; E[i * m + j] += (s / q.length - D[i * m + j]) * w * .8 } } D = E }
  for (let i = 0; i < M.id.length; i++) { const q = M.id[i]; if (q < 0 || !M.wt[q]) continue; const V = [...D.subarray(q * m, q * m + m)].map((v, j) => [v, B[j]]).sort((a, b) => b[0] - a[0]).slice(0, 4), t = V.reduce((a, v) => a + v[0], 0); let left = one; V.forEach((v, j) => { J[i * 4 + j] = v[1]; const x = one === 1 ? v[0] / t : Math.round(v[0] / t * one); W[i * 4 + j] = x; left -= x }); W[i * 4] += left } }
const PITN = 30;
// pokojová poloha (podľa nej sa kreslia farebné diely a vzory): v záhybe podpazušia sa vyrovná, inak by mal okraj dielu zuby
export function pitRest(g, A) {
  const M = pit(g), n = M.wt.length, act = []; let D = new Float32Array(n * 3); for (let i = 0; i < M.id.length; i++) if (M.id[i] >= 0) for (let j = 0; j < 3; j++) D[M.id[i] * 3 + j] = A[i * 3 + j]; for (let i = 0; i < n; i++) if (M.wt[i]) act.push(i);
  for (let k = 0; k < 200; k++) for (const i of act) { const q = M.nb[i], w = Math.min(1, M.wt[i] * 3); for (let j = 0; j < 3; j++) { let s = 0; for (const u of q) s += D[u * 3 + j]; D[i * 3 + j] += (s / q.length - D[i * 3 + j]) * w } }
  for (let i = 0; i < M.id.length; i++) { const q = M.id[i]; if (q >= 0 && M.wt[q]) for (let j = 0; j < 3; j++) A[i * 3 + j] = D[q * 3 + j] } }
// normály v podpazuší: po zmene tvaru by ostali tmavé fľaky
export function pitNormals(g, N) {
  const M = pit(g), n = M.wt.length; let D = new Float32Array(n * 3); const nz = i => { const l = Math.hypot(D[i], D[i + 1], D[i + 2]) || 1; D[i] /= l; D[i + 1] /= l; D[i + 2] /= l }; for (let i = 0; i < M.id.length; i++) if (M.id[i] >= 0) for (let j = 0; j < 3; j++) D[M.id[i] * 3 + j] += N[i * 3 + j]; for (let i = 0; i < n; i++) nz(i * 3);
  for (let k = 0; k < 40; k++) { const E = D.slice(); for (let i = 0; i < n; i++) { const w = M.wt[i]; if (!w) continue; const q = M.nb[i]; for (let j = 0; j < 3; j++) { let s = 0; for (const u of q) s += D[u * 3 + j]; E[i * 3 + j] += (s / q.length - D[i * 3 + j]) * w * .8 } } D = E }
  for (let i = 0; i < n; i++) nz(i * 3); for (let i = 0; i < M.id.length; i++) { const q = M.id[i]; if (q < 0 || !M.wt[q]) continue; const k = Math.min(1, M.wt[q] * 2.5); for (let j = 0; j < 3; j++) N[i * 3 + j] = Math.round(N[i * 3 + j] * (1 - k) + D[q * 3 + j] * 127 * k) } }
function pits(g, P0, P) { const M = pit(g);
  const n = M.wt.length; let D = new Float32Array(n * 3); for (let i = 0; i < M.id.length; i++) if (M.id[i] >= 0) for (let j = 0; j < 3; j++) D[M.id[i] * 3 + j] = P[i * 3 + j] - P0[i * 3 + j];
  for (let k = 0; k < 110; k++) { if (k === 80) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) D[i * 3 + j] *= 1 - .8 * ss(.35, 1, M.wt[i]); const E = D.slice(); for (let i = 0; i < n; i++) { const w = M.wt[i]; if (!w) continue; const q = M.nb[i]; for (let j = 0; j < 3; j++) { let s = 0; for (const u of q) s += D[u * 3 + j]; E[i * 3 + j] += (s / q.length - D[i * 3 + j]) * w * .8 } } D = E }
  for (let i = 0; i < M.id.length; i++) if (M.id[i] >= 0 && M.wt[M.id[i]]) for (let j = 0; j < 3; j++) P[i * 3 + j] = P0[i * 3 + j] + D[M.id[i] * 3 + j]; return P }
// g = sieť s polohami rovnakého poradia ako v modeli (telo, ruky, logo); vráti nové polohy
// play = postava pri údere: brucho sa v predklone stiahne, aby cez neprešli ruky s palicou
export function figure(G, g, P0, n, play) {
  let F = FIG[G.who][n]; if (!F) return P0; if (play) { const c = (v, k) => 1 + (v - 1) * k; F = { ...F, belly: F.belly * PLAY, waist: [c(F.waist[0], .8), c(F.waist[1], PLAY), F.waist[2]], chest: [c(F.chest[0], .9), c(F.chest[1], PLAY), F.chest[2]] } } const f = G.who === "f", P = P0.slice(), J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, B = nm => G.bones.find(b => b[0] === nm)[2], seg = {}; const kind = G.bones.map(([b]) => { const s = b.slice(-1); return /^(upperarm|lowerarm)/.test(b) ? "a" + s : /^(upperleg|lowerleg)/.test(b) ? "l" + s : /^(spine|root|clavicle|breast|pelvis)/.test(b) ? "t" : /^neck/.test(b) ? "n" : b === "head" ? "h" : "" });
  for (const s of "LR") { seg["a" + s] = [B("upperarm01." + s), B("lowerarm01." + s), B("wrist." + s)]; seg["l" + s] = [B("upperleg01." + s), B("lowerleg01." + s), B("foot." + s)] }
  // najbližšie miesto na kosti; pri lakti a kolene sa dve kosti plynule zmiešajú, aby na koži nebola čiara (v691)
  const near = (Q, x, y, z) => { const R = [0, 1].map(i => { const a = Q[i], b = Q[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; let t = ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l; t = i ? Math.max(0, t) : Math.min(1, t); const c = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]; return [c, i + t, Math.hypot(x - c[0], y - c[1], z - c[2])] }), k = ss(-.014, .014, R[0][2] - R[1][2]); return [R[0][0].map((v, j) => mix(v, R[1][0][j], k)), mix(R[0][1], R[1][1], k)] };
  const yW = f ? 1.17 : 1.14, yC = 1.40, yH = f ? .98 : .99, lv = (y, i) => y > yW ? mix(F.waist[i], F.chest[i], ss(yW, yC, y)) : mix(F.hip[i], F.waist[i], ss(yH - .04, yW, y));
  const uvs = g === G.body ? G.body.attributes.uv.array : null, U = i => uvs && uvs[i * 2] < 32800 && P0[i * 3 + 1] < 1.3 && uvs[i * 2 + 1] > 21844 && uvs[i * 2 + 1] <= 32800;
  for (let i = 0; i < P.length / 3; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2]; if (y > 1.80) continue; let dx = 0, dy = 0, dz = 0; const K = {}; let sum = 0; for (let j = 0; j < 4; j++) { const w = W[i * 4 + j]; if (!w) continue; sum += w; const k = kind[J[i * 4 + j]]; if (k) K[k] = (K[k] || 0) + w } if (f && U(i)) { for (const k in K) delete K[k]; K.t = sum }   // sukňa sa rozširuje ako celok s bokmi
    for (const k in K) { const w = K[k] / sum; if (k === "t") { const zc = f ? .02 : .025, sx = (lv(y, 0) - 1 - (F.hem || 0) * Math.exp(-(((y - 1.055) / .04) ** 2))) * (f && y < .98 ? mix(.45, 1, ss(.78, .98, y)) : 1), sz = lv(y, z > zc ? 1 : 2) - 1 - (F.hem || 0) * .8 * Math.exp(-(((y - 1.055) / .04) ** 2)), nk = 1 - .75 * ss(1.46, 1.57, y), sh = 1 - ss(.13, .21, Math.abs(x)) * ss(1.38, 1.46, y); let bx = x * sx * nk * sh, bz = (z - zc) * sz * nk;
        if (F.belly) { const v = (y - 1.15) / (y > 1.15 ? .15 : .092), c = Math.max(0, 1 - (x / .24) ** 2), h = F.belly * Math.exp(-v * v) * c * ss(.0, .07, z); bz += h; dy -= h * .12 * w } if (F.trap) { dy += w * F.trap * ss(1.43, 1.50, y) * (1 - ss(1.56, 1.60, y)) * ss(.025, .06, Math.abs(x)) * (1 - ss(.10, .17, Math.abs(x))); const v = F.mus * .004 * Math.exp(-(((y - 1.33) / .07) ** 2)) * ss(.07, .13, Math.abs(x)); bx += Math.sign(x) * v } dx += bx * w; dz += bz * w }
      else if (k[0] === "a") { const [c, t] = near(seg[k], x, y, z), s = (t < 1 ? mix(F.arm[0], F.arm[1], ss(.55, 1.15, t)) : mix(F.arm[1], 1, ss(1.25, 1.8, t))) - 1, m = F.mus ? 1 + (F.amus ?? F.mus) * (.24 * Math.exp(-(((t - .50) / .20) ** 2)) * (.6 + .4 * Math.min(1, Math.abs(z - c[2]) / .03)) + .22 * Math.exp(-(((t - .10) / .16) ** 2)) + .20 * Math.exp(-(((t - 1.18) / .16) ** 2))) : 1, q = s * m * ss(-.45, .12, t) + s * .45 * (1 - ss(-.45, .12, t)); dx += (x - c[0]) * q * w; dy += (y - c[1]) * q * w; dz += (z - c[2]) * q * w }
      else if (k[0] === "l") { const [c, t] = near(seg[k], x, y, z), s = (t < 1 ? mix(F.leg[0], F.leg[1], ss(.4, 1.1, t)) : mix(F.leg[1], 1 + (F.leg[1] - 1) * .3, ss(1.4, 1.95, t))) - 1, top = 1 - ss(.02, .3, t), hs = lv(Math.max(y, yH - .04), 0) - 1, bz = lv(Math.max(y, yH - .04), z > .02 ? 1 : 2) - 1, inn = x * c[0] < 0 || Math.abs(x) < Math.abs(c[0]) ? .55 : 1; const bk = ss(.03, -.03, z - c[2]), cf = (F.calf || 0) * Math.exp(-(((t - 1.27) / (t < 1.27 ? .15 : .24)) ** 2)), qd = F.mus ? .07 * F.mus * Math.exp(-(((t - .62) / .22) ** 2)) * (1 - bk) : 0, u = cf * mix(.45, 1, bk) + qd; dx += w * (mix((x - c[0]) * s * inn, x * hs, top) + (x - c[0]) * u * .75); dz += w * (mix((z - c[2]) * s, (z - .02) * bz, top) + (z - c[2]) * u - (F.glu || 0) * bk * Math.exp(-(((t - .06) / .14) ** 2))) }
      else if (k === "n" || k === "h") { const zc = f ? .012 : .02, s = (F.neck - 1) * (1 - ss(1.6, 1.68, y)) * mix(.55, 1, ss(1.5, 1.57, y)) * (1 - .92 * ss(f ? 1.605 : 1.590, f ? 1.628 : 1.614, y) * ss(.050, .105, z)); /* v749 (Martin 2.1.: „tu bradu skráť“): hrubší krk neťahá bradu dopredu ani do šírky */ dx += w * x * s; dz += w * (z - zc) * s; if (y > 1.58 && y < 1.75) { const my = f ? 1.687 : 1.6695, a = Math.abs(x), v = Math.exp(-(((y - my + (f ? -.010 : .012)) / .034) ** 2)) * (f ? .75 : 1), q = F.cheek * v * ss(.02, .058, a) * ss(-.03, .03, z) * (1 - ss(.09, .1, a)); dx += w * Math.sign(x) * q; const ch = Math.max(0, F.cheek) * Math.exp(-(((y - my + .062) / .02) ** 2)) * ss(.02, .06, z) * (1 - ss(.03, .07, a)); dy -= w * ch * .30; dz += w * ch * .10 } } }
    P[i * 3] = x + dx; P[i * 3 + 1] = y + dy; P[i * 3 + 2] = z + dz }
  return g === G.body ? pits(g, P0, P) : P;
}
// normály po zmene tvaru: k pôvodným sa pripočíta rozdiel plošných normál (švy ostanú hladké)
export function reNormal(g, P0, P, N0) {
  let M = WELD.get(g); const n = P0.length / 3, I = g.index.array; if (!M) { M = new Uint32Array(n); const H = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(P0[i * 3] * 2e4) + "," + Math.round(P0[i * 3 + 1] * 2e4) + "," + Math.round(P0[i * 3 + 2] * 2e4), q = H.get(k); if (q === undefined) { H.set(k, i); M[i] = i } else M[i] = q } WELD.set(g, M) }
  const acc = P => { const A = new Float32Array(n * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [M[I[t]], M[I[t + 1]], M[I[t + 2]]]) { A[i * 3] += x; A[i * 3 + 1] += y; A[i * 3 + 2] += z } } return A };
  const A = acc(P0), B = acc(P), N = N0.slice(); for (let i = 0; i < n; i++) { const o = i * 3; if (Math.abs(P[o] - P0[o]) + Math.abs(P[o + 1] - P0[o + 1]) + Math.abs(P[o + 2] - P0[o + 2]) < 1e-5) continue; const m = M[i] * 3, la = Math.hypot(A[m], A[m + 1], A[m + 2]) || 1, lb = Math.hypot(B[m], B[m + 1], B[m + 2]) || 1; const s = (A[m] * N0[o] + A[m + 1] * N0[o + 1] + A[m + 2] * N0[o + 2]) < 0 ? -1 : 1; let v = [0, 1, 2].map(j => N0[o + j] / 127 + s * (B[m + j] / lb - A[m + j] / la)); const l = Math.hypot(...v) || 1; for (let j = 0; j < 3; j++) N[o + j] = Math.round(v[j] / l * 127) }
  return N;
}
