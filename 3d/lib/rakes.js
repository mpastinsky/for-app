// Hrable v bunkroch (Martin 23.12.: „daj hrable do každého väčšieho pieskoviska, umožni aby vedeli interagovať na loptičku / vozík“).
// Model podľa dvoch fotiek: zaoblená čierna lišta s radom 18 kolíkov a objímkou, čierna rúčka stúpa cez okraj a ohnutým koncom sa opiera o trávu.
// Spoločné pre hru (3d/index.html) aj prehľad (3d/ihrisko.html): miesta sa rátajú z plôch v pôvodných súradniciach, takže sú na oboch miestach rovnaké.
// Martin 23.12.: rúčka vždy leží na tráve a hlava v piesku; vozík hrable nerozbije na kusy, odpadne len hlava s kolíkmi a rúčka ostane celá.
// Loptička sa od hrablí odráža, pomalý vozík ich odsunie, rýchlejší odlomí hlavu (padá cez lib/breakall.js).
export const RAKE_MIN = 35;   // m² – väčší bunker (asi 6 × 7 m a viac) má hrable
const LEN = 1.9, HEAD = .32, SMASH = 1.4, INS = .85;   // m od lišty po koniec rúčky, polovica lišty, rýchlosť vozíka na odlomenie hlavy (m/s), hĺbka lišty od okraja piesku (m)
// os rúčky [x, y]: od objímky stúpa, na konci sa oblúkom vracia k zemi
const ROD = [[.03, .07], [.55, .15], [1.05, .235], [1.45, .3], [1.62, .315], [1.75, .28], [1.84, .19], [LEN, .02]];

const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2 };
const segD = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / l)) : 0; return Math.hypot(a[0] + t * vx - x, a[1] + t * vy - y) };
// vzdialenosť od okraja plochy, vnútri záporná
const sd = (x, y, P) => { let m = 1e9, s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i]; m = Math.min(m, segD(x, y, a, b)); if ((b[1] > y) !== (a[1] > y) && x < (a[0] - b[0]) * (y - b[1]) / (a[1] - b[1]) + b[0]) s = !s } return s ? -m : m };
const poly = q => q && (q.p || q), near = (P, x, y, r) => P.some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - y) < r);

