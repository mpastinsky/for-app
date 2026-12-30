// v688 (Martin 30.12.: „ak hráč čaká na súpera v multiplayeri, môže si okrem jazdenia kúpiť pivo… stojí 1 token, ktorý získa, keď vyhrá jamku“,
// „daj na výber pivo a vodu s citrónom a ukáž aj, ako danú vodu či pivo vypije“): hráč s pohárom vo svojom okne na TV.
// Pohyb = pózy pre makeCheer (cheer.js). Pohár drží pravá ruka; pri pití IK dá okraj pohára presne k perám. Hladina je stále vodorovná a tekutiny je najviac toľko,
// koľko sa pri danom náklone v pohári udrží – pije sa teda samotným nakláňaním. Tokeny a ponuka na mobile: airconsole/tvbridge.js, controller.html.
import { loadGolfer, makeGolfer } from "./golfer.js";
import { bodySeat } from "./seat.js";
import { makeCheer, base, hand, ss, lerpQ } from "./cheer.js";
export const DRINK_T = 11.9, SIP_T = 3.1, KINDS = ["pivo", "voda", "liter"];
// v709 (Martin 30.12.: „za 3 tokeny si môžem dať veľké 1 litrové pivo“): litrový krígeľ, pije sa na tri razy
export const drinkT = kind => kind === "liter" ? 18.4 : DRINK_T;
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
  const big = kind === "liter", beer = big || kind === "pivo", K = big ? 1.36 : 1, R = big ? .054 : beer ? .041 : .035, H = big ? .196 : beer ? .142 : .15, B = beer ? .014 : .01, r = R - .0035, h = H - B, g = new THREE.Group(), V = (x, y) => new THREE.Vector2(x, y), trash = [];
  const M = (o, T = "MeshStandardMaterial") => { const m = new THREE[T](o); trash.push(m); return m }, add = (geo, m, p) => { const e = new THREE.Mesh(geo, m); if (p) e.position.set(...p); e.userData.noSig = 1; trash.push(geo); g.add(e); return e };
  const gm = M({ color: 0xeaf6fb, transparent: true, opacity: .17, roughness: .06, metalness: .1, side: THREE.DoubleSide, depthWrite: false }), em = M({ color: 0xffffff, transparent: true, opacity: .62, roughness: .08, depthWrite: false });
  // stena s hrubým dnom a zaobleným okrajom
  add(new THREE.LatheGeometry([V(0, 0), V(R - .003, 0), V(R, .003), V(R, H - .002), V(R - .0015, H), V(r, H - .002), V(r, B), V(0, B)], 32), gm).renderOrder = 4;
  add(new THREE.TorusGeometry(R - .0018, .0019, 6, 32).rotateX(Math.PI / 2), em, [0, H - .001, 0]).renderOrder = 5; add(new THREE.CylinderGeometry(R - .001, R - .002, B * .8, 32), em, [0, B * .45, 0]).renderOrder = 5;
  let GZ = -R - .006, gy = H * .5;
  if (beer) { gy = H * .52; GZ = -R - .027 * (big ? 1.12 : 1); const c = new THREE.CatmullRomCurve3([[-R + .003, .118], [-R - .018, .121], [-R - .031, .104], [-R - .032, .074], [-R - .029, .044], [-R - .016, .03], [-R + .003, .032]].map(q => new THREE.Vector3(0, q[1] * K, q[0] < -R ? -R + (q[0] + R) * (big ? 1.12 : 1) : q[0])));
    add(new THREE.TubeGeometry(c, 28, big ? .0078 : .0062, 8), M({ color: 0xe4f2f7, transparent: true, opacity: .6, roughness: .08 })).renderOrder = 5;
    const vg = new THREE.BoxGeometry(.0035, h * .72, .0015); const nv = big ? 13 : 10; for (let i = 0; i < nv; i++) { const a = (i + .5) / nv * Math.PI * 2, e = add(vg, em, [Math.cos(a) * R, H * .5, Math.sin(a) * R]); e.rotation.y = -a + Math.PI / 2; e.renderOrder = 5 } }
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
      let a = -.25, b = .4; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (amt(c, u) < vol) a = c; else b = c } const c = (a + b) / 2, on = vol > 0; liq.m.visible = on; if (on) liq.set(() => B, (x, z) => B + y(c, u, x, z));
      if (foam) { const f = .005 + .02 * Math.min(1, vol / .5); foam.set((x, z) => B + y(c, u, x, z), (x, z) => Math.min(H - .001, B + y(c, u, x, z) + f * Math.max(.3, u.y))) }
      for (const e of ice) { const s = e.m.scale.x * .011, yy = B + Math.max(s, y(c, u, e.x, e.z) - e.d); e.m.position.set(e.x, yy, e.z); e.m.rotation.set(...e.r) } },
    dispose() { for (const t of trash) t.dispose() } };
  api.update(new THREE.Vector3(0, 1, 0)); return api;
}

