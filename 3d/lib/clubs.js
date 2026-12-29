// Palice, ktoré drží golfista (Martin 29.12.: „driver by mal byť najdlhší s najväčšou hlavou a následne sa palice skracujú, hlavy želiez sú rovnaké“).
// L = dĺžka od konca gripu po hlavu (m), kľúče = CLUBS[].k v 3d/index.html. Všetky železá majú tú istú hlavu, líši sa len sklon úderovej plochy (loft).
// Súradnice palice: počiatok = koniec gripu, −y k hlave; B = smery hlavy v sústave palice pri postoji (x úder, y hore, z špička), aby podošva ležala rovno na zemi.
export const CLUB = {
  D: { L: 1.10, w: [1.06, 1.05, 1.14] }, "3d": { L: 1.06, w: [.80, .84, .80] }, H: { L: 1.02, w: [.56, .80, .74] },   // w = hĺbka, šírka, výška hlavy dreva
  "5ž": { L: .985, loft: 26 }, "7ž": { L: .955, loft: 33 }, "8ž": { L: .94, loft: 37 }, "9ž": { L: .925, loft: 41 }, PW: { L: .912, loft: 45 }, SW: { L: .90, loft: 54 }, P: { L: .84, off: [-.008, -.018] } };   // off = posun loptičky (dopredu, k špičke): stred hlavy puttera oproti osi násady
// ako hlboko pod koncom násady je podošva
export const soleOf = k => CLUB[k].w ? .012 + .0216 * CLUB[k].w[2] : .022;
const COL = { rubber: [.02, .02, .022], dark: [.012, .014, .02], steel: [.55, .57, .6], white: [.8, .8, .8], groove: [.16, .17, .18], mill: [.40, .41, .43], mill2: [.27, .28, .30], red: [.50, .004, .006], black: [.004, .004, .005] };

export function clubGeo(THREE, k, B) {
  const { L, w, loft } = CLUB[k], P = [], N = [], C = [], I = [], V = (x, y, z) => new THREE.Vector3(x, y, z), e = V(0, -L, 0);
  const at = (x, y, z) => e.clone().addScaledVector(B[0], x).addScaledVector(B[1], y).addScaledVector(B[2], z);
  const push = (g, col, hard) => { if (hard) crease(THREE, g); else g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, c = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0); let s = 0; for (let i = 0; i < p.count; i++) c.add(a.fromBufferAttribute(p, i)); c.divideScalar(p.count);
    for (let i = 0; i < p.count; i++) s += a.fromBufferAttribute(p, i).sub(c).dot(b.fromBufferAttribute(n, i)); const f = s < 0 ? -1 : 1, q = COL[col];   // normály vždy von
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i) * f, n.getY(i) * f, n.getZ(i) * f); C.push(...q) }
    for (let i = 0; i < g.index.count; i += 3) { const [x, y, z] = [0, 1, 2].map(j => g.index.getX(i + j) + o); f < 0 ? I.push(x, z, y) : I.push(x, y, z) } };
  const grid = (rows, n) => { const g = new THREE.BufferGeometry(), v = [], ix = []; for (const r of rows) for (const q of r) v.push(q.x, q.y, q.z); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, b, b + n, a, b + n, a + n) } g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); return g };
  const lathe = (ps, n = 14) => grid(ps.map(([y, r]) => Array.from({ length: n }, (_, j) => V(Math.cos(j / n * 2 * Math.PI) * r, y, Math.sin(j / n * 2 * Math.PI) * r))), n);
  const ell = (f, nu = 24, nv = 12) => grid(Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu }, (_, j) => { const a = Math.PI * i / nv, b = 2 * Math.PI * j / nu; return at(...f(Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b) * Math.sin(a), a, b)) })), nu);
  const box = (c, s, tilt = 0) => { const g = new THREE.BoxGeometry(...s), p = g.attributes.position, co = Math.cos(tilt), si = Math.sin(tilt); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = at(c[0] + x * co - y * si, c[1] + x * si + y * co, c[2] + p.getZ(i)); p.setXYZ(i, q.x, q.y, q.z) } return g };
  push(lathe([[0, .0005], [0, .0135], [-.004, .0142], [-.12, .0128], [-.265, .0105], [-.268, .0095]]), "rubber");
  push(lathe([[-.262, .0075], [-L * .6, .006], [k === "P" ? -L + .060 : -L - .012, .0048]], 12), w ? "dark" : "steel");
  if (k === "P") putter(THREE, { L, B, at, push, lathe, grid, V });
  else {
  push(lathe([[-L + .035, .0062], [-L + .03, .0068], [-L - .018, .0068]], 12), "steel");
  push(lathe([[-L + .06, .0055], [-L + .034, .0072]], 12), "dark");   // čierna objímka
  if (w) { const [d, s, h] = w, z0 = .040 * s;   // drevo: korunka, oceľová plocha, biela značka
    push(ell((z, x, y) => { const X = x > 0 ? Math.min(.004, -.047 * d + .13 * d * x) : -.047 * d + .058 * d * x; const hh = .030 * h * (1 - .35 * Math.max(0, Math.min(1, -x))); return [X + .010 - .006 * z * z, y * hh * (y > 0 ? 1 : .72) - .012, z * .060 * s + z0] }, 28, 14), "dark");
    push(ell((z, x, y, a, b) => [.0175 - .005 * z * z + .0006 * Math.sin(b), y * .0225 * h - .010, z * .047 * s + z0], 20, 10), "steel");
    push(box([-.012 * d, .030 * h - .0145, z0], [.012, .002, .003]), "white") }
  else { const t = loft * Math.PI / 180, cb = Math.cos(t), sb = Math.sin(t);   // železo: jedna hlava pre všetky, natočená o loft
    const face = (x, y, z) => [.004 + cb * x - sb * y, -.018 + sb * x + cb * y, .036 + z];
    push(ell((z, x, y, a, b) => { const r = Math.sin(a) ** .35, h = .022 + .013 * (z + 1) / 2; return face(Math.cos(b) * r * .0045, h + Math.sin(b) * r * h, z * .040) }, 20, 14), "steel");
    for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(.0006, .0011, .046), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const q = at(...face(p.getX(j) + .0046, .010 + i * .0052 + p.getY(j), p.getZ(j) + .001)); p.setXYZ(j, q.x, q.y, q.z) } push(g, "groove") }   // drážky
    push(ell((z, x, y) => [-.004 + .013 * x, -.018 + .007 * y, .036 + .038 * z], 12, 10), "steel");
    push(ell((z, x, y) => [-.002 + .008 * x, -.004 + .013 * y, .004 + .012 * z], 10, 10), "steel") } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}

