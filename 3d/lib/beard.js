// v670 (Martin 30.12., obrázok s 8 bradami: „uprav tie brady podľa tohto, potrp si na detailoch“): fúzy a brady golfistu zo skutočných chĺpkov.
// Tvary sú odmerané z obrázka na povrch tváre: poloha = uhol th od stredu tváre (stupne, os z = .06) a výška y (m) v modeli.
// Krátke strnisko sú jemné ťahy v textúre, dlhšie chĺpky samostatná sieť (idú s kosťou hlavy). Tvár v golfer.bin je hladká (cista.py).
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t;
const pl = T => x => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, b] = T[i - 1], [c, d] = T[i], t = Math.max(0, Math.min(1, (x - a) / (c - a))); return b + (d - b) * t };
const noise = (x, y, z) => Math.sin(x * 1.7 + 2.1 * Math.sin(y * 1.3)) * .5 + Math.sin(y * 2.3 + z * 1.9 + 1.7 * Math.sin(x * .9)) * .5;
const cheek = pl([[0, 1.692], [9, 1.691], [17, 1.6845], [23, 1.679], [29, 1.6785], [37, 1.683], [46, 1.690], [57, 1.6975], [65, 1.7045], [71, 1.714], [74.5, 1.728], [77, 1.752], [78.5, 1.785]]);   // horný okraj plnej brady
const strap = pl([[0, 1.6475], [7, 1.6465], [13, 1.6462], [18, 1.6495], [24, 1.655], [34, 1.666], [43, 1.6745], [52, 1.683], [62, 1.693], [69, 1.704], [73.5, 1.716], [76, 1.730], [78, 1.752], [79.5, 1.785]]);   // krátka brada len po sánke
const low = pl([[0, 1.606], [30, 1.607], [50, 1.612], [70, 1.622], [82, 1.636], [92, 1.655]]);   // spodný okraj na krku
const upLip = pl([[0, 1.6785], [4, 1.6790], [10, 1.6755], [17, 1.6700]]), loLip = pl([[0, 1.6612], [8, 1.6622], [17, 1.6680]]);
const mTop = pl([[0, 1.6868], [3, 1.6888], [8, 1.6882], [13, 1.6852], [17.5, 1.6795], [21, 1.6735], [24, 1.6665]]), mBot = pl([[0, 1.6785], [4, 1.6782], [10, 1.6748], [16, 1.6712], [21, 1.6672], [24, 1.6665]]);   // fúzy
// časti: 1 = vnútri, plynulý okraj
const lips = (t, y) => t > 19 ? 0 : (1 - ss(17, 19, t)) * ss(-.0012, .0006, upLip(t) - y) * ss(-.0012, .0006, y - loLip(t));
const back = (t, y) => (1 - ss(85, 90.5, t - (1 - ss(1.655, 1.675, y)) * 3)) * (1 - ss(1.744, 1.768, y)), bottom = (t, y) => ss(0, .012, y - low(t));
const must = (t, y, e = .0016) => ss(-e * .4, e, mTop(t) - y) * ss(-e * .4, e, y - mBot(t)) * (1 - ss(22.6, 24.2, t)) * (1 - lips(t, y));
const full = (t, y, e) => ss(0, e * (.45 + .55 * ss(20, 45, t)), cheek(t) - y) * bottom(t, y) * back(t, y) * (1 - lips(t, y));
const bald = (t, y) => Math.exp(-(((t - 10) / 4.6) ** 2) - (((y - 1.6565) / .0048) ** 2));   // holé miesta pod kútikmi pier
const soulW = pl([[1.640, .5], [1.648, .72], [1.6545, 1], [1.6605, .62]]);
const soul = (t, y, w) => (1 - ss(.45, 1, t / (w * soulW(y)))) * ss(1.644, 1.648, y) * (1 - ss(1.6600, 1.6622, y));
const chinTop = pl([[0, 1.6500], [5, 1.6480], [10, 1.6478], [16, 1.6520], [18, 1.6560]]);
const circle = (t, y) => { const out = 1 - ss(23.4, 25.6, t + (1 - ss(1.618, 1.640, y)) * 4), ring = ss(15.8, 17.6, t) * (1 - ss(1.670, 1.678, y)), chin = ss(-.0006, .0022, chinTop(t) - y); return Math.max(must(t, y), out * Math.max(ring, chin) * bottom(t, y), ss(-.0012, .0025, mix(1.6500, 1.6612, 1 - ss(1.5, 11, t)) - y) * (1 - ss(9, 12, t)) * ss(1.640, 1.646, y) * (.6 + .4 * (1 - ss(1.652, 1.660, y)))) * (1 - lips(t, y)) };
const jaw = (t, y) => Math.max(ss(0, .005, strap(t) - y + .0008) * bottom(t, y) * back(t, y), soul(t, y, 6.4)) * (1 - lips(t, y));
const nose = (t, y) => .82 + .18 * ss(1.5, 4, t) - 0 * y;   // ryha pod nosom je redšia

