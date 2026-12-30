// v676 (Martin 30.12.: „v hre multiplayer po ukončení každej jamky zobraz víťaza ako sa teší, krátko tancuje, alebo nejaké iné gestá víťaza. Rovnako aj na driving range pri súťaži 5 loptičiek“):
// oslava víťaza. Pohyb sa počíta (bez klipov): boky, trup, hlava, členky a zápästia majú ciele v sústave postavy (čelom +z, vľavo +x), kĺby dorátajú leg a arm.
// Každá oslava = radosť na začiatku + krátky tanec + rozlúčka, zakaždým iná kombinácia. P = makeGolfer(...), G = model hráča.
import { loadGolfer, makeGolfer } from "./golfer.js";
import { fistQ, pinchQ } from "./wave.js";
export const CHEER_T = 7.4;
export const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }, PI2 = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;

// póza: b = posun bokov [x, y, z], by/br/bp = otočenie / náklon do strany / predklon bokov, sy/sr/sp = to isté pre trup, hy/hr/hp = hlava,
// f = chodidlá [x, z, výška, špička von, päta hore], h = ruky { p: zápästie voči ramenu [von, hore, dopredu] v m, e: smer lakťa, k: smer prstov, n: smer dlane, c: 0 otvorená – 1 päsť, 2 = ukazovák }
export const base = () => ({ b: [0, -.02, 0], by: 0, br: 0, bp: 0, sy: 0, sr: 0, sp: 0, hy: 0, hr: 0, hp: 0, fL: [.14, 0, 0, .25, 0], fR: [.14, 0, 0, .25, 0],
  L: { p: [.13, -.47, .06], e: [.4, 0, -1], k: [.05, -1, .15], n: [-1, 0, 0], c: .35 }, R: { p: [.13, -.47, .06], e: [.4, 0, -1], k: [.05, -1, .15], n: [-1, 0, 0], c: .35 } });