// miesta hrablí: [{ p: [e, n] lišta, a: uhol rúčky v stupňoch od východu, alt: ďalšie vhodné miesta pri tom istom bunkri }]
// DATA.marks t:"rake" = hrable videné na fotke → najbližšie vhodné miesto na okraji toho bunkra
export function placeRakes(D) {
  const pr = D.practice || {}, list = [...(D.bunkers || []), ...(D.clubBunkers || []), ...(D.rangeBunkers || [])].map(poly), marks = (D.marks || []).filter(M => M.t === "rake").map(M => M.p);
  const greens = [...(D.greens || []), ...(pr.greens || []), ...(pr.rangeGreens || [])].map(poly).filter(Boolean), out = [], seen = new Set();
  const solid = [...(D.water || []), ...(D.paved || []), ...(D.teeboxes || [])].map(poly).filter(Boolean), lines = [...(D.paths || []).map(q => [poly(q), (q.w || 2.4) / 2 + .4]), ...(D.hedges || []).map(q => [poly(q), 1])];
  for (const P of list) {
    const k = P[0].join(), A = area(P); if (seen.has(k) || Math.abs(A) < RAKE_MIN) continue; seen.add(k);
    let cx = 0, cy = 0, rad = 0; for (const p of P) { cx += p[0] / P.length; cy += p[1] / P.length } for (const p of P) rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy));
    const R = rad + 8, G = greens.filter(q => near(q, cx, cy, R + 40)), S = solid.filter(q => near(q, cx, cy, R + 25)), O = list.filter(q => q !== P && near(q, cx, cy, R + 15)), T = (D.trees || []).filter(t => Math.hypot(t[0] - cx, t[1] - cy) < R);
    let gx = 0, gy = 0, gd = 1e9; for (const q of G) { const d = sd(cx, cy, q); if (d < gd) { gd = d; gx = gy = 0; for (const p of q) { gx += p[0] / q.length; gy += p[1] / q.length } } }
    const gl = Math.hypot(cx - gx, cy - gy) || 1, away = gd < 1e9 ? [(cx - gx) / gl, (cy - gy) / gl] : [0, -1], sg = A > 0 ? 1 : -1, tilt = (Math.abs(Math.round(cx * 7 + cy * 13)) % 5 - 2) * .14;
    const C = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l));
      for (let j = 0; j < n; j++) {
        const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        // kolmica von z okraja vyhladená z dvoch miest 1 m od seba
        const e = .5, dx = sd(x + e, y, P) - sd(x - e, y, P), dy = sd(x, y + e, P) - sd(x, y - e, P), dl = Math.hypot(dx, dy); if (dl < .3) continue;
        const an = Math.atan2(dy, dx) + tilt * sg, c = Math.cos(an), s = Math.sin(an), hx = x - c * INS, hy = y - s * INS, ex = hx + c * LEN, ey = hy + s * LEN;
        if (sd(hx - s * HEAD, hy + c * HEAD, P) > -.4 || sd(hx + s * HEAD, hy - c * HEAD, P) > -.4) continue;
        if (sd(ex, ey, P) < .6 || O.some(q => sd(ex, ey, q) < .4) || G.some(q => sd(ex, ey, q) < 1.5) || S.some(q => sd(ex, ey, q) < .5)) continue;
        if (lines.some(([q, w]) => q.some((p, m) => m && segD(ex, ey, q[m - 1], p) < w)) || T.some(q => segD(q[0], q[1], [hx, hy], [ex, ey]) < 1)) continue;
        C.push({ p: [hx, hy], a: an * 180 / Math.PI, v: c * away[0] + s * away[1] })
      }
    }
    if (!C.length) continue; const far = q => !out.some(o => Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]) < 3), put = q => out.push({ p: q.p, a: q.a, alt: C.filter(o => o !== q).map(o => ({ p: o.p, a: o.a })) }), M = marks.filter(m => sd(m[0], m[1], P) < 0);
    if (M.length) { for (const m of M) { const L = C.filter(far); if (L.length) put(L.reduce((a, b) => Math.hypot(b.p[0] - m[0], b.p[1] - m[1]) < Math.hypot(a.p[0] - m[0], a.p[1] - m[1]) - 1e-6 ? b : a)) } continue }
    const q = C.reduce((a, b) => b.v > a.v + 1e-6 ? b : a); if (far(q)) put(q);
  }
  return out }

// hlava = lišta + kolíky + objímka, rúčka = jedna ohnutá tyč (part "head" | "rod")
function rakeGeo(THREE, part) {
  const V = [], N = [], I = [], add = (g, m) => { if (m) g.applyMatrix4(m); const o = V.length / 3, P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i < P.count; i++) { V.push(P.getX(i), P.getY(i), P.getZ(i)); N.push(Q.getX(i), Q.getY(i), Q.getZ(i)) } for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); g.dispose() }, M = new THREE.Matrix4();
  if (part === "head") {
  { const g = new THREE.CapsuleGeometry(.034, HEAD * 2 - .068, 3, 8); g.rotateX(Math.PI / 2); g.scale(1, .8, 1);   // lišta v strede o trochu širšia, ku koncom sa zužuje
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * (1.15 - .35 * Math.abs(P.getZ(i)) / HEAD)); g.computeVertexNormals(); add(g, M.makeTranslation(0, .06, 0)) }
  for (let i = 0; i < 18; i++) add(new THREE.CylinderGeometry(.0065, .0045, .06, 5, 1), M.makeTranslation(-.006, .02, (i / 17 - .5) * (HEAD * 2 - .07)));
  add(new THREE.CylinderGeometry(.019, .021, .09, 8, 1), M.makeRotationZ(-Math.PI / 2 + .16).setPosition(.05, .073, 0));
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(.05, .012, .075); add(g, M.makeRotationY(s * .6).setPosition(.035, .064, s * .035)) }   // rebrá pri objímke
  } else {
    const C = new THREE.CatmullRomCurve3(ROD.map(p => new THREE.Vector3(p[0], p[1], 0))); add(new THREE.TubeGeometry(C, 18, .0124, 6, false)); for (const e of [ROD[0], ROD[ROD.length - 1]]) add(new THREE.SphereGeometry(.0124, 6, 4), M.makeTranslation(e[0], e[1], 0)) }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g }

