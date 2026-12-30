// v713 (Martin 30.12.: „skús lepšie ohraničiť vozík, skúšal som trafiť loptičku povedľa neho a aj tak sa od neho odrazila“):
// loptička sa odráža od skutočných plôch modelu vozíka (karoséria, stĺpiky, bagy, kolesá), nie od kvádrov okolo neho.
// Sústava vozíka: x dozadu, y hore, z doľava (ako cartModel). Čelné sklo rieši index.html (praská), tu sa vynecháva.
export function cartTris(THREE, model) {
  model.updateMatrixWorld(true);
  const inv = model.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), T = [];
  model.traverse(m => {
    if (!m.isMesh || !m.visible || m.userData.glass || m.material.transparent) return;
    M.multiplyMatrices(inv, m.matrixWorld); const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); T.push(v.x, v.y, v.z) }
  });
  const t = new Float32Array(T), N = t.length / 9, b = new Float32Array(N * 6), all = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) {
    const p = t[i * 9 + k], q = t[i * 9 + 3 + k], r = t[i * 9 + 6 + k], lo = Math.min(p, q, r), hi = Math.max(p, q, r);
    b[i * 6 + k] = lo; b[i * 6 + 3 + k] = hi; all[k] = Math.min(all[k], lo); all[k + 3] = Math.max(all[k + 3], hi) }
  return { t, b, N, all };
}
// najbližší bod trojuholníka k bodu p (Ericson, Real-Time Collision Detection 5.1.5) → C
const C = [0, 0, 0];
function closest(t, o, px, py, pz) {
  const ax = t[o], ay = t[o + 1], az = t[o + 2], bx = t[o + 3], by = t[o + 4], bz = t[o + 5], cx = t[o + 6], cy = t[o + 7], cz = t[o + 8];
  const e1x = bx - ax, e1y = by - ay, e1z = bz - az, e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
  const at = (v, w) => { C[0] = ax + e1x * v + e2x * w; C[1] = ay + e1y * v + e2y * w; C[2] = az + e1z * v + e2z * w };
  let x = px - ax, y = py - ay, z = pz - az; const d1 = e1x * x + e1y * y + e1z * z, d2 = e2x * x + e2y * y + e2z * z; if (d1 <= 0 && d2 <= 0) return at(0, 0);
  x = px - bx; y = py - by; z = pz - bz; const d3 = e1x * x + e1y * y + e1z * z, d4 = e2x * x + e2y * y + e2z * z; if (d3 >= 0 && d4 <= d3) return at(1, 0);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3 || 1e-12), 0);
  x = px - cx; y = py - cy; z = pz - cz; const d5 = e1x * x + e1y * y + e1z * z, d6 = e2x * x + e2y * y + e2z * z; if (d6 >= 0 && d5 <= d6) return at(0, 1);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6 || 1e-12));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6 || 1e-12); return at(1 - w, w) }
  const s = 1 / (va + vb + vc || 1e-12); at(vb * s, vc * s);
}
// guľa s polomerom r letí z o do n → { t, N, p } prvý dotyk (p = stred gule) alebo null
export function sweepTris(S, o, n, r) {
  const lo = [0, 0, 0], hi = [0, 0, 0], d = [0, 0, 0]; let L = 0;
  for (let k = 0; k < 3; k++) { lo[k] = Math.min(o[k], n[k]) - r; hi[k] = Math.max(o[k], n[k]) + r; if (lo[k] > S.all[k + 3] || hi[k] < S.all[k]) return null; d[k] = n[k] - o[k]; L += d[k] * d[k] }
  L = Math.sqrt(L); if (L < 1e-7) return null; for (let k = 0; k < 3; k++) d[k] /= L;
  const { b, t, N } = S, cand = [];
  for (let i = 0, j = 0; i < N; i++, j += 6) if (b[j] <= hi[0] && b[j + 3] >= lo[0] && b[j + 1] <= hi[1] && b[j + 4] >= lo[1] && b[j + 2] <= hi[2] && b[j + 5] >= lo[2]) cand.push(i);
  if (!cand.length) return null;
  for (let s = 0, g = 0; s <= L && g < 400; g++) {   // posun po dráhe vždy najviac o vzdialenosť k najbližšej ploche
    const x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s; let m = 1e9, nx = 0, ny = 0, nz = 0;
    for (const i of cand) { const j = i * 6, qx = Math.max(b[j] - x, 0, x - b[j + 3]), qy = Math.max(b[j + 1] - y, 0, y - b[j + 4]), qz = Math.max(b[j + 2] - z, 0, z - b[j + 5]); if (qx * qx + qy * qy + qz * qz >= m) continue;
      closest(t, i * 9, x, y, z); const ex = x - C[0], ey = y - C[1], ez = z - C[2], e = ex * ex + ey * ey + ez * ez; if (e < m) { m = e; nx = ex; ny = ey; nz = ez } }
    const D = Math.sqrt(m);
    if (D < r + .0015 && D > 1e-6 && nx * d[0] + ny * d[1] + nz * d[2] < 0) return { t: s / L, N: [nx / D, ny / D, nz / D], p: [x, y, z] };
    s += Math.max(.0015, D - r) }
  return null;
}
