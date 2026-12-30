// v731 (Martin 30.12.: „prever, kde sa chytá hráč, ak doňho trafí loptička, jeho ruka ostáva akoby v jeho tele“): dlaň sadne na skutočný povrch tela.
// Miesto zásahu z bonk.js leží na zjednodušenom tvare tela (valce), pri obéznej postave hlboko v bruchu. Tu sa povrch meria na sieti postavy v aktuálnej póze.
const LIFT = .030, TILT = .16;   // zápästie nad povrchom (m), prsty mierne od tela
const ARM = /arm|wrist|finger|clav|shoulder/, LEG = /leg|foot|toe/;
// z = miesto (y brucho, c hruď, k chrbát, l noha, a pravá ruka), s = strana nohy, m = približné miesto (sústava postavy)
export function bodySeat(THREE, P, z, s, m0) {
  const g = P.body.geometry.attributes, X = g.position.array, N = g.normal, J = g.skinIndex.array, W = g.skinWeight.array, sk = P.body.skeleton, B = sk.bones, V = () => new THREE.Vector3(), v = V(), w = V(), nm = B.map(b => b.name || ""), SM = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]));
  const use = n => z === "a" ? /^lowerarm.*\.R$|^wrist\.R$/.test(n) : z === "l" ? LEG.test(n) && n.endsWith("." + s) : !ARM.test(n) && !/head|neck|jaw|eye/.test(n), skin = (i, o) => { o.set(0, 0, 0); for (let k = 0; k < 4; k++) { const q = g.skinWeight.getComponent(i, k); if (q) o.addScaledVector(w.set(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]).applyMatrix4(SM[J[i * 4 + k]]), q) } return o };
  let C = [], wide = 0; for (let i = 0; i < g.position.count; i++) { let b = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + b]) b = k; if (!use(nm[J[i * 4 + b]])) continue; if (Math.abs(X[i * 3 + 1] - 1.08) < .05) wide = Math.max(wide, Math.abs(X[i * 3])); skin(i, v); if (Math.abs(v.y - m0.y) < .2 && (z === "a" || z === "l" ? v.distanceTo(m0) < .24 : (z === "k" ? v.z < m0.z + .16 : v.z > m0.z - .16))) C.push(i) }
  const st = Math.ceil(C.length / 700); C = C.filter((_, i) => i % st === 0); const Q = C.map(V), M = C.map(V), n = V(), k = V(), u = V(), d = V(), at = V(), nn = V(); let hs = null;
  return { wide: Math.max(1, wide / .16),
    // m = kam, n0 = smer von z tela, el = lakeť; vráti cieľ zápästia pre cheer.js (hold)
    place(m, n0, el, g1) { B.forEach((b, i) => SM[i].multiplyMatrices(b.matrixWorld, sk.boneInverses[i])); C.forEach((i, q) => { skin(i, Q[q]); let b = 0; for (let e = 1; e < 4; e++) if (W[i * 4 + e] > W[i * 4 + b]) b = e; M[q].set(N.getX(i), N.getY(i), N.getZ(i)).transformDirection(SM[J[i * 4 + b]]) });
      n.copy(n0); if (z !== "a") { let top = -9; for (let q = 0; q < Q.length; q++) { d.subVectors(Q[q], m); const h = d.dot(n); if (d.lengthSq() - h * h < .0036 && h > top) top = h } u.set(0, 0, 0); for (let q = 0; q < Q.length; q++) { d.subVectors(Q[q], m); const h = d.dot(n), r = d.lengthSq() - h * h; if (r < .0064 && h > top - .05 && M[q].dot(n) > .2) u.addScaledVector(M[q], 1 - r / .0064) } if (u.lengthSq() > .01) n.lerp(u.normalize(), .85).normalize() }
      if (hs) n.copy(nn.lerp(n, .3).normalize()); nn.copy(n);
      k.subVectors(m, el); k.addScaledVector(n, -k.dot(n)); if (k.lengthSq() < .003) k.set(-1, 0, 0).addScaledVector(n, n.x); k.normalize(); u.crossVectors(n, k);
      let top = -9; for (let q = 0; q < Q.length; q++) { d.subVectors(Q[q], m); const a = d.dot(k), b = d.dot(u); if (a > -.13 && a < .1 && Math.abs(b) < .05) top = Math.max(top, d.dot(n) - (a > .06 || a < -.1 ? .012 : 0)) } if (top < -8) top = 0;
      hs = hs == null ? top : hs + (top - hs) * .3; at.copy(m).addScaledVector(n, hs + LIFT).addScaledVector(k, -.095); k.addScaledVector(n, z === "a" || z === "l" ? TILT / 2 : TILT).normalize(); return { at, k, n: u.copy(n).negate(), w: g1 } } };
}
