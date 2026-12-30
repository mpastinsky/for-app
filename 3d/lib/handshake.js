// v695 (Martin 30.12.: „ak je remíza, nemusia hráči tancovať, môžu si navzájom podať ruky“): dvaja k sebe prídu, podajú si ruky a otočia sa do kamery; traja a štyria si podajú ruky postupne každý so susedom.
// Pohyb postáv = plán krokov (chodidlo stojí na mieste, kým ho postava nezdvihne), ruky sa stretnú presne v spoločnom bode (grip v cheer.js). Rovina plánu: x = vpravo od kamery … , z = ku kamere, potom sa natočí podľa miesta.
import { base, hand, ss, mix, lerpQ, BYE } from "./cheer.js";
const D = .96, OUT = .13, PALM = .080, SIDE = .019, PI = Math.PI, wrap = a => a - 2 * PI * Math.round(a / 2 / PI);
// miesta pri podaní rúk [x, z], na konci (do kamery) a kolá: kto s kým
const PLAN = {
  2: { p: [[-D / 2, 0], [D / 2, 0]], e: [[-.6, 0], [.6, 0]], r: [[[0, 1]]] },
  3: { p: [[0, -.55], [D / 2, .28], [-D / 2, .28]], e: [[0, -.5], [.72, .22], [-.72, .22]], r: [[[0, 1]], [[1, 2]], [[2, 0]]] },
  4: { p: [[-D / 2, -D / 2], [D / 2, -D / 2], [D / 2, D / 2], [-D / 2, D / 2]], e: [[-.4, -.45], [.4, -.45], [1.05, .3], [-1.05, .3]], r: [[[0, 1], [2, 3]], [[1, 2], [3, 0]]] }
};
const mirror = q => { const o = { ...q, b: [-q.b[0], q.b[1], q.b[2]], fL: q.fR, fR: q.fL, L: q.R, R: q.L }; for (const k of ["by", "br", "sy", "sr", "hy", "hr"]) o[k] = -q[k]; return o };

