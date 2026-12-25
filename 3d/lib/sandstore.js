// v576 (Martin 25.12.: „nie sú to reálne bunkre, ide len o veľkú zásobáreň pieskoviska“): skládka piesku medzi jamkami 11, 16 a 17.
// Tvar valu (podkova ~5 m vysoká, otvorená na juh) je zo skutočného terénu DMR 5.0; tento modul pridá navozené kopy piesku, bledý piesok, štrkový príjazd,
// dno s burinou a divoký porast okolo (podľa šikmého a kolmého záberu mapy.com 2023).
// Dáta (apex.json objects, súradnice ENU): {t:"sandstore", p:[stred], out:[[…]] okraj porastu, core:[[…]] val s pätou, sand:[[…polygón]…], floor:[[…]] dno,
//   heaps:[[e,n,polomer,výška]…], track:[{w,p}…] vyjazdené koľaje, dirt:[{w,p}…] holá hlina}
const pip = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c };
const segD = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / l)); return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy) };
const lineD = (x, y, P) => { let m = 1e9; for (let i = 1; i < P.length; i++) m = Math.min(m, segD(x, y, P[i - 1], P[i])); return m };
const polyD = (x, y, P) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) m = Math.min(m, segD(x, y, P[j], P[i])); return pip(x, y, P) ? -m : m };   // záporné = vnútri
const ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const box = (P, m) => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x) - m, Math.max(...x) + m, Math.min(...y) - m, Math.max(...y) + m] };
const inB = (b, e, n) => e >= b[0] && e <= b[1] && n >= b[2] && n <= b[3];

export function sandStore(O) {
  const bC = box(O.core, 6), bO = box(O.out, 0), HB = box(O.heaps, 4);
  // výška kôp nad terénom: zaoblené kužele, susedné sa zlievajú (mäkké maximum)
  const heap = (e, n) => { if (!inB(HB, e, n)) return 0; let s = 0; for (const [x, y, r, h] of O.heaps) { const d2 = (e - x) ** 2 + (n - y) ** 2; if (d2 > r * r) continue; const t = Math.sqrt(d2) / r, v = h * (1 - t) * (1 + t * .9 - t * t * .9); s += v * v * v } return Math.cbrt(s) };
  const core = (e, n) => inB(bC, e, n) ? 1 - ss(polyD(e, n, O.core) / 5) : 0;   // 1 na vale, do 5 m od päty klesne na 0
  return { O, bC, bO, heap, core, inCore: (e, n) => inB(bC, e, n) && pip(e, n, O.core), deep: (e, n, m) => inB(bO, e, n) && polyD(e, n, O.out) < -m, inSand: (e, n) => inB(bO, e, n) && O.sand.some(P => pip(e, n, P)) };
}

