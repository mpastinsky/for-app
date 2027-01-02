// Golfista (Martin 26.12.: „daj ho do hry aj za golfový vozík“): postava, ktorá odpaľuje loptičku (odpal, bunker, pat) a sedí za volantom vozíka.
// Model 3d/models/golfer.bin je vlastný (telo MakeHuman CC0, oblečenie s nápisom APEX), pohyby podľa Martinových videí. Celá postava = 1 sieť s 1 textúrou
// (+ obočie/logo), kosti sa počítajú tu – bez GLTFLoadera. Súradnice modelu: y hore, golfista stojí čelom k +z, cieľ je +x, zem y = 0.
// Klipy: svih, bunker, pat (začiatok = postoj pri loptičke), vozik (t 0 = volant naplno doprava, 1 = rovno, 2 = naplno doľava).
// v603 (Martin 28.12.: „vytvoríme ženu golfistku“, „hráč si má vybrať … len aby sa načítala správna postava“): models/golferka.bin = golfistka podľa Martinovho videa,
// rovnaké klipy prispôsobené jej postave, v hre 92 % veľkosti modelu (H.scale), cop visí na 3 kostiach a hýbe sa sám (H.tail). Načíta sa vždy len postava, ktorá sa použije.
import { teethGeo } from "./teeth.js";
import { flatFront } from "./front.js";
import { WHEEL_Z } from "./steerwheel.js";
import { makeWave } from "./wave.js";
import { dress, LOOKN, okCode, handGeo, fontsOf } from "./looks.js";
import { needFont } from "./textfont.js";
import { pitWeights } from "./hair.js";
import { perCamera } from "./percam.js";
import { rebrand } from "./brand.js";
import { CLUB, soleOf, clubGeo } from "./clubs.js";
const LOAD = {}, KEY = "for.golfer";
// pohlavie postavy hráča: hra viacerých na TV = profil z mobilu (slot), inak voľba uložená v zariadení
export function golferOf(slot) { const M = window.__mp, g = M && M.gen ? M.gen(slot == null ? 0 : slot) : ""; if (g) return g; try { return localStorage.getItem(KEY) === "f" ? "f" : "m" } catch (e) { return "m" } }
export const ownLook = w => { try { return okCode(localStorage.getItem("for.look." + w) || "") } catch (e) { return "" } };
// v662: podoba hráča = pohlavie + koľký je v poradí medzi hráčmi toho istého pohlavia ("m", "m1", "f2" …), aby sa hráči v spoločnej hre odlišovali (lib/looks.js)
// v665: vlastná postava z výberu (lib/wardrobe.js) má prednosť: na TV z profilu v mobile (__mp.look), inak uložená v zariadení (for.look.m / for.look.f)
export function lookOf(slot) { const M = window.__mp; if (M && M.look) return M.look(slot || 0); const u = golferOf(slot), q = ownLook(u); if (q) return u + "~" + q; const w = golferOf(slot); let n = 0; for (let i = 0; i < (slot || 0); i++) if (golferOf(i) === w) n++; n %= LOOKN; return n ? w + n : w }
// v679: zjednodušená sieť mala pod krkom dieru (tmavý štvorček vo vozíku a pri oslave)
const LOFIX = { f: [2978, 2981, 2985, 2985, 2981, 6747, 6747, 2981, 6749, 6749, 2981, 2980, 6749, 2980, 6750], m: [837, 840, 844, 844, 840, 5382, 5382, 840, 5384] };
export function loadGolfer(THREE, who = "m", raw) {   // raw = holý model pre dress(); v677: aj základná podoba ("m", "f") sa oblieka, inak hráč bez úprav nemal strnisko, ktoré ponuka ukazuje ako vybraté
  if (who[1] === "~" && !LOAD[who]) { const C = Object.keys(LOAD).filter(k => k[1] === "~"); if (C.length > 5) delete LOAD[C[0]] }   // vlastné podoby: v pamäti len posledných 6
  if (who.length > 1) return LOAD[who] || (LOAD[who] = Promise.all([loadGolfer(THREE, who[0], 1), ...fontsOf(who).map(needFont)]).then(([G]) => dress(THREE, G, who)).catch(e => { delete LOAD[who]; throw e }));
  if (!raw) return LOAD["=" + who] || (LOAD["=" + who] = loadGolfer(THREE, who, 1).then(G => dress(THREE, G, who)).catch(e => { delete LOAD["=" + who]; throw e }));
  return LOAD[who] || (LOAD[who] = (async () => {
    const r = await fetch(new URL(who === "f" ? "../models/golferka.bin" : "../models/golfer.bin", import.meta.url)); if (!r.ok) throw new Error("golfer " + who + " " + r.status);
    const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = 4 + n;
    const arr = (T, r) => new T(buf, B + r[0], r[1]);
    const geo = m => { const q = arr(Uint16Array, m.p), P = new Float32Array(q.length), g = new THREE.BufferGeometry(); for (let i = 0; i < q.length; i++) P[i] = q[i] * m.scale[i % 3] + m.min[i % 3];
      g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(arr(Int8Array, m.nr), 3, true)); g.setIndex(new THREE.BufferAttribute(arr(Uint16Array, m.i), 1));
      if (m.uv) { if (who === "f" && m.p[1] > 36000) { const U = arr(Uint16Array, m.uv); for (let i = 0; i < U.length; i += 2) if (P[i / 2 * 3 + 1] < 1.3 && U[i] > 32735 && U[i] < 32780 && U[i + 1] > 21845 && U[i + 1] < 33200) U[i] = 32655 }   /* v740: zadný šev sukne nečíta farbu susedného dielu */
        g.setAttribute("uv", new THREE.BufferAttribute(arr(Uint16Array, m.uv), 2, true)); g.setAttribute("skinIndex", new THREE.BufferAttribute(arr(Uint8Array, m.j), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(arr(Uint8Array, m.w), 4, true)) }
      if (m.c) g.setAttribute("color", new THREE.BufferAttribute(arr(Uint8Array, m.c), 3, true));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g };
    const tex = async (r, type, br) => { let b = new Blob([arr(Uint8Array, r)], { type }); if (br) b = await rebrand(b, ...br).catch(() => b); return new Promise((ok, no) => { const u = URL.createObjectURL(b), t = new THREE.TextureLoader().load(u, t => { URL.revokeObjectURL(u); ok(t) }, undefined, no);
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4 }) };
    const [map, amap, hmap] = await Promise.all([tex(H.tex, "image/jpeg", who === "f" ? [[741, 656, 55, 20], [1024, 1536], "#4c72bd"] : [[726, 610, 85, 34], [1024, 1536], "#0f1931"]), tex(H.atex, "image/png", [[28, 271, 200, 53], [512, 512], "#eef0f2", 1]), tex(H.htex, "image/jpeg")]);
    const body = geo(H.body); teethGeo(body, who, [body.index.array, arr(Uint16Array, H.body.lo)]); flatFront(body, who); pitWeights(body, who === "f" ? .207 : .247); const lo = new THREE.BufferGeometry(); for (const k in body.attributes) lo.setAttribute(k, body.attributes[k]);   // zjednodušená verzia: tie isté vrcholy, menej trojuholníkov
    lo.setIndex(new THREE.BufferAttribute(Uint16Array.from([...arr(Uint16Array, H.body.lo), ...LOFIX[who === "f" ? "f" : "m"]]), 1)); lo.boundingSphere = body.boundingSphere;
    const clips = {}; for (const k in H.clips) { const c = H.clips[k]; clips[k] = { dur: c.dur, fps: c.fps, n: c.n, st: c.st, mv: c.mv, sq: arr(Int16Array, c.sq), mq: arr(Int16Array, c.mq), rt: arr(Float32Array, c.rt), ct: c.ct && arr(Float32Array, c.ct) } }
    // telo bez hlavy (pohľad z prvej osoby: kamera je na mieste očí)
    const nohead = new THREE.BufferGeometry(); { for (const k in body.attributes) nohead.setAttribute(k, body.attributes[k]); const I = body.index.array, J = body.attributes.skinIndex.array, w = body.attributes.skinWeight.array, hd = H.bones.map(b => /^(head|neck|tail)/.test(b[0]) ? 1 : 0), out = [];
      const isH = v => { let s = 0; for (let j = 0; j < 4; j++) s += hd[J[v * 4 + j]] * w[v * 4 + j]; return s > 60 }; for (let i = 0; i < I.length; i += 3) if (!isH(I[i]) && !isH(I[i + 1]) && !isH(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); nohead.setIndex(out); nohead.boundingSphere = body.boundingSphere }
    const handAll = geo(H.hand);   // v665: golfistka má v modeli aj hodinky, nosí ich len keď si ich hráč vyberie
    return { who, key: who, scale: H.scale || 1, tail: H.tail || null, tailc: H.tailc, free() { for (const t of [map, amap, hmap]) t.dispose(); for (const g of [body, lo, nohead]) g.dispose() }, bones: H.bones, body, lo, nohead, eyes: who === "f" ? [18696, 18972] : [18372, 18648], smile: { id: arr(Uint16Array, H.smile.id), dv: arr(Int16Array, H.smile.dv) }, alpha: geo(H.alpha), handAll, hand: handGeo(THREE, handAll, who !== "f"), clips, ball: H.ball,
      mat: new THREE.MeshStandardMaterial({ map, roughness: .78, side: THREE.DoubleSide }), hmat: new THREE.MeshStandardMaterial({ map: hmap, roughness: .5 }),   // v600 (Martin 28.12.): detailná rukavica a hodinky bez značky na ľavej ruke, vlastná textúra 1024×592
      amat: new THREE.MeshStandardMaterial({ map: amap, roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      cmat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15 }) } })().catch(e => { delete LOAD[who]; throw e }));
}

// noha (dve kosti) tak, aby bol členok v bode A2 a chodidlo malo natočenie qf; všetko v sústave postavy
const HIPB = -.15;   // o koľko (m/rad) ustúpia boky dozadu pri predklone
export function legIK(THREE) {
  const v = () => new THREE.Vector3(), Hp = v(), Kn = v(), An = v(), D1 = v(), D2 = v(), Bn = v(), K2 = v(), q1 = new THREE.Quaternion(), qW = new THREE.Quaternion(), w2 = new THREE.Quaternion(), qP = new THREE.Quaternion();
  const turn = (b, w) => { b.parent.getWorldQuaternion(qP); b.quaternion.copy(qP.invert()).multiply(w); b.updateMatrixWorld(true) };
  return ([a, b, c], A2, qf) => { Hp.setFromMatrixPosition(a.matrixWorld); Kn.setFromMatrixPosition(b.matrixWorld); An.setFromMatrixPosition(c.matrixWorld);
    const l1 = Hp.distanceTo(Kn), l2 = Kn.distanceTo(An); D1.subVectors(A2, Hp); let L = D1.length(); D1.divideScalar(L); if (L > (l1 + l2) * .998) { L = (l1 + l2) * .998; A2.copy(Hp).addScaledVector(D1, L) }
    Bn.subVectors(Kn, Hp); Bn.z += .02; Bn.addScaledVector(D1, -Bn.dot(D1)).normalize(); const x = Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L))); K2.copy(Hp).addScaledVector(D1, l1 * x).addScaledVector(Bn, l1 * Math.sqrt(1 - x * x));
    b.getWorldQuaternion(w2); a.getWorldQuaternion(qW); q1.setFromUnitVectors(D1.subVectors(Kn, Hp).normalize(), D2.subVectors(K2, Hp).normalize()); turn(a, qW.premultiply(q1));
    q1.setFromUnitVectors(D1.subVectors(An, Kn).normalize(), D2.subVectors(A2, K2).normalize()); turn(b, w2.premultiply(q1)); turn(c, qf) };
}