const lipCut = (t, y) => t > 17 ? 1 : .48 + .52 * ss(0, .0055, y - mBot(t));   // chĺpky pri pere sú kratšie
// štýl: tint = podklad farby v textúre, dots = krátke ťahy v textúre (hustota, dĺžka m), hair = [hustota chĺpkov na mm², dĺžka m, zdvih od kože, šírka m], tone = svetlosť
const soft = (t, y, e = .013) => full(t, y, e) * (1 - .55 * bald(t, y));
export const BEARDS = [
  { tint: (t, y) => .17 * soft(t, y) + .05 * must(t, y, .004), dots: (t, y) => .46 * soft(t, y, .016) * nose(t, y), dl: .0017, op: .66, tone: 1.1 },
  { tint: (t, y) => .075 * soft(t, y, .02), tone: .7, cool: 1 },
  { tint: (t, y) => Math.max(.88 * circle(t, y), .09 * soft(t, y, .02)), dots: (t, y) => circle(t, y), dl: .0024, hair: (t, y) => circle(t, y), n: .62, len: (t, y) => y > 1.668 ? .0054 * lipCut(t, y) : mix(.0085, .0058, ss(1.632, 1.655, y)), lift: .36, w: .00052, tone: .92 },
  { tint: (t, y) => .86 * full(t, y, .007) * (1 - .45 * bald(t, y)), dots: (t, y) => full(t, y, .011) * (1 - .3 * bald(t, y)), dl: .003, hair: (t, y) => full(t, y, .008) * (1 - .55 * bald(t, y)), n: .56, len: (t, y) => y > 1.668 && t < 25 ? .0070 * lipCut(t, y) : mix(.0135, .0068, ss(0, .040, y - 1.632)) * (1 - .35 * ss(60, 84, t)) * mix(.55, 1, ss(.001, .014, cheek(t) - y)), lift: .40, w: .00056, tone: 1.42 },
  { tint: (t, y) => Math.max(.88 * must(t, y), .085 * soft(t, y, .02)), dots: (t, y) => must(t, y), dl: .0024, hair: (t, y) => must(t, y), n: .95, len: (t, y) => mix(.0058, .0070, ss(4, 16, t)) * lipCut(t, y), lift: .40, w: .00054, tone: .95 },
  { tint: (t, y) => Math.max(.72 * must(t, y), .20 * soft(t, y)), dots: (t, y) => Math.max(must(t, y), .5 * soft(t, y, .015)), dl: .0020, op: .68, hair: (t, y) => Math.max(must(t, y) * nose(t, y), .12 * soft(t, y, .012), .55 * soul(t, y, 6)), n: .70, len: (t, y) => must(t, y) > .3 ? .0054 * lipCut(t, y) : .0026, lift: .34, w: .00046, tone: 1.1 },
  { tint: (t, y) => Math.max(.27 * soft(t, y, .012), .36 * must(t, y, .003)), dots: (t, y) => .66 * soft(t, y, .014) * nose(t, y), dl: .0023, op: .74, hair: (t, y) => .27 * soft(t, y, .012) * nose(t, y), n: .70, len: (t, y) => must(t, y) > .3 ? .0040 : .0031, lift: .30, w: .00038, tone: 1.25 },
  { tint: (t, y) => Math.max(.82 * jaw(t, y), .10 * must(t, y, .004), .06 * soft(t, y, .02)), dots: (t, y) => Math.max(jaw(t, y), .10 * must(t, y, .004)), dl: .0026, hair: (t, y) => jaw(t, y), n: .60, len: (t, y) => mix(.0062, .0046, ss(1.63, 1.66, y)) * (1 - .25 * ss(60, 84, t)), lift: .34, w: .00048, tone: 1.02 }];

