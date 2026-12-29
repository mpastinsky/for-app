// v662 (Martin 29.12.: „ak sú viacerí hráči pripojení, zabezpeč, aby sa odlišovali … iné farby oblečenia … môžeš upraviť aj tvár, jednej dať náušnicu a podobne“):
// podoby postáv. Kľúč = pohlavie + číslo ("m", "m1" … "f3"); číslo = koľký hráč toho istého pohlavia. 0 = pôvodná postava (hra jedného hráča), nič sa neprerába.
// Všetky podoby zdieľajú model z golfer.bin / golferka.bin, vlastná je len textúra, jemne iný tvar tváre a doplnky (okuliare, náušnice). NOVÁ PODOBA: pridaj riadok.
// Farby: shirt tričko, trim lem trička, leg nohavice/sukňa, cap šiltovka, txt nápis na nej, shoe bočný diel topánok, hair vlasy, skin násobok farby pleti, iris oči, lip pery (žena), beard [farba, sila, 1 = celá brada / 0 = len fúzy a bradka]
// tvar: jaw, nose, chin = zmena šírky čeľuste, nosa a dĺžky brady (m na okraji); acc: shades = športové so svetlými priehľadnými sklami (Martin 29.12.: „miesto tmavých okuliarov daj svetlé“), specs = dioptrické, hoops = kruhové náušnice, studs = perly
const LOOKS = {
  m1: { shirt: "#b3262e", leg: "#283047", cap: "#1b1d22", txt: "#f4f4f4", shoe: "#8d1c23", hair: "#a98350", iris: "#4d86b8", skin: [1.06, 1.04, 1.02], jaw: -.004, nose: -.002, chin: .003, acc: { shades: "#e4e8ec" } },
  m2: { shirt: "#1d8456", leg: "#e4dccb", cap: "#145c3c", txt: "#f4f4f4", shoe: "#145c3c", hair: "#14100d", iris: "#4a2c17", skin: [.56, .5, .47], beard: ["#1a1310", .74, 1], jaw: .005, nose: .004, chin: -.001 },
  m3: { shirt: "#ee8a1f", leg: "#26272b", cap: "#26345c", txt: "#ffffff", shoe: "#26345c", hair: "#9c4a1c", iris: "#5c8a4a", skin: [1.1, 1.08, 1.08], beard: ["#8f441c", .8, 0], jaw: .002, nose: 0, chin: .006, acc: { specs: "#2a1a12" } },
  f1: { shirt: "#d8386f", trim: "#ffffff", leg: "#27304f", cap: "#d8386f", txt: "#ffffff", shoe: "#d8386f", hair: "#d2a75e", iris: "#4b86c4", skin: [1.03, 1.02, 1], lip: "#d23a5c", jaw: -.002, nose: -.0015, chin: .002, acc: { hoops: "#e0b040" } },
  f2: { shirt: "#6f3fa3", trim: "#f0d060", leg: "#1f2026", cap: "#ffffff", txt: "#6f3fa3", shoe: "#6f3fa3", hair: "#15110f", iris: "#3a2214", skin: [.62, .55, .51], lip: "#8e2f3c", jaw: .003, nose: .003, chin: -.002, acc: { studs: "#f6f2ea" } },
  f3: { shirt: "#1fa08a", trim: "#ffffff", leg: "#e9dfc8", cap: "#17695c", txt: "#ffffff", shoe: "#17695c", hair: "#a3401c", iris: "#4f8f55", skin: [1.07, 1.05, 1.05], lip: "#c8574a", freckles: 1, jaw: .001, nose: 0, chin: .004, acc: { specs: "#7a1f2c", studs: "#39b59e" } },
};
export const LOOKN = 4;
const E = { m: { ey: 1.7392, ex: .0316, my: 1.667 }, f: { ey: 1.7524, ex: .0296, my: 1.6838 } };   // stred očí a úst v modeli
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };

