// v667 (Martin 30.12., obrázok golfistu: „miesto toho postoja, kedy majú ruky vpredu, zvoľ takéto niečo“): postoj vo výbere postavy –
// ľavá ruka opretá o koniec palice, pravá voľne pri tele, nohy takmer rovno, hlava mierne do strany. Všetko v sústave postavy (čelom +z, vľavo +x).
import { legIK } from "./golfer.js";
import { clubGeo, CLUB, soleOf } from "./clubs.js";
export function stance(THREE, G, P) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), B = n => P.bones.find(b => b.name === n), H = n => V().fromArray(G.bones.find(b => b[0] === n)[2]), f = G.who === "f", hw = G.girth || 1, qP = Q(), qW = Q(), q1 = Q();
  const pos = b => V().setFromMatrixPosition(b.matrixWorld), turn = (b, w) => { b.parent.getWorldQuaternion(qP); b.quaternion.copy(qP.invert()).multiply(w); b.updateMatrixWorld(true) };
  const basis = (d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) };
  // v679 (Martin 30.12.: „žena akoby tú palicu ani nedržala“): skutočný úchop z postoja pri údere – poloha ľavej ruky voči palici a ohnutie prstov
  P.pose("svih", 0); const [gp, gq] = P.clubAt(), gi = gq.clone().invert(), wL = B("wrist.L"), rp = pos(wL).sub(gp).applyQuaternion(gi), rq = gi.clone().multiply(wL.getWorldQuaternion(Q())), FG = P.bones.filter(b => /^(finger|metacarpal).*L$/.test(b.name)).map(b => [b, b.quaternion.clone()]);
  for (const b of P.bones) b.quaternion.identity(); const root = P.bones[0]; root.position.fromArray(G.bones[0][2]); root.position.x -= .008; root.position.y += .004; root.rotation.z = -.012; root.parent.updateMatrixWorld(true);
  B("spine04").rotation.z = .018; B("spine02").rotation.set(-.02, .06, .02); B("neck01").rotation.y = .14; B("head").rotation.set(.02, .2, -.02); root.parent.updateMatrixWorld(true);
  // nohy
  const leg = legIK(THREE), sp = (hw - 1) * .12; for (const [s, x, z, a] of [["R", -.115 - sp, .0, -.32], ["L", .125 + sp, .035, .36]]) leg(["upperleg01.", "lowerleg01.", "foot."].map(n => B(n + s)), V(x, G.bones.find(b => b[0] === "foot." + s)[2][1], z), Q().setFromAxisAngle(V(0, 1, 0), a));
  // ruka: zápästie do bodu T, lakeť smerom E, dlaň k = smer prstov, n = von z dlane
  const arm = (s, T, E, k, n, W) => { const a = B("upperarm01." + s), e = B("lowerarm01." + s), w = B("wrist." + s), S = pos(a), l1 = pos(e).distanceTo(S), l2 = pos(w).distanceTo(pos(e)), d = T.clone().sub(S), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const p = E.clone().addScaledVector(d, -E.dot(d)).normalize(), x = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), K = S.clone().addScaledVector(d, l1 * x).addScaledVector(p, l1 * Math.sqrt(Math.max(0, 1 - x * x)));
    a.getWorldQuaternion(qW); turn(a, q1.setFromUnitVectors(pos(e).sub(S).normalize(), K.clone().sub(S).normalize()).multiply(qW)); const K1 = pos(e); e.getWorldQuaternion(qW); turn(e, q1.setFromUnitVectors(pos(w).sub(K1).normalize(), S.clone().addScaledVector(d, L).sub(K1).normalize()).multiply(qW));
    const hk = H("finger3-1." + s).sub(H("wrist." + s)), pn = V().crossVectors(H("finger5-1." + s).sub(H("finger2-1." + s)), hk).multiplyScalar(s === "L" ? 1 : -1), wq = W || basis(k, n).multiply(basis(hk, pn).invert());
    const f1 = B("lowerarm01." + s), f2 = B("lowerarm02." + s); f1.getWorldQuaternion(qW); const ax = pos(w).sub(pos(f1)).normalize(), rel = wq.clone().multiply(qW.clone().invert()), tw = 2 * Math.atan2(V(rel.x, rel.y, rel.z).dot(ax), rel.w), t = tw > Math.PI ? tw - 2 * Math.PI : tw < -Math.PI ? tw + 2 * Math.PI : tw; turn(f2, q1.setFromAxisAngle(ax, t * .6).multiply(qW)); turn(w, wq);
    return { ax: V().crossVectors(hk, pn).normalize(), tw: t, bend: 2 * Math.acos(Math.min(1, Math.abs(wq.clone().multiply(f2.getWorldQuaternion(Q()).invert()).w))) } };
  // palica: koniec gripu pod ľavou dlaňou, hlava na zemi šikmo vpredu
  const key = "D", len = CLUB[key].L, sole = soleOf(key), dx = .13, dz = .10, tip = V((f ? .265 : .295) + (hw - 1) * .2, Math.sqrt(len * len - dx * dx - dz * dz) + sole, .17 + (hw - 1) * .1), dir = V(dx, sole - tip.y, dz).normalize(), qc = Q().setFromUnitVectors(V(0, -1, 0), dir), inv = qc.clone().invert(), up = V(0, 1, 0).applyQuaternion(inv), toe = V(.75, 0, .66).applyQuaternion(inv), fw = V().crossVectors(up, toe);
  if (!P.club[key]) P.addClub(key, clubGeo(THREE, key, [fw, up, toe])); P.setClub(key); P.club[key].position.copy(tip); P.club[key].quaternion.copy(qc);
  // palec hore (ako pri držaní palice postavenej na zem) a ruka mierne sklonená, aby zápästie nebolo zlomené
  const X2 = Q().setFromAxisAngle(V(1, 0, 0), Math.PI); rp.applyQuaternion(X2); rq.premultiply(X2); const TL = .6, u = V(-rp.x, 0, -rp.z).normalize().cross(V(0, 1, 0)).normalize(), yc = .045, qt = Q().setFromAxisAngle(u, -TL); rp.y -= yc; rp.applyQuaternion(qt); rq.premultiply(qt); rp.y += yc - .105;
  // okolo osi palice sa vyberie natočenie, pri ktorom je zápästie najprirodzenejšie
  const hold = a => { const c = qc.clone().multiply(Q().setFromAxisAngle(V(0, 1, 0), a)); return arm("L", rp.clone().applyQuaternion(c).add(tip), V(.55, 0, -.6), null, null, c.multiply(rq)) }; let ba = 0, bs = 9;
  for (let a = -Math.PI; a < Math.PI; a += .1) { for (const n of ["upperarm01.L", "lowerarm01.L", "lowerarm02.L", "wrist.L"]) B(n).quaternion.identity(); B("upperarm01.L").updateMatrixWorld(true); const h = hold(a), c = h.bend + Math.abs(h.tw) * .45; if (c < bs) { bs = c; ba = a } }
  for (const n of ["upperarm01.L", "lowerarm01.L", "lowerarm02.L", "wrist.L"]) B(n).quaternion.identity(); B("upperarm01.L").updateMatrixWorld(true); hold(ba); for (const [b, q] of FG) b.quaternion.copy(q); B("wrist.L").updateMatrixWorld(true);
  // každý prst sa dovrie alebo povolí tak, aby sa gripu práve dotýkal
  const off = p => { const v = p.sub(tip), t = v.dot(dir); return v.addScaledVector(dir, -t).length() }; let k4 = 1;
  for (const [i, rf] of [[1, .0095], [2, .0085], [3, .009], [4, .0085], [5, .0075]]) { const c = FG.filter(([b]) => b.name[6] === String(i)), e = c[2][0], tp = H(`finger${i}-3.L`).sub(H(`finger${i}-2.L`)).multiplyScalar(.8); let best = 9, bk = 1; const lo = i === 5 ? k4 : .5, hi = i === 5 ? k4 + .12 : 1.7;
    const put = k => { c.forEach(([b, q], j) => { const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))), s = Math.sin(a / 2) * Math.sign(q.w || 1); if (s) b.quaternion.setFromAxisAngle(V(q.x / s, q.y / s, q.z / s), a * (i === 1 && !j ? 1 : k)) }); c[0][0].updateMatrixWorld(true) };
    for (let k = lo; k < hi; k += .04) { put(k); const p = c.map(([b]) => pos(b)), P3 = tp.clone().applyMatrix4(e.matrixWorld); p.push(P3); let m = 9; for (let j = 0; j < 3; j++) for (const w of [.3, .65, 1]) m = Math.min(m, off(p[j].clone().lerp(p[j + 1], w))); const g = m - .0125 - rf, v = Math.abs(g) * (g < 0 ? 2 : 1) + Math.abs(off(P3) - .0125 - rf) * .5 + Math.abs(k - 1) * .002; if (v < best) { best = v; bk = k } } put(bk); if (i === 4) k4 = bk }
  // v668 (Martin 30.12., obrázok): pravá ruka voľne visí pri tele, prsty mierne pokrčené
  const sh = pos(B("upperarm01.R")), out = (f ? .10 : .055) + (hw - 1) * .30, hR = arm("R", V(sh.x - out, sh.y - (f ? .475 : .50), sh.z + .035), V(-.35, 0, -1), V(.05, -1, .10), V(1, 0, -.28)); for (const [i, k] of [[2, .75], [3, .95], [4, 1.1], [5, 1.2]]) [.28, .42, .25].forEach((v, j) => B(`finger${i}-${j + 1}.R`).quaternion.setFromAxisAngle(hR.ax, v * k)); B("finger1-1.R").quaternion.setFromAxisAngle(hR.ax, -.5);
  root.parent.updateMatrixWorld(true); if (P.tail) P.tail();
}