const TH = (x, z) => Math.abs(Math.atan2(x, z - .06)) * 180 / Math.PI;
// farba brady: z farby vlasov, o niečo teplejšia; svetlé vlasy majú bradu tmavšiu, aby ju bolo vidno na pleti
export function beardColor(hair, tone) { const c = hair || [70, 50, 34], l = c[0] * .3 + c[1] * .59 + c[2] * .11, d = ss(100, 210, l), up = 1 - ss(20, 60, l), k = tone * (1 - .34 * d); return c.map((v, j) => Math.min(235, (v * [1.02, 1.0 - .13 * d, .98 - .22 * d][j] + up * [17, 12, 9][j]) * k)) }

// body-y povrchu: rovnomerne po ploche trojuholníkov s hustotou dens(th, y) na mm²; cb(p, n, uv, J, tri, bary)
const TRI = new WeakMap();
function tris(G) { const g = G.body; let T = TRI.get(g); if (T) return T; const P = g.attributes.position, U = g.attributes.uv, I = g.index.array, R = {}, key = (x, y, z) => Math.round(Math.atan2(x, z - .06) * 20) + "," + Math.round(y * 400); T = [];
  const cand = []; for (let i = 0; i < I.length; i += 3) { let ok = 1; for (let k = 0; k < 3 && ok; k++) { const v = I[i + k], y = P.getY(v), z = P.getZ(v), u = U.getX(v), w = U.getY(v); if (y < 1.595 || y > 1.76 || z < .035 || u > .5 || (w > 1 / 3 && w < 2 / 3)) ok = 0 } if (ok) cand.push(I[i], I[i + 1], I[i + 2]) }
  const N = 6; for (let i = 0; i < cand.length; i += 3) for (let a = 0; a <= N; a++) for (let b = 0; a + b <= N; b++) { const w = [a / N, b / N, (N - a - b) / N], p = [0, 1, 2].map(j => w[0] * P.array[cand[i] * 3 + j] + w[1] * P.array[cand[i + 1] * 3 + j] + w[2] * P.array[cand[i + 2] * 3 + j]), k = key(...p), r = Math.hypot(p[0], p[2] - .06); if (!(R[k] > r)) R[k] = r }
  for (let i = 0; i < cand.length; i += 3) { const V = [cand[i], cand[i + 1], cand[i + 2]], p = V.map(v => [P.getX(v), P.getY(v), P.getZ(v)]), c = [0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j]) / 3), r = Math.hypot(c[0], c[2] - .06); if (r < (R[key(...c)] || 0) - (c[1] < 1.64 ? .016 : .005)) continue;   // vnútro úst
    const e = p[1].map((v, j) => v - p[0][j]), f = p[2].map((v, j) => v - p[0][j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], ar = Math.hypot(...n) / 2; if (ar < 1e-9) continue; const uv = V.map(v => [U.getX(v) * 1024, U.getY(v) * 1536]); if (Math.hypot(uv[0][0] - uv[1][0], uv[0][1] - uv[1][1]) > 90) continue; T.push({ V, p, e, f, uv, ar: ar * 1e6 }) } TRI.set(g, T); return T }
