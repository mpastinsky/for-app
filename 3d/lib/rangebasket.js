// v633 (Martin 29.12.: „použi jeden z košíkov vedľa podávača, naplň ho loptičkami (36) a postupne nech sa míňa, ako hráč odpaľuje“):
// modrý košík pri podložke. Spolu 36 loptičiek = košík + loptička na podložke; ďalšia vždy preletí z košíka na podložku, prázdny sa znova naplní.
import { netTex } from "./rangeset.js";

export const FULL = 36;
const KEY = "for.rangek", R0 = .076, R1 = .113, H = .165, BR = .026, X = 1.2, Y = .42;   // polomer dna a okraja, výška košíka, polomer loptičky, miesto (vpravo vpredu od loptičky)

// uloženie loptičiek: každá si sadne na najnižšie voľné miesto medzi stenami kužeľa a už uloženými (vždy rovnaké)
function pack() {
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), P = [], D = 2 * BR;
  for (let k = 0; k < FULL; k++) { let best = null;
    for (let t = 0; t < 260; t++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * (R1 - BR * .6), x = Math.cos(a) * r, y = Math.sin(a) * r; let z = BR + .006;
      z = Math.max(z, (r + BR * 1.05 - R0) / (R1 - R0) * H);
      for (const q of P) { const d2 = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d2 < D * D) z = Math.max(z, q[2] + Math.sqrt(D * D - d2)) }
      if (!best || z < best[2]) best = [x, y, z] }
    P.push(best) }
  return P.sort((a, b) => a[2] - b[2]);
}
// o = {THREE, scene, g(x,y), ball (loptička na podložke), sound(v)}
export function makeBasket(o) {
  const { THREE, scene, g } = o, G = new THREE.Group(), z0 = g(X, Y); G.position.set(X, z0, -Y);
  const net = new THREE.MeshLambertMaterial({ color: 0x1f62b4, map: netTex(THREE, 18, 7, 9), alphaTest: .35, side: THREE.DoubleSide }), blue = new THREE.MeshLambertMaterial({ color: 0x1f62b4 }), dark = new THREE.MeshLambertMaterial({ color: 0x2b2e31 });
  const add = (geo, m, y, rx = 0) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.rotation.x = rx; q.castShadow = true; G.add(q); return q };
  add(new THREE.CylinderGeometry(R1, R0, H, 24, 1, true), net, H / 2); add(new THREE.CylinderGeometry(R0, R0, .006, 20), blue, .004);
  add(new THREE.TorusGeometry(R1 + .002, .006, 6, 28), blue, H, Math.PI / 2); add(new THREE.TorusGeometry(R1 + .006, .004, 5, 20, Math.PI), dark, H - .01, Math.PI / 2 - .12);
  const P = pack(), im = new THREE.InstancedMesh(new THREE.SphereGeometry(BR, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf7f7f3, roughness: .5 }), FULL), m4 = new THREE.Matrix4(); im.castShadow = true; im.frustumCulled = false; G.add(im); scene.add(G);
  const fly = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), im.material); fly.visible = false; fly.castShadow = true; scene.add(fly);
  let left = FULL, fill = 0, ft = -1, A = null;   // left = košík + podložka; fill = čas sypania; ft = čas preletu loptičky
  try { const v = JSON.parse(sessionStorage.getItem(KEY)); if (v > 0 && v <= FULL) left = v; else fill = 1e-6 } catch (e) { }
  const save = () => { try { sessionStorage.setItem(KEY, left) } catch (e) { } };
  const draw = n => { for (let i = 0; i < n; i++) { const p = P[i]; let y = p[2]; if (fill) { const t = fill - i * .022; y = t < 0 ? -9 : Math.max(y, y + .35 - 4.9 * t * t) } m4.makeTranslation(p[0], y, -p[1]); im.setMatrixAt(i, m4) } im.count = n; im.instanceMatrix.needsUpdate = true };
  const end = () => { ft = -1; fly.visible = false; if (o.ball) o.ball.visible = true };
  const grab = () => { const p = P[left - 1]; draw(left - 1); A = [X + p[0], Y + p[1], z0 + p[2]]; ft = 0; fly.visible = true; if (o.ball) o.ball.visible = false };
  if (!fill) draw(left - 1); else draw(FULL);
  return {
    get left() { return left }, full: FULL, group: G,
    // loptička odpálená
    shot() { if (ft >= 0) end(); left--; save() },
    // hráč je späť na podložke: ďalšia loptička; vráti true, keď sa košík musel naplniť
    next() { if (left > 0) { grab(); return false } left = FULL; save(); fill = 1e-6; draw(FULL); return true },
    tick(dt, busy) {
      if (fill) { const a = Math.floor(fill / .022); fill += dt; if (o.sound && Math.floor(fill / .022) > a && a < FULL && a % 3 === 0) o.sound(2.5); if (fill > FULL * .022 + .35) { fill = 0; draw(left - 1); grab() } else { if (o.ball && !busy) o.ball.visible = false; draw(FULL) } if (busy) { fill = 0; draw(left - 1); end() } }
      if (ft >= 0) { ft += dt / .5; if (ft >= 1 || busy) { if (ft >= 1 && o.sound) o.sound(1.5); end(); return }
        const e = ft, b = o.ball ? o.ball.position : { x: 0, y: g(0, 0), z: 0 }, s = o.ball ? .11 * o.ball.scale.x : BR; fly.position.set(A[0] + (b.x - A[0]) * e, A[2] + (b.y - A[2]) * e + 1.15 * e * (1 - e), -A[1] + (b.z + A[1]) * e); fly.scale.setScalar(BR + (s - BR) * e) }
    }
  };
}