function paint(G, L) {
  const f = G.who === "f", im = G.mat.map.image, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const k = c.width / 1024;
  const area = (X, Y, W, H, fn) => { X *= k; Y *= k; W *= k; H *= k; const d = x.getImageData(X, Y, W, H), a = d.data; for (let i = 0, p = 0; i < a.length; i += 4, p++) fn(a, i, (p % W) / k, (p / W | 0) / k); x.putImageData(d, X, Y) }, lum = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
  const dye = (a, i, col, ref, m = 1) => { const q = lum(a, i) / ref; for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + Math.min(255, col[j] * q) * m };
  const S = rgb(L.shirt), LG = rgb(L.leg), CP = rgb(L.cap), TX = rgb(L.txt), SH = rgb(L.shoe), HR = rgb(L.hair), TR = L.trim && rgb(L.trim);
  // tričko: látka podľa jasu, biele gombíky a lem ostanú (lem sa dá prefarbiť)
  area(512, 0, 512, 408, (a, i, X, Y) => { const l = lum(a, i), w = f ? ss(150, 215, l) : ss(120, 190, l);
    const o = [a[i], a[i + 1], a[i + 2]]; dye(a, i, S, f ? 124 : 69); if (w) for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - w) + (TR ? TR[j] * l / 240 : o[j]) * w });
  if (f) area(0, 512, 512, 256, (a, i) => dye(a, i, LG, 232)); else area(0, 512, 512, 512, (a, i) => dye(a, i, LG, 140));
  area(512, 512, 512, 256, (a, i) => { const l = lum(a, i), t = ss(f ? 125 : 40, 225, l); for (let j = 0; j < 3; j++) a[i + j] = TX[j] * (1 - t) + CP[j] * Math.min(1.05, l / 238) * t });
  area(512, 768, 256, 256, (a, i) => { const b = a[i + 2] - a[i], l = lum(a, i); if (f ? b > 9 && l > 110 : b > 12 && l < 90) dye(a, i, SH, f ? 175 : 28) });
  // pásiky jednofarebných častí: muž 0–2 opasok, 4 vlasy; žena 0 pás a šortky pod sukňou, 1 gumička vo vlasoch
  const strip = (n, col) => { x.fillStyle = col; x.fillRect((616 + n * 32) * k, 411 * k, 32 * k, 98 * k) }; if (f) { strip(0, L.leg); strip(1, L.shirt) } else strip(4, L.hair);
  area(512, 411, 98, 98, (a, i) => { if (a[i] - a[i + 2] > 26 && lum(a, i) < 150) { const I = rgb(L.iris), q = Math.min(1.5, lum(a, i) / 42); for (let j = 0; j < 3; j++) a[i + j] = I[j] * q } });
  // pleť a vlasy: pleť sa násobí, tmavé vlasy pri okraji tváre sa prefarbia
  const skin = (a, i, h) => { const o = lum(a, i); for (let j = 0; j < 3; j++) { const s = Math.min(255, a[i + j] * L.skin[j]); a[i + j] = s * (1 - h) + Math.min(255, HR[j] * (.55 + o / 90)) * h } };
  area(0, 0, 512, 512, (a, i, X, Y) => skin(a, i, f && X > 372 && X < 450 && Y > 90 && Y < 435 ? 1 - ss(70, 150, lum(a, i)) : 0));
  if (f) { area(0, 768, 256, 256, (a, i) => dye(a, i, HR, 52));
    area(0, 1024, 512, 512, (a, i, X, Y) => { const l = lum(a, i), y = Math.abs(Y - 262), h = X < 118 || X < 205 && y > 120 ? 1 - ss(70, 160, l) : 0, r = Math.hypot((X - 343) / 38, (Y - 262) / 40), lp = r < 1.05 && a[i] - a[i + 1] > 45 ? 1 : 0; if (lp) { const P = rgb(L.lip), q = l / 135; for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, P[j] * q) * .55 + a[i + j] * L.skin[j] * .45 } else skin(a, i, h) });
    if (L.freckles) { let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 170; n++) { const X = 205 + rn() * 75, Y = 150 + rn() * 224; if (Math.hypot(X - 275, Y - 262) < 14) continue; x.fillStyle = `rgba(150,82,48,${.16 + rn() * .26})`; x.beginPath(); x.ellipse(X * k, (1024 + Y) * k, (1 + rn() * 1.5) * k, (1 + rn() * 1.5) * k, 0, 0, 7); x.fill() } } }
  if (L.beard) beard(G, L, x, k);
  return c;
}
// brada: maska podľa polohy na tvári (nie podľa textúry), nakreslená do rozbaľovanej textúry nahrubo a zväčšená = mäkký okraj
function beard(G, L, x, k) {
  const N = 256, m = document.createElement("canvas"); m.width = m.height = N; const q = m.getContext("2d", { willReadFrequently: true }), P = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, full = L.beard[2], my = E.m.my, H = x.canvas.height;
  const w = (X, Y, Z) => { const a = Math.abs(X), d = Y - my, lips = 1 - ss(.75, 1.1, Math.hypot(a / .03, d / .0095)), top = full ? .012 + Math.max(0, a - .03) * .75 : .02 - Math.max(0, a - .012) * .35, side = full ? 1 : 1 - ss(.03, .04, a); return Z < (full ? .05 : .1) ? 0 : (full ? ss(.05, .075, Z) : 1) * (1 - ss(top, top + .012, d)) * ss(-.066, -.05, d + (Z < .1 ? -.012 : 0)) * side * (1 - lips) };
  q.fillStyle = "#000"; q.fillRect(0, 0, N, N); q.globalCompositeOperation = "lighten";
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]], Y = P[v[0] * 3 + 1]; if (Y < 1.58 || Y > 1.8) continue; const u = v.map(i => [U.getX(i) * x.canvas.width / k / 512 * N, U.getY(i) * H / k / 512 * N]); if (u.some(p => p[0] > N || p[1] > N)) continue;
    let s = 0; for (const i of v) s += w(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) / 3; if (s < .02) continue; const g = Math.round(s * 255); q.fillStyle = q.strokeStyle = `rgb(${g},${g},${g})`; q.lineWidth = 1; q.beginPath(); u.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.closePath(); q.fill(); q.stroke() }
  const W = Math.round(512 * k), b = document.createElement("canvas"); b.width = b.height = W; const bx = b.getContext("2d", { willReadFrequently: true }); bx.imageSmoothingQuality = "high"; bx.drawImage(m, 0, 0, W, W); const M = bx.getImageData(0, 0, W, W).data, d = x.getImageData(0, 0, W, W), a = d.data, C = rgb(L.beard[0]); let s = 11;
  for (let i = 0; i < a.length; i += 4) { if (!M[i]) continue; s = s * 16807 % 2147483647; const r = s / 2147483647, z = Math.min(1, M[i] / 255 * L.beard[1] * (.82 + r * .36)); for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - z) + C[j] * (.75 + r * .6) * z } x.putImageData(d, 0, 0);
}