// v736 (Martin 31.12.: „ruky má odrezané“): dlhý rukáv je súčasť doplnkov trička (trim) a koža pod ním v modeli nie je. Z pohľadu vlastných očí sa preto skryje len golier
// a zips pri krku, časti na rukách ostanú.
const ARMS = new WeakMap();
function armsOnly(THREE, G, g) {
  let o = ARMS.get(g); if (o) return o; const J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, I = g.index.array, ok = G.bones.map(b => /^(upperarm|lowerarm|wrist)/.test(b[0])), out = [];
  const arm = v => { let a = 0, t = 0; for (let j = 0; j < 4; j++) { const w = W[v * 4 + j]; t += w; if (ok[J[v * 4 + j]]) a += w } return a > t * .5 };
  o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]);
  for (const q of g.groups) { const s = out.length; for (let i = q.start; i < q.start + q.count; i += 3) if (arm(I[i]) && arm(I[i + 1]) && arm(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); if (out.length > s) o.addGroup(s, out.length - s, q.materialIndex) }
  o.setIndex(out); o.boundingSphere = g.boundingSphere; ARMS.set(g, o); g.addEventListener("dispose", () => o.dispose()); return o }

// jedna postava; o.lo = menej trojuholníkov (vozík, TV)
export function makeGolfer(THREE, G, o = {}) {
  // v588 (Martin 26.12.: „golfista sa vo vozíku občas trasie“): kosti nie sú v scéne, ich matice sú v sústave postavy ("detached", ako palice v golfbag.js).
  // Predtým boli vo svete a three.js ich pri prekreslení tieňov nestihol obnoviť – postava bola o snímku pozadu za vozíkom (hlava až o 14 cm).
  const obj = new THREE.Group(), rig = new THREE.Object3D(), N = G.bones.length, bones = [], inv = [];
  for (const [name, p, h] of G.bones) { const b = new THREE.Bone(); b.name = name; const q = p >= 0 ? G.bones[p][2] : [0, 0, 0]; b.position.set(h[0] - q[0], h[1] - q[1], h[2] - q[2]); if (p >= 0) bones[p].add(b); else rig.add(b); bones.push(b); inv.push(new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2])) }
  const free = []; if (G.hang) for (const c of G.hang) for (let i = 0; i < c.p.length - 1; i++) { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; b.matrixWorld.makeTranslation(...c.p[i]); free.push(b); inv.push(new THREE.Matrix4().makeTranslation(-c.p[i][0], -c.p[i][1], -c.p[i][2])) }   // voľné vlasy (hair.js)
  const sk = new THREE.Skeleton(bones.concat(free), inv), id = new THREE.Matrix4(), bs = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2);
  const skin = (g, m) => { const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(sk, id); s.boundingSphere = bs; s.userData.noSig = 1; s.userData.noColl = 1; obj.add(s); return s };
  const body = skin(o.lo ? G.lo : G.body, G.mat), alpha = o.lo ? null : skin(G.alpha, G.amat), hand = skin(G.hand, G.hmat), acc = G.acc ? skin(G.acc, G.accmat) : null, ear = G.ear ? skin(G.ear, G.earmat) : null, beard = G.beard ? skin(o.lo ? G.beardlo : G.beard, G.beardmat) : null, trim = G.trim ? skin(o.lo ? G.trimlo : G.trim, G.trimmat) : null, hair = G.hair ? skin(o.lo ? G.hairlo : G.hair, G.hairmat) : null, shoe = G.shoes ? skin(o.lo ? G.shoes.lo : G.shoes.hi, G.shoes.mat) : null, belt = G.belt ? skin(o.lo ? G.belt.lo : G.belt.hi, G.belt.mat) : null, hat = G.hat ? skin(G.hat.geo, G.hat.mat) : null; if (hat) { hat.receiveShadow = true; hat.castShadow = !!o.cast } if (belt) belt.receiveShadow = true; if (shoe) { shoe.receiveShadow = true; shoe.castShadow = !!o.cast } if (hair) { hair.receiveShadow = true; hair.castShadow = !!o.cast } body.receiveShadow = hand.receiveShadow = true; body.castShadow = hand.castShadow = !!o.cast;
  obj.scale.setScalar(G.scale); const tail = G.hang ? hairHang(THREE, G, obj, bones, free) : G.tail && tailSwing(THREE, G, obj, bones);
  const club = {};
  let cur = null, bl = 0, blT = 0; const Qa = new Float32Array((N + 1) * 4), Qf = new Float32Array((N + 1) * 4), Ta = new Float32Array(7), Tf = new Float32Array(7);
  // póza klipu v čase t (medzi snímkami slerp); po blend() sa z predošlej pózy plynulo prejde do novej
  function pose(name, t, dt = 0) { const c = G.clips[name], x = Math.max(0, Math.min(c.n - 1.001, t * c.fps)), i = x | 0, f = x - i, M = c.mv.length, K = 1 / 32767;
    for (let k = 0; k < c.st.length; k++) for (let j = 0; j < 4; j++) Qa[c.st[k] * 4 + j] = c.sq[k * 4 + j] * K;
    for (let k = 0; k < M; k++) { const a = (i * M + k) * 4, b = a + M * 4, d = c.mv[k] * 4; let l = 0; for (let j = 0; j < 4; j++) { const v = c.mq[a + j] * (1 - f) + c.mq[b + j] * f; Qa[d + j] = v; l += v * v } l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) Qa[d + j] *= l }
    for (let j = 0; j < 3; j++) { Ta[j] = c.rt[i * 3 + j] * (1 - f) + c.rt[i * 3 + 3 + j] * f; Ta[3 + j] = c.ct ? c.ct[i * 3 + j] * (1 - f) + c.ct[i * 3 + 3 + j] * f : 0 }
    Ta[6] = api.lean ? api.lean(name, t) : 0;
    if (bl < blT) { bl += dt; const w = 1 - Math.min(1, bl / blT), v = w * w * (3 - 2 * w);
      for (let k = 0; k <= N; k++) { const d = k * 4; let s = 0, l = 0; for (let j = 0; j < 4; j++) s += Qa[d + j] * Qf[d + j]; s = s < 0 ? -1 : 1; for (let j = 0; j < 4; j++) { const q = Qa[d + j] * (1 - v) + Qf[d + j] * v * s; Qa[d + j] = q; l += q * q } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) Qa[d + j] *= l }
      for (let j = 0; j < 7; j++) Ta[j] = Ta[j] * (1 - v) + Tf[j] * v }
    for (let k = 0; k < N; k++) bones[k].quaternion.fromArray(Qa, k * 4); bones[0].position.set(Ta[0], Ta[1], Ta[2]); rig.updateMatrixWorld(true); if (Ta[6]) bend(Ta[6]); if (tail) tail();
    if (c.ct) for (const k in club) if (club[k].visible) { club[k].position.set(Ta[3], Ta[4], Ta[5]); club[k].quaternion.fromArray(Qa, N * 4); if (Ta[6]) { club[k].position.sub(HP).applyQuaternion(qL).add(HP); club[k].position.z += HIPB * Ta[6]; club[k].quaternion.premultiply(qL) } }
    cur = name }
  // v628 (Martin 29.12.: palice sa skracujú, „hráč tým pádom je vždy o kúsok bližšie k loptičke“): kratšia palica = trup s rukami a palicou sa ako celok predkloní v bedrách
  // o uhol a (rad), chodidlá ostanú na mieste a nohy sa dorátajú. Pohyb švihu ani úchop sa tým nemení.
  const LG = ["L", "R"].map(s => ["upperleg01.", "lowerleg01.", "foot."].map(n => bones.find(b => b.name === n + s))), HP = new THREE.Vector3(), qL = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0), F0 = [0, 1].map(() => [new THREE.Vector3(), new THREE.Quaternion()]), hv = new THREE.Vector3();
  const hip = () => HP.setFromMatrixPosition(LG[0][0].matrixWorld).add(hv.setFromMatrixPosition(LG[1][0].matrixWorld)).multiplyScalar(.5);
  function bend(a) { hip(); LG.forEach((l, i) => { F0[i][0].setFromMatrixPosition(l[2].matrixWorld); l[2].getWorldQuaternion(F0[i][1]) });
    qL.setFromAxisAngle(XA, a); const b = bones[0]; b.position.sub(HP).applyQuaternion(qL).add(HP); b.position.z += HIPB * a; b.quaternion.premultiply(qL); b.updateMatrixWorld(true); LG.forEach((l, i) => legTo(l, F0[i][0], F0[i][1])) }
  const legTo = legIK(THREE), api = { lean: null };
  const blend = s => { if (!cur) return; Qf.set(Qa); Tf.set(Ta); bl = 0; blT = s };
  const setClub = k => { for (const q in club) club[q].visible = q === k };
  // tieň na zemi: tá istá postava „splasnutá“ v smere slnka do roviny trávnika (mapa tieňov ihriska je na postavu prihrubá a prekresľovala by sa celá).
  // Stencil 0x40 = každý bod sa stmaví len raz; kreslí sa úplne nakoniec, jamka (stencil 1) je už hotová.
  const trim0 = trim && trim.geometry; let g0 = body.geometry, hl = false; const headless = on => { hl = !!on; const g = on ? G.nohead : g0; if (body.geometry !== g) { body.geometry = g; if (alpha) alpha.visible = !on; if (acc) acc.visible = !on; if (ear) ear.visible = !on; if (beard) beard.visible = !on; if (trim) trim.geometry = on ? armsOnly(THREE, G, trim0) : trim0; if (hair) hair.visible = !on; if (hat) hat.visible = !on } if (api.onHead) api.onHead(hl) }, face = g => { g0 = g || (o.lo ? G.lo : G.body); headless(hl) };   // face: geometria s úsmevom (wave.js)
  let sh = null; const P = new THREE.Matrix4();
  if (o.shadow) { const m = new THREE.MeshBasicMaterial({ color: 0x0b1a08, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 0x40, stencilFuncMask: 0x40, stencilWriteMask: 0x40, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    const a = new THREE.SkinnedMesh(G.lo, m); a.bindMode = "detached"; a.bind(sk, id); const b = new THREE.Mesh(G.hand, m), h = new THREE.SkinnedMesh(G.hand, m); h.bindMode = "detached"; h.bind(sk, id); sh = [a, b, h]; for (const g of [G.hairlo, G.shoes && G.shoes.lo, G.hat && G.hat.geo]) if (g) { const w = new THREE.SkinnedMesh(g, m); w.bindMode = "detached"; w.bind(sk, id); sh.push(w) }
    for (const s of sh) { s.matrixAutoUpdate = false; s.frustumCulled = false; s.renderOrder = 30; s.visible = false; s.userData.noSig = 1; o.scene.add(s) } }
  // sun = smer k slnku, n = normála zeme, p = bod roviny (svet)
  const shadow = (on, sun, n, p) => { if (!sh) return; const k = on && obj.visible; sh[0].visible = sh[2].visible = !!k; for (let i = 3; i < sh.length; i++) sh[i].visible = !!k; const c = Object.keys(club).find(q => club[q].visible); sh[1].visible = !!(k && c); if (!k) return;
    const i = 1 / Math.max(.12, n.dot(sun)), d = n.dot(p); P.set(1 - sun.x * n.x * i, -sun.x * n.y * i, -sun.x * n.z * i, sun.x * d * i, -sun.y * n.x * i, 1 - sun.y * n.y * i, -sun.y * n.z * i, sun.y * d * i, -sun.z * n.x * i, -sun.z * n.y * i, 1 - sun.z * n.z * i, sun.z * d * i, 0, 0, 0, 1);
    obj.updateMatrixWorld(); sh[0].matrix.multiplyMatrices(P, obj.matrixWorld); sh[0].matrixWorldNeedsUpdate = true; sh[2].matrix.copy(sh[0].matrix); sh[2].matrixWorldNeedsUpdate = true; for (let i = 3; i < sh.length; i++) { sh[i].matrix.copy(sh[0].matrix); sh[i].matrixWorldNeedsUpdate = true }
    if (c) { sh[1].geometry = club[c].geometry; sh[1].matrix.multiplyMatrices(P, club[c].matrixWorld); sh[1].matrixWorldNeedsUpdate = true } };
  const unshadow = () => { if (sh) for (const s of sh) o.scene.remove(s); sh = null };
  // brada sa pri úsmeve pohne s kožou
  const beardSmile = (k, ck) => { if (!beard || !G.smile) return; let g = beard.geometry; const S = g.userData.sm, P0 = g.userData.p0; if (!g.userData.own) { if (!k && !ck) return; const n = new THREE.BufferGeometry(); for (const a in g.attributes) n.setAttribute(a, g.attributes[a]); n.setAttribute("position", new THREE.BufferAttribute(g.attributes.position.array.slice(), 3)); n.setIndex(g.index); n.boundingSphere = g.boundingSphere; n.userData = { sm: S, p0: g.attributes.position.array, own: 1 }; beard.geometry = n; return beardSmile(k, ck) }
    const a = g.attributes.position; for (let i = 0; i < S.length; i++) a.array[i] = P0[i] + S[i] * k; if (ck) for (let i = 0; i < S.length; i += 3) ck(P0, i, a.array); a.needsUpdate = true };   // ck = nafúknuté líca (cheer.js)
  return Object.assign(api, { beardSmile, alpha, unshadow, who: G.who, tail, obj, bones, sk, headless, face, isHeadless: () => hl, pose, blend, setClub, shadow, body, club, hip: () => hip().clone(), clubAt: () => [new THREE.Vector3(Ta[3], Ta[4], Ta[5]), new THREE.Quaternion().fromArray(Qa, N * 4)],
    addClub(k, g) { const m = club[k] = new THREE.Mesh(g, G.cmat); m.visible = false; m.userData.noSig = 1; m.frustumCulled = false; obj.add(m) } });
}

// cop (v607, Martin 28.12.: „vrkoč stále príliš plachtí, nechaj ho zvesený“): visí popri krku a chrbte. Body idú pevne s hlavou a len pomaly, bez zotrvačnosti,
// klesajú nadol (smer k zátylku + tiaž); hlava, krk a chrbát ich odtláčajú. Žiadne kmitanie ani poletovanie.
function tailSwing(THREE, G, obj, bones) {
  const N = G.tail.length, B = G.tail.map(i => bones[i]), v3 = () => new THREE.Vector3(), R = G.tail.map(i => v3().fromArray(G.bones[i][2])); R.push(v3().fromArray(G.tailc.end));
  const D = [], L = []; for (let i = 0; i < N; i++) { const d = R[i + 1].clone().sub(R[i]); L.push(d.length() * G.scale); D.push(d.normalize()) }
  const P = R.map(v3), Q = R.map(v3), a = v3(), b = v3(), down = v3(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qw = new THREE.Quaternion(), qi = new THREE.Quaternion(), M = new THREE.Matrix4(), Mi = new THREE.Matrix4();
  const C = G.tailc.balls.map(([i, x, y, z, r]) => ({ b: bones[i], o: new THREE.Vector3(x, y, z), r: r * G.scale, w: v3() })), par = B[0].parent; let t0 = 0, on = false;
  return () => {
    obj.updateWorldMatrix(true, false); M.multiplyMatrices(obj.matrixWorld, par.matrixWorld); const now = performance.now(), T = Math.min(.1, (now - t0) / 1000); t0 = now;
    P[0].setFromMatrixPosition(B[0].matrixWorld).applyMatrix4(obj.matrixWorld); qp.setFromRotationMatrix(par.matrixWorld); obj.getWorldQuaternion(qi);
    down.set(-.15, -1, -.06).applyQuaternion(qp).applyQuaternion(qi).multiplyScalar(.3); down.y -= 1;   // pri predklone sklzne vedľa krku na pravú stranu, vzpriamene visí po chrbte
    down.normalize();
    for (let i = 1; i <= N; i++) if (on) P[i].copy(Q[i]).applyMatrix4(M); else P[i].copy(P[i - 1]).addScaledVector(down, L[i - 1]);
    for (const c of C) c.w.copy(c.o).applyMatrix4(c.b.matrixWorld).applyMatrix4(obj.matrixWorld);
    const n = on ? Math.max(1, Math.round(T / .008)) : 60, h = on ? T / n : .016; on = true;
    for (let j = 0; j < n; j++) { for (let i = 1; i <= N; i++) P[i].addScaledVector(down, .45 * h);
      for (let m = 0; m < 3; m++) { for (let i = 1; i <= N; i++) { b.subVectors(P[i], P[i - 1]); P[i].copy(P[i - 1]).addScaledVector(b, L[i - 1] / (b.length() || 1)) }
        for (const c of C) for (let i = 1; i <= N; i++) { b.subVectors(P[i], c.w); const d = b.length(); if (d < c.r) P[i].addScaledVector(b, (c.r - d) / (d || 1)) } } }
    Mi.copy(M).invert(); for (let i = 0; i <= N; i++) Q[i].copy(P[i]).applyMatrix4(Mi); qi.invert();
    for (let i = 0; i < N; i++) { a.copy(D[i]).applyQuaternion(qp); b.subVectors(P[i + 1], P[i]).normalize().applyQuaternion(qi); qw.setFromUnitVectors(a, b).multiply(qp); B[i].quaternion.copy(q.copy(qp).invert()).multiply(qw); qp.copy(qw) }
    B[0].updateMatrixWorld(true) };
}

// voľné vlasy účesov z hair.js (v669, Martin 30.12.: „tie vrkoče jej nemôžu lietať“): každá reťaz visí v smere tiaže tvarom, aký má pri vzpriamenej hlave;
// hlava, krk, hruď a plecia ju odtláčajú (najviac na vzdialenosť z pokojovej polohy). Bez kmitania – poloha závisí len od postoja, zmena sa dobehne za desatinu sekundy.
// v722 (Martin 30.12.: „vrkoč žene stále levituje, uprav to tak, nech jej drží na hrudi“): skutočný povrch trupu (predok, chrbát, plecia aj s golierom) podľa zvolenej postavy, na ktorý sa vrkoče a copy položia
const TORSO = new WeakMap(), TX0 = -.2, TY0 = 1.1, TZ0 = -.16, TS = .0125;
function torso(G) { let R = TORSO.get(G.body); if (R) return R; const NX = 33, NY = 45, NZ = 36, F = new Float32Array(NX * NY).fill(-9), B = new Float32Array(NX * NY).fill(-9), T = new Float32Array(NX * NZ).fill(-9);
  const hit = (x, y, z) => { const i = Math.round((x - TX0) / TS), j = Math.round((y - TY0) / TS), k = Math.round((z - TZ0) / TS); if (i < 0 || i >= NX) return; if (j >= 0 && j < NY) { const q = j * NX + i; F[q] = Math.max(F[q], z); B[q] = Math.max(B[q], -z) } if (k >= 0 && k < NZ && y > 1.3) { const q = k * NX + i; T[q] = Math.max(T[q], y) } };
  const ok = G.bones.map(b => /^(spine|clavicle|breast|root)/.test(b[0])); for (const g of [G.body, G.trim]) { if (!g) continue; const P = g.attributes.position.array, J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, I = g.index.array, on = v => { let a = 0, t = 0; for (let j = 0; j < 4; j++) { const w = W[v * 4 + j]; t += w; if (ok[J[v * 4 + j]]) a += w } return a > t * .55 && P[v * 3 + 1] > 1.08 && P[v * 3 + 1] < 1.64 };
    for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (!on(a) || !on(b) || !on(c)) continue; const n = g === G.body ? 3 : 1; for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const s = u / n, t = v / n, r = 1 - s - t; hit(P[a * 3] * r + P[b * 3] * s + P[c * 3] * t, P[a * 3 + 1] * r + P[b * 3 + 1] * s + P[c * 3 + 1] * t, P[a * 3 + 2] * r + P[b * 3 + 2] * s + P[c * 3 + 2] * t) } } }
  const soft = (A, N) => { for (let h = 0; h < 2; h++) { const O = A.slice(); for (let j = 0; j < N; j++) for (let i = 0; i < NX; i++) { let s = 0, n = 0, nb = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = i + x, b = j + y; if (a < 0 || b < 0 || a >= NX || b >= N) continue; const v = O[b * NX + a]; if (v > -5) { const w = x || y ? 1 : 2; s += v * w; n += w; nb++ } } if (O[j * NX + i] > -5 ? n : nb > 4) A[j * NX + i] = s / n } } return A };
  const at = (A, N, u, v) => { const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; let s = 0, n = 0; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const a = i + x, b = j + y; if (a < 0 || b < 0 || a >= NX || b >= N) continue; const q = A[b * NX + a], w = (x ? f : 1 - f) * (y ? g : 1 - g); if (q > -5) { s += q * w; n += w } } return n > .3 ? s / n : -9 };
  soft(F, NY); soft(B, NY); soft(T, NZ);
  // p = miesto v pokojovej polohe trupu, r = polomer vrkoča; vytlačí ho najkratšou cestou von
  const one = (A, N, u, v, h, r) => { const c = at(A, N, u, v); if (c < -5) return null; const gx = (at(A, N, u + 1, v) - at(A, N, u - 1, v)) / (2 * TS), gy = (at(A, N, u, v + 1) - at(A, N, u, v - 1)) / (2 * TS), x = Math.abs(gx) < 3 ? gx : 0, y = Math.abs(gy) < 3 ? gy : 0, l = Math.hypot(x, y, 1); return [(c - h) / l + r, -x / l, -y / l, 1 / l] };
  R = (p, r) => { const u = (p.x - TX0) / TS, v = (p.y - TY0) / TS, k = (p.z - TZ0) / TS, a = one(F, NY, u, v, p.z, r), b = one(B, NY, u, v, -p.z, r), t = one(T, NZ, u, k, p.y, r); if (!a && !t || a && a[0] <= 0 || b && b[0] <= 0 || t && t[0] <= 0) return false; let m = a, w = 0; if (b && (!m || b[0] < m[0])) { m = b; w = 1 } if (t && (!m || t[0] < m[0])) { m = t; w = 2 } if (m[0] > .12) return false; const d = m[0]; if (w === 0) { p.x += m[1] * d; p.y += m[2] * d; p.z += m[3] * d } else if (w === 1) { p.x += m[1] * d; p.y += m[2] * d; p.z -= m[3] * d } else { p.x += m[1] * d; p.z += m[2] * d; p.y += m[3] * d } return true };
  TORSO.set(G.body, R); return R }
