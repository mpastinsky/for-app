// Golfista (Martin 26.12.: „daj ho do hry aj za golfový vozík“): postava, ktorá odpaľuje loptičku (odpal, bunker, pat) a sedí za volantom vozíka.
// Model 3d/models/golfer.bin je vlastný (telo MakeHuman CC0, oblečenie s nápisom APEX), pohyby podľa Martinových videí. Celá postava = 1 sieť s 1 textúrou
// (+ obočie/logo), kosti sa počítajú tu – bez GLTFLoadera. Súradnice modelu: y hore, golfista stojí čelom k +z, cieľ je +x, zem y = 0.
// Klipy: svih, bunker, pat (začiatok = postoj pri loptičke), vozik (t 0 = volant naplno doprava, 1 = rovno, 2 = naplno doľava).
let LOAD = null;
export function loadGolfer(THREE) {
  return LOAD || (LOAD = (async () => {
    const r = await fetch(new URL("../models/golfer.bin", import.meta.url)); if (!r.ok) throw new Error("golfer.bin " + r.status);
    const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = 4 + n;
    const arr = (T, r) => new T(buf, B + r[0], r[1]);
    const geo = m => { const q = arr(Uint16Array, m.p), P = new Float32Array(q.length), g = new THREE.BufferGeometry(); for (let i = 0; i < q.length; i++) P[i] = q[i] * m.scale[i % 3] + m.min[i % 3];
      g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(arr(Int8Array, m.nr), 3, true)); g.setIndex(new THREE.BufferAttribute(arr(Uint16Array, m.i), 1));
      if (m.uv) { g.setAttribute("uv", new THREE.BufferAttribute(arr(Uint16Array, m.uv), 2, true)); g.setAttribute("skinIndex", new THREE.BufferAttribute(arr(Uint8Array, m.j), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(arr(Uint8Array, m.w), 4, true)) }
      if (m.c) g.setAttribute("color", new THREE.BufferAttribute(arr(Uint8Array, m.c), 3, true));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g };
    const tex = (r, type) => new Promise((ok, no) => { const u = URL.createObjectURL(new Blob([arr(Uint8Array, r)], { type })), t = new THREE.TextureLoader().load(u, t => { URL.revokeObjectURL(u); ok(t) }, undefined, no);
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4 });
    const [map, amap, hmap] = await Promise.all([tex(H.tex, "image/jpeg"), tex(H.atex, "image/png"), tex(H.htex, "image/jpeg")]);
    const body = geo(H.body), lo = new THREE.BufferGeometry(); for (const k in body.attributes) lo.setAttribute(k, body.attributes[k]);   // zjednodušená verzia: tie isté vrcholy, menej trojuholníkov
    lo.setIndex(new THREE.BufferAttribute(arr(Uint16Array, H.body.lo), 1)); lo.boundingSphere = body.boundingSphere;
    const clips = {}; for (const k in H.clips) { const c = H.clips[k]; clips[k] = { dur: c.dur, fps: c.fps, n: c.n, st: c.st, mv: c.mv, sq: arr(Int16Array, c.sq), mq: arr(Int16Array, c.mq), rt: arr(Float32Array, c.rt), ct: c.ct && arr(Float32Array, c.ct) } }
    const clubs = {}; for (const k in H.clubs) clubs[k] = geo(H.clubs[k]);
    // telo bez hlavy (pohľad z prvej osoby: kamera je na mieste očí)
    const nohead = new THREE.BufferGeometry(); { for (const k in body.attributes) nohead.setAttribute(k, body.attributes[k]); const I = body.index.array, J = body.attributes.skinIndex.array, w = body.attributes.skinWeight.array, hd = H.bones.map(b => /^(head|neck)/.test(b[0]) ? 1 : 0), out = [];
      const isH = v => { let s = 0; for (let j = 0; j < 4; j++) s += hd[J[v * 4 + j]] * w[v * 4 + j]; return s > 60 }; for (let i = 0; i < I.length; i += 3) if (!isH(I[i]) && !isH(I[i + 1]) && !isH(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); nohead.setIndex(out); nohead.boundingSphere = body.boundingSphere }
    return { bones: H.bones, body, lo, nohead, alpha: geo(H.alpha), hand: geo(H.hand), clubs, clips, ball: H.ball,
      mat: new THREE.MeshStandardMaterial({ map, roughness: .78, side: THREE.DoubleSide }), hmat: new THREE.MeshStandardMaterial({ map: hmap, roughness: .5 }),   // v600 (Martin 28.12.): detailná rukavica a hodinky bez značky na ľavej ruke, vlastná textúra 1024×592
      amat: new THREE.MeshStandardMaterial({ map: amap, roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      cmat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15 }) } })().catch(e => { LOAD = null; throw e }));
}

// jedna postava; o.lo = menej trojuholníkov (vozík, TV)
export function makeGolfer(THREE, G, o = {}) {
  // v588 (Martin 26.12.: „golfista sa vo vozíku občas trasie“): kosti nie sú v scéne, ich matice sú v sústave postavy ("detached", ako palice v golfbag.js).
  // Predtým boli vo svete a three.js ich pri prekreslení tieňov nestihol obnoviť – postava bola o snímku pozadu za vozíkom (hlava až o 14 cm).
  const obj = new THREE.Group(), rig = new THREE.Object3D(), N = G.bones.length, bones = [], inv = [];
  for (const [name, p, h] of G.bones) { const b = new THREE.Bone(); b.name = name; const q = p >= 0 ? G.bones[p][2] : [0, 0, 0]; b.position.set(h[0] - q[0], h[1] - q[1], h[2] - q[2]); if (p >= 0) bones[p].add(b); else rig.add(b); bones.push(b); inv.push(new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2])) }
  const sk = new THREE.Skeleton(bones, inv), id = new THREE.Matrix4(), bs = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2);
  const skin = (g, m) => { const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(sk, id); s.boundingSphere = bs; s.userData.noSig = 1; s.userData.noColl = 1; obj.add(s); return s };
  const body = skin(o.lo ? G.lo : G.body, G.mat), alpha = o.lo ? null : skin(G.alpha, G.amat), hand = skin(G.hand, G.hmat); body.receiveShadow = hand.receiveShadow = true; body.castShadow = hand.castShadow = !!o.cast;
  const club = {}; if (!o.noClub) for (const k in G.clubs) { const m = club[k] = new THREE.Mesh(G.clubs[k], G.cmat); m.visible = false; m.userData.noSig = 1; m.frustumCulled = false; obj.add(m) }
  let cur = null, bl = 0, blT = 0; const Qa = new Float32Array((N + 1) * 4), Qf = new Float32Array((N + 1) * 4), Ta = new Float32Array(6), Tf = new Float32Array(6);
  // póza klipu v čase t (medzi snímkami slerp); po blend() sa z predošlej pózy plynulo prejde do novej
  function pose(name, t, dt = 0) { const c = G.clips[name], x = Math.max(0, Math.min(c.n - 1.001, t * c.fps)), i = x | 0, f = x - i, M = c.mv.length, K = 1 / 32767;
    for (let k = 0; k < c.st.length; k++) for (let j = 0; j < 4; j++) Qa[c.st[k] * 4 + j] = c.sq[k * 4 + j] * K;
    for (let k = 0; k < M; k++) { const a = (i * M + k) * 4, b = a + M * 4, d = c.mv[k] * 4; let l = 0; for (let j = 0; j < 4; j++) { const v = c.mq[a + j] * (1 - f) + c.mq[b + j] * f; Qa[d + j] = v; l += v * v } l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) Qa[d + j] *= l }
    for (let j = 0; j < 3; j++) { Ta[j] = c.rt[i * 3 + j] * (1 - f) + c.rt[i * 3 + 3 + j] * f; Ta[3 + j] = c.ct ? c.ct[i * 3 + j] * (1 - f) + c.ct[i * 3 + 3 + j] * f : 0 }
    if (bl < blT) { bl += dt; const w = 1 - Math.min(1, bl / blT), v = w * w * (3 - 2 * w);
      for (let k = 0; k <= N; k++) { const d = k * 4; let s = 0, l = 0; for (let j = 0; j < 4; j++) s += Qa[d + j] * Qf[d + j]; s = s < 0 ? -1 : 1; for (let j = 0; j < 4; j++) { const q = Qa[d + j] * (1 - v) + Qf[d + j] * v * s; Qa[d + j] = q; l += q * q } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) Qa[d + j] *= l }
      for (let j = 0; j < 6; j++) Ta[j] = Ta[j] * (1 - v) + Tf[j] * v }
    for (let k = 0; k < N; k++) bones[k].quaternion.fromArray(Qa, k * 4); bones[0].position.set(Ta[0], Ta[1], Ta[2]); rig.updateMatrixWorld(true);
    if (c.ct) for (const k in club) if (club[k].visible) { club[k].position.set(Ta[3], Ta[4], Ta[5]); club[k].quaternion.fromArray(Qa, N * 4) }
    cur = name }
  const blend = s => { if (!cur) return; Qf.set(Qa); Tf.set(Ta); bl = 0; blT = s };
  const setClub = k => { for (const q in club) club[q].visible = q === k };
  // tieň na zemi: tá istá postava „splasnutá“ v smere slnka do roviny trávnika (mapa tieňov ihriska je na postavu prihrubá a prekresľovala by sa celá).
  // Stencil 0x40 = každý bod sa stmaví len raz; kreslí sa úplne nakoniec, jamka (stencil 1) je už hotová.
  const g0 = body.geometry, headless = on => { const g = on ? G.nohead : g0; if (body.geometry !== g) { body.geometry = g; if (alpha) alpha.visible = !on } };
  let sh = null; const P = new THREE.Matrix4();
  if (o.shadow) { const m = new THREE.MeshBasicMaterial({ color: 0x0b1a08, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 0x40, stencilFuncMask: 0x40, stencilWriteMask: 0x40, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    const a = new THREE.SkinnedMesh(G.lo, m); a.bindMode = "detached"; a.bind(sk, id); const b = new THREE.Mesh(G.clubs.driver, m), h = new THREE.SkinnedMesh(G.hand, m); h.bindMode = "detached"; h.bind(sk, id); sh = [a, b, h];
    for (const s of sh) { s.matrixAutoUpdate = false; s.frustumCulled = false; s.renderOrder = 30; s.visible = false; s.userData.noSig = 1; o.scene.add(s) } }
  // sun = smer k slnku, n = normála zeme, p = bod roviny (svet)
  const shadow = (on, sun, n, p) => { if (!sh) return; const k = on && obj.visible; sh[0].visible = sh[2].visible = !!k; const c = Object.keys(club).find(q => club[q].visible); sh[1].visible = !!(k && c); if (!k) return;
    const i = 1 / Math.max(.12, n.dot(sun)), d = n.dot(p); P.set(1 - sun.x * n.x * i, -sun.x * n.y * i, -sun.x * n.z * i, sun.x * d * i, -sun.y * n.x * i, 1 - sun.y * n.y * i, -sun.y * n.z * i, sun.y * d * i, -sun.z * n.x * i, -sun.z * n.y * i, 1 - sun.z * n.z * i, sun.z * d * i, 0, 0, 0, 1);
    obj.updateMatrixWorld(); sh[0].matrix.multiplyMatrices(P, obj.matrixWorld); sh[0].matrixWorldNeedsUpdate = true; sh[2].matrix.copy(sh[0].matrix); sh[2].matrixWorldNeedsUpdate = true;
    if (c) { sh[1].geometry = G.clubs[c]; sh[1].matrix.multiplyMatrices(P, club[c].matrixWorld); sh[1].matrixWorldNeedsUpdate = true } };
  return { obj, bones, sk, headless, pose, blend, setClub, shadow, body, club };
}

// vodič vozíka: car = cartModel (dopredu −x, volant pri z = −.27); vráti steer(st) – natočenie volantu podľa jazdy
export function seatDriver(THREE, G, car) {
  const g = makeGolfer(THREE, G, { lo: true, noClub: true, cast: true }); g.obj.position.set(0, 0, -.27); g.obj.rotation.y = -Math.PI / 2; car.add(g.obj); let s = 0, l = 9;
  g.pose("vozik", 1);
  return { obj: g.obj, headless: g.headless, dispose() { g.sk.dispose() }, steer(v) { s = Math.max(-1, Math.min(1, v)); if (Math.abs(s - l) > .004) { l = s; g.pose("vozik", 1 + s) } } };
}

// hráč pri loptičke. o: { scene, camera, sun (smer k slnku), g(x,y) výška zeme, lo }
// tick(dt, st): st = { x, y, aim, club: driver|iron|wedge|putter, clip, mode, pull (0..1 alebo null) }; hit(p, cb): švih, cb() presne pri náraze palice do loptičky
export function makePlayer(THREE, G, o) {
  const P = makeGolfer(THREE, G, { lo: o.lo, shadow: true, scene: o.scene }), BL = G.ball, TOP = 1.62; P.obj.visible = false; o.scene.add(P.obj);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), V = new THREE.Vector3();
  const EYE = new THREE.Vector3(), HB = P.bones.find(b => b.name === "head"); let clip = "svih", ph = "addr", t = 0, k = 0, kT = 0, cb = null, wait = 0, key = "", first = true;
  const lerp = (A, B, x) => { let i = 0; while (i < A.length - 2 && x > A[i + 1]) i++; return B[i] + (B[i + 1] - B[i]) * Math.max(0, Math.min(1, (x - A[i]) / (A[i + 1] - A[i]))) };
  const T0 = () => BL.rel[clip][0][0], IMP = () => BL[clip + "T"];
  const frac = p => Math.min(1, Math.pow(Math.max(0, p), clip === "pat" ? .6 : .8));
  function place(x, y, a) { const K = [x, y, a, clip].map(v => typeof v === "number" ? v.toFixed(4) : v).join(); if (K === key) return; key = K;
    const b = BL[clip], dx = Math.sin(a), dy = Math.cos(a), rx = dy, ry = -dx, h = (f, r) => o.g(x + dx * f + rx * r, y + dy * f + ry * r), h0 = h(0, 0);   // f = k cieľu, r = vpravo od smeru (golfista stojí vľavo)
    const sf = Math.max(-.16, Math.min(.16, (h(-b[0] + .5, -b[2]) - h(-b[0] - .5, -b[2])) / 1)), sr = Math.max(-.16, Math.min(.16, (h0 - h(0, -b[2] - .1)) / (b[2] + .1)));   // sklon zeme pod nohami a k loptičke (najviac ~9°)
    X.set(dx, sf, -dy).normalize(); V.set(rx, sr, -ry); Y.crossVectors(V, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); P.obj.quaternion.setFromRotationMatrix(M);
    O.set(x, h0, -y); P.obj.position.copy(O).addScaledVector(X, -b[0]).addScaledVector(Z, -b[2]);
    const f = [[.12, .2], [.12, -.2]].map(([z, s]) => { V.set(s, 0, z).applyQuaternion(P.obj.quaternion).add(P.obj.position); return o.g(V.x, -V.z) - V.y }), res = (f[0] + f[1]) / 2; P.obj.position.y += Math.max(-.1, Math.min(.1, res)) * .7 }
  return {
    P, eye: () => EYE, get busy() { return !!cb }, get phase() { return ph }, info: () => ({ ph, clip, t, k, kT, vis: P.obj.visible, pos: P.obj.position.toArray() }),
    hide() { P.obj.visible = false; P.shadow(false); key = "" },
    hit(p, f) { kT = Math.max(.12, frac(p)); cb = f; wait = 0; ph = "back" },
    tick(dt, st) {
      if (st.mode === "ride") { this.hide(); return }
      if (st.mode === "aim" || st.mode === "swing" && ph === "addr") {
        if (ph !== "addr" || clip !== st.clip) { ph = "addr"; k = kT = 0; cb = null; if (clip !== st.clip) key = ""; clip = st.clip }
        P.setClub(st.club); place(st.x, st.y, st.aim);
        kT = st.pull == null ? 0 : frac(st.pull) }
      if (ph === "addr") { k += (kT - k) * (1 - Math.exp(-dt * (st.pull == null ? 5 : 11))); t = T0() + k * (TOP - T0()); P.pose(clip, t, dt);
        if (k < .03) { P.obj.updateMatrixWorld(); EYE.set(0, .07, .1).applyMatrix4(HB.matrixWorld).applyMatrix4(P.obj.matrixWorld) } }
      else if (ph === "back") { wait += dt; k = Math.min(kT, Math.max(k, k + dt * (clip === "pat" ? 2 : 2.6))); if (k > kT) k = kT;   // rýchle potiahnutie / TV: nápriah sa ešte dokončí
        if (k >= kT - .02) { P.blend(.07); ph = "down"; t = lerp(BL.rel[clip][0], BL.rel[clip][1], T0() + k * (TOP - T0())) } else t = T0() + k * (TOP - T0()); P.pose(clip, t, dt) }
      else if (ph === "down") { t += dt; P.pose(clip, Math.min(t, G.clips[clip].dur - .02), dt); if (cb && t >= IMP()) { const f = cb; cb = null; f() } }
      // kamera príliš blízko postavy (let cez ňu, detail jamky) → skryť
      const c = o.camera.position, q = P.obj.position, near = Math.hypot(c.x - q.x, c.z - q.z) < .85 && c.y < q.y + 2.3; const fp = st.fp === 2 && Math.hypot(c.x - EYE.x, c.y - EYE.y, c.z - EYE.z) < .3; P.headless(fp); P.obj.visible = fp || !near && !st.fp;   // z prvej osoby: vidno len ruky, telo a palicu
      P.shadow(st.sun !== false, o.sun, V.set(0, 1, 0).applyQuaternion(P.obj.quaternion), O.copy(q).addScaledVector(V, .025)) } };
}