// pohyb: pripiť smerom ku kamere → napiť sa → vydýchnuť → dopiť → spokojne ukázať prázdny pohár
// v702 (Martin 30.12.: „nech to trvá o nejakú sekundu dlhšie“): dlhšie pripitie smerom k súperovi a dlhší záver
// dúšky: [od, do, náklon na začiatku, na konci (rad)]
const SIPS = { n: [[3.2, 5.6, .25, 1.12], [7.3, 9.5, .95, 1.72]], liter: [[3.2, 6.2, .2, .92], [8, 11, .82, 1.24], [12.8, 15.9, 1.1, 1.74]] }, sips = k => SIPS[k] || SIPS.n, up = (t, a, b, x = .45) => ss((t - a) / x) * (1 - ss((t - b) / x));
export function drinkPose(t, kind) {
  const q = base(), s = Math.sin(t * 1.9), L = sips(kind), big = kind === "liter"; let w = 0, a = 0, ah = 0; L.forEach(([t0, t1, a0, a1], i) => { const e = t1 + (i === L.length - 1 ? .3 : 0), k = up(t, t0 - .45, e); if (k > w) { w = k; a = mix(a0, a1, ss((t - t0) / (t1 - t0))) * k } if (i < L.length - 1) ah = Math.max(ah, up(t, t1 + .5, t1 + 1.1, .35)) });
  const toast = up(t, .55, 2.45, .4), end = ss((t - L[L.length - 1][1] - .7) / .5);
  q.b[1] += .003 * s; q.b[0] = .025; q.br = -.025; q.sr = .02; q.fL = [.13, .03, 0, .3, 0]; q.fR = [.15, -.02, 0, .3, 0]; q.sp = .01 * s - .09 * w * Math.min(1, a); q.hp = -.42 * Math.max(0, a - .35) * w + .05 * toast - .05 * ah; q.hy = .1 * Math.sin(t * .5) * (1 - w); q.hr = .06 * ah + .05 * end;
  const P = [mix(mix(-.03, .03, toast), .05, end), mix(mix(-.24, .0, toast), -.06, end), mix(mix(.27, .42, toast), .36, end)], tl = a + .12 * toast + .1 * end;
  q.R = Object.assign(hand(P, [mix(.75, .9, w), -1, -.25], [-.12 * (1 - w), Math.sin(tl), Math.cos(tl)], [-1, 0, 0], 1), { m: w });
  q.L = hand([.17, -.42, .1], [.8, 0, -.7], [-.25, -.8, .45], [-.8, 0, -.5], .4); if (big) q.b[0] = .035, q.sr = .035;   /* ťažší krígeľ: jemný záklon do strany */ return q;
}
// v711 (Martin 30.12.: „ak hráč dopije pri súperovom puttingu pivo, nechaj ho tam dívať sa na jeho loptičku… a ak súper netrafí jamku, nech sa zasmeje“)
export const LAUGH_T = 3.9;   // v722 (Martin 30.12.: „po smiechu sa príliš rýchlo prestal usmievať, troška to spomaľ“): dlhší smiech a úsmev doznieva ešte pár sekúnd
// L = { y, p: smer pohľadu na loptičku voči telu (rad, + jeho vľavo / + dole) }, u = čas smiechu (−1 = nesmeje sa)
export function watchPose(t, L, u, no) {
  const q = base(), s = Math.sin(t * 1.9), w = .5 + .5 * Math.sin(t * .55), k = u < 0 ? 0 : ss(u / .35) * (1 - ss((u - LAUGH_T + 1.1) / 1.1)), b = ss((u - 1.1) / .5) * (1 - ss((u - 2.3) / .5)), sh = Math.sin(u * 27) * k * (1 - .35 * ss((u - 1.8) / 1.2));
  q.b[0] = .03 * (2 * w - 1); q.br = -.03 * (2 * w - 1); q.sr = .025 * (2 * w - 1); q.b[1] += .003 * s + .005 * sh - .012 * k; q.fL = [.13, .03, 0, .3, 0]; q.fR = [.15, -.02, 0, .3, 0];
  q.sp = .01 * s + k * (-.13 + .42 * b) + .028 * sh; q.hy = L.y * (1 - .35 * k); q.hp = L.p * (1 - k) + k * (-.24 + .3 * b) + .03 * sh; q.hr = .09 * k * Math.sin(u * 2.6);
  const l = o => lerpQ({ h: o[0] }, { h: o[1] }, k).h;
  q.R = Object.assign(l([hand([-.03, -.27, .25], [.75, -1, -.25], [-.12, Math.sin(.05), 1], [-1, 0, 0], 1), hand([.0, -.3 + .008 * sh, .29], [.8, -1, -.2], [-.12, .1, 1], [-1, 0, 0], 1)]), { m: 0 });
  q.L = l([hand([.17, -.42, .1], [.8, 0, -.7], [-.25, -.8, .45], [-.8, 0, -.5], .4), hand([-.09, -.31 + .006 * sh, .2 - .03 * b], [1, -.35, -.2], [-1, -.1, .12], [0, -.05, -1], .2)]); if (no) q.R = Object.assign(hand([.17, -.42, .1], [.8, 0, -.7], [-.25, -.8, .45], [-.8, 0, -.5], .4), { m: 0 }); return q }

