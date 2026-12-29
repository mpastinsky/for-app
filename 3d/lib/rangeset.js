// v558 (Martin 23.12., fotky z driving range): odpaliskový koberec, podložky, dávkovač loptičiek v drevenom prístrešku a veci okolo neho
// (stojan s drôtenými košíkmi, modré košíky, odpadkový kôš, kohútik, stĺp osvetlenia, lavičky). Spoločné pre prehľad (ihrisko.html) aj okolie jamiek (areal.js).
// R = apex.json range; pos(e,n,h) -> Vector3, ground(e,n) -> výška. Nápis na dávkovači zámerne chýba (skutočné značky v hre nepoužívame).

// odpalisková línia ako krivka: at(s, off) = bod s metrov od začiatku, off metrov k lúke; nn = smer k lúke, t = smer línie
export function teeLine(R) {
  const T = R.tee, mc = R.fan.reduce((a, p) => [a[0] + p[0] / R.fan.length, a[1] + p[1] / R.fan.length], [0, 0]), m = T[T.length >> 1], cum = [0];
  const nrm = T.map((p, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; return (mc[0] - m[0]) * n[0] + (mc[1] - m[1]) * n[1] < 0 ? [-n[0], -n[1]] : n });
  for (let i = 1; i < T.length; i++) cum.push(cum[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]));
  const at = (s, off = 0) => { let i = 1; while (i < T.length - 1 && cum[i] < s) i++; const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), a = nrm[i - 1], b = nrm[i]; let n = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; const l = Math.hypot(...n); n = [n[0] / l, n[1] / l];
    return { e: T[i - 1][0] + (T[i][0] - T[i - 1][0]) * f + n[0] * off, n: T[i - 1][1] + (T[i][1] - T[i - 1][1]) * f + n[1] * off, nn: n } };
  return { at, L: cum[cum.length - 1] };
}
// koberec: tmavší umelý trávnik (podložky a biele lišty sú 3D – buildRangeMats, v textúre by boli rozmazané)
export function paintRangeTee(g, R, tx, ty, S) {
  const { at, L } = teeLine(R); g.lineJoin = "round"; g.lineCap = "butt"; g.beginPath();
  for (let k = 0; k <= 60; k++) { const p = at(k * L / 60); k ? g.lineTo(tx(p.e), ty(p.n)) : g.moveTo(tx(p.e), ty(p.n)) } g.lineWidth = R.teeW * S; g.strokeStyle = "#2f7f38"; g.stroke();
}
// podložka 1,5 × 1,5 m: čierny gumený rám, svetlozelená tráva, vpravo miska na loptičky. Deliaca lišta ide popod jej pravú časť.
const MAT = { a: 1.5, off: 1.28, h: .035, dx: .35 };
const turfTex = THREE => { const t = new THREE.CanvasTexture(canvas(128, 128, (x, w, h) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, w, h); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 2600; k++) { x.fillStyle = r() < .5 ? "rgba(0,40,10,.13)" : "rgba(255,255,255,.3)"; x.fillRect(r() * w, r() * h, 1, 2) } })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t };
const merge = (THREE, L) => { const g = new THREE.BufferGeometry(), N = L.map(q => q.index ? q.toNonIndexed() : q); for (const [k, s] of [["position", 3], ["normal", 3], ["uv", 2]]) { const F = new Float32Array(N.reduce((a, q) => a + q.attributes.position.count * s, 0)); let o = 0; for (const q of N) { F.set(q.attributes[k].array, o); o += q.attributes.position.count * s } g.setAttribute(k, new THREE.BufferAttribute(F, s)) } return g };
export function buildRangeMats(THREE, R, pos, ground, filter, turf) {   // turf: aj koberec ako 3D pás (okolie jamky má hrubú textúru)
  const G = new THREE.Group(), { at, L } = teeLine(R), a = MAT.a, h = MAT.h, bx = (w, hh, d, x, y, z) => new THREE.BoxGeometry(w, hh, d).translate(x, y, z), b = .11;
  const fr = [bx(a, h, b, 0, h / 2, a / 2 - b / 2), bx(a, h, b, 0, h / 2, -a / 2 + b / 2), bx(b, h, a - 2 * b, a / 2 - b / 2, h / 2, 0), bx(b, h, a - 2 * b, -a / 2 + b / 2, h / 2, 0)];
  const tw = .34, tl = .66, th = .1, tr = [bx(tw, .03, tl, 0, .025, 0), bx(tw, th, .045, 0, th / 2, tl / 2), bx(tw, th, .045, 0, th / 2, -tl / 2), bx(.045, th, tl, tw / 2, th / 2, 0), bx(.045, th, tl, -tw / 2, th / 2, 0)];
  const rub = new THREE.MeshLambertMaterial({ color: 0x25272a }), top = new THREE.MeshLambertMaterial({ color: 0x35b565, map: turfTex(THREE) }), M = [];
  let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  // hráč pozerá na lúku (+z), vpravo od neho = −x
  for (let k = 0; k < R.mats; k++) { const q = at((k + .5) * L / R.mats, MAT.off), z = rnd() * .4 - .15; if (filter && !filter(q.e, q.n)) continue;
    const P = (dz, dt) => { const e = q.e + q.nn[0] * dz + q.nn[1] * dt, n = q.n + q.nn[1] * dz - q.nn[0] * dt; return pos(e, n, ground(e, n)) }, c = P(0, 0);
    Z.subVectors(P(.7, 0), P(-.7, 0)).normalize(); X.subVectors(P(0, -.7), P(0, .7)).normalize(); Y.crossVectors(Z, X).normalize(); X.crossVectors(Y, Z);
    M.push([new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(c), z]) }
  // biele lišty: obvod koberca a deliace medzi miestami, pás 7 cm kopírujúci terén
  { const V = [], w = R.teeW / 2, up = (q, z = .008) => pos(q.e, q.n, ground(q.e, q.n) + z), quad = (a, b, c, d) => { for (const v of [a, c, b, b, c, d]) V.push(v.x, v.y, v.z) }, ok = s => { const q = at(s); return !filter || filter(q.e, q.n) };
    const along = o => { const N = Math.ceil(L / .5); for (let k = 0; k < N; k++) { const a = k * L / N, c = (k + 1) * L / N; if (ok(a)) quad(up(at(a, o - .035)), up(at(c, o - .035)), up(at(a, o + .035)), up(at(c, o + .035))) } };
    const across = (s, o0, o1) => { if (!ok(s)) return; const N = 8, A = at(s, 0), P = (o, d) => up({ e: A.e + A.nn[0] * o + A.nn[1] * d, n: A.n + A.nn[1] * o - A.nn[0] * d }); for (let k = 0; k < N; k++) { const a = o0 + (o1 - o0) * k / N, c = o0 + (o1 - o0) * (k + 1) / N; quad(P(a, -.035), P(c, -.035), P(a, .035), P(c, .035)) } };
    along(w - .035); along(-w + .035); for (let k = 0; k <= R.mats; k++) k && k < R.mats ? across((k + .5) * L / R.mats - MAT.dx, -w, MAT.off - a / 2 + .05) : across(k ? L : 0, -w, w);
    const flat = (color, po) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -po, polygonOffsetUnits: -2 * po })); m.receiveShadow = true; m.userData.noBall = m.userData.noColl = true; G.add(m); V.length = 0 };
    flat(0xe6e9e4, 2);
    if (turf) { const N = Math.ceil(L), D = 4; for (let k = 0; k < N; k++) { const a = k * L / N, c = (k + 1) * L / N; if (ok(a)) for (let j = 0; j < D; j++) { const o = -w + j * 2 * w / D, q = o + 2 * w / D; quad(up(at(a, o), 0), up(at(c, o), 0), up(at(a, q), 0), up(at(c, q), 0)) } } flat(0x3f7d4c, 1) } }
  if (!M.length) return G; const t4 = new THREE.Matrix4();
  for (const [geo, mat, tray] of [[merge(THREE, fr), rub, 0], [bx(a - 2 * b, .03, a - 2 * b, 0, .015, 0), top, 0], [merge(THREE, tr), rub, 1]]) { const I = new THREE.InstancedMesh(geo, mat, M.length);
    M.forEach(([m, z], i) => I.setMatrixAt(i, tray ? t4.makeTranslation(-a / 2 - tw / 2 + .06, .02, z).premultiply(m) : m)); I.receiveShadow = true; I.computeBoundingSphere(); G.add(I) }
  return G;
}

const canvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c };
// plechové čelo dávkovača: ryhovaný plech, ovládací panel, dvierka so závesom (kreslené, bez nápisu)
const frontTex = THREE => { const t = new THREE.CanvasTexture(canvas(384, 496, (x, w, h) => {
  x.fillStyle = "#a9b0b4"; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 5) for (let i = (j / 5) % 2 * 4; i < w; i += 8) { x.fillStyle = (i + j) % 3 ? "#bcc3c6" : "#949ca1"; x.fillRect(i, j, 4, 2) }
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(70,80,88,.25)"); g.addColorStop(.35, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(60,70,78,.28)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#6f787d"; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2); x.strokeRect(34, 290, w - 60, 112); x.fillStyle = "#737b80"; x.fillRect(38, 396, w - 68, 4);
  x.fillStyle = "#c3c5c2"; x.fillRect(216, 24, 142, 146); x.strokeStyle = "#7d8488"; x.strokeRect(216, 24, 142, 146);
  x.fillStyle = "#4e555b"; x.fillRect(232, 42, 52, 26); x.fillStyle = "#3558a8"; x.fillRect(243, 48, 30, 11); x.fillStyle = "#23262a"; x.fillRect(292, 38, 34, 34); x.fillStyle = "#e8e8e4"; x.fillRect(332, 34, 18, 50); x.fillStyle = "#222"; x.fillRect(339, 40, 4, 12); x.fillRect(337, 72, 9, 3);
  x.fillStyle = "#17191b"; x.fillRect(228, 116, 52, 18); x.fillRect(244, 104, 20, 46); x.fillStyle = "#5b6166"; x.beginPath(); x.arc(326, 126, 19, Math.PI, 0); x.fill();
  x.fillStyle = "#5d656a"; for (let k = 0; k < 9; k++) { x.fillRect(12, 20 + k * 56, 3, 3); x.fillRect(w - 15, 20 + k * 56, 3, 3) } })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
