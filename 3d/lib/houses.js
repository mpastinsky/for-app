// Jednoduché domy z obrysov (Hrubá Borša, DATA.houses): [{p:[[e,n],…], h: výška m, c: farba strechy, open?: len strecha na stĺpoch, club?: presklená klubovňa}].
// Obrys je z OpenStreetMap, farba strechy z leteckej snímky; výška, fasáda a okná sú odhad. Všetky domy = 2–3 zlúčené objekty (lacné na mobile).
// pos(e,n,h) -> Vector3, ground(e,n) -> výška terénu.
const TEX = {};
function facade(THREE, club) {   // dlaždica 4 × 3,2 m = jedno okno na podlažie
  const k = club ? "c" : "h"; if (TEX[k]) return TEX[k];
  const c = document.createElement("canvas"); c.width = 160; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, 160, 128);
  const [x, y, w, h] = club ? [6, 22, 148, 98] : [42, 34, 76, 58];
  g.fillStyle = "#4a4f55"; g.fillRect(x - 3, y - 3, w + 6, h + 6);
  const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, "#8fa6b5"); q.addColorStop(1, "#4d5f6b"); g.fillStyle = q; g.fillRect(x, y, w, h);
  g.fillStyle = "#4a4f55"; for (let i = 1; i < (club ? 4 : 2); i++) g.fillRect(x + w * i / (club ? 4 : 2) - 1, y, 3, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return TEX[k] = t;
}
const WALL = [0xf4f2ec, 0xeceae4, 0xf7f6f3, 0xe3ddd0, 0xd9d8d5];
export function buildHouses(THREE, houses, pos, ground) {
  const G = new THREE.Group(), A = { h: { P: [], N: [], U: [], C: [] }, c: { P: [], N: [], U: [], C: [] }, r: { P: [], N: [], U: [], C: [] } }, col = new THREE.Color(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  const tri = (B, a, b, c, ua, ub, uc) => { ab.subVectors(b, a); ac.subVectors(c, a); ab.cross(ac).normalize();
    for (const [v, u] of [[a, ua], [b, ub], [c, uc]]) { B.P.push(v.x, v.y, v.z); B.N.push(ab.x, ab.y, ab.z); B.U.push(...(u || [0, 0])); B.C.push(col.r, col.g, col.b) } };
  const quad = (B, a, b, c, d, u0, u1, v0, v1) => { tri(B, a, b, c, [u0, v0], [u1, v0], [u1, v1]); tri(B, a, c, d, [u0, v0], [u1, v1], [u0, v1]) };
  houses.forEach((H, k) => {
    let p = H.p; const ar = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0); if (ar < 0) p = p.slice().reverse();   // proti smeru hodín = steny von
    const gs = p.map(q => ground(q[0], q[1])), z0 = Math.min(...gs) - .4, z1 = Math.max(...gs) + H.h, n = p.length, B = H.club ? A.c : A.h, V = (i, z) => pos(p[i][0], p[i][1], z);
    if (H.open) {   // prestrešené odpaliská: doska + stĺpy
      col.set(H.c); for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(A.r, V(i, z1 - .25), V(j, z1 - .25), V(j, z1), V(i, z1), 0, 1, 0, 1) }
      for (const [z, up] of [[z1, 1], [z1 - .25, 0]]) cap(p, z, up);
      col.set(0x8a8d90); for (let i = 0; i < n; i++) { const [e, m] = p[i], s = .12, c4 = [[-s, -s], [s, -s], [s, s], [-s, s]].map(q => [e + q[0], m + q[1]]); for (let a = 0; a < 4; a++) { const b = (a + 1) % 4; quad(A.r, pos(...c4[a], gs[i] - .3), pos(...c4[b], gs[i] - .3), pos(...c4[b], z1 - .2), pos(...c4[a], z1 - .2), 0, 1, 0, 1) } }
      return }
    col.setHex(H.club ? 0xe9e7e1 : WALL[k % WALL.length]);
    const fl = H.h - .5, rows = Math.max(1, Math.round(fl / 3.2));
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]), nw = Math.floor(L / 3.4), zb = z1 - .5, v0 = -(zb - z0 - fl) / fl * rows;
      if (nw) quad(B, V(i, z0), V(j, z0), V(j, zb), V(i, zb), 0, nw, v0, rows); else quad(B, V(i, z0), V(j, z0), V(j, zb), V(i, zb), .01, .02, .01, .02);   // krátka stena bez okna
      quad(B, V(i, zb), V(j, zb), V(j, z1), V(i, z1), .01, .02, .01, .02) }   // atika
    col.set(H.c); cap(p, z1 - .02, 1) });
  function cap(p, z, up) { const F = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []); for (const f of F) { let [a, b, c] = f.map(i => p[i]); const s = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (s > 0 !== !!up) [b, c] = [c, b]; tri(A.r, pos(a[0], a[1], z), pos(b[0], b[1], z), pos(c[0], c[1], z)) } }
  for (const [k, map] of [["h", 0], ["c", 1], ["r", null]]) { const B = A[k]; if (!B.P.length) continue; const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(B.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B.N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(B.U, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(B.C, 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: map == null ? null : facade(THREE, map) })); m.castShadow = m.receiveShadow = true; G.add(m) }
  return G;
}