// v722 (Martin 30.12.: „ak ho trafím do hlavy, trocha sa mu hlava odrazí dozadu, ak trafím pohár, tak sa rozbije, ak brucho, chytí sa za brucho, ak chrbát, chytí sa za chrbát, ak nohu, tak za nohu“)
// H = { z: h hlava, y brucho, c hrudník, k chrbát, a ruka, l noha, g pohár; s: "L"/"R"; d: smer loptičky voči postave [x (+ vľavo), z (+ dopredu)], u: čas }
export const HIT_T = { h: 2.8, y: 3.2, c: 2.8, k: 3.2, a: 2.8, l: 3.4, g: 3.6 };
export function hitPose(H, no) {
  const q = base(), u = H.u, T = HIT_T[H.z], g = ss(u / .3) * (1 - ss((u - T + .7) / .7)), j = Math.exp(-u * 5) * Math.sin(Math.min(u * 9, Math.PI)), [dx, dz] = H.d, F = H.z, s = Math.sin(u * 7) * g; H.g = ss((u - .12) / .3) * (1 - ss((u - T + .7) / .6));
  const w = Math.exp(-u * 2.8) * Math.sin(Math.min(1, u / .09) * Math.PI / 2) * (u < .09 ? 1 : Math.cos((u - .09) * 6));   // hlava: prudko odskočí, dvakrát sa zhúpne
  q.b[2] += .05 * dz * j; q.b[0] += .05 * dx * j; q.fL = [.14, .02, 0, .3, 0]; q.fR = [.15, -.02, 0, .3, 0]; q.sp = .16 * dz * j; q.sr = -.14 * dx * j;
  q.R = no ? hand([.17, -.42, .1], [.8, 0, -.7], [-.25, -.8, .45], [-.8, 0, -.5], .4) : hand([.04, -.27, .3], [.8, -1, -.2], [-.12, .08, 1], [-1, 0, 0], 1); q.L = hand([.15, -.4, .12], [.8, 0, -.8], [-.2, -.8, .5], [-.8, 0, -.5], .3);
  if (F === "h") { q.hp = .75 * dz * w + .1 * g; q.hr = -.6 * dx * w + .05 * s; q.hy = .12 * s; q.sp += .22 * dz * w; q.L.e = [1, -.35, .1]; q.L.p = [0, .12, .2] }
  else if (F === "y") { q.b[2] -= .07 * g; q.b[1] -= .05 * g; q.sp += .48 * g + .03 * s; q.hp = .05 * g - .12 * ss((u - 1) / .5) * g; q.hr = .05 * s; q.L.e = [1, -.3, -.3] }
  else if (F === "c") { q.sp += .2 * g; q.hp = .14 * g; q.hy = .08 * s; q.L.e = [1, -.7, -.1] }
  else if (F === "k") { q.b[2] += .06 * g; q.b[1] -= .02 * g; q.sp -= .24 * g; q.hp = -.16 * g; q.hy = .45 * ss((u - .8) / .5) * g; q.hr = .05 * s; q.L.e = [1, .1, -.9]; q.L.p = [.1, -.34, -.14] }
  else if (F === "a") { q.sp += .1 * g; q.hp = .22 * g; if (H.s === "R") { q.hy = -.35 * g; q.L.e = [1, -.5, .5]; q.L.p = [.05, -.3, .3]; q.R.p = [.06, -.26, .38]; q.sy = -.12 * g } else { q.hy = .4 * g; const f = Math.sin(u * 24) * g; q.L = hand([.13, -.25 + .015 * f, .27], [.7, -.8, -.4], [-.1 + .25 * f, .1, 1], [-.2, -1, 0], .1); H.g = 0 } }
  else if (F === "l") { const m = H.s === "L" ? 1 : -1, hop = Math.abs(Math.sin(u * 6.5)) * g * (u < 2.4 ? 1 : 0); q.b[0] = -.07 * m * g; q.b[1] += .035 * hop - .02 * g; q["f" + H.s] = [.1, .16 * g, .3 * g + .03 * hop, .15, .25 * g]; q["f" + (m > 0 ? "R" : "L")] = [.1 - .04 * g, 0, .035 * hop, .2, .15 * hop]; q.sp += .42 * g; q.sr += -.08 * m * g; q.sy = -.2 * (1 - m) / 2 * g; q.hp = .16 * g; q.L.e = [1, -.2, -.3] }
  else { const a = ss((u - .5) / .4) * g, b = ss((u - 1.5) / .4) * g; q.sp += -.1 * (g - a) + .1 * a; q.hp = .3 * a - .1 * b; q.hy = -.18 * a * (1 - b) + .32 * b * Math.sin((u - 1.5) * 8); H.g = 0;   // pohár: strhne sa, pozrie na prázdnu ruku, rozhodí rukami a krúti hlavou
    const o = c => lerpQ({ h: hand([.1, -.25, .28], [.7, -.9, -.3], [-.1, .1, 1], [c * -.3, 1, 0], .2) }, { h: hand([.27, -.24, .24], [.5, -1, -.4], [.5, .1, .8], [0, 1, -.1], .08) }, b).h; q.R = o(1); q.L = lerpQ({ h: q.L }, { h: o(1) }, a).h }
  q.R.m = 0; return q }

