import { CLUBN, strokes } from "./brand.js";
// Palice, ktoré drží golfista (Martin 29.12.: „driver by mal byť najdlhší s najväčšou hlavou a následne sa palice skracujú, hlavy želiez sú rovnaké“).
// L = dĺžka od konca gripu po hlavu (m), kľúče = CLUBS[].k v 3d/index.html. Všetky železá majú tú istú hlavu, líši sa len sklon úderovej plochy (loft).
// Súradnice palice: počiatok = koniec gripu, −y k hlave; B = smery hlavy v sústave palice pri postoji (x úder, y hore, z špička), aby podošva ležala rovno na zemi.
export const CLUB = {
  D: { L: 1.10, w: [1.06, 1.05, 1.14], loft: 10 }, "3d": { L: 1.06, w: [.80, .84, .80], loft: 15 }, H: { L: 1.02, w: [.56, .80, .74], loft: 21 },   // w = hĺbka, šírka, výška hlavy dreva
  "5ž": { L: .985, loft: 26 }, "7ž": { L: .955, loft: 33 }, "8ž": { L: .94, loft: 37 }, "9ž": { L: .925, loft: 41 }, PW: { L: .912, loft: 45 }, SW: { L: .90, loft: 54 }, P: { L: .84, off: [-.008, -.018] } };   // off = posun loptičky (dopredu, k špičke): stred hlavy puttera oproti osi násady
// ako hlboko pod koncom násady je podošva
export const soleOf = k => CLUB[k].w ? .012 + .0216 * CLUB[k].w[2] : .022;
const COL = { rubber: [.02, .02, .022], dark: [.012, .014, .02], steel: [.55, .57, .6], white: [.8, .8, .8], groove: [.16, .17, .18], mill: [.40, .41, .43], mill2: [.27, .28, .30], red: [.50, .004, .006], black: [.004, .004, .005],
  crown: [.045, .05, .058], crown2: [.022, .025, .03], gloss: [.006, .006, .008], face: [.085, .09, .095], face2: [.13, .135, .14], faceT: [.03, .032, .035], line: [.62, .63, .62], panel: [.15, .185, .18], shaft: [.20, .21, .225],
  hyb: [.016, .018, .028], hybC: [.036, .039, .058], blue: [.035, .22, .55], chrome: [.50, .515, .53], satin: [.30, .31, .325] };

export function clubGeo(THREE, k, B) {
  const { L, w, loft } = CLUB[k], P = [], N = [], C = [], I = [], V = (x, y, z) => new THREE.Vector3(x, y, z), e = V(0, -L, 0);
  const at = (x, y, z) => e.clone().addScaledVector(B[0], x).addScaledVector(B[1], y).addScaledVector(B[2], z);
  const push = (g, col, hard) => { if (hard === 1) crease(THREE, g); else g.computeVertexNormals(); const fc = typeof col === "function" && col; if (fc) { g = g.toNonIndexed(); g.setIndex([...Array(g.attributes.position.count).keys()]) } const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, c = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0); let s = 0; for (let i = 0; i < p.count; i++) c.add(a.fromBufferAttribute(p, i)); c.divideScalar(p.count);
    for (let i = 0; i < p.count; i++) s += a.fromBufferAttribute(p, i).sub(c).dot(b.fromBufferAttribute(n, i)); const f = hard !== 2 && s < 0 ? -1 : 1, q = COL[col];   // normály vždy von; col ako funkcia = farba podľa poradia trojuholníka
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i) * f, n.getY(i) * f, n.getZ(i) * f); C.push(...(fc ? COL[fc(i / 3 | 0)] : q)) }
    for (let i = 0; i < g.index.count; i += 3) { const [x, y, z] = [0, 1, 2].map(j => g.index.getX(i + j) + o); f < 0 ? I.push(x, z, y) : I.push(x, y, z) } };
  const grid = (rows, n) => { const g = new THREE.BufferGeometry(), v = [], ix = []; for (const r of rows) for (const q of r) v.push(q.x, q.y, q.z); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, b, b + n, a, b + n, a + n) } g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); return g };
  const lathe = (ps, n = 14) => grid(ps.map(([y, r]) => Array.from({ length: n }, (_, j) => V(Math.cos(j / n * 2 * Math.PI) * r, y, Math.sin(j / n * 2 * Math.PI) * r))), n);
  const ell = (f, nu = 24, nv = 12) => grid(Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu }, (_, j) => { const a = Math.PI * i / nv, b = 2 * Math.PI * j / nu; return at(...f(Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b) * Math.sin(a), a, b)) })), nu);
  const box = (c, s, tilt = 0) => { const g = new THREE.BoxGeometry(...s), p = g.attributes.position, co = Math.cos(tilt), si = Math.sin(tilt); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = at(c[0] + x * co - y * si, c[1] + x * si + y * co, c[2] + p.getZ(i)); p.setXYZ(i, q.x, q.y, q.z) } return g };
  push(lathe([[0, .0005], [0, .0135], [-.004, .0142], [-.12, .0128], [-.265, .0105], [-.268, .0095]]), "rubber");
  push(lathe([[-.262, .0075], [-L * .6, .006], [k === "P" ? -L + .060 : -L - .012, .0048]], 12), k === "H" ? "hyb" : w ? "shaft" : "steel");
  if (k === "P") putter(THREE, { L, B, at, push, lathe, grid, V });
  else if (w) wood(THREE, k, { L, w, at, push, lathe, grid, V });
  else iron(THREE, { L, loft, B, at, push, lathe, grid, V });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}

