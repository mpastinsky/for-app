// v687 (Martin 30.12.: „ak hráč čaká na súpera v multiplayeri, môže si okrem jazdenia kúpiť pivo… stojí 1 token, ktorý získa, keď vyhrá jamku“,
// „daj na výber pivo a vodu s citrónom a ukáž aj, ako danú vodu či pivo vypije“): hráč s pohárom vo svojom okne na TV.
// Pohyb = pózy pre makeCheer (cheer.js). Pohár drží pravá ruka; pri pití IK dá okraj pohára presne k perám. Hladina je stále vodorovná a tekutiny je najviac toľko,
// koľko sa pri danom náklone v pohári udrží – pije sa teda samotným nakláňaním. Tokeny a ponuka na mobile: airconsole/tvbridge.js, controller.html.
import { loadGolfer, makeGolfer } from "./golfer.js";
import { makeCheer, base, hand, ss } from "./cheer.js";
export const DRINK_T = 10.4, KINDS = ["pivo", "voda"];
const mix = (a, b, k) => a + (b - a) * k, SEG = 20, RING = [.35, .7, 1];

// stĺpec tekutiny v pohári s polomerom r: spodok a vrch sú ľubovoľné funkcie (x, z) → y
function column(THREE, r, mat) {
  const X = [0], Z = [0]; for (const k of RING) for (let i = 0; i < SEG; i++) { const a = i / SEG * Math.PI * 2; X.push(Math.cos(a) * r * k); Z.push(Math.sin(a) * r * k) }
  const n = X.length, o = n - SEG, P = new Float32Array((n + SEG * 2) * 3), I = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG; I.push(0, 1 + j, 1 + i); for (let q = 0; q < 2; q++) { const a = 1 + q * SEG, b = a + SEG; I.push(a + i, a + j, b + i, a + j, b + j, b + i) } const a = n + i, b = n + j, c = a + SEG, d = b + SEG; I.push(a, c, b, b, c, d) }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .08, 0), .3);
  const m = new THREE.Mesh(g, mat); m.userData.noSig = 1;
  return { m, X, Z, set(lo, hi) { for (let i = 0; i < n; i++) { P[i * 3] = X[i]; P[i * 3 + 1] = hi(X[i], Z[i]); P[i * 3 + 2] = Z[i] }
    for (let i = 0; i < SEG; i++) { const x = X[o + i], z = Z[o + i]; for (const [k, y] of [[0, hi(x, z)], [1, lo(x, z)]]) { const q = (n + k * SEG + i) * 3; P[q] = x; P[q + 1] = y; P[q + 2] = z } } g.attributes.position.needsUpdate = true; g.computeVertexNormals() } };
}
// plátok citróna: kôra, biela dužina, mesiačiky
function lemonTex(THREE) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), D = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(64, 64, r, 0, 7); x.fill() }; D(64, "#f2c40f"); D(57, "#fdf6d0");
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; x.fillStyle = "#f7dc3c"; x.beginPath(); x.moveTo(64 + Math.cos(a) * 7, 64 + Math.sin(a) * 7); x.arc(64, 64, 52, a - .29, a + .29); x.closePath(); x.fill() } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }

