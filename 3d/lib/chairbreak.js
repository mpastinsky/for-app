// v358 (Martin 11.12.): ratanové stoličky na terase pri klubovni (lib/clubhouse.js, table()) sa dajú vozíkom alebo loptičkou
// prevrátiť a rozbiť – podobne ako tabule vzdialeností (lib/rangesigns.js) a vlajkové tyčky (lib/stickbreak.js).
//  • slabý náraz (vozík pomaly, loptička slabo) = stolička sa zakníše a vozík ju trochu odsunie
//  • stredný náraz = stolička sa prevráti cez hranu nôh v smere nárazu (tuhé teleso: φ'' = g·d·sin φ / (d² + k²)), dopadne, odskočí a ostane ležať
//  • silný náraz = stolička sa rozpadne: sedák, operadlo a nohy odletia (balistika + rotácia), odrážajú sa od zeme a ostanú ležať naplocho
// Prevrátená / rozbitá stolička už nie je prekážka (userData.noColl – vozík ide cez, loptička ju v hre preletí).
// Spoločné pre prehľad (ihrisko.html, vozík) aj hru jamky (index.html, vozík + loptička). Súradnice = svet three (y hore).
// ground(x, z) = výška povrchu; podlaha terasy sa dopočíta ako ground + rozdiel zistený pri stoličke v čase nárazu.
export function makeChairBreak({ THREE, scene, ground }) {
  const A = [], Y = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion();
  const chairOf = o => { for (let q = o; q; q = q.parent) if (q.userData && q.userData.chair) return q; return null };
  const LIM = { cart: [.7, 2.6], ball: [7, 20] };   // m/s: [prevrátenie, rozbitie]; vozík 2,6 m/s ≈ 9 km/h, loptička 20 m/s ≈ 72 km/h
  const noColl = g => g.traverse(o => { if (o.isMesh) o.userData.noColl = true });
  function base(cg) { cg.updateWorldMatrix(true, false); const p = new THREE.Vector3().setFromMatrixPosition(cg.matrixWorld); return { p, off: p.y - ground(p.x, p.z) } }
  // smer nárazu vo vodorovnej rovine (bez smeru = náhodný)
  const hdir = d => { const r = d && d.lengthSq() > 1e-8 ? d.clone().setY(0) : new THREE.Vector3(Math.random() - .5, 0, Math.random() - .5); return r.lengthSq() > 1e-8 ? r.normalize() : new THREE.Vector3(1, 0, 0) };
  // hit: 0 = len zakníšanie, 1 = prevrátená, 2 = rozbitá
  function hit(obj, speed, dir, kind = "cart") {
    const cg = chairOf(obj); if (!cg || cg.userData.broken) return 0;
    const [L1, L2] = LIM[kind] || LIM.cart, d = hdir(dir);
    if (cg.userData.down) {   // ležiacu stoličku silný vozík ešte rozbije, inak nič
      if (kind === "cart" && speed >= L2 && cg.userData.down.rest) { smash(cg, speed, d, kind); return 2 } return 0 }
    if (speed < L1) { wobble(cg, speed, d, kind); return 0 }
    for (let i = A.length - 1; i >= 0; i--) if (A[i].cg === cg) { if (A[i].wob) A[i].cg.quaternion.copy(A[i].q0); A.splice(i, 1) }
    noColl(cg);
    if (speed >= L2) smash(cg, speed, d, kind); else tip(cg, speed, d, kind);
    return cg.userData.broken ? 2 : 1;
  }
  function wobble(cg, speed, d, kind) {
    const W = A.find(a => a.cg === cg && a.wob), q0 = W ? W.q0 : cg.quaternion.clone();
    // os kývania v lokálnych súradniciach stoličky (kolmo na smer nárazu)
    if (W) cg.quaternion.copy(q0); const ax = v1.crossVectors(Y, d).normalize().applyQuaternion(cg.getWorldQuaternion(q1).invert());
    const a = Math.min(.22, kind === "ball" ? .03 + speed * .012 : .06 + speed * .2);
    if (kind === "cart") { const pv = d.clone().multiplyScalar(.12 + speed * .15); cg.parent.updateWorldMatrix(true, false); const wp = new THREE.Vector3().setFromMatrixPosition(cg.matrixWorld).add(pv); cg.position.copy(cg.parent.worldToLocal(wp)) }   // vozík ju odsunie
    if (W) { W.a = Math.max(W.a * Math.exp(-3 * W.t), a); W.t = 0; W.ax.copy(ax) } else A.push({ cg, wob: true, q0, ax: ax.clone(), a, t: 0 });
  }
  function tip(cg, speed, d, kind) {
    const { p, off } = base(cg), piv = new THREE.Group(); piv.position.copy(p).addScaledVector(d, .27); scene.add(piv); piv.updateMatrixWorld(true); piv.attach(cg);
    const ax = new THREE.Vector3().crossVectors(Y, d).normalize();
    const om = kind === "ball" ? .6 + speed * .05 : Math.min(4, .9 + speed * .9);
    cg.userData.down = { rest: false };
    A.push({ cg, piv, ax, d, off, phi: 0, om, sl: kind === "cart" ? Math.min(1.2, speed * .35) : .1, end: 1.42 + Math.random() * .14, bounces: 0, t: 0, yaw: (Math.random() - .5) * .4 });
  }
  function smash(cg, speed, d, kind) {
    if (window.SFX) SFX.chairBreak(kind === "ball" ? speed * .2 : speed);   // v566: zvuk rozbitia (loptička 20 m/s ≈ vozík 4 m/s)
    for (let i = A.length - 1; i >= 0; i--) if (A[i].cg === cg) A.splice(i, 1);
    cg.userData.broken = true; if (!cg.userData.down) cg.userData.down = { rest: true };
    const { off } = base(cg), parts = []; cg.traverse(o => { if (o.isMesh) parts.push(o) });
    const vs = kind === "ball" ? .1 + speed * .06 : .7 + speed * .75, up = kind === "ball" ? .8 : 1.2 + speed * .35;
    for (const m of parts) { if (m.userData.chairProxy) { m.parent.remove(m); continue }
      scene.attach(m); m.userData.noColl = true; m.castShadow = true;
      const g = m.geometry.parameters || {}, hx = (g.width || .1) / 2, hy = (g.height || .1) / 2, hz = (g.depth || .1) / 2, leg = hy > hx * 3;
      const sp = vs * (leg ? 1.1 + Math.random() * .5 : .7 + Math.random() * .4);
      const v = d.clone().multiplyScalar(sp).add(new THREE.Vector3((Math.random() - .5) * vs * .6, up * (.6 + Math.random() * .7), (Math.random() - .5) * vs * .6));
      const w = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(leg ? 22 : 9);
      A.push({ part: m, v, w, off, h: [hx, hy, hz], rest: false, t: 0, n: 0 }) }
    if (cg.parent) cg.parent.remove(cg);
  }
  // najnižší roh kvádra (svet) – na dopad dielu
  const C8 = [...Array(8)].map(() => new THREE.Vector3());
  function low(m, h) { m.updateMatrixWorld(true); let mn = 1e9, i = 0; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const c = C8[i++].set(sx * h[0], sy * h[1], sz * h[2]).applyMatrix4(m.matrixWorld); mn = Math.min(mn, c.y - ground(c.x, c.z)) } return mn }
  function flat(a) {   // dosadne naplocho: lokálna os najbližšia zvislici → presne zvislá
    const m = a.part; let best = null, bd = -1; for (const ax of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { v1.fromArray(ax).applyQuaternion(m.quaternion); const dd = Math.abs(v1.y); if (dd > bd) { bd = dd; best = v1.clone() } }
    q1.setFromUnitVectors(best.y > 0 ? best : best.negate(), Y); m.quaternion.premultiply(q1); m.position.y -= low(m, a.h) - a.off - .003 }
  function tick(dt) {
    if (!A.length || !(dt > 0)) return;
    for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; a.t += dt;
      if (a.wob) { const e = Math.exp(-3.4 * a.t); a.cg.quaternion.copy(a.q0).multiply(q1.setFromAxisAngle(a.ax, a.a * e * Math.sin(a.t * 13))); if (e < .02) { a.cg.quaternion.copy(a.q0); A.splice(i, 1) } continue }
      if (a.piv) {   // prevrátenie okolo hrany nôh
        const n = 3, h = dt / n, d0 = .47, k2 = .06;
        for (let k = 0; k < n; k++) { a.om += 9.81 * d0 * Math.sin(Math.max(.03, a.phi)) / (d0 * d0 + k2) * h; a.phi += a.om * h;
          if (a.phi >= a.end) { a.bounces++; if (a.om > 1.2 && a.bounces < 3) { a.phi = a.end; a.om = -a.om * .28 } else { a.phi = a.end; a.om = 0; a.done = true; break } }
          if (a.phi < 0) { a.phi = 0; a.om = Math.abs(a.om) * .3 } }
        const s = Math.max(0, a.sl * (1 - a.t * 1.6)); a.piv.position.addScaledVector(a.d, s * dt);
        a.piv.position.y = ground(a.piv.position.x, a.piv.position.z) + a.off;
        a.piv.quaternion.setFromAxisAngle(a.ax, a.phi).premultiply(q1.setFromAxisAngle(Y, a.yaw * Math.min(1, a.phi)));
        if (a.done) { a.cg.userData.down.rest = true; A.splice(i, 1) } continue }
      if (a.part && !a.rest) {   // diel rozbitej stoličky
        const m = a.part, n = 2, h = dt / n;
        for (let k = 0; k < n; k++) { a.v.y -= 9.81 * h; m.position.addScaledVector(a.v, h); const wl = a.w.length(); if (wl > 1e-4) m.quaternion.premultiply(q1.setFromAxisAngle(v2.copy(a.w).divideScalar(wl), wl * h));
          const lo = low(m, a.h) - a.off; if (lo < 0) { m.position.y -= lo; if (a.v.y < 0) a.v.y = -a.v.y * .3; a.v.x *= .62; a.v.z *= .62; a.w.multiplyScalar(.55); a.n++ } }
        if (a.n && a.v.length() < .35 && a.w.length() < 1.5 || a.t > 6) { a.rest = true; flat(a); A.splice(i, 1) } } }
  }
  return { hit, tick, chairOf, active: () => A.length, dbg: () => A.map(a => ({ wob: !!a.wob, tip: !!a.piv, phi: a.phi, part: !!a.part, t: a.t })) };
}