// v727: zvuky (3d/lib/sfx.js): dúšky počas pitia, „aaah“ po poslednom; t0 → t1 = posun času pózy
const sfx = (f, ...a) => { try { const S = window.SFX; return S && S[f] ? S[f](...a) : null } catch (_) { return null } }, WOM = P => P.who === "f" || /^f/.test(P.who || "");
const GL = kind => { const L = sips(kind), o = []; L.forEach(([a, b], i) => { for (let t = a + .35; t < b - .15; t += .62) o.push([t, 0]); if (i === L.length - 1) o.push([b + .75, 1]) }); return o };
// v731 (Martin 30.12.: „pivo nech vypľuje, len ak sa práve napila, nie ak už dopila“): má plné ústa? = počas dúška alebo krátko po ňom, po poslednom už nie
const fresh = (k, t) => sips(k).some(([a, b], i, A) => t > a + .6 && t < b + (i < A.length - 1 ? 1.6 : 0));
const gulps = (G, t0, t1, w) => { if (t1 > t0) for (const [t, e] of G) if (t0 < t && t1 >= t) sfx("sip", e, w) };
// rozbitý pohár: črepy a kvapky letia po zásahu, odrazia sa od zeme a zmiznú; m4 = poloha pohára vo svete, vel = rýchlosť [x, y, z] sveta, floor(x, z) = výška zeme
function shatter(THREE, scene, m4, gl, kind, vel, floor) {
  const beer = kind !== "voda", big = kind === "liter", nS = big ? 26 : 18, nD = Math.round(8 + 40 * gl.vol), nF = beer && gl.vol > .05 ? 12 : 0, tri = new THREE.BufferGeometry(), G = new THREE.Group(), L = [], O = new THREE.Object3D(), v = new THREE.Vector3(), r = () => Math.random() - .5;
  tri.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, .017, 0, -.012, -.01, .002, .013, -.008, 0]), 3)); tri.computeVertexNormals(); const sph = new THREE.SphereGeometry(.0065, 6, 5);
  const add = (geo, mat, n, s0, up) => { const M = new THREE.InstancedMesh(geo, mat, n); M.frustumCulled = false; M.userData.noSig = 1; M.raycast = () => { }; G.add(M); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, R = gl.R * (geo === tri ? 1 : Math.sqrt(Math.random())); v.set(Math.cos(a) * R, Math.random() * gl.H * (geo === tri ? 1 : Math.max(.2, gl.vol)), Math.sin(a) * R).applyMatrix4(m4); const k = .1 + Math.random() * .16;
    L.push({ M, i, p: v.clone(), v: new THREE.Vector3(vel[0] * k + r() * 2.4, vel[1] * k * .5 + .5 + Math.random() * up, vel[2] * k + r() * 2.4), q: new THREE.Euler(a, a * 2, a * 3), w: geo === tri ? 6 + Math.random() * 14 : 0, s: s0 * (.6 + Math.random() * .9), l: 0 }) } return M };
  add(tri, new THREE.MeshStandardMaterial({ color: 0xeaf6fb, transparent: true, opacity: .75, roughness: .05, metalness: .2, side: THREE.DoubleSide }), nS, 1.3, 1.6); if (gl.vol > .03) add(sph, new THREE.MeshStandardMaterial(beer ? { color: 0xe8900c, emissive: 0xb05a00, emissiveIntensity: .45, roughness: .25 } : { color: 0xd4eefa, transparent: true, opacity: .8, roughness: .05 }), nD, 1.2, 2.1); if (nF) add(sph, new THREE.MeshStandardMaterial({ color: 0xfffbee, roughness: .9 }), nF, 1.7, 1.8);
  scene.add(G); let t = 0; const T = 5;
  return { tick(dt) { t += dt; if (t > T) return false; for (let h = dt; h > 0; h -= .02) { const d = Math.min(h, .02); for (const e of L) { if (e.l > 2) continue; e.v.y -= 9.81 * d; e.p.addScaledVector(e.v, d); if (e.w) { e.q.x += e.w * d; e.q.y += e.w * .7 * d } const f = floor(e.p.x, e.p.z) + .006; if (e.p.y < f) { e.p.y = f; if (e.w && e.l < 2) { e.v.y *= -.32; e.v.x *= .5; e.v.z *= .5; e.w *= .4; e.l++ } else { e.l = 3; if (!e.w) e.flat = 1; else e.q.set(1.5, 0, e.q.z) } } } }
      const o = 1 - ss((t - T + 1.2) / 1.2); for (const e of L) { O.position.copy(e.p); O.rotation.copy(e.q); O.scale.setScalar(e.s * o); if (e.flat) O.scale.y *= .3; O.updateMatrix(); e.M.setMatrixAt(e.i, O.matrix) } for (const M of G.children) M.instanceMatrix.needsUpdate = true; return true },
    dispose() { scene.remove(G); for (const M of G.children) { M.material.dispose(); M.dispose() } tri.dispose(); sph.dispose() } };
}
// v724 (Martin 30.12.: „ak súper netrafí jamku na greene a druhý hráč pije pivo, nech sa začne smiať a pritom mu vyšplechne pivo z úst“)
// from() → [x, y, z] ústa vo svete a [x, z] smer tváre; kvapky vyletujú SPIT_T sekúnd, dopadnú a zmiznú
// v731 (Martin 30.12.: „smiech a vyšplechnutie má byť hneď, ako netrafím… najprv sa nafúknu líca a potom to vystrekne“): PUFF = s od minutia jamky po výstrek; u < 0 = nafukuje sa, u = 0 výstrek
export const SPIT_A = 0, SPIT_T = .55, PUFF = 1; const puffAt = u => u < -PUFF ? 0 : ss((u + PUFF - .12) / .5) * (1 + .07 * Math.sin(u * 42) * ss((u + .5) / .3)) * (1 - ss((u - .02) / .4));
function spray(THREE, scene, kind, from, floor) {
  const beer = kind !== "voda", N = 230, F = beer ? 80 : 0, geo = new THREE.SphereGeometry(.006, 6, 5), G = new THREE.Group(), O = new THREE.Object3D(), L = [], r = () => Math.random() - .5, X = new THREE.Vector3();
  const add = (n, mat, s0) => { const M = new THREE.InstancedMesh(geo, mat, n); M.frustumCulled = false; M.userData.noSig = 1; M.raycast = () => { }; G.add(M); O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < n; i++) { M.setMatrixAt(i, O.matrix); L.push({ M, i, t: Math.pow(Math.random(), 1.4) * SPIT_T, s: s0 * (.45 + Math.random() * 1.1), p: null, v: null, f: 0 }) } };
  add(N - F, new THREE.MeshStandardMaterial(beer ? { color: 0xf0a020, emissive: 0xb86400, emissiveIntensity: .5, roughness: .25 } : { color: 0xd4eefa, emissive: 0x6a8894, emissiveIntensity: .4, transparent: true, opacity: .85, roughness: .05 }), 1); if (F) add(F, new THREE.MeshStandardMaterial({ color: 0xfffbee, emissive: 0x666052, roughness: .9 }), 1.35);
  scene.add(G); let t = 0; const T = 3.2;
  return { tick(dt) { t += dt; if (t > T) return false; const [m, d] = from(), k = 1 - ss((t - T + 1) / 1);
      for (const e of L) { if (t < e.t) continue; if (!e.p) { const w = 1 - .55 * e.t / SPIT_T, sp = (1.8 + Math.random() * 2.2) * w, side = r() * .75; e.p = X.set(m[0] + r() * .025, m[1] + r() * .015, m[2] + r() * .025).clone(); e.v = new THREE.Vector3((d[0] - d[1] * side) * sp, (.25 + r() * .8) * w + .25, (d[1] + d[0] * side) * sp) }
        if (!e.f) { const h = Math.min(dt, .05); e.v.y -= 9.81 * h; e.v.multiplyScalar(1 - .9 * h); e.p.addScaledVector(e.v, h); const y = floor(e.p.x, e.p.z) + .004; if (e.p.y < y) { e.p.y = y; e.f = 1 } }
        O.position.copy(e.p); O.rotation.set(0, 0, 0); O.scale.setScalar(e.s * k); if (e.f) { O.scale.y *= .25; O.scale.x *= 1.5; O.scale.z *= 1.5 } O.updateMatrix(); e.M.setMatrixAt(e.i, O.matrix) } for (const M of G.children) M.instanceMatrix.needsUpdate = true; return true },
    dispose() { scene.remove(G); for (const M of G.children) { M.material.dispose(); M.dispose() } geo.dispose() } };
}
// kde v kroku loptičky (o → t vo svete, r = polomer) sa dotkne pohára: 0–1 alebo −1
function glassHit(THREE, T, P, o, e, r) { if (!T.gl.g.visible) return -1; P.obj.updateWorldMatrix(true, false); const M = new THREE.Matrix4().multiplyMatrices(P.obj.matrixWorld, T.gl.g.matrix), I = M.clone().invert(), a = o.clone().applyMatrix4(I), b = e.clone().applyMatrix4(I), n = Math.ceil(a.distanceTo(b) / .012) + 1, v = new THREE.Vector3(), R = T.gl.R + r + .012;
  for (let i = 0; i <= n; i++) { v.lerpVectors(a, b, i / n); if (v.y > -r && v.y < T.gl.H + r && Math.hypot(v.x, v.z) < R) return i / n } return -1 }