export const hand = (p, e, k, n, c) => ({ p, e, k, n, c });
// --- radosť ---
const JOY = {
  // päsť: podrep s nápriahom lakťa, dva prudké údery päsťou, druhá ruka v boku
  fist(q, t) { const u = t * 1.25, a = u % 1, s = u < 2 ? ss(a / .32) * (1 - ss((a - .6) / .4)) : 0, w = ss(t / .25); q.b[1] -= .05 * w + .05 * s; q.bp = .08 * s; q.sp = .12 * s - .04; q.sy = .22 * s; q.fL = [.2, .05, 0, .35, 0]; q.fR = [.2, -.06, 0, .4, 0];
    q.R = hand([.1 + .04 * s, mix(.02, -.23, s), mix(.36, .2, s)], [.55, -.8, -.5], [-.1, mix(.85, .55, s), .55], [-.2, -.2, -1], 1); q.L = hand([.2, -.42, .1 + .06 * s], [.8, 0, -.7], [-.05, -.6, .8], [-1, -.1, 0], 1); q.hp = .1 * s - .06; q.hy = -.1 },
  // skok s rukami hore
  jump(q, t) { const T = .78, u = Math.min(t / T, 2.999), a = u % 1, up = a > .3 && a < .8 ? Math.sin((a - .3) / .5 * Math.PI) : 0, sq = a < .3 ? Math.sin(a / .3 * Math.PI) : a >= .8 ? Math.sin((a - .8) / .2 * Math.PI) * .8 : 0; q.b[1] += .2 * up - .1 * sq; q.air = .2 * up; const w = ss((t - .12) / .3);
    q.fL = [.15, -.05 * up, up * .17, .25, .55 * up]; q.fR = [.15, -.1 * up, up * .2, .25, .7 * up]; for (const s of ["L", "R"]) q[s] = hand([.18 + .05 * up, mix(-.35, .47 - .05 * sq, w), mix(.15, .06, w)], [1, -.3, -.15], [.25, 1, .05], [0, 0, 1], .9); q.hp = -.24 * w; q.sp = -.06 * up + .1 * sq },
  // obe päste k sebe (ÁNO!) a potom ruky od seba
  yes(q, t) { const s = t < .9 ? ss(t / .3) : 1 - ss((t - .9) / .35), o = ss((t - .95) / .4), r = Math.sin(t * 26) * .012 * s; q.b[1] -= .07 * s; q.sp = .16 * s - .1 * o; q.hp = .16 * s - .26 * o; q.fL = [.19, 0, 0, .35, 0]; q.fR = [.19, 0, 0, .35, 0];
    for (const c of ["L", "R"]) q[c] = hand([mix(mix(.12, .0, s), .36, o), mix(mix(-.4, -.16, s) + r, .30, o), mix(.27, .14, o)], [1, -.9, -.3], [mix(-.2, .5, o), mix(.8, .9, o), mix(.6, .15, o)], [mix(-.5, -.1, o), 0, mix(-1, 1, o)], mix(1, .05, o)) }
};
// --- tanec --- (B = doba, 0,5 s)
const B = .5, DANCE = {
  // kroky do strán, ruky striedavo ako pri behu, boky do rytmu
  step(q, t) { const u = t / B, s = Math.sin(u * Math.PI), b = Math.abs(Math.cos(u * Math.PI)); q.b[0] = .085 * s; q.b[1] -= .035 + .03 * b; q.br = -.09 * s; q.by = .16 * s; q.sr = .11 * s; q.sy = -.3 * s; q.hr = .07 * s; q.hy = .12 * s; q.fL = [.18, 0, .05 * Math.max(0, -s), .3, .35 * Math.max(0, -s)]; q.fR = [.18, 0, .05 * Math.max(0, s), .3, .35 * Math.max(0, s)];
    for (const [c, d] of [["L", 1], ["R", -1]]) { const m = d * s; q[c] = hand([.1 + .02 * m, -.2 + .1 * m, .3 + .06 * m], [.75, -.8, -.45], [-.22, .3 + .25 * m, .85], [-1, -.1, -.1], 1) } },
  // disko: ukazovákom hore do strany a dole krížom, druhá ruka v bok
  disco(q, t) { const u = t / B, m = .5 - .5 * Math.cos(u * Math.PI), k = ss((m - .03) / .94), s = 1 - 2 * k; q.b[0] = -.075 * s; q.b[1] -= .03 + .025 * Math.abs(Math.sin(u * Math.PI)); q.br = .09 * s; q.sr = -.13 * s; q.sy = -.25 * (1 - k) + .32 * k; q.by = .1 * s; q.fL = [.2, .02, 0, .35, 0]; q.fR = [.2, 0, .03 * k, .45, .3 * k];
    q.R = hand([mix(.27, -.26, k), mix(.42, -.36, k), mix(.08, .3, k)], [.8, -.6, -.4], [mix(.45, -.5, k), mix(.85, -.75, k), mix(.1, .45, k)], [mix(-.6, .3, k), mix(.3, -.2, k), mix(.6, -.9, k)], 2); q.L = hand([.02, -.42, .1], [1, .15, -.35], [-.75, -.35, .5], [-.4, -.4, -.8], .55); q.hy = -.35 * (1 - k) + .35 * k; q.hp = -.22 * (1 - k) + .12 * k },
  // twist: kolená a boky proti trupu, lakte pri tele
  twist(q, t) { const u = t / B, s = Math.sin(u * PI2 * .75), d = .5 - .5 * Math.cos(t * PI2 / 3); q.b[1] -= .06 + .07 * d; q.by = .42 * s; q.sy = -.75 * s; q.sp = .08; q.hy = .2 * s; q.br = .04 * s; q.fL = [.15, .02, .012, .1 + .45 * s, .22]; q.fR = [.15, -.02, .012, .1 - .45 * s, .22];
    for (const [c, m] of [["L", 1], ["R", -1]]) q[c] = hand([.13, -.2 + .07 * s * m, .27 + .07 * s * m], [.85, -.7, -.5], [-.15, .35, .9], [-1, -.15, 0], 1) },
  // ruky hore, dlane dopredu, poskakovanie do rytmu
  roof(q, t) { const u = t / B, p = Math.abs(Math.sin(u * Math.PI)), s = Math.sin(u * Math.PI / 2 + .4); q.b[1] -= .07 * (1 - p); q.b[0] = .05 * s; q.br = -.05 * s; q.sr = .09 * s; q.hp = -.12 - .1 * p; q.hr = .06 * s; for (const c of ["L", "R"]) { q["f" + c] = [.17, 0, .03 * p, .3, .35 * p]; q[c] = hand([.1, .37 + .09 * p, .12], [1, -.3, .1], [.12, 1, -.12 + .2 * p], [.1, .1, 1], .08) } }
};
// shuffle (Martin 30.12., podľa jeho videa): poskok s kolenom hore → dopad dozadu, druhá noha výkrok na pätu, strany sa striedajú po 0,467 s; na konci vysoký výkop s rukami nad hlavou.
// kľúče [fáza 0 … 2, hodnoty …] jednej strany, druhá je posunutá o 1; medzi nimi hladká krivka
const HB = .467, ST = 2.62, FOOT = [[0, .24, -.12, .36, -.55, .9], [.2, .27, -.16, .23, -.35, .8], [.42, .23, -.18, 0, .12, .4], [.68, .2, -.17, 0, .22, .28], [1, .05, -.02, 0, .2, 0], [1.2, .09, .07, .012, .2, -.05], [1.42, .2, .27, .015, .38, -.38], [1.66, .22, .31, 0, .42, -.46], [1.83, .18, .06, .15, .02, .25]],
  ARM = [[0, .38, -.27, .03], [.45, .43, -.13, .02], [.72, .33, -.2, .2], [1, -.07, -.13, .3], [1.45, .02, -.03, .31], [1.75, .24, -.3, .2]],
  curve = (K, p) => { const n = K.length; p = ((p % 2) + 2) % 2; let i = n - 1; while (i && K[i][0] > p) i--; const at = j => { const m = ((j % n) + n) % n, d = Math.floor(j / n) * 2; return [K[m][0] + d, K[m]] }, [t0, a] = at(i - 1), [t1, b] = at(i), [t2, c] = at(i + 1), [t3, e] = at(i + 2), h = t2 - t1, u = (p - t1) / h, u2 = u * u, u3 = u2 * u; return b.slice(1).map((v, j) => { const w = c[j + 1], m1 = (w - a[j + 1]) / (t2 - t0) * h, m2 = (e[j + 1] - v) / (t3 - t1) * h; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * w + (u3 - u2) * m2 }) };