// pohár v sústave: y = os (hore), +x = strana, z ktorej sa pije, −z = k dlani. { g, r, h, grip: stred úchopu, update(g⃗) }
export function makeGlass(THREE, kind) {
  const beer = kind === "pivo", R = beer ? .041 : .035, H = beer ? .142 : .15, B = beer ? .014 : .01, r = R - .0035, h = H - B, g = new THREE.Group(), V = (x, y) => new THREE.Vector2(x, y), trash = [];
  const M = (o, T = "MeshStandardMaterial") => { const m = new THREE[T](o); trash.push(m); return m }, add = (geo, m, p) => { const e = new THREE.Mesh(geo, m); if (p) e.position.set(...p); e.userData.noSig = 1; trash.push(geo); g.add(e); return e };
  const gm = M({ color: 0xeaf6fb, transparent: true, opacity: .17, roughness: .06, metalness: .1, side: THREE.DoubleSide, depthWrite: false }), em = M({ color: 0xffffff, transparent: true, opacity: .62, roughness: .08, depthWrite: false });
  // stena s hrubým dnom a zaobleným okrajom
  add(new THREE.LatheGeometry([V(0, 0), V(R - .003, 0), V(R, .003), V(R, H - .002), V(R - .0015, H), V(r, H - .002), V(r, B), V(0, B)], 32), gm).renderOrder = 4;
  add(new THREE.TorusGeometry(R - .0018, .0019, 6, 32).rotateX(Math.PI / 2), em, [0, H - .001, 0]).renderOrder = 5; add(new THREE.CylinderGeometry(R - .001, R - .002, B * .8, 32), em, [0, B * .45, 0]).renderOrder = 5;
  let GZ = -R - .006, gy = H * .5;
  if (beer) { gy = H * .52; GZ = -R - .027; const c = new THREE.CatmullRomCurve3([[-R + .003, .118], [-R - .018, .121], [-R - .031, .104], [-R - .032, .074], [-R - .029, .044], [-R - .016, .03], [-R + .003, .032]].map(q => new THREE.Vector3(0, q[1], q[0])));
    add(new THREE.TubeGeometry(c, 28, .0062, 8), M({ color: 0xe4f2f7, transparent: true, opacity: .6, roughness: .08 })).renderOrder = 5;
    const vg = new THREE.BoxGeometry(.0035, h * .72, .0015); for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * Math.PI * 2, e = add(vg, em, [Math.cos(a) * R, H * .5, Math.sin(a) * R]); e.rotation.y = -a + Math.PI / 2; e.renderOrder = 5 } }
  const liq = column(THREE, r - .0004, M(beer ? { color: 0xe8900c, emissive: 0xb05a00, emissiveIntensity: .55, roughness: .25, side: THREE.DoubleSide } : { color: 0xbfe3f2, transparent: true, opacity: .5, roughness: .05, depthWrite: false, side: THREE.DoubleSide })), foam = beer ? column(THREE, r - .0004, M({ color: 0xfffbee, emissive: 0x666052, roughness: .95, side: THREE.DoubleSide })) : null;
  for (const c of [liq, foam]) if (c) { g.add(c.m); c.m.renderOrder = 2; trash.push(c.m.geometry) }
  const ice = []; if (!beer) { const t = lemonTex(THREE), side = M({ color: 0xf2c40f, roughness: .6 }), face = M({ map: t, roughness: .55 }), geo = new THREE.CylinderGeometry(.027, .027, .005, 28).rotateX(Math.PI / 2); trash.push(t);
    const L = add(geo, side, [-R - .001, H + .008, 0]); L.material = [side, face, face]; const L2 = add(geo, side); L2.material = [side, face, face]; L2.scale.setScalar(.8); ice.push({ m: L2, x: .006, z: .004, d: .03, r: [.5, .5, .2] });
    const im = M({ color: 0xffffff, transparent: true, opacity: .5, roughness: .1, depthWrite: false }), ig = new THREE.BoxGeometry(.02, .02, .02); [[-.013, .011], [.012, -.012], [-.008, -.014]].forEach((p, i) => { const m = add(ig, im); m.renderOrder = 3; ice.push({ m, x: p[0], z: p[1], d: .006 + .004 * i, r: [.3 * i, i * 1.1, .4] }) }) }
  // hladina: rovina kolmá na tiaž (u = smer nahor v sústave pohára); c = výška roviny pre daný objem
  let vol = beer ? .8 : .86; const { X, Z } = liq, y = (c, u, x, z) => Math.max(0, Math.min(h, (c - u.x * x - u.z * z) / Math.max(.05, u.y))), W = X.map((_, i) => i ? RING[(i - 1) / SEG | 0] : .2);
  const amt = (c, u) => { let s = 0, w = 0; for (let i = 0; i < X.length; i++) { s += W[i] * y(c, u, X[i], Z[i]); w += W[i] } return s / w / h };
  const api = { g, R, H, grip: new THREE.Vector3(0, gy, GZ), lip: new THREE.Vector3(R, H, 0), get vol() { return vol },
    update(u) { const cl = -Math.hypot(u.x, u.z) * r + h * Math.max(.05, u.y), cap = u.y <= .02 ? 0 : amt(cl, u); if (cap < vol) vol = cap; if (vol < .012) vol = 0;
      let a = -.2, b = .3; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (amt(c, u) < vol) a = c; else b = c } const c = (a + b) / 2, on = vol > 0; liq.m.visible = on; if (on) liq.set(() => B, (x, z) => B + y(c, u, x, z));
      if (foam) { const f = .005 + .02 * Math.min(1, vol / .5); foam.set((x, z) => B + y(c, u, x, z), (x, z) => Math.min(H - .001, B + y(c, u, x, z) + f * Math.max(.3, u.y))) }
      for (const e of ice) { const s = e.m.scale.x * .011, yy = B + Math.max(s, y(c, u, e.x, e.z) - e.d); e.m.position.set(e.x, yy, e.z); e.m.rotation.set(...e.r) } },
    dispose() { for (const t of trash) t.dispose() } };
  api.update(new THREE.Vector3(0, 1, 0)); return api;
}

