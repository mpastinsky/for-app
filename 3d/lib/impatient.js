// v695 (Martin 30.12.: „ak v multiplayeri na drivingu niekto čaká pri súťaži na odpálenie súpera, lebo už si minul všetkých 5 loptičiek, daj mu polohu, ako by netrpezlivo čakal“):
// hráč odloží palicu na zem, postaví sa čelom k súperovi a strieda netrpezlivé postoje: ruky v bok, pohľad na hodinky, založené ruky, „no tak, ideme!“; popritom klope nohou.
// v708 (Martin 30.12.: „nech sa pozerá na toho druhého hráča“): telo aj hlava sú stále otočené k súperovi, len pri hodinkách sa na chvíľu pozrie dole.
// Pózy sú vypočítané (ciele rúk a nôh ako v cheer.js). P = postava hráča na range, G = jej model.
// v733 (Martin 31.12.: „najprv nechaj hráča pozerať sa na toho druhého a ak mu to trvá dlhšie, potom spustí netrpezlivé čakanie“): najprv CALM sekúnd pokojne stojí a sleduje súpera;
// calm() (súper práve odpálil) čas vynuluje a hráč sa znova upokojí.
import { makeCheer, base, hand, ss, lerpQ } from "./cheer.js";
export const CALM = 12;
const X = .5, HY = .05, HZ = .146, HL = -.055;
// klopkanie špičkou o zem, päta ostáva na mieste (makeCheer inak dvíha pätu); q.f? = [x, z, výška, špička von, náklon]
const tap = (x, z, y, k) => { const a = -.3 * k, s = Math.sin(a), c = Math.cos(a), up = HY * c + HZ * s - HY, back = HZ * (1 - c) + HY * s; return [x, z + (HL * (1 - c) + HY * s) - back, (HY * c + HL * s - HY) - up, y, a] };
const beat = (t, on = 1) => { const u = t * 2.3 % 1; return on * (u < .55 ? Math.sin(u / .55 * Math.PI) : 0) }, win = (t, a, b, x = .4) => ss((t - a) / x) * (1 - ss((t - b + x) / x));
let W = 0;   // o koľko je postava širšia než bežná
const idle = (q, t) => { q.b[1] += .003 * Math.sin(t * 2.1) };
export const POSES = [
  // založené ruky, klope nohou, pokrúti hlavou
  [5.2, (q, t) => { const n = win(t, 2.6, 4.6), s = Math.sin((t - 2.6) * 6) * n, h = win(t, 1.1, 2.4, .5); q.b[0] = -.045; q.br = .05; q.sr = -.03; q.sp = -.05 - .03 * h; q.hp = -.02 + .1 * n - .1 * h; q.hy = .22 * s; q.hr = -.04; q.fL = tap(.16, .1, .5, beat(t, 1 - h)); q.fR = [.11, -.03, 0, .25, 0];
    const u = .012 * h; q.L = hand([-.235 + .1 * W, -.235 + u, .215 + .12 * W], [.55, -1, .1], [-1, .16, -.12], [0, -.1, -1], .25); q.R = hand([-.225, -.175 + u, .265 + .12 * W], [.6, -1, .15], [-1, .02, -.22], [-.1, -.1, -1], .3) }],
  // hodinky na ľavej ruke: pozrie, poklope po nich, zdvihne hlavu k súperovi
  [4.6, (q, t) => { const l = win(t, .1, 2.9), k = win(t, 1.1, 2.7, .3), m = Math.max(0, Math.sin(t * 15)) * k, w = 1 - ss((t - 3.4) / .6); q.b[0] = .03; q.br = -.035; q.sr = .02; q.hp = .34 * l - .06 * (1 - l); q.hy = .24 * l; q.dn = l; q.hr = .05 * l; q.sp = .05 * l; q.fL = [.13, 0, 0, .3, 0]; q.fR = tap(.15, .08, .45, beat(t, 1 - l));
    q.L = lerp(hand([.12, -.42, .1], [.6, 0, -1], [-.1, -1, .2], [-1, 0, 0], .4), hand([-.09, -.2, .29], [1, -.75, .05], [-1, .12, .12], [.05, -.75, -.7], .55), w);
    q.R = lerp(HIP(1), hand([-.14, -.13 + .035 * (1 - m / Math.max(k, .01) * k), .33], [1, -.7, .1], [-.75, -.5, .35], [-.2, -.7, -.7], 2), k) }],
  // ruky v bok, prenáša váhu, vzdych, klope nohou
  [5, (q, t) => { const s = ss((t - 2.3) / .6), h = win(t, 1.2, 2.5, .5), d = 1 - 2 * s; q.b[0] = -.05 * d; q.br = .06 * d; q.sr = -.05 * d; q.sp = -.03 - .06 * h; q.hp = -.2 * h + .02; q.hr = -.07 * d; q.hy = .1 * d; q.fL = s < .5 ? tap(.17, .08, .5, beat(t, 1 - 2 * s)) : [.17, .08, 0, .5, 0]; q.fR = s > .5 ? tap(.17, .08, .5, beat(t, 2 * s - 1)) : [.17, .08, 0, .5, 0]; q.fL[1] -= .08 * s; q.fR[1] -= .08 * (1 - s); q.L = HIP(); q.R = HIP(1) }],
  // „no tak, ideme!“: rozhodí rukami k súperovi, potom si ich spustí k bokom
  [3.4, (q, t) => { const o = win(t, .2, 2.4, .45), p = Math.sin(t * 9) * .02 * o; q.b[1] -= .01 * o; q.sp = .04 * o; q.hp = -.05 * o; q.hr = .1 * o; q.hy = -.05; q.fL = [.15, 0, 0, .3, 0]; q.fR = [.15, .05, 0, .3, 0];
    for (const c of ["L", "R"]) q[c] = lerp(hand([.12, -.44, .08], [.5, 0, -1], [0, -1, .15], [-1, 0, 0], .3), hand([.2, -.22 + p, .3], [.5, -1, -.4], [.45, .1, .85], [0, 1, -.1], .08), o) }]
];
const HIP = r => hand([.085 - (r ? .16 : 0) * W, -.4, .035], [1, .1, -.5], [-.72, -.5, .5], [-.55, .2, -.8], .3);
const lerp = (a, b, k) => lerpQ({ h: a }, { h: b }, k).h;
const SUM = POSES.reduce((s, p) => s + p[0], 0);
// póza v čase t (dookola, medzi postojmi plynulý prechod)
// look = o koľko je hlava pootočená voči telu (rad), aby hľadel na súpera
export function waitPose(t, w = 0, look = 0) { W = w; let u = t % SUM, i = 0; while (u >= POSES[i][0]) u -= POSES[i++][0]; const run = (i, u) => { const q = base(); POSES[i][1](q, u); idle(q, t); q.hy += look * (1 - (q.dn || 0)); return q }, q = run(i, u); if (u >= X || t < X) return q;
  const j = (i + POSES.length - 1) % POSES.length; return lerpQ(run(j, POSES[j][0] + u), q, ss(u / X)) }