DANCE.shuffle = (q, t) => {
  const p = .45 + Math.min(t, ST + .2) / HB, c = Math.cos(p * Math.PI), h = Math.cos(p * PI2); q.b[0] = .05 * c - .035 * Math.sin(p * Math.PI); q.b[1] += -.022 + .036 * h; q.b[2] = -.02 + .02 * h; q.sp = .05 + .05 * h; q.sy = -.24 * c; q.by = .14 * c; q.sr = .13 * c; q.br = -.07 * c; q.hr = -.07 * c; q.hy = .04 * c; q.hp = -.05 * h;
  for (const [s, o] of [["R", 0], ["L", 1]]) { const f = curve(FOOT, p + o); f[2] = Math.max(0, f[2]); q["f" + s] = f; const k = .5 + .5 * Math.cos((p + o - .12) * Math.PI), a = lerpH(hand([0, 0, 0], [.75, -.4, -.7], [-.86, .3, .42], [-.25, -.85, -.45], .55), hand([0, 0, 0], [.5, .1, -1], [.8, -.55, .1], [-.5, -.75, -.3], .3), k); a.p = curve(ARM, p + o); q[s] = a }
  // záver: znožmo s rukami pri hrudi → koleno hore → výkop, ruky vystreté hore → späť
  const u = t - ST; if (u > -.12) { const e = base(), up = ss((u - .16) / .26), kk = ss((u - .34) / .24), dn = ss((u - .96) / .42), k = up * (1 - dn), v = kk * (1 - dn), sq = Math.sin(Math.PI * Math.max(0, Math.min(1, (u + .1) / .34))); e.b = [.035 * k, -.02 - .05 * sq + .012 * k, -.03 * v]; e.sp = .1 * sq - .12 * v; e.bp = -.15 * v; e.hp = .16 * v; e.sr = -.03 * k; e.by = .08 * k;
    e.fR = [mix(.11, .1, k), mix(mix(.02, .2, k), .66, v), mix(.42 * k, .76, v), .12, mix(.55 * k, -.5, v)]; e.fL = [mix(.11, .05, k), 0, 0, .2, .12 * k]; const g = ss((u - .12) / .4), j = ss((u - 1) / .35);
    for (const s of ["L", "R"]) { const in1 = hand([.05, -.2, .27], [.9, -.7, -.3], [-.2, .85, .5], [-.4, -.2, -.9], .8), mid = hand([.1, .14, .24], [1, .1, .1], [-.25, .9, .1], [-.2, .1, 1], .5), hi = hand([.05, .54, .03], [1, -.1, .1], [.03, 1, 0], [0, 0, 1], .35); e[s] = lerpH(lerpH(lerpH(in1, mid, ss(g / .5)), hi, ss((g - .4) / .6)), base()[s], j) }
    Object.assign(q, lerpQ({ ...q }, e, ss((u + .12) / .22))) } };
// boogie (Martin 30.12., podľa jeho druhého videa): ruky na hrudi, záklon → hlboký predklon → ruky hore s poskokmi → otočka do výpadu doľava → nízky zhup doprava. Kľúčové pózy s časom z videa (− V0 s)
const V0 = 3.25; let BK = null; const boogieKeys = () => {
  const P = (o, h) => { const q = { ...base(), ...o }; if (h) { q.L = hand(...(h.L || h)); q.R = hand(...(h.R || h)) } return q }, W = { fL: [.2, 0, 0, .4, 0], fR: [.2, 0, 0, .4, 0] }, S = { fL: [.17, -.08, 0, .35, 0], fR: [.12, .2, 0, .15, 0] };
  const LAP = [[-.01, -.12, .2], [1, -.35, -.1], [-.75, .6, .15], [-.1, -.1, -1], .85], TOP = [[.2, .42, .07], [1, -.3, -.1], [.22, 1, .02], [0, .05, 1], 0], TOP2 = [[.23, .43, .02], [1, -.3, -.1], [.28, 1, -.05], [0, .1, 1], 0], TOP3 = [[.12, .5, .02], [1, -.2, 0], [.1, 1, -.05], [0, .1, 1], 0], EAR = [[.15, .17, .15], [1, -.25, -.15], [-.16, 1, .02], [0, 0, 1], 0];
  const back = P({ ...W, b: [0, -.05, .05], bp: -.1, sp: -.24, hp: -.5 }, LAP), back2 = P({ ...W, b: [0, -.035, .06], bp: -.12, sp: -.28, hp: -.58 }, LAP), bow = P({ ...W, b: [0, -.15, -.2], bp: .72, sp: .8, hp: .3 }, LAP), rise = P({ fL: [.19, -.03, 0, .4, 0], fR: [.17, .1, .06, .25, .2], b: [0, -.07, -.03], bp: .1, sp: .2, hp: .06 }, [[.14, .08, .17], [1, .1, -.1], [-.5, .7, .3], [-.2, -.2, 1], .15]);
  const up = P({ ...S, b: [.02, -.03, .06], sp: -.08, hp: -.06, sr: -.03 }, TOP), up2 = P({ ...S, b: [.02, -.03, .07], sp: -.15, hp: -.22, sr: -.03, by: -.05 }, TOP2), up3 = P({ ...S, b: [.01, -.015, .07], sp: -.17, hp: -.38 }, TOP3), ear = P({ fL: S.fL, fR: [.13, .13, .05, .2, .28], b: [.04, -.05, .02], sp: .04, hp: .04, sr: .04 }, EAR);
  const sweep = P({ fL: [.17, -.06, 0, .5, 0], fR: [.12, .16, 0, .05, .2], b: [.05, -.03, .05], by: .2, sy: .3, sp: -.1, hp: -.1, hy: .25 }, { L: [[.4, .24, .16], [.6, -.8, 0], [.7, .4, .2], [0, -.8, .5], .15], R: [[-.2, .2, .27], [1, .2, .1], [-1, .1, .1], [0, -.7, .6], .15] }), FACE = [[.0, .1, .29], [.55, -.9, .1], [-.35, .75, -.35], [-.2, -.35, -1], .5];
  const turn = P({ fL: [.24, -.02, 0, .9, 0], fR: [.3, -.14, .13, -.3, .5], b: [.09, -.06, .02], by: .6, sy: .55, sp: -.05, hy: .35 }, { L: [[.08, .14, .32], [.7, -.8, .1], [-.3, .6, .4], [0, -.6, -.8], .3], R: [[-.08, .12, .3], [1, -.4, .1], [-.8, .3, .3], [0, -.7, -.5], .3] });
  const L = { fL: [.38, .02, 0, .95, 0], fR: [.46, -.1, 0, -.35, .25] }, lunge = P({ ...L, b: [.1, -.12, 0], by: .65, sy: .55, sp: .05, bp: .05, hy: .35 }, FACE), lunge2 = P({ ...L, fR: [.46, -.1, 0, -.1, .08], b: [.12, -.17, 0], by: .6, sy: .5, sp: .3, bp: .16, hy: .3, hp: -.15, sr: -.14 }, [[.03, -.02, .36], [.5, -1, 0], [-.15, .75, .1], [-.2, .1, -1], .75]);
  const BEL = [[-.03, -.22, .33], [.8, -.8, -.2], [-.2, .35, 1], [-.3, .9, -.2], .9], low = P({ fL: [.42, .02, 0, .7, 0], fR: [.46, -.06, 0, .25, 0], b: [.04, -.23, -.05], by: .3, sy: .2, sp: .35, bp: .2, hp: -.1 }, BEL), low2 = P({ fL: [.44, .02, 0, .5, -.12], fR: [.44, -.02, 0, .5, 0], b: [-.07, -.27, -.06], by: 0, sy: -.12, sp: .34, bp: .22, hp: -.02 }, BEL), lowR = P({ fL: [.48, .02, .02, .35, -.35], fR: [.42, 0, 0, .75, 0], b: [-.18, -.29, -.05], by: -.3, sy: -.5, sp: .34, bp: .2, hy: -.2, hp: .05 }, [[-.02, -.13, .28], [.8, -.8, -.1], [-.3, .8, .3], [-.2, .2, -1], .85]);
  const step = P({ fL: [.24, 0, .06, .3, .15], fR: [.26, 0, 0, .4, 0], b: [-.1, -.1, -.02], sp: .1, bp: .05 });
  return [[3.3, back], [3.58, back2], [3.88, back], [4.2, bow], [4.32, bow], [4.5, rise], [4.66, up], [4.9, up], [5.27, ear], [5.5, up2], [5.72, up2], [6.13, ear], [6.33, up2], [6.42, up2], [6.6, ear], [6.8, up2], [7, ear], [7.22, up3], [7.42, up3], [7.6, sweep], [7.8, turn], [7.98, lunge], [8.12, lunge], [8.45, lunge2], [8.72, low], [8.88, low2], [9.03, lowR], [9.16, lowR], [9.34, step], [9.55, base()]] };