const smileAt = kind => t => ss(t / .5) * (1 - Math.max(...sips(kind).map(d => up(t, d[0] - .6, d[1], .35))));

// pohár v pravej ruke postavy P; tick volať po každej póze
export function holdGlass(THREE, G, P, kind) {
  const H = n => new THREE.Vector3().fromArray(G.bones.find(b => b[0] === n)[2]), gl = makeGlass(THREE, kind), sc = 1 / G.scale, wr = P.bones.find(b => b.name === "wrist.R"), hw = H("wrist.R");
  const k = H("finger3-1.R").sub(hw), len = k.length(), n = new THREE.Vector3().crossVectors(H("finger5-1.R").sub(H("finger2-1.R")), k).multiplyScalar(-1).normalize(), x = k.clone().normalize(), z = n.addScaledVector(x, -n.dot(x)).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.clone().negate(), y.negate(), z)), pos = x.clone().multiplyScalar(len * (kind !== "voda" ? 1.02 : .98)).addScaledVector(z, kind !== "voda" ? .027 : .02).sub(gl.grip.clone().multiplyScalar(sc).applyQuaternion(q)), loc = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(sc, sc, sc)), u = new THREE.Vector3();
  // pery: stred vrcholov úsmevu na osi tváre (v sústave hlavy)
  const A = G.body.attributes.position.array, m = new THREE.Vector3(); let c = 0; for (const i of G.smile.id) if (Math.abs(A[i * 3]) < .01) { m.x += A[i * 3]; m.y += A[i * 3 + 1]; m.z += A[i * 3 + 2]; c++ } m.multiplyScalar(1 / (c || 1)).sub(H("head"));
  gl.g.matrixAutoUpdate = false; P.obj.add(gl.g);
  return { gl, mouth: m, lip: gl.lip.clone().applyMatrix4(loc), tick() { gl.g.matrix.multiplyMatrices(wr.matrixWorld, loc); gl.g.matrixWorldNeedsUpdate = true; const e = gl.g.matrix.elements; gl.update(u.set(e[1], e[5], e[9]).normalize()) }, dispose() { P.obj.remove(gl.g); gl.dispose() } };
}