function hairHang(THREE, G, obj, bones, free) {
  const v3 = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), ix = n => G.bones.findIndex(b => b[0] === n), hb = bones[ix("head")], h0 = v3().fromArray(G.bones[ix("head")][2]), w = 1 + ((G.girth || 1) - 1) * .7, sh = G.bones[ix("upperarm01.L")][2];
  const balls = [["head", 0, 1.786, .044, .105], ["neck01", 0, 1.665, .01, .066], ["neck01", 0, 1.60, 0, .068], ["spine01", 0, 1.50, .005, .085 * w], ["spine01", 0, 1.40, .02, .135 * w], ["spine01", .08, 1.385, .02, .115 * w], ["spine01", -.08, 1.385, .02, .115 * w], ["spine01", 0, 1.26, .03, .15 * w], ["upperarm01.L", sh[0], sh[1] - .02, sh[2], .062 * w], ["upperarm01.R", -sh[0], sh[1] - .02, sh[2], .062 * w], ...(G.hang.some(c => c.chin) ? [["head", 0, 1.668, .072, .083]] : [])]   // brada: opora pre dlhé fúzy
    .map(([n, x, y, z, r]) => { const c = v3().set(x, y, z); return { t: n === "spine01", b: bones[ix(n)], c, o: c.clone().sub(v3().fromArray(G.bones[ix(n)][2])), r, w: v3() } });
  let k0 = 0; const C = G.hang.map(c => { const p = c.p.map(q => v3().fromArray(q)), n = p.length - 1, q = { n, k: k0, fall: c.fall, lay: c.fall || c.lay, pad: c.pad, p0: p[0].clone().sub(h0), D: [], L: [], S: [], S0: [], R: p.map(a => balls.map(b => Math.min(b.r + c.pad, a.distanceTo(b.c) - .0005))) }; for (let i = 0; i < n; i++) { const d = p[i + 1].clone().sub(p[i]); q.L.push(d.length()); q.D.push(d.normalize()); q.S.push(v3()); q.S0.push(v3()) } k0 += n; return q });
  const qh = Q(), qi = Q(), U = Q(), W = Q(), hu = v3(), up = v3(), A = v3(), P = v3(), d = v3(), a = v3(), a0 = v3(), tq = Q(), ti = Q(), tb0 = bones[ix("spine01")], tr = v3().fromArray(G.bones[ix("spine01")][2]), tw = v3(), TR = C.some(c => c.lay) ? torso(G) : null, e = v3(), one = v3().set(1, 1, 1); let t0 = 0, tb = 0, on = false, n1 = false;
  return () => {
    // druhé volanie v tej istej snímke (základná póza, potom gesto cez ňu) začína znova od predošlej snímky, inak by vlasy ostali podľa základnej pózy
    const now = performance.now(), again = on && now - t0 < 5; if (!again) { tb = t0; for (const c of C) c.S.forEach((s, i) => c.S0[i].copy(s)) } const k = on && n1 ? 1 - Math.exp((tb - now) / 100) : 1; t0 = now; if (!again && on) n1 = true; on = true; obj.updateWorldMatrix(true, false);
    qh.setFromRotationMatrix(hb.matrixWorld); up.set(0, 1, 0).applyQuaternion(obj.getWorldQuaternion(qi).invert()); U.setFromUnitVectors(hu.set(0, 1, 0).applyQuaternion(qh), up).multiply(qh); const bow = Math.max(0, Math.min(1, (.95 - hu.dot(up)) / .3)); qi.copy(qh).invert();   // predklon: vrkoč cez plece visí rovno dolu; qi = z modelu do hlavy (v672–v704 bol tento príkaz omylom v poznámke a vrkoč sa v predklone krútil)
    for (const b of balls) b.w.copy(b.o).applyMatrix4(b.b.matrixWorld);
    if (TR) { tq.setFromRotationMatrix(tb0.matrixWorld); ti.copy(tq).invert(); tw.setFromMatrixPosition(tb0.matrixWorld) }
    for (const c of C) { A.copy(c.p0).applyMatrix4(hb.matrixWorld); P.copy(A);
      for (let i = 0; i < c.n; i++) { a0.copy(a.copy(c.D[i]).applyQuaternion(U)); if (c.fall) { const z = Math.max(0, Math.min(1, (i / c.n - .25) / .35)); a.addScaledVector(up, -bow * 2 - z * 1.2).normalize() } e.copy(A).addScaledVector(a, c.L[i]); const R = c.R[i + 1];
        for (let m = 0; m < 5; m++) { let hit = 0; if (c.lay) { d.subVectors(e, tw).applyQuaternion(ti).add(tr); if (TR(d, c.pad)) { e.copy(d.sub(tr).applyQuaternion(tq).add(tw)); hit = 1 } } for (let j = 0; j < balls.length; j++) { if (c.lay && balls[j].t) continue; d.subVectors(e, balls[j].w); const l = d.length(); if (l < R[j]) { e.addScaledVector(d, (R[j] - l) / (l || 1)); hit = 1 } } if (!hit) break; d.subVectors(e, A); e.copy(A).addScaledVector(d, c.L[i] / (d.length() || 1)) }
        d.subVectors(e, A).normalize(); A.copy(e); const s = c.S[i]; if (k < 1) d.lerp(hu.copy(c.S0[i]).applyQuaternion(qh), 1 - k).normalize(); s.copy(d).applyQuaternion(qi);
        W.setFromUnitVectors(a0, d).multiply(U); free[c.k + i].matrixWorld.compose(P, W, one); P.addScaledVector(d, c.L[i]) } } };
}