// ostré hrany (> 32°) ostanú ostré, zvyšok hladký
function crease(THREE, g) { const h = g.toNonIndexed(), p = h.attributes.position, n = p.count, F = [], M = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), K = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e5)).join();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); f.u = f.clone().normalize(); F.push(f); for (let j = 0; j < 3; j++) { const q = K(i + j); M.has(q) ? M.get(q).push(f) : M.set(q, [f]) } }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[i / 3 | 0]; a.set(0, 0, 0); for (const q of M.get(K(i))) if (q.u.dot(f.u) > .85) a.add(q); a.normalize().toArray(N, i * 3) }
  g.setAttribute("position", p); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex([...Array(n).keys()]) }

// putter podľa Martinovej fotky (29.12.): frézovaná čepeľ s dutinou vzadu, tri červené terčíky, 4 skrutky, čierna mieriaca ryska a zalomený krk; bez značky, na krku je názov strediska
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
    // názov strediska zdola nahor, čítané zozadu: u = pozdĺž krku, v = výška písma (k päte)
    const st = Math.min(.0053, .0212 / CLUBN.length); [...CLUBN].forEach((ch, i) => { for (const [a, b, c, d] of strokes(ch)) { const y = .0425 + (i - CLUBN.length / 2) * st + st * .12, U = st * .76, h = .0040, p = [y + a * U, zp - (b - .5) * h], q = [y + c * U, zp - (d - .5) * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]) + .0006; bx([xb - .0004, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [.0006, l, .0006], "black", Math.atan2(q[1] - p[1], q[0] - p[0])) } }) }
}

