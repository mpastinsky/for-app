// v540 (Martin 23.12.: „umožni aby sa všetko dalo vozíkom rozbiť“): spoločné rozbíjanie vybavenia vozíkom – stoly, slnečníky, kvetináče, koše, umývanie palíc,
// bar, živé ploty, plot s panelmi, brány, značky, zábradlie, haraburdie, okná, dvere, lampy. Steny domov, stromy a nosné konštrukcie ostávajú pevné.
// Stoličky (chairbreak.js), tabule na range (rangesigns.js) a vlajkové tyčky (stickbreak.js) majú vlastné moduly.
//
// Modely ostávajú zlúčené (málo kresliacich volaní): až pri náraze sa zo zlúčených sietí vyberú trojuholníky kusu nábytku a zmenia sa na samostatné diely.
//  • predmet = userData.brk na kolíznom kvádri (zdieľaný viacerými): { n: „stôl“ (4. pád), o: Object3D (súradnice), b: [x0,x1,y0,y1,z0,z1], v: [prevrátenie, rozbitie] m/s,
//      k: "wood"|"stone"|"metal"|"plant", burst: true = rozsype sa na kusy bez pevných dielov, sel(x,y,z,mesh) = výrez podľa stredu trojuholníka (plot, bar),
//      near: koľko môže diel presahovať z b (stred musí byť vnútri), hide: [siete], also: () => [ďalšie predmety], done: fn, inst: [InstancedMesh, i], slow: podiel rýchlosti po náraze, snd: vlastný zvuk namiesto k ("post"|"rail" = zvodidlo|"rake"|"pole"|"heavy"|"wire", "wood" = nábytok, "chair" = stolička (rozbitie = nahrávka SFX.chairBreak); "metal" bez snd = tenký plech), lay: [dozadu, dopredu] = padá len na chrbát alebo na čelo (os z) až po daný uhol (billboard), dmg: poškodí vozík }
//  • otvor v stene (okno, dvere, lampa) = { n, f: Object3D (x = pozdĺž steny, y hore, +z von), w, h, y: spodok, d: [z0, z1], k: "glass"|"wood", v, hole: { w, h, y, z, pts } }
// Po rozbití predmet nie je prekážka (brk.off). Súradnice sveta: three (y hore).
import { makeRopes, ROPE_TEAR } from "./rope.js";
const V0 = { glass: 1.5, wood: 2.2 };
// predmet rozbiteľný pri rýchlosti v (volá lib/cart.js – taký sa nezošmykne popri prekážke)
export const brkOf = (m, v) => { const b = m.userData.brk; return b && !b.off && v >= b.v[0] ? b : null };
// v643: výška pásu chodníka / cesty nad terénom – trosky ležia na asfalte, nie v jednej rovine s ním (blikali, keď sa vozík hýbal)
export function liftGrid(paths) { const G = new Map(), C = 8, key = (i, j) => i * 100003 + j;
  for (const P of paths) { const hw = P.w / 2 + .1; for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i], s = [a[0], a[1], b[0] - a[0], b[1] - a[1], hw, P.lift];
    for (let x = Math.floor((Math.min(a[0], b[0]) - hw) / C); x <= Math.floor((Math.max(a[0], b[0]) + hw) / C); x++) for (let y = Math.floor((Math.min(a[1], b[1]) - hw) / C); y <= Math.floor((Math.max(a[1], b[1]) + hw) / C); y++) { const k = key(x, y), L = G.get(k); if (L) L.push(s); else G.set(k, [s]) } } }
  return (e, n) => { const L = G.get(key(Math.floor(e / C), Math.floor(n / C))); let r = 0; if (L) for (const [ax, ay, vx, vy, hw, l] of L) { if (l <= r) continue; const t = Math.max(0, Math.min(1, ((e - ax) * vx + (n - ay) * vy) / (vx * vx + vy * vy || 1))); if (Math.hypot(e - ax - vx * t, n - ay - vy * t) < hw) r = l } return r } }