// vodič vozíka: car = cartModel (dopredu −x, volant pri z = WHEEL_Z); vráti steer(st) – natočenie volantu podľa jazdy
export function seatDriver(THREE, G, car) {
  const g = makeGolfer(THREE, G, { lo: true, cast: true }); g.obj.position.set(0, 0, WHEEL_Z); g.obj.rotation.y = -Math.PI / 2; car.add(g.obj); let s = 0, l = 9;
  g.pose("vozik", 1); const wv = makeWave(THREE, G, g); let dr = null, dk = 0, rx = null, rl = 0;   // v702: dr = nápoj v ruke (drinks.js cartDrink); v711: rx = reakcia na zásah loptičkou (bonk.js)
  const calm = () => { if (rx) { rx.dispose(); rx = null; l = 9 } };
  return { who: G.who, key: G.key, obj: g.obj, headless: g.headless, wave: wv.go, waving: () => wv.on, drinking: () => dr || dk, dispose() { calm(); if (dr) dr.dispose(); dr = null; dk = 0; wv.dispose(); g.sk.dispose() },
    drink(kind) { if (dk) return; const id = dk = { t: 0 }; import("./drinks.js").then(m => { if (dk === id) dr = m.cartDrink(THREE, G, g, kind) }).catch(e => { console.warn(e); if (dk === id) dk = 0 }) },
    // trafila ho loptička: react = makeReact z bonk.js, z = miesto zásahu, from = [x, y] odkiaľ letela, free() = môže pustiť volant
    P: g, bonk(react, z, from, free) { if (rx) return false; let r = car; while (r.parent) r = r.parent; rl = performance.now(); rx = react(THREE, r, g, z, from, false, { G, seat: 1, free: () => !dk && free() }); return true }, reacting: () => rx ? rx.text : "",
    steer(v, look) { s = Math.max(-1, Math.min(1, v)); if (wv.on || dr || rx) { g.pose("vozik", 1 + s); l = wv.on && wv.tick() ? 9 : s; if (dr) { l = 9; if (!dr.tick(look)) { dr.dispose(); dr = null; dk = 0; g.pose("vozik", 1 + s) } } if (rx) { const n = performance.now(); l = 9; rx.pose(Math.min(.1, (n - rl) / 1000), true); rl = n; if (!rx.marks()) { calm(); g.pose("vozik", 1 + s) } } if (g.tail) g.tail() } else if (Math.abs(s - l) > .004) { l = s; g.pose("vozik", 1 + s) } else if (g.tail) g.tail() } };
}