function scatter(G, dens, rnd, cb) { const N = G.body.attributes.normal; let acc = 0; for (const t of tris(G)) { acc += t.ar * dens.max; while (acc > 0) { acc -= 1; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b } const p = [0, 1, 2].map(j => t.p[0][j] + t.e[j] * a + t.f[j] * b), q = TH(p[0], p[2]); if (rnd() > dens(q, p[1])) continue; const w = [1 - a - b, a, b]; let n = [0, 0, 0]; for (let k = 0; k < 3; k++) { n[0] += N.getX(t.V[k]) * w[k]; n[1] += N.getY(t.V[k]) * w[k]; n[2] += N.getZ(t.V[k]) * w[k] } cb(p, nrm(n), t, w, q) } } }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// smer rastu: fúzy od stredu do strán, brada nadol, na lícach mierne dopredu; susedné chĺpky držia spolu
function dir(p, n, t, rnd, k) { const s = p[0] < 0 ? -1 : 1, m = must(t, p[1], .004), nz = noise(p[0] * 420, p[1] * 420, p[2] * 420); let d = [s * m * (.25 + 1.05 * ss(1, 9, t) - .45 * ss(16, 23, t)) - s * (1 - m) * .30 * ss(14, 30, t) * (1 - ss(1.64, 1.66, p[1])), -1 + m * .30, (1 - m) * .22 * ss(45, 75, t)]; const c = crs(n, d), a = nz * .30 * k + (rnd() - .5) * .75 * k; d = d.map((v, j) => v + c[j] * a); const q = dot(d, n); return nrm(d.map((v, j) => v - n[j] * q)) }

// textúra: podklad + krátke ťahy; SK = násobok pleti, ctx = plátno textúry (k = mierka), px(fn) = prechod po bodoch tváre s polohou
export function paintBeard(G, st, hair, SK, ctx, k, px) {
  const S = BEARDS[st], C = beardColor(hair, S.tone), D = S.cool ? C.map((v, j) => v * [.9, 1.05, 1.2][j]) : C.map((v, j) => v * .72 * (.55 + .45 * Math.min(1, SK[j]))); let s = 77; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  px((a, i, Q) => { const t = TH(Q[0], Q[2]); if (t > 95 || Q[1] < 1.6 || Q[1] > 1.76 || Q[2] < .035) return; const m = S.tint(t, Q[1]) * (.93 + .14 * rnd()); if (m > .004) for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + D[j] * m });
  if (!S.dots) return; ctx.save(); ctx.lineCap = "round"; const dn = (t, y) => S.dots(t, y); dn.max = .95;
  scatter(G, dn, rnd, (p, n, T, w, t) => { const d = dir(p, n, t, rnd, 1.25), L = S.dl * (.6 + .8 * rnd()), ee = dot(T.e, T.e), ff = dot(T.f, T.f), ef = dot(T.e, T.f), de = dot(d, T.e), df = dot(d, T.f), q = ee * ff - ef * ef, a = (de * ff - df * ef) / q * L, b = (df * ee - de * ef) / q * L, uv = [0, 1].map(j => T.uv[0][j] * w[0] + T.uv[1][j] * w[1] + T.uv[2][j] * w[2]), du = [0, 1].map(j => (T.uv[1][j] - T.uv[0][j]) * a + (T.uv[2][j] - T.uv[0][j]) * b); if (Math.hypot(du[0], du[1]) > 16) return;
    const v = .5 + .75 * rnd(); const ql = Math.min(1, Math.hypot(du[0], du[1]) / (L * 1700)); ctx.strokeStyle = `rgba(${C.map(c => Math.min(255, c * v) | 0).join()},${((.30 + .45 * rnd()) * ql * ql * (S.op || 1)).toFixed(3)})`; ctx.lineWidth = (.42 + .4 * rnd()) * (S.hw || 1) * k; ctx.beginPath(); ctx.moveTo(uv[0] * k, uv[1] * k); ctx.quadraticCurveTo((uv[0] + du[0] * .55 + (rnd() - .5) * .5) * k, (uv[1] + du[1] * .55) * k, (uv[0] + du[0]) * k, (uv[1] + du[1]) * k); ctx.stroke() }); ctx.restore();
}