export function makeBreakAll({ THREE, scene, ground, roots, openings = [], solids = () => [], onChange }) {
  // v638 (Martin 29.12.: „teraz loptička zastavuje hneď neprejde ani cm“): kusy zlúčené cez mergeStatic sú odpojené od scény a ich matrixWorld je už konečná – prepočet bez rodiča
  // by ich posunul na 0,0 (pred podložku na range). Prepočítať sa smie len to, čo v scéne naozaj je.
  function uw(o) { let q = o; while (q.parent) q = q.parent; if (q === scene) o.updateWorldMatrix(true, false) }
  // v741 (Martin 2.1.: „porozbíjal som nejaké veci s vozíkom a objavili sa na driving range“): getWorldQuaternion / getWorldPosition / worldToLocal z three.js si maticu prepočítajú samy,
  // takže odpojenému predmetu ju pokazili hneď po prvom kuse a zvyšok trosiek spadol na 0,0. Tu sa smie čítať len hotová matrixWorld (po uw).
  const dP = new THREE.Vector3(), dS = new THREE.Vector3(), iM = new THREE.Matrix4();
  const wQuat = (o, q) => { o.matrixWorld.decompose(dP, q, dS); return q }, toLoc = (o, p) => p.applyMatrix4(iM.copy(o.matrixWorld).invert());
  const A = [], REST = [], GONE = [], PLT = [], Y = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q0 = new THREE.Quaternion(), rnd = k => (Math.random() - .5) * k;
  const ROP = makeRopes({ THREE, scene, ground }); let hitP = null;
  const hdir = d => { const r = d.clone().setY(0); return r.lengthSq() > 1e-8 ? r.normalize() : r.set(1, 0, 0) };
  const sfx = (k, v, smash) => { const S = window.SFX; if (S) try { if (k === "glass") S.glass(); else if (k === "stone") { S.stone(v * 2); S.knock(v * 2) } else if (k === "post") S.postHit(v); else if (k === "rail") S.rail(v); else if (k === "rope" || k === "tear") S.ropeHit(v, k === "tear"); else if (k === "metal") S.iron(v * 2, "sheet", true); else if (k === "rake" || k === "pole" || k === "heavy" || k === "wire") S.iron(v * 2, k, true); else if (k === "plant") S.leaves(22); else if (k === "chair" && smash) S.chairBreak(v); else S.chair(v) } catch (e) { } };
  // ---------- výber trojuholníkov zo sietí ----------
  // vráti [{ mesh, comps: [[index trojuholníka, ...], ...] }] a vybrané trojuholníky zo siete odstráni
  const bad = m => { for (let q = m; q; q = q.parent) if (!q.visible || q.userData.chair || q.userData.debris) return true; return !m.isMesh || m.isInstancedMesh || !m.geometry || Array.isArray(m.material) || m.material.visible === false };
  const tmpB = new THREE.Box3(), regB = new THREE.Box3(), mL = new THREE.Matrix4(), inv = new THREE.Matrix4();
  function own(mesh) { if (!mesh.userData.brkOwn) { const g = mesh.geometry; mesh.geometry = g.clone(); mesh.userData.brkOwn = 1; g.dispose() } return mesh.geometry }   // geometria môže byť spoločná (7 rovnakých dverí)
  function carve(frame, b, { sel, near = 0, list, flat } = {}) {
    uw(frame); inv.copy(frame.matrixWorld).invert(); const e = near + .02, R = [b[0] - e, b[1] + e, b[2] - e, b[3] + e, b[4] - e, b[5] + e], out = [];
    regB.set(v1.set(R[0], R[2], R[4]), v2.set(R[1], R[3], R[5])).applyMatrix4(frame.matrixWorld);
    const work = []; for (const r of list || roots()) r.traverse(m => { if (!bad(m)) work.push(m) });
    for (const m of work) { uw(m); const g0 = m.geometry; if (!g0.boundingBox) g0.computeBoundingBox(); if (!tmpB.copy(g0.boundingBox).applyMatrix4(m.matrixWorld).intersectsBox(regB)) continue;
      mL.multiplyMatrices(inv, m.matrixWorld); const E = mL.elements, P = g0.attributes.position, I = g0.index, nv = P.count, L = new Float32Array(nv * 3), IN = new Uint8Array(nv);
      for (let i = 0; i < nv; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = E[0] * x + E[4] * y + E[8] * z + E[12], c = E[1] * x + E[5] * y + E[9] * z + E[13], d = E[2] * x + E[6] * y + E[10] * z + E[14];
        L[i * 3] = a; L[i * 3 + 1] = c; L[i * 3 + 2] = d; IN[i] = a > R[0] && a < R[1] && c > R[2] && c < R[3] && d > R[4] && d < R[5] ? 1 : 0 }
      const nt = (I ? I.count : nv) / 3 | 0, ix = I ? k => I.getX(k) : k => k, T = [];
      const same = (a, c) => L[a * 3] === L[c * 3] && L[a * 3 + 1] === L[c * 3 + 1] && L[a * 3 + 2] === L[c * 3 + 2];
      if (sel) { for (let t = 0; t < nt; t++) { const a = ix(t * 3), c = ix(t * 3 + 1), d = ix(t * 3 + 2); if (same(a, c) && same(a, d)) continue; if (sel((L[a * 3] + L[c * 3] + L[d * 3]) / 3, (L[a * 3 + 1] + L[c * 3 + 1] + L[d * 3 + 1]) / 3, (L[a * 3 + 2] + L[c * 3 + 2] + L[d * 3 + 2]) / 3, m)) T.push(t) }
        if (T.length) out.push({ mesh: m, L, ix, comps: [T] }) }
      else {   // súvislé diely, ktoré sú celé vnútri oblasti (steny, dlažba a susedné veci z nej vyčnievajú → ostanú)
        const key = i => Math.round(L[i * 3] * 1000) + "," + Math.round(L[i * 3 + 1] * 1000) + "," + Math.round(L[i * 3 + 2] * 1000), id = new Map(), up = [], att = new Set(), ed = [];
        const nid = i => { const k = key(i); let n = id.get(k); if (n === undefined) { n = up.length; up.push(n); id.set(k, n) } return n }, find = n => { while (up[n] !== n) n = up[n] = up[up[n]]; return n };
        for (let t = 0; t < nt; t++) { const a = ix(t * 3), c = ix(t * 3 + 1), d = ix(t * 3 + 2), s = IN[a] + IN[c] + IN[d]; if (!s) continue; if (s < 3) { ed.push(IN[a] ? a : IN[c] ? c : d); continue } if (same(a, c) && same(a, d)) continue;
          const na = find(nid(a)), nc = find(nid(c)); up[nc] = na; up[find(nid(d))] = find(na); T.push(t) }
        for (const i of ed) { const n = id.get(key(i)); if (n !== undefined) att.add(find(n)) }
        const by = new Map(); for (const t of T) { const r = find(id.get(key(ix(t * 3)))); if (att.has(r)) continue; let C = by.get(r); if (!C) by.set(r, C = []); C.push(t) }
        let comps = [...by.values()]; if (near || flat) comps = comps.filter(C => { const q = bboxOf(L, ix, C); if (flat && Math.min(q[3] - q[0], q[5] - q[2]) > .01) return false;
          const x = (q[0] + q[3]) / 2, y = (q[1] + q[4]) / 2, z = (q[2] + q[5]) / 2; return x > b[0] && x < b[1] && y > b[2] && y < b[3] && z > b[4] && z < b[5] });
        if (comps.length) out.push({ mesh: m, L, ix, comps }) } }
    // odstránenie zo zdrojovej siete = trojuholníky stiahnuté do bodu; diely si najprv skopírujú vrcholy
    for (const o of out) { const g = o.mesh.geometry; o.src = g; const at = Object.keys(g.attributes).filter(k => !g.attributes[k].isInterleavedBufferAttribute); o.parts = o.comps.map(C => { const n = C.length * 3, D = {}; for (const k of at) { const a = g.attributes[k], s = a.itemSize, F = new Float32Array(n * s); let w = 0; for (const t of C) for (let c = 0; c < 3; c++) { const i = o.ix(t * 3 + c); if (k === "position") { F[w++] = o.L[i * 3]; F[w++] = o.L[i * 3 + 1]; F[w++] = o.L[i * 3 + 2] } else for (let q = 0; q < s; q++) F[w++] = a.getComponent(i, q) } D[k] = [F, s] } return { D, box: bboxOf(o.L, o.ix, C), mesh: o.mesh } }) }
    for (const o of out) { const g = own(o.mesh); if (g.index) { for (const C of o.comps) for (const t of C) { const a = g.index.getX(t * 3); g.index.setX(t * 3 + 1, a); g.index.setX(t * 3 + 2, a) } g.index.needsUpdate = true }
      else { const P = g.attributes.position; for (const C of o.comps) for (const t of C) for (const c of [1, 2]) P.setXYZ(t * 3 + c, P.getX(t * 3), P.getY(t * 3), P.getZ(t * 3)); P.needsUpdate = true } }
    const nm = new THREE.Matrix3(), parts = out.flatMap(o => { mL.multiplyMatrices(inv, o.mesh.matrixWorld); nm.getNormalMatrix(mL); for (const p of o.parts) if (p.D.normal) { const F = p.D.normal[0]; for (let i = 0; i < F.length; i += 3) { v1.set(F[i], F[i + 1], F[i + 2]).applyMatrix3(nm).normalize(); F[i] = v1.x; F[i + 1] = v1.y; F[i + 2] = v1.z } } return o.parts });
    return parts }
  function bboxOf(L, ix, C) { const q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const t of C) for (let c = 0; c < 3; c++) { const i = ix(t * 3 + c) * 3; for (let k = 0; k < 3; k++) { q[k] = Math.min(q[k], L[i + k]); q[k + 3] = Math.max(q[k + 3], L[i + k]) } } return q }
  // ---------- diely ----------
  // malé diely patria k väčšiemu, v ktorom ležia (latky na kvetináči, kľučka na dverách); najviac max kusov
  function clusters(parts, max) {
    const vol = q => (q[3] - q[0] + .02) * (q[4] - q[1] + .02) * (q[5] - q[2] + .02), C = [], c3 = q => [(q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2];
    for (const p of [...parts].sort((a, b) => vol(b.box) - vol(a.box))) { const c = c3(p.box); let to = max === 1 ? C[0] : C.find(k => { const q = k.box; return c[0] > q[0] - .05 && c[0] < q[3] + .05 && c[1] > q[1] - .05 && c[1] < q[4] + .05 && c[2] > q[2] - .05 && c[2] < q[5] + .05 });
      if (!to && C.length >= max) { let bd = 1e9; for (const k of C) { const d = c3(k.box), l = Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]); if (l < bd) { bd = l; to = k } } }
      if (to) to.L.push(p); else C.push({ box: p.box.slice(), L: [p] }) }
    for (const k of C) for (const p of k.L) for (let i = 0; i < 3; i++) { k.box[i] = Math.min(k.box[i], p.box[i]); k.box[i + 3] = Math.max(k.box[i + 3], p.box[i + 3]) }
    return C }
  function solidPiece(frame, k) {   // zhluk → skupina so stredom v ťažisku, osi = osi predmetu
    const q = k.box, c = [(q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2], g = new THREE.Group(), by = new Map(); g.userData.debris = 1;
    for (const p of k.L) { const kk = p.mesh.material.uuid + Object.keys(p.D).join(); let B = by.get(kk); if (!B) by.set(kk, B = { m: p.mesh.material, L: [] }); B.L.push(p.D) }
    for (const { m, L } of by.values()) { const geo = new THREE.BufferGeometry(); for (const a in L[0]) { const s = L[0][a][1], F = new Float32Array(L.reduce((n, D) => n + D[a][0].length, 0)); let o = 0; for (const D of L) { F.set(D[a][0], o); o += D[a][0].length } if (a === "position") for (let i = 0; i < F.length; i += 3) { F[i] -= c[0]; F[i + 1] -= c[1]; F[i + 2] -= c[2] } geo.setAttribute(a, new THREE.BufferAttribute(F, s)) }
      const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; Object.assign(me.userData, { noColl: true, noBall: true, debris: 1, refl: 1 }); g.add(me) }   // refl: vidno ich v odrazoch okien
    g.position.set(...c).applyMatrix4(frame.matrixWorld); wQuat(frame, g.quaternion); scene.add(g); return { g, h: [(q[3] - q[0]) / 2, (q[4] - q[1]) / 2, (q[5] - q[2]) / 2] } }
  // ---------- črepy a úlomky (po jednej inštančnej sieti) ----------
  const pool = (geo, mat, N) => { const m = new THREE.InstancedMesh(geo, mat, N); m.count = 0; m.frustumCulled = false; m.userData.noColl = true; m.userData.debris = 1; m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return { m, N, i: 0, P: [] } };
  let SH = null, CH = null; const m4 = new THREE.Matrix4(), s3 = new THREE.Vector3(), col = new THREE.Color();
  function emit(kind, p, v, size, c, off) {
    if (kind === "shard" && !SH) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, -.35, .55, 0, -.2, -.1, 0, .6], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); SH = pool(g, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .6, roughness: .1, metalness: .1, side: THREE.DoubleSide, depthWrite: false }), 320) }
    if (kind !== "shard" && !CH) { CH = pool(new THREE.DodecahedronGeometry(.5, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 420); CH.m.castShadow = true }
    const O = kind === "shard" ? SH : CH, i = O.i++ % O.N; O.P[i] = { p: p.clone(), v, q: new THREE.Quaternion().setFromAxisAngle(v1.set(rnd(1), rnd(1), rnd(1)).normalize(), Math.random() * 6), w: new THREE.Vector3(rnd(16), rnd(16), rnd(16)), s: size, off, t: 0, rest: false };
    O.m.count = Math.max(O.m.count, i + 1); O.m.setColorAt(i, col.set(c)); O.m.instanceColor.needsUpdate = true; O.live = true }
  function poolTick(O, dt) {
    if (!O || !O.live) return false; let live = false;
    for (let i = 0; i < O.m.count; i++) { const a = O.P[i]; if (a.rest && a.set) continue;
      if (!a.rest) { live = true; a.t += dt; a.v.y -= 9.81 * dt; a.p.addScaledVector(a.v, dt); const l = a.w.length(); if (l > .01) a.q.premultiply(q1.setFromAxisAngle(v1.copy(a.w).divideScalar(l), l * dt));
        const g = ground(a.p.x, a.p.z) + a.off + a.s[1] * .3 + .01; if (a.p.y < g) { a.p.y = g; if (a.v.y < 0) a.v.y *= -.25; a.v.x *= .55; a.v.z *= .55; a.w.multiplyScalar(.5); if (a.v.length() < .5 || a.t > 4) { a.rest = true; a.q.setFromAxisAngle(Y, Math.random() * 6.28) } } else if (a.t > 6) a.rest = true }
      a.set = a.rest; O.m.setMatrixAt(i, m4.compose(a.p, a.q, s3.set(...a.s))) }
    O.m.instanceMatrix.needsUpdate = true; O.live = live; return true }
  const CLR = { wood: [0x8a5a34, 0x6e4a2c, 0xa87a4c], stone: [0xb3aea3, 0x9a958a, 0xc4bfb4], plant: [0x3f6a2c, 0x54803a, 0x2f5222], metal: [0x8d9092, 0x4a4e54, 0xb4b6b8], glass: [0xcfe3ea, 0xb9d4de, 0xe6f1f4] };
  function burst(frame, b, k, n, d, vs, size, off, clr) {   // n úlomkov náhodne z objemu b (súradnice frame)
    const C = clr || CLR[k] || CLR.wood; for (let i = 0; i < n; i++) { const p = new THREE.Vector3(b[0] + (b[1] - b[0]) * Math.random(), b[2] + (b[3] - b[2]) * Math.random(), b[4] + (b[5] - b[4]) * Math.random()).applyMatrix4(frame.matrixWorld), a = size * (.4 + Math.random());
      emit(k === "glass" ? "shard" : "chunk", p, d.clone().multiplyScalar(vs * (.3 + Math.random() * .8)).add(v1.set(rnd(vs * .9), .5 + Math.random() * (1 + vs * .25), rnd(vs * .9))), k === "wood" ? [a * 2.2, a * .35, a * .5] : k === "glass" ? [a, a, a] : [a, a * .75, a * .9], C[Math.random() * C.length | 0], off) } }
  // ---------- pohyb dielov ----------
  const C8 = [...Array(8)].map(() => new THREE.Vector3());
  function low(g, h, top) { g.updateMatrixWorld(true); let mn = 1e9, i = 0; for (const x of [-1, 1]) for (const y of top ? [1] : [-1, 1]) for (const z of [-1, 1]) { const c = C8[i++].set(x * h[0], y * h[1], z * h[2]).applyMatrix4(g.matrixWorld); mn = Math.min(mn, c.y - ground(c.x, c.z)) } return mn }
  let SOL = null; const inSolid = p => { if (!SOL) { SOL = []; for (const r of solids()) { r.updateMatrixWorld(true); r.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.userData.noColl || m.userData.brk || !m.geometry) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if (g.type === "LatheGeometry" || b.max.x - b.min.x < 2.5 || b.max.z - b.min.z < 2.5 || b.max.y - b.min.y < 2) return; SOL.push({ b, w: b.clone().applyMatrix4(m.matrixWorld), i: m.matrixWorld.clone().invert() }) }) } }
    for (const S of SOL) if (S.w.containsPoint(p) && S.b.containsPoint(v2.copy(p).applyMatrix4(S.i))) return true; return false };
  function fly(P, d, vs, up, off) { const flat = Math.min(...P.h) * 6 < Math.max(...P.h);
    A.push({ g: P.g, h: P.h, off, v: d.clone().multiplyScalar(vs * (.6 + Math.random() * .6)).add(v1.set(rnd(vs * .5), up * (.6 + Math.random() * .7), rnd(vs * .5))), w: new THREE.Vector3(rnd(1), rnd(1), rnd(1)).multiplyScalar(flat ? 12 : 7), t: 0, n: 0 }) }
  // prevrátenie celku cez hranu v smere nárazu (tuhé teleso: φ'' = g·r·sin φ / (r² + k²)); koniec = najnižší roh na zemi
  function tip(P, frame, d, v, off, lay) { const base = P.g.position.clone(); wQuat(frame, q1).invert(); const dl = d.clone().applyQuaternion(q1), hb = Math.min(lay ? 9 : .45, Math.abs(dl.x) * P.h[0] + Math.abs(dl.z) * P.h[2]), H = P.h[1];
    const piv = new THREE.Group(); piv.userData.debris = 1; piv.position.copy(base).addScaledVector(d, hb); piv.position.y -= H; scene.add(piv); piv.updateMatrixWorld(true); piv.attach(P.g);
    A.push({ piv, lay, g: P.g, h: P.h, d, ax: new THREE.Vector3().crossVectors(Y, d).normalize(), off, phi: 0, om: Math.min(3.2, .5 + v * .8 / Math.max(.7, H)), r: H, k2: H * H / 3 + .02, sl: Math.min(1.4, v * .3), t: 0, b: 0, y: piv.position.y - ground(piv.position.x, piv.position.z) }) }
  let shT = 0;
  function tick(dt) {
    if (!(dt > 0)) return; const p1 = poolTick(SH, dt), p2 = poolTick(CH, dt), p3 = ROP.tick(dt); if (!A.length && !p1 && !p2 && !p3) { if (REST.length > 24) bake(); return }
    for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; a.t += dt;
      if (a.piv) { const n = 3, h = dt / n; let done = false;
        for (let k = 0; k < n && !done; k++) { const pr = a.phi; a.om += 9.81 * a.r * Math.sin(Math.max(.05, a.phi)) / (a.r * a.r + a.k2) * h; a.phi = Math.min(a.lay || 1.75, a.phi + a.om * h); if (a.phi < 0) { a.phi = 0; a.om = Math.abs(a.om) * .3 }
          a.piv.quaternion.setFromAxisAngle(a.ax, a.phi); if (a.phi > .5 && (a.phi >= (a.lay || 1.75) || !a.lay && low(a.g, a.h, 1) - a.off < -.01)) { a.phi = pr; a.b++; if (a.om > .9 && a.b < 3) a.om *= -.22; else done = true } }
        a.piv.position.addScaledVector(a.d, Math.max(0, a.sl * (1 - a.t * 1.5)) * dt); a.piv.position.y = ground(a.piv.position.x, a.piv.position.z) + a.y; a.piv.quaternion.setFromAxisAngle(a.ax, a.phi);
        if (done || a.t > 8) { scene.attach(a.g); scene.remove(a.piv); if (!a.lay) a.g.position.y -= Math.min(.4, Math.max(-.4, low(a.g, a.h) - a.off)); A.splice(i, 1); REST.push(a.g) } continue }
      const n = 2, h = dt / n, m = a.g; let rest = false;
      for (let k = 0; k < n; k++) { a.v.y -= 9.81 * h; v1.copy(m.position); m.position.addScaledVector(a.v, h); if (!a.in && inSolid(m.position)) { const y = m.position.y;
          // v643 (Martin 29.12.: „niektoré rozbité veci vozíkom tancujú“): diel, ktorý vznikol vnútri obrysu stavby (stôl pod prístreškom), ním smie prejsť – predtým sa v ňom na mieste triasol 6 s;
          // diel, ktorý na stavbu dopadne zhora, na nej zastane, diel idúci zboku sa odrazí a padá ďalej
          if (inSolid(v1)) a.in = 1; else if (m.position.set(v1.x, y, v1.z), inSolid(m.position)) { m.position.y = v1.y; if (a.v.y < 0) { a.v.y *= -.28; a.top = 1 } a.v.x *= .62; a.v.z *= .62; a.w.multiplyScalar(.5); a.n++ } else { a.v.x *= -.35; a.v.z *= -.35 } }
        const wl = a.w.length(); if (wl > 1e-4) m.quaternion.premultiply(q1.setFromAxisAngle(v2.copy(a.w).divideScalar(wl), wl * h));
        const lo = low(m, a.h) - a.off; if (lo < 0) { m.position.y -= lo; if (a.v.y < 0) a.v.y *= -.28; a.v.x *= .62; a.v.z *= .62; a.w.multiplyScalar(.5); a.n++ } }
      if (a.n && a.v.length() < .4 && a.w.length() < 1.6 || a.t > 6) rest = true;
      if (rest) { let best = null, bd = -1; const hs = Math.max(...a.h), few = a.h.filter(q => q < hs * .5).length, h3 = [...a.h].sort((x, y) => x - y), plate = h3[0] < h3[1] * .5; for (const [x, y, z, q] of [[1, 0, 0, 0], [0, 1, 0, 1], [0, 0, 1, 2]]) { if (plate ? a.h[q] !== h3[0] : few && a.h[q] >= hs * .99) continue;   /* v742: doska (krídlo dverí, tabuľa) ľahne vždy na plochu, nikdy neostane stáť na hrane */ v1.set(x, y, z).applyQuaternion(m.quaternion); if (Math.abs(v1.y) > bd) { bd = Math.abs(v1.y); best = v1.clone() } }   // dosadne naplocho, dlhý diel leží
        q1.setFromUnitVectors(best.y > 0 ? best : best.negate(), Y); { const g = 2 * Math.acos(Math.min(1, Math.abs(q1.w))), f = (a.fl = (a.fl || 0) + dt * 5) * dt; if (g > f) { m.quaternion.premultiply(q0.identity().slerp(q1, f / g)); const lo = low(m, a.h) - a.off; if (!a.top || lo < 0) m.position.y -= lo; a.v.set(0, 0, 0); a.w.set(0, 0, 0); continue } } m.quaternion.premultiply(q1); { const y = low(m, a.h) - a.off - .004; if (!a.top || y < .3) m.position.y -= y } m.updateMatrixWorld(true); A.splice(i, 1); REST.push(m) } }
    if (onChange && (shT += dt) > .12) { shT = 0; onChange() } if (!A.length && !ROP.active() && onChange) onChange() }
  // ležiace trosky sa zlúčia podľa materiálu (málo kresliacich volaní aj po rozbití celej terasy)
  const BK = new Map(); function bake() { const by = new Map();
    for (const g of REST.splice(0)) { g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh) return; const k = m.material.uuid + Object.keys(m.geometry.attributes).join(); let B = by.get(k); if (!B) by.set(k, B = { m: m.material, L: [] }); m.geometry.applyMatrix4(m.matrixWorld); B.L.push(m.geometry) }); scene.remove(g) }
    for (const [k, { m, L }] of by) { const o = BK.get(k); if (o) { L.unshift(o.geometry); scene.remove(o) } const geo = new THREE.BufferGeometry(); for (const a in L[0].attributes) { const s = L[0].attributes[a].itemSize, F = new Float32Array(L.reduce((n, g) => n + g.attributes[a].array.length, 0)); let w = 0; for (const g of L) { F.set(g.attributes[a].array, w); w += g.attributes[a].array.length } geo.setAttribute(a, new THREE.BufferAttribute(F, s)) } for (const g of L) g.dispose();
      const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; Object.assign(me.userData, { noColl: true, noBall: true, debris: 1, refl: 1 }); scene.add(me); BK.set(k, me) }
    if (onChange) onChange() }
  // zvyšky skla po zásahu loptičkou zmiznú s oknom / zrkadlom, ktoré potom vyvalí vozík (M = matica do súradníc predmetu)
  const unplate = (M, b) => { for (let i = PLT.length - 1; i >= 0; i--) { const q = v2.copy(PLT[i].c).applyMatrix4(M); if (q.x > b[0] && q.x < b[1] && q.y > b[2] && q.y < b[3] && q.z > b[4] - .1 && q.z < b[5] + .1) { scene.remove(PLT[i].me); PLT[i].me.geometry.dispose(); PLT.splice(i, 1) } } };
  // ---------- rozbitý predmet ----------
  function item(b, v, d) {
    if (b.off) return 0; b.off = true; const o = b.o; uw(o); GONE.push([o.matrixWorld.clone().invert(), b.b, b.n === "bránu" ? 0 : .06]); unplate(GONE[GONE.length - 1][0], b.b); const smash = v >= b.v[1], R = b.b, c = v1.set((R[0] + R[1]) / 2, R[2], (R[4] + R[5]) / 2).applyMatrix4(o.matrixWorld), off = Math.max(0, Math.min(.9, (b.y0 ?? c.y + .02) - ground(c.x, c.z)));
    if (b.dir) d = hdir(new THREE.Vector3(...b.dir).transformDirection(o.matrixWorld));
    /* lano: pomalý vozík ho strhne z oboch stĺpikov, rýchly roztrhne v mieste nárazu (konce ostanú visieť); keď padol stĺpik, uvoľní sa len z neho */
    if (b.rope) { const R = b.rope, post = R.A.off || R.B.off, tear = !post && v >= ROPE_TEAR, keep = q => q.off || !post && !tear ? null : q; const W = R.pts(); R.hide(); ROP.drop(W, { A: keep(R.A), B: keep(R.B), d, v, hit: post ? null : hitP, tear, mat: R.mat, over: R.over }); b.say = tear ? "🪢 Roztrhol si lano" : "🪢 Zhodil si lano"; sfx(tear ? "tear" : "rope", v); return 1 }
    if (b.snd === "post") ROP.free(b);
    let lay = 0; if (b.lay) { const z = new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld), s = d.dot(z) < 0 ? -1 : 1; d = hdir(z.multiplyScalar(s)); lay = b.lay[s < 0 ? 0 : 1] }
    for (const m of b.hide || []) m.visible = false;
    if (b.inst) { const [im, i] = b.inst, M = new THREE.Matrix4(), me = new THREE.Mesh(im.geometry.clone(), im.material), f = new THREE.Object3D(); im.getMatrixAt(i, M); me.geometry.computeBoundingBox(); const q = me.geometry.boundingBox, cc = q.getCenter(new THREE.Vector3()); me.geometry.translate(-cc.x, -cc.y, -cc.z); uw(im); M.premultiply(im.matrixWorld).decompose(f.position, f.quaternion, f.scale); f.updateMatrixWorld(true);
      const g = new THREE.Group(); g.userData.debris = 1; me.userData.debris = me.userData.noColl = me.castShadow = true; g.add(me); g.position.copy(cc).applyMatrix4(f.matrixWorld); g.quaternion.copy(f.quaternion); scene.add(g); im.setMatrixAt(i, m4.makeScale(0, 0, 0)); im.instanceMatrix.needsUpdate = true; const P = { g, h: q.getSize(new THREE.Vector3()).multiplyScalar(.5).toArray() }; if (smash) fly(P, d, v * .8, 2, off); else tip(P, f, d, v, off); sfx(b.snd || b.k, v); return smash ? 2 : 1 }
    const parts = carve(o, R, { sel: b.sel, near: b.near, list: b.list && b.list() }), vs = .7 + Math.min(12, v) * .6;
    if (b.burst) burst(o, R, b.k, b.burst, d, vs, b.size || .16, off, b.clr);
    else if (parts.length) { const C = clusters(parts, smash ? 12 : 1); for (const k of C) { const P = solidPiece(o, k); if (smash) fly(P, d, vs, 1.1 + Math.min(9, v) * .28, off); else tip(P, o, d, v, off, lay) }
      if (smash && b.k !== "metal") burst(o, R, b.k, b.k === "plant" ? 14 : 8, d, vs, .07, off) }
    if (b.done) b.done(); for (const x of b.also ? b.also() : []) if (!x.off) item(x, x.dir ? .1 : v, d);
    sfx(b.snd || b.k, v, smash); return smash || b.burst ? 2 : 1 }
  // ---------- okno, dvere, lampa v stene ----------
  // see = priehľadný výklad: ostanú len zvyšky skla po okrajoch, cez dieru vidno dnu
  const HTS = {}, holeTex = see => { const K = see ? 1 : 0; if (HTS[K]) return HTS[K]; const c = document.createElement("canvas"); c.width = 128; c.height = 192; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, "#0d0e10"); gr.addColorStop(1, "#23201d"); g.fillStyle = gr; if (!see) g.fillRect(0, 0, 128, 192);
    let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647, tri = (x0, y0, x1, y1, tx, ty) => { g.fillStyle = `rgba(${165 + r() * 50 | 0},${190 + r() * 40 | 0},${205 + r() * 35 | 0},.75)`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(tx, ty); g.fill(); g.strokeStyle = "rgba(240,250,255,.8)"; g.lineWidth = 1; g.stroke() };   // zvyšky skla v ráme
    for (let x = 0; x < 128;) { const w = 9 + r() * 20; tri(x, 192, x + w, 192, x + w * r(), 192 - 12 - r() * 46); if (r() < .7) tri(x, 0, x + w, 0, x + w * r(), 8 + r() * 26); x += w } for (let y = 0; y < 192;) { const w = 12 + r() * 24; if (r() < .8) tri(0, y, 0, y + w, 7 + r() * 24, y + w * r()); if (r() < .8) tri(128, y, 128, y + w, 121 - r() * 24, y + w * r()); y += w }
    const HT = HTS[K] = new THREE.CanvasTexture(c); HT.colorSpace = THREE.SRGBColorSpace; return HT };
  function wall(v, p, dir, only) {   // p = miesto nárazu (predok vozíka), dir = smer jazdy; vráti text pre hráča alebo null
    const d = hdir(dir); let msg = null;
    for (const O of openings) { if (O.off || only && O !== only || v < (O.v || V0[O.k] || 2)) continue; uw(O.f); const l = toLoc(O.f, v2.copy(p)); if (!only) if (Math.abs(l.x) > O.w / 2 + .42 || l.z < -1 || l.z > 1.1 || l.y > O.y + O.h + .6 || l.y < O.y - 2.6) continue;
      const nz = v2.set(0, 0, 1).transformDirection(O.f.matrixWorld); if (!only && nz.dot(d) > -.35) continue;
      O.off = true; const D = O.d || [-.05, .2], R = [-O.w / 2, O.w / 2, O.y, O.y + O.h, D[0], D[1]], out = nz.clone(), g0 = new THREE.Vector3(0, 0, .6).applyMatrix4(O.f.matrixWorld), off = Math.max(0, Math.min(.6, O.f.matrixWorld.elements[13] - ground(g0.x, g0.z)));
      unplate(O.f.matrixWorld.clone().invert(), R);
      const parts = carve(O.f, R, { near: O.near || 0, flat: O.flat }), thin = q => { const x = q.box; return Math.min(x[3] - x[0], x[4] - x[1], x[5] - x[2]) }, rigid = O.k === "glass" ? parts.filter(q => thin(q) > .024) : O.glass ? parts.filter(q => thin(q) > .006) : parts;   // tenké tabule = črepy, rám a priečky = diely; v742 (Martin 2.1.: pred rozbitými dverami visel sivý obdĺžnik): aj sklo dverí je rozbité, neodletí ako celá tabuľa
      if (rigid.length) for (const k of clusters(rigid, O.k === "glass" ? 8 : 6)) fly(solidPiece(O.f, k), out, 1 + v * .16, 1, off);
      if (O.k === "glass" || O.glass) burst(O.f, [R[0], R[1], Math.max(R[2], .1), R[3], D[1], D[1] + .1], "glass", Math.round(Math.min(46, 8 + O.w * O.h * 16)), out, 1.2 + v * .16, .14, off); else burst(O.f, [R[0], R[1], Math.max(R[2], .1), R[3], D[1], D[1] + .1], "wood", 10, out, 1.4, .08, off);
      const H = O.hole; if (H) { const dark = O.k !== "glass" && !O.glass, geo = H.pts ? new THREE.ShapeGeometry(new THREE.Shape(H.pts.map(q => new THREE.Vector2(q[0], q[1])))) : new THREE.PlaneGeometry(H.w || O.w, H.h || O.h); if (!H.pts) geo.translate(0, (H.y ?? O.y) + (H.h || O.h) / 2, 0);
        geo.computeBoundingBox(); const q = geo.boundingBox, U = geo.attributes.uv, P = geo.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, (P.getX(i) - q.min.x) / (q.max.x - q.min.x), (P.getY(i) - q.min.y) / (q.max.y - q.min.y));
        const me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(Object.assign({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, dark ? { color: 0x15120f } : { map: holeTex() }))); me.position.z = H.z ?? .02; Object.assign(me.userData, { noColl: true, noBall: true, debris: 1 }); O.f.add(me) }
      sfx(O.k === "glass" || O.glass ? "glass" : "wood", v); if (!msg || O.k !== "lamp") msg = "💥 Rozbil si " + O.n }
    if (msg && onChange) onChange(); return msg }
  // náraz vozíka: L = siete, do ktorých narazil; vráti null | { msg, slow, dmg } (predmet povolil) | { msg, stop: 1 } (okno/dvere – stena vozík zastaví)
  function hit(L, v, d, p) { const B = new Set(); for (const m of L) { const b = brkOf(m, v); if (b) B.add(b) }
    if (B.size) { const dd = hdir(d); hitP = p; let r = 0, slow = 1, dmg = 0, n = "", say = ""; for (const b of B) { const k = item(b, v, dd); if (k > r || !n) { n = b.n; say = b.say || "" } r = Math.max(r, k); slow = Math.min(slow, b.slow || .8); if (b.dmg) dmg = 1 } if (onChange) onChange(); return { msg: say || (r === 2 ? "💥 Rozbil si " : "💥 Prevrátil si ") + n, slow, dmg } }
    const m = wall(v, p, d); return m ? { msg: m, stop: 1 } : null }
  // miesto p patrí už rozbitému predmetu (loptička tam nemá naraziť do neviditeľnej prekážky)
  const pg = new THREE.Vector3(), gone = p => { for (const [M, b, e] of GONE) { pg.copy(p).applyMatrix4(M); if (pg.x > b[0] - e && pg.x < b[1] + e && pg.y > b[2] - e - .3 && pg.y < b[3] + e + .3 && pg.z > b[4] - e - .1 && pg.z < b[5] + e + .1) return true } return false };
  // ---------- sklo a loptička ----------
  // v548 (Martin 23.12.: „umožni rozbitie skla aj loptičkou“): každá tabuľa (súvislý diel siete s materiálom userData.refl alebo userData.glass) zvlášť.
  // glass(o, d, L) = prvé celé sklo na úsečke z bodu o v smere d do vzdialenosti L; breakGlass(G, dir, v) ho rozbije a vráti jeho názov.
  let GL = null; const ray = new THREE.Ray(), gb = new THREE.Box3(), gBB = new THREE.Box3(), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), C3 = new THREE.Vector3(), H3 = new THREE.Vector3();
  const glName = R => !R ? "okno" : R.conv ? "dopravné zrkadlo" : /^shop/.test(R.probe) ? "výklad" : /sky/.test(R.probe) ? "strešné okno" : /door|^garden/.test(R.probe) ? "sklo na dverách" : "okno";
  function glassIdx() { GL = []; gBB.makeEmpty(); scene.updateMatrixWorld(true);
    scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || m.userData.debris) return; const mu = m.material.userData; if (!mu.refl && !mu.glass) return;
      const g = m.geometry, P = g.attributes.position, I = g.index, nt = (I ? I.count : P.count) / 3 | 0, W3 = new Float32Array(nt * 9), id = new Map(), up = [], find = n => { while (up[n] !== n) n = up[n] = up[up[n]]; return n }, tri = [];
      for (let t = 0; t < nt; t++) { let r = -1; for (let c = 0; c < 3; c++) { v1.fromBufferAttribute(P, I ? I.getX(t * 3 + c) : t * 3 + c).applyMatrix4(m.matrixWorld); v1.toArray(W3, t * 9 + c * 3); const k = Math.round(v1.x * 1000) + "," + Math.round(v1.y * 1000) + "," + Math.round(v1.z * 1000); let n = id.get(k); if (n === undefined) { n = up.length; up.push(n); id.set(k, n) } n = find(n); if (r < 0) r = n; else up[n] = r } tri.push(r) }
      const by = new Map(); tri.forEach((r, t) => { r = find(r); (by.get(r) || by.set(r, []).get(r)).push(t) });
      for (const T of by.values()) { const b = new THREE.Box3(); for (const t of T) for (let c = 0; c < 3; c++) b.expandByPoint(v1.fromArray(W3, t * 9 + c * 3)); GL.push({ m, T, W: W3, b, R: mu.refl || null, see: !!(m.material.uniforms && m.material.uniforms.uSee && m.material.uniforms.uSee.value > 0) }); gBB.union(b) } }) }
  // sklo mohol medzitým vyrezať vozík (trojuholníky stiahnuté do bodu)
  const whole = C => { if (C.off) return false; const g = C.m.geometry, t = C.T[0] * 3, P = g.attributes.position; if (g.index ? g.index.getX(t) === g.index.getX(t + 1) : P.getX(t) === P.getX(t + 1) && P.getY(t) === P.getY(t + 1) && P.getZ(t) === P.getZ(t + 1)) C.off = true; return !C.off };
  function glass(o, d, L) { if (!GL) glassIdx(); gb.makeEmpty().expandByPoint(o).expandByPoint(v1.copy(o).addScaledVector(d, L)).expandByScalar(.03); if (!GL.length || !gb.intersectsBox(gBB)) return null;
    ray.set(o, d); let best = L, r = null; for (const C of GL) { if (!gb.intersectsBox(C.b) || !whole(C)) continue;
      for (const t of C.T) { A3.fromArray(C.W, t * 9); B3.fromArray(C.W, t * 9 + 3); C3.fromArray(C.W, t * 9 + 6); if (!ray.intersectTriangle(A3, B3, C3, false, H3)) continue; const q = H3.distanceTo(o); if (q < best) { best = q; const n = B3.clone().sub(A3).cross(C3.sub(A3)).normalize(); if (n.dot(d) > 0) n.negate(); r = { C, d: q, p: H3.clone(), n, see: C.see } } } }
    return r }
  function breakGlass(G, dir, v) { const L = GL.filter(C => C === G.C || v > 20 && C.m === G.C.m && whole(C) && C.b.distanceToPoint(G.p) < Math.min(.3, (v - 20) * .02)), n = G.n;   // tvrdý zásah vysype aj susedné tabuľky
    const ax = Math.abs(n.y) > .9 ? v1.set(1, 0, 0) : v1.set(0, 1, 0), U = new THREE.Vector3().crossVectors(ax, n).normalize(), V = new THREE.Vector3().crossVectors(n, U);
    for (const C of L) { C.off = true; const g = own(C.m), P = g.attributes.position;
      for (const t of C.T) if (g.index) { const a = g.index.getX(t * 3); g.index.setX(t * 3 + 1, a); g.index.setX(t * 3 + 2, a) } else for (const c of [1, 2]) P.setXYZ(t * 3 + c, P.getX(t * 3), P.getY(t * 3), P.getZ(t * 3));
      (g.index || P).needsUpdate = true;
      const F = [], Q = []; let area = 0; for (const t of C.T) { A3.fromArray(C.W, t * 9); B3.fromArray(C.W, t * 9 + 3); C3.fromArray(C.W, t * 9 + 6); const k = H3.copy(B3).sub(A3).cross(v2.copy(C3).sub(A3)), l = k.length(); if (l < 1e-9 || Math.abs(k.dot(n)) / l < .7 || !G.see && C.R === null && k.dot(n) < 0) continue; area += l / 2; for (const x of [A3, B3, C3]) { F.push(x.x, x.y, x.z); Q.push(x.dot(U), x.dot(V)) } }
      if (!F.length) continue; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < Q.length; i += 2) { a0 = Math.min(a0, Q[i]); a1 = Math.max(a1, Q[i]); b0 = Math.min(b0, Q[i + 1]); b1 = Math.max(b1, Q[i + 1]) }
      for (let i = 0; i < Q.length; i += 2) { Q[i] = (Q[i] - a0) / (a1 - a0 || 1); Q[i + 1] = (Q[i + 1] - b0) / (b1 - b0 || 1) }
      const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(F, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(Q, 2));
      const me = new THREE.Mesh(q, new THREE.MeshBasicMaterial(Object.assign({ map: holeTex(G.see), side: THREE.DoubleSide }, G.see ? { transparent: true, depthWrite: false } : {}))); Object.assign(me.userData, { noColl: true, noBall: true, debris: 1 }); scene.add(me); PLT.push({ me, c: C.b.getCenter(new THREE.Vector3()) });
      const N = Math.round(Math.min(40, 6 + area * 34)), sz = Math.min(.14, .04 + Math.sqrt(area) * .08), vs = Math.min(5, .8 + v * .08);
      for (let i = 0; i < N; i++) { const t = (Math.random() * F.length / 9 | 0) * 9; let r = Math.random(), s = Math.random(); if (r + s > 1) { r = 1 - r; s = 1 - s } const p = new THREE.Vector3(); for (let c = 0; c < 3; c++) p.setComponent(c, F[t + c] + (F[t + 3 + c] - F[t + c]) * r + (F[t + 6 + c] - F[t + c]) * s);
        const a = sz * (.4 + Math.random()); emit("shard", p.addScaledVector(n, .03), (G.see && Math.random() < .7 ? dir.clone() : n.clone()).multiplyScalar(vs * (.2 + Math.random() * .8)).add(H3.set(rnd(vs * .7), Math.random() * .8, rnd(vs * .7))), [a, a, a], CLR.glass[Math.random() * 3 | 0], 0) } }
    sfx("glass", v); if (onChange) onChange(); return glName(G.C.R) }
  // ---------- vybavenie a loptička ----------
  // v637 (Martin 29.12.: „loptičke umožni aj niečo rozbiť, okno, prevrátiť stoličku a podobne“): od akej rýchlosti loptičky (m/s) sa ľahká vec prevráti / rozbije.
  // Loptička má 46 g – ťažké veci (lavička, slnečník s podstavcom, múr, stĺp, billboard) ňou nepohne, len sa od nich odrazí.
  const BALLV = { "stolík": 30, "stojan s košíkmi": 16, "modré košíky": 9, "odpadkový kôš": 26, "kôš": 20, "žltý kolík": 8, "kolík": 8, "stĺpik": 26, "ceduľu jamky": 45, "smerovú tabuľu": 40, "reklamný panel": 40, "kvetináč": 34, "hrable": 1e9 }, THRU = { "lano": 1, "živý plot": 1, "hrable": 1, "kolík": 1 };
  let BI = null; const bs = new THREE.Box3(), bt = new THREE.Matrix4();
  function ballIdx() { BI = []; const S = new Set(); scene.updateMatrixWorld(true); scene.traverse(m => { const b = m.userData.brk; if (b && b.o && b.b && b.v && !S.has(b)) S.add(b) });
    for (const b of S) { if (THRU[b.n] && !(BALLV[b.n] < 1e6)) continue; uw(b.o); const R = b.b; BI.push({ b, w: new THREE.Box3(new THREE.Vector3(R[0], R[2], R[4]), new THREE.Vector3(R[1], R[3], R[5])).applyMatrix4(b.o.matrixWorld), T: null }) }
    for (const O of openings) if (/lamp/.test(O.n)) { uw(O.f); const D = O.d || [-.05, .2]; BI.push({ O, w: new THREE.Box3(new THREE.Vector3(-O.w / 2, O.y, D[0]), new THREE.Vector3(O.w / 2, O.y + O.h, D[1])).applyMatrix4(O.f.matrixWorld) }) } }
  // skutočné trojuholníky predmetu (svet), vyberú sa až pri prvom prelete loptičky cez jeho obal
  function tris(q) { const b = q.b, R = b.b, T = [], e = .02; inv.copy(b.o.matrixWorld).invert();
    for (const r of b.list ? b.list() : roots()) r.traverse(m => { if (bad(m)) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!tmpB.copy(g.boundingBox).applyMatrix4(m.matrixWorld).intersectsBox(q.w)) return;
      const P = g.attributes.position, I = g.index, n = I ? I.count : P.count; for (let i = 0; i < n; i += 3) { A3.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld); B3.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(m.matrixWorld); C3.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(m.matrixWorld); if (A3.equals(B3) || B3.equals(C3)) continue;
        H3.copy(A3).add(B3).add(C3).divideScalar(3).applyMatrix4(inv); if (H3.x < R[0] - e || H3.x > R[1] + e || H3.y < R[2] - e || H3.y > R[3] + e || H3.z < R[4] - e || H3.z > R[5] + e || b.sel && !b.sel(H3.x, H3.y, H3.z, m)) continue; T.push(A3.x, A3.y, A3.z, B3.x, B3.y, B3.z, C3.x, C3.y, C3.z) } });
    return new Float32Array(T) }
  // loptička letí z o smerom d do vzdialenosti L rýchlosťou v (polomer r): null | { d, p, n, name, r: 0 len odraz | 1 prevrátený | 2 rozbitý }
  function ball(o, d, L, v, r = .03) { if (!BI) ballIdx(); bs.makeEmpty().expandByPoint(o).expandByPoint(v1.copy(o).addScaledVector(d, L)).expandByScalar(r); let best = L, F = null; ray.set(o, d);
    for (const q of BI) { if (q.b ? q.b.off : q.O.off) continue; if (!bs.intersectsBox(q.w)) continue;
      if (q.O) { F = { q, p: o.clone().addScaledVector(d, L / 2), n: d.clone().negate() }; best = L / 2; continue }
      if (!q.T) q.T = tris(q); const T = q.T; bt.identity();
      if (!T.length) { const h = ray.intersectBox(q.w, H3), D = h ? h.distanceTo(o) : q.w.containsPoint(o) ? 0 : 1e9; if (D < best && !q.w.containsPoint(o)) { best = D; F = { q, p: h.clone(), n: d.clone().negate() } } continue }
      for (let i = 0; i < T.length; i += 9) { A3.fromArray(T, i); B3.fromArray(T, i + 3); C3.fromArray(T, i + 6); if (!ray.intersectTriangle(A3, B3, C3, false, H3)) continue; const D = H3.distanceTo(o); if (D < best) { best = D; const n = B3.clone().sub(A3).cross(C3.sub(A3)).normalize(); if (n.dot(d) > 0) n.negate(); F = { q, p: H3.clone(), n } } } }
    if (!F) return null; const { q, p, n } = F, hd = hdir(d);
    if (q.O) { if (v < 6) return null; wall(9, p, d, q.O); return { d: best, p, n, name: q.O.n, r: 2 } }
    const b = q.b, t = BALLV[b.n] ?? 1e9; if (v < t) return { d: best, p, n, name: b.n, r: 0 };
    const k = item(b, Math.min(Math.max(b.v[0], .4) + (v - t) * .03, b.v[1] > b.v[0] ? b.v[1] * .98 : 1e9), hd); if (onChange) onChange(); return { d: best, p, n, name: b.n, r: k || 1 } }
  return { hit, ball, tick, wall, gone, glass, breakGlass, panes: () => { if (!GL) glassIdx(); return GL.filter(whole) }, openings, active: () => A.length + ROP.active(), ropes: ROP.list, dbg: () => ({ plates: PLT.length, A: A.length, rest: REST.length, baked: BK.size, shards: SH ? SH.m.count : 0, chunks: CH ? CH.m.count : 0 }) };
}