// hráč pri loptičke. o: { scene, camera, sun (smer k slnku), g(x,y) výška zeme, lo }
// tick(dt, st): st = { x, y, aim, club: kľúč palice z lib/clubs.js (D, 3d, H, 5ž … SW, P), clip, mode, pull (0..1 alebo null) }; hit(p, cb): švih, cb() presne pri náraze palice do loptičky
export function makePlayer(THREE, G, o) {
  if (G.play) G = G.play;   // v667: tučná postava má pri údere stiahnuté brucho
  const P = makeGolfer(THREE, G, { lo: o.lo, shadow: true, scene: o.scene }), BL = G.ball, TOP = 1.62; P.obj.visible = false; o.scene.add(P.obj);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), V = new THREE.Vector3();
  const EYE = new THREE.Vector3(), HB = P.bones.find(b => b.name === "head"); let clip = "svih", ph = "addr", t = 0, k = 0, kT = 0, cb = null, wait = 0, key = "", first = true;
  const lerp = (A, B, x) => { let i = 0; while (i < A.length - 2 && x > A[i + 1]) i++; return B[i] + (B[i + 1] - B[i]) * Math.max(0, Math.min(1, (x - A[i]) / (A[i + 1] - A[i]))) };
  const T0 = (c = clip) => BL.rel[c][0][0], IMP = () => BL[clip + "T"];
  const frac = p => Math.min(1, Math.pow(Math.max(0, p), clip === "pat" ? .6 : .8));
  // v612 (Martin 28.12.: „pri pomalšom patovaní putter predbehne loptičku, to nie je možné“): klip patu mal vždy rovnakú rýchlosť. Teraz hlava puttera kmitá ako kyvadlo:
  // v náraze má rýchlosť loptičky / 1,5 (loptička po náraze vždy odíde rýchlejšie) a dotiahnutie je krátke pri slabom pate. PX = poloha hlavy v smere cieľa (m, 0 = náraz) v čase klipu.
  let PX = null, pt = null;
  function headTab() { const c = P.club[F.id], A = c.geometry.attributes.position, v = new THREE.Vector3(), x = [], T1 = IMP(), at = t => { P.pose("pat", t); c.updateMatrix(); return c.matrix }, L = new THREE.Vector3(); let m = at(T1), lo = 9, n = 0;
    for (let i = 0; i < A.count; i++) lo = Math.min(lo, v.fromBufferAttribute(A, i).applyMatrix4(m).y);
    for (let i = 0; i < A.count; i++) if (v.fromBufferAttribute(A, i).applyMatrix4(m).y < lo + .03) { L.add(v.fromBufferAttribute(A, i)); n++ } L.divideScalar(n);
    const at0 = v.copy(L).applyMatrix4(m).x, d = .01, N = Math.floor((G.clips.pat.dur - .02) / d); for (let i = 0; i <= N; i++) x.push((v.copy(L).applyMatrix4(at(i * d)).x - at0) * G.scale);
    let i1 = Math.round(T1 / d), e = i1; while (e < N && x[e + 1] > x[e]) e++; PX = { x, d, i1, e } }
  const headX = t => { const q = Math.max(0, Math.min(PX.x.length - 1.001, t / PX.d)), i = q | 0; return PX.x[i] + (PX.x[i + 1] - PX.x[i]) * (q - i) };
  const headT = (x, t) => { while (t / PX.d < PX.e && headX(t) < x) t += .001; return t };   // čas klipu (nikdy dozadu), keď je hlava na x
  function putt(dt, st) { const q = pt; q.t += dt;
    if (cb) { const a = q.w * q.t; if (a < Math.PI / 2) t = Math.min(IMP(), headT(-q.A * Math.cos(a), t)); else { t = IMP(); q.t = 0 } return }
    const gone = (st.x - q.x) * Math.sin(st.aim) + (st.y - q.y) * Math.cos(st.aim), a = Math.min(Math.PI / 2, q.t * q.h / q.F);   // skutočná dráha loptičky: hlava ju nikdy nedobehne (do kopca, rough)
    t = headT(Math.min(q.F * Math.sin(a), Math.max(0, gone * .8)), t) }
  // v628: každá palica má vlastnú dĺžku a hlavu (lib/clubs.js). fit = predklon pri postoji (a0) a pri náraze (a1), aby podošva ležala na zemi, a poloha loptičky (hráč stojí bližšie).
  // Klipy sú urobené pre dĺžku BASE; hs = výška konca násady nad zemou pre danú hlavu.
  const BASE = { svih: "D", chip: "SW", bunker: "SW", pat: "P" }, FIT = {}; let ck = "D", F = null;
  function fit(cl, k, pg = 0) { const id = cl + k + (pg ? "t" : ""); if (FIT[id]) return FIT[id]; const L0 = CLUB[BASE[cl]].L, L = CLUB[k].L, same = k === BASE[cl], q = new THREE.Quaternion(), ax = new THREE.Vector3(1, 0, 0), lean = P.lean; P.lean = null;
    const at = (t, up = 0) => { P.pose(cl, t, 9); const [g, r] = P.clubAt(), H = P.hip(), d = new THREE.Vector3(0, -1, 0).applyQuaternion(r), h0 = g.clone().addScaledVector(d, L0), hos = a => { const v = g.clone().addScaledVector(d, L).sub(H).applyQuaternion(q.setFromAxisAngle(ax, a)).add(H); v.z += HIPB * a; return v };
      const y = cl === "svih" ? soleOf(k) + .003 + up : h0.y + soleOf(k) - soleOf(BASE[cl]); let lo = -.35, hi = .5; if (same) lo = hi = 0; else for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; hos(m).y > y ? lo = m : hi = m } return { a: (lo + hi) / 2, h0, h: hos((lo + hi) / 2), r } };
    const A = at(T0(cl)), I = at(BL[cl + "T"], pg * .75 / G.scale), R = A.r.clone().premultiply(q.setFromAxisAngle(ax, A.a)).invert(), up = new THREE.Vector3(0, 1, 0).applyQuaternion(R), fw = new THREE.Vector3(1, 0, cl === "bunker" ? .35 : 0).normalize().applyQuaternion(R), toe = new THREE.Vector3().crossVectors(up, fw).negate();
    if (toe.clone().applyQuaternion(R.clone().invert()).z < 0) toe.negate(); P.lean = lean;
    const b = BL[cl].slice(); b[0] += I.h.x - I.h0.x - (cl === "svih" && !CLUB[k].w ? .01 : 0); b[2] += I.h.z - I.h0.z; if (CLUB[k].off) { b[0] += CLUB[k].off[0]; b[2] += CLUB[k].off[1] } P.addClub(id, clubGeo(THREE, k, [fw, up, toe]));
    return FIT[id] = { id, a0: A.a, a1: I.a, b } }
  const sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
  P.lean = (n, t) => F ? (F.a0 + (F.a1 - F.a0) * sst(.75, 1.3, t)) * (1 - sst(IMP() + .03, IMP() + .5, t)) : 0;
  const gf = o.gv || o.g;   // zem pod nohami tak, ako je nakreslená
  // v655: skrytie postavy alebo hlavy (pohľad očami golfistu pri pate, kamera v postave) platí len pre hlavnú kameru; v oknách ostatných hráčov na TV je golfista celý
  let on = false, vis = false, hd = false; const camOff = o.ownVis ? () => { } : perCamera(o.scene, c => { if (!on || !c.isPerspectiveCamera) return; const m = c === o.camera; P.obj.visible = m ? vis : true; P.headless(m && hd) });
  const LIFT = .2, GN = new THREE.Vector3(0, 1, 0), GP = new THREE.Vector3(); let FX = 0, FZ = 0;
  function place(x, y, a) { const K = [x, y, a, clip, ck].map(v => typeof v === "number" ? v.toFixed(4) : v).join(); if (K === key) return; key = K;
    const b = F.b.map(v => v * G.scale), dx = Math.sin(a), dy = Math.cos(a), rx = dy, ry = -dx, h = (f, r) => o.g(x + dx * f + rx * r, y + dy * f + ry * r), h0 = h(0, 0);   // f = k cieľu, r = vpravo od smeru (golfista stojí vľavo)
    const tf = (h(-b[0] + .5, -b[2]) - h(-b[0] - .5, -b[2])) / 1, tr = (h0 - h(0, -b[2] - .1)) / (b[2] + .1);   // sklon zeme pozdĺž úderu a od nôh k loptičke
    // v623 (Martin 28.12.: „nech sa nestáva, že je zaborená do zeme“): na svahu sa nakloní celá postava; keď je loptička nižšie než nohy, časť rozdielu pokrčí kolená (stand)
    const sf = Math.max(-.4, Math.min(.4, tf)), sr = tr < 0 ? Math.max(-.45, Math.min(Math.max(tr, -.12), tr + .14)) : Math.min(.45, tr);
    X.set(dx, sf, -dy).normalize(); V.set(rx, sr, -ry); Y.crossVectors(V, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); P.obj.quaternion.setFromRotationMatrix(M);
    O.set(x, h0, -y); P.obj.position.copy(O).addScaledVector(X, -b[0]).addScaledVector(Z, -b[2]);
    FX = -sf * .35 / G.scale; FZ = -sr * .8 / G.scale;   // nohy pod ťažisko: naklonená postava by inak vyzerala, že padá
    const f = [[.12 + FZ * G.scale, .2 + FX * G.scale], [.12 + FZ * G.scale, -.2 + FX * G.scale]].map(([z, s]) => { V.set(s, 0, z).applyQuaternion(P.obj.quaternion).add(P.obj.position); return gf(V.x, -V.z) - V.y }), hi = Math.max(f[0], f[1]), lo = Math.min(f[0], f[1]);
    P.obj.position.y += hi > LIFT ? hi - LIFT : lo < 0 ? Math.max(-.2, Math.max(lo, hi - LIFT)) : 0;   // čo nohy nevyrovnajú, posunie celú postavu
    { const q = P.obj.position; GN.set(-(o.g(q.x + .4, -q.z) - o.g(q.x - .4, -q.z)) / .8, 1, (o.g(q.x, -q.z + .4) - o.g(q.x, -q.z - .4)) / .8).normalize(); GP.set(q.x, gf(q.x, -q.z), q.z) } }
  // chodidlá presne na zemi: každá noha sa zdvihne o rozdiel medzi terénom a rovinou postavy (dve kosti: stehno + predkolenie), chodidlo sa prikloní k svahu
  const LEG = ["L", "R"].map(s => ["upperleg01.", "lowerleg01.", "foot."].map(n => P.bones.find(b => b.name === n + s))), v = () => new THREE.Vector3(), An = v(), A2 = v(), U = v(), D1 = v(), D2 = v(), q1 = new THREE.Quaternion(), qF = new THREE.Quaternion(), qI = new THREE.Quaternion(), legTo = legIK(THREE);
  function stand() { P.obj.updateMatrixWorld(); qI.copy(P.obj.quaternion).invert(); const sc = P.obj.scale.x;
    for (const l of LEG) { const c = l[2]; An.setFromMatrixPosition(c.matrixWorld);
      A2.set(An.x + FX, 0, An.z + FZ + .06).applyMatrix4(P.obj.matrixWorld); const up = Math.max(-.03, Math.min(LIFT + .04, gf(A2.x, -A2.z) - A2.y)); if (Math.abs(up) + Math.abs(FX) + Math.abs(FZ) < .006) continue;
      U.set(0, up / sc, 0).applyQuaternion(qI); A2.copy(An).add(U); A2.x += FX; A2.z += FZ;
      c.getWorldQuaternion(qF); D1.set(0, 1, 0); D2.copy(GN).applyQuaternion(qI); q1.setFromUnitVectors(D1, D2); legTo(l, A2, qF.premultiply(q1)) } }
  return {
    who: G.who, key: G.key, G, P, eye: () => EYE, dispose() { camOff(); P.shadow(false); o.scene.remove(P.obj); P.unshadow(); P.sk.dispose(); for (const k in FIT) P.club[FIT[k].id].geometry.dispose(); G.free() }, get busy() { return !!cb }, get on() { return on }, get phase() { return ph }, info: () => ({ fit: F, ph, clip, t, k, kT, hx: PX && headX(t), pt, vis: P.obj.visible, pos: P.obj.position.toArray() }),
    hide() { P.obj.visible = on = false; P.shadow(false); key = "" },
    hit(p, f, vb) { pt = vb ? { v: vb } : null; kT = Math.max(.12, frac(p)); cb = f; wait = 0; ph = "back" },
    tick(dt, st) {
      if (st.mode === "ride") { this.hide(); return }
      if (st.mode === "aim" || st.mode === "swing" && ph === "addr") {
        if (ph !== "addr" || clip !== st.clip) { ph = "addr"; k = kT = 0; cb = null; if (clip !== st.clip) key = ""; clip = st.clip }
        ck = st.club; F = fit(clip, ck, clip === "svih" ? st.peg || 0 : 0);   // v635: loptička na teečku → hlava ju trafí vyššie
         P.setClub(F.id); place(st.x, st.y, st.aim);
        kT = st.pull == null ? 0 : frac(st.pull) }
      if (ph === "addr") { k += (kT - k) * (1 - Math.exp(-dt * (st.pull == null ? 5 : 11))); t = T0() + k * (TOP - T0()); P.pose(clip, t, dt);
        if (k < .03) { P.obj.updateMatrixWorld(); EYE.set(0, .07, .1).applyMatrix4(HB.matrixWorld).applyMatrix4(P.obj.matrixWorld) } }
      else if (ph === "back") { wait += dt; k = Math.min(kT, Math.max(k, k + dt * (clip === "pat" ? 2 : 2.6))); if (k > kT) k = kT;   // rýchle potiahnutie / TV: nápriah sa ešte dokončí
        if (k >= kT - .02) { if (pt && !PX) { const u = T0() + k * (TOP - T0()); P.pose(clip, u, 1); headTab(); P.pose(clip, u) } P.blend(.07); ph = "down"; t = lerp(BL.rel[clip][0], BL.rel[clip][1], T0() + k * (TOP - T0()));
          if (pt) { const h = pt.v / 1.5, A = Math.max(.01, -headX(t)); Object.assign(pt, { t: 0, x: st.x, y: st.y, h, A, w: h / A, F: Math.min(PX.x[PX.e], A * 1.1, .4 * pt.v * pt.v / 1.12) }) } } else t = T0() + k * (TOP - T0()); P.pose(clip, t, dt) }
      else if (ph === "down") { if (pt) putt(dt, st); else t += dt; P.pose(clip, Math.min(t, G.clips[clip].dur - .02), dt); if (cb && t >= IMP()) { const f = cb; cb = null; f() } }
      stand(); if (st.post) st.post(P, ph === "addr" && st.pull == null);   // v657: reakcia na zásah loptičkou (lib/bonk.js)
      // kamera príliš blízko postavy (let cez ňu, detail jamky) → skryť
      const c = o.camera.position, q = P.obj.position, near = Math.hypot(c.x - q.x, c.z - q.z) < .85 && c.y < q.y + 2.3; const fp = st.fp === 2 && Math.hypot(c.x - EYE.x, c.y - EYE.y, c.z - EYE.z) < .3; P.headless(fp); vis = P.obj.visible = fp || !near && !st.fp; hd = fp; on = true;   // z prvej osoby: vidno len ruky, telo a palicu
      P.shadow(st.sun !== false, o.sun, V.copy(GN), O.copy(GP).addScaledVector(V, .025)) } };
}

