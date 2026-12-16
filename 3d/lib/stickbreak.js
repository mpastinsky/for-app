// v352 (Martin 11.12.): vozík vie zlomiť každú vlajkovú tyčku na ihrisku (prehľad ihrisko.html aj ostatné jamky v hre index.html).
// Rýchly vozík (> 1,4 m/s) tyčku zlomí: zubatý pahýľ ostane zapichnutý, horná časť so zástavou spadne v smere jazdy (kyvadlo okolo lomu,
// pri dopade jemne odskočí) a ostane ležať. Pomalý vozík tyčku nezlomí – vytlačí ju z jamky a spadne celá.
// Ležiacu tyčku vozík odtlačí. Zlomené tyčky sa pamätajú v relácii (sessionStorage for.brk) – ostanú zlomené aj po prechode prehľad ↔ hra.
// Súradnice: svet three (x = východ, y = hore, z = −sever), vozík posiela pózu {e, n, th, v, dt, hL, hW} v rovnakých e/n ako svet (x, −z).
const KEY = "for.brk";
export const brkLoad = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || "{}") } catch (_) { return {} } };
export const brkSave = (id, v) => { try { const S = brkLoad(); S[id] = v; sessionStorage.setItem(KEY, JSON.stringify(S)) } catch (_) { } };
// zubatý lom na konci valca (top = horný koniec, sg = smer zubov)
const uvFix = (g, h, uvL) => { const U = g.attributes.uv; if (uvL && U) { for (let i = 0; i < U.count; i++) U.setY(i, U.getY(i) * h / uvL); U.needsUpdate = true } return g };   // pruhy na tyčke v pôvodnej mierke
export function jagCyl(THREE, r, h, top, seg = 10, uvL = 0) {
  const g = uvFix(new THREE.CylinderGeometry(r, r, h, seg, 1).translate(0, h / 2, 0), h, uvL), P = g.attributes.position, y0 = top ? h : 0, sg = top ? 1 : -1, k = Math.max(r, .0095) / .0095;
  for (let i = 0; i < P.count; i++) { if (Math.abs(P.getY(i) - y0) > 1e-4) continue; const x = P.getX(i), z = P.getZ(i), c = Math.hypot(x, z) < 1e-5;
    P.setY(i, y0 + sg * k * (.012 + x / r * .009 + (c ? .006 : (Math.sin(Math.atan2(z, x) * 5 + 1) * .5 + .5) * .016))) }
  P.needsUpdate = true; g.computeVertexNormals(); return g;
}
export function makeStickBreaker({ THREE, scene, ground, minV = 1.4, lift = 0 }) {   // lift: o koľko vyššie leží celá vytlačená tyčka (prehľad má zem kreslenú nad výškovou sieťou)
  const L = [], Y = new THREE.Vector3(0, 1, 0), stored = brkLoad();
  // s = { id, x, z (svet), g (výška povrchu pri tyčke), bot (spodok tyčky vo svete, napr. dno jamky), top (vrch tyčky), r, mat,
  //       flag: Mesh zástavy (existujúci – pripojí sa k padajúcej časti) alebo farba (vytvorí sa nová zástava .75×.5),
  //       hide(): skryje pôvodnú tyčku (a zástavu), stub(mesh): napr. kreslenie pahýľa aj vnútri jamky }
  function add(s) { s.st = 0; L.push(s); const v = s.id && stored[s.id]; if (v) brk(s, v[0], v[1], v[2] ? 0 : 9, true); return s }
  function brk(s, dx, dn, sp, instant) {
    if (s.st) return; s.st = 1; if (!instant && window.SFX) SFX.snap(); const whole = sp < minV, gL = s.g, yB = whole ? s.bot : gL + .26, Lt = s.top - yB, D = Math.hypot(dx, dn) || 1;
    const d = new THREE.Vector3(dx / D, 0, -dn / D), ax = new THREE.Vector3().crossVectors(Y, d).normalize();
    if (!whole) { const hs = yB - s.bot, st = new THREE.Mesh(jagCyl(THREE, s.r, hs, true, 10, s.uvL), s.mat); st.position.set(s.x, s.bot, s.z); st.rotation.y = Math.random() * 6; scene.add(st); s.stubM = st; if (s.stub) s.stub(st) }
    const pv = new THREE.Group(); pv.position.set(s.x, whole ? gL + lift : yB, s.z); scene.add(pv);
    const tp = new THREE.Mesh(whole ? uvFix(new THREE.CylinderGeometry(s.r, s.r, Lt, 10).translate(0, Lt / 2, 0), Lt, s.uvL) : jagCyl(THREE, s.r, Lt, false, 10, s.uvL), s.mat); tp.position.y = whole ? yB - gL : .02; pv.add(tp);
    let fm = s.flag; if (!fm || !fm.isMesh) { fm = new THREE.Mesh(new THREE.PlaneGeometry(.75, .5).translate(.375, 0, 0), new THREE.MeshLambertMaterial({ color: s.flag ?? 0xd8262a, side: THREE.DoubleSide })); scene.add(fm) }
    // zástava leží naplocho: jej vlajúci okraj kolmo na smer pádu (v smere osi otáčania)
    const sd = Math.random() < .5 ? 1 : -1; fm.rotation.set(0, Math.atan2(-ax.z * sd, ax.x * sd), 0); fm.position.set(s.x, s.top - .06 - .25, s.z);
    pv.updateMatrixWorld(true); pv.attach(fm); if (s.hide) s.hide();
    const hB = Math.max(.05, (whole ? 0 : yB - gL - lift) + s.r), Lp = whole ? s.top - gL : Lt;
    s.B = { pv, d, ax, Lp, hB, a: 0, w: instant ? 0 : Math.min(5, (whole ? .4 : 1.2) + sp * .35), aE: Math.acos(-hB / Lp) - .03, done: 0 };
    if (instant) fin(s); else brkSave(s.id, [dx, dn, whole ? 1 : 0]);
  }
  function fin(s) { const B = s.B; B.a = B.aE; B.done = 1; B.pv.quaternion.setFromAxisAngle(B.ax, B.a) }
  // ležiaca časť ako úsečka (e, n) – pre odtlačenie vozíkom
  function seg(s) { const B = s.B, h = B.Lp * Math.sin(B.aE), p = B.pv.position; return [p.x, -p.z, p.x + B.d.x * h, -p.z - B.d.z * h] }
  function push(s, P) {
    const sg = seg(s), c = Math.cos(P.th), sn = Math.sin(P.th); let best = null;
    for (let k = 0; k <= 4; k++) { const u = k / 4, x = sg[0] + (sg[2] - sg[0]) * u, y = sg[1] + (sg[3] - sg[1]) * u, rx = x - P.e, ry = y - P.n, a = rx * c + ry * sn, b = -rx * sn + ry * c, hL = P.hL + .05, hW = P.hW + .03;
      if (Math.abs(a) >= hL || Math.abs(b) >= hW) continue; const dA = hL - Math.abs(a), dB = hW - Math.abs(b), m = Math.min(dA, dB);
      if (!best || m > best.m) best = dB < dA ? { m, px: -sn * Math.sign(b || 1) * dB, py: c * Math.sign(b || 1) * dB } : { m, px: c * Math.sign(a || 1) * dA, py: sn * Math.sign(a || 1) * dA } }
    if (!best) return; const B = s.B, x0 = sg[0] + best.px, y0 = sg[1] + best.py; let ex = sg[2] - sg[0], ey = sg[3] - sg[1];
    if (best.m > .02) { const w = (P.w || 0) * .5 * (P.dt || 0), cw = Math.cos(w), sw = Math.sin(w); [ex, ey] = [ex * cw - ey * sw, ex * sw + ey * cw] }
    // po odtlačení leží celá naplocho na zemi (pahýľ ostáva, kde bol)
    const l = Math.hypot(ex, ey) || 1; B.d.set(ex / l, 0, -ey / l); B.ax.crossVectors(Y, B.d).normalize(); B.Lp = Math.max(B.Lp, l); B.aE = Math.PI / 2; B.a = B.aE;
    B.pv.position.set(x0, ground(x0, y0) + s.r + lift + .003, -y0); B.pv.quaternion.setFromAxisAngle(B.ax, B.a);
  }
  // volať z o.onTick vozíka: P = {e, n, th, v, w, dt, hL, hW}; cb(zlomená?, tyčka) pri náraze
  function cart(P, cb) {
    const c = Math.cos(P.th), sn = Math.sin(P.th);
    for (const s of L) {
      if (s.st) { if (s.B.done) push(s, P); continue }
      const rx = s.x - P.e, ry = -s.z - P.n, a = rx * c + ry * sn, b = -rx * sn + ry * c;
      if (Math.abs(a) < P.hL + .05 && Math.abs(b) < P.hW + .03 && Math.abs(P.v) > .3) { const g = P.v < 0 ? -1 : 1; brk(s, c * g, sn * g, Math.abs(P.v)); if (s.onBreak) s.onBreak(Math.abs(P.v) >= minV, s); if (cb) cb(Math.abs(P.v) >= minV, s) }
    }
  }
  function tick(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, .05);
    for (const s of L) { const B = s.B; if (!B || B.done) continue;
      B.w += 9.81 / 1.2 * Math.sin(Math.max(.05, B.a)) * dt; B.a += B.w * dt;
      if (B.a >= B.aE) { B.a = B.aE; if (B.w > 1.5) B.w = -B.w * .18; else B.done = 1 }   // padá ako tyč okolo lomu, pri dopade jemne odskočí a ľahne
      B.pv.quaternion.setFromAxisAngle(B.ax, B.a) }
  }
  return { add, cart, tick, list: L, brk };
}
