import { CLUBN } from "./brand.js";
// v572 (Martin 25.12., obrázok predlohy): dva cartbagy s palicami vzadu na vozíku – modrý vľavo, sivý vpravo; vrecká so zipsami, pruhy, gumička s týčkami,
// čierny golier, návleky na drevách, železá so skutočným tvarom hlavy, návleky na putteroch (okrúhly a kvetovaný), uterák a rukavica.
// Všetko je zlúčené do 2 sietí (látka + kov) s jednou spoločnou textúrou, takže vozík má menej kresliacich volaní ako predtým.
// v577 (Martin 25.12.: „ak skočím s vozíkom, nech sa palice trocha zahrkajú, nech reagujú na pohyby vozíka“): každá palica, uterák a rukavica má vlastnú kosť
// (SkinnedMesh, stále 2 siete) a pružne sa hýbe podľa zrýchlenia vozíka – pohyb počíta bagMotion, volá ho cart.js.
// Súradnice bagu: x doprava (pri pohľade zozadu), y hore od nosiča, z dozadu od vozíka.
const BW = .34, BD = .26, BH = .86;              // telo bagu: šírka, hĺbka, výška
const TW = 1024, BPX = 400, UX = .36, UY = .88;  // textúra: bag zaberá BPX × TW bodov = UX × UY metrov
const SKIN = [
  { base: "#2b4c86", hi: "#3a62a3", lo: "#17294e", stripe: "#2c6493", zip: "#1a2745", pull: "#c9d3e2", txt: "#dfe7f2", tees: true },
  { base: "#a9aca9", hi: "#c3c6c2", lo: "#5f6361", stripe: "#1d1f20", zip: "#3a3d3e", pull: "#f0f1ef", txt: "#1d1f20", tees: false }];
const POCK = [   // vrecká: x, y stred, šírka, výška, vysadenie, od akej hĺbky
  { y: .705, w: .29, h: .185, d: .05, z: 0, r: .045 }, { y: .425, w: .31, h: .325, d: .035, z: 0, r: .03 },
  { y: .375, w: .215, h: .2, d: .025, z: .035, r: .04 }, { y: .12, w: .29, h: .18, d: .05, z: 0, r: .045 }];

