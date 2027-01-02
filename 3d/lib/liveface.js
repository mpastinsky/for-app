// v751: živá tvár vo výbere oblečenia – úsmev (mimic.js) a žmurknutie. Horné viečko sa otočí okolo stredu očnej buľvy až k spodnému, takže ostane na jej povrchu; mihalnice idú s ním.
import { mimic } from "./mimic.js";
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, NE = 276;
// okraje viečok odmerané na modeli: [mm od stredu oka smerom von, uhol spodného, uhol horného viečka okolo stredu buľvy (rad)]
const LID = { m: [[-14, -.25, -.25], [-12.6, -.26, -.17], [-11, -.27, -.13], [-8.5, -.36, -.11], [-6.7, -.40, -.05], [-3.5, -.39, .04], [-.3, -.39, .09], [2.7, -.40, .10], [6, -.47, .05], [9.7, -.56, -.03], [12.4, -.50, -.20], [14.6, -.33, -.33]],
  f: [[-14, -.22, -.22], [-13, -.30, -.12], [-12.2, -.33, -.03], [-10.1, -.36, .12], [-5.7, -.36, .21], [-1.1, -.36, .28], [3.6, -.36, .31], [8, -.34, .30], [11.5, -.28, .25], [13.5, -.20, .17], [14.6, -.11, .06], [15.4, -.03, -.03]] }; 
export function liveFace(THREE, G, P) {
  const src = P.body.geometry, b = src.attributes.position.array, n = b.length / 3, L = [], LA = [], am = P.alpha, ab = am && am.geometry.attributes.position.array, E0 = G.eyes[0], E1 = G.eyes[1] + NE;
  for (const s of G.eyes) { const B = [9, -9, 9, -9, 9, -9]; for (let i = s; i < s + NE; i++) for (let j = 0; j < 3; j++) { const v = b[i * 3 + j]; B[j * 2] = Math.min(B[j * 2], v); B[j * 2 + 1] = Math.max(B[j * 2 + 1], v) }
    const R = (B[3] - B[2]) / 2, c = [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2, B[5] - R], ang = (y, z) => Math.atan2(y - c[1], z - c[2]), V = [];
    for (let i = 0; i < n; i++) { if (i >= E0 && i < E1) continue; const dx = b[i * 3] - c[0], dy = b[i * 3 + 1] - c[1], dz = b[i * 3 + 2] - c[2]; if (Math.abs(dx) < R * 1.25 && Math.abs(dy) < R * 1.5 && dz > -R * .2 && dz < R * 2) V.push([i, dx, ang(b[i * 3 + 1], b[i * 3 + 2]), Math.hypot(dy, dz)]) }
    const sd = Math.sign(c[0]), KZ = /^f/.test(G.who) ? 1 : 1.12, M = LID[/^f/.test(G.who) ? "f" : "m"], at = x => { const u = x * sd * 1000, k = M.length - 1; if (u <= M[0][0] || u >= M[k][0]) return null; let i = 1; while (M[i][0] < u) i++; const p = M[i - 1], q = M[i], f = (u - p[0]) / (q[0] - p[0]); return [p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f] };
    // kúsok nad škárou sa otočí celý, vyššie pohyb doznie pod obočím; spodné viečko sa len trochu zdvihne
    const turn = (x, a, z) => { const q = at(x); if (!q) return 0; const o = q[1] - q[0], m = (q[0] + q[1]) / 2; return a > m ? -o * KZ * (1 - ss(q[1] + .05, q[1] + .37, a)) : o * .06 * (1 - ss(.05, .35, q[0] - a)) };
    for (const [i, dx, a] of V) { const t = turn(dx, a); if (Math.abs(t) > .004) L.push([i * 3, c[1], c[2], t]) }
    if (ab) for (let i = 0; i < ab.length; i += 3) { const dx = ab[i] - c[0], y = ab[i + 1], z = ab[i + 2], r = Math.hypot(y - c[1], z - c[2]); if (Math.abs(dx) > R * 1.6 || r > R * 1.75 || z < c[2] - R * .4) continue; const a = ang(y, z), q = at(Math.max(-R * .82, Math.min(R * .82, dx))); if (!q || a < (q[0] + q[1]) / 2) continue; const t = -(q[1] - q[0]) * KZ * (1 - ss(q[1] + .45, q[1] + .8, a)); if (t) LA.push([i, c[1], c[2], t]) } }
  let own = null, oa = null, mk = null, k0 = 0, b0 = 0; const S = new Set(G.smile.id), g0 = am && am.geometry;
  const clone = g => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setAttribute("position", new THREE.BufferAttribute(g.attributes.position.array.slice(), 3)); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; return o };
  const free = (o, g) => { for (const k in o.attributes) if (o.attributes[k] === g.attributes[k]) delete o.attributes[k]; o.index = null; o.dispose() };
  const roll = (a, M, k) => { for (const [i, y, z, t] of M) { const g = t * k, dy = a[i + 1] - y, dz = a[i + 2] - z, c = Math.cos(g), s = Math.sin(g); a[i + 1] = y + dy * c + dz * s; a[i + 2] = z + dz * c - dy * s } };
  return { n: [L.length, LA.length],
    // k = úsmev, e = zatvorenie očí (0–1); vráti true, ak sa niečo zmenilo
    set(k, e) { if (Math.abs(k - k0) < .002 && Math.abs(e - b0) < .002 && !(k === 0 && k0) && !(e === 0 && b0)) return false; if (!own) { own = clone(src); P.face(own) } const a = own.attributes.position.array; if (!mk) mk = mimic(THREE, G, src, own);
      for (const [i] of L) { a[i] = b[i]; a[i + 1] = b[i + 1]; a[i + 2] = b[i + 2] } mk.set(k, 0, 0); roll(a, L, e); own.attributes.position.needsUpdate = true; if (k !== k0 && P.beardSmile) P.beardSmile(k, mk.at);
      if (LA.length && e !== b0) { if (!oa) { oa = clone(g0); am.geometry = oa } const q = oa.attributes.position.array; for (const [i] of LA) { q[i + 1] = ab[i + 1]; q[i + 2] = ab[i + 2] } roll(q, LA, e); oa.attributes.position.needsUpdate = true }
      k0 = k; b0 = e; return true },
    dispose() { if (own) { P.face(null); free(own, src); own = null } if (oa) { am.geometry = g0; free(oa, g0); oa = null } } };
}