const TEX = new Map();
// textúra celej plochy (6 px/m): farba podľa vzdialenosti od obrysov, okraje rozbité šumom; okraj porastu do priesvitna
function paint(THREE, S) {
  const O = S.O; if (TEX.has(O)) return TEX.get(O);
  const [ea, eb, na, nb] = S.bO, K = 6, w = Math.round((eb - ea) * K), h = Math.round((nb - na) * K), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const x = cv.getContext("2d"), im = x.createImageData(w, h), D = im.data;
  let sd = 4177; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = 128, L = Array.from({ length: N * N }, rnd), sm = t => t * t * (3 - 2 * t);
  const vn = (u, v) => { const i = Math.floor(u), j = Math.floor(v), f = sm(u - i), g = sm(v - j), q = (a, b) => L[(b & 127) * N + (a & 127)]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g };
  const mix = (a, b, t) => { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * t };
  const SB = O.sand.map(P => box(P, 3)), FB = box(O.floor, 3), TB = O.track.map(T => box(T.p, T.w + 1)), DB = (O.dirt || []).map(T => box(T.p, T.w + 1));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const e = ea + (i + .5) / K, n = nb - (j + .5) / K, k = (j * w + i) * 4, dO = polyD(e, n, O.out); if (dO > 0) continue;
    const a = vn(e * .22 + 9, n * .22 + 70), b = vn(e * .75 + 40, n * .75), c = vn(e * 2.3, n * 2.3 + 33), g = rnd(), wob = (b - .5) * 2.2 + (c - .5) * 1.3;
    // divoký porast: tmavšie zelené trsy, miestami suchá tráva
    const col = [92, 118, 62]; mix(col, [70, 97, 47], ss((a - .35) * 3)); mix(col, [134, 128, 84], ss((b * .6 + a * .4 - .56) * 5) * .7); mix(col, [104, 134, 62], ss((c - .6) * 3) * .5);
    (O.dirt || []).forEach((T, q) => { if (!inB(DB[q], e, n)) return; mix(col, [142, 132, 102], ss(1 - (lineD(e, n, T.p) + wob * 1.5 + (a - .5) * 3 - T.w * .2) / (T.w * .55)) * (.35 + .5 * b)) });
    if (inB(FB, e, n)) { const t = ss(.5 - (polyD(e, n, O.floor) + wob) / 1.6); const f = [168, 160, 134]; mix(f, [112, 122, 78], ss((b * .5 + c * .5 - .5) * 6) * .8); mix(f, [198, 190, 164], ss((a - .55) * 5) * .5); mix(col, f, t) }
    O.track.forEach((T, q) => { if (!inB(TB[q], e, n)) return; const d = lineD(e, n, T.p) + (a - .5) * .8, fd = ss((Math.hypot(e - T.p[0][0], n - T.p[0][1]) - 1.5) / 5), r = Math.abs(d - T.w * .32); mix(col, [156, 148, 116], ss(1.2 - (d + wob * .3) / (T.w * .55)) * .55 * fd); mix(col, [205, 198, 174], ss(1 - (r + wob * .3) / .7) * ss((c * .6 + b * .4 - .2) * 3) * fd * .9) });
    let s = 0; O.sand.forEach((P, q) => { if (s < 1 && inB(SB[q], e, n)) s = Math.max(s, ss(.5 - (polyD(e, n, P) + wob * .7) / 1.1)) });
    if (s) { const f = [218, 209, 183], hh = S.heap(e, n); mix(f, [190, 180, 152], ss((a * .5 + b * .5 - .45) * 4) * .55); mix(f, [230, 223, 201], ss(hh * 1.6 - .2) * .6); mix(f, [132, 132, 88], ss((c * .55 + a * .45 - .66) * 9) * (hh > .4 ? .15 : .75)); mix(col, f, s) }
    const v = 1 + (g - .5) * .13; D[k] = col[0] * v; D[k + 1] = col[1] * v; D[k + 2] = col[2] * v; D[k + 3] = 255 * ss((-dO + wob * .7) / 3)
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX.set(O, t); return t
}

// io: loc (ENU → miestne x,y), W, h(e,n) = výška terénu v mieste, inside(x,y) = kresliť len v okne jamky, detail(mat) = zrnitosť zblízka
export function buildSandstore(THREE, S, { loc, W, h, inside, detail }) {
  const [ea, eb, na, nb] = S.bO, st = .5, nx = Math.ceil((eb - ea) / st), ny = Math.ceil((nb - na) / st), P = [], U = [], I = [], id = new Int32Array((nx + 1) * (ny + 1)).fill(-1);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const e = Math.min(eb, ea + i * st), n = Math.min(nb, na + j * st); if (polyD(e, n, S.O.out) > .8) continue; const [x, y] = loc([e, n]); if (inside && !inside(x, y)) continue;
    const v = W(x, y, h(e, n) + S.heap(e, n) + .05); id[j * (nx + 1) + i] = P.length / 3; P.push(v.x, v.y, v.z); U.push((e - ea) / (eb - ea), (n - na) / (nb - na)) }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = id[j * (nx + 1) + i], b = id[j * (nx + 1) + i + 1], c = id[(j + 1) * (nx + 1) + i], d = id[(j + 1) * (nx + 1) + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; I.push(a, b, c, b, d, c) }
  if (!I.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  let mat = new THREE.MeshLambertMaterial({ map: paint(THREE, S), transparent: true, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -3 }); if (detail) mat = detail(mat) || mat;
  const m = new THREE.Mesh(g, mat); m.name = "sandstore"; m.receiveShadow = true; m.renderOrder = .6; m.userData.floor = m.userData.hill = 1; return m
}