// sieť chĺpkov: { pos, nor, col, idx, sm } (sm = posun pri úsmeve); lo = vozík a TV: menej a širších
export function beardHair(THREE, G, D, st, hair, lo) {
  const S = BEARDS[st]; if (!S || !S.hair) return null; const DP = (D || G.body).attributes.position, pos = [], nor = [], col = [], idx = [], sm = [], C = new THREE.Color(), B = beardColor(hair, S.tone); let s = 4211; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, sv = new Map(); if (G.smile) for (let i = 0; i < G.smile.id.length; i++) sv.set(G.smile.id[i], i * 3);
  const dn = (t, y) => S.hair(t, y); dn.max = S.n * (lo ? .3 : 1); const wk = lo ? 2.1 : 1, M = lo ? 2 : 3;
  scatter(G, dn, rnd, (p, n, T, w, t) => { const ed = S.hair(t, p[1]), d = dir(p, n, t, rnd, 1), L = S.len(t, p[1]) * (.62 + .6 * rnd()) * mix(.6, 1, ed), li = S.lift * (.55 + .9 * rnd()), sd0 = crs(d, n), ro = (rnd() - .5) * 1.7, sd = sd0.map((v, j) => v * Math.cos(ro) + n[j] * Math.sin(ro)), W = S.w * (.75 + .5 * rnd()) * wk, sh = .60 + 1.05 * rnd() * rnd() + .18 * noise(p[0] * 300, p[1] * 300, p[2] * 300), ti = 1 + .35 * rnd(), cv = (rnd() - .5) * .35, b = pos.length / 3, dv = [0, 0, 0]; if (D) { p = [0, 0, 0]; for (let k = 0; k < 3; k++) { p[0] += DP.getX(T.V[k]) * w[k]; p[1] += DP.getY(T.V[k]) * w[k]; p[2] += DP.getZ(T.V[k]) * w[k] } }
    for (let k = 0; k < 3; k++) { const q = sv.get(T.V[k]); if (q != null) for (let j = 0; j < 3; j++) dv[j] += G.smile.dv[q + j] * 1e-6 * w[k] }
    for (let i = 0; i <= M; i++) { const u = i / M, h = L * li * (1.75 * u - .95 * u * u), c = [0, 1, 2].map(j => p[j] + d[j] * L * u + n[j] * (h - .0004) + sd0[j] * L * cv * u * u - (j === 1 ? L * .12 * u * u : 0)), g = mix(L < .0045 ? 1.15 : .42, 1, ss(0, .6, u)) * mix(1, ti, u) * sh, wd = W * (1 - Math.pow(u, 2.2)), nn = nrm([0, 1, 2].map(j => n[j] * .9 + sd0[j] * Math.sin(ro) * .4 + (j === 1 ? .12 : 0) + d[j] * (.25 * u - .1))); C.setRGB(Math.min(1, B[0] / 255 * Math.sqrt(g)), Math.min(1, B[1] / 255 * Math.sqrt(g)), Math.min(1, B[2] / 255 * Math.sqrt(g)), THREE.SRGBColorSpace);
      for (const e of i === M ? [0] : [-1, 1]) { pos.push(c[0] + sd[0] * wd * e, c[1] + sd[1] * wd * e, c[2] + sd[2] * wd * e); nor.push(...nn); col.push(C.r, C.g, C.b, 1); sm.push(...dv) } }
    for (let i = 0; i < M; i++) { const q = b + i * 2; if (i === M - 1) idx.push(q, q + 1, q + 2); else idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3) } });
  const g = new THREE.BufferGeometry(), N = pos.length / 3, J = new Uint8Array(N * 4), W8 = new Uint8Array(N * 4), hb = G.bones.findIndex(b => b[0] === "head"); for (let i = 0; i < N; i++) { J[i * 4] = hb; W8[i * 4] = 255 }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(Int8Array.from(nor, v => Math.round(v * 127)), 3, true)); g.setAttribute("color", new THREE.BufferAttribute(Uint8Array.from(col, v => Math.round(v * 255)), 4, true)); g.setAttribute("skinIndex", new THREE.BufferAttribute(J, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(W8, 4, true)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); g.userData.sm = new Float32Array(sm); return g;
}
