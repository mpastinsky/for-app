// v667 (Martin 30.12., obrázok golfistu: „miesto toho postoja, kedy majú ruky vpredu, zvoľ takéto niečo“): postoj vo výbere postavy –
// ľavá ruka opretá o koniec palice, pravá voľne pri tele, nohy takmer rovno, hlava mierne do strany. Všetko v sústave postavy (čelom +z, vľavo +x).
import { legIK } from "./golfer.js";
import { clubGeo, CLUB, soleOf } from "./clubs.js";
export function stance(THREE, G, P) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), B = n => P.bones.find(b => b.name === n), H = n => V().fromArray(G.bones.find(b => b[0] === n)[2]), f = G.who === "f", hw = G.girth || 1, qP = Q(), qW = Q(), q1 = Q();
  const pos = b => V().setFromMatrixPosition(b.matrixWorld), turn = (b, w) => { b.parent.getWorldQuaternion(qP); b.quaternion.copy(qP.invert()).multiply(w); b.updateMatrixWorld(true) };
  const basis = (d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) };
  for (const b of P.bones) b.quaternion.identity(); const root = P.bones[0]; root.position.fromArray(G.bones[0][2]); root.position.x -= .008; root.position.y += .004; root.rotation.z = -.012; root.parent.updateMatrixWorld(true);
  B("spine04").rotation.z = .018; B("spine02").rotation.set(-.02, .06, .02); B("neck01").rotation.y = .14; B("head").rotation.set(.02, .2, -.02); root.parent.updateMatrixWorld(true);
  // nohy
  const leg = legIK(THREE), sp = (hw - 1) * .12; for (const [s, x, z, a] of [["R", -.115 - sp, .0, -.32], ["L", .125 + sp, .035, .36]]) leg(["upperleg01.", "lowerleg01.", "foot."].map(n => B(n + s)), V(x, G.bones.find(b => b[0] === "foot." + s)[2][1], z), Q().setFromAxisAngle(V(0, 1, 0), a));
  // ruka: zápästie do bodu T, lakeť smerom E, dlaň k = smer prstov, n = von z dlane
  const arm = (s, T, E, k, n) => { const a = B("upperarm01." + s), e = B("lowerarm01." + s), w = B("wrist." + s), S = pos(a), l1 = pos(e).distanceTo(S), l2 = pos(w).distanceTo(pos(e)), d = T.clone().sub(S), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const p = E.clone().addScaledVector(d, -E.dot(d)).normalize(), x = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), K = S.clone().addScaledVector(d, l1 * x).addScaledVector(p, l1 * Math.sqrt(Math.max(0, 1 - x * x)));
    a.getWorldQuaternion(qW); turn(a, q1.setFromUnitVectors(pos(e).sub(S).normalize(), K.clone().sub(S).normalize()).multiply(qW)); const K1 = pos(e); e.getWorldQuaternion(qW); turn(e, q1.setFromUnitVectors(pos(w).sub(K1).normalize(), S.clone().addScaledVector(d, L).sub(K1).normalize()).multiply(qW));
    const hk = H("finger3-1." + s).sub(H("wrist." + s)), pn = V().crossVectors(H("finger5-1." + s).sub(H("finger2-1." + s)), hk).multiplyScalar(s === "L" ? 1 : -1), wq = basis(k, n).multiply(basis(hk, pn).invert());
    const f1 = B("lowerarm01." + s), f2 = B("lowerarm02." + s); f1.getWorldQuaternion(qW); const ax = pos(w).sub(pos(f1)).normalize(), rel = wq.clone().multiply(qW.clone().invert()), tw = 2 * Math.atan2(V(rel.x, rel.y, rel.z).dot(ax), rel.w), t = tw > Math.PI ? tw - 2 * Math.PI : tw < -Math.PI ? tw + 2 * Math.PI : tw; turn(f2, q1.setFromAxisAngle(ax, t * .6).multiply(qW)); turn(w, wq);
    return { ax: V().crossVectors(hk, pn).normalize() } };
  // palica: koniec gripu pod ľavou dlaňou, hlava na zemi šikmo vpredu
  const key = "7ž", len = CLUB[key].L, sole = soleOf(key), dx = .13, dz = .13, tip = V((f ? .315 : .335) + (hw - 1) * .2, Math.sqrt(len * len - dx * dx - dz * dz) + sole, .23 + (hw - 1) * .1), dir = V(dx, sole - tip.y, dz).normalize(), qc = Q().setFromUnitVectors(V(0, -1, 0), dir), inv = qc.clone().invert(), up = V(0, 1, 0).applyQuaternion(inv), toe = V(.75, 0, .66).applyQuaternion(inv), fw = V().crossVectors(up, toe);
  if (!P.club[key]) P.addClub(key, clubGeo(THREE, key, [fw, up, toe])); P.setClub(key); P.club[key].position.copy(tip); P.club[key].quaternion.copy(qc);
  const k = V(.5, -.42, .76).normalize(), n = V(.1, -.92, -.38), nn = n.clone().addScaledVector(k, -n.dot(k)).normalize(), T = tip.clone().addScaledVector(k, -.078).addScaledVector(nn, -.026), h = arm("L", T, V(.55, 0, -.6), k, n);
  for (const [i, a] of [[2, [.55, .8, .4]], [3, [.65, .85, .45]], [4, [.7, .85, .45]], [5, [.7, .8, .45]]]) a.forEach((v, j) => B(`finger${i}-${j + 1}.L`).quaternion.setFromAxisAngle(h.ax, v)); B("finger1-2.L").quaternion.setFromAxisAngle(h.ax, .35);
  // v668 (Martin 30.12., obrázok): pravá ruka voľne visí pri tele, prsty mierne pokrčené
  const sh = pos(B("upperarm01.R")), out = (f ? .10 : .055) + (hw - 1) * .30, hR = arm("R", V(sh.x - out, sh.y - (f ? .475 : .50), sh.z + .035), V(-.35, 0, -1), V(.05, -1, .10), V(1, 0, -.28)); for (const [i, k] of [[2, .75], [3, .95], [4, 1.1], [5, 1.2]]) [.28, .42, .25].forEach((v, j) => B(`finger${i}-${j + 1}.R`).quaternion.setFromAxisAngle(hR.ax, v * k)); B("finger1-1.R").quaternion.setFromAxisAngle(hR.ax, -.5);
  root.parent.updateMatrixWorld(true); if (P.tail) P.tail();
}