// drevá podľa Martinových fotiek (29.12.). Driver a 3-drevo: vypuklé čelo s bielymi ryhami pri špičke a päte, tmavý stred s tromi čiarami a krížikom, sivá korunka, čierna lesklá podošva so sivým panelom; bez značky, na paneli je názov strediska.
// Hybrid: matná tmavomodrá hlava, názov strediska vzadu na korunke, svetlá linka po zadnej hrane, čierny nastaviteľný adaptér s chrómovým krúžkom.
function wood(THREE, k, { L, w, at, push, lathe, grid, V }) {
  const [d, s, h] = w, z0 = .040 * s, HW = .0600 * s, TOP = .0295 * h / 1.14, YC = -soleOf(k) + TOP, HY = k === "H", TL = Math.tan(CLUB[k].loft * Math.PI / 180), FS = TOP / .0295, DP = .108 * d, XF = .0185, PI = Math.PI, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  const fx = (y, z) => -TL * y - z * z / .56 - y * y / .60;   // loft, vypuklosť čela do strán a zhora nadol
  // telo: t = 0 čelo … 1 chvost, f = uhol prierezu (0 špička, π/2 korunka, π päta, 3π/2 podošva)
  const S = (t, f, o = 0) => { const c = Math.cos(f), q = Math.sin(f), W = HW * (t < .36 ? .875 + .125 * Math.sin(t / .36 * PI / 2) : Math.pow(Math.max(0, 1 - ((t - .36) / .64) ** 2.2), .5));
    const env = Math.pow(Math.max(0, 1 - t ** 2.3), .62), yt = -.0045, z = W * pw(c, .86), k = z / HW;
    const up = (TOP * (.90 + .10 * Math.sin(Math.min(1, t / .3) * PI / 2)) - yt) * env, dn = (TOP * (.93 + .07 * Math.sin(Math.min(1, t / .25) * PI / 2)) + yt) * Math.pow(Math.max(0, 1 - t ** 1.9), .8);
    const y = yt + (q > 0 ? pw(q, .92) * up * (1 + .10 * k - .10 * (1 - t) * (k < 0 ? k * k * 2.2 : 0)) : pw(q, .80) * dn), e = Math.min(1, t / .03), r = Math.sqrt(1 - (1 - e) ** 2) * .0016 * Math.sqrt(Math.max(0, 1 - t ** 12));   // zaoblená hrana čela
    return [XF - t * DP + fx(y, z) * (1 - t) ** 2, y + q * (r + o) + YC, z + c * (r + o) + z0] };
  const P = (t, f, o) => at(...S(t, f, o)), NF = 72, T = [0, .006, .014, .03]; for (let i = 1; i <= 26; i++) T.push(.03 + .97 * Math.sin(i / 26 * PI / 2)); T.push(1);
  const cr = (t, f) => f > .10 * PI && f < .93 * PI;   // korunka
  push(grid(T.map(t => Array.from({ length: NF }, (_, j) => P(t, j / NF * 2 * PI))), NF), i => { const j = (i / 2 | 0) % NF, r = (i / 2 | 0) / NF | 0, t = T[r], f = (j + .5) / NF * 2 * PI; return HY ? (cr(t, f) ? "hybC" : "hyb") : cr(t, f) ? r < 4 ? "panel" : r === 9 ? "gloss" : r < 9 ? "crown" : "crown2" : "gloss" });
  // čelo: sústredné obrysy, vyklenuté
  const edge = f => { const p = S(0, f); return [p[2] - z0, p[1] - YC] }, FC = (y, z, o = 0) => at(XF + fx(y, z) + o, y + YC, z + z0), EC = [-.0015, .001];
  push(grid([1, .85, .65, .45, .25, .001].map(q => Array.from({ length: NF }, (_, j) => { const [z, y] = edge(j / NF * 2 * PI); return FC(EC[0] + (y - EC[0]) * q, EC[1] + (z - EC[1]) * q) })), NF), "face");
  const E = Array.from({ length: 721 }, (_, j) => edge(j / 720 * 2 * PI)), span = y => { let a = 9, b = -9; for (let j = 0; j < 720; j++) { const [z1, y1] = E[j], [z2, y2] = E[j + 1]; if ((y1 - y) * (y2 - y) <= 0 && y1 !== y2) { const z = z1 + (z2 - z1) * (y - y1) / (y2 - y1); a = Math.min(a, z); b = Math.max(b, z) } } return a < b ? [a + .0014, b - .0014] : null };
  // pásik po ploche fn(u, v, zdvih) medzi dvoma bodmi
  const rib = (fn, u0, v0, u1, v1, wd, col, o = .00012, n = 6, su = 1) => { const l = Math.hypot((u1 - u0) * su, v1 - v0) || 1, a = -(v1 - v0) / l * wd / 2 / su, b = (u1 - u0) * su / l * wd / 2, v = [], ix = []; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, q = v0 + (v1 - v0) * i / n; for (const g of [-1, 1]) { const p = fn(u + a * g, q + b * g, o); v.push(p.x, p.y, p.z) } if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 3, k, k + 3, k + 2) } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); decal(g, col, fn, (u0 + u1) / 2, (v0 + v1) / 2) };
  // nálepka: normály od povrchu von
  const decal = (g, col, fn, u, v) => { const c = fn(u, v, 0), n = fn(u, v, .002).sub(c); g.computeVertexNormals(); const a = g.attributes.normal, t = V(0, 0, 0); let q = 0; for (let i = 0; i < a.count; i++) q += t.fromBufferAttribute(a, i).dot(n); if (q < 0) { const ix = [...g.index.array]; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix) } push(g, col, 2) };
  const F = (z, y, o) => FC(y, z, o), tz = y => (.0205 - .10 * y) * s, hz = -.0265 * s;   // deliace čiary: k špičke šikmá, k päte zvislá
  const clip = (y, a, b) => { const q = span(y); if (!q) return null; a = Math.max(a, q[0]); b = Math.min(b, q[1]); return b - a > .002 ? [a, b] : null }, row = (y, a, b, wd, col, o, n) => { const q = clip(y, a, b); if (q) rib(F, q[0], y, q[1], y, wd, col, o, n) };
  for (let i = -24; i <= 24; i++) { const y = i * .00115 * FS; row(y, tz(y), .06, .00062, i % 5 ? "faceT" : "line", .00012, 5); row(y, hz, tz(y), .0004, i % 2 ? "face2" : "faceT", .0001, 8); if (i % 4 === 0) row(y, -.06, hz, .0008, "line", .00012, 4); else row(y, -.06, hz, .0006, "faceT", .00012, 4) }
  const col = (zf, wd) => { let a = 9, b = -9; for (let i = -300; i <= 300; i++) { const y = i * .0001, q = span(y); if (q && zf(y) > q[0] && zf(y) < q[1]) { a = Math.min(a, y); b = Math.max(b, y) } } if (a < b) rib(F, zf(a), a, zf(b), b, wd, "line", .0002, 12) };
  col(tz, .0007); col(() => hz, .0007);
  for (const [y, q] of [[.0065, .0075], [0, .0125], [-.0065, .0075]].map(q => q.map(v => v * FS))) rib(F, -.0035 - q, y, -.0035 + q, y, .0011, "line", .00025, 6); rib(F, -.0035, -.0028, -.0035, .0028, .0004, "line", .0003, 2);
  // sivé panely vzadu na podošve (pri špičke s názvom strediska) a tmavá zalomená linka
  const quad = (a, col, o, n = 10) => { const v = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = i / n, y = j / n, m = q => (a[0][q] * (1 - x) + a[1][q] * x) * (1 - y) + (a[3][q] * (1 - x) + a[2][q] * x) * y, p = P(m(0), m(1), o); v.push(p.x, p.y, p.z); if (i < n && j < n) { const k = i * (n + 1) + j; ix.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1) } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); decal(g, col, P, (a[0][0] + a[2][0]) / 2, (a[0][1] + a[2][1]) / 2) };
  if (!HY) for (const m of [0, 1]) { const A = f => m ? 3 * PI - f : f;   // m = zrkadlovo pri päte
    quad([[.40, A(6.20)], [.90, A(6.20)], [.90, A(5.35)], [.54, A(5.35)]], "panel", .0003);
    rib((u, v, o) => P(u, A(v), o), .47, 6.02, .86, 6.02, .07, "crown2", .0005, 10); rib((u, v, o) => P(u, A(v), o), .47, 6.05, .44, 6.18, .02, "crown2", .0005, 4, 3) }
  if (!HY) { const n = CLUBN.length, st = Math.min(.075, .30 / n); [...CLUBN].forEach((ch, i) => { for (const [a, b, c, e] of strokes(ch)) { const t = x => .84 - (i + x * .74) * st, f = y => 5.50 + y * .30; rib(P, t(a), f(b), t(c), f(e), .045, "gloss", .0006, 4, 5) } }) }
  // názov na korunke hybridu (čítaný zozadu, od päty k špičke) a svetlá linka po zadnej hrane
  if (HY) { const R = (u, v, o) => { const f = PI * .76 - u, t = .80 - v; return P(t, f, o) }, n = CLUBN.length, st = Math.min(.155, .62 / n); [...CLUBN].forEach((ch, i) => { for (const [a, b, c, e] of strokes(ch)) for (const [wd, col, o] of [[.034, "line", .0002], [.017, "blue", .0004]]) rib(R, (i + a * .74 + b * .12) * st, b * .125, (i + c * .74 + e * .12) * st, e * .125, wd, col, o, 4) });
    for (const m of [0, 1]) rib((u, v, o) => P(u, (m ? .07 * PI : .955 * PI) + v, o), .35, 0, .999, 0, .05, "panel", .00025, 24) }
  // hosel: plynulý prechod z korunky, adaptér s krúžkom a objímka násady
  push(lathe([[-L - .022, .0175], [-L - .014, .0148], [-L - .006, .0120], [-L + .002, .0100], [-L + .012, .0085], [-L + .022, .0078]], 24), HY ? "hybC" : "crown"); push(lathe([[-L + .022, .0078], [-L + .0224, .0081], [-L + .0250, .0081], [-L + .0254, .0076]], 24), "chrome", 1);
  if (HY) { push(lathe([[-L + .0252, .0079], [-L + .040, .0078], [-L + .0402, .0076], [-L + .0408, .0076], [-L + .0410, .0078], [-L + .062, .0072]], 24), "gloss", 1); push(lathe([[-L + .062, .0072], [-L + .0626, .0072], [-L + .0626, .0062], [-L + .0615, .0060]], 24), "line", 1) }
  else push(lathe([[-L + .0252, .0075], [-L + .046, .0070], [-L + .060, .0052]], 24), "gloss");
}

