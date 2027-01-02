// v674 (Martin 30.12. k mužským vlasom: „to vyzerá strašne zle, oprav“): účesy golfistu z tých istých jemných prameňov ako vlasy golfistky (hairf.js).
// Volá sa zvnútra hairWoman (H = jej pomocné funkcie). Počíta sa v priestore posunutom o +2 cm (stred lebky golfistky), hairf.js výsledok posunie späť.
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t, PI = Math.PI, D = PI / 180;
const add3 = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
import { bald } from "./hair.js";
export const DY = .02;   // posun priestoru

export function men(n, H) {
  const { cap, Q, strip, at, dirOf, ang, polar, grid, sweep, line, dens, rnd, w0, smooth, wisp, C: HC } = H, CR = nrm([.10, 1, -.55]);   // CR = vír na temene
  const D2 = d => [Math.atan2(d[0], d[2]), Math.acos(Math.max(-1, Math.min(1, d[1])))], yOf = d => { const A = D2(d); return at(A[0], A[1], 0)[1] };
  const roots = (N, qm, fn) => { const c = 1 - Math.cos(qm); for (let i = 0; i < N; i++) fn(dirOf(i * 2.399963 + w0(-.05, .05), Math.acos(1 - (i + rnd()) / N * c)), i) };
  // cesta prameňa po lebke: f = smer česania, L dĺžka, h(t) výška nad kožou, end = najnižšia výška konca
  const path = (d, f, L, h, M, end) => { const P = [], S = []; let e = d; for (let j = 0; j <= M; j++) { S.push(e); let v = f(e, j / M); v = nrm(add3(v, e, -dot(v, e))); e = nrm(add3(e, v, L / M / .098)) }
    if (end !== undefined) { let k = M; for (let j = 0; j <= M; j++) if (yOf(S[j]) < end) { k = Math.max(1, j); break } if (k < M) return path(d, f, L * k / M, h, M) }
    for (let j = 0; j <= M; j++) { const A = D2(S[j]); P.push(at(A[0], A[1], h(j / M))) } return P };
  const hid = P => { if (!cap) return false; let m = 0; for (const p of P) { const A = ang(p); m = Math.max(m, Q.cap(A[0], A[1])) } return m < .012 };
  // vlnenie / špirála okolo cesty
  const wave = (P, A, B, c, ph, from = .1) => { const M = P.length - 1; return P.map((p, j) => { const t = j / M, W = ss(from * .3, from + .25, t), w = ph + t * c * 2 * PI, d = nrm(add3(P[Math.min(M, j + 1)], P[Math.max(0, j - 1)], -1)), A0 = ang(p); let u = dirOf(A0[0], A0[1]); u = nrm(add3(u, d, -dot(u, d))); return add3(add3(p, crs(d, u), A * Math.cos(w) * W), u, B * (.9 + Math.sin(w)) * W) }) };
  // prechod: krátke priľahnuté pramienky na bokoch pod objemom, dolu sa strácajú v namaľovanom strihu
  const Y0 = 1.77;
  const side = (N, y0, y1, L, h, back = .45) => roots(N * 3, y0 < Y0 ? 2.3 : 1.75, d => { const A = D2(d), y = yOf(d), a = Math.abs(A[0]); if (a < .9 || y < y0 || y > y1 || y < line(A[0]) + .003) return; const k = ss(y0, y1, y); if (rnd() > (cap ? .50 * ss(.002, .016, y - line(A[0]) - .003 - .006 * rnd()) + 2.6 * k : 2.2 * (k - .3))) return; const lo = cap && a < 2.35 ? Math.max(a < 1.26 ? Y(1.742) : a < 1.6 ? Y(1.755) : 0, line(A[0]) + .001) + w0(-.001, .004) : undefined; if (lo && y < lo + .003) return;   // pod šiltovkou vlasy končia nad uchom, nepadajú naň (v688)
    const P = path(d, e => [e[0] * .2, -1, a < 1.36 ? -.05 : -back], L * mix(.5, 1, k) * w0(.8, 1.2) * (lo ? .7 : 1), t => .0003 - (lo ? .0055 * ss(1.0, 1.15, a) * (1 - ss(1.5, 1.7, a)) * ss(Y(1.779), Y(1.764), y) : 0) + h * mix(.25, 1, k) * (lo ? .6 : 1) * Math.sin(Math.min(1, .1 + t * .8) * PI), 5, lo); if (hid(P)) return; strip(P, w0(.0015, .0026) * (cap ? a < 1.9 ? .6 : 1 : mix(.35, 1, ss(.25, .75, k))), { tone: cap ? 1 : mix(.62, 1, ss(.15, .95, k)), lay: w0(0, cap ? .35 : .5), root: .9, tip: .1, arch: .2, v0: .1, v1: .97, fine: 1, wt: t => ss(-.04, .45, t) * (1 - .75 * t * t) }) });
  // v749 (Martin 2.1.: „túto časť nevieme spraviť krajšie?“): bez čiapky je prechod z hustých tenkých krátkych vláskov, ktoré sa smerom dolu skracujú, rednú a stratia v namaľovanom strihu
  const fade = (N, y0, y1, L, h, back = .45) => roots(N * 14, y0 < Y0 ? 2.3 : 1.9, d => { const A = D2(d), y = yOf(d), a = Math.abs(A[0]); if (a < .9 || y > y1 || y < line(A[0]) + .002) return; const k = ss(.25, 1, dens(A[0], y - DY)), ov = ss(1.22, 1.30, a) * (1 - ss(1.60, 1.70, a)), lo = ov > .5 ? Y(1.757) : undefined; if (rnd() > k * k * .9 || lo && y < lo + .004) return;
    const P = path(d, e => [e[0] * .2, -1, -mix(.05, back, ss(1.15, 1.9, a))], mix(.0060, L * .9, k * ss(y0 - .02, y1, y)) * w0(.75, 1.25), t => .0002 + h * mix(.05, 1, k * ss(y0 - .02, y1, y)) * w0(.7, 1.1) * Math.sin(Math.min(1, .12 + t * .8) * PI), k > .7 ? 3 : 2, lo); if (hid(P)) return; strip(P, mix(.00028, .0010, k) * w0(.8, 1.25), { tone: mix(.48, .92, k) * mix(1, .84, ss(1.7, 2.5, a)) * w0(.92, 1.06), lay: w0(0, .4), root: .9, tip: .05, arch: .2, v0: .1, v1: .97, fine: 1, wt: t => ss(-.15, .3, t) * (1 - .8 * t * t) }) });
  // v691 (Martin 30.12.: „nech tam nemá ten výsek“): pod šiltovkou okolo ucha husté krátke tenké vlásky až po ušnicu
  const ears = () => { for (const sg of [-1, 1]) for (let i = 0; i < 1800; i++) { const a = mix(1.02, 2.30, (i + rnd()) / 1800), ov = ss(1.24, 1.30, a) * (1 - ss(1.56, 1.62, a)), l = Math.max(line(a), ov ? Y(1.7560 * ov + line(a) * (1 - ov) - DY * (1 - ov)) : 0) + .032 * ss(1.72, 2.2, a), y = l + .0015 + .034 * Math.pow(rnd(), 1.25), q = polar(sg * a, y), ed = ss(.012, .002, y - l), dp = .0050 * ss(1.0, 1.15, a) * (1 - ss(1.5, 1.7, a)), bk = ss(1.35, 1.75, a); if (rnd() < ss(1.95, 2.3, a)) continue; const P = path(dirOf(sg * a, q), e => [0, -1, -mix(.12, .75, bk)], mix(.013, .0065, ed) * w0(.8, 1.2), t => .0009 - dp * ss(Y(1.779), Y(1.764), y) + .0011 * Math.sin(Math.min(1, .15 + t * .8) * PI), 4, ov > .5 ? Y(1.7545) : undefined);
    strip(P, w0(.0007, .0012), { tone: w0(.75, 1.05), lay: w0(0, .4), root: .9, tip: .2, arch: .2, v0: .1, v1: .97, fine: 1, wt: t => 1 - .7 * t * t }) } };
  // spodná plocha pod objemnými vlasmi; ku kraju klesne na kožu, takže jej okraj nevidno
  const base = (qf, hf, tone = .42) => grid(72, 12, (i, k) => { const a = (i % 72) / 72 * 2 * PI - PI, q = Math.max(.0001, qf(a) * k / 12); return at(a, q, .0004 + hf(a) * (1 - ss(.35, 1, k / 12))) }, tone);
  const clumps = (N, qm, fn) => { const C = []; roots(N, qm, d => C.push(fn(d))); return C }, near = (C, d) => { let b = 0, m = -9; for (let i = 0; i < C.length; i++) { const x = dot(C[i].d, d); if (x > m) { m = x; b = i } } return C[b] };
  const blend = (P, C, k) => P.map((p, j) => { const t = j / (P.length - 1), s = k * t * t; return p.map((v, x) => mix(v, C[j][x], s)) });
  // predná línia: drobné korienky, aby okraj nebol ako okraj čiapky
  const front = (N, am, f, L, h, o = {}) => { for (let i = 0; i < N; i++) { const a = mix(-am, am, (i + rnd()) / N), q = polar(a, line(a) + w0(-.0012, .008)), P = path(dirOf(a, q), f, L * w0(.6, 1.1), t => .0008 + h * w0(.9, 1.1) * Math.sin(Math.min(1, t * (o.r ?? .6)) * PI), 6); if (hid(P)) continue; strip(P, w0(.0016, .0034), { lay: w0(.6, 1), root: .85, tip: .2, v0: .1 }) } };
  const Y = v => v + DY, fr = d => ss(.15, .75, d[2]);

  if (cap && n !== 6) { side(n === 5 ? 2600 : 4200, Y(1.676), Y(1.768), n === 5 ? .022 : .015, n === 5 ? .004 : .0020); ears(); if (cap !== 3) return }

  if (n === 0) { (cap ? side : fade)(1300, Y(1.740), Y(1.804), .016, .004); base(a => polar(a, Math.max(line(a) + .004, Y(1.800))), () => .006);
    const mk = (d, j) => { const F = fr(d), s = [w0(-.5, 1.1), 0, w0(-.35, .5)], L = mix(.026, .036, F) * w0(.8, 1.25), hh = mix(.012, .036, F) * w0(.7, 1.25); return { d, s, L, hh } }, go = (c, d) => path(d, (e, t) => add3([.45 + c.s[0], 0, mix(.9, mix(-.25, .35, t), F0(d)) + c.s[2]], [0, 1, 0], .1), c.L, t => .001 + c.hh * Math.pow(Math.sin(Math.min(1, t * .62) * PI), .85), 8), F0 = d => fr(d);
    const C = clumps(120, 1.12, mk); for (const c of C) c.P = go(c, c.d);
    roots(1150, 1.15, d => { const y = yOf(d), A = D2(d); if (y < line(A[0]) + .001 || y < Y(1.797)) return; const c = near(C, d), P = blend(go({ ...c, L: c.L * w0(.85, 1.1), hh: c.hh * w0(.6, 1.05) }, d), c.P, w0(.45, .85)); strip(P, w0(.0028, .0055), { lay: rnd(), tip: .45, root: .62, arch: .4 }) });
    front(170, .95, (e, t) => [.5, 0, .1], .024, .020) }

  // 1 (nakrátko) a 8 (vyholená) sú len namaľované na hladkej hlave

  if (n === 2) { (cap ? side : fade)(1300, Y(1.728), Y(1.792), .017, .004); base(a => polar(a, Math.max(line(a) + .003, Y(1.786))), () => .010);
    const end = a => { const c = Math.abs(a); return c < .95 ? Y(1.768) + .010 * ss(.5, .95, c) : Y(mix(1.785, 1.772, ss(1.2, 2.6, c))) }, go = (c, d) => { const a = D2(d)[0], F = Math.max(0, d[2]); return wave(path(d, (e, t) => add3(add3(e, CR, -1.05), [c.s * .8, -.1, .3], 1), c.L, t => .002 + c.hh * Math.sin(Math.min(1, .10 + t * .80) * PI), 14, end(Math.atan2(add3(d, CR, -.9)[0], add3(d, CR, -.9)[2])) + c.e), .0052, .0036, c.c, c.ph) };
    const C = clumps(110, 1.32, d => ({ d, s: w0(-.55, .75), L: w0(.055, .088), hh: w0(.013, .025) * mix(.5, 1, ss(.45, .85, d[1])) * (1 - .55 * ss(.95, .995, dot(d, CR))), e: w0(-.008, .008), c: w0(.7, 1.3), ph: w0(0, 6) })); for (const c of C) c.P = go(c, c.d);
    roots(1500, 1.34, d => { const y = yOf(d), A = D2(d); if (y < line(A[0]) + .002 || y < Y(1.786)) return; const c = near(C, d), P = smooth(blend(go({ ...c, hh: c.hh * w0(.6, 1.1), e: c.e + w0(-.003, .003) }, d), c.P, w0(.3, .85)), 1); if (cap && P.some(p => Math.abs(ang(p)[0]) < 1.15 && p[1] < Y(1.790))) return; strip(P, w0(.0032, .0062), { lay: rnd(), tip: .3, root: .7, arch: .4 }) }) }

  if (n === 3 || n === 7) { const S = n === 3; (cap ? side : fade)(1300, Y(1.740), Y(1.804), .017, .004, 1); base(a => polar(a, Math.max(line(a) + .004, Y(1.797))), a => S ? .011 : .007);
    const go = (c, d) => { const F = fr(d), lx = S ? ss(-.05, .55, d[0]) : 0; return wave(path(d, (e, t) => S ? add3([mix(-.95, -.35, ss(.3, 1, t)) + c.s * .22, 0, mix(-.40, -.85, t)], [0, -1, 0], .5 * t) : [e[0] * .25 + c.s * .10, -.25 * t, -1], c.L * mix(.75, 1, F), t => .0015 + c.hh * mix(S ? .5 : .55, 1, F) * mix(1, .8, lx) * Math.pow(Math.sin(Math.min(1, t * mix(.92, .78, F)) * PI), .75), 14, Y(1.794) + c.e), S ? .0030 : .0010, S ? .0026 : .0008, S ? .85 : .6, c.ph) };
    const C = clumps(S ? 64 : 80, 1.2, d => ({ d, s: w0(-1, 1), L: S ? w0(.070, .092) : w0(.085, .12), hh: S ? w0(.026, .040) : w0(.012, .018), e: w0(-.005, .005), ph: d[2] * 3 + w0(-.4, .4) })); for (const c of C) c.P = go(c, c.d);
    roots(1000, 1.2, d => { const y = yOf(d), A = D2(d); if (y < line(A[0]) + .001 || y < Y(1.796)) return; const c = near(C, d), P = blend(go({ ...c, hh: c.hh * w0(.6, 1.05), e: c.e + w0(-.003, .003) }, d), c.P, w0(.35, S ? .85 : .6)); strip(smooth(P, 1), w0(.0034, .0064), { lay: rnd(), tip: .4, root: .72, arch: .35 }) });
    front(200, .92, () => S ? [-.7, 0, -.6] : [0, 0, -1], .040, S ? .022 : .010, { r: .55 }) }

  if (n === 4) { (cap ? side : fade)(1100, Y(1.742), Y(1.796), .012, .004); const vol = d => mix(.007, .031, ss(.25, .85, d[1])) * mix(1, 1.1, fr(d)), Y0 = Y(1.778); base(a => polar(a, Math.max(line(a) + .012, Y(1.800))), () => .010, .30);
    // drobné husté kučierky: krátke závitky rôzne natočené, vo viacerých vrstvách
    roots(1900, 1.4, (d, i) => { const y = yOf(d), A = D2(d), l = line(A[0]); if (y < l + .001 || y < Y0 + .012 * rnd()) return; const e = Math.min(ss(-.004, .010, y - l), ss(-.004, .030, y - Y0)), lay = Math.pow(rnd(), mix(1.2, .6, e)), c = at(A[0], A[1], .002 + vol(d) * mix(.25, 1, e) * lay), r = w0(.0040, .0068) * mix(.75, 1, e), ax = nrm(add3([w0(-1, 1), w0(-1, 1), w0(-1, 1)], d, .9)), e1 = nrm(crs(ax, [.31, .9, .2])), e2 = crs(ax, e1), P = [], tn = w0(1.3, 1.9), st = w0(0, 6), M = 13;
      for (let k = 0; k <= M; k++) { const t = k / M, g = st + t * tn * 2 * PI, R = r * mix(1.1, .55, t); P.push(add3(add3(add3(c, ax, (t - .4) * .011), e1, Math.cos(g) * R), e2, Math.sin(g) * R)) }
      strip(P, w0(.0022, .0036), { up: p => add3(p, c, -1), arch: .5, lay: lay * w0(.7, 1.1), tip: .25, root: .8, v0: .15, v1: .85, wt: t => .5 + .5 * Math.sin(Math.min(1, t * 1.05 + .05) * PI) }) }) }

  if (n === 5) { (cap ? side : fade)(1500, Y(1.684), Y(1.772), .020, .005); base(a => polar(a, Math.max(line(a) + .003, Y(1.768))), () => .013, .34);
    const end = a => { const c = Math.abs(a); return c < .95 ? Y(1.772) + .008 * ss(.5, .95, c) : Y(mix(1.764, 1.730, ss(1.3, 2.6, c))) };
    roots(700, 1.75, d => { const y = yOf(d), A = D2(d); if (y < line(A[0]) + .002 || y < Y(mix(1.766, 1.742, ss(1.6, 2.6, Math.abs(A[0]))))) return; const lay = rnd(), L = w0(.042, .070), hh = w0(.010, .022) * mix(.35, 1, ss(.1, .75, d[1])), sx = w0(-.7, .7), sz = w0(-.4, .5), q = add3(d, CR, -.9), P0 = path(d, (e, t) => add3(add3(e, CR, -1.02), [sx, -.15, sz], 1), L, t => .004 + hh * (.5 + .5 * lay) * Math.sin(Math.min(1, .12 + t * .72) * PI), 22, end(Math.atan2(q[0], q[2])) + w0(-.006, .008)), len = P0.reduce((s, p, j) => j ? s + Math.hypot(...add3(p, P0[j - 1], -1)) : 0, 0), R = w0(.0050, .0080) * mix(.75, 1, lay), ct = len / w0(.022, .032), dir = rnd() < .5 ? -1 : 1, ph = w0(0, 6);
      const m = 2; for (let k = 0; k < m; k++) strip(wave(P0, R * dir, R * .85, ct, ph + (k ? w0(.2, .5) : 0), .12), w0(.0026, .0046), { lay: mix(.1, 1, lay), tip: .45, root: .65, arch: .45 }) }) }

  // v752: plešina – husté krátke vlasy na bokoch a vzadu, na temene holá koža, okolo nej a vpredu riedke; prešedivené vlásky ako na fotke
  if (n === 9) roots(20000, 2.35, d => { const A = D2(d), y = yOf(d), a = Math.abs(A[0]), l = line(A[0]); if (y < l + .001) return; const b = bald(d), ov = ss(1.22, 1.30, a) * (1 - ss(1.60, 1.70, a)), lo = ov > .5 ? Y(1.757) : undefined, ed = ss(0, .022, y - l), k = b * mix(.45, 1, ed); if (lo && y < lo + .003 || rnd() > (d[2] < .1 ? .02 : 0) + .97 * Math.pow(b, 1.5)) return;
    const F = ss(.1, .6, d[2]) * ss(.4, .8, d[1]), s = [w0(-.5, .5), 0, w0(-.4, .4)], gr = rnd() < .16, lu = ss(.1, .9, HC[1]), L = mix(.010, mix(.023, .020, F), k) * w0(.7, 1.25), h = mix(.0012, mix(.0055, .016, F), k) * w0(.6, 1.3), dn = ss(.75, .25, d[1]);
    const P = path(d, e => add3(add3([0, -1.1 * dn, -.35 * dn * ss(1.2, 1.7, a)], add3(e, CR, -1), mix(1.3, .5, dn)), add3(s, [0, .4, .35], F), mix(.3, .8, F)), L, t => .0004 + h * (F > .5 ? t : Math.sin(Math.min(1, .1 + t * .72) * PI)), 3, lo); if (hid(P)) return;
    strip(P, mix(.00035, .00092, k) * w0(.8, 1.2), { tone: (gr ? mix(3, 1.35, lu) : w0(.7, 1.05)) * mix(.85, 1, k), lay: w0(0, .6), root: .8, tip: gr ? .5 : .1, arch: .2, v0: .1, v1: .97, fine: 1, wt: t => ss(-.2, .3, t) * (1 - .8 * t * t) }) });
}