DANCE.boogie = (q, t) => { const K = BK = BK || boogieKeys(), v = t + V0; let i = 0; while (i < K.length - 2 && v > K[i + 1][0]) i++; Object.assign(q, lerpQ(K[i][1], K[i + 1][1], ss((v - K[i][0]) / (K[i + 1][0] - K[i][0])))) };
// --- rozlúčka ---
export const BYE = {
  wave(q, t) { const s = Math.sin(t * PI2 * 1.7), w = ss(t / .3); q.b[0] = .03; q.sr = .05; q.hr = .06; q.hy = .06; q.R = hand([.2 + .07 * s, mix(-.2, .36, w), .16], [1, -.8, -.1], [.28 * s + .05, 1, .05], [0, .1, 1], .06) },
  // poklona s rukou na hrudi
  bow(q, t) { const w = ss(t / .4), k = ss((t - .15) / .45) * (1 - ss((t - 1.05) / .5)); q.bp = .42 * k; q.sp = .34 * k; q.hp = .1 * k; q.b[2] = -.1 * k; q.b[1] -= .02 * k; q.R = hand([mix(.12, -.2, w), mix(-.4, -.15, w), mix(.1, .21, w)], [1, -.5, .1], [-1, .12, .1], [.1, 0, -1], .12); q.L = hand([mix(.13, .32, w), -.36, mix(.06, -.06, w)], [.6, .2, -1], [.5, -.8, 0], [-.3, -.2, 1], .1); q.fR = [.12, -.05, 0, .35, 0] },
  // bozk do publika
  kiss(q, t) { const o = ss((t - .55) / .4), w = ss(t / .35); q.hp = -.08 * o; q.sr = -.03; q.b[0] = -.02; q.R = hand([mix(.1, mix(-.07, .22, o), w), mix(-.3, mix(.05, .1, o), w), mix(.2, mix(.23, .44, o), w)], [1, -.9, .1], [mix(-.7, .25, o), mix(.65, .7, o), mix(-.1, .6, o)], [mix(-.1, 0, o), mix(0, .6, o), mix(-1, .5, o)], .12) }
};
const J = ["fist", "jump", "yes"], D = ["step", "disco", "twist", "roof", "shuffle", "boogie"], Y = ["wave", "bow", "kiss"], LAST = {}, pick = (n, L) => { const A = L.filter(x => x !== LAST[n]); return LAST[n] = A[Math.floor(Math.random() * A.length)] };
export const lerpQ = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[n] ?? 0, y = b[n] ?? 0; o[n] = Array.isArray(y) ? y.map((v, i) => mix((x || y)[i], v, k)) : typeof y === "object" ? lerpH(x || y, y, k) : mix(x, y, k) } return o };
// natočenie dlane (smer prstov k, normála dlane n) ako kvaternión: prechod medzi pózami je tak vždy plynulý
let T3 = null; const hq = h => { if (h.q) return h.q; const x = new T3.Vector3(...h.k).normalize(), z = new T3.Vector3(...h.n); z.addScaledVector(x, -z.dot(x)).normalize(); return h.q = new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x, new T3.Vector3().crossVectors(z, x), z)) };
const lerpH = (a, b, k) => ({ p: a.p.map((v, i) => mix(v, b.p[i], k)), e: a.e.map((v, i) => mix(v, b.e[i], k)), q: hq(a).clone().slerp(hq(b), k), m: mix(a.m || 0, b.m || 0, k), g: mix(a.g || 0, b.g || 0, k), c: a.c > 1.5 || b.c > 1.5 ? (k < .5 ? a.c : b.c) : mix(a.c, b.c, k) });

