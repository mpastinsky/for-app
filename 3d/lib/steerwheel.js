// v605 (Martin 28.12.2026: „prerob aj volant, posielam návrh“): športový volant podľa jeho obrázka, bez značky – kožený veniec dole splošený, karbónové výplne
// s výrezmi na prsty, brúsené kovové ramená, karbónový kruh so 6 skrutkami a čierny stred s vlajočkou; za ním kryt stĺpika s páčkami (netočí sa).
// Rovina XY, +z = k vodičovi. Veniec má v mieste rúk polomer .17 a hrúbku .017 ako predtým – ruky postáv (klip „vozik“ v golfer.bin) ho zvierajú presne; meniť len spolu.
// v606 (Martin 28.12.: „podľa ihriska by mal byť naľavo“): WHEEL_Z = strana vodiča v cartModel (+ = vľavo v smere jazdy, dopredu je −x); platí pre volant, pedále, vodiča aj kameru
export const WHEEL_Z = .27;
export const WHEEL_R = .17, WHEEL_T = .017;
let C = null;

// stredová čiara venca: kruh, dole rovná s oblými rohmi. a = uhol od vrchu v smere hodín
const rimP = a => [WHEEL_R * Math.sin(a), Math.max(WHEEL_R * Math.cos(a), -.140)];
function rimPts(n) {   // hladké orezanie dolnej časti: priemer okolia zaoblí rohy
  let P = []; for (let i = 0; i < n; i++) P.push(rimP(i / n * Math.PI * 2));
  for (let it = 0; it < Math.round(n / 12); it++) P = P.map((p, i) => { if (p[1] > -.085) return p; const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] });
  return P;
}
function canvasTex(THREE, w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d", { willReadFrequently: true }), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }

function build(THREE) {
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), G = { lea: [], car: [], alu: [], blk: [], hou: [], cap: [] };
  const add = (k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z); g.applyMatrix4(m); G[k].push(g.index ? g.toNonIndexed() : g) };
  class Loop extends THREE.Curve { constructor(P) { super(); this.P = P } getPoint(t, o = V(0, 0)) { const n = this.P.length, f = ((t % 1 + 1) % 1) * n, i = Math.floor(f) % n, k = f - Math.floor(f), a = this.P[i], b = this.P[(i + 1) % n]; return o.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 0) } }
  const P = rimPts(240), loop = new Loop(P);
  add("lea", new THREE.TubeGeometry(loop, 96, WHEEL_T, 14, true));
  // šev na vnútornej strane hornej časti: krátke svetlé stehy + jeden spoj hore a dole
  for (let i = -24; i <= 24; i++) { const a = i / 24 * 1.02, s = Math.sin(a), c = Math.cos(a), r = WHEEL_R - WHEEL_T * .80; add("cap", new THREE.BoxGeometry(.0042, .0011, .0011), s * r, c * r, WHEEL_T * .62, 0, 0, -a + .45) }
  for (const y of [WHEEL_R, P[120][1]]) add("blk", new THREE.TorusGeometry(WHEEL_T + .0002, .0005, 5, 24), 0, y, 0, 0, Math.PI / 2, 0);
  // karbón: vonkajší okraj ide po venci (74° … cez spodok … −74°), vnútorný okraj podľa predlohy (výrezy na prsty, úchyty ramien, spodný mostík)
  const n = P.length, i0 = Math.round(74 / 360 * n), S = new THREE.Shape(), out = []; for (let i = i0; i <= n - i0; i++) { const [x, y] = P[i], l = Math.hypot(x, y); out.push([x * (1 + .0045 / l), y * (1 + .0045 / l)]) }
  const inn = [[.1555, .062], [.1470, .049], [.1425, .034], [.1290, .0285], [.1050, .0305], [.0800, .0285], [.0850, .0130], [.0990, -.0125], [.1150, -.0165], [.1290, -.0190], [.1385, -.0320], [.1420, -.0470], [.1370, -.0590], [.1355, -.0680], [.1270, -.0760], [.1180, -.0830], [.1130, -.0930], [.0980, -.1030], [.0760, -.1100], [.0560, -.1130], [.0430, -.1120], [.0350, -.1010], [.0290, -.0850]];
  const R = new THREE.SplineCurve(inn.map(p => new THREE.Vector2(...p))).getPoints(110), rp = R.map(p => [p.x, p.y]), ring = [...out, ...rp.map(([x, y]) => [-x, y]), ...rp.slice().reverse()];
  S.setFromPoints(ring.map(p => new THREE.Vector2(...p)));
  const ex = (sh, d, b) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 24, steps: 1 }); g.translate(0, 0, -d / 2); return g };
  add("car", ex(S, .015, .0035), 0, 0, .002);
  // kovové ramená: vodorovné k obom úchytom a zvislé dole
  const A = new THREE.Shape(); A.moveTo(-.1, .017); A.bezierCurveTo(-.07, .028, -.055, .046, 0, .046); A.bezierCurveTo(.055, .046, .07, .028, .1, .017); A.lineTo(.104, -.010); A.bezierCurveTo(.075, -.014, .040, -.022, .029, -.052); A.lineTo(.0215, -.100); A.lineTo(-.0215, -.100); A.lineTo(-.029, -.052); A.bezierCurveTo(-.040, -.022, -.075, -.014, -.104, -.010); A.closePath();
  add("alu", ex(A, .004, .0012), 0, 0, .0005);
  // stred: karbónový kruh, 6 skrutiek, lesklý lem, čierny stred s vlajočkou
  const lathe = (L, seg = 48) => new THREE.LatheGeometry(L.map(p => new THREE.Vector2(...p)), seg);
  add("car", lathe([[.0275, 0], [.0480, 0], [.0480, .009], [.0455, .0125], [.0310, .0135], [.0275, .0110], [.0275, 0]]), 0, 0, .002, Math.PI / 2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.sin(a) * .0385, y = Math.cos(a) * .0385; add("alu", new THREE.CylinderGeometry(.0040, .0046, .004, 14), x, y, .0165, Math.PI / 2); add("blk", new THREE.CylinderGeometry(.0018, .0018, .0006, 6), x, y, .0187, Math.PI / 2) }
  add("alu", new THREE.TorusGeometry(.0262, .0016, 8, 40), 0, 0, .0135); add("blk", lathe([[0, .0125], [.018, .0122], [.0245, .0105], [.0262, .006], [.0262, 0]].reverse()), 0, 0, .002, Math.PI / 2);
  // kryt stĺpika a páčky (stoja)
  { const h = new THREE.Shape(); h.moveTo(-.052, .030); h.lineTo(.052, .030); h.quadraticCurveTo(.066, .012, .062, -.030); h.quadraticCurveTo(.050, -.068, 0, -.070); h.quadraticCurveTo(-.050, -.068, -.062, -.030); h.quadraticCurveTo(-.066, .012, -.052, .030); add("hou", ex(h, .050, .006), 0, 0, -.052);
    for (const s of [-1, 1]) { add("hou", new THREE.CylinderGeometry(.011, .013, .02, 12), s * .070, -.004, -.050, 0, 0, Math.PI / 2); add("hou", new THREE.CylinderGeometry(.0045, .0045, .05, 8), s * .10, -.004, -.050, 0, 0, Math.PI / 2); add("hou", new THREE.CapsuleGeometry(.0085, .03, 4, 10), s * .128, -.002, -.050, 0, 0, Math.PI / 2) } }
  const merge = L => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), g = new THREE.BufferGeometry(); for (const [k, d] of [["position", 3], ["normal", 3], ["uv", 2]]) { const a = new Float32Array(n * d); let o = 0; for (const q of L) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length } g.setAttribute(k, new THREE.BufferAttribute(a, d)) } return g };
  const geo = {}; for (const k in G) geo[k] = merge(G[k]);
  { const p = geo.car.attributes.position, u = geo.car.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .016, (p.getY(i) + p.getZ(i)) / .016) }   // väzba 2 mm
  { const p = geo.alu.attributes.position, u = geo.alu.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .09, p.getY(i) / .09) }
  const M = p => new THREE.MeshStandardMaterial(p);
  const twill = canvasTex(THREE, 64, 64, x => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const w = ((i + j) % 4) < 2, g = x.createLinearGradient(w ? i * 8 : 0, w ? 0 : j * 8, w ? i * 8 + 8 : 0, w ? 0 : j * 8 + 8), a = w ? 74 : 26, c = v => `rgb(${v},${v},${v + 3})`; g.addColorStop(0, c(a * .6 | 0)); g.addColorStop(.5, c(a)); g.addColorStop(1, c(a * .6 | 0)); x.fillStyle = g; x.fillRect(i * 8, j * 8, 8, 8) } }, true);
  const brush = canvasTex(THREE, 128, 128, (x, w, h) => { x.fillStyle = "#c4c7ca"; x.fillRect(0, 0, w, h); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { x.fillStyle = r() > .5 ? `rgba(255,255,255,${.05 + r() * .16})` : `rgba(60,64,70,${.04 + r() * .13})`; x.fillRect(r() * w - 30, r() * h | 0, 40 + r() * 90, 1) } }, true);
  const flag = canvasTex(THREE, 128, 128, x => { x.clearRect(0, 0, 128, 128); x.strokeStyle = x.fillStyle = "#d9dde0"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(54, 98); x.lineTo(54, 28); x.stroke(); x.beginPath(); x.moveTo(57, 28); x.lineTo(94, 42); x.lineTo(57, 58); x.fill(); x.lineWidth = 4; x.beginPath(); x.ellipse(60, 99, 26, 6, 0, 0, 7); x.stroke() });
  const grain = canvasTex(THREE, 128, 128, (x, w, h) => { let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = r() > .5 ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.28)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2, 0, 7); x.fill() } }, true); grain.repeat.set(24, 3); grain.colorSpace = "";
  return { T: THREE, geo, mat: { lea: M({ color: 0x1d1c1c, roughness: .62, bumpMap: grain, bumpScale: .6 }), car: M({ map: twill, color: 0xffffff, roughness: .22, metalness: .15 }), alu: M({ map: brush, roughness: .4, metalness: .08 }), blk: M({ color: 0x0c0c0d, roughness: .3 }), hou: M({ color: 0x1a1b1c, roughness: .8 }), cap: M({ color: 0x5c5954, roughness: .8 }), flag: new THREE.MeshBasicMaterial({ map: flag, transparent: true, depthWrite: false, toneMapped: false, color: 0xbfc4c8 }) } };
}
// { turn: časť, ktorá sa točí, fixed: kryt stĺpika s páčkami }
export function steeringWheel(THREE) {
  if (!C || C.T !== THREE) C = build(THREE); const turn = new THREE.Group(), m = k => new THREE.Mesh(C.geo[k], C.mat[k]);
  for (const k of ["lea", "car", "alu", "blk", "cap"]) turn.add(m(k)); const f = new THREE.Mesh(new THREE.PlaneGeometry(.036, .036), C.mat.flag); f.position.z = .0149; turn.add(f);
  return { turn, fixed: m("hou") };
}
// zaparkované vozíky: ten istý tvar zjednodušene, jeden tmavý diel
export function wheelSimple(THREE) { const P = rimPts(36), c = new (class extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const f = ((t % 1 + 1) % 1) * 36, i = Math.floor(f) % 36, k = f - Math.floor(f), a = P[i], b = P[(i + 1) % 36]; return o.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 0) } })(); return new THREE.TubeGeometry(c, 20, WHEEL_T, 6, true) }