// výška nakreslených sietí terénu: raz sa vyberú trojuholníky pri hrabliach, potom sa z nich číta (hrubá sieť sa od g líši aj o 15 cm)
export function meshTop(meshes, x0, x1, z0, z1) {
  const T = []; for (const m of meshes) {
    const P = m.geometry.attributes.position.array, I = m.geometry.index.array, b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); if (b.min.x > x1 || b.max.x < x0 || b.min.z > z1 || b.max.z < z0) continue;
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, c = I[i + 1] * 3, d = I[i + 2] * 3; if (P[a] < x0 && P[c] < x0 && P[d] < x0 || P[a] > x1 && P[c] > x1 && P[d] > x1 || P[a + 2] < z0 && P[c + 2] < z0 && P[d + 2] < z0 || P[a + 2] > z1 && P[c + 2] > z1 && P[d + 2] > z1) continue;
      const D = (P[c + 2] - P[d + 2]) * (P[a] - P[d]) + (P[d] - P[c]) * (P[a + 2] - P[d + 2]); if (D) T.push([P[d], P[d + 2], (P[c + 2] - P[d + 2]) / D, (P[d] - P[c]) / D, (P[d + 2] - P[a + 2]) / D, (P[a] - P[d]) / D, P[a + 1], P[c + 1], P[d + 1]]) } }
  return (x, z) => { let h = -1e9; for (const t of T) { const dx = x - t[0], dz = z - t[1], u = t[2] * dx + t[3] * dz, v = t[4] * dx + t[5] * dz; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) h = Math.max(h, u * t[6] + v * t[7] + (1 - u - v) * t[8]) } return h } }