function paint() {
  const cv = document.createElement("canvas"); cv.width = cv.height = TW; const c = cv.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, TW, TW);
  SKIN.forEach((S, i) => {
    c.save(); c.beginPath(); c.rect(i * BPX, 0, BPX, TW); c.clip();
    const X = x => (i + .5) * BPX + x / UX * BPX, Y = y => TW - y / UY * TW, L = l => l / UX * BPX;
    c.fillStyle = S.base; c.fillRect(i * BPX, 0, BPX, TW);
    c.globalAlpha = .07; for (let y = 0; y < TW; y += 4) { c.fillStyle = y % 8 ? "#000" : "#fff"; c.fillRect(i * BPX, y, BPX, 2) } c.globalAlpha = 1;   // väzba látky
    const rr = (x, y, w, h, r) => { const l = X(x - w / 2), t = Y(y + h / 2), R = l + L(w), b = t + h / UY * TW, q = L(r);   // arcTo: roundRect chýba v starších TV prehliadačoch
      c.beginPath(); c.moveTo(l + q, t); c.arcTo(R, t, R, b, q); c.arcTo(R, b, l, b, q); c.arcTo(l, b, l, t, q); c.arcTo(l, t, R, t, q); c.closePath() };
    const zip = (x0, x1, y, dn = .035) => { c.strokeStyle = S.lo; c.lineWidth = 11; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke();
      c.strokeStyle = S.pull; c.lineWidth = 2.5; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
      c.strokeStyle = S.zip; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(X(x0 + .012), Y(y)); c.lineTo(X(x0 + .017), Y(y - dn)); c.stroke(); c.strokeStyle = S.pull; c.lineWidth = 5; c.stroke(); c.lineCap = "butt" };
    const stripes = P => { rr(0, P.y, P.w - .012, P.h - .012, P.r); c.save(); c.clip(); c.fillStyle = S.stripe; for (const s of [-1, 1]) c.fillRect(X(s * .034) - L(.024), 0, L(.048), TW); c.restore() };
    const body = P => { const g = c.createLinearGradient(0, Y(P.y + P.h / 2), 0, Y(P.y - P.h / 2)); g.addColorStop(0, S.hi); g.addColorStop(.3, S.base); g.addColorStop(1, S.base); rr(0, P.y, P.w, P.h, P.r); c.fillStyle = g; c.fill() };
    const seam = P => { rr(0, P.y, P.w - .004, P.h - .004, P.r); c.strokeStyle = S.lo; c.lineWidth = 8; c.stroke(); rr(0, P.y, P.w - .022, P.h - .022, P.r * .85); c.strokeStyle = S.hi; c.lineWidth = 2; c.setLineDash([7, 4]); c.stroke(); c.setLineDash([]) };
    const [A, B, C, D] = POCK;
    body(B); stripes(B); seam(B); zip(-.115, .13, .555, .03);
    body(C); stripes(C); seam(C); body(D); stripes(D); seam(D); zip(-.11, .11, .19, .04);
    body(A); seam(A); zip(-.115, .115, .765, .035);
    c.fillStyle = S.txt; c.font = `700 ${L(.026) | 0}px Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; if ("letterSpacing" in c) c.letterSpacing = "4px"; c.fillText(CLUBN, X(0), Y(.72));
    c.fillStyle = "#17181a"; c.fillRect(X(-.14), Y(.7), L(.28), .042 / UY * TW);   // gumička
    c.strokeStyle = "#3b3e42"; c.lineWidth = 3; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(X(k * .0145), Y(.7)); c.lineTo(X(k * .0145), Y(.658)); c.stroke() }
    if (S.tees) for (let k = -2; k <= 2; k++) { const x = X(k * .0145), y0 = Y(.708), y1 = Y(.638); c.fillStyle = "#f4f4f0"; c.beginPath(); c.moveTo(x - 7, y0); c.lineTo(x + 7, y0); c.lineTo(x + 2.5, y0 + 13); c.lineTo(x + 1, y1); c.lineTo(x - 1, y1); c.lineTo(x - 2.5, y0 + 13); c.fill();
      c.fillStyle = "#17181a"; c.fillRect(x - 6, Y(.69), 12, .02 / UY * TW) }
    c.restore() });
  const x0 = 2 * BPX, w = TW - x0;
  // kvetovaný návlek (0–224), ryhovaný plech (224–448), uterák s oranžovým lemom (448–672), čierny návlek s nápisom (672–800), dole biela pre farebné diely
  c.save(); c.beginPath(); c.rect(x0, 0, w, 224); c.clip(); c.fillStyle = "#1f5b45"; c.fillRect(x0, 0, w, 224);
  for (const [fx, fy, r] of [[35, 40, 24], [110, 28, 20], [185, 50, 25], [70, 105, 25], [150, 120, 25], [25, 165, 22], [100, 185, 24], [190, 195, 24], [215, 130, 18]]) { c.fillStyle = "#e58ba6"; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + fx; c.beginPath(); c.arc(x0 + fx + Math.cos(a) * r * .55, fy + Math.sin(a) * r * .55, r * .5, 0, 7); c.fill() } c.fillStyle = "#f3cf52"; c.beginPath(); c.arc(x0 + fx, fy, r * .28, 0, 7); c.fill() }
  c.restore();
  c.fillStyle = "#8d9296"; c.fillRect(x0, 224, w, 224); c.strokeStyle = "#c4c8cb"; c.lineWidth = 5; c.lineCap = "round"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = x0 + 14 + i * 28, y = 238 + j * 28, s = (i + j) % 2 ? 1 : -1; c.beginPath(); c.moveTo(x - 7, y - 7 * s); c.lineTo(x + 7, y + 7 * s); c.stroke() }
  c.fillStyle = "#8f9a78"; c.fillRect(x0, 448, w, 224); c.fillStyle = "#7c8767"; for (let i = 0; i < 28; i++) for (let j = 0; j < 28; j++) if ((i + j) % 2) c.fillRect(x0 + i * 8, 448 + j * 8, 6, 6); c.strokeStyle = "#e2703a"; c.lineWidth = 22; c.strokeRect(x0, 448, w, 224);
  c.fillStyle = "#1b1c1f"; c.fillRect(x0, 672, w, 128); c.fillStyle = "#f2f2ee"; c.font = "italic 700 50px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; if ("letterSpacing" in c) c.letterSpacing = "0px"; c.fillText(CLUBN[0] + CLUBN.slice(1).toLowerCase(), x0 + w / 2, 736, w * .92);
  return cv;
}
const X0 = 2 * BPX / TW, XW = 1 - X0;
const cell = (y0, h) => (u, v) => [X0 + (.02 + .96 * u) * XW, 1 - (y0 + (.02 + .96 * (1 - v)) * h) / TW];
const UV = { flower: cell(0, 224), tread: cell(224, 224), towel: cell(448, 224), script: cell(672, 128) }, WHITE = [X0 + XW / 2, 1 - 912 / TW];

let CACHE = null;   // geometria je rovnaká pre všetky vozíky (až 4 hráči na TV) – postaví sa raz
function build(THREE) {
  const out = { cloth: { p: [], n: [], u: [], c: [], b: [] }, metal: { p: [], n: [], u: [], c: [], b: [] } }, bones = [{ x: 0, y: 0, z: 0 }], col = new THREE.Color(), V = new THREE.Vector3(), N = new THREE.Vector3(), NM = new THREE.Matrix3();
  let base = new THREE.Matrix4(), bone = 0;
  // ďalšie diely patria novej kosti s čapom v bode bagu (x, y, z); k: "c" palica, "h" visí (uterák, rukavica)
  const pivot = (x, y, z, k = "c") => { V.set(x, y, z).applyMatrix4(base); bone = bones.push({ x: V.x, y: V.y, z: V.z, k }) - 1 };
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
  // m = matica v bagu, hex = farba, uv(x,y,z v bagu) → [u,v] alebo nič (jednofarebné)
  const add = (g0, m, hex, uv, to = "cloth", colF) => { const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, Q = g.attributes.normal, O = out[to], M = base.clone().multiply(m); NM.getNormalMatrix(M); col.set(hex);
    for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(m); const w = uv ? uv(V.x, V.y, V.z) : WHITE; O.u.push(w[0], w[1]); if (colF && i % 3 === 0) col.set(colF(i / 3 | 0));
      V.applyMatrix4(base); N.fromBufferAttribute(Q, i).applyMatrix3(NM).normalize(); O.p.push(V.x, V.y, V.z); O.n.push(N.x, N.y, N.z); O.c.push(col.r, col.g, col.b); O.b.push(bone) } };
  const rrect = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s };
  const slab = (w, h, r, d, bev = .008, cs = 3) => new THREE.ExtrudeGeometry(rrect(w - 2 * bev, h - 2 * bev, Math.max(.004, r - bev)), { depth: Math.max(.001, d - bev), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: cs });
  const rod = (a, b, r0, r1, hex, to = "cloth", seg = 6) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    add(new THREE.CylinderGeometry(r1, r0, L, seg, 1, true), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)), hex, null, to) };
  // návlek: hadica po krivke s premenlivým polomerom a guľatým koncom (tam sú prstence hustejšie, TT); cf(po dĺžke 0–1, po obvode 0–1) = farba plôšky
  const sock = (pts, rad, cf, flat = .85) => { pivot(pts[0][0], BH - .15, pts[0][2]); rod([pts[0][0], BH - .16, pts[0][2]], pts[0], rad[0] * .9, rad[0], cf(0, .6));   // spodok siaha pod dno goliera, aby sa pri nadskočení neodhalil
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), NS = 18, NR = 16, pos = [], idx = [], TT = w => w < .5 ? w * 1.4 : 1 - .3 * (2 - 2 * w) ** 1.7, U = new THREE.Vector3(0, 0, 1), rAt = t => { const k = t * (rad.length - 1), i = Math.min(rad.length - 2, k | 0), f = k - i, s = f * f * (3 - 2 * f); return rad[i] * (1 - s) + rad[i + 1] * s };
    for (let i = 0; i <= NS; i++) { const t = TT(i / NS), P = cv.getPoint(t), T = cv.getTangent(t), S = new THREE.Vector3().crossVectors(T, U).normalize(), F = new THREE.Vector3().crossVectors(S, T), e = Math.max(0, (t - .8) / .2), r = Math.max(.001, rAt(t) * Math.sqrt(1 - e * e));
      for (let j = 0; j < NR; j++) { const a = j / NR * Math.PI * 2; pos.push(P.x + (S.x * Math.cos(a) + F.x * Math.sin(a) * flat) * r, P.y + (S.y * Math.cos(a) + F.y * Math.sin(a) * flat) * r, P.z + (S.z * Math.cos(a) + F.z * Math.sin(a) * flat) * r) } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR, c = a + NR, d = b + NR; idx.push(a, b, c, b, d, c) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    add(g, new THREE.Matrix4(), "#fff", null, "cloth", f => { const q = f >> 1; return cf(TT(((q / NR | 0) + .5) / NS), (q % NR + .5) / NR) }) };
  // hlava železa hore nohami: násada končí v (0,0), špička mieri do strany a mierne hore, podošva je navrchu
  const IRON = (() => { const s = new THREE.Shape(); s.moveTo(-.006, .012); s.quadraticCurveTo(.035, .02, .074, .012); s.quadraticCurveTo(.09, .002, .087, -.018); s.quadraticCurveTo(.083, -.044, .066, -.043); s.lineTo(.012, -.017); s.quadraticCurveTo(.002, -.014, -.006, -.016); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: .007, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 1, curveSegments: 3 }).translate(0, 0, -.0035) })();
  const CAV = (() => { const s = new THREE.Shape(); s.moveTo(.02, .004); s.lineTo(.07, .003); s.quadraticCurveTo(.078, -.012, .07, -.031); s.lineTo(.02, -.011); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .001, bevelEnabled: false, curveSegments: 4 }) })();
  const club = (x, z, h, lx, lz, ry) => { const y0 = BH - .06, tip = [x + lx, h, z + lz], q = .1 / (h - y0); pivot(x, BH - .15, z); rod([x - lx * q, y0 - .1, z - lz * q], tip, .0055, .0045, "#d5d8dc", "metal"); const d = new THREE.Vector3(lx, h - y0, lz).normalize();
    rod([tip[0] - d.x * .05, tip[1] - d.y * .05, tip[2] - d.z * .05], [tip[0] + d.x * .004, tip[1] + d.y * .004, tip[2] + d.z * .004], .0068, .0085, "#b9bec4", "metal", 8);
    rod([tip[0] - d.x * .062, tip[1] - d.y * .062, tip[2] - d.z * .062], [tip[0] - d.x * .05, tip[1] - d.y * .05, tip[2] - d.z * .05], .0075, .0075, "#17181a");   // čierna objímka
    const m = M4(...tip, 0, ry, 0).multiply(M4(0, 0, 0, .3, 0, .42)); add(IRON, m, "#dfe3e8", null, "metal"); for (const s of [-1, 1]) add(CAV, m.clone().multiply(M4(0, 0, s > 0 ? .0062 : -.0072)), s > 0 ? "#6f767e" : "#a4abb3", null, "metal") };

  SKIN.forEach((S, i) => {
    base = M4(1.475, .4, i ? -.26 : .26, 0, Math.PI / 2, 0).multiply(M4(0, 0, 0, -.09, 0, 0));   // zvislo na nosiči, mierne opretý o vozík
    const uv = (x, y) => [(i + .5 + Math.max(-.49, Math.min(.49, x / UX))) * BPX / TW, Math.max(.002, Math.min(.998, y / UY))];
    // telo, sokel, vrecká
    { const g = slab(BW, BD, .06, BH - .09, .006); g.rotateX(-Math.PI / 2); add(g, M4(0, .02, 0), "#fff", uv) }
    { const g = slab(BW + .012, BD + .012, .065, .035, .006); g.rotateX(-Math.PI / 2); add(g, M4(0, 0, 0), "#1a1b1d") }
    for (const P of POCK) add(slab(P.w, P.h, P.r, P.d + .02, .012), M4(0, P.y, BD / 2 - .02 + P.z), "#fff", uv);
    for (const s of [-1, 1]) { const g = slab(.15, .42, .04, .03, .01); g.rotateY(s * Math.PI / 2); add(g, M4(s * (BW / 2 - .008), .4, -.01), S.base); add(new THREE.BoxGeometry(.004, .34, .008), M4(s * (BW / 2 + .024), .4, .04), S.lo) }   // bočné vrecká
    // golier: čierny lem, vystužený prstenec s ryhami, vnútro s priehradkami
    const ring = (w, d, r, y, h, t, hex) => { const s = rrect(w, d, r); s.holes.push(new THREE.Path(rrect(w - 2 * t, d - 2 * t, r - t).getPoints(5))); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-Math.PI / 2); add(g, M4(0, y, 0), hex) };
    ring(BW + .012, BD + .012, .065, BH - .1, .014, .02, "#17181a"); ring(BW + .016, BD + .016, .068, BH - .086, .066, .022, S.base); ring(BW + .03, BD + .03, .075, BH - .02, .022, .026, "#17181a");
    for (let k = -6; k <= 6; k++) add(new THREE.BoxGeometry(.004, .05, .004), M4(k * .02, BH - .053, BD / 2 + .008), S.lo);
    { const g = new THREE.ShapeGeometry(rrect(BW - .02, BD - .02, .055), 5); g.rotateX(-Math.PI / 2); add(g, M4(0, BH - .06, 0), "#101113") }
    for (const z of [-.04, .04]) add(new THREE.BoxGeometry(BW - .04, .03, .008), M4(0, BH - .03, z), "#2c2e31"); add(new THREE.BoxGeometry(.008, .03, BD - .04), M4(0, BH - .03, 0), "#2c2e31");
    // rukoväť na golieri a popruhy vozíka
    add(new THREE.TorusGeometry(.045, .009, 6, 12, Math.PI), M4(0, BH - .035, BD / 2 + .012, Math.PI / 2 + .5), "#17181a");
    { const g = slab(BW + .02, BD + .02, .068, .024, .003); g.rotateX(-Math.PI / 2); add(g, M4(0, .59, 0), "#17181a") }
    const Y = BH;
    if (!i) {   // modrý bag
      sock([[-.115, Y - .05, -.06], [-.115, Y + .12, -.065], [-.118, Y + .2, -.07], [-.12, Y + .3, -.07], [-.12, Y + .385, -.07]], [.02, .022, .052, .056, .054], (t, a) => t < .32 ? "#2a2c30" : t < .38 ? "#d9d9d4" : "#1b1c1f");   // hybrid, čierny návlek
      sock([[-.035, Y - .05, -.075], [-.04, Y + .17, -.08], [-.02, Y + .32, -.08], [.055, Y + .44, -.08], [.165, Y + .475, -.075]], [.026, .034, .05, .066, .058], (t, a) => t < .16 ? "#c23a32" : a > .78 && a < .84 ? "#c23a32" : a > .5 && a < .78 ? "#f1f0ea" : "#1b1c1f");   // driver, biely/čierny s červenou linkou
      sock([[.085, Y - .05, -.04], [.085, Y + .15, -.045], [.105, Y + .28, -.045], [.16, Y + .37, -.04], [.235, Y + .385, -.035]], [.024, .03, .044, .054, .046], (t, a) => t < .1 ? "#8d9298" : (a > .55 && a < .66) || (a > .8 && a < .88) ? "#f1f0ea" : "#17181b");   // drevo, čierny s bielymi pruhmi
      club(-.13, .02, Y + .15, -.015, .02, Math.PI); club(-.09, .05, Y + .13, .005, .02, 2.6); club(-.02, .0, Y + .25, .01, 0, -1.0); club(.05, .03, Y + .2, .01, .01, 2.9); club(.1, .05, Y + .165, .01, .02, .2); club(.13, .02, Y + .19, .015, .01, -.25); club(.07, .07, Y + .13, 0, .02, 3.3);
      // putter: okrúhly čierny návlek (mallet)
      pivot(-.02, Y - .15, .085); rod([-.024, Y - .16, .066], [-.015, Y + .1, .115], .006, .006, "#d5d8dc", "metal");
      { const m = M4(-.01, Y + .125, .13, .55, 0, .1); add(new THREE.CylinderGeometry(.082, .086, .045, 22), m, "#1b1c1f"); add(new THREE.TorusGeometry(.083, .005, 5, 24), m.clone().multiply(M4(0, .006, 0, Math.PI / 2)), "#e9e9e4");
        add(new THREE.CylinderGeometry(.07, .07, .004, 22), m.clone().multiply(M4(0, .023, 0)), "#26282c"); add(new THREE.RingGeometry(.024, .031, 20).rotateX(-Math.PI / 2), m.clone().multiply(M4(-.02, .0262, 0)), "#f1f0ea"); add(new THREE.CircleGeometry(.01, 12).rotateX(-Math.PI / 2), m.clone().multiply(M4(-.02, .0262, 0)), "#f1f0ea") }
      // uterák s oranžovým lemom a biela rukavica na vonkajšom boku
      pivot(-BW / 2 - .03, .66, .02, "h");
      { const g = new THREE.PlaneGeometry(.2, .5, 8, 10), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), f = (.25 - y) / .5; P.setX(k, x * (.35 + .65 * f)); P.setZ(k, Math.sin(x * 46) * .012 * (.4 + f) + f * .03) } g.computeVertexNormals();
        const w = .2, q = g.toNonIndexed(), U = q.attributes.uv; let n = 0; const at = () => UV.towel(U.getX(n), U.getY(n++)), m = M4(-BW / 2 - .035, .41, .02, 0, -Math.PI / 2, 0); add(q, m, "#fff", at);
        const b = q.clone(), A = ["position", "normal", "uv"]; for (const k of A) { const a = b.attributes[k], z = a.itemSize; for (let t = 0; t < a.count; t += 3) for (let e = 0; e < z; e++) { const s = a.array[t * z + e]; a.array[t * z + e] = a.array[(t + 1) * z + e]; a.array[(t + 1) * z + e] = s } } for (let k = 0; k < b.attributes.normal.array.length; k++) b.attributes.normal.array[k] *= -1;
        const UB = b.attributes.uv; n = 0; add(b, m, "#fff", () => UV.towel(UB.getX(n), UB.getY(n++))) }
      bone = 0; add(new THREE.TorusGeometry(.022, .004, 5, 12), M4(-BW / 2 - .03, .67, .02, 0, Math.PI / 2), "#c9cdd2", null, "metal");
      { const gx = -BW / 2 - .05, gz = .1; pivot(gx, .61, gz, "h"); add(slab(.075, .1, .025, .018, .006), M4(gx, .56, gz, 0, -1.2, .1), "#f0f0ec"); for (let k = 0; k < 4; k++) rod([gx + .005, .52, gz - .027 + k * .017], [gx + .002, .45 + Math.abs(k - 1.5) * .008, gz - .03 + k * .019], .009, .008, "#f0f0ec"); rod([gx, .56, gz + .035], [gx, .515, gz + .058], .009, .008, "#f0f0ec") }
    } else {   // sivý bag
      sock([[-.04, Y - .05, -.075], [-.04, Y + .1, -.078], [-.045, Y + .22, -.08], [-.045, Y + .34, -.08], [-.04, Y + .43, -.08]], [.034, .046, .046, .072, .066], (t, a) => t < .1 ? "#2c2e32" : t > .52 && t < .56 ? "#54575c" : "#1b1c1f");   // driver, čierny
      { const g = new THREE.CylinderGeometry(.0735, .0665, .06, 12, 1, true, -.75, 1.5), q = g.toNonIndexed(), U = q.attributes.uv; let n = 0; add(q, M4(-.044, Y + .315, -.079).multiply(new THREE.Matrix4().makeScale(1, 1, .9)), "#fff", () => UV.script(U.getX(n), U.getY(n++))) }   // nápis
      sock([[.1, Y - .05, -.05], [.1, Y + .13, -.055], [.115, Y + .24, -.055], [.165, Y + .325, -.05], [.245, Y + .35, -.045]], [.026, .032, .044, .052, .045], (t, a) => t < .1 ? "#8d9298" : a > .5 && a < .74 ? "#f1f0ea" : a > .74 && a < .81 ? "#8fb0cf" : "#1c2740");   // drevo, bielo-modrý
      club(-.12, .0, Y + .27, -.005, .01, 3.0); club(-.1, .05, Y + .13, -.01, .02, 2.8); club(.03, -.02, Y + .23, .01, 0, -1.1); club(.06, .02, Y + .2, .01, 0, .9); club(.1, .05, Y + .15, .01, .02, .15); club(.135, .02, Y + .18, .015, .01, -.2); club(.13, .06, Y + .125, .01, .02, .3);
      // putter: kvetovaný návlek v tvare L (blade)
      pivot(0, Y - .15, .085); rod([-.008, Y - .16, .064], [.01, Y + .06, .11], .006, .006, "#d5d8dc", "metal");
      { const s = new THREE.Shape(); s.moveTo(.055, -.055); s.lineTo(.06, .035); s.quadraticCurveTo(.058, .062, .03, .064); s.lineTo(-.075, .062); s.quadraticCurveTo(-.1, .055, -.096, .03); s.quadraticCurveTo(-.09, .008, -.065, .008); s.lineTo(-.02, .002); s.lineTo(-.018, -.055); s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 6 }), m = M4(.02, Y + .095, .105, -.12, 0, -.06);
        add(g, m, "#fff", (x, y) => UV.flower(Math.max(0, Math.min(1, (x + .1) / .2)), Math.max(0, Math.min(1, (y - Y - .01) / .18)))); add(new THREE.CircleGeometry(.018, 16), m.clone().multiply(M4(.02, -.025, .0435)), "#dfe7ef"); add(new THREE.RingGeometry(.012, .015, 16), m.clone().multiply(M4(.02, -.025, .0445)), "#33507c") }
    }
    bone = 0 });
  // nosič: ryhovaný plech, čierna predná lišta, bočnice a zadná opierka
  base = new THREE.Matrix4(); const bx = (x0, x1, y0, y1, w, z, hex, uv) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, w), M4((x0 + x1) / 2, (y0 + y1) / 2, z), hex, uv);
  bx(1.24, 1.645, .36, .398, 1.02, 0, "#fff", (x, y, z) => UV.tread(Math.max(0, Math.min(1, z + .5)), Math.max(0, Math.min(1, (x - 1.24) / .41)))); bx(1.635, 1.67, .32, .41, 1.08, 0, "#232527");
  for (const s of [-1, 1]) { bx(1.24, 1.64, .34, .43, .03, s * .525, "#232527"); rod([1.27, .4, s * .47], [1.24, 1.0, s * .47], .016, .016, "#232527") } rod([1.24, 1.0, -.486], [1.24, 1.0, .486], .016, .016, "#232527");
  const geo = O => { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [["position", O.p, 3], ["normal", O.n, 3], ["uv", O.u, 2], ["color", O.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    const n = O.b.length, I = new Uint8Array(n * 4), S = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { I[i * 4] = O.b[i]; S[i * 4] = 255 } g.setAttribute("skinIndex", new THREE.BufferAttribute(I, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(S, 4, true));
    g.computeBoundingBox(); g.boundingBox.expandByScalar(.1); g.computeBoundingSphere(); g.boundingSphere.radius += .1; return g };
  const tx = new THREE.CanvasTexture(paint()); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return { T: THREE, bones, g: [geo(out.cloth), geo(out.metal)], m: [new THREE.MeshStandardMaterial({ map: tx, vertexColors: true, roughness: .72 }), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .55, roughness: .3 })] };
}
// Pohyb palíc: každá má vlastnú frekvenciu a tlmenie, sklon obmedzuje golier bagu , pri dopade poskočí a padne späť do bagu.
// Sily sú v sústave vozíka: +x dozadu, +y hore, +z doľava.
// v581 (Martin 25.12.: „hýbanie palicami počas jazdy daj len veľmi jemne“): RIDE = podiel síl z bežnej jazdy (rozjazd, brzda, zákruta); náraz (zmena > 40 m/s²), dopad a prevrátenie ostávajú naplno
const LEAN = .13, HOPMAX = .065, RIDE = .15;
function bagMotion(THREE, bones, skel) {
  const S = bones.slice(1).map(b => { const c = b.k === "c", r = Math.random; return { b, c, w2: (c ? 13 + r() * 7 : 6 + r() * 1.5) ** 2, d: c ? 4.5 + r() * 2 : 2.2, g: c ? 2 + r() * 1.2 : 2.6, ax: 0, az: 0, vx: 0, vz: 0, y: 0, vy: 0 } });
  const E = new THREE.Euler(), M = skel.bones; let v0 = null, y0 = 0, vy0 = 0, asleep = true;
  const lim = (s, a, v, lo, hi) => { if (s[a] > hi || s[a] < lo) { const out = s[a] > hi ? s[v] : -s[v]; s[a] = s[a] > hi ? hi : lo; if (out > 0) s[v] *= -.35 } };
  // k = sila nárazu zdola (m/s, napr. rýchlosť dopadu)
  const jolt = k => { asleep = false; for (const s of S) { const r = .5 + Math.random() * .7; if (s.c) s.vy = Math.max(s.vy, Math.min(1.1, .25 + k * .13) * r); const t = Math.min(2.2, .4 + k * .3); s.vx += (Math.random() - .5) * 2 * t; s.vz += (Math.random() - .5) * 2 * t } };
  // v rýchlosť vozíka (m/s), w uhlová rýchlosť, y výška vozíka, roll náklon do strany, rough 0–1 nerovnosť povrchu
  const step = (dt, v, w, y, roll = 0, rough = 0, air = false) => { if (!(dt > 0)) return;
    const vy = (y - y0) / dt, ok = v0 != null && Math.abs(y - y0) < 1.5, c = (x, m) => Math.max(-m, Math.min(m, x)), a0 = ok ? c((v - v0) / dt, 45) : 0, fx = a0 * (Math.abs(a0) > 40 ? 1 : RIDE), fz = c(-v * w, 20) * RIDE + 9.81 * Math.sin(roll) * (Math.abs(roll) > .6 ? 1 : RIDE), ay = ok ? c((vy - vy0) / dt, 60) : 0;
    v0 = v; y0 = y; vy0 = ok ? vy : 0; if (!air && ay > 40) jolt(Math.min(.6, (ay - 40) * .03));
    const sh = air ? 0 : rough * Math.min(1, Math.abs(v) / 14) * 4; if (asleep && Math.abs(fx) + Math.abs(fz) + sh < .3) return;
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; let e = 0;
    for (let i = 0; i < n; i++) for (const s of S) { const q = s.c ? 1 : -1;   // čo visí, má ťažisko pod čapom → opačný smer otáčania
      s.vx += (-s.w2 * s.ax - s.d * s.vx + s.g * q * fx + (Math.random() - .5) * sh * 2) * h; s.vz += (-s.w2 * s.az - s.d * s.vz + s.g * q * fz + (Math.random() - .5) * sh * 2) * h; s.ax += s.vx * h; s.az += s.vz * h;
      if (s.c) { lim(s, "ax", "vx", -LEAN, LEAN); lim(s, "az", "vz", -LEAN, LEAN); s.vy -= Math.max(0, 9.81 + (air ? Math.min(ay, 0) : 0)) * h; s.y += s.vy * h;
        if (s.y > HOPMAX) { s.y = HOPMAX; s.vy = Math.min(0, s.vy) } if (s.y < 0) { s.y = 0; s.vy = s.vy < -.3 ? s.vy * -.3 : 0 } }
      else { lim(s, "ax", "vx", -.5, .5); lim(s, "az", "vz", -.55, .02) }   // uterák nejde cez bag, len od neho
      if (i === n - 1) e = Math.max(e, Math.abs(s.vx) + Math.abs(s.vz) + (Math.abs(s.ax) + Math.abs(s.az)) * 5 + s.y * 20) }
    asleep = e < .01; S.forEach((s, i) => { M[i + 1].matrixWorld.makeRotationFromEuler(E.set(s.az, 0, -s.ax)).setPosition(s.b.x, s.b.y + s.y, s.b.z) });
  };
  return { step, jolt, S };
}
export function golfBags(THREE) {
  if (!CACHE || CACHE.T !== THREE) CACHE = build(THREE);
  // kosti nie sú v scéne: ich matice sú v sústave vozíka ("detached"), takže stojaci vozík nič nestojí a presnosť nezávisí od polohy na ihrisku
  const B = CACHE.bones, skel = new THREE.Skeleton(B.map(b => { const q = new THREE.Bone(); q.matrixWorld.makeTranslation(b.x, b.y, b.z); return q }), B.map(b => new THREE.Matrix4().makeTranslation(-b.x, -b.y, -b.z)));
  const meshes = CACHE.g.map((g, i) => { const m = new THREE.SkinnedMesh(g, CACHE.m[i]); m.bindMode = "detached"; m.bind(skel, new THREE.Matrix4()); m.boundingBox = g.boundingBox.clone(); m.boundingSphere = g.boundingSphere.clone(); m.castShadow = true; return m });
  return { meshes, motion: bagMotion(THREE, B, skel) };
}
