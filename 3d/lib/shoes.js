// v682 (Martin 30.12., tri obrázky topánok: „dajme na výber z 3 rôznych a farbu môžeme meniť 2 vecí súčasne, spodný pás a celé topánky“): golfové topánky ako vlastná sieť.
// 0 = klasické s dierkovaním, 1 = hladké kožené s farebnou podrážkou, 2 = športové. Bez značiek. Pôvodná topánka v modeli (jeden diel tela) slúži už len ako miera: poloha, smer a váhy kostí.
// Miery v mm v sústave topánky: x od päty k špičke, h od spodku podrážky nahor, z von od druhej nohy; x sa udáva aj ako podiel dĺžky (0 … 1).
const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v) }, PI = Math.PI, { sin, cos, abs, min, max, hypot, floor, round } = Math;
const lerp = (T, x) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]], t = max(0, min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t };
const smo = (T, x) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const p = T[max(0, i - 2)], a = T[i - 1], b = T[i], q = T[min(T.length - 1, i + 1)], w = b[0] - a[0], t = max(0, min(1, (x - a[0]) / w)), m0 = (b[1] - p[1]) / (b[0] - p[0] || 1) * w, m1 = (q[1] - a[1]) / (q[0] - a[0] || 1) * w, t2 = t * t, t3 = t2 * t; return a[1] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + b[1] * (3 * t2 - 2 * t3) + m1 * (t3 - t2) };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// obrys podrážky [x, z] vonkajšia strana od päty k špičke, potom vnútorná späť (podiel dĺžky, mm)
const OUT = [[0, 0], [.012, 16], [.05, 27], [.11, 33], [.19, 36], [.29, 37.5], [.39, 41], [.49, 47], [.59, 52], [.68, 53.5], [.76, 50.5], [.84, 42.5], [.91, 30], [.965, 14], [.99, -4], [.985, -19], [.95, -33], [.89, -43], [.81, -49.5], [.72, -51.5], [.63, -48.5], [.53, -42.5], [.43, -38], [.33, -36.5], [.22, -36], [.12, -33], [.05, -26], [.012, -15]];
const XT = .37;   // koniec otvoru pre nohu
const T3 = [
  { hs: [[0, 25], [.3, 25], [.42, 20], [.7, 17], [1, 17]], ridge: [[XT, 104], [.45, 98], [.53, 89], [.62, 77], [.72, 66], [.8, 60], [.88, 53], [.96, 40]], back: 98, dip: 76, n: 2.35, heel: 1 },
  { hs: [[0, 27], [.3, 25], [.6, 20], [1, 19]], ridge: [[XT, 104], [.45, 98], [.53, 90], [.62, 79], [.72, 69], [.8, 62], [.88, 55], [.96, 42]], back: 104, dip: 77, n: 2.4 },
  { hs: [[0, 32], [.25, 30], [.55, 23], [.8, 20], [1, 22]], ridge: [[XT, 103], [.45, 97], [.53, 88], [.62, 76], [.72, 65], [.8, 58], [.88, 51], [.96, 40]], back: 116, dip: 73, n: 2.2 }];
const spring = x => 7 * Math.pow(ss(.74, 1.02, x), 1.4);   // zdvihnutá špička