// výber postavy (jeden hráč): dve karty s obrázkom; uloží sa v zariadení. Na TV rozhoduje profil v mobile.
export function chooseGolfer(done) {
  if (document.getElementById("who-ov")) return; const o = document.createElement("div"), cur = golferOf(); o.id = "who-ov";
  o.style.cssText = "position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(8,26,18,.72);font-family:inherit;color:#fff;padding:16px;touch-action:manipulation";
  o.innerHTML = `<b style="font-size:1.35rem">Za koho hráš?</b><div style="display:flex;gap:14px">${[["m", "Golfista"], ["f", "Golfistka"]].map(([k, n]) => `<button data-w="${k}" style="all:unset;box-sizing:border-box;cursor:pointer;width:min(40vw,190px);border-radius:18px;overflow:hidden;background:#fff;color:#14211a;text-align:center;font-weight:700;border:4px solid ${cur === k ? "#35c46a" : "#fff"}"><img alt="" src="${new URL("../models/" + (k === "f" ? "golferka" : "golfer") + ".jpg", import.meta.url)}" style="display:block;width:100%;aspect-ratio:3/5;max-height:56vh;object-fit:cover;background:#dfe9e2"><span style="display:block;padding:10px 4px">${n}</span></button>`).join("")}</div>`;
  for (const ev of ["pointerdown", "touchstart", "mousedown", "wheel", "click"]) o.addEventListener(ev, e => e.stopPropagation());
  o.querySelectorAll("button").forEach(b => b.onclick = () => { try { localStorage.setItem(KEY, b.dataset.w) } catch (e) {} o.remove(); if (done) done(b.dataset.w) }); document.body.appendChild(o);
}
// opýta sa len raz (kým si hráč nevybral)
export function askGolfer(done) { const Q = new URLSearchParams(location.search); if (Q.has("tv") || Q.has("dbg") && !Q.has("who")) return; try { if (localStorage.getItem(KEY)) return } catch (e) { return } chooseGolfer(done) }