const woodTex = THREE => { const t = new THREE.CanvasTexture(canvas(128, 128, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let k = 0; k < 60; k++) { x.fillStyle = r() < .6 ? "rgba(90,70,45,.16)" : "rgba(255,240,215,.3)"; x.fillRect(0, r() * h, w, 1 + r() * 2) } })); t.colorSpace = THREE.SRGBColorSpace; return t };
// drôtené/plastové pletivo košíka: priehľadné okienka
export const netTex = (THREE, n, m, lw) => { const t = new THREE.CanvasTexture(canvas(256, 128, (x, w, h) => { x.strokeStyle = "#fff"; x.lineWidth = lw; x.beginPath(); for (let i = 0; i <= n; i++) { x.moveTo(i * w / n, 0); x.lineTo(i * w / n, h) } for (let j = 0; j <= m; j++) { x.moveTo(0, j * h / m); x.lineTo(w, j * h / m) } x.stroke() })); t.anisotropy = 4; return t };

// dávkovač v prístrešku + okolie. Skupina: počiatok R.hut, x pozdĺž línie (pri pohľade na čelo vpravo), +z k podložkám.
export function buildRangeStation(THREE, R, P, pos, ground, M) {
  const g = new THREE.Group(), z0 = ground(P.e, P.n), ca = Math.cos(P.ang), sa = Math.sin(P.ang), gy = (x, z) => ground(P.e + x * ca + z * sa, P.n + x * sa - z * ca) - z0;
  const mk = (c, o) => new M(Object.assign({ color: c }, o)), wt = woodTex(THREE);
  const wood = mk(0xb5a184, { map: wt }), roof = mk(0x3a393f), plate = mk(0xa9b0b4), zinc = mk(0x98a2a8), dark = mk(0x2b2e31), flap = mk(0xc6cdd1), hook = mk(0x6f777c), slat = mk(0x7b6a5e), bench = mk(0xb9b3a4, { map: wt });
  const net = (c, n, m, lw) => mk(c, { alphaMap: null, map: netTex(THREE, n, m, lw), alphaTest: .35, side: THREE.DoubleSide });
  const wireK = net(0x2c2e31, 14, 9, 7), wireG = net(0x9aa0a2, 14, 9, 7), blue = net(0x1f62b4, 18, 7, 9), blueS = mk(0x1f62b4);
  const E = new THREE.Euler(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  // kus vybavenia: diely sa zlúčia podľa materiálu; brk = rozbitie vozíkom (lib/breakall.js)
  const thing = (X, Z, brk, f, o = {}) => { const by = new Map(), y = gy(X, Z), ry = o.ry || 0, F = new THREE.Group(); F.position.set(X, y, Z); F.rotation.y = ry; g.add(F);
    const put = (m, geo, x, yy, z, rx = 0, r2 = 0, rz = 0) => { geo.applyMatrix4(M4.compose(new THREE.Vector3(x, yy, z), Q.setFromEuler(E.set(rx, r2, rz)), one)); if (!by.has(m)) by.set(m, []); by.get(m).push(geo) };
    const T = { put, box: (m, w, h, d, x, yy, z, rx, r2, rz) => put(m, new THREE.BoxGeometry(w, h, d), x, yy, z, rx, r2, rz), cyl: (m, r1, r2, h, x, yy, z, n = 10, rx, ry2, rz) => put(m, new THREE.CylinderGeometry(r1, r2, h, n), x, yy, z, rx, ry2, rz), tor: (m, r, t, x, yy, z, arc = 6.2832, rx = Math.PI / 2, r2 = 0) => put(m, new THREE.TorusGeometry(r, t, 5, 20, arc), x, yy, z, rx, r2) };
    f(T); const B = brk && Object.assign({ o: F }, brk);
    for (const [m, L] of by) { const q = new THREE.Mesh(merge(THREE, L), m); q.castShadow = q.receiveShadow = true; if (B) q.userData.brk = B; if (o.pad) q.userData.pad = o.pad; if (o.spill) q.userData.spill = true; F.add(q) } return F };
  // --- prístrešok 1,65 × 1,5 m: hranoly, latky na troch stranách, pultová strecha (vpredu vyššia)
  const ZC = .5, W2 = .8, D2 = .74, yF = 2.02, yB = 1.7;
  thing(0, ZC, { n: "prístrešok dávkovača", b: [-1.15, 1.15, -.1, 2.5, -1.15, 1.15], k: "wood", v: [5, 11], slow: .3, dmg: 1 }, T => {
    for (const x of [-W2, W2]) { T.box(wood, .09, yF, .09, x, yF / 2, D2); T.box(wood, .09, yB, .09, x, yB / 2, -D2); T.box(wood, .05, yB - .1, .07, x, yB / 2 + .08, 0);
      T.box(wood, .14, .14, 2 * D2, x * .96, .07, 0); T.box(wood, .06, .52, .05, x - Math.sign(x) * .19, yF - .22, D2, 0, 0, -Math.sign(x) * .8);
      for (let k = 0; k < 9; k++) T.box(wood, .022, .1, 2 * D2 + .1, x + Math.sign(x) * .055, .26 + k * .168, 0) }
    for (let k = 0; k < 9; k++) T.box(wood, 2 * W2 + .1, .1, .022, 0, .26 + k * .168, -D2 - .055);
    T.box(wood, 1.9, .13, .06, 0, yF + .02, D2 + .05); T.box(wood, 1.9, .1, .06, 0, yB + .02, -D2 - .02);
    const a = Math.atan2(yF - yB, 2 * D2), ln = 2.05, ym = (yF + yB) / 2 + .12, rib = (x, r) => T.cyl(roof, r, r, ln, x, ym + .05, 0, 8, Math.PI / 2 - a);
    T.box(wood, 1.98, .03, ln - .04, 0, ym, 0, -a); T.box(roof, 2.1, .03, ln, 0, ym + .035, 0, -a); for (let k = 0; k < 8; k++) rib(-1.03 + k * 2.06 / 7, .035);
    for (let k = 1; k < 6; k++) { const s = -ln / 2 + k * ln / 6; T.box(roof, 2.1, .02, .05, 0, ym + .055 + s * Math.sin(a), s * Math.cos(a), -a) }
    const ze = ln / 2 * Math.cos(a), ye = ym + ln / 2 * Math.sin(a); T.box(roof, 2.1, .2, .03, 0, ye - .05, ze + .01); for (let k = 0; k < 8; k++) T.box(roof, .05, .21, .03, -1.03 + k * 2.06 / 7, ye - .045, ze + .025);
    T.box(plate, .36, .46, .16, -W2 + .1, .75, -D2 - .15) });   // elektrická skrinka vzadu
  // --- plechový dávkovač
  const fm = mk(0xffffff, { map: frontTex(THREE) }), mz = ZC + D2 - .06, md = .8;
  const mach = thing(.04, ZC, { n: "automat na loptičky", b: [-.56, .56, -.08, 1.62, -.4, .9], k: "metal", v: [5, 11], slow: .3, dmg: 1 }, T => { const zf = mz - ZC;
    T.box(plate, 1, 1.25, md, 0, .3 + .625, zf - md / 2); T.box(zinc, 1.06, .035, md + .06, 0, 1.565, zf - md / 2 + .01); for (const x of [-.47, .47]) for (const z of [zf - .03, zf - md + .03]) T.box(zinc, .055, .32, .055, x, .15, z);
    T.put(fm, new THREE.PlaneGeometry(1, 1.25), 0, .925, zf + .004); 
    // výpust (v633, Martin 29.12. + jeho fotka): šikmá krycia klapka s malým háčikom na zavesenie košíka; loptičky padajú spod jej spodnej hrany
    T.box(flap, .16, .17, .008, .02, .37, zf + .035, -.3); for (const x of [-.058, .098]) T.box(flap, .004, .15, .05, x, .365, zf + .014);
    { const hy = .375, hz = zf + .041; T.put(hook, new THREE.SphereGeometry(1, 12, 8).scale(.0105, .024, .003), .02, hy, hz, -.3); T.tor(dark, .012, .0035, .02, hy - .012, hz + .012, 3.5, 0, Math.PI / 2); T.cyl(zinc, .003, .003, .004, .02, hy + .015, hz + .006, 6, Math.PI / 2 - .3) }
    for (const x of [-.24, .3]) { T.box(zinc, .15, .012, .012, x, .275, zf + .03); for (const d of [-.07, .07]) T.box(zinc, .012, .012, .05, x + d, .28, zf + .008) }   // držadlá spodnej zásuvky
    T.box(zinc, .05, .1, .03, -.4, .36, zf + .015); T.box(zinc, .05, .1, .03, .4, .36, zf + .015) }, { spill: true });
  // odkiaľ vypadnú loptičky po náraze (lib/rangeballs.js) + kvádre pre ich odraz, v súradniciach skupiny
  const my = mach.position.y; g.userData.rangeHut = true; g.userData.spout = [.06, my + .262, mz + .012]; g.userData.drop = true; g.userData.spoutDir = [0, 0, 1]; g.userData.spoutSide = [1, 0, 0];
  g.userData.box = [[-.46, .54, my + .3, my + 1.58, mz - md, mz]];
  // --- stojan so 4 stohmi drôtených košíkov
  const cone = (T, m, r1, r2, h, x, y, z) => T.put(m, new THREE.CylinderGeometry(r1, r2, h, 20, 1, true), x, y + h / 2, z), F0 = ZC + D2;
  thing(1.72, F0 - .02, { n: "stojan s košíkmi", b: [-.45, .45, -.08, .95, -.45, .45], k: "metal", snd: "wire", v: [1.2, 5], burst: true, slow: .8 }, T => {
    const d = .19; for (const x of [-d, d]) { for (const z of [-d, d]) { T.box(zinc, .05, .22, .05, x, .11, z); T.box(zinc, .09, .012, .09, x, .006, z) } T.box(zinc, .05, .05, 2 * d, x, .2, 0) } T.box(zinc, 2 * d, .05, .05, 0, .2, 0);
    for (const [x, z, n, grey] of [[-d, d, 6, [0]], [d, d, 5, [0, 2, 3, 4]], [-d, -d, 6, [0]], [d, -d, 7, []]]) for (let k = 0; k < n; k++) { const m = grey.includes(k) ? wireG : wireK, y = .22 + k * .05, s = Math.sin(k * 5 + x * 40 + z * 9) * .008;
      cone(T, m, .115, .065, .2, x + s, y, z - s); T.tor(m === wireG ? zinc : dark, .117, .0045, x + s, y + .2, z - s); T.tor(m === wireG ? zinc : dark, .119, .004, x + s, y + .19, z - s, 3.14, Math.PI / 2 + .12, 0) } });
  // --- modré plastové košíky
  thing(2.62, F0 + .05, { n: "modré košíky", b: [-.25, .25, -.08, .65, -.25, .25], k: "wood", v: [1.2, 5], burst: true, slow: .9 }, T => {
    for (let k = 0; k < 7; k++) { const y = k * .045, x = Math.sin(k * 3) * .008; cone(T, blue, .165, .11, .24, x, y, 0); T.tor(blueS, .167, .009, x, y + .24, 0); T.tor(dark, .172, .006, x, y + .225, 0, 3.14, Math.PI / 2 + .1, 0) } T.cyl(blueS, .11, .11, .01, 0, .006, 0, 16) });
  // --- odpadkový kôš s drevenými lamelami a plechovou strieškou
  thing(2.4, F0 - .55, { n: "odpadkový kôš", b: [-.3, .3, -.08, 1.1, -.3, .3], k: "metal", v: [2, 6], slow: .7 }, T => {
    T.cyl(dark, .16, .16, .1, 0, .05, 0, 14); T.cyl(zinc, .165, .165, .7, 0, .42, 0, 16); for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; T.box(slat, .032, .72, .022, Math.sin(a) * .2, .43, Math.cos(a) * .2, 0, a, 0) }
    T.tor(zinc, .185, .022, 0, .8, 0); for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; T.box(dark, .035, .16, .012, Math.sin(a) * .185, .88, Math.cos(a) * .185, 0, a, 0) } T.cyl(zinc, .23, .23, .012, 0, .965, 0, 24) });
  // --- vodovodný kohútik v betónovej skruži (vľavo vzadu)
  const tapM = mk(0xb9634b), conc = mk(0x9a9a94);
  thing(-1.75, ZC - .35, { n: "vodovodný kohútik", b: [-.35, .35, -.08, 1.1, -.35, .35], k: "metal", snd: "pole", v: [2, 6], slow: .8 }, T => { T.cyl(tapM, .15, .15, .2, 0, .1, 0, 16); T.cyl(conc, .14, .14, .02, 0, .205, 0, 16); T.cyl(zinc, .022, .022, .75, 0, .57, 0, 8); T.box(zinc, .16, .045, .045, .07, .94, 0); T.cyl(zinc, .018, .02, .1, .14, .89, 0, 8); T.box(tapM, .12, .012, .02, .12, .985, 0) }, { pad: .28 });
  // --- žltý kolík pri prístrešku
  thing(1.17, F0 - .22, { n: "žltý kolík", b: [-.2, .2, -.05, .6, -.2, .2], k: "wood", v: [1, 6], slow: .95 }, T => T.box(mk(0xe0a83c), .045, .52, .045, 0, .25, 0, 0, 0, .1), { pad: .2 });
  // --- stĺp osvetlenia s dvomi reflektormi
  thing(1.62, F0 - 1.3, { n: "stĺp osvetlenia", b: [-.5, .5, -.08, 8.4, -.4, .4], k: "metal", snd: "heavy", v: [7, 1e9], slow: .3, dmg: 1 }, T => { T.cyl(zinc, .075, .08, 1.3, 0, .65, 0, 10); T.cyl(zinc, .042, .058, 6.8, 0, 4.7, 0, 10); T.box(zinc, .7, .05, .05, 0, 8.05, 0); for (const s of [-1, 1]) T.box(dark, .34, .07, .3, s * .3, 8.16, .06, .5, 0, s * .15) }, { pad: .25 });
  // --- dve lavičky za kobercom ďalej pozdĺž línie, čelom k lúke
  const TL = teeLine(R); let sH = 0, bd = 1e9; for (let s = 0; s < TL.L; s += .25) { const q = TL.at(s), d = Math.hypot(q.e - P.e, q.n - P.n); if (d < bd) { bd = d; sH = s } }
  for (const ds of [5.2, 8.4]) { const q = TL.at(sH + ds, -R.teeW / 2 + .15), de = q.e - P.e, dn = q.n - P.n, wx = q.nn[0] * ca + q.nn[1] * sa, wz = q.nn[0] * sa - q.nn[1] * ca;
    thing(de * ca + dn * sa, de * sa - dn * ca, { n: "lavičku", b: [-.9, .9, -.08, 1, -.45, .45], k: "wood", v: [2, 6], slow: .7 }, T => {
      for (const x of [-.62, .62]) { T.box(dark, .05, .43, .04, x, .215, .2); T.box(dark, .05, .45, .04, x, .22, -.2, .1); T.box(dark, .05, .04, .46, x, .42, 0); T.box(dark, .05, .48, .04, x, .64, -.27, -.22) }
      for (let k = 0; k < 4; k++) T.box(bench, 1.5, .03, .1, 0, .455, .19 - k * .12); for (let k = 0; k < 3; k++) T.box(bench, 1.5, .1, .03, 0, .57 + k * .125, -.225 - k * .03, -.22) }, { ry: Math.atan2(wx, wz) }) }
  g.position.copy(pos(P.e, P.n, z0)); g.rotation.y = P.ang; return g;
}