// tvar jednej topánky v mm (L = dĺžka); at(c, s): c = miesto na obryse 0 … 1, s = od podrážky 0 po okraj alebo hrebeň 1
const SHP = {};
function form(t, L) {
  const K = t + "_" + round(L); if (SHP[K]) return SHP[K]; const D = T3[t], n = OUT.length, raw = []; const p = i => OUT[(i + n) % n];
  for (let i = 0; i < n; i++) for (let k = 0; k < 24; k++) { const u = k / 24, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), f = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); raw.push([f(0) * L, f(1) * L / 288]) }
  const N = 480, O = [], cu = [0]; for (let i = 1; i <= raw.length; i++) cu.push(cu[i - 1] + hypot(raw[i % raw.length][0] - raw[i - 1][0], raw[i % raw.length][1] - raw[i - 1][1])); const per = cu[raw.length]; for (let i = 0, j = 0; i <= N; i++) { const s = i / N * per; while (j < raw.length - 1 && cu[j + 1] < s) j++; const f = (s - cu[j]) / (cu[j + 1] - cu[j] || 1); O.push(mix(raw[j], raw[(j + 1) % raw.length], f)) }
  const nr = O.map((_, i) => { const a = O[(i - 1 + N) % N], b = O[(i + 1) % N], d = nrm([b[1] - a[1], -(b[0] - a[0]), 0]); return [-d[0], -d[1]] }); { const m = N >> 2; if (nr[m][1] < 0) nr.forEach(v => { v[0] = -v[0]; v[1] = -v[1] }) }
  let tip = 0; O.forEach((q, i) => { if (q[0] > O[tip][0]) tip = i }); let tl = 0; while (O[tl][0] < XT * L) tl++; let tm = N; while (O[tm][0] < XT * L) tm--;
  const g = c => { c = ((c % 1) + 1) % 1; const f = c * N, i = floor(f), k = f - i; return { q: mix(O[i], O[i + 1], k), n: mix(nr[i], nr[(i + 1) % N === 0 ? 0 : i + 1], k), i: f } };
  const top = f => { const lat = f <= tip, th = lat ? tl : tm, back = lat ? f < tl : f > tm; if (back) { const a = PI * (lat ? f / tl : (N - f) / (N - tm)), e = v => Math.sign(v) * Math.pow(abs(v), .82), x = .2 - .165 * e(cos(a)), z = (lat ? 1 : -1) * 34 * e(sin(a)) * L / 288; return [x * L, D.dip + (D.back - D.dip) * Math.pow(1 - ss(.02, .2, x), 1.15) + (104 - D.dip) * Math.pow(ss(.17, XT, x), 1.2), z] }
    const u = (f - th) / (tip - th), x = XT - .005 + (.945 - XT) * (1 - Math.pow(1 - u, 1.12)); return [x * L, smo(D.ridge, x) + spring(x), -9 * ss(.5, .95, x)] };
  const at = (c, s) => { const o = g(c), T = top(o.i), x = o.q[0] / L, h0 = lerp(D.hs, x) + spring(x) - 1.5, a = s * PI / 2, w = ss(.24, .5, x), e = 2 / D.n, P = [o.q[0] - o.n[0] * 2.5, o.q[1] - o.n[1] * 2.5];
    // predok = klenba, vzadu takmer zvislá stena s miernym vydutím
    const kf = 1 - Math.pow(max(0, cos(a)), e), hf = Math.pow(max(0, sin(a)), e), kr = Math.pow(s, 1.9), hr = s, bl = sin(s * PI) * 3.2 * (1 - w), k = kr + (kf - kr) * w, hh = hr + (hf - hr) * w;
    return [P[0] + (T[0] - P[0]) * k + o.n[0] * bl, h0 + (T[1] - h0) * hh, P[1] + (T[2] - P[1]) * k + o.n[1] * bl] };
  const nor = (c, s) => { const a = at(c + .003, s), b = at(c - .003, s), u = at(c, min(1, s + .01)), v = at(c, max(0, s - .01)), m = nrm(cross(sub(a, b), sub(u, v))), o = g(c); return m[0] * o.n[0] + m[2] * o.n[1] + m[1] * .9 < 0 ? m.map(q => -q) : m };
  // hrebeň: spoločná normála oboch polovíc, aby pozdĺž špičky nebola ryha
  const crest = c => { const f = c * N; if (f <= tl || f >= tm) return nor(c, 1); const u = f <= tip ? (f - tl) / (tip - tl) : (f - tm) / (tip - tm), a = nor((tl + u * (tip - tl)) / N - .0005, .97), b = nor((tm + u * (tip - tm)) / N + .0005, .97); return nrm(add(a, b)) };
  // bod na zvršku nad miestom (x, z) pôdorysu
  const M = []; for (let i = 0; i < 300; i++) for (let j = 12; j <= 60; j++) { const c = tl / N - .06 + (tm - tl + .12 * N) / N * i / 299; M.push([...at(c, j / 60), c, j / 60]) }
  const on = (x, z) => { const B = []; for (const m of M) { const d = (m[0] - x) ** 2 + (m[2] - z) ** 2; if (B.length < 4 || d < B[3][0]) { B.push([d, m]); B.sort((a, b) => a[0] - b[0]); if (B.length > 4) B.pop() } } let w = 0; const q = [0, 0, 0], v = [0, 0, 0]; for (const [d, m] of B) { const k = 1 / (d + .05); w += k; const r = nor(m[3], m[4]); for (let j = 0; j < 3; j++) { q[j] += m[j] * k; v[j] += r[j] * k } } return { p: [x, q[1] / w, z], n: nrm(v) } };
  // c podľa podielu dĺžky na strane sd (1 von, −1 dnu)
  const cx = (x, sd) => { let a = sd > 0 ? 0 : N, b = tip; for (let z = 0; z < 14; z++) { const m = (a + b) / 2; if (O[round(m)][0] < x * L) a = m; else b = m } return (a + b) / 2 / N };
  return SHP[K] = { D, L, N, O, nr, g, at, nor, crest, on, cx, tip: tip / N, tl: tl / N, tm: tm / N, per, top: c => top(((c % 1) + 1) % 1 * N) };
}

