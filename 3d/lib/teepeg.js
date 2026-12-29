// v635 (Martin 29.12.: „s driverom, drevom či hybridom by loptička mala byť na teečku … po údere sa môže rozletieť do rôznych strán, ale najčastejšie dopredu“):
// drevené teečko podľa Martinových fotiek – zapichnuté pod loptičkou, po údere vyletí, prevracia sa, dopadne a ostane ležať na tráve.
// Výška spodku loptičky nad zemou (m) podľa palice: driver najvyššie, hybrid len tesne nad trávou. Ostatné palice hrajú zo zeme.
export const PEG = { D: .038, "3d": .018, H: .011 };
const L = .07, KEEP = 10;   // skutočná dĺžka teečka 7 cm; koľko ležiacich ostane

// o = {THREE, scene, g(x,y)}; počiatok teečka = miska pod loptičkou, hrot dole
export function makePeg(o) {
  const { THREE, scene, g } = o, P = [[0, -L], [.0006, -L], [.0021, -L + .008], [.00235, -L + .014], [.0024, -.026], [.0028, -.016], [.0040, -.007], [.0051, -.0012], [.0051, 0], [.0044, 0], [.0025, -.0012], [0, -.0017]].map(p => new THREE.Vector2(...p));
  const geo = new THREE.LatheGeometry(P, 14), mat = new THREE.MeshStandardMaterial({ color: 0xd98a3d, roughness: .55 }), mk = () => { const m = new THREE.Mesh(geo, mat); m.userData.noBall = m.userData.noColl = m.userData.noSig = 1; m.visible = false; scene.add(m); return m };
  const up = mk(), F = []; let n = 0; const UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), A = new THREE.Vector3(), D = new THREE.Vector3();
  // stred teečka je v D = poloha + os·(−L/2)
  const show = p => { D.copy(UP).applyQuaternion(p.m.quaternion).multiplyScalar(L / 2 * p.s); p.m.position.set(p.x, p.z, -p.y).add(D) };
  return {
    up, get flying() { return F },
    // teečko pod loptičkou: h = výška spodku loptičky (0 = bez teečka), s = zväčšenie ako pri loptičke
    set(x, y, h, s) { up.visible = h > 0; if (!up.visible) return; up.scale.setScalar(s); up.position.set(x, g(x, y) + h + .0006, -y) },
    // úder: a = smer, p = sila 0–1. Najčastejšie letí dopredu, občas do strany, zriedka dozadu
    pop(x, y, h, s, a, p) { up.visible = false; const r = Math.random(), sg = Math.random() < .5 ? -1 : 1, w = r < .74 ? (Math.random() + Math.random() - 1) * .6 : r < .92 ? sg * (.7 + Math.random() * .9) : sg * (2.3 + Math.random() * .8), b = a + w, v = (r < .74 ? 1.8 + Math.random() * 2.6 : 1 + Math.random() * 1.6) * (.45 + .55 * p);
      let f = F.length < KEEP ? null : F[n % KEEP]; if (!f) { f = { m: mk() }; F.push(f) } n++; f.s = s; f.m.scale.setScalar(s); f.m.visible = true; f.m.quaternion.identity(); f.x = x; f.y = y; f.z = g(x, y) + h; f.vx = Math.sin(b) * v; f.vy = Math.cos(b) * v; f.vz = (1.6 + Math.random() * 1.5) * (.5 + .5 * p);
      f.ax = new THREE.Vector3(-Math.cos(b), 0, -Math.sin(b)).multiplyScalar(-1).add(A.set(Math.random() - .5, Math.random() - .5, Math.random() - .5)).normalize(); f.w = (14 + Math.random() * 16) * (Math.random() < .25 ? -1 : 1); f.t = 0; f.on = 1; show(f) },
    tick(dt) { dt = Math.min(dt, .05); for (const f of F) { if (!f.on) continue; f.t += dt; f.vz -= 9.81 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.m.quaternion.premultiply(q.setFromAxisAngle(f.ax, f.w * dt));
        D.copy(UP).applyQuaternion(f.m.quaternion); const gz = g(f.x, f.y), r = (.003 + Math.abs(D.y) * L / 2) * f.s;   // najnižší bod: hrot alebo miska
        if (f.z < gz + r) { f.z = gz + r; if (f.vz < -.5) { f.vz *= -.3; f.vx *= .55; f.vy *= .55; f.w *= .5 } else { f.vz = 0; const k = Math.exp(-dt * 9); f.vx *= k; f.vy *= k; f.w *= k;   // tráva ho zabrzdí a zvalí naležato
            A.copy(D).setY(0); if (A.lengthSq() < 1e-4) A.set(f.vx + .01, 0, -f.vy); A.normalize(); q.setFromUnitVectors(D, A); f.m.quaternion.premultiply(q.slerp(new THREE.Quaternion(), Math.exp(-dt * 14)));
            if (Math.abs(D.y) < .03 && Math.hypot(f.vx, f.vy) < .05 || f.t > 6) { f.on = 0; f.m.quaternion.premultiply(q.setFromUnitVectors(D.copy(UP).applyQuaternion(f.m.quaternion), A)); f.z = g(f.x, f.y) + .004 * f.s } } }
        show(f) } }
  };
}
