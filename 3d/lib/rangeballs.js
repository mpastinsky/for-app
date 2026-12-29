// v350 (Martin 11.12.): dávkovač loptičiek na driving range – keď doň narazí vozík alebo ho trafí loptička,
// zospodu spod klapky výpustu vypadne zopár loptičiek (3–6 podľa sily nárazu). Skutočná veľkosť (Ø 4,27 cm),
// fyzika: gravitácia, odraz od zeme (e ≈ 0,45), trenie/valivý odpor trávy, sklon terénu, odraz od skrinky stroja.
// Loptičky potom ostanú ležať (max MAX, najstaršie zmiznú). Spoločné pre prehľad (ihrisko.html) aj hru jamky (index.html).
// hut = skupina z buildRangeHut (userData.spout/spoutDir/box), ground(x,z) = výška povrchu vo svete (three: y hore).
export function makeBallSpill({ THREE, scene, hut, ground, R = .02135, MAX = 48, cool = 1500 }) {
  const geo = new THREE.SphereGeometry(R, 10, 8), mat = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: .45 });
  const IM = new THREE.InstancedMesh(geo, mat, MAX); IM.count = 0; IM.frustumCulled = false; IM.castShadow = true; scene.add(IM);
  const B = [], Q = [], m4 = new THREE.Matrix4(), v = new THREE.Vector3(), inv = new THREE.Matrix4();
  let lastT = -1e9, qT = 0, dirty = false;
  const box = hut.userData.box;   // lokálne kvádre stroja [[x0,x1,y0,y1,z0,z1],...]
  const sp = () => { hut.updateMatrixWorld(true); const p = hut.localToWorld(v.set(...hut.userData.spout)).clone(), d = hut.userData.spoutDir, q = new THREE.Vector3(...d).transformDirection(hut.matrixWorld), s = new THREE.Vector3(...hut.userData.spoutSide).transformDirection(hut.matrixWorld); return { p, q, s } };
  // náraz (s krátkym cooldownom), počet loptičiek podľa sily
  function hit(speed = 3) {
    const now = performance.now(); if (speed < 1 || now - lastT < cool) return 0; lastT = now;
    const n = Math.max(3, Math.min(6, 3 + Math.floor(Math.random() * 2) + Math.floor(Math.max(0, speed - 3) / 4)));
    for (let k = 0; k < n; k++) Q.push(k * (.12 + Math.random() * .1)); qT = 0; return n }
  function spawn() {
    const { p, q, s } = sp(), sd = (Math.random() - .5) * .14, out = .5 + Math.random() * .9, lat = (Math.random() - .5) * .6;
    const b = { p: p.clone().addScaledVector(s, sd), v: q.clone().multiplyScalar(out).addScaledVector(s, lat), rest: false, rot: new THREE.Quaternion(), w: new THREE.Vector3() };
    if (hut.userData.drop) { b.v.multiplyScalar(.6); b.v.addScaledVector(s, (Math.random() - .5) * .5); b.v.y = -.2 } else b.v.y += .2 + Math.random() * .4;   // v633: loptičky padajú zospodu spod klapky
    B.push(b); if (B.length > MAX) B.shift(); dirty = true }
  const n3 = new THREE.Vector3(), lp = new THREE.Vector3();
  function hutPush(b) {   // loptička v skrinke stroja → vytlačiť von najkratšou stenou (a odraziť)
    if (!box) return; inv.copy(hut.matrixWorld).invert(); lp.copy(b.p).applyMatrix4(inv);
    for (const [x0, x1, y0, y1, z0, z1] of box) {
      if (lp.x < x0 - R || lp.x > x1 + R || lp.y < y0 - R || lp.y > y1 + R || lp.z < z0 - R || lp.z > z1 + R) continue;
      const c = [[lp.x - (x0 - R), -1, 0, 0], [(x1 + R) - lp.x, 1, 0, 0], [(y1 + R) - lp.y, 0, 1, 0], [lp.z - (z0 - R), 0, 0, -1], [(z1 + R) - lp.z, 0, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      lp.x += c[1] * c[0]; lp.y += c[2] * c[0]; lp.z += c[3] * c[0]; b.p.copy(lp.applyMatrix4(hut.matrixWorld));
      n3.set(c[1], c[2], c[3]).transformDirection(hut.matrixWorld); const vn = b.v.dot(n3); if (vn < 0) b.v.addScaledVector(n3, vn < -.3 ? -1.5 * vn : -vn) }   // pomaly opretá o stenu: bez odskoku
  }
  function step(b, dt) {
    b.v.y -= 9.81 * dt; b.p.addScaledVector(b.v, dt); hutPush(b);
    const g = ground(b.p.x, b.p.z) + R;
    if (b.p.y <= g || (b.p.y < g + .012 && b.v.y < .3)) { b.p.y = g;   // pri kotúľaní dolu svahom drží kontakt so zemou (inak by „letela“ bez trenia)
      const e = .4, h = .25, gx = (ground(b.p.x + h, b.p.z) - ground(b.p.x - h, b.p.z)) / (2 * h), gz = (ground(b.p.x, b.p.z + h) - ground(b.p.x, b.p.z - h)) / (2 * h);
      b.sl = Math.hypot(gx, gz); n3.set(-gx, 1, -gz).normalize(); const vn = b.v.dot(n3);
      if (vn < -.35) { b.v.addScaledVector(n3, -(1 + e) * vn); b.v.multiplyScalar(.8) }   // odskok (tráva tlmí)
      else { b.v.addScaledVector(n3, -vn);   // kotúľanie: zložka gravitácie pozdĺž svahu (z priemetu) + valivý odpor trávy
        const s = Math.hypot(b.v.x, b.v.z), dec = 2.6 * dt; if (s <= dec) { b.v.set(0, 0, 0) } else { b.v.x *= 1 - dec / s; b.v.z *= 1 - dec / s } } }
    const s = Math.hypot(b.v.x, b.v.z); b.slow = s < .06 && b.p.y < g + .005 ? (b.slow || 0) + dt : 0; if (b.slow > .4) { b.rest = true; b.v.set(0, 0, 0) }   // zastala (aj opretá o stroj)
    if (s > 1e-3) { b.w.set(b.v.z, 0, -b.v.x).normalize(); b.rot.premultiply(new THREE.Quaternion().setFromAxisAngle(b.w, s * dt / R)) }
  }
  // v633: loptičky do seba narážajú (rovnaká hmotnosť, e = .7), neprekrývajú sa
  function bump(b) { for (const c of B) { if (c === b) continue; n3.subVectors(c.p, b.p); let d = n3.length(); if (d >= 2 * R) continue; if (d < 1e-5) { n3.set(Math.random() - .5, 0, Math.random() - .5); d = 1e-5 } n3.normalize(); if (Math.abs(n3.x) + Math.abs(n3.z) < .05) n3.set(Math.random() - .5, n3.y, Math.random() - .5).normalize();
      const o = (2 * R - d) / 2, vn = b.v.dot(n3) - c.v.dot(n3); b.p.addScaledVector(n3, -o); c.p.addScaledVector(n3, o); if (vn > 0) { b.v.addScaledVector(n3, -.85 * vn); c.v.addScaledVector(n3, .85 * vn) } if (c.rest && (vn > .02 || o > .0005)) { c.rest = false; c.slow = 0 } } }
  function tick(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, .05);
    if (Q.length) { qT += dt; while (Q.length && Q[0] <= qT) { Q.shift(); spawn() } }
    let any = false; for (const b of B) if (!b.rest) { any = true; for (let k = 0; k < 4; k++) { step(b, dt / 4); bump(b) } }
    if (!any && !dirty) return; dirty = false;
    B.forEach((b, i) => { m4.compose(b.p, b.rot, v.set(1, 1, 1)); IM.setMatrixAt(i, m4) }); IM.count = B.length; IM.instanceMatrix.needsUpdate = true;
  }
  // bod (svet) v skrinke stroja s okrajom pad – pre jednoduché testy
  function inside(p, pad = 0) { if (!box) return false; inv.copy(hut.matrixWorld).invert(); lp.copy(p).applyMatrix4(inv); return box.some(([x0, x1, y0, y1, z0, z1]) => lp.x > x0 - pad && lp.x < x1 + pad && lp.y > y0 - pad && lp.y < y1 + pad && lp.z > z0 - pad && lp.z < z1 + pad) }
  return { hit, tick, inside, balls: B, mesh: IM, dispose: () => { scene.remove(IM); geo.dispose(); mat.dispose() } };
}