export function makeCheer(THREE, G, P, o = {}) {
  T3 = THREE;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M = new THREE.Matrix4(), bn = {}, H = {}; for (const b of P.bones) bn[b.name] = b; for (const b of G.bones) H[b[0]] = V().fromArray(b[2]);
  const hw = G.girth || 1, wide = Math.max(0, hw - 1), f = G.who === "f", root = P.bones[0], R0 = V().fromArray(G.bones[0][2]), LEG = { L: ["upperleg01.", "lowerleg01.", "foot."].map(n => bn[n + "L"]), R: ["upperleg01.", "lowerleg01.", "foot."].map(n => bn[n + "R"]) };
  const kind = o.kind || [pick("j", J), pick("d", D), pick("y", Y)], x = V(), y = V(), z = V(), qP = Q(), qW = Q(), q1 = Q(), q2 = Q(), wq = Q(), E = new THREE.Euler();
  const pos = (b, v) => v.setFromMatrixPosition(b.matrixWorld), turn = (b, w) => { b.parent.getWorldQuaternion(qP); b.quaternion.copy(qP.invert()).multiply(w); b.updateMatrixWorld(true) };
  const basis = (d, n, q) => { x.copy(d).normalize(); z.copy(n).addScaledVector(x, -n.dot(x)).normalize(); y.crossVectors(z, x); return q.setFromRotationMatrix(M.makeBasis(x, y, z)) };
  const AR = {}; for (const s of ["L", "R"]) { const hk = H["finger3-1." + s].clone().sub(H["wrist." + s]), pn = V().crossVectors(H["finger5-1." + s].clone().sub(H["finger2-1." + s]), hk).multiplyScalar(s === "L" ? 1 : -1); AR[s] = { a: bn["upperarm01." + s], e: bn["lowerarm01." + s], e2: bn["lowerarm02." + s], w: bn["wrist." + s], inv: basis(hk, pn, Q()).invert(), l1: H["lowerarm01." + s].distanceTo(H["upperarm01." + s]), l2: H["wrist." + s].distanceTo(H["lowerarm01." + s]) } }
  const S = V(), T = V(), d = V(), p = V(), K = V(), K1 = V(), W1 = V(), kd = V(), qC = Q(), qI = Q(), Z180 = Q().set(0, 0, 1, 0), HL = n => H[n].clone(), FI = fistQ(THREE, HL), PT = fistQ(THREE, HL, "2"), PN = o.pinch && pinchQ(THREE, HL);   // päsť a ukazovák z wave.js; pravá ruka = zrkadlo ľavej
  // pretočenie predlaktia nesmie preskočiť o celú otáčku (medzi +180° a −180°)
  const near = (A, a) => { if (A.tw != null) { const b = a + PI2 * Math.round((A.tw - a) / PI2); if (Math.abs(b) < 4.2) a = b } return A.tw = a };
  const z4 = Q(), wrist = (h, m) => { const u = hq(h); if (m > 0) wq.copy(u); else wq.set(u.x, -u.y, -u.z, u.w).multiply(Z180); wq.premultiply(qC) };
  // ruka do bodu voči ramenu; ciele sa otáčajú s hrudníkom (qC)
  function arm(s, h) { const A = AR[s], m = s === "L" ? 1 : -1, v = (a, t) => t.set(a[0] * m, a[1], a[2]).applyQuaternion(qC); pos(A.a, S); const low = h.p[1] < -.1 ? ss((-.1 - h.p[1]) / .25) : 0; p.set((h.p[0] + wide * .34 * low) * m, h.p[1], h.p[2] + wide * .22 * low).applyQuaternion(qC); T.copy(S).add(p); wrist(h, m);
    if (h.m && o.lip) { p.copy(o.mouth).applyMatrix4(bn.head.matrixWorld).sub(kd.copy(o.lip).applyQuaternion(z4.copy(wq).multiply(A.inv))); T.lerp(p, h.m); p.copy(T).sub(S) }   // drinks.js: okraj pohára presne pri ústach
    if (h.g && o.grip && s === "R") { T.lerp(p.fromArray(o.grip.p), h.g); wq.slerp(basis(K.fromArray(o.grip.k), K1.fromArray(o.grip.n), z4), h.g); p.copy(T).sub(S) }   // handshake.js: podaná ruka v spoločnom bode
    if (h.at) { T.copy(h.at); p.copy(T).sub(S); wq.copy(h.wq) }   // vodič vozíka: ruka ostáva na volante, aj keď sa trup otočí
    if (h.hold) { const o = h.hold; T.lerp(o.at, o.w); wq.slerp(basis(o.k, o.n, z4), o.w); p.copy(T).sub(S) }   // drinks.js: dlaň na mieste, kam ho trafila loptička
    d.copy(p); const L = Math.min(d.length(), (A.l1 + A.l2) * .992); d.normalize(); v(h.e, p); p.addScaledVector(d, -p.dot(d)).normalize(); const c = (A.l1 * A.l1 + L * L - A.l2 * A.l2) / (2 * A.l1 * L); K.copy(S).addScaledVector(d, A.l1 * c).addScaledVector(p, A.l1 * Math.sqrt(Math.max(0, 1 - c * c))); T.copy(S).addScaledVector(d, L);
    A.a.getWorldQuaternion(qW); turn(A.a, q1.setFromUnitVectors(pos(A.e, K1).sub(S).normalize(), W1.copy(K).sub(S).normalize()).multiply(qW)); pos(A.e, K1); A.e.getWorldQuaternion(qW); turn(A.e, q1.setFromUnitVectors(pos(A.w, W1).sub(K1).normalize(), kd.copy(T).sub(K1).normalize()).multiply(qW));
    wq.multiply(A.inv); A.e.getWorldQuaternion(qW); const ax = pos(A.w, W1).sub(pos(A.e, K1)).normalize(); q2.copy(wq).multiply(q1.copy(qW).invert()); const tw0 = 2 * Math.atan2(kd.set(q2.x, q2.y, q2.z).dot(ax), q2.w), tw = near(A, tw0 > Math.PI ? tw0 - PI2 : tw0 < -Math.PI ? tw0 + PI2 : tw0);
    turn(A.e2, q1.setFromAxisAngle(ax, tw * .6).multiply(qW)); turn(A.w, wq); const F = h.c > 2.5 && PN ? PN : h.c > 1.5 ? PT : FI, k = Math.min(1, h.c); for (const n in F) bn[`finger${n[0]}-${n[1]}.${s}`].quaternion.identity().slerp(s === "L" ? F[n] : qI.set(F[n].x, -F[n].y, -F[n].z, F[n].w), k) }
  // noha: členok v bode T, koleno vždy dopredu v smere špičky
  function leg([a, b, c], qf, yaw) { pos(a, S); pos(b, K1); pos(c, W1); const l1 = K1.distanceTo(S), l2 = W1.distanceTo(K1); d.copy(T).sub(S); const L = Math.min(d.length(), (l1 + l2) * .998); d.normalize(); p.set(Math.sin(yaw * .8), 0, Math.cos(yaw * .8)); p.addScaledVector(d, -p.dot(d)).normalize(); const k = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L); K.copy(S).addScaledVector(d, l1 * k).addScaledVector(p, l1 * Math.sqrt(Math.max(0, 1 - k * k))); T.copy(S).addScaledVector(d, L);
    a.getWorldQuaternion(qW); turn(a, qI.setFromUnitVectors(K1.sub(S).normalize(), W1.copy(K).sub(S).normalize()).multiply(qW)); pos(b, K1); b.getWorldQuaternion(qW); turn(b, qI.setFromUnitVectors(pos(c, W1).sub(K1).normalize(), kd.copy(T).sub(K1).normalize()).multiply(qW)); turn(c, qf) }
  // ruky sa za cieľom doťahujú (0,06 s) – prudká zmena smeru lakťa sa nikdy neukáže ako skok
  const SM = ["upperarm01.", "lowerarm01.", "lowerarm02.", "wrist."].flatMap(n => [bn[n + "L"], bn[n + "R"]]).map(b => ({ b, q: null })), soft = (dt, g) => { const k = Math.max(g || 0, 1 - Math.exp(-dt * 16)); for (const e of SM) if (e.q && dt) e.b.quaternion.copy(e.q.slerp(e.b.quaternion, Math.min(k, (13 + 60 * (g || 0)) * dt / (e.q.angleTo(e.b.quaternion) + 1e-6)))); else e.q = e.b.quaternion.clone() };
  const rot = (b, px, yy, r) => b.quaternion.setFromEuler(E.set(px, yy, r, "YXZ"));
  function apply(q, dt = 0) { for (const b of P.bones) if (!/^tail/.test(b.name)) b.quaternion.identity(); root.position.set(R0.x + q.b[0], R0.y + q.b[1], R0.z + q.b[2]); rot(root, q.bp, q.by, q.br);
    rot(bn.spine04, q.sp * .3, q.sy * .3, q.sr * .3 - q.br * .5); rot(bn.spine02, q.sp * .4, q.sy * .4, q.sr * .4 - q.br * .3); rot(bn.spine01, q.sp * .3, q.sy * .3, q.sr * .3); rot(bn.neck01, q.hp * .4 - q.sp * .2, q.hy * .4 - (q.sy + q.by) * .3, q.hr * .4 - q.sr * .3); rot(bn.head, q.hp * .6 - q.sp * .3, q.hy * .6 - (q.sy + q.by) * .4, q.hr * .6 - q.sr * .3); root.parent.updateMatrixWorld(true);
    for (const s of ["L", "R"]) { const F = q["f" + s], m = s === "L" ? 1 : -1, A = H["foot." + s], a = F[4], c = F[3] * m, sp = wide * .11, hy = A.y - .046, hz = a < 0 ? -.05 : .146, up = hy * Math.cos(a) + hz * Math.sin(a) - hy, back = hz * (1 - Math.cos(a)) + hy * Math.sin(a); q1.setFromEuler(E.set(a, c, 0, "YXZ")); T.set((F[0] + sp) * m + Math.sin(c) * back, A.y + F[2] + up, F[1] + Math.cos(c) * back); if (o.gnd) T.y += o.gnd(T.x, T.z); leg(LEG[s], q2.copy(q1), c) }
    bn.spine01.getWorldQuaternion(qC); arm("L", q.L); arm("R", q.R); soft(dt, q.R.g); root.parent.updateMatrixWorld(true); if (P.tail) P.tail() }
  // časovanie: 2,3 s radosť (pred shuffle 1,56 s, boogie začína hneď), 3,2 s tanec, zvyšok rozlúčka; medzi nimi plynulý prechod
  const lg = kind[1] === "boogie", t1 = lg ? 0 : kind[1] === "shuffle" ? 1.56 : 2.3, t2 = lg ? 6 : 5.6, X = .3, run = (F, t) => { const q = base(); F(q, Math.max(0, t)); return q };
  function at(t) { if (o.at) return o.at(t); if (t > CHEER_T) { const q = base(), s = Math.sin(t * 1.9); q.b[1] += .003 * s; q.sp = .012 * s; q.sr = .01 * Math.sin(t * .8); q.hy = .12 * Math.sin(t * .5); return lerpQ(at(CHEER_T), q, ss((t - CHEER_T) / .6)) }
    if (t < t1 + X) { let q = lerpQ(base(), run(JOY[kind[0]], t), ss(t / .22)); if (t > t1) q = lerpQ(q, run(DANCE[kind[1]], t - t1), ss((t - t1) / X)); return q } let q = run(DANCE[kind[1]], t - t1); if (t > t2) q = lerpQ(q, run(BYE[kind[2]], t - t2), ss((t - t2) / X)); return q }
  // úsmev: vlastná kópia polôh vrcholov (ako v wave.js)
  let own = null, src = null, sk = 0; const mine = () => { if (!own) { src = P.body.geometry; own = new THREE.BufferGeometry(); for (const n in src.attributes) own.setAttribute(n, src.attributes[n]); own.setAttribute("position", new THREE.BufferAttribute(src.attributes.position.array.slice(), 3)); own.setIndex(src.index); own.boundingSphere = src.boundingSphere; P.face(own) } }, smile = k => { if (k === sk || !G.smile) return; if (P.beardSmile) P.beardSmile(k); mine();
    sk = k; const A = own.attributes.position, a = A.array, b = src.attributes.position.array, I = G.smile.id, D = G.smile.dv; for (let i = 0; i < I.length; i++) for (let j = 0; j < 3; j++) a[I[i] * 3 + j] = b[I[i] * 3 + j] + D[i * 3 + j] * 1e-6 * k; A.needsUpdate = true };
  let t = 0; const api = { kind, get t() { return t }, set(v, dt) { t = v; apply(at(t), dt); smile(o.smile ? o.smile(t) : Math.min(1, ss(t / .4))) }, tick(dt) { api.set(t + dt, dt); return t < CHEER_T },
    dispose() { if (own) { smile(0); P.face(null); for (const n in own.attributes) if (n !== "position") delete own.attributes[n]; own.index = null; own.dispose(); own = null } } };
  // cartDrink (drinks.js): len pravá ruka nad inou pózou (vodič vozíka); trup je natočený ako v tej póze
  // v711 (Martin 30.12.: „nech mu oči sledujú loptičku“): očné gule modelu (2 × 276 vrcholov) sa otočia okolo svojho stredu; y = do strany (+ jeho vľavo), p = dole, rad
  let ec = null, ey = 0, ep = 0; api.eyes = (y, p) => { if (!G.eyes || Math.abs(y - ey) + Math.abs(p - ep) < .004) return; mine(); ey = y; ep = p; const a = own.attributes.position.array, b = src.attributes.position.array;
    if (!ec) ec = G.eyes.map(s => { const c = []; for (let j = 0; j < 3; j++) { let l = 9, h = -9; for (let i = s; i < s + 276; i++) { const v = b[i * 3 + j]; if (v < l) l = v; if (v > h) h = v } c.push(l, h) } const r = (c[3] - c[2]) / 2; return [(c[0] + c[1]) / 2, (c[2] + c[3]) / 2, c[5] - r] });
    q1.setFromEuler(E.set(p, y, 0, "YXZ")); G.eyes.forEach((s, k) => { const c = ec[k]; for (let i = s * 3; i < (s + 276) * 3; i += 3) { d.set(b[i] - c[0], b[i + 1] - c[1], b[i + 2] - c[2]).applyQuaternion(q1); a[i] = c[0] + d.x; a[i + 1] = c[1] + d.y; a[i + 2] = c[2] + d.z } }); own.attributes.position.needsUpdate = true };
  api.reachR = (h, yaw = 0) => { bn.spine01.getWorldQuaternion(qC).premultiply(q1.setFromAxisAngle(d.set(0, 1, 0), yaw)); arm("R", h) };
  const FL = P.bones.filter(b => /^finger.*\.L$/.test(b.name)), AL = ["a", "e", "e2", "w"].map(k => AR.L[k]);
  // otoč(fn): fn pootočí trup, ľavá dlaň ostane presne tam, kde bola; k = váha dorátanej ruky (0 = póza z klipu)
  api.keepL = (fn, k) => { const at = pos(AR.L.w, V()), w = AR.L.w.getWorldQuaternion(Q()).multiply(AR.L.inv.clone().invert()), f = FL.map(b => b.quaternion.clone()), a = AL.map(b => b.quaternion.clone()); fn(); bn.spine01.getWorldQuaternion(qC); arm("L", { p: [0, 0, 0], e: [.7, -.9, -.3], k: [0, -1, 0], n: [-1, 0, 0], c: 1, at, wq: w }); FL.forEach((b, i) => b.quaternion.copy(f[i])); if (k < 1) AL.forEach((b, i) => b.quaternion.copy(a[i].slerp(b.quaternion, k))); AR.L.a.updateMatrixWorld(true) };
  api.reach = (s, h) => { bn.spine01.getWorldQuaternion(qC); arm(s, h) }; api.apply = apply; api.smile = smile;
  return api;
}

