// v746 (Martin 2.1.2027: „umožni vyskočiť vozíkom na strechu“): strechy ako povrch pre vozík (lib/cart.js).
// Zdroj = Object3D alebo roofSrc(g) (zoznam sietí zachytený ešte pred zlúčením). Trojuholníky sa roztriedia do mriežky až keď je vozík nablízku.
// Súradnice: e = x, n = -z, výška = y. Vybavenie, ktoré sa dá rozbiť (brk: slnečníky, stoly…), stoličky a drobnosti (komíny, žľaby, hrebenáče) sa nerátajú.
export function roofSrc(root) { root.updateMatrixWorld(true); const L = []; each(root, m => L.push({ geometry: m.geometry, matrixWorld: m.matrixWorld.clone() })); return L }
function each(root, f) { const go = o => { if (!o.visible || o.userData.brk || o.userData.chair || o.userData.noRoof) return; if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position) f(o); for (const c of o.children) go(c) }; go(root) }
const MADE = new WeakMap(), C = 2, key = (i, j) => i * 100003 + j;
function info(THREE, src) { let S = MADE.get(src); if (S) return S; const L = []; if (Array.isArray(src)) L.push(...src); else each(src, m => L.push(m));
  const B = new THREE.Box3(), b = new THREE.Box3(); for (const m of L) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); B.union(b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)) }
  S = { L, b: B.isEmpty() ? null : [B.min.x, B.max.x, -B.max.z, -B.min.z], G: null }; MADE.set(src, S); return S }
function index(S) { const G = S.G = new Map(), V = new Float64Array(9);
  for (const m of S.L) { const P = m.geometry.attributes.position, I = m.geometry.index, E = m.matrixWorld.elements, N = I ? I.count : P.count;
    for (let t = 0; t + 2 < N; t += 3) { for (let k = 0; k < 3; k++) { const i = I ? I.getX(t + k) : t + k, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        V[k * 3] = E[0] * x + E[4] * y + E[8] * z + E[12]; V[k * 3 + 1] = -(E[2] * x + E[6] * y + E[10] * z + E[14]); V[k * 3 + 2] = E[1] * x + E[5] * y + E[9] * z + E[13] }
      const ax = V[3] - V[0], ay = V[4] - V[1], az = V[5] - V[2], bx = V[6] - V[0], by = V[7] - V[1], bz = V[8] - V[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, A2 = Math.hypot(nx, ny, nz);
      if (A2 < .02 || Math.abs(nz) < A2 * .5) continue;   // steny a príliš strmé plochy
      if (A2 / Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(bx - ax, by - ay, bz - az)) < .15) continue;   // úzke pásiky
      const T = [V[0], V[1], V[2], ax, ay, az, bx, by, bz, ax * by - ay * bx], x0 = Math.min(V[0], V[3], V[6]), x1 = Math.max(V[0], V[3], V[6]), y0 = Math.min(V[1], V[4], V[7]), y1 = Math.max(V[1], V[4], V[7]);
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(y0 / C); j <= Math.floor(y1 / C); j++) { const k = key(i, j), L = G.get(k); if (L) L.push(T); else G.set(k, [T]) } } }
  S.L = null }
// at(x, y, max, lo): najvyššia plocha nad výškou lo, nie vyššia ako max; inak null
export function roofMap(THREE, list) { const near = (x, y, r = 0) => { const R = []; for (const s of list()) { const S = info(THREE, s), b = S.b; if (b && x > b[0] - r && x < b[1] + r && y > b[2] - r && y < b[3] + r) { if (!S.G) index(S); R.push(S) } } return R };
  return { near: (x, y, r) => near(x, y, r).length > 0,
    at: (x, y, max, lo) => { let r = null; const k = key(Math.floor(x / C), Math.floor(y / C)); for (const S of near(x, y)) { const L = S.G.get(k); if (L) for (const T of L) { const dx = x - T[0], dy = y - T[1], u = (dx * T[7] - dy * T[6]) / T[9], w = (dy * T[3] - dx * T[4]) / T[9]; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
        const h = T[2] + u * T[5] + w * T[8]; if (h <= max && h > lo && (r == null || h > r)) r = h } } return r } } }