// kresba zvršku (odtieň a výška), spoločná pre všetky farby: farbu dáva sieť
const TX = {}, TW = 1280, TH = 320, BASE = 219;
function texture(THREE, t, L) {
  const K = t + "_" + round(L); if (TX[K]) return TX[K]; const F = form(t, L), Hh = TH - 8, n = TW * Hh, P = new Float32Array(n * 3), GX = 161, GY = 41, GP = []; for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) GP.push(F.at(i / (GX - 1), j / (GY - 1)));
  for (let y = 0; y < Hh; y++) { const v = (1 - y / (Hh - 1)) * (GY - 1), j = min(GY - 2, floor(v)), b = v - j; for (let x = 0; x < TW; x++) { const u = x / TW * (GX - 1), i = floor(u), a = u - i, o = (y * TW + x) * 3, A = GP[j * GX + i], B = GP[j * GX + i + 1], C = GP[(j + 1) * GX + i], D = GP[(j + 1) * GX + i + 1]; for (let k = 0; k < 3; k++) P[o + k] = (A[k] * (1 - a) + B[k] * a) * (1 - b) + (C[k] * (1 - a) + D[k] * a) * b } }
  const T = new Float32Array(n).fill(1), H = new Float32Array(n).fill(.5), h01 = (i, j, k) => { const s = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - floor(s) };
  const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), u = x - i, v = y - j, w = z - k; let r = 0; for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, c = q >> 2; r += h01(i + a, j + b, k + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w) } return r };
  // krivka [c, s] po povrchu: D = vzdialenosť v mm, A = dĺžka po krivke
  const line = (C, R) => { const Q = [], dn = 40; for (let i = 0; i < C.length - 1; i++) for (let k = 0; k < dn; k++) { const f = k / dn, a = C[max(0, i - 1)], b = C[i], c = C[i + 1], d = C[min(C.length - 1, i + 2)], g = j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); Q.push([g(0), max(0, min(1, g(1)))]) } Q.push(C[C.length - 1]);
    const D = new Map(); let l = 0, p0 = null; const pts = []; for (let i = 0; i < Q.length - 1; i++) { const a = F.at(...Q[i]), b = F.at(...Q[i + 1]), d = hypot(...sub(a, b)), m = max(1, Math.ceil(d / .7)); for (let k = 0; k < m; k++) pts.push([mix(Q[i], Q[i + 1], k / m), mix(a, b, k / m), l + d * k / m]); l += d }
    for (const [[c, s], q, a] of pts) { const e = .002, pu = max(.15, hypot(...sub(F.at(c + e, s), F.at(c - e, s))) / (2 * e) / TW), pv = max(.12, hypot(...sub(F.at(c, min(1, s + e)), F.at(c, max(0, s - e)))) / (2 * e) / Hh), rx = min(90, Math.ceil(R / pu)), ry = min(80, Math.ceil(R / pv)), X = round(((c % 1 + 1) % 1) * TW), Y = round((1 - s) * (Hh - 1)); for (let y = max(0, Y - ry); y <= min(Hh - 1, Y + ry); y++) for (let x = X - rx; x <= X + rx; x++) { const i = y * TW + (x + TW) % TW, d = hypot(P[i * 3] - q[0], P[i * 3 + 1] - q[1], P[i * 3 + 2] - q[2]); if (d > R) continue; const o = D.get(i); if (!o || d < o[0]) D.set(i, [d, a]) } }
    D.len = l; return D };
  const mul = (i, k, h) => { T[i] *= k; if (h) H[i] += h };
  const seam = (D, off) => D.forEach(([d, a], i) => { const e = abs(d - off); if (e < .55 && a % 3.1 < 2.1) { T[i] = max(T[i], 1) * 1.13; H[i] += .22 } else if (e < .9) mul(i, .86, -.12) });   // steh
  const dot = (D, off, st, r) => D.forEach(([d, a], i) => { const k = ((a + st * 50) % st) - st / 2, e = hypot(d - off, k); if (e < r + .35) { const m = 1 - ss(r - .35, r + .35, e); mul(i, 1 - .74 * m, -.4 * m) } });
  const edge = (D, w) => D.forEach(([d], i) => { if (d < w) H[i] += .3 * (1 - ss(w - .8, w, d)); const e = d - w; if (e > -.5 && e < 1.6) mul(i, 1 - .3 * (1 - ss(0, 1.6, abs(e)))) });
  const S = (sd, A) => A.map(([x, s]) => [F.cx(x, sd), s]), both = (A, f) => { for (const sd of [1, -1]) f(S(sd, A), sd) };
  // zrno kože, tieň pri podrážke, štrbina jazyka
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = 1 - floor(i / TW) / (Hh - 1), g = t < 2 ? noise(x * .62, y * .62, z * .62) * .7 + noise(x * 1.3, y * 1.3, z * 1.3) * .3 : .5 + (noise(x * .4, y * .4, z * .4) - .5) * .25; T[i] *= (.955 + .07 * g) * (1 - .16 * (1 - ss(0, .07, s))); H[i] += (g - .5) * (t < 2 ? .34 : .1) }
  const x0 = .385 * L, x1 = (t === 2 ? .6 : .615) * L, w0 = t === 1 ? 10 : 7.5, zc = x => -9 * ss(.5, .95, x / L);
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y < 60 || x < x0 - 6 || x > x1 + 6) continue; const w = w0 * (1 - .3 * ss(x0, x1, x)), a = abs(z - zc(x)), e = max(a - w, x - x1); if (e < 0) { mul(i, .80 - .16 * ss(-3, 0, e), -.3) } else if (e < 1.2) mul(i, .9, .12) }
  if (t === 0) {
    // sedlo a spevnenie päty: pásy s dierkami medzi dvoma stehmi
    const strap = C => { const D = line(C, 10); edge(D, 7.6); seam(D, 5.7); dot(D, 0, 8.4, 1.35); D.forEach(([d, a], i) => { const k = ((a + 420 + 4.2) % 8.4) - 4.2, e = min(hypot(d - 2.3, k), 9); if (e < 1) mul(i, 1 - .66 * (1 - ss(.35, .95, e)), -.25) }) };
    both([[.66, .985], [.655, .86], [.625, .66], [.565, .45], [.49, .25], [.42, -.0]], strap);
    both([[.4, .93], [.375, .74], [.315, .53], [.235, .34], [.15, .17], [.1, 0]], strap);
    { const D = line([[F.cx(.075, 1), 1], [F.cx(.068, 1), .8], [F.cx(.02, 1), .62], [0, .57], [F.cx(.02, -1) - 1, .62], [F.cx(.068, -1) - 1, .8], [F.cx(.075, -1) - 1, 1]], 6); edge(D, 1.2); seam(D, 2.8); }
    { const D = line([[0, .57], [0, 0]], 4); edge(D, .8); seam(D, 2) }
  } else if (t === 1) {
    // obruba šnurovania a hladký predok
    const zl = 25, C = []; for (const [x, z] of [[.385, zl + 3], [.45, zl + 2], [.53, zl], [.6, zl - 3], [.638, 13], [.648, 0]]) C.push([x, z]); const loc = (x, z, sd) => { let b = 9e9, r = null; const c0 = sd > 0 ? F.tl - .03 : F.tip, c1 = sd > 0 ? F.tip : F.tm + .03; for (let i = 0; i <= 200; i++) for (let j = 40; j <= 100; j++) { const c = c0 + (c1 - c0) * i / 200, q = F.at(c, j / 100), d = (q[0] - x * L) ** 2 + (q[2] - zc(x * L) - z * sd) ** 2; if (d < b) { b = d; r = [c, j / 100] } } return r };
    for (const sd of [1, -1]) { const D = line(C.map(([x, z]) => loc(x, z, sd)), 7); edge(D, .9); seam(D, 3) } { const D2 = line([[0, 1], [0, 0]], 4); edge(D2, .7) }
  } else {
    // perforácia, ťahy a vlnovky na päte
    both([[.70, .60], [.6, .52], [.48, .36], [.34, .22], [.2, .16]], C => { const D = line(C, 5); D.forEach(([d], i) => { if (d < 5) H[i] += .22 * (1 - ss(0, 5, d)); mul(i, 1 - .1 * (1 - ss(.2, 2.2, d))) }) });
    both([[.30, .80], [.27, .5], [.22, .25], [.2, 0]], C => { const D = line(C, 3); edge(D, .7) });
    for (const sd of [1, -1]) for (let r = 0; r < 6; r++) for (let q = 0; q < 9 - r; q++) { const x = .47 + q * .021 + r * .012, s = .47 + r * .062 + q * .008, c = F.cx(x, sd), o = F.at(c, s), X = round(c * TW), Y = round((1 - s) * (Hh - 1)); for (let y = Y - 9; y <= Y + 9; y++) for (let k = X - 9; k <= X + 9; k++) { const i = y * TW + (k + TW) % TW, e = hypot(P[i * 3] - o[0], P[i * 3 + 1] - o[1], P[i * 3 + 2] - o[2]); if (e < 1.35) { const m = 1 - ss(.65, 1.35, e); mul(i, 1 - .55 * m, -.4 * m) } } }
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], s = 1 - floor(i / TW) / (Hh - 1); if (x > .2 * L || s > .72 || s < .06) continue; const v = noise(x * .06 + 7, y * .06, 3) * 9, e = abs(v - round(v)), m = (1 - ss(.05, .13, e)) * (1 - ss(.12, .19, x / L)) * ss(.06, .14, s) * (1 - ss(.6, .7, s)); mul(i, 1 - .3 * m) }
    // textilný lem okolo členka
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = 1 - floor(i / TW) / (Hh - 1), e = .74 + .1 * ss(.12, .3, x / L); if (x > .37 * L || s < e - .03) continue; const m = ss(e - .012, e, s), q = (floor(x * .9 + z * .9) + floor(y * .9)) & 1; T[i] *= 1 - m * (.27 + .06 * q); H[i] += m * .16 * q; if (abs(s - e) < .012) mul(i, .82, -.2) }
  }
  const cv = f => { const c = document.createElement("canvas"); c.width = TW; c.height = TH; const x = c.getContext("2d"), d = x.createImageData(TW, TH), a = d.data; for (let i = 0; i < TW * TH; i++) { const v = i < n ? f(i) : 255; a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = v; a[i * 4 + 3] = 255 } x.putImageData(d, 0, 0); const q = new THREE.CanvasTexture(c); q.flipY = false; q.wrapS = THREE.RepeatWrapping; q.anisotropy = 4; return q };
  const map = cv(i => max(0, min(255, T[i] * BASE))), bump = cv(i => max(0, min(255, H[i] * 200))); map.colorSpace = THREE.SRGBColorSpace;
  return TX[K] = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.1, roughness: t === 2 ? .5 : .56, vertexColors: true, side: THREE.DoubleSide });
}