// železá podľa Martinovej fotky (29.12.): leštená čepeľ, vzadu pri podošve zosilnený matný chrbát s názvom strediska, dvoma skrutkami a čiernou vložkou, na podošve loft; jedna hlava pre všetky, líši sa len sklon
const DIG = ["0121 2125 2505 0105", "2125", "0121 2123 2303 0305 0525", "0121 2125 0525 0323", "0103 0323 2125", "2101 0103 0323 2325 2505", "2101 0105 0525 2523 2303", "0121 2125", "0121 2125 2505 0501 0323", "2303 0301 0121 2125 2505"];
function iron(THREE, { L, loft, B, at, push, lathe, grid, V }) {
  const t = loft * Math.PI / 180, cb = Math.cos(t), sb = Math.sin(t), X0 = .0125, Y0 = -.0215, M = .019, Z0 = .011, Z1 = .076, sq = v => Math.sqrt(Math.max(0, 1 - v * v));
  const W = (d, y, z) => at(X0 - cb * d - sb * y, Y0 - sb * d + cb * y, z);   // d = dozadu od líca, y = hore po líci
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, md = .025;
  const top = z => { const T = .030 + .0265 * Math.min(1, Math.max(0, z) / .060); return z < .056 ? T : md + (T - md) * sq((z - .056) / (Z1 - .056)) }, bot = z => z < .050 ? 0 : md * (1 - sq((z - .050) / (Z1 - .050)));
  const dm = (y, d) => Math.max(.0030, Math.min(d, (cb * y - .0030) / Math.max(.05, sb))), TR = .0165 + .0075 * sb;   // chrbát nesmie pod podošvu
  const sec = z => { const T = top(z), b = bot(z), kt = sm(.048, Z1, z), th = d => d * (1 - kt) + Math.min(d, .0062) * kt, m = Math.min(b + (M - .001) * (1 - .55 * sm(.058, Z1, z)), T - .003), f = y => b + (m - b) * y / (M - .001), H = (T - m);
    const q = [[0, b + .0008], [0, T - .0008], [.0007, T], [.0028, T], [.0035, T - .0008], [.0042, m + H * .35 + .003], [.0046, m + Math.min(.0042, H * .4)], [.0060, m + Math.min(.0036, H * .34)], [dm(m, .0082), m + .0006], [dm(m, .0092), m - .0006], [dm(f(.0075), .0118), f(.0075)]].map(([d, y]) => W(th(d), y, z));
    const g = b * cb, P = (x, y) => at(X0 - sb * b - th(x), Y0 + g + y, z); q.push(P(TR, .0042), P(TR + .0006, .0026), P(TR - .0012, .0008), P(TR * .55, 0), P(.0022, .0004)); return q };
  const zs = []; for (let i = 0; i <= 26; i++) zs.push(Z0 + (.052 - Z0) * i / 26); for (let i = 1; i <= 16; i++) zs.push(.052 + (Z1 - .0001 - .052) * Math.sin(i / 16 * Math.PI / 2));
  const R = zs.map(sec), n = R[0].length, cap = r => { const m = V(0, 0, 0); for (const p of r) m.add(p); m.divideScalar(n); return r.map(p => p.clone().lerp(m, .999)) };
  // krk prechádza oblúkom z kruhu na násade do prierezu päty (jedna plocha s čepeľou)
  const fl = v => { v = v.clone(); v.y = 0; return v.normalize() }, D0 = fl(B[0]), D2 = fl(B[2]), c0 = V(0, 0, 0); for (const p of R[0]) c0.add(p); c0.divideScalar(n);
  const an = p => { const q = p.clone().sub(c0); return Math.atan2(q.dot(B[1]) / .015, q.dot(B[0]) / .009) }, AN = R[0].map((_, j) => an(R[0][0]) + j / n * 2 * Math.PI), ci = y => AN.map(a => V(0, y, 0).addScaledVector(D0, Math.cos(a) * .0068).addScaledVector(D2, Math.sin(a) * .0068)), h0 = ci(-L + .010), NH = 14, HR = [ci(-L + .040)];
  for (let i = 0; i < NH; i++) { const u = i / NH, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, c = -2 * u ** 3 + 3 * u * u, d = u ** 3 - u * u; HR.push(h0.map((p, j) => p.clone().multiplyScalar(a).addScaledVector(R[0][j], c).add(V(0, -.030 * b, 0)).addScaledVector(B[2], .022 * d))) }
  push(grid([...HR, ...R, cap(R[R.length - 1])], n), i => { const j = (i / 2 | 0) % n, k = ((i / 2 | 0) / n | 0) - HR.length, z = k < 0 ? -1 : zs[Math.min(zs.length - 1, k)]; return k < 0 ? "chrome" : j === 0 ? "satin" : j >= 6 && j <= 7 && z > .014 && z < .056 ? "gloss" : j >= 8 && j <= 10 ? "satin" : "chrome" }, 1);
  // zadná plocha chrbta: z k špičke, v = 0 dolu … 1 hore; podošva: u = 0 vpredu … 1 vzadu
  const BD = B[0].clone().multiplyScalar(-cb).addScaledVector(B[1], -sb), pl = (z, i, k, f) => { const r = sec(z); return r[i].clone().lerp(r[k], f) }, nr = (fn, u, v) => { const e = 1e-4, a = fn(u, v), b = fn(u + e, v).sub(a), c = fn(u, v + e).sub(a); return b.cross(c).normalize() };
  const out = (fn, u, v, o) => { const p = fn(u, v), m = nr(fn, u, v); if (m.dot(fn === FA ? B[0] : fn === SO ? B[1] : BD) * (fn === SO ? -1 : 1) < 0) m.negate(); return p.addScaledVector(m, o) };
  const BK = (z, v) => pl(z, 10, 9, v), SO = (z, v) => pl(z, 14, 13, v), FA = (z, y) => W(0, y, z);
  const rib = (fn, u0, v0, u1, v1, wd, col, o, asp = 1) => { const du = u1 - u0, dv = (v1 - v0) * asp, l = Math.hypot(du, dv) || 1, a = -dv / l * wd / 2, b = du / l * wd / 2 / asp, q = [[u0 - a, v0 - b], [u0 + a, v0 + b], [u1 + a, v1 + b], [u1 - a, v1 - b]].map(([u, v]) => out(fn, u, v, o)), g = new THREE.BufferGeometry(); flat(g, q, [0, 1, 2, 0, 2, 3], col, out(fn, (u0 + u1) / 2, (v0 + v1) / 2, .002).sub(fn((u0 + u1) / 2, (v0 + v1) / 2))) };
  const flat = (g, q, ix, col, m) => { const c = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])); if (c.dot(m) < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setAttribute("position", new THREE.Float32BufferAttribute(q.flatMap(p => [p.x, p.y, p.z]), 3)); g.setIndex(ix); push(g, col, 2) };
  const bh = BK(.035, 1).distanceTo(BK(.035, 0));   // výška plochy v metroch
  { const c = CLUBN.length, st = Math.min(.0072, .030 / c), h = Math.min(.0062, (loft > 42 ? .02 : bh) * .62) / (loft > 42 ? .0145 : bh), v0 = .5 - h / 2, zc = .034, TX = loft > 42 ? (z, v) => pl(z, 5, 4, .1 + v * .8) : BK, tw = loft > 42 ? TX(.034, 1).distanceTo(TX(.034, 0)) : bh; [...CLUBN].forEach((ch, i) => { for (const [a, b, e, f] of strokes(ch)) { const u = (x, y) => zc + (i - c / 2 + .12 + x * .76 + (y - .5) * .14) * st; rib(TX, u(a, b), v0 + b * h, u(e, f), v0 + f * h, .0010, "black", .00015, tw) } }) }
  for (const z of [.0155, .0525]) { const c = BK(z, .5), m = out(BK, z, .5, 1).sub(c), a = BK(z + .001, .5).sub(c).normalize(), b = m.clone().cross(a), rr = Math.min(.0036, bh * .40), ring = (r, o, N = 20) => Array.from({ length: N }, (_, j) => c.clone().addScaledVector(a, Math.cos(j / N * 6.2832) * r).addScaledVector(b, Math.sin(j / N * 6.2832) * r).addScaledVector(m, o));   // skrutky
    const dk = (r, o, col, N = 20) => flat(new THREE.BufferGeometry(), [c.clone().addScaledVector(m, o), ...ring(r, o, N)], Array.from({ length: N }, (_, j) => [0, 1 + j, 1 + (j + 1) % N]).flat(), col, m);
    dk(rr, .0002, "black"); dk(rr * .82, .0004, "chrome"); dk(rr * .5, .0006, "black", 6); dk(rr * .2, .0008, "chrome", 8) }
  { const g = String(loft); [...g].forEach((ch, i) => { for (const q of DIG[+ch].split(" ")) { const [a, b, c, d] = [...q].map(Number), U = (x) => .049 - (g.length - 1 - i) * .0042 + x * .0013, v = y => .30 + (y - 1) / 4 * .55; rib(SO, U(a), v(b), U(c), v(d), .0007, "black", .00015, .008) } }) }
  for (let i = 0; i < 11; i++) { const y = .005 + i * .0034, z1 = .052; let z0 = .0145; while (z0 < z1 && top(z0) < y + .003) z0 += .001; rib(FA, z0, y, z1, y, .0008, "groove", .00012) }   // drážky
  push(lathe([[-L + .0395, .0069], [-L + .0415, .0070], [-L + .066, .0052]], 24), "gloss");   // čierna objímka
}
