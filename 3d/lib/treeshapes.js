// Jednoduché (low-poly) stromy podľa druhu pre vzdialené okolie (lib/areal.js) a 3D prehľad 18-ky (ihrisko.html).
// Druh = kód v apex.json trees[k][5]: a agát, d dub, l lipa, j javor, b borovica, t tuja, k ker, s smrek, w vŕba krovitá, m kosodrevina, p platan. Bez kódu = obyčajný listnáč.
// Všetky stromy = 4 inštancované objekty (koruna guľa, koruna kužeľ, kmeň).
const COL = { p: [.24, .46, .28], a: [.24, .42, .27], d: [.29, .42, .19], l: [.27, .44, .22], j: [.25, .46, .23], b: [.31, .34, .17], t: [.33, .38, .15], k: [.27, .4, .19], s: [.34, .32, .26], i: [.4, .16, .33], w: [.22, .34, .33], m: [.3, .34, .15] };
// list: [[e, n, r, h, kc], …]; at(e, n, z) → Vector3 v scéne; hAt(e, n) → výška terénu
export function lowTrees(THREE, list, at, hAt, o = {}) {
  const R = [], C = [], T = [];
  list.forEach(([e, n, r, h, kc], ix) => {
    const z = hAt(e, n);
    if (kc === "t") { C.push([e, n, z + h * .06, Math.min(r, 1.3), h * .94, kc, ix]); T.push([e, n, z, h * .1, ix]); }
    else if (kc === "s" || kc === "i") { C.push([e, n, z + h * .33, Math.max(r, h * .28), h * .67, kc, ix]); T.push([e, n, z, h * .4, ix]); }   // v505: smrek má holý kmeň do ~1/3 výšky (Martinova fotka)
    else if (kc === "k" || kc === "w" || kc === "m") R.push([e, n, z + h * .45, r * 1.1, h * .55, kc, ix]);
    else if (kc === "b") { const ch = h * .2; R.push([e, n, z + h - ch, r * 1.05, ch, kc, ix]); T.push([e, n, z, h - ch * 1.2, ix]); }
    else if (kc === "p") { const ch = h * .43; R.push([e, n, z + h - ch, r, ch, kc, ix]); T.push([e, n, z, h * .4, 3.2, ix]); }   // v536: platan – hrubý kmeň
    else { const ch = Math.max(r * 1.1, h * .42); R.push([e, n, z + h - ch, r * 1.05, ch, kc, ix]); T.push([e, n, z, h - ch + .6, ix]); }
  });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color(), out = [];
  const mk = (geo, mat, L, f) => { if (!L.length) return; const I = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((p, k) => f(I, p, k)); I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true; I.castShadow = !!o.shadow;
    // v292: index stromu v zozname a pôvodné matice – prehľad (ihrisko.html) skryje stromy, ktoré zblízka kreslí podrobne
    if (o.track) I.userData.track = { src: L.map(p => p[p.length - 1]), MX: I.instanceMatrix.array.slice(), CO: I.instanceColor ? I.instanceColor.array.slice() : null };
    out.push(I) };
  const Mat = (x) => o.lambert ? new THREE.MeshLambertMaterial(Object.assign({ flatShading: true }, x)) : new THREE.MeshStandardMaterial(Object.assign({ roughness: .95, flatShading: true }, x));
  const tint = (I, k, kc) => { const b = COL[kc] || COL.l; c.setHSL(b[0] + ((k * 37) % 10) / 400, b[1], b[2] * (.9 + ((k * 53) % 10) / 45)); I.setColorAt(k, c) };
  const TVL = /[?&]tv=1/.test(location.search) && /[?&]q=/.test(location.search);   // v376: TV/projektor – vzdialené koruny hrubšie (20 namiesto 80 trojuholníkov)
  mk(new THREE.IcosahedronGeometry(1, TVL ? 0 : 1), Mat({ color: 0xffffff }), R, (I, [e, n, z, r, ch, kc], k) => { m.compose(at(e, n, z), q, s.set(r, ch, r)); I.setMatrixAt(k, m); tint(I, k, kc) });
  const cg = new THREE.ConeGeometry(1, 1, 7); cg.translate(0, .5, 0);
  mk(cg, Mat({ color: 0xffffff }), C, (I, [e, n, z, r, h, kc], k) => { m.compose(at(e, n, z), q, s.set(r, h, r)); I.setMatrixAt(k, m); tint(I, k, kc) });
  const tg = new THREE.CylinderGeometry(.18, .26, 1, 5); tg.translate(0, .5, 0);
  mk(tg, Mat({ color: 0x5a3f28 }), T, (I, [e, n, z, h, w, ix], k) => { const b = ix === undefined ? 1 : w; m.compose(at(e, n, z - .3), q, s.set(b, h + .3, b)); I.setMatrixAt(k, m) });
  return out;
}