// víťaz (pri remíze si všetci s najlepším výsledkom podajú ruky) na ihrisku aj s kamerou; o = { scene, looks: ["m~…"], at: [x, y], dir: [dx, dy] (kam sú otočení = odkiaľ pozerá kamera), g, gv (zem), sun (smer k slnku), lo }
export async function party(THREE, o) {
  const A = o.at, l = Math.hypot(...o.dir) || 1, dx = o.dir[0] / l, dy = o.dir[1] / l, rx = -dy, ry = dx, n = o.looks.length, GAP = 1.3, gv = o.gv || o.g, F = [], N = new THREE.Vector3(), O = new THREE.Vector3(), used = [];
  const Gs = await Promise.all(o.looks.map(w => loadGolfer(THREE, w)));
  Gs.forEach((G, i) => { const P = makeGolfer(THREE, G, { lo: o.lo, shadow: true, scene: o.scene }), k = (i - (n - 1) / 2) * GAP, x = A[0] + rx * k, y = A[1] + ry * k, h = gv(x, y), a = Math.atan2(dx, -dy), c = Math.cos(a), s = Math.sin(a), sc = G.scale;
    if (n > 1) { F.push({ P, G, x: 0, z: 0, a: 0, h: 0, sc, n: new THREE.Vector3(), p: new THREE.Vector3() }); o.scene.add(P.obj); return } P.obj.position.set(x, h, -y); P.obj.rotation.y = a; o.scene.add(P.obj); let kind = null; if (i) { const L = (A, q) => { const B = A.filter(z => !used.includes(z)); return B.length ? B[Math.floor(Math.random() * B.length)] : pick(q, A) }; kind = [L(J, "j"), L(D, "d"), L(Y, "y")] }
    const C = makeCheer(THREE, G, P, { kind, gnd: (u, w) => Math.max(-.15, Math.min(.15, gv(x + (c * u + s * w) * sc, y - (-s * u + c * w) * sc) - h)) / sc }); used.push(...C.kind);
    N.set(-(o.g(x + .4, y) - o.g(x - .4, y)) / .8, 1, (o.g(x, y + .4) - o.g(x, y - .4)) / .8).normalize(); F.push({ P, C, n: N.clone(), p: new THREE.Vector3(x, h, -y) }) });
  let t = 0; const cx = A[0], cy = A[1], h0 = gv(cx, cy);
  // remíza: namiesto tanca si podajú ruky (handshake.js); postavy sa hýbu, tak sa ich miesto počíta každú snímku
  let tie = null; const place = () => F.forEach((f, i) => { const q = tie.at(i, t); f.x = cx + q[0]; f.z = -cy + q[1]; f.a = q[2]; f.h = gv(f.x, -f.z); f.P.obj.position.set(f.x, f.h, f.z); f.P.obj.rotation.y = f.a; f.p.set(f.x, f.h, f.z); f.n.set(-(o.g(f.x + .4, -f.z) - o.g(f.x - .4, -f.z)) / .8, 1, (o.g(f.x, -f.z + .4) - o.g(f.x, -f.z - .4)) / .8).normalize() });
  if (n > 1) { const { shakePlan } = await import("./handshake.js"); tie = shakePlan(n, Gs.map(G => ({ sc: G.scale, sh: G.bones.find(b => b[0] === "upperarm01.R")[2][1], wide: Math.max(0, (G.girth || 1) - 1) })), Math.atan2(dx, -dy)); place();
    F.forEach((f, i) => { f.C = makeCheer(THREE, f.G, f.P, { at: v => tie.pose(i, v, k => F[k].h), grip: tie.grip[i], gnd: (u, w) => { const c = Math.cos(f.a), s = Math.sin(f.a); return Math.max(-.15, Math.min(.15, gv(f.x + (c * u + s * w) * f.sc, -(f.z + (-s * u + c * w) * f.sc)) - f.h)) / f.sc } }) }) }
  return { get t() { return t }, dbg: F, grips: tie && tie.grip, g: i => tie.w[i], kinds: tie ? tie.bye.map(b => ["ruky", b]) : F.map(f => f.C.kind), done: () => t >= CHEER_T,
    tick(dt) { t += dt; if (tie) place(); for (const f of F) { f.C.tick(dt); f.P.shadow(!!o.sun, o.sun, f.n, O.copy(f.p).addScaledVector(f.n, .025)) } },
    // pomalý oblúk kamery okolo víťaza
    cam(c) { const fov = 34, T = Math.tan(fov * Math.PI / 360), D = Math.max(1.6 / T, ([0, 0, 1, 1, 2.8][n] * GAP + 2.1) / 2 / (T * c.aspect)), a = -.3 + .5 * ss(Math.min(t, 9) / 9), X = dx * Math.cos(a) + rx * Math.sin(a), Yy = dy * Math.cos(a) + ry * Math.sin(a), x = cx + X * D, y = cy + Yy * D; c.up.set(0, 1, 0); c.position.set(x, Math.max(h0 + 1.25, o.g(x, y) + .6), -y); c.lookAt(cx, h0 + 1.42, -cy); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix() } c.updateMatrixWorld() },
    dispose() { for (const f of F) { f.C.dispose(); f.P.shadow(false); f.P.unshadow(); o.scene.remove(f.P.obj); f.P.sk.dispose() } F.length = 0 } };
}

