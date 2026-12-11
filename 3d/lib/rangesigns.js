// v351 (Martin 11.12.): tabule vzdialeností na driving range (50/100/150/200, lib/areal.js buildRangeSigns) sa po náraze
// zlomia. Slabý náraz (vozík pomaly, loptička slabšie) = tabuľa sa len zatrasie na stĺpikoch. Silný náraz = oba stĺpiky
// sa nalomia tesne nad zemou (ostanú pahýle), horná časť (doska + zvyšok stĺpikov) sa prevráti v smere nárazu ako tuhé
// teleso okolo miesta zlomu (gravitácia: φ'' = g·d·sin φ / (d² + k²)), zlomené konce skĺznu z pahýľov, doska dopadne
// na zem, slabo odskočí a ostane ležať. Zlomená tabuľa už nie je prekážka (userData.noColl – vozík aj loptička idú cez).
// Spoločné pre prehľad (ihrisko.html, vozík) aj hru jamky (index.html, vozík + loptička).
// ground(x,z) = výška povrchu vo svete (three: y hore). hit(objekt, rýchlosť m/s, smer vo svete (Vector3), "cart"|"ball").
export function makeSignBreak({ THREE, ground, onChange }) {
  const A = [], inv = new THREE.Matrix4(), p = new THREE.Vector3();
  const signOf = o => { for (let q = o; q; q = q.parent) if (q.userData && q.userData.rangeSign) return q; return null };
  const BREAK = { cart: 2.5, ball: 16 };   // m/s: vozík ~9 km/h, loptička ~58 km/h (slabší chip len zatrasie)
  function body(g) {   // obsah tabule do vnútornej skupiny (kývanie okolo päty, os = šírka tabule)
    if (g.userData.w) return g.userData.w; const w = new THREE.Group(); for (const c of [...g.children]) w.add(c); g.add(w); g.userData.w = w; return w }
  function hit(obj, speed, dir, kind = "cart") {
    const g = signOf(obj); if (!g || g.userData.broken) return false;
    g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    const dl = dir && dir.lengthSq() > 1e-8 ? dir.clone().setY(0).normalize().transformDirection(inv) : new THREE.Vector3(0, 0, 0);
    const s = Math.abs(dl.z) > .05 ? Math.sign(dl.z) : (Math.random() < .5 ? -1 : 1), w = body(g);
    if (speed < BREAK[kind]) {   // len zatrasenie (tlmený kmit), väčšie pri silnejšom náraze
      const a = Math.min(.14, kind === "ball" ? .01 + speed * .004 : .03 + speed * .03);
      const W = A.find(x => x.g === g && x.wob); if (W) { W.a = Math.max(W.a * Math.exp(-3 * W.t), a) * s; W.t = 0 } else A.push({ g, w, wob: true, a: a * s, t: 0 });
      return false }
    // --- zlom
    for (let i = A.length - 1; i >= 0; i--) if (A[i].g === g) A.splice(i, 1);
    w.rotation.set(0, 0, 0); g.userData.broken = true;
    const board = w.children.find(c => c.userData.board), posts = w.children.filter(c => c.userData.post);
    if (!board) return false;
    g.traverse(o => { if (o.isMesh) o.userData.noColl = true });
    const by = board.position.y, bh = board.geometry.parameters.height, bw = board.geometry.parameters.width, pt = posts.length ? posts[0].position.y + posts[0].geometry.parameters.height / 2 : by - bh / 2 + .05;
    const pr = posts.length ? posts[0].geometry.parameters.radiusTop : .07, pz = posts.length ? posts[0].position.z : -.08, mat = posts.length ? posts[0].material : board.material[0];
    const hp = .1 + Math.random() * .2, T = new THREE.Group(); T.position.set(0, hp, pz); w.add(T);
    for (const P of posts) { const hb = Math.max(.05, hp + (Math.random() - .5) * .08), x = P.position.x;   // každý stĺpik praskne trochu inde
      const st = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 1.05, hb + .05, 6), mat); st.position.set(x, (hb - .05) / 2, pz); st.rotation.z = (Math.random() - .5) * .06; st.castShadow = true; st.userData.noColl = true; w.add(st);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(pr * .9, .06, 6), mat); tip.position.set(x + (Math.random() - .5) * .02, hb + .025, pz); tip.rotation.set((Math.random() - .5) * .5, 0, (Math.random() - .5) * .5); tip.userData.noColl = true; w.add(tip);   // zubatý lom
      const L = pt - hb, up = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, L, 6), mat); up.position.set(x, hb + L / 2 - hp, 0); up.castShadow = true; up.userData.noColl = true; T.add(up);
      w.remove(P) }
    w.remove(board); board.position.set(0, by - hp, board.position.z - pz); T.add(board);
    // tuhé teleso: ťažisko hlavne v doske, k² ≈ (výška² + hrúbka²)/12 dosky
    const d = .85 * (by - hp) + .15 * ((pt - hp) / 2), k2 = (bh * bh) / 12 * .85;
    const om = kind === "ball" ? .25 + speed * .012 : Math.min(2.4, .3 + speed * .3);
    // body na kontrolu dopadu (rohy dosky + horné konce stĺpikov), v súradniciach T
    const z0 = board.position.z, y0 = by - hp - bh / 2, y1 = by - hp + bh / 2, hx = bw / 2, chk = [];
    for (const x of [-hx, hx]) for (const y of [y0, y1]) for (const z of [z0 - .05, z0 + .05]) chk.push(new THREE.Vector3(x, y, z));
    for (const P of posts) chk.push(new THREE.Vector3(P.position.x, 0, 0));
    A.push({ g, w, T, s, phi: 0, om, d, k2, hp, pz, chk, yaw: (Math.random() - .5) * .5, roll: (Math.random() - .5) * .25, rest: false, t: 0, bounces: 0 });
    if (onChange) onChange(); return true }
  function clearance(a) { a.T.updateMatrixWorld(true); let m = 1e9; for (const c of a.chk) { p.copy(c).applyMatrix4(a.T.matrixWorld); m = Math.min(m, p.y - ground(p.x, p.z)) } return m }
  function pose(a) { const c = Math.cos(a.phi), k = Math.min(1, a.phi / 1.5);
    a.T.position.y = .07 + (a.hp - .07) * Math.max(0, c);           // zlomené konce skĺznu z pahýľov
    a.T.position.z = a.pz - a.s * .3 * (1 - c);                    // päta odkĺzne proti smeru pádu
    a.T.rotation.set(a.s * a.phi, a.yaw * k, a.roll * k, "YXZ") }
  function tick(dt) {
    if (!A.length || !(dt > 0)) return; let moved = false;
    for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; a.t += dt;
      if (a.wob) { const e = Math.exp(-3.2 * a.t); a.w.rotation.x = a.a * e * Math.sin(a.t * 14); moved = true; if (e < .02) { a.w.rotation.x = 0; A.splice(i, 1) } continue }
      if (a.rest) continue;
      const n = 3, h = dt / n;
      for (let k = 0; k < n && !a.rest; k++) {
        const prev = a.phi; a.om += 9.81 * a.d * Math.sin(Math.max(.02, a.phi)) / (a.d * a.d + a.k2) * h; a.phi = Math.min(1.9, a.phi + a.om * h); pose(a); if (a.phi >= 1.9) { a.om = 0; a.rest = true; break }
        if (a.phi > .7 && clearance(a) < 0) {   // dopad na zem: odskok (tráva a drevo tlmia), potom ostane ležať
          a.phi = prev; pose(a); a.bounces++;
          if (a.om > .8 && a.bounces < 3) a.om = -a.om * .22; else { a.om = 0; a.rest = true } } }
      if (a.rest) { a.g.userData.fallen = true; A.splice(i, 1) } moved = true }
    if (moved && onChange) onChange() }
  return { hit, tick, signOf, active: () => A.length, dbg: () => A.map(a => ({ phi: a.phi, om: a.om, rest: a.rest, wob: !!a.wob, t: a.t })) };
}