// v702 (Martin 30.12.: „umožni dať si pivo či limonádu aj vo vozíku, aby to súper mohol vidieť“): vodič g (golfer.js seatDriver) pije pravou rukou, ľavá drží volant.
// Pohár berie z držiaka vedľa sedadla a na konci ho tam vráti. tick() volať hneď po póze na volante; false = dopil.
export function cartDrink(THREE, G, g, kind) {
  const T = holdGlass(THREE, G, g, kind), C = makeCheer(THREE, G, g, { lip: T.lip, mouth: T.mouth }), B = n => g.bones.find(b => b.name === n), nk = B("neck01"), hd = B("head"), R = g.bones.filter(b => /^(upperarm01|lowerarm0[12]|wrist|finger.*)\.R$/.test(b.name)), Q0 = R.map(() => new THREE.Quaternion()), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
  const IN = .55, T1 = drinkT(kind), END = IN + T1, HOLD = hand([-.1, -.42, .27], [1, -.2, -.6], [-.1, -.1, 1], [-1, 0, 0], 1); let t = 0, l = 0, yw = 0, sh = null, tb = -1; T.gl.g.visible = false; const gu = GL(kind), wo = WOM(g); sfx("drinkLoad");
  // v709 (Martin 30.12.: „keď pije hráč to pivo či limonádu, nech je otočený vždy k súperovi“): trup sa pootočí o tretinu, zvyšok krk a hlava; pohár ide za hlavou
  const YA = new THREE.Vector3(0, 1, 0), pq = new THREE.Quaternion(), S1 = B("spine02"), S2 = B("spine01"), turnY = (b, a) => { b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(YA, a); b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); b.updateMatrixWorld(true) };
  return { kind, get t() { return Math.max(0, (tb < 0 ? t : tb) - IN) }, glassHit: (o, e, r) => tb < 0 ? glassHit(THREE, T, g, o, e, r) : -1,
    smash(vel) { if (tb >= 0) return; let s = g.obj; while (s.parent) s = s.parent; const y = g.obj.getWorldPosition(new THREE.Vector3()).y; sh = shatter(THREE, s, new THREE.Matrix4().multiplyMatrices(g.obj.matrixWorld, T.gl.g.matrix), T.gl, kind, vel, () => y); T.gl.g.visible = false; tb = t; t = Math.max(t, END + IN * .2) }, get vol() { return T.gl.vol },
    get yaw() { return yw },
    // look = uhol k súperovi voči smeru vozíka (rad, + vľavo) alebo null
    tick(look) { const now = performance.now(), dt = l ? Math.min(.1, (now - l) / 1000) : 0; t += l ? Math.min(.1, (now - l) / 1000) : 0; if (tb < 0) gulps(gu, t - dt - IN, t - IN, wo); l = now; if (sh && !sh.tick(dt)) { sh.dispose(); sh = null } if (t >= END + IN * 2) { T.gl.g.visible = false; return !!sh }
      const p = drinkPose(Math.max(0, Math.min(T1, t - IN)), kind), k = Math.min(ss(t / IN), 1 - ss((t - END - IN) / IN)), a = Math.min(ss((t - IN) / IN), 1 - ss((t - END) / IN));   // k: volant → držiak, a: držiak → pitie
      if (look != null) { let u = Math.atan2(Math.sin(look), Math.cos(look)); if (Math.abs(u) > 2.6 && yw) u = Math.abs(u) * Math.sign(yw); yw += (Math.max(-1.35, Math.min(1.35, u)) - yw) * (1 - Math.exp(-dt * 4)) }
      const Y = yw * k; if (Math.abs(Y) > .01) { C.keepL(() => { turnY(S1, Y * .17); turnY(S2, Y * .17) }, Math.min(1, Math.abs(Y) / .12)); turnY(nk, Y * .26); turnY(hd, Y * .4) }
      nk.quaternion.multiply(q.setFromAxisAngle(X, p.hp * .4 * a)); hd.quaternion.multiply(q.setFromAxisAngle(X, p.hp * .6 * a)); nk.updateMatrixWorld(true); R.forEach((b, i) => Q0[i].copy(b.quaternion));
      const w0 = 1 - p.R.m, h = lerpQ({ R: HOLD }, { R: Object.assign({}, p.R, { m: 0, p: [p.R.p[0], p.R.p[1] + .13 * w0, p.R.p[2] + .03 * w0] }) }, a).R; h.m = p.R.m * a; C.reachR(h, Y * (.2 + .46 * p.R.m) * a); if (k < 1) R.forEach((b, i) => b.quaternion.copy(q.copy(Q0[i]).slerp(b.quaternion, k))); B("upperarm01.R").updateMatrixWorld(true);
      T.gl.g.visible = tb < 0 && t > IN && t < END + IN; T.tick(); return true },
    dispose() { if (sh) sh.dispose(); T.dispose(); C.dispose() } };
}