// konfety na 2D plátne cez celú obrazovku (s = koľko sekúnd), samy sa odstránia
export function confetti(s = 5) {
  const cv = document.createElement("canvas"), W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext("2d"), C = ["#ffd23f", "#ff5d73", "#3ec1d3", "#7ed957", "#ffffff", "#b388ff", "#ff9f1c"], P = [], u = H / 720; cv.style.cssText = "position:fixed;inset:0;z-index:32;pointer-events:none"; document.body.appendChild(cv);
  for (let i = 0; i < 90; i++) P.push({ x: Math.random() * W, y: -Math.random() * H * 1.1, v: H * (.2 + Math.random() * .16), a: Math.random() * 6, w: (6 + Math.random() * 7) * u, h: (4 + Math.random() * 4) * u, r: Math.random() * 6, vr: (Math.random() - .5) * 9, c: C[i % 7] });
  const t0 = performance.now(); let l = t0; (function fr(now) { const dt = Math.min(.05, (now - l) / 1000), t = (now - t0) / 1000; l = now; x.clearRect(0, 0, W, H); x.globalAlpha = Math.max(0, Math.min(1, (s - t) / .8));
    for (const p of P) { p.y += p.v * dt; p.r += p.vr * dt; x.save(); x.translate(p.x + Math.sin(t * 2 + p.a) * 14 * u, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 1.7)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore() }
    if (t < s) requestAnimationFrame(fr); else cv.remove() })(t0);
}

// nápis s menom víťaza a výsledkom: vľavo dole; up = vľavo hore (viac víťazov vedľa seba)
export function banner(top, name, sub, color, up) {
  const e = document.createElement("div"); e.style.cssText = "position:fixed;left:4vw;" + (up ? "top:5vh" : "bottom:7vh") + ";z-index:33;pointer-events:none;background:rgba(10,30,20,.88);color:#fff;border-radius:1em;border-bottom:.28em solid " + color + ";padding:.55em 1.8em .5em;text-align:center;font:600 clamp(14px,2.3vmin,34px) system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.25;max-width:" + (up ? 34 : 44) + "vw;box-sizing:border-box";
  for (const [t, z] of [[top, 1], [name, up ? 1.35 : 1.9], [sub, 1]]) if (t) { const d = document.createElement("div"); d.textContent = t; d.style.cssText = "font-size:" + z + "em;font-weight:" + (z > 1 ? 800 : 600); e.appendChild(d) } document.body.appendChild(e); return e;
}