// pôvodná topánka v modeli: vrcholy ľavej a pravej, trojuholníky na vyhodenie (topánka, staré šnúrky a kolíky)
const OLD = new WeakMap();
function old(G) {
  let o = OLD.get(G.body); if (o) return o; const P = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, up = i => P[i * 3 + 1] < .17 && U.getX(i) >= .5, sock = i => U.getX(i) * 1024 > 705 && U.getX(i) * 1024 < 769 && U.getY(i) * 1536 > 1000, big = i => U.getX(i) * 1024 < 768 && U.getY(i) * 1536 > 768, S = [new Set(), new Set()], cut = new Uint8Array(U.count), keep = [];
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (!v.every(up) && !v.some(i => big(i) && up(i) && P[i * 3 + 1] < .14)) continue; if (G.who === "f" && v.every(sock) && v.some(i => P[i * 3 + 1] > .115) && !v.some(i => P[i * 3 + 1] < .115 && P[i * 3 + 2] > .04)) { keep.push(I[t], I[t + 1], I[t + 2]); continue }   // ženina ponožka ostáva, jej spodok je v topánke
    for (const i of v) { cut[i] = 1; if (big(i) && !sock(i)) S[P[i * 3] > 0 ? 0 : 1].add(i) } }
  for (const i of keep) cut[i] = 0;
  OLD.set(G.body, o = { S: S.map(s => [...s]), cut }); return o;
}
export function cutShoes(G, g) { const { cut } = old(G), I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (!(cut[I[i]] && cut[I[i + 1]] && cut[I[i + 2]])) out.push(I[i], I[i + 1], I[i + 2]); return out }

