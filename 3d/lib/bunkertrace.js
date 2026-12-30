// v533 (Martin 23.12.: „pohrabať bunker po sebe, inak v stope ostane loptička ďalšieho“): stopy v piesku po údere z bunkra.
// Stopa = šľapaje od kraja bunkra k loptičke, postoj hráča a vyrytá jama po údere. Kým ju hráč nepohrabe, loptička, ktorá v piesku
// zastaví pri niektorej priehlbine, do nej skĺzne (hit) a leží hlbšie. 
// v696 (Martin 30.12.): po hrabaní ostanú v bunkri presne tie ryhy, ktoré hráč nakreslil na mobile (rakepaint.js); 🧹 v appke spraví rovnaké ťahy samo.
// Súradnice: miestne súradnice jamky (x vpravo, y dopredu); svet three = (x, výška, −y).
import { RAKE_W, stroke, addPt, drawSeg, covers, targets } from "./rakepaint.js";
import { meshTop } from "./rakes.js";
const STEP = .36, MAXW = 7, MAXT = 12, MAXP = 8;
const inP = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] };
// textúra stôp: ľavá polovica = šľapaj, pravá = jama po údere (hore = smer kroku / úderu)
function texMarks() {
  const [c, x] = cv(256, 256);
  const sole = (dx, dy, st, w) => { x.beginPath(); x.ellipse(64 + dx, 84 + dy, 31, 54, 0, 0, 7); x.ellipse(64 + dx, 192 + dy, 25, 34, 0, 0, 7); if (w) { x.lineWidth = w; x.strokeStyle = st; x.stroke() } else { x.fillStyle = st; x.fill() } };
  sole(0, 0, "rgba(255,248,226,.38)", 10); sole(0, 0, "rgba(96,72,40,.72)"); x.fillStyle = "rgba(104,80,46,.5)"; x.fillRect(46, 130, 36, 36);
  x.save(); x.beginPath(); x.ellipse(64, 84, 31, 54, 0, 0, 7); x.ellipse(64, 192, 25, 34, 0, 0, 7); x.clip(); x.strokeStyle = "rgba(70,52,28,.4)"; x.lineWidth = 5; for (let y = 34; y < 230; y += 17) { x.beginPath(); x.moveTo(24, y); x.lineTo(104, y); x.stroke() } x.restore();
  x.save(); x.translate(192, 128); x.scale(.5, 1); const g = x.createRadialGradient(0, 18, 0, 0, 0, 122);
  g.addColorStop(0, "rgba(88,66,36,.78)"); g.addColorStop(.42, "rgba(112,88,52,.6)"); g.addColorStop(.56, "rgba(150,124,84,.35)"); g.addColorStop(.68, "rgba(255,248,226,.55)"); g.addColorStop(1, "rgba(250,238,208,0)");
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.fill(); x.restore(); return c;
}
export function makeTraces({ THREE, scene, gS, meshes = [], bunkers }) {
  // v696: stopy aj ryhy ležia na nakreslenom teréne (od gS sa líši aj o 15 cm, inak v ňom miestami zmiznú); F = body [x, y]
  const topOf = F => { const X = F.map(p => p[0]), Y = F.map(p => p[1]), f = meshes.length ? meshTop(meshes, Math.min(...X) - .1, Math.max(...X) + .1, -Math.max(...Y) - .1, -Math.min(...Y) + .1) : null; return (x, y) => { const h = f ? f(x, -y) : -1e9; return h > -1e8 ? h : gS(x, y) } };
  const L = []; let id = 0, tM = null;
  const mat = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 });
  // štvoruholníky položené na piesok: [stred x, y, smer (dx, dy), pol. šírka, pol. dĺžka, u0, u1]; rohy majú výšku terénu, takže sedia aj na svahu bunkra
  function quads(Q, tex, order) {
    const P = [], U = [], I = [], hT = topOf(Q.flatMap(q => [[q[0] - .5, q[1] - .5], [q[0] + .5, q[1] + .5]]));
    for (const [x, y, dx, dy, w, l, u0, u1] of Q) { const k = P.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = x + dy * a * w + dx * b * l, py = y - dx * a * w + dy * b * l; P.push(px, hT(px, py) + .012, -py); U.push(a < 0 ? u0 : u1, b < 0 ? 0 : 1) }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, mat(tex)); m.renderOrder = order; scene.add(m); return m;
  }
  const drop = t => { const m = t.m; scene.remove(m); m.geometry.dispose(); m.material.dispose() };
  // hráč (owner) hral z piesku na mieste x, y v smere aim
  function add(x, y, aim, owner) {
    const B = bunkers.find(P => inP(x, y, P)); if (!B) return null;
    const ax = Math.sin(aim), ay = Math.cos(aim), sx = x - ay * .55, sy = y + ax * .55;   // stred postoja: vľavo od loptičky (pravák)
    // vstup: blízky kraj bunkra, radšej nie zo strany, kam sa hrá (tam býva vysoká hrana)
    let E = null, bd = 1e9; B.forEach((p, i) => { const q = B[(i + 1) % B.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .5));
      for (let k = 0; k < n; k++) { const ex = p[0] + (q[0] - p[0]) * k / n - sx, ey = p[1] + (q[1] - p[1]) * k / n - sy, d = Math.hypot(ex, ey), c = d * (1.2 + (ex * ax + ey * ay) / (d || 1)); if (c < bd) { bd = c; E = [ex, ey, d] } } });
    const d = Math.max(.01, E[2]), ux = -E[0] / d, uy = -E[1] / d, W = Math.min(d, MAXW), Q = [], pits = [], M = [];   // u = smer chôdze ku loptičke
    const pit = (px, py, r, f) => { if (inP(px, py, B)) { pits.push({ x: px, y: py, r, f, i: M.length }); return true } return false };
    for (let s = W - .15, i = 0; s > .35; s -= STEP, i++) { const o = i % 2 ? .11 : -.11, px = sx - ux * s + uy * o, py = sy - uy * s - ux * o; if (pit(px, py, .5, .75)) { Q.push([px, py, ux, uy, .065, .155, 0, .5]); M.push([0, px, py, ux, uy]) } }
    for (const o of [-.22, .22]) { const px = sx + ax * o, py = sy + ay * o; if (pit(px, py, .5, .75)) { Q.push([px, py, ay, -ax, .07, .165, 0, .5]); M.push([0, px, py, ay, -ax]) } }
    pit(x + ax * .06, y + ay * .06, .7, .85); Q.push([x + ax * .08, y + ay * .08, ax, ay, .17, .3, .5, 1]); M.push([1, x + ax * .08, y + ay * .08, ax, ay]);
    // ťahy hrablí pre 🧹 (jedno ťuknutie): po šľapajach k loptičke a potom cez jamu v smere úderu
    const A = [[], []]; for (let s = Math.min(W, d) + .1; s > -.45; s -= .18) A[0].push([sx - ux * s, sy - uy * s]); for (let s = -.75; s < .8; s += .18) A[1].push([x - ay * .2 + ax * s, y + ax * .2 + ay * s]);
    tM = tM || new THREE.CanvasTexture(texMarks()); tM.anisotropy = 4;
    if (L.length >= MAXT) drop(L.shift());
    const t = { id: ++id, owner, B, pits, p: 0, ux, uy, A, M: M.map(m => ({ m, T: targets(m), ok: 0 })), m: quads(Q, tM, 4) }; L.push(t); return t;
  }
  // skĺzne loptička zastavená na x, y do stopy? → { x, y, f: hĺbka zaborenia, owner }
  function hit(x, y) { let b = null, bd = 1e9; for (const t of L) if (t.p < 1) for (const q of t.pits) { if (t.M[q.i].ok) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < q.r && d < bd) { bd = d; b = { x: q.x, y: q.y, f: q.f, owner: t.owner } } } return b }
  const open = o => L.find(t => t.owner === o && t.p < 1) || null;   // najstaršia nepohrabaná stopa hráča
  // ---- pohrabaný piesok: P = { B, owner, F: výrez bunkra (počiatok, osi, rozmery), S: ťahy vo svete, cv, m } ----
  const PT = [];
  const group = t => L.filter(q => q.owner === t.owner && q.B === t.B && q.p < 1);
  // výrez v metroch: hore = smer chôdze k loptičke; asp = výška/šírka obrazovky mobilu (0 = podľa stôp)
  function frame(G, S, asp) {
    const { ux, uy } = G[0], rx = uy, ry = -ux; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const e = (x, y, m) => { const X = x * rx + y * ry, Y = x * ux + y * uy; a = Math.min(a, X - m); c = Math.max(c, X + m); b = Math.min(b, Y - m); d = Math.max(d, Y + m) };
    for (const t of G) { for (const q of t.M) e(q.m[1], q.m[2], .6); if (!asp) for (const q of t.A) for (const p of q) e(p[0], p[1], .5) } for (const s of S) for (const p of s.p) e(p[0], p[1], .1);
    let w = Math.max(1.8, c - a), h = Math.max(1.8, d - b); const X = (a + c) / 2, Y = (b + d) / 2; if (asp) { if (h / w < asp) h = w * asp; else w = h / asp }
    return { w, h, rx, ry, ux, uy, x: X - w / 2, y: Y + h / 2 };   // x, y = ľavý horný roh v osiach (vpravo, dopredu)
  }
  const toW = (F, x, y) => { const X = F.x + x, Y = F.y - y; return [X * F.rx + Y * F.ux, X * F.ry + Y * F.uy] }, toF = (F, x, y) => [x * F.rx + y * F.ry - F.x, F.y - x * F.ux - y * F.uy];
  // kontext plátna v metroch miestnych súradníc jamky, orezaný na bunker
  function ctx(P, fn) { const F = P.F, x = P.cv.getContext("2d"), k = P.k; x.save(); x.setTransform(F.rx * k, -F.ux * k, F.ry * k, -F.uy * k, -F.x * k, F.y * k);
    x.beginPath(); P.B.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip(); fn(x, 1 / k); x.restore(); P.m.material.map.needsUpdate = true }
  const wipe = x => { x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.fill(); x.globalCompositeOperation = "source-over" };
  const seg = (P, s, i) => ctx(P, (x, px) => drawSeg(x, s, i, wipe, px, "rgba(92,66,34,.6)", "rgba(255,250,232,.5)"));
  const free = P => { if (!P.m) return; scene.remove(P.m); P.m.geometry.dispose(); P.m.material.map.dispose(); P.m.material.dispose(); P.m = null };
  function build(P) { free(P); const F = P.F, k = P.k = Math.min(120, 1024 / Math.max(F.w, F.h)); P.cv = document.createElement("canvas"); P.cv.width = Math.ceil(F.w * k); P.cv.height = Math.ceil(F.h * k);
    const nx = Math.min(48, Math.ceil(F.w / .25)), ny = Math.min(48, Math.ceil(F.h / .25)), V = [], U = [], I = [], hT = topOf([[0, 0], [F.w, 0], [0, F.h], [F.w, F.h]].map(p => toW(F, p[0], p[1])));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y] = toW(F, F.w * i / nx, F.h * j / ny); V.push(x, hT(x, y) + .008, -y); U.push(F.w * i / nx * k / P.cv.width, 1 - F.h * j / ny * k / P.cv.height); if (i < nx && j < ny) { const q = j * (nx + 1) + i; I.push(q, q + nx + 1, q + nx + 2, q, q + nx + 2, q + 1) } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const T = new THREE.CanvasTexture(P.cv); T.anisotropy = 8; T.colorSpace = THREE.SRGBColorSpace; P.m = new THREE.Mesh(g, mat(T)); P.m.renderOrder = 3; scene.add(P.m); for (const s of P.S) for (let i = 1; i < s.p.length; i++) seg(P, s, i) }
  function patch(t, asp) { let P = PT.find(q => q.owner === t.owner && q.B === t.B && !q.done); const G = group(t); if (!P) { while (PT.length >= MAXP) free(PT.shift()); P = { B: t.B, owner: t.owner, S: [], n: {} }; PT.push(P) } P.F = frame(G, P.S, asp); build(P); return P }
  // nový bod ťahu: ryhy do piesku, staré ryhy pod hrabľami zmiznú, prejdené šľapaje sa zahladia
  function point(P, s, x, y) { const i = addPt(s, x, y); if (!i) return; for (const q of PT) if (q !== P && q.B === P.B && q.m) ctx(q, (c, px) => drawSeg(c, s, i, wipe, px, "")); seg(P, s, i);
    for (const t of L) if (t.owner === P.owner && t.B === P.B && t.p < 1) { let ch = 0; for (const q of t.M) if (!q.ok) { q.T = q.T.filter(p => !covers(s, i, p[0], p[1])); if (!q.T.length) q.ok = ch = 1 } if (ch) { const I = []; t.M.forEach((q, j) => { if (!q.ok) { const k = j * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3) } }); t.m.geometry.setIndex(I) } } }
  const end = (t, P) => { for (const q of [t, ...group(t)]) { q.p = 1; q.m.visible = false } if (P) { P.done = 1; P.id = t.id } };
  // mobil si pýta výrez bunkra so stopami: rozmery a súradnice v cm (vpravo, dole) od ľavého horného rohu
  function geo(k, asp, pxw) { const t = L.find(q => q.id === k); if (!t || t.p >= 1) return null; const P = patch(t, Math.max(.3, Math.min(3, asp || 1.6))), F = P.F, c = (x, y) => toF(F, x, y).map(v => Math.round(v * 100));
    P.W = Math.max(RAKE_W, Math.min(2.5, 64 * F.w / Math.max(200, pxw || 360))); P.o = {};
    const dir = (x, y) => [x * F.rx + y * F.ry, -(x * F.ux + y * F.uy)].map(v => +v.toFixed(3));
    return { k, w: F.w, h: F.h, W: P.W, B: t.B.map(p => c(p[0], p[1])), m: group(t).flatMap(q => q.M.map(q => [q.m[0], ...c(q.m[1], q.m[2]), ...dir(q.m[3], q.m[4])])), s: P.S.map(s => [s.W, ...s.p.flatMap(p => c(p[0], p[1]))]) } }
  // hrabanie: p = koľko je hotové (0–1); s = kúsky ťahov z mobilu [[č. ťahu, x, y, x, y…]] v cm výrezu; bez s ide hrabanie samo (🧹 v appke). true = práve dohrabané
  // hráč hrabe naraz všetky svoje stopy v tom istom bunkri (keď sa von dostal až na viackrát); po dohrabaní ešte dokreslí začatý ťah
  function rake(k, p, s) { const t = L.find(q => q.id === k); if (!t) return false;
    let P = PT.find(q => q.owner === t.owner && q.B === t.B && (t.p < 1 ? !q.done : q.id === k)); if (t.p >= 1 && !(P && s)) return false;
    if (s) { if (P && P.o && Array.isArray(s)) for (const q of s.slice(0, 20)) if (Array.isArray(q)) { const n = q[0], S = P.o[n] || (P.o[n] = stroke(P.W)); if (!P.S.includes(S)) P.S.push(S); for (let i = 1; i + 1 < q.length && i < 400; i += 2) if (isFinite(q[i]) && isFinite(q[i + 1])) point(P, S, ...toW(P.F, q[i] / 100, q[i + 1] / 100)) } }
    else if (p > t.p) { if (!P || !P.au) { P = patch(t, 0); P.au = group(t).flatMap(q => q.A); P.ai = 0 } const N = P.au.reduce((a, q) => a + q.length, 0); let i = 0; for (const q of P.au) { let S = null; for (const [x, y] of q) { if (i >= P.ai && i < Math.min(1, p) * N) { S = q.S || (P.S.push(q.S = stroke(RAKE_W)), q.S); point(P, S, x, y); P.ai = i + 1 } i++ } } }
    if (t.p >= 1 || !(p > t.p)) return false; t.p = Math.min(1, p); if (t.p < 1) return false; end(t, P); return true }
  return { L, PT, add, hit, open, geo, rake, own(k) { const t = L.find(q => q.id === k); return t ? t.owner : null }, reown(a, b) { for (const t of [...L, ...PT]) if (t.owner === a) t.owner = b } };
}