// pohyb: pripiť smerom ku kamere → napiť sa → vydýchnuť → dopiť → spokojne ukázať prázdny pohár
const D1 = [2.1, 4.5], D2 = [6.2, 8.7], up = (t, a, b, x = .45) => ss((t - a) / x) * (1 - ss((t - b) / x));
export function drinkPose(t) {
  const q = base(), s = Math.sin(t * 1.9), w1 = up(t, D1[0] - .45, D1[1]), w2 = up(t, D2[0] - .45, D2[1]), w = Math.max(w1, w2), toast = up(t, .55, 1.35, .4), end = ss((t - 9.1) / .5), ah = up(t, 5.0, 5.6, .35);
  const p1 = Math.max(0, Math.min(1, (t - D1[0]) / (D1[1] - D1[0]))), p2 = Math.max(0, Math.min(1, (t - D2[0]) / (D2[1] - D2[0] - .3))), a = (w1 >= w2 ? mix(.25, 1.12, ss(p1)) : mix(.95, 1.72, ss(p2))) * w;   // náklon pohára (rad)
  q.b[1] += .003 * s; q.b[0] = .025; q.br = -.025; q.sr = .02; q.fL = [.13, .03, 0, .3, 0]; q.fR = [.15, -.02, 0, .3, 0]; q.sp = .01 * s - .09 * w * Math.min(1, a); q.hp = -.42 * Math.max(0, a - .35) * w + .05 * toast - .05 * ah; q.hy = .1 * Math.sin(t * .5) * (1 - w); q.hr = .06 * ah + .05 * end;
  const P = [mix(mix(-.03, .03, toast), .05, end), mix(mix(-.24, .0, toast), -.06, end), mix(mix(.27, .42, toast), .36, end)], tl = a + .12 * toast + .1 * end;
  q.R = Object.assign(hand(P, [mix(.75, .9, w), -1, -.25], [-.12 * (1 - w), Math.sin(tl), Math.cos(tl)], [-1, 0, 0], 1), { m: w });
  q.L = hand([.17, -.42, .1], [.8, 0, -.7], [-.25, -.8, .45], [-.8, 0, -.5], .4); return q;
}
const smileAt = t => ss(t / .5) * (1 - Math.max(up(t, D1[0] - .6, D1[1], .35), up(t, D2[0] - .6, D2[1], .35)));