// B = [{ sc: mierka postavy, sh: výška ramena v modeli, wide }]; yaw0 = natočenie plánu (smer ku kamere); vráti at(i, t) → [x, z, yaw] a pose(i, t)
export function shakePlan(n, B, yaw0) {
  const L = PLAN[n], two = n === 2, fat = 1 + .16 * Math.max(...B.map(b => b.wide)), c0 = Math.cos(yaw0), s0 = Math.sin(yaw0), W = ([x, z]) => [x * c0 + z * s0, -x * s0 + z * c0], tw = n === 4 ? .3 : 0, PT = L.p.map(p => W([(p[0] * Math.cos(tw) + p[1] * Math.sin(tw)) * fat, (p[1] * Math.cos(tw) - p[0] * Math.sin(tw)) * fat]))   /* štyria: štvorec pootočený, aby sa blízki a ďalekí nekryli */, EN = L.e.map(p => W([p[0] * fat, p[1] * fat]));
  const T0 = two ? .1 : .2, RT = two ? 3.4 : 1.75, tEnd = two ? 3.45 : T0 + L.r.length * RT + .02, tBye = tEnd + .75, dirTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const R = L.r.flatMap((prs, k) => prs.map(([i, j]) => { const t = T0 + k * RT, M = two ? { on: .62, g0: .85, g1: 1.25, r0: 3.0, r1: 3.25, off: 3.5, f: 2.1, n: 3 } : { on: .25, g0: .42, g1: .72, r0: 1.32, r1: 1.5, off: 1.72, f: 2.4, n: 1.4 }; for (const q in M) if (q !== "f" && q !== "n") M[q] += two ? .1 : t; return { i, j, t, m: [(PT[i][0] + PT[j][0]) / 2, (PT[i][1] + PT[j][1]) / 2], ...M } }));
  const A = B.map((b, i) => { const mine = R.filter(r => r.i === i || r.j === i), cen = two ? dirTo(PT[i], PT[1 - i]) : dirTo(PT[i], [0, 0]), K = [], F = { L: [], R: [] }; let cur = [...PT[i], cen]; if (two) { cur[0] -= Math.sin(cen) * .52; cur[1] -= Math.cos(cen) * .52 }
    const foot = (s, p, st) => { const m = s === "L" ? 1 : -1, y = p[2], o = OUT * m * b.sc, f = (s === "R" ? .06 : -.05) * st * b.sc; return [p[0] + Math.cos(y) * o + Math.sin(y) * f, p[1] - Math.sin(y) * o + Math.cos(y) * f, y] }, put = (s, t0, t1, p, st, h = .06) => F[s].push({ t0, t1, p: foot(s, p, st), h }), start = cur.slice(); put("L", -2, -1, cur, 0); put("R", -2, -1, cur, 0);
    const go = (t0, t1, to, st, walk) => { const dy = wrap(to[2] - cur[2]), end = [to[0], to[1], cur[2] + dy], u = t1 - t0; if (walk) { const h = cur.map((v, k) => mix(v, end[k], .55)); put("R", t0, t0 + u * .42, h, 1, .075); put("L", t0 + u * .34, t0 + u * .76, end, 1, .05); put("R", t0 + u * .7, t0 + u * 1.08, end, 1, .05) } else if (Math.abs(dy) > .12 || Math.hypot(end[0] - cur[0], end[1] - cur[1]) > .08) { const a = dy > 0 ? "L" : "R", c = a === "L" ? "R" : "L"; put(a, t0, t0 + u * .55, end, st); put(c, t0 + u * .45, t0 + u, end, st) } K.push({ t0, t1, a: cur, b: end }); cur = end };
    if (two) go(.1, 1.15, [...PT[i], cen], 1, 1); else L.r.forEach((_, k) => { const r = R.find(q => (q.i === i || q.j === i) && Math.abs(q.t - T0 - k * RT) < .01), t = T0 + k * RT; go(t, t + .5, [...PT[i], r ? dirTo(PT[i], PT[r.i === i ? r.j : r.i]) : cen], 1) });
    const side = L.e[i][0]; go(tEnd, tEnd + .75, [...EN[i], yaw0 - Math.sign(side) * .16], 0); return { mine, K, F, start, side, bye: Math.random() < (two ? .6 : .8) ? "wave" : "bow" } });
  const at = (i, t) => { let p = A[i].start; for (const k of A[i].K) if (t >= k.t0) p = k.a.map((v, j) => mix(v, k.b[j], ss((t - k.t0) / (k.t1 - k.t0)))); return p };
  const reach = (r, t) => ss((t - r.on) / (r.g0 + .2 - r.on)) * (1 - ss((t - r.r0 - .06) / (r.off - r.r0 - .06))), grip = (r, t) => ss((t - r.g0) / (r.g1 - r.g0)) * (1 - ss((t - r.r0) / (r.r1 - r.r0)));
  // spoločný bod: rameno nižšieho z dvojice − 0,30 m, potrasenie hore-dole
  const G = i => ({ p: [0, 0, 0], k: [0, 0, 1], n: [1, 0, 0] }), GR = B.map((_, i) => G(i)), GW = B.map(() => 0);
  function pose(i, t, hOf) { const a = A[i], b = B[i], P = at(i, t), q = base(), sw = Math.sin(t * 1.9 + i * 2); q.b[1] += .012 + .003 * sw; q.sp = .012 * sw; q.sr = .01 * Math.sin(t * .8 + i); let gw = 0;
    for (const r of a.mine) { const w = reach(r, t), g = grip(r, t); if (w <= 0) continue; const o = r.i === i ? r.j : r.i, u = dirTo(PT[i], PT[o]), rel = wrap(u - P[2]), e = Math.max(0, Math.min(1, (t - r.g1) / (r.r0 - r.g1))), T = r.r0 - r.g1, sh = .034 * Math.sin(e * r.n * 2 * PI) * Math.sin(e * PI) ** .5;
      q.sp += .07 * w; q.bp += .04 * w; q.sy += .24 * w; q.b[2] += .015 * w; q.hp += (.13 * Math.sin(PI * ss((t - r.g1) / .55))) - .03 * w; q.R = lerpR(q.R, hand([.05, -.30, .34], [.55, -1, -.35], [-.05, -.12, 1], [-1, .05, 0], .12), w); q.R.c = mix(q.R.c, .42, g); q.R.g = g; gw = g;
      const S = Math.min(B[r.i].sh * B[r.i].sc, B[r.j].sh * B[r.j].sc), hm = (hOf(r.i) + hOf(r.j)) / 2, X = r.m[0] - Math.sin(u) * PALM * b.sc - Math.cos(u) * SIDE - P[0], Z = r.m[1] - Math.cos(u) * PALM * b.sc + Math.sin(u) * SIDE - P[1], c = Math.cos(P[2]), s = Math.sin(P[2]), H = GR[i]; H.p[0] = (X * c - Z * s) / b.sc; H.p[2] = (X * s + Z * c) / b.sc; H.p[1] = (hm + S - .30 + sh - hOf(i) + .012) / b.sc; H.k[0] = Math.sin(rel); H.k[1] = -.16 + sh * 2; H.k[2] = Math.cos(rel); H.n[0] = Math.cos(rel); H.n[1] = .05; H.n[2] = -Math.sin(rel) }
    let o = q; if (t > tBye - .1) { let y = base(); BYE[a.bye](y, t - tBye + .1); if (a.side > 0) y = mirror(y); const k = ss((t - tBye + .1) / .35) * (1 - ss((t - 7.4) / .6)); o = lerpQ(q, y, k); o.R.g = 0 }
    for (const s of ["L", "R"]) { const m = s === "L" ? 1 : -1; let f = null, h = 0, z = 0; for (const e of a.F[s]) if (t >= e.t0) { if (!f || t >= e.t1) f = e.p; else { const v = (t - e.t0) / (e.t1 - e.t0), g0 = f; f = f.map((w, j) => mix(w, e.p[j], ss(v))); h = Math.sin(v * PI) * e.h; z = Math.max(0, Math.sin(v * PI * 1.0)) * .35 * (1 - v) } }
      const X = f[0] - P[0], Z = f[1] - P[1], c = Math.cos(P[2]), S = Math.sin(P[2]); o["f" + s] = [(X * c - Z * S) / b.sc * m, (X * S + Z * c) / b.sc, h, .2 + wrap(f[2] - P[2]) * m, z] }
    GW[i] = gw;
    // pri kroku boky kúsok klesnú
    o.b[1] -= .018 * (o.fL[2] + o.fR[2] > .02 ? 1 : (o.fL[2] + o.fR[2]) / .02); return o }
  const lerpR = (a, b, w) => lerpQ({ h: a }, { h: b }, w).h;
  return { at, pose, w: GW, grip: GR, bye: A.map(a => a.bye) } }