// ostré hrany (> 32°) ostanú ostré, zvyšok hladký
function crease(THREE, g) { const h = g.toNonIndexed(), p = h.attributes.position, n = p.count, F = [], M = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), K = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e5)).join();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); f.u = f.clone().normalize(); F.push(f); for (let j = 0; j < 3; j++) { const q = K(i + j); M.has(q) ? M.get(q).push(f) : M.set(q, [f]) } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[i / 3 | 0]; a.set(0, 0, 0); for (const q of M.get(K(i))) if (q.u.dot(f.u) > .85) a.add(q); a.normalize().toArray(N, i * 3) }
  g.setAttribute("position", p); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex([...Array(n).keys()]) }

// putter podľa Martinovej fotky (29.12.): frézovaná čepeľ s dutinou vzadu, tri červené terčíky, 4 skrutky, čierna mieriaca ryska a zalomený krk; bez značky, na krku je APEX
function putter(THREE, { L, B, at, push, lathe, grid, V }) {
  const H = (x, y, z) => at(x, y - .024, z), ub = [B[0].y, B[1].y, B[2].y], ax = h => [ub[0] / ub[1] * h, ub[2] / ub[1] * h], zp = ax(.043)[1], Z0 = zp - .028, Z1 = Z0 + .118, ZC = (Z0 + Z1) / 2, XF = .004;   // H: x úder, y od podošvy, z k špičke; zp = krk
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
  // prierez [x od líca dozadu, y]: plece (päta, špička) a dutina v strede, medzi nimi plynulý prechod
  const SH = [[0, .0015], [0, .0245], [.0008, .0253], [.0098, .0253], [.0106, .0246], [.0112, .0196], [.0125, .0188], [.0200, .0165], [.0212, .0150], [.0235, .0132], [.0280, .0118], [.0300, .0100], [.0304, .0060], [.0290, .0022], [.0262, .0004], [.0140, 0], [.0014, .0004]],
    CV = [[0, .0015], [0, .0245], [.0008, .0253], [.0098, .0253], [.0106, .0246], [.0107, .0190], [.0108, .0120], [.0112, .0070], [.0128, .0056], [.0200, .0056], [.0236, .0060], [.0262, .0064], [.0290, .0050], [.0285, .0018], [.0262, .0004], [.0140, 0], [.0014, .0004]];
  const zs = []; for (let i = 0; i <= 6; i++) zs.push(Z0 + .006 * (1 - Math.cos(i / 6 * Math.PI / 2))); for (let i = 1; i < 44; i++) zs.push(Z0 + .006 + i / 44 * .106); for (let i = 6; i >= 0; i--) zs.push(Z1 - .006 * (1 - Math.cos(i / 6 * Math.PI / 2)));
  const CA = ZC - .0295, CB = ZC + .0275;   // okraje dutiny
  const sec = z => { const e = Math.min(z - Z0, Z1 - z), r = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - e / .006) ** 2)), dp = .60 + .40 * Math.pow(Math.max(0, Math.min(1, e / .016)), .5), c = sm(CA - .003, CA + .003, z) * (1 - sm(CB - .003, CB + .003, z)), c2 = sm(CA - .012, CA + .006, z) * (1 - sm(CB - .006, CB + .012, z)), cam = .0022 * ((z - ZC) / .059) ** 2;
    return SH.map(([x, y], i) => { const w = i > 9 && i < 13 ? c2 : c, X = (x * (1 - w) + CV[i][0] * w) * (x > .012 ? dp : 1), Y = y * (1 - w) + CV[i][1] * w; return H(XF - X, .0127 + (Y - .0127) * (.80 + .20 * r) + cam * (1 - Y / .0253), z) }) };
  const rows = zs.map(sec), mid = r => { const m = V(0, 0, 0); for (const p of r) m.add(p); m.divideScalar(r.length); return r.map(p => p.clone().lerp(m, .999)) };
  push(grid([mid(rows[0]), ...rows, mid(rows[rows.length - 1])], SH.length), "mill", 1);
  const bx = (c, s, col, tz = 0) => { const g = new THREE.BoxGeometry(...s), p = g.attributes.position, co = Math.cos(tz), si = Math.sin(tz); for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), q = H(c[0] + p.getX(i), c[1] + y * co - z * si, c[2] + y * si + z * co); p.setXYZ(i, q.x, q.y, q.z) } push(g, col, 1) };
  // kruhové diely na zadnej stene dutiny (os = x); prof = [x, r]
  const disc = (y, z, prof, col, n = 20) => push(grid(prof.map(([x, r]) => Array.from({ length: n }, (_, j) => H(x, y + Math.cos(j / n * 6.2832) * r, z + Math.sin(j / n * 6.2832) * r))), n), col, 1);
  const W = XF - .0108, zc = (CA + CB) / 2;
  { const y0 = .0085, y1 = .0215, w = .0265, R = .0035, o = []; for (const [cy, cz, a0] of [[y1 - R, w - R, 0], [y1 - R, -w + R, 1], [y0 + R, -w + R, 2], [y0 + R, w - R, 3]]) for (let i = 0; i <= 5; i++) { const a = (a0 + i / 5) * Math.PI / 2; o.push([cy + Math.cos(a - 0) * R * 0 + (a0 === 0 || a0 === 3 ? 0 : 0) + R * Math.cos(a), cz, a]) }
    const ring = (x, q) => o.map(([, , a], i) => { const k = i / 6 | 0, cy = k < 1 || k > 2 ? y1 - R : y0 + R, cz = k < 2 ? w - R : -w + R; return H(x, cy + Math.cos(a) * (R - q), zc + cz + Math.sin(a) * (R - q)) }), rr = [ring(W + .001, 0), ring(W - .0005, 0), ring(W - .0008, .0003)], m = rr[2].map(() => H(W - .0008, (y0 + y1) / 2, zc)); push(grid([...rr, m], o.length), "mill2", 1) }   // doštička
  for (const d of [-1, 0, 1]) { const z = zc + d * .0128; disc(.0150, z, [[W, .0058], [W - .0016, .0057], [W - .0018, .0052], [W - .0012, .0048]], "mill"); disc(.0150, z, [[W, .0048], [W - .0013, .0047], [W - .0016, .0043], [W - .0016, .0001]], "red") }
  for (const sz of [-1, 1]) for (const y of [.0186, .0116]) { const z = zc + sz * .0227; disc(y, z, [[W, .0021], [W - .0010, .0021], [W - .0010, .0001]], "black", 12); disc(y, z, [[W, .0016], [W - .0014, .0015], [W - .0014, .0001]], "steel", 12); disc(y, z, [[W, .0007], [W - .0016, .0007], [W - .0016, .0001]], "black", 6) }
  bx([XF - .0195, .0058, zc], [.0135, .0011, .0014], "black"); bx([XF - .0253, .0062, zc], [.0050, .0011, .0014], "black");   // mieriaca ryska
  for (const [a, b] of [[Z0 + .004, zp - .008], [CB + .006, Z1 - .004]]) for (let i = 0; i < 4; i++) bx([XF - .0136 - i * .0017, .01855 - i * .00052, (a + b) / 2], [.0004, .0004, b - a], "mill2");   // stopy po fréze
  // krk: zvislý stĺpik za lícom, hore predsunutý pod objímku násady
  const X1 = XF - .0052, NP = 24, ang = Array.from({ length: NP }, (_, j) => [Math.cos(j / NP * 6.2832), Math.sin(j / NP * 6.2832)]), sq = (c, q) => (Math.abs(c) ** 6 + Math.abs(q) ** 6) ** (-1 / 6);
  const post = (y, x0, x1, w) => ang.map(([c, q]) => { const m = sq(c, q); return H((x0 + x1) / 2 + c * m * (x1 - x0) / 2, y, zp + q * m * w) });
  const fl = v => { v = v.clone(); v.y = 0; return v.normalize() }, D0 = fl(B[0]), D2 = fl(B[2]), cir = (y, r) => ang.map(([c, q]) => V(0, y, 0).addScaledVector(D0, c * r).addScaledVector(D2, q * r));   // hore prejde do kruhu kolmého na násadu
  const pt = post(.0555, X1 - .0055, X1 + .0045, .0056), c1 = cir(-L + .0500, .0078);
  push(grid([post(.018, X1 - .0062, X1 + .0050, .0085), post(.0255, X1 - .0060, X1 + .0048, .0070), post(.0285, X1 - .0055, X1 + .0045, .0056), pt, ...[.3, .65, 1].map(k => pt.map((p, i) => p.clone().lerp(c1[i], k))), cir(-L + .0525, .0078), cir(-L + .0528, .0070)], NP), "mill", 1);
  push(lathe([[-L + .0520, .0072], [-L + .0532, .0074], [-L + .0690, .0074], [-L + .0705, .0069], [-L + .0705, .0044]], 24), "mill", 1);
  { const xb = X1 - .0055, y0 = .0305, y1 = .0545, R = .0037, n = 24, ov = (x, r) => Array.from({ length: n }, (_, j) => { const a = j / n * 6.2832, c = Math.cos(a), s = Math.sin(a); return H(x, (c > 0 ? y1 - R : y0 + R) + c * r, zp + s * r) }); push(grid([ov(xb + .0004, R), ov(xb - .0003, R), ov(xb - .0003, .0001)], n), "mill2", 1);
    // APEX zdola nahor, čítané zozadu: u = pozdĺž krku, v = výška písma (k päte)
    const T = { A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.2, .36, .8, .36]], P: [[0, 0, 0, 1], [0, 1, .9, 1], [.9, 1, .9, .48], [.9, .48, 0, .48]], E: [[0, 0, 0, 1], [0, 1, .95, 1], [0, .5, .8, .5], [0, 0, .95, 0]], X: [[0, 0, 1, 1], [0, 1, 1, 0]] };
    [..."APEX"].forEach((ch, i) => { for (const [a, b, c, d] of T[ch]) { const y = .0323 + i * .0053, U = .0040, h = .0040, p = [y + a * U, zp - (b - .5) * h], q = [y + c * U, zp - (d - .5) * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]) + .0006; bx([xb - .0004, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [.0006, l, .0006], "black", Math.atan2(q[1] - p[1], q[0] - p[0])) } }) }
}