// jemne iný tvar tváre: rovnaká funkcia pre telo aj obočie; ústa sa nehýbu (úsmev vo wave.js počíta s ich polohou)
function shape(THREE, G, L) {
  const e = E[G.who], fn = A => { const P = A.array.slice(); for (let i = 0; i < P.length; i += 3) { const X = P[i], Y = P[i + 1], Z = P[i + 2]; if (Y < e.my - .075 || Y > e.ey + .03 || Z < -.02 || Math.abs(X) > .1) continue; const a = Math.abs(X), s = Math.sign(X);
    const j = Math.exp(-Math.pow((Y - e.my + .01) / .032, 2)) * ss(.03, .055, a) * ss(-.02, .04, Z), n = Math.exp(-Math.pow((Y - e.ey + .045) / .013, 2)) * Math.exp(-Math.pow((a - .014) / .009, 2)) * ss(.14, .16, Z), c = Math.exp(-Math.pow((Y - e.my + .05) / .02, 2)) * (1 - ss(.02, .05, a)) * ss(.08, .12, Z);
    P[i] += s * (L.jaw * j + L.nose * n); P[i + 1] -= L.chin * c; P[i + 2] += L.chin * .5 * c + L.nose * .4 * n } return new THREE.BufferAttribute(P, 3) };
  const like = (g, p) => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setAttribute("position", p); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; return o };
  const p = fn(G.body.attributes.position); return { body: like(G.body, p), lo: like(G.lo, p), alpha: like(G.alpha, fn(G.alpha.attributes.position)) };
}