// pohár v pravej ruke postavy P; tick volať po každej póze
export function holdGlass(THREE, G, P, kind) {
  const H = n => new THREE.Vector3().fromArray(G.bones.find(b => b[0] === n)[2]), gl = makeGlass(THREE, kind), sc = 1 / G.scale, wr = P.bones.find(b => b.name === "wrist.R"), hw = H("wrist.R");
  const k = H("finger3-1.R").sub(hw), len = k.length(), n = new THREE.Vector3().crossVectors(H("finger5-1.R").sub(H("finger2-1.R")), k).multiplyScalar(-1).normalize(), x = k.clone().normalize(), z = n.addScaledVector(x, -n.dot(x)).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.clone().negate(), y.negate(), z)), pos = x.clone().multiplyScalar(len * (kind === "pivo" ? 1.02 : .98)).addScaledVector(z, kind === "pivo" ? .027 : .02).sub(gl.grip.clone().multiplyScalar(sc).applyQuaternion(q)), loc = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(sc, sc, sc)), u = new THREE.Vector3();
  // pery: stred vrcholov úsmevu na osi tváre (v sústave hlavy)
  const A = G.body.attributes.position.array, m = new THREE.Vector3(); let c = 0; for (const i of G.smile.id) if (Math.abs(A[i * 3]) < .01) { m.x += A[i * 3]; m.y += A[i * 3 + 1]; m.z += A[i * 3 + 2]; c++ } m.multiplyScalar(1 / (c || 1)).sub(H("head"));
  gl.g.matrixAutoUpdate = false; P.obj.add(gl.g);
  return { gl, mouth: m, lip: gl.lip.clone().applyMatrix4(loc), tick() { gl.g.matrix.multiplyMatrices(wr.matrixWorld, loc); gl.g.matrixWorldNeedsUpdate = true; const e = gl.g.matrix.elements; gl.update(u.set(e[1], e[5], e[9]).normalize()) }, dispose() { P.obj.remove(gl.g); gl.dispose() } };
}

// hráč s nápojom na ihrisku; o = { scene, look, kind, at: [x, y], dir: [dx, dy] ku kamere, g, gv, sun, lo, layer (vidno ho len v jeho okne) }
export async function drink(THREE, o) {
  const G = await loadGolfer(THREE, o.look), P = makeGolfer(THREE, G, { lo: o.lo, shadow: true, scene: o.scene }), [cx, cy] = o.at, l = Math.hypot(...o.dir) || 1, dx = o.dir[0] / l, dy = o.dir[1] / l, rx = -dy, ry = dx, gv = o.gv || o.g, h = gv(cx, cy), a = Math.atan2(dx, -dy), ca = Math.cos(a), sa = Math.sin(a), sc = G.scale;
  P.obj.position.set(cx, h, -cy); P.obj.rotation.y = a; const N = new THREE.Vector3(-(o.g(cx + .4, cy) - o.g(cx - .4, cy)) / .8, 1, (o.g(cx, cy + .4) - o.g(cx, cy - .4)) / .8).normalize(), O = new THREE.Vector3(cx, h, -cy).addScaledVector(N, .025);
  const T = holdGlass(THREE, G, P, o.kind), C = makeCheer(THREE, G, P, { at: drinkPose, smile: smileAt, lip: T.lip, mouth: T.mouth, gnd: (u, w) => Math.max(-.15, Math.min(.15, gv(cx + (ca * u + sa * w) * sc, cy - (-sa * u + ca * w) * sc) - h)) / sc });
  const old = new Set(o.scene.children); o.scene.add(P.obj); if (o.layer) { P.obj.traverse(e => e.layers.set(o.layer)); P.shadow(true, o.sun, N, O); for (const e of o.scene.children) if (e.isMesh && (!old.has(e) || e.isSkinnedMesh && e.skeleton === P.sk || e.renderOrder === 30 && e.geometry === G.hand)) e.layers.set(o.layer) }
  const cam = new THREE.PerspectiveCamera(34, 1, .3, o.far || 1500); if (o.layer) cam.layers.enable(o.layer);
  return { cam, kind: o.kind, get t() { return C.t }, get vol() { return T.gl.vol }, done: () => C.t >= DRINK_T,
    tick(dt) { C.set(C.t + dt, dt); T.tick(); P.shadow(!!o.sun, o.sun, N, O);
      const D = 2.75, b = -.42 + .5 * ss(C.t / DRINK_T), X = dx * Math.cos(b) + rx * Math.sin(b), Y = dy * Math.cos(b) + ry * Math.sin(b), x = cx + X * D, y = cy + Y * D; cam.position.set(x, Math.max(h + 1.5, o.g(x, y) + .5), -y); cam.lookAt(cx, h + 1.36, -cy); cam.updateMatrixWorld() },
    dispose() { T.dispose(); C.dispose(); P.shadow(false); P.unshadow(); o.scene.remove(P.obj); P.sk.dispose() } };
}