// sústava topánky: os x = päta → špička, h = kolmo na podrážku, z = von. P = polohy vrcholov tela (aj inej figúry)
function frame(G, P, k) {
  const V = old(G).S[k], N = G.body.attributes.normal, B = V.filter(i => N.getY(i) < -.9), c = [0, 0, 0], sd = k ? -1 : 1; for (const i of B) for (let j = 0; j < 3; j++) c[j] += P[i * 3 + j] / B.length;
  let a = 0, b = 0, e = 0, f = 0, g = 0; for (const i of B) { const x = P[i * 3] - c[0], y = P[i * 3 + 1] - c[1], z = P[i * 3 + 2] - c[2]; a += x * x; b += x * z; e += z * z; f += x * y; g += z * y } const d = a * e - b * b, kx = (f * e - g * b) / d, kz = (g * a - f * b) / d, up = nrm([-kx, 1, -kz]);
  let xx = 0, xz = 0, zz = 0; for (const i of V) { const x = P[i * 3] - c[0], z = P[i * 3 + 2] - c[2]; xx += x * x; xz += x * z; zz += z * z } const th = .5 * Math.atan2(2 * xz, zz - xx); let dir = [sin(th), 0, cos(th)]; dir = nrm(add(dir, up, -(dir[0] * up[0] + dir[1] * up[1] + dir[2] * up[2])));
  const out = nrm(cross(up, dir)).map(v => v * sd); let lo = 9, hi = -9, zl = 9, zh = -9; for (const i of V) { const q = [P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]], u = q[0] * dir[0] + q[1] * dir[1] + q[2] * dir[2], w = q[0] * out[0] + q[1] * out[1] + q[2] * out[2]; lo = min(lo, u); hi = max(hi, u); zl = min(zl, w); zh = max(zh, w) }
  return { o: add(add(c, dir, lo), out, (zl + zh) / 2), dir, up, out, L: (hi - lo) * 1000 };
}