// list = [{ x, y, a }] v súradniciach stránky (x doprava, y dopredu, a rad), g(x, y) = výška povrchu pre loptičku; svet = (x, h, −y)
// meshes = nakreslené siete terénu (hrable ležia na nich), light = smer k slnku (svet) pre jemný tieň pod rúčkou
export function makeRakes({ THREE, scene, list, g, meshes = [], light, onChange }) {
  const n = list.length, geo = rakeGeo(THREE, "head"), mat = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: .42, metalness: 0 }), im = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
  const rm = new THREE.InstancedMesh(rakeGeo(THREE, "rod"), mat, Math.max(1, n)); rm.count = n; rm.frustumCulled = false; rm.name = "rakeRods"; rm.userData.noColl = rm.userData.noBall = true; scene.add(rm);
  im.count = n; im.frustumCulled = false; im.name = "rakes"; im.userData.noColl = im.userData.noBall = true; scene.add(im);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), C = [[0, .06, -HEAD + .03, 0, .06, HEAD - .03, .034]], v = new THREE.Vector3();
  for (let i = 1; i < ROD.length; i++) C.push([ROD[i - 1][0], ROD[i - 1][1], 0, ROD[i][0], ROD[i][1], 0, .0125]);
  const RK = list.map((q, i) => ({ i, x: q.x, y: q.y, a: q.a, alt: q.alt || [], M: new THREE.Matrix4(), off: false, vx: 0, vy: 0, w: 0 }));
  // uloženie na zem: lišta kopíruje piesok, koniec rúčky leží na tráve; keby stred rúčky zavadil o val, koniec sa nadvihne
  function fit(r) {
    const c = Math.cos(r.a), s = Math.sin(r.a), mx = r.x + c * LEN / 2, my = r.y + s * LEN / 2, near = meshes.length ? meshTop(meshes, mx - 1.5, mx + 1.5, -my - 1.5, -my + 1.5) : null, top = near ? (x, y) => { const h = near(x, -y); return h > -1e8 ? h : g(x, y) } : g;
    const E = [-1, -.5, 0, .5, 1].map(q => top(r.x - s * HEAD * q, r.y + c * HEAD * q)), sl = (E[4] - E[0]) / 2; let h0 = -1e9, h1 = top(r.x + c * LEN, r.y + s * LEN); E.forEach((h, k) => { h0 = Math.max(h0, h - sl * (k / 2 - 1)) }); h0 -= r.off ? .055 : .008;   // odlomená rúčka leží spodným koncom na zemi
    for (const p of ROD.slice(1, -1)) { const t = p[0] / LEN, d = top(r.x + c * p[0], r.y + s * p[0]) + .02 - (h0 + (h1 - h0) * t + p[1]); if (d > 0) h1 += d / t }
    X.set(c * LEN, h1 - h0, -s * LEN).normalize(); Z.set(s, -sl / HEAD, c); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y);
    r.M.makeBasis(X, Y, Z).setPosition(r.x, h0, -r.y); if (!r.off) { im.setMatrixAt(r.i, r.M); im.instanceMatrix.needsUpdate = true } rm.setMatrixAt(r.i, r.M); rm.instanceMatrix.needsUpdate = true;
    const at = (a, b, d) => { v.set(a, b, d).applyMatrix4(r.M); return [v.x, -v.z, v.y - top(v.x, -v.z) + g(v.x, -v.z)] };   // pre loptičku výška nad jej povrchom
    r.C = (r.off ? C.slice(1) : C).map(q => [...at(q[0], q[1], q[2]), ...at(q[3], q[4], q[5]), q[6]]);
    r.mx = r.x + c * LEN / 2; r.my = r.y + s * LEN / 2; r.top = top; shade(r, top) }
  // tieň: tenký pás na zemi pod rúčkou a lištou (mapa tieňov má ~20 cm/bod, rúčku by nezachytila)
  const SN = 16, SV = (SN + 4) * 2, sp3 = new Float32Array(Math.max(1, n) * SV * 3), sg3 = new THREE.BufferGeometry(), sk = light ? [-light.x / light.y, light.z / light.y] : [.5, 0], six = [];
  for (let i = 0; i < n; i++) for (const [o, m] of [[0, SN], [SN * 2, 4]]) for (let k = 0; k < m - 1; k++) { const a = i * SV + o + k * 2; six.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  sg3.setAttribute("position", new THREE.BufferAttribute(sp3, 3)); sg3.setIndex(six); const sm = new THREE.Mesh(sg3, new THREE.MeshBasicMaterial({ color: 0x1c1608, transparent: true, opacity: .38, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 })); sm.frustumCulled = false; sm.renderOrder = 3; sm.name = "rakeShadow"; sm.userData.noColl = sm.userData.noBall = true; scene.add(sm);
  function shade(r, top) {
    let w = r.i * SV * 3; const strip = (pts, hw, hid) => pts.forEach((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * hw, ny = (b[0] - a[0]) / l * hw; for (const q of [1, -1]) { const x = p[0] + nx * q, y = p[1] + ny * q; sp3[w++] = x; sp3[w++] = hid ? -1e3 : top(x, y) + .02; sp3[w++] = -y } });
    const cast = (lx, ly, lz) => { v.set(lx, ly, lz).applyMatrix4(r.M); const h = Math.max(0, v.y - top(v.x, -v.z)); return [v.x + sk[0] * h, -v.z + sk[1] * h] }, rod = [];
    for (let k = 0; k < SN; k++) { const x = .03 + (LEN - .03) * k / (SN - 1), i = Math.max(1, ROD.findIndex(p => p[0] >= x - 1e-9)), a = ROD[i - 1], b = ROD[i], t = (x - a[0]) / (b[0] - a[0]); rod.push(cast(x, a[1] + (b[1] - a[1]) * t, 0)) }
    strip(rod, .014); strip([-1, -.35, .35, 1].map(q => cast(0, .06, q * HEAD)), .045, r.off); sg3.attributes.position.needsUpdate = true }
  RK.forEach(fit);
  const moved = () => { if (onChange) onChange() };
  // Loptička z o do p (stred), polomer rb: prvý dotyk → { x, y, z, n: [nx, ny, nz], r, rod } alebo null
  function ball(o, p, rb) {
    const L = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    for (const r of RK) {
      if (Math.hypot(r.mx - p[0], r.my - p[1]) > 1.4 + L) continue; const m = Math.max(1, Math.ceil(L / .012)); let d0 = null;
      for (let k = 0; k <= m; k++) {
        const t = k / m, x = o[0] + (p[0] - o[0]) * t, y = o[1] + (p[1] - o[1]) * t, z = o[2] + (p[2] - o[2]) * t; let b = 1e9, bn = null, br = 0;
        for (const [j, c] of r.C.entries()) { const vx = c[3] - c[0], vy = c[4] - c[1], vz = c[5] - c[2], u = Math.max(0, Math.min(1, ((x - c[0]) * vx + (y - c[1]) * vy + (z - c[2]) * vz) / (vx * vx + vy * vy + vz * vz))), nx = x - c[0] - u * vx, ny = y - c[1] - u * vy, nz = z - c[2] - u * vz, l = Math.hypot(nx, ny, nz), d = l - c[6] - rb;
          if (d < b) { b = d; bn = l > 1e-6 ? [nx / l, ny / l, nz / l] : [0, 0, 1]; br = j } }
        if (b < 0) { if (d0 === null || b < d0 - 1e-4) { const q = -b + .002; return { x: x + bn[0] * q, y: y + bn[1] * q, z: z + bn[2] * q, n: bn, r, rod: r.off || br > 0 } } }   // loptička, ktorá sa už dotýka, sa smie vzdialiť
        d0 = b }
    } return null }
  // náraz loptičky hrable trochu posunie a pootočí
  function nudge(r, x, y, vx, vy) {
    const s = Math.hypot(vx, vy); if (s < 4) return; const k = Math.min(.3, s * .007) / s, lx = x - r.mx, ly = y - r.my; r.x += vx * k; r.y += vy * k; turn(r, Math.max(-.3, Math.min(.3, (lx * vy - ly * vx) * .012))); moved() }
  const turn = (r, d) => { const x = r.mx, y = r.my, c = Math.cos(d), s = Math.sin(d), dx = r.x - x, dy = r.y - y; r.x = x + dx * c - dy * s; r.y = y + dx * s + dy * c; r.a += d; fit(r) };
  // hrable tesne pri loptičke sa pred úderom odložia (pravidlá to dovoľujú) na najbližšie iné miesto na okraji bunkra, aby rúčka stále ležala na tráve;
  // odlomená rúčka alebo bunker bez iného miesta → len nabok. Vráti true, ak sa posunuli.
  const dist = (x, y, q) => { const c = Math.cos(q.a), s = Math.sin(q.a); return Math.min(segD(x, y, [q.x, q.y], [q.x + c * LEN, q.y + s * LEN]), segD(x, y, [q.x - s * HEAD, q.y + c * HEAD], [q.x + s * HEAD, q.y - c * HEAD])) };
  function clear(x, y, d = .9) {
    let ok = false; for (const r of RK) { const l = dist(x, y, r); if (l >= d) continue; ok = true; const L = r.off ? [] : r.alt.filter(q => dist(x, y, q) > d + .35);
      if (L.length) { const q = L.reduce((a, b) => Math.hypot(b.x - r.x, b.y - r.y) < Math.hypot(a.x - r.x, a.y - r.y) ? b : a); r.x = q.x; r.y = q.y; r.a = q.a }
      else { const c = Math.cos(r.a), s = Math.sin(r.a), sg = (r.mx - x) * -s + (r.my - y) * c < 0 ? -1 : 1; r.x += -s * sg * (d + .35 - l); r.y += c * sg * (d + .35 - l) } fit(r) } if (ok) moved(); return ok }
  // vozík P = { e, n, th, v, hL, hW }: pomaly hrable tlačí pred sebou, rýchlejšie odlomí hlavu; po samotnej rúčke rýchlejší vozík len prejde
  function cart(P, brk, cb) {
    const c = Math.cos(P.th), s = Math.sin(P.th), sg = P.v < 0 ? -1 : 1, sp = Math.abs(P.v), A = P.hL + .04, B = P.hW + .04; if (sp < .05 || P.up > .35) return;   // vo vzduchu ich vozík preskočí
    for (const r of RK) {
      if (r.off && sp >= SMASH || Math.hypot(r.mx - P.e, r.my - P.n) > A + 1.5) continue; let pen = 0, lx = 0, ly = 0;
      for (const q of r.C) for (let k = 0; k <= 4; k++) { const x = q[0] + (q[3] - q[0]) * k / 4, y = q[1] + (q[4] - q[1]) * k / 4, dx = x - P.e, dy = y - P.n, a = (dx * c + dy * s) * sg, b = -dx * s + dy * c; if (Math.abs(a) < A && Math.abs(b) < B && A - a > pen) { pen = A - a; lx = x; ly = y } }
      if (!pen) continue;
      if (sp >= SMASH && brk) { smash(r, brk, sp, c * sg, s * sg); if (cb) cb(true); continue }
      { const t = performance.now(); if (!(t - r.snT < 900) && window.SFX) SFX.iron(3 + sp * 2, "rake", true); r.snT = t }   // v564: dotyk vozíka = železo (raz, kým ich tlačí)
      if (cb && !r.told) { r.told = 1; cb(false) } pen = Math.min(pen, .25); r.x += c * sg * pen; r.y += s * sg * pen; const t = ((lx - r.mx) * s - (ly - r.my) * c) * sg; r.mx += c * sg * pen; r.my += s * sg * pen; turn(r, Math.max(-.08, Math.min(.08, t * pen * .8))); moved() } }
  function smash(r, brk, sp, dx, dy) {   // hlava odletí ako jeden kus, rúčka sa celá odšmykne a ostane ležať
    const m = new THREE.Mesh(geo.clone(), mat); m.applyMatrix4(r.M); scene.add(m); m.updateMatrixWorld(true); im.setMatrixAt(r.i, new THREE.Matrix4().makeScale(0, 0, 0)); im.instanceMatrix.needsUpdate = true;
    m.userData.brk = { n: "hrable", o: m, b: [-.12, .14, -.06, .16, -HEAD - .05, HEAD + .05], k: "metal", snd: "rake", v: [0, .1], list: () => [m] };
    brk.hit([m], Math.min(sp + 1, 7), new THREE.Vector3(dx, 0, -dy), new THREE.Vector3(r.x, m.position.y, -r.y)); scene.remove(m);
    const k = Math.min(sp * .5, 2.4); r.off = true; r.vx = dx * k; r.vy = dy * k; r.w = (r.i % 2 ? 1 : -1) * Math.min(1.6, sp * .25); fit(r); moved() }
  // odlomená rúčka sa po náraze šmýka a trením zastaví
  function tick(dt) { if (!(dt > 0)) return; dt = Math.min(dt, .05); for (const r of RK) { const v = Math.hypot(r.vx, r.vy); if (!v) continue; r.x += r.vx * dt; r.y += r.vy * dt; r.mx += r.vx * dt; r.my += r.vy * dt; const k = Math.max(0, 1 - 5 * dt / v); r.vx *= k; r.vy *= k; r.w *= k; turn(r, r.w * dt); if (!k) r.vx = r.vy = 0; moved() } }
  return { list: RK, mesh: im, setG: f => { g = f; RK.forEach(fit) }, ball, nudge, clear, cart, tick } }