// pokojné sledovanie: ruky voľne pri tele, pomaly prenáša váhu
export function calmPose(t, look = 0) { const q = base(), s = Math.sin(t * .42), k = ss((s + .6) / 1.2) * 2 - 1; idle(q, t); q.b[0] = .035 * k; q.br = -.035 * k; q.sr = .03 * k; q.hr = .02 * k; q.hy = look + .03 * Math.sin(t * .7); q.hp = -.02; q.fL = [.13, .02, 0, .3, 0]; q.fR = [.13, -.02, 0, .3, 0]; return q }

// at = [x, y] kde stojí, dir = [dx, dy] k súperovi (look(dx, dy) ho zmení); o = { gv zem, g, sun, i (poradie hráča – každý začína iným postojom) }
export function makeWait(THREE, G, P, o) {
  const [cx, cy] = o.at, h = o.gv(cx, cy), HEAD = .38, sc = G.scale, T0 = POSES.slice(0, (o.i || 0) % POSES.length).reduce((s, p) => s + p[0], 0);
  // hlava mieri presne na súpera, telo je pootočené o HEAD smerom na lúku (ku kamere)
  let cT = 0, m = 1, iT = 0; let to = 0, eye = 0, a = 0, ca = 1, sa = 0; const wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), look = (dx, dy) => { const y = eye = Math.atan2(dx, -dy); to = y + HEAD * (wrap(Math.PI - y) > 0 ? 1 : -1) }, turn = v => { a = wrap(v); ca = Math.cos(a); sa = Math.sin(a) }; look(...o.dir); turn(to); let lk = 0; const YX = new THREE.Vector3(0, 1, 0);
  const p1 = new THREE.Vector3(cx, h, -cy), q1 = new THREE.Quaternion(), p0 = P.obj.position.clone(), q0 = P.obj.quaternion.clone(), B0 = P.bones.map(b => b.quaternion.clone()), r0 = P.bones[0].position.clone(), N = new THREE.Vector3(-(o.g(cx + .4, cy) - o.g(cx - .4, cy)) / .8, 1, (o.g(cx, cy + .4) - o.g(cx, cy - .4)) / .8).normalize(), O = p1.clone().addScaledVector(N, .025), v = new THREE.Vector3(), qt = new THREE.Quaternion();
  const C = makeCheer(THREE, G, P, { at: t => { const c = m > 0 ? calmPose(t, lk) : null, w = m < 1 ? waitPose(iT + T0, Math.max(0, (G.girth || 1) - 1), lk) : null; return !w ? c : !c ? w : lerpQ(w, c, ss(m)) }, smile: () => -.35 * (1 - m), gnd: (u, w) => Math.max(-.15, Math.min(.15, o.gv(cx + (ca * u + sa * w) * sc, cy - (-sa * u + ca * w) * sc) - h)) / sc });
  // palica leží na zemi vedľa neho, hlavou dopredu
  const k = Object.keys(P.club).find(k => P.club[k].visible), club = k && P.club[k], cp = club && club.position.clone(), cq = club && club.quaternion.clone(), c1 = new THREE.Vector3(-.58, .03, -.45), cl = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2 + .035);
  return { get t() { return C.t }, get mood() { return 1 - m }, look, calm() { cT = 0 },
    tick(dt) { cT += dt; m = Math.max(0, Math.min(1, m + (cT < CALM ? dt : -dt) / .8)); if (m >= 1) iT = 0; else iT += dt; const e = wrap(to - a); turn(a + e * (1 - Math.exp(-dt * 3))); q1.setFromAxisAngle(YX, a); { lk = Math.max(-1.1, Math.min(1.1, wrap(eye - a))) } P.obj.position.copy(p1); P.obj.quaternion.copy(q1); C.set(C.t + dt, dt); const w = ss(C.t / .7);   // prvých 0,7 s sa z postoja pri loptičke plynulo otočí
      if (w < 1) { P.obj.position.lerpVectors(p0, p1, w); P.obj.quaternion.slerpQuaternions(q0, q1, w); P.bones.forEach((b, i) => { if (/^tail/.test(b.name)) return; qt.copy(b.quaternion); b.quaternion.slerpQuaternions(B0[i], qt, w) }); v.copy(P.bones[0].position); P.bones[0].position.lerpVectors(r0, v, w); P.bones[0].parent.updateMatrixWorld(true); if (P.tail) P.tail() }
      if (club) { club.position.lerpVectors(cp, c1, w); club.quaternion.slerpQuaternions(cq, cl, w) } },
    shadow() { P.shadow(!!o.sun, o.sun, N, O) },
    dispose() { C.dispose() } };
}