// okuliare a náušnice: jedna sieť pevne na kosti hlavy
function extras(THREE, G, A) {
  const e = E[G.who], pos = [], nor = [], col = [], v = new THREE.Vector3(), n = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), hb = G.bones.findIndex(b => b[0] === "head"), C = new THREE.Color();
  const add = (g, m, c, al = 1) => { g = g.index ? g.toNonIndexed() : g; C.set(c); const nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(C.r, C.g, C.b, al) } g.dispose() };
  const T = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => M.clone().compose(new THREE.Vector3(x, y, z), Q.clone().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz)), bar = (a, b, r, c) => { a = new THREE.Vector3(...a); b = new THREE.Vector3(...b); const d = b.clone().sub(a), L = d.length(); add(new THREE.CylinderGeometry(r, r, L, 6), M.clone().compose(a.add(b).multiplyScalar(.5), Q.clone().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c) };
  const fr = A.shades || A.specs; if (fr) { const y = e.ey - .003, z = .1665, X = e.ex + .001; for (const s of [-1, 1]) { const rx = A.shades ? .0295 : .0275, ry = A.shades ? .0205 : .02, t = s * .24;
      add(new THREE.TorusGeometry(1, A.shades ? .075 : .065, 6, 28), T(s * X, y, z, t, rx, ry, .022), fr); if (A.shades) { const g = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); add(g, T(s * X, y, z - .001, t, rx, ry, .005), "#d3e8f4", .3) }
      const o = s * (X + rx * .97); bar([o, y + .006, z - .0065], [s * .0745, y + .006, .138], .0016, fr); bar([s * .0745, y + .006, .138], [s * .083, y + .004, .045], .0016, fr) } bar([-.0065, y + .004, z + .005], [.0065, y + .004, z + .005], .0017, fr) }
  for (const s of [-1, 1]) { const X = s * .0835, Y = e.ey - .056, Z = .052; if (A.hoops) add(new THREE.TorusGeometry(.0125, .0013, 6, 24), T(X, Y - .0115, Z, Math.PI / 2 - s * .75), A.hoops); if (A.studs) add(new THREE.SphereGeometry(.0042, 10, 8), T(X, Y + .002, Z + .002), A.studs) }
  const g = new THREE.BufferGeometry(), N = pos.length / 3, J = new Uint8Array(N * 4), W = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { J[i * 4] = hb; W[i * 4] = 255 }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setAttribute("skinIndex", new THREE.BufferAttribute(J, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(W, 4, true));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g;
}

// G = pôvodná postava z loadGolfer → tá istá postava v podobe key
export function dress(THREE, G, key) {
  const L = LOOKS[key]; if (!L) return G; const t = new THREE.CanvasTexture(paint(G, L)), o = G.mat.map; t.flipY = false; t.colorSpace = o.colorSpace; t.anisotropy = o.anisotropy;
  const mat = G.mat.clone(); mat.map = t; const R = { ...G, ...shape(THREE, G, L), key, mat, smile: null, acc: L.acc ? extras(THREE, G, L.acc) : null, accmat: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: !!(L.acc && L.acc.shades), roughness: .28, metalness: .25, side: THREE.DoubleSide }) };
  R.free = () => t.dispose();   // siete zdieľajú polia s pôvodnou postavou, tie patria jej
  return R;
}
