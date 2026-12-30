// v731 (Martin 30.12.: „najprv sa postave nafúknu líca a potom to vystrekne“, „keď sa zasmeje, mala by si aj otvoriť ústa“): výrazy tváre nad úsmevom z modelu (G.smile).
// Líca = vypukliny vedľa kútikov úst aj s natočenými normálami. Ústa = spodná čeľusť sa otočí okolo kĺbu pri uchu; horné zuby ostanú, pod nimi je tma.
import { TEETH } from "./teeth.js";
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }, MOUTH = { m: 1.6695, f: 1.6845 }, OPEN = .19;   // OPEN = otočenie čeľuste (rad) pri úplnom otvorení
export function mimic(THREE, G, src, own) {
  const who = /^f/.test(G.who) ? "f" : "m", b = src.attributes.position.array, A = own.attributes.position, a = A.array, I = G.smile.id, D = G.smile.dv, nT = b.length / 3 - TEETH.N;
  let m = 0, C = [.03, 0, 0]; for (let i = 0; i < I.length; i++) { const x = b[I[i] * 3], l = Math.hypot(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]); if (x > 0 && l > m) { m = l; C = [x, b[I[i] * 3 + 1], b[I[i] * 3 + 2]] } }
  let lo = 9, hi = -9; for (let i = G.eyes[0]; i < G.eyes[0] + 276; i++) { const x = Math.abs(b[i * 3]); lo = Math.min(lo, x); hi = Math.max(hi, x) } const u = (lo + hi) / 2 / .031;
  // --- líca ---
  const cx = C[0] + .017 * u, cy = C[1] - .004 * u, cz = C[2] - .018 * u, s2 = (.021 * u) ** 2, H = .0185 * u, cw = (x, y, z) => { const q = Math.abs(x), r = ((q - cx) ** 2 + ((y - cy) * .9) ** 2 + ((z - cz) * .75) ** 2) / s2; return r > 7 ? 0 : Math.exp(-r) * ss((q - .010 * u) / (.018 * u)) * ss((z - cz + .055 * u) / (.03 * u)) };
  // --- čeľusť: ktoré body patria k spodnej pere, rozhodne vzdialenosť po sieti (pery sa pri zavretých ústach dotýkajú) ---
  const yc = MOUTH[who], lx = C[0], jy = yc + .035 * u, jz = C[2] - .085 * u, near = i => Math.abs(b[i * 3]) < .06 * u && Math.abs(b[i * 3 + 1] - yc) < .03 * u && b[i * 3 + 2] > C[2] - .05 * u, id = new Map(), rep = new Map(), E = new Map();
  for (let i = 0; i < nT; i++) if (near(i)) { const k = Math.round(b[i * 3] * 1e5) + "," + Math.round(b[i * 3 + 1] * 1e5) + "," + Math.round(b[i * 3 + 2] * 1e5); if (!id.has(k)) { id.set(k, i); E.set(i, []) } rep.set(i, id.get(k)) }
  const ix = G.body.index.array; for (let t = 0; t < ix.length; t += 3) for (let k = 0; k < 3; k++) { const p = rep.get(ix[t + k]), q = rep.get(ix[t + (k + 1) % 3]); if (p != null && q != null && p !== q) { E.get(p).push(q); E.get(q).push(p) } }
  const side = new Map(), dist = new Map(); let Q = []; for (const i of E.keys()) { const y = b[i * 3 + 1] - yc; if (b[i * 3 + 2] > C[2] - .002 * u && Math.abs(y) > .006 * u && Math.abs(b[i * 3]) < lx) { side.set(i, y < 0); dist.set(i, 0); Q.push(i) } }
  while (Q.length) { const N = new Set(); for (const i of Q) for (const j of E.get(i)) { const d = dist.get(i) + Math.hypot(b[i * 3] - b[j * 3], b[i * 3 + 1] - b[j * 3 + 1], b[i * 3 + 2] - b[j * 3 + 2]); if (d < (dist.get(j) ?? 9) - 1e-6) { dist.set(j, d); side.set(j, side.get(i)); N.add(j) } } Q = [...N] }
  const jw = (x, y, z, low) => { const q = Math.abs(x), nk = ss((y - yc + .085 * u) / (.03 * u)) * ss((z - C[2] + .075 * u) / (.045 * u)) * (1 - ss((q - .045 * u) / (.035 * u))); if (!nk || !low && q < lx) return 0; const w0 = ss((yc - y + .006 * u) / (.04 * u)); return nk * (q < lx ? Math.max(w0, Math.sqrt(1 - (q / lx) ** 2)) : w0) };
  const S = new Set(I), W = []; for (let i = 0; i < nT; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2]; if (Math.abs(y - yc) > .1 * u || z < C[2] - .08 * u) continue; const r = rep.get(i), c = cw(x, y, z), j = jw(x, y, z, r != null && side.has(r) ? side.get(r) : y < yc); if (c > .01 || j > .005) W.push(i, c > .01 ? c : 0, j); S.add(i) }
  const ALL = [...S], N0 = src.attributes.normal, v = new THREE.Vector3(); let N1 = null, U1 = null, k1 = 0, c1 = 0, o1 = 0;
  const jaw = (arr, i, w) => { const g = OPEN * o1 * w, dy = arr[i + 1] - jy, dz = arr[i + 2] - jz, co = Math.cos(g), si = Math.sin(g); arr[i + 1] = jy + dy * co - dz * si; arr[i + 2] = jz + dz * co + dy * si; if (o1 > 0) arr[i] *= 1 - .1 * o1 * w };
  // spodok pásu zubov a tmavé pozadie idú s čeľusťou (za spodnou perou), horné zuby stoja
  const teeth = () => { const o = Math.max(0, o1), T = TEETH, n = nT, L = T.LEN[who], oc = T.OCC[who], dk = (T.V1 + 10) / 1536 * 65535, uv = src.attributes.uv; if (!U1) { if (o <= 0) return; own.setAttribute("uv", U1 = uv.clone()) } const on = o > .01;
    for (let i = 0; i < T.C; i++) { const y0 = b[(n + i) * 3 + 1]; for (let j = 0; j < 5; j++) { const p = n + j * T.C + i, e = p * 3, m = p + 5 * T.C, h = m * 3; for (let q = 0; q < 3; q++) { a[e + q] = b[e + q]; a[h + q] = b[h + q] } U1.array[p * 2 + 1] = uv.array[p * 2 + 1]; if (!on) continue;
      a[e + 1] = y0 - [0, oc, oc + .0003, oc + .002, L][j]; U1.array[p * 2 + 1] = Math.round(j === 0 ? T.V0 / 1536 * 65535 : j === 1 ? (T.V0 + (T.V1 - T.V0) * (oc - .0003) / L) / 1536 * 65535 : dk); if (j > 2) { a[e + 2] -= .006 * ss(o * 4); jaw(a, e, 1); a[e] = b[e] * (1 - .25 * o) } if (j) { jaw(a, h, j / 4); a[h] = b[h] * (1 - .06 * j * o) } } } U1.needsUpdate = true };
  return {
    set(k, c, o) { k1 = k; c1 = c; o1 = o; for (const i of ALL) { a[i * 3] = b[i * 3]; a[i * 3 + 1] = b[i * 3 + 1]; a[i * 3 + 2] = b[i * 3 + 2] } for (let i = 0; i < I.length; i++) for (let j = 0; j < 3; j++) a[I[i] * 3 + j] += D[i * 3 + j] * 1e-6 * k;
      if (c > .001 && !N1) own.setAttribute("normal", N1 = N0.clone());
      for (let n = 0; n < W.length; n += 3) { const q = W[n], i = q * 3, w = W[n + 1] * H * c, sx = Math.sign(b[i]); if (w) { a[i] += sx * w * .86; a[i + 2] += w * .5 }
        if (N1 && W[n + 1]) { const nx = N0.getX(q), ny = N0.getY(q), nz = N0.getZ(q), px = (Math.abs(b[i]) - cx) * sx, py = (b[i + 1] - cy) * .81, pz = (b[i + 2] - cz) * .56, t = px * nx + py * ny + pz * nz, g = 1.6 * w / s2; v.set(nx + (px - t * nx) * g, ny + (py - t * ny) * g, nz + (pz - t * nz) * g).normalize(); N1.setXYZ(q, v.x, v.y, v.z) }
        if (o && W[n + 2]) jaw(a, i, W[n + 2]) }
      teeth(); A.needsUpdate = true; if (N1) N1.needsUpdate = true },
    // to isté pre vlasy brady (golfer.js beardSmile): p = pôvodná poloha, arr = už s úsmevom
    at(p, i, arr) { if (c1 > .001) { const w = cw(p[i], p[i + 1], p[i + 2]) * H * c1; if (w) { arr[i] += Math.sign(p[i]) * w * .86; arr[i + 2] += w * .5 } } if (o1) { const w = jw(p[i], p[i + 1], p[i + 2], p[i + 1] < yc); if (w) jaw(arr, i, w) } }
  };
}