// hráč s nápojom na ihrisku; o = { scene, look, kind, at: [x, y], dir: [dx, dy] ku kamere, g, gv, sun, lo, }; move(at, dir) = postaviť sa inam
export async function drink(THREE, o) {
  const G = await loadGolfer(THREE, o.look), P = makeGolfer(THREE, G, { lo: o.lo, shadow: true, scene: o.scene }), gv = o.gv || o.g, sc = G.scale, N = new THREE.Vector3(), O = new THREE.Vector3(); let cx, cy, dx, dy, rx, ry, h, ca, sa;
  const move = (at, dir) => { [cx, cy] = at; const l = Math.hypot(...dir) || 1, a = Math.atan2(dir[0], -dir[1]); dx = dir[0] / l; dy = dir[1] / l; rx = -dy; ry = dx; h = gv(cx, cy); ca = Math.cos(a); sa = Math.sin(a);
    P.obj.position.set(cx, h, -cy); P.obj.rotation.y = a; N.set(-(o.g(cx + .4, cy) - o.g(cx - .4, cy)) / .8, 1, (o.g(cx, cy + .4) - o.g(cx, cy - .4)) / .8).normalize(); O.set(cx, h, -cy).addScaledVector(N, .025) }; move(o.at, o.dir);
  const T = holdGlass(THREE, G, P, o.kind), DT = drinkT(o.kind), sm0 = smileAt(o.kind), C = makeCheer(THREE, G, P, { at: t => { let q = !W ? drinkPose(t, o.kind) : lerpQ(drinkPose(DT, o.kind), watchPose(t - W.t0, W, W.u < 0 ? -1 : t - W.u, no), ss((t - W.t0) / .7)); if (F && !W && F.u < LAUGH_T) q = lerpQ(q, watchPose(F.u + PUFF, F, Math.max(-1, F.u < 0 ? -1 : F.u)), ss((F.u - F.u0) / .28) * (1 - ss((F.u - LAUGH_T + .6) / .6))); { const u = F && !W && F.wet ? F.u : -9, p = u > -9 ? puffAt(u) : 0, w = u < 0 ? 0 : ss(u / .1) * (1 - ss((u - .65) / .4)); if (p > .01) { q.sp -= .07 * p; q.hp -= .1 * p; q.b[1] += .006 * p; q.hr += .012 * p * Math.sin(u * 42) } if (w > 0) { q.sp += .34 * w; q.hp += .32 * w; q.b[2] -= .03 * w } } if (!H) return q;
      const e = HIT_T[H.z], a = lerpQ(q, hitPose(H, no), ss(H.u / .07) * (no && !W ? 1 : 1 - ss((H.u - e + .5) / .5))); if (H.g > .01 && H.b) { const m = hh.p; m.copy(H.lp).applyMatrix4(H.b.matrixWorld); hh.n.copy(H.ln).transformDirection(H.b.matrixWorld); if (H.z === "l") { m.setFromMatrixPosition(H.kn.matrixWorld); m.y += .02; m.z += .07; hh.n.set(H.s === "L" ? .5 : .1, .3, 1).normalize() } if (H.z === "a") { m.setFromMatrixPosition(H.el.matrixWorld).lerp(hh.s.setFromMatrixPosition(H.wr.matrixWorld), .42); m.y += .035; m.z += .02; hh.n.set(.1, .75, .65).normalize() }
        if (!H.st) H.st = bodySeat(THREE, P, H.z, H.s, m); const wl = H.st.wide; if (H.z === "y" || H.z === "c") { m.x = Math.max(.01, Math.min(.13 * wl, m.x)); if (H.z === "y") m.y = Math.max(m.y, hh.s.setFromMatrixPosition(H.nv.matrixWorld).y) } if (H.z === "k") { m.x = Math.max(0, m.x); m.y = Math.max(m.y, hh.s.setFromMatrixPosition(H.nv.matrixWorld).y) }
        a.L.hold = H.st.place(m, hh.n, hh.s.setFromMatrixPosition(P.bones.find(b => b.name === "lowerarm01.L").matrixWorld), H.g); a.L.c += ((H.z === "l" || H.z === "a" ? .12 : .04) - a.L.c) * H.g } return a }, smile: t => { if (!H && F && !W && F.wet && F.u < 0) return sm0(t) * (1 - ss((F.u + PUFF) / .2)); if (H) return -.45 * ss(H.u / .12) * (1 - ss((H.u - HIT_T[H.z] + .5) / .5)); if (!W) return Math.max(no ? 0 : sm0(t), F ? 1.12 * ss((F.u - .1) / .3) * (1 - ss((F.u - LAUGH_T) / 1.4)) : 0); const u = W.l0 == null ? -1 : t - W.l0; return Math.max(1 - ss((t - W.t0) / .8), u < 0 ? 0 : 1.12 * ss(u / .25) * (1 - .4 * ss((u - LAUGH_T + .6) / 1.4)) * (1 - ss((u - LAUGH_T - 1.8) / 2.6))) }, puff: t => H || no || !F || W || !F.wet ? 0 : puffAt(F.u), open: t => { if (H || no) return 0; const u = F && !W ? F.u : W && W.l0 != null ? t - W.l0 : -9, wet = F && !W && F.wet; if (u < 0) return wet ? -.22 * puffAt(u) : 0; const g = (1 - ss((u - LAUGH_T + .7) / .7)); return g * (wet && u < .45 ? .3 * ss(u / .06) : 1) * ss(u / .1) * (.5 + .5 * Math.sin(u * 19) ** 2) }, lip: T.lip, mouth: T.mouth, gnd: (u, w) => Math.max(-.15, Math.min(.15, gv(cx + (ca * u + sa * w) * sc, cy - (-sa * u + ca * w) * sc) - h)) / sc });
  // F = smiech počas pitia (pitie zatiaľ stojí), spat: 0 ešte nevyprskol, 2 práve (alebo už) áno; sy = kvapky
  let F = null, spat = 0, sy = null, la = null; const gu = GL(o.kind), wo = WOM(P), hush = () => { if (la) la(); la = null }, haha = () => { hush(); la = sfx("laugh", wo) }; sfx("drinkLoad"); const spit = () => { spat = 2; if (sy) sy.dispose(); const v = new THREE.Vector3(), hd = P.bones.find(b => b.name === "head"); sy = spray(THREE, o.scene, o.kind, () => { P.obj.updateWorldMatrix(true, false); v.copy(T.mouth).applyMatrix4(hd.matrixWorld).applyMatrix4(P.obj.matrixWorld); const a = Math.atan2(dy, dx) + (W ? W.y * .65 : 0); return [[v.x, v.y, v.z], [Math.cos(a), -Math.sin(a)]] }, (x, z) => gv(x, -z)) };
  let H = null, no = false, sh = null, mk = null; const hh = { p: new THREE.Vector3(), n: new THREE.Vector3(), m: new THREE.Vector3(), k: new THREE.Vector3(), s: new THREE.Vector3(), at: new THREE.Vector3() }, bone = n => P.bones.find(b => b.name === n);
  const loc = v => { const x = v[0], z = -v[1], l = Math.hypot(x, z) || 1; return [(x * ca - z * sa) / l, (x * sa + z * ca) / l] }, react = (z, extra, marks) => { F = null; hush(); H = Object.assign({ z, u: 0, g: 0 }, extra); if (mk) mk.dispose(); mk = marks ? marks(THREE, o.scene, P, z === "g" && o.kind === "voda" ? "w" : z, z === "h", .32, HIT_T[z]) : null; if (mk) mk.hide(cam) };
  // h = zásah z bonk.js strike(), vel = [vx, vy] loptičky pred nárazom (ihrisko); vráti miesto zásahu
  const hit = (h, vel, marks) => { if (H && H.u < .7) return null; const p = h.p.clone().applyMatrix4(P.obj.matrixWorld.clone().invert()), n = h.n.join(), s = /\.L/.test(n) && !/\.R/.test(n) ? "L" : /\.R/.test(n) && !/\.L/.test(n) ? "R" : p.x > 0 ? "L" : "R", b = bone(h.n[0]) || P.bones[0], c = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld), d = loc(vel);
    const z = h.z === "h" ? "h" : /arm|wrist/.test(n) ? "a" : h.z === "l" ? "l" : /upperleg/.test(n) && !/upperleg.*upperleg/.test(n) ? "l" : p.z < c.z - .03 ? "k" : /neck|spine01/.test(h.n[0]) && p.y > c.y - .16 ? "c" : "y", nr = new THREE.Vector3(p.x - c.x, z === "h" ? .02 : 0, p.z - c.z); if (/arm/.test(n)) nr.set(-.4, .1, .9); if (z === "y" || z === "c") nr.set(nr.x * .5, 0, .16); if (z === "k") nr.set(nr.x * .4, 0, -.16); nr.normalize();
    const I = b.matrixWorld.clone().invert(); react(z, { s, d, b, nv: bone("spine03"), kn: bone("lowerleg01." + s), el: bone("lowerarm01.R"), wr: bone("wrist.R"), lp: p.clone().applyMatrix4(I), ln: nr.transformDirection(I) }, marks); return z };
  const smash = (vel, marks) => { if (no) return; P.obj.updateWorldMatrix(true, false); sh = shatter(THREE, o.scene, new THREE.Matrix4().multiplyMatrices(P.obj.matrixWorld, T.gl.g.matrix), T.gl, o.kind, [vel[0], vel[2] || 0, -vel[1]], (x, z) => gv(x, -z)); no = true; T.gl.g.visible = false; react("g", { s: "R", d: loc(vel) }, marks) };
  o.scene.add(P.obj);
  const cam = new THREE.PerspectiveCamera(34, 1, .3, o.far || 1500);
  // plynule sa otáča za súperom (kamera jeho okna alebo jeho vozík)
  let W = null; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hv = new THREE.Vector3(), hb = P.bones.find(b => b.name === "head");
  // look = [x, y, z] loptičky: oči sú na nej hneď, hlava ich dobieha, telo sa pridá až pri veľkom uhle; pri smiechu sa otočí k súperovi (opp)
  const watch = (b, opp, dt) => { if (!W) W = { t0: C.t, u: -1, y: 0, p: 0, turn: 0 }; const lg = W.u >= 0 && C.t >= W.u && C.t - W.u < LAUGH_T; if (H) { C.eyes(0, 0); return } if (W.u >= 0 && !lg && C.t >= W.u) W.u = -1;
    const T = lg && opp ? opp : b; hv.setFromMatrixPosition(hb.matrixWorld).multiplyScalar(sc); const ex = cx + ca * hv.x + sa * hv.z, ey = cy + sa * hv.x - ca * hv.z, ez = h + hv.y + .06, rel = () => wrap(Math.atan2(T[0] - ex, -(T[1] - ey)) - Math.atan2(dx, -dy)); let r = rel();
    if (Math.abs(r) > .6) W.turn = 1; else if (Math.abs(r) < .2) W.turn = 0; if (W.turn) { face(T[0], T[1], dt * .6); r = rel() }
    const D = Math.hypot(T[0] - ex, T[1] - ey), pt = lg && opp ? 0 : Math.atan2(ez - b[2], Math.max(.4, D)), cl = (v, m) => Math.max(-m, Math.min(m, v)), k = 1 - Math.exp(-dt * 5); W.y += (cl(r * .8, 1.05) - W.y) * k; W.p += (cl(pt * .62, .6) - W.p) * k;
    const on = ss((C.t - W.t0) / .4); C.eyes(cl(r - W.y, .5) * on, (lg ? 0 : cl(pt - W.p, .42)) * on) };
  const face = (x, y, dt) => { const a0 = Math.atan2(dy, dx), l = Math.hypot(x - cx, y - cy); if (l < .5) return; let d = Math.atan2(y - cy, x - cx) - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .01) return; const a = a0 + d * (1 - Math.exp(-dt * 3.5)); move([cx, cy], [Math.cos(a), Math.sin(a)]) };
  return { cam, kind: o.kind, move, face, watch, get watching() { return !!W }, laugh() { if (H) return false; if (!W) { if (F || no) return false; const wet = !spat && fresh(o.kind, C.t); F = { u: wet ? -PUFF : -.35, y: 0, p: 0, wet }; F.u0 = F.u; if (wet) spat = 2; return true } if (W.u >= 0) return false; W.l0 = W.u = C.t + .35; W.ha = 1; return true }, get left() { return F ? Math.max(0, LAUGH_T - F.u) : W && W.u >= 0 ? Math.max(0, W.u + LAUGH_T - C.t) : 0 }, get laughing() { return F ? F.u < LAUGH_T : !!W && W.u >= 0 && C.t < W.u + LAUGH_T }, get at() { return [cx, cy, h] }, get dir() { return [dx, dy] }, get t() { return C.t }, get vol() { return T.gl.vol }, P, hit, smash, glassHit: (a, b, r) => no ? -1 : glassHit(THREE, T, P, a, b, r), get reacting() { return H ? H.z : "" }, get broken() { return no }, done: () => !H && !(F && F.u < LAUGH_T) && (no || C.t >= drinkT(o.kind)),
    tick(dt) { if (sh && !sh.tick(dt)) { sh.dispose(); sh = null } if (H) { H.u += dt; if (H.u >= HIT_T[H.z]) { H = null; if (mk) mk.dispose(); mk = null } } if (sy && !sy.tick(dt)) { sy.dispose(); sy = null } if (F && !W) { const a = F.u; F.u += dt; if (a < .1 && F.u >= .1) haha(); if (F.wet && a < SPIT_A && F.u >= SPIT_A) spit(); if (F.u > LAUGH_T + 1.4) F = null } else if (F) F = null; if (W && W.ha && C.t >= W.l0 + .1) { W.ha = 0; haha() }
      const go = !(H || F && F.u < LAUGH_T), t0 = C.t; C.set(go ? t0 + dt : t0, dt); if (go && !no && !W) gulps(gu, t0, t0 + dt, wo); if (mk && H) mk.tick(H.u); T.tick(); P.shadow(!!o.sun, o.sun, N, O);
      const z = W ? ss((C.t - W.t0) / 1.5) : 0, D = 2.75 - .95 * z, b = -.42 + .5 * ss(C.t / drinkT(o.kind)), X = dx * Math.cos(b) + rx * Math.sin(b), Y = dy * Math.cos(b) + ry * Math.sin(b), x = cx + X * D, y = cy + Y * D; cam.position.set(x, Math.max(h + 1.5, o.g(x, y) + .5), -y); cam.lookAt(cx, h + 1.36 + .12 * z, -cy); cam.updateMatrixWorld() },
    dispose() { hush(); if (sh) sh.dispose(); if (sy) sy.dispose(); if (mk) mk.dispose(); T.dispose(); C.dispose(); P.shadow(false); P.unshadow(); o.scene.remove(P.obj); P.sk.dispose() } };
}