// o = { type, up: farba topánky, sole: farba spodného pásu ("" = pôvodné farby), loop }
export function shoes(THREE, G, body, o) {
  const P = body.attributes.position.array, JA = G.body.attributes.skinIndex.array, WA = G.body.attributes.skinWeight.array, t = o.type || 0, F0 = frame(G, G.body.attributes.position.array, 0), L = F0.L * .995, F = form(t, L), D = F.D;
  const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b] }, k0 = 1 / Math.pow((BASE / 255 + .055) / 1.055, 2.4), up = lin(o.up || "#f1f1f2"), UP = up.map(v => v * k0), lum = up[0] * .3 + up[1] * .59 + up[2] * .11, sh = (c, k) => c.map(v => v * k), W = [1, 1, 1];
  const so = o.sole && lin(o.sole), C = so ? { side: so, welt: sh(so, .55), low: sh(so, .7), clt: lin("#8f9296") } : [{ side: lin("#e6e5e1"), welt: lin("#6d4a3e"), low: lin("#a9abad"), clt: lin("#8f9296") }, { side: lin("#285a5a"), welt: lin("#ee2f9c"), low: lin("#ee2f9c"), clt: lin("#ee2f9c") }, { side: lin("#eceef0"), welt: lin("#b3bbc2"), low: lin("#d3d7dc"), clt: lin("#c2c8ce") }][t];
  if (so) { C.clt = t ? sh(so, .8) : C.clt; if (t === 1) { C.side = sh(so, .62); C.welt = so; C.low = C.clt = so } }
  const LIN = t === 1 ? (so ? sh(so, .5) : lin("#2b6f6c")) : t === 2 ? sh(up, .5).map(v => v + .03) : lin("#b9b7b2"), LACE = lum < .12 ? up.map(v => v * .8 + .05) : lin("#f4f4f3"), wt = [.5, (TH - 3) / TH];
  const build = lo => {
    const pos = [], nor = [], col = [], uv = [], idx = [], M = lo ? 40 : 112, R = lo ? 7 : 20;
    const put = (p, n, c, u) => { pos.push(p); nor.push(n); col.push(c); uv.push(u || wt); return pos.length - 1 }, tri = (a, b, c) => { const g = cross(sub(pos[b], pos[a]), sub(pos[c], pos[a])), n = add(add(nor[a], nor[b]), nor[c]); if (g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0) idx.push(a, c, b); else idx.push(a, b, c) }, quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c) };
    // mriežka bodov s normálami z polohy; f = kam má smerovať lícna strana
    const sheet = (Q, c, f, u, close) => { const n = Q.length, m = Q[0].length, id = Q.map((r, i) => r.map((p, k) => { const a = Q[close ? (i + n - 1) % n : max(0, i - 1)][k], b = Q[close ? (i + 1) % n : min(n - 1, i + 1)][k], d = r[max(0, k - 1)], e = r[min(m - 1, k + 1)]; let v = nrm(cross(sub(b, a), sub(e, d))); const w = f(p, i, k); if (w.length > 3) v = w.slice(0, 3); if (v[0] * w[0] + v[1] * w[1] + v[2] * w[2] < 0) v = v.map(x => -x); return put(p, v, typeof c === "function" ? c(i, k) : c, u && u(i, k)) })); for (let i = 0; i < (close ? n : n - 1); i++) for (let k = 0; k < m - 1; k++) quad(id[i][k], id[i][k + 1], id[(i + 1) % n][k], id[(i + 1) % n][k + 1]) };
    const tube = (Q, r, c, N, fl = 1, nn) => { const m = lo ? 4 : N || 6; sheet(Q.map((p, i) => { const d = nrm(sub(Q[min(Q.length - 1, i + 1)], Q[max(0, i - 1)])), h = nn ? nn[i] : [0, 1, 0], s = nrm(cross(d, h)), v = nrm(cross(s, d)); return Array.from({ length: m + 1 }, (_, k) => { const a = k / m * 2 * PI; return add(add(p, s, cos(a) * r), v, sin(a) * r * fl) }) }), c, (p, i) => sub(p, Q[i])) };
    const cs = Array.from({ length: M + 1 }, (_, i) => i / M);
    // zvršok
    { const S = Array.from({ length: R + 1 }, (_, k) => k / R), id = cs.map(c => S.map(s => put(F.at(c, s), s === 1 ? F.crest(c) : F.nor(c, s), UP, [c, (1 - s) * (TH - 9) / TH + .5 / TH]))); for (let i = 0; i < M; i++) for (let k = 0; k < R; k++) quad(id[i][k], id[i][k + 1], id[i + 1][k], id[i + 1][k + 1]) }
    // mäkký okraj otvoru a podšívka
    { const a = F.tl + .004, b = F.tm - .004, n = lo ? 14 : 44, r = t === 2 ? 3.6 : 2.6, Q = [], cc = lerp([[0, .2], [1, .2]], 0) * L; for (let i = 0; i <= n; i++) { const c = a - (a + 1 - b) * i / n, p = F.top(c), v = nrm([cc - p[0], 0, -p[2]]), q = [0, .5, 1, 1.5, 2].map(k => [...add(add(p, v, r * (1 - cos(k * PI / 2.0))), [0, 1, 0], r * .95 * sin(k * PI / 2.0))]); q.push(add(add(p, v, 2 * r + .5), [0, -1, 0], 14), add(add(p, v, 2 * r), [0, -1, 0], 34)); Q.push(q) } const pad = t === 2 ? sh(up, .52) : up; sheet(Q, (i, k) => k < 4 ? pad : LIN, (p, i, k) => k < 4 ? sub(p, add(Q[i][2], [0, 1, 0], -r)) : [cc - p[0], .01, -p[2]]) }
    // podrážka: bočný pás po obryse, lem, spodok
    { const hs = x => lerp(D.hs, x), sp = spring, G2 = cs.slice(0, -1), prof = t === 0 ? [[-3, 0, 1], [2.6, 0, 1], [3.4, -.8, 1], [3.4, -3.4, 1], [2.6, -4, 1], [1.5, -4.2, 0], [2, -5.5, 0], ...(lo ? [] : [6.6, 8.2, 9.8, 11.4].flatMap(h => [[2, -h, 0], [1.3, -h - .5, 3], [2, -h - 1, 0]])), [1.6, -99, 0], [-1, -100, 2]] : t === 1 ? [[-3, 0, 1], [1.8, 0, 1], [2.6, -1, 1], [2.6, -3, 1], [1.8, -4, 1], [2.4, -4.6, 0], [3.6, -9, 0], [3.2, -99, 0], [0, -100, 2]] : [[-3, 0, 0], [1.6, .6, 0], [2.6, -1, 0], [2.4, -5, 0], [.9, -6.4, 1], [.9, -7.4, 1], [2.8, -9, 0], [3.4, -12, 0], [2.6, -99, 0], [0, -100, 2]];
      const bot = x => D.heel ? 4.6 * ss(.27, .3, x) * (1 - ss(.36, .52, x)) : t === 2 ? 3.4 * ss(.24, .36, x) * (1 - ss(.42, .56, x)) : 1.6 * ss(.25, .38, x) * (1 - ss(.42, .56, x)), cl = [C.side, C.welt, C.low, sh(C.side, .72)];
      const ring = G2.map(c => { const q = F.g(c), x = q.q[0] / L, y0 = hs(x) + sp(x), b = bot(x) + sp(x); return prof.map(([e, h]) => [q.q[0] + q.n[0] * (e - .6), h <= -99 ? b + (h === -99 ? 1.4 : 0) : max(b + 1.6, y0 + h), q.q[1] + q.n[1] * (e - .6)]) });
      sheet(ring, (i, k) => cl[prof[k][2]], (p, i, k) => { const q = F.g(G2[i]).n; return [q[0], k < 2 ? .8 : k > prof.length - 2 ? -1 : 0, q[1]] }, null, true);
      const e = ring.map(r => r[r.length - 1]), N2 = lo ? 3 : 5, Q = e.map(p => Array.from({ length: N2 + 1 }, (_, k) => { const f = k / N2, x = p[0] + (max(.12 * L, min(.86 * L, p[0])) - p[0]) * f, z = p[2] * (1 - f) + (-4 * ss(.6, .95, p[0] / L)) * f; return [x, bot(x / L) + sp(x / L) + .3 * f, z] })); sheet(Q, C.low, () => [0, -1, 0, 1], null, true);
      // steh na leme
      if (t === 0 && !lo) for (let i = 0; i < 118; i++) { const c = i / 118, p = q => { const g = F.g(q), x = g.q[0] / L; return [g.q[0] + g.n[0] * .9, hs(x) + sp(x) + .35, g.q[1] + g.n[1] * .9] }; tube([p(c), p(c + .0028), p(c + .0056)], .75, lin("#f3efe6"), 4) } }
    // kolíky a vzor podrážky
    { const cone = (x, z, r, h, c, n, r2) => { const y = spring(x) + (D.heel ? 0 : 0), a = [], X = x * L; for (let i = 0; i <= n; i++) { const q = i / n * 2 * PI; a.push([[X + cos(q) * r, y + 1, z + sin(q) * r], [X + cos(q) * r2, y - h, z + sin(q) * r2], [X, y - h, z]]) } sheet(a, c, (p, i, k) => k > 1 ? [0, -1, 0] : [p[0] - X, -.3, p[2] - z]) }, k = L / 288;
      const star = (x, z) => { cone(x, z, 9.5, 1.4, C.clt, lo ? 8 : 16, 9); const n = 6; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, y = spring(x), X = x * L, d = [cos(a), 0, sin(a)], s = [-sin(a), 0, cos(a)], c = [X, y, z]; tube([add(add(c, d, 2), [0, -1, 0], 1.6), add(add(add(c, d, 5), s, 1), [0, -1, 0], 3.6), add(add(add(c, d, 8.2), s, 2.6), [0, -1, 0], 5.6)], 1.5, C.clt, 5) } };
      if (t === 0) for (const [x, z] of [[.075, -14], [.075, 14], [.19, -19], [.19, 20], [.58, -30], [.6, 34], [.73, -34], [.74, 32], [.87, -20], [.86, 16]]) lo ? cone(x, z * k, 8, 5, C.clt, 6, 6) : star(x, z * k);
      const inr = (x, z, m) => { const c = F.g(F.cx(x, z > 0 ? 1 : -1)).q; return x > .02 && x < .955 && abs(z) < abs(c[1]) - m };
      if (t === 1) { const st = lo ? 24 : 11.5; for (let i = 0; i * st < L; i++) for (let j = -5; j <= 5; j++) { const x = (i * st + 6) / L, z = (j + (i & 1) * .5) * st; if (x > .3 && x < .5 && (i & 1)) continue; if (inr(x, z, 5)) cone(x, z, lo ? 4.6 : 3.4, 5, C.clt, lo ? 4 : 7, lo ? 3 : 2) } }
      if (t === 2) { const n = lo ? 22 : 46; for (let i = 0; i < n; i++) { const g = F.g(i / n), x = g.q[0] / L; if (x > .28 && x < .46) continue; const p = [g.q[0] - g.n[0] * 3.5, g.q[1] - g.n[1] * 3.5]; cone(p[0] / L, p[1], 4.2, 5.2, C.clt, lo ? 4 : 6, 3) } for (const [x, z] of [[.1, 0], [.18, 12], [.18, -12], [.56, 0], [.56, 24], [.56, -22], [.65, 12], [.65, -12], [.65, 34], [.65, -34], [.74, 0], [.74, 24], [.74, -26], [.83, 10], [.83, -14], [.9, -5]]) cone(x, z * k, 4.4, 5, C.clt, lo ? 4 : 7, 2.6) } }
    // jazyk
    { const n = lo ? 5 : 9, m = lo ? 4 : 10, Q = [], hT = t === 2 ? 122 : 117; for (let i = 0; i <= m; i++) { const f = i / m, x = (.45 - .115 * f - .02 * f * f) * L, y = 95 + (hT - 95) * Math.pow(f, .9), w = 17 + 6 * f; Q.push(Array.from({ length: n + 1 }, (_, k) => { const a = (k / n - .5) * 2, r = f > .85 ? 1 - .35 * a * a * (f - .85) / .15 : 1; return [x - abs(a) ** 2.2 * 9 * f, y * r + (1 - r) * 96 - a * a * 7, a * w] })) } const c = t === 2 ? sh(up, .55) : t === 1 ? up : sh(up, .93); sheet(Q, c, () => [.6, 1, 0]); if (!lo) { sheet(Q.map(r => r.map(p => add(p, [-3.4, -2, 0]))), LIN, () => [-.6, -1, 0]); const e = Q[m]; tube(e, 2.1, c, 6) } }
    // šnúrky: priečne pásy, kríženia a mašľa
    { const zc = x => -9 * ss(.5, .95, x), X = t === 2 ? [.585, .535, .485, .435, .395] : [.605, .555, .505, .455, .41], sp = (x, z, h) => { const q = F.on(x * L, z + zc(x)); return { p: add(q.p, q.n, h), n: q.n } }, W2 = i => 11.5 + i * .9, path = (a, b, h, n) => { const q = [], nn = []; for (let i = 0; i <= n; i++) { const f = i / n, r = sp(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, .6 + h * sin(f * PI)); q.push(r.p); nn.push(r.n) } tube(q, 2.1, LACE, 6, .55, nn) }, n = lo ? 3 : 9;
      X.forEach((x, i) => { const w = W2(i); if (!lo) for (const s of [1, -1]) { const q = sp(x, s * w, .3), a = nrm(cross(q.n, [1, 0, 0])), b = cross(a, q.n), Q = []; for (let k = 0; k <= 12; k++) { const g = k / 12 * 2 * PI; Q.push(add(add(q.p, a, cos(g) * 3), b, sin(g) * 3)) } tube(Q, .8, t === 0 ? lin("#c9c8c4") : sh(up, .8), 5, 1, Q.map(() => q.n)) } if (!i) path([x, -w], [x, w], 2.2, n); if (i < X.length - 1) { path([x, -w], [X[i + 1], W2(i + 1)], 2.4, n); path([x, w], [X[i + 1], -W2(i + 1)], 3.9, n) } });
      { const x = X[4], w = W2(4); path([x, -w], [x, w], 3, n); const k = sp(x, 0, 5.2); if (!lo && o.loop) { const g = []; for (let i = 0; i <= 6; i++) { const f = i / 6; g.push(add(k.p, [0, sin(f * PI) * 1.2, (f - .5) * 8])) } tube(g, 3, LACE, 7);
          for (const s of [1, -1]) { const loop = [[0, 0, 2], [5, 1, 11], [13, -1.5, 20], [21, -5, 25], [23, -8, 20], [16, -5, 11], [6, -1, 4]], end = [[2, 0, 2], [10, 0, 7], [22, -6, 11], [32, -11, 17]]; for (const [A, m] of [[loop, 26], [end, 12]]) { const c = new THREE.CatmullRomCurve3(A.map(([a, b, d]) => new THREE.Vector3(a, b, s * d))), q = [], nn = []; for (let i = 0; i <= m; i++) { const v = c.getPoint(i / m), r = F.on(k.p[0] + v.x, k.p[2] + v.z); q.push(add(r.p, r.n, 3.2 + (i / m < .5 ? 1.2 : 0) + 1.5 * sin(i / m * PI))); nn.push(r.n) } tube(q, 1.9, LACE, 6, .6, nn) } } } } }
    // pútko na päte
    if (t === 1 && o.loop && !lo) { const a = F.at(0, .78), p = F.top(0), c = new THREE.CatmullRomCurve3([[a[0] - 1.6, a[1]], [p[0] - 5.4, p[1] - 5], [p[0] - 7, p[1] + 6], [p[0] - 3, p[1] + 15], [p[0] + 3, p[1] + 10], [p[0] + 5.6, p[1] - 2], [p[0] + 6, p[1] - 14]].map(q => new THREE.Vector3(q[0], q[1], 0))), Q = []; for (let i = 0; i <= 22; i++) { const v = c.getPoint(i / 22); Q.push([-4, 4].map(z => [v.x, v.y, z])) } sheet(Q, so ? sh(so, .5) : lin("#285a5a"), (q, i) => [-1, .4, 0]) }
    // obe nohy: do sústavy modelu, váhy z najbližších vrcholov pôvodnej topánky
    const n = pos.length, A = new Float32Array(n * 6), Nn = new Float32Array(n * 6), CO = new Float32Array(n * 6), U = new Float32Array(n * 4), J = new Uint8Array(n * 8), Wt = new Uint8Array(n * 8), X = new Uint32Array(idx.length * 2);
    for (let k = 0; k < 2; k++) { const f = frame(G, P, k), r = frame(G, G.body.attributes.position.array, k), S = weights(G, r, k, JA, WA); for (let i = 0; i < n; i++) { const q = pos[i], v = nor[i], b = (k * n + i) * 3, x = q[0] / 1000, h = q[1] / 1000 - .003, z = q[2] / 1000; for (let j = 0; j < 3; j++) { A[b + j] = f.o[j] + f.dir[j] * x + f.up[j] * h + f.out[j] * z; Nn[b + j] = f.dir[j] * v[0] + f.up[j] * v[1] + f.out[j] * v[2]; CO[b + j] = col[i][j] } U[(k * n + i) * 2] = uv[i][0]; U[(k * n + i) * 2 + 1] = uv[i][1]; const w = S(q); for (let j = 0; j < 4; j++) { J[(k * n + i) * 4 + j] = w[j][0]; Wt[(k * n + i) * 4 + j] = w[j][1] } }
      for (let i = 0; i < idx.length; i += 3) { const b = k * idx.length + i; X[b] = k * n + idx[i]; X[b + 1] = k * n + idx[i + (k ? 1 : 2)]; X[b + 2] = k * n + idx[i + (k ? 2 : 1)] } }
    const g = new THREE.BufferGeometry(), a = (nm, d, s, q) => g.setAttribute(nm, new THREE.BufferAttribute(d, s, q)); a("position", A, 3); a("normal", Nn, 3); a("color", CO, 3); a("uv", U, 2); a("skinIndex", J, 4); a("skinWeight", Wt, 4, true); g.setIndex(new THREE.BufferAttribute(X, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g };
  let hi = null, lo = null; return { get hi() { return hi || (hi = build(0)) }, get lo() { return lo || (lo = build(1)) }, free() { if (hi) hi.dispose(); if (lo) lo.dispose() }, mat: texture(THREE, t, L) };
}
// hladké váhy kostí: mriežka 15 × 6 × 5 v obale topánky, v bode vážený priemer pôvodných vrcholov
const WC = new WeakMap();
function weights(G, r, k, JA, WA) {
  let c = WC.get(G.body); if (!c) WC.set(G.body, c = []); if (!c[k]) { const P = G.body.attributes.position.array, V = old(G).S[k].map(i => { const q = sub([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], r.o).map(v => v * 1000), d = a => q[0] * a[0] + q[1] * a[1] + q[2] * a[2]; return [d(r.dir), d(r.up), d(r.out), i] }), B = [...new Set(V.flatMap(v => [0, 1, 2, 3].filter(j => WA[v[3] * 4 + j]).map(j => JA[v[3] * 4 + j])))], NX = 15, NY = 6, NZ = 5, T = new Float32Array(NX * NY * NZ * B.length);
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) { const p = [x * 22 - 10, y * 24, z * 30 - 60], o = ((x * NY + y) * NZ + z) * B.length; let s = 0; for (const v of V) { const d = (v[0] - p[0]) ** 2 + (v[1] - p[1]) ** 2 + (v[2] - p[2]) ** 2, w = 1 / (d + 60) ** 2; s += w; for (let j = 0; j < 4; j++) { const q = WA[v[3] * 4 + j]; if (q) T[o + B.indexOf(JA[v[3] * 4 + j])] += w * q / 255 } } for (let j = 0; j < B.length; j++) T[o + j] /= s }
    c[k] = p => { const f = [(p[0] + 10) / 22, p[1] / 24, (p[2] + 60) / 30].map((v, j) => max(0, min([NX, NY, NZ][j] - 1.001, v))), i = f.map(floor), u = f.map((v, j) => v - i[j]), S = B.map(b => [b, 0]); for (let q = 0; q < 8; q++) { const a = [q & 1, q >> 1 & 1, q >> 2], w = a.reduce((s, v, j) => s * (v ? u[j] : 1 - u[j]), 1), o = (((i[0] + a[0]) * NY + i[1] + a[1]) * NZ + i[2] + a[2]) * B.length; for (let j = 0; j < B.length; j++) S[j][1] += w * T[o + j] }
      S.sort((a, b) => b[1] - a[1]); while (S.length < 4) S.push([0, 0]); const R = S.slice(0, 4), s = R.reduce((a, b) => a + b[1], 0), O = R.map(([b, w]) => [b, round(w / s * 255)]); O[0][1] += 255 - O.reduce((a, b) => a + b[1], 0); return O } }
  return c[k];
}
