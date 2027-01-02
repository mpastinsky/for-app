// v684 (Martin 30.12., obrázok „Select trousers“: „posielam ešte nohavice, ktoré tam detailne daj na výber“): štyri dlhé nohavice s užším strihom.
// 1 béžové s pukmi, 2 tmavomodré športové s lemom a členením kolien, 3 moderné káro, 4 biele turnajové. Švy, vrecká, puky a záhyby počíta grafika z miesta na tele (ako vzory v pattern.js), textúra je na ne príliš hrubá.
export const TROUSERS = ["Béžové s pukmi", "Tmavomodré s lemom", "Moderné káro", "Biele turnajové"], TCOL = ["", "#c5b38d", "#262d52", "#41444c", "#eef0f1"];
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, F = v => v.toFixed(5), bone = (G, n) => G.bones.find(b => b[0] === n + ".L")[2];
// muž: nohavice sa od kolien zúžia a lem sa zdvihne nad jazyk topánky
export function slimLegs(G, P) {
  const U = G.body.attributes.uv, a = bone(G, "lowerleg01"), f = bone(G, "foot"), h = bone(G, "upperleg01");
  for (let i = 0; i < P.length / 3; i++) { const v = U.getY(i), y = P[i * 3 + 1]; if (U.getX(i) >= .5 || v < .3333 || v > .6667 || y > .8) continue; const s = P[i * 3] > 0 ? 1 : -1, t = y > a[1] ? (h[1] - y) / (h[1] - a[1]) : (a[1] - y) / (a[1] - f[1]), c = y > a[1] ? h.map((q, j) => q + (a[j] - q) * t) : a.map((q, j) => q + (f[j] - q) * t), w = 1 - ss(.12, .66, y);
    P[i * 3] = s * (c[0] + .002 * w + (Math.abs(P[i * 3]) - c[0]) * (1 - .17 * w)); P[i * 3 + 2] = c[2] - .008 * w + (P[i * 3 + 2] - c[2]) * (1 - .17 * w); P[i * 3 + 1] = y + .014 * (1 - ss(.1, .4, y)) }
}
// žena: nohavice nemajú sukňový pás, ich horný okraj sa vytiahne až k tričku a pás dokreslí látka
export function waistUp(G, P) {
  const P0 = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, N = P.length / 3, inS = i => { const u = U.getX(i) * 1024, v = U.getY(i) * 1536; return u > 616 && u < 648 && v > 411 && v < 509 }, key = i => [0, 1, 2].map(j => Math.round(P0[i * 3 + j] * 2e4)).join(), E = new Map(), at = new Map(), C = [.001, .035], ang = (x, z) => Math.atan2(x - C[0], z - C[1]);
  for (let i = 0; i < N; i++) if (inS(i)) { const k = key(i); at.has(k) ? at.get(k).push(i) : at.set(k, [i]) }
  for (let t = 0; t < I.length; t += 3) if (inS(I[t])) for (let j = 0; j < 3; j++) { const a = key(I[t + j]), b = key(I[t + (j + 1) % 3]); if (a === b) continue; const e = a < b ? a + "|" + b : b + "|" + a; E.set(e, (E.get(e) || 0) + 1) }
  const R = []; for (let i = 0; i < N; i++) { const v = U.getY(i) * 1536; if (U.getX(i) < .501 && P0[i * 3 + 1] < 1.3 && v > 514 && v < 516) R.push([ang(P[i * 3], P[i * 3 + 2]), Math.hypot(P[i * 3] - C[0], P[i * 3 + 2] - C[1]), P[i * 3 + 1]]) } R.sort((a, b) => a[0] - b[0]); if (!R.length) return 0;
  const top = new Set(); for (const [e, n] of E) if (n === 1) for (const k of e.split("|")) if (P0[at.get(k)[0] * 3 + 1] > 1.075) top.add(k);
  const o = []; for (const k of top) { const i0 = at.get(k)[0], a = ang(P[i0 * 3], P[i0 * 3 + 2]); let m = R[0], d = 9; for (const q of R) { let e = Math.abs(q[0] - a); e = Math.min(e, 6.2832 - e); if (e < d) d = e, m = q } const r = m[1] + .0018, q = [C[0] + Math.sin(a) * r, m[2] - .0005, C[1] + Math.cos(a) * r]; for (const i of at.get(k)) { P.set(q, i * 3); o.push([i, q]) } }
  for (let i = 0; i < N; i++) { const v = U.getY(i) * 1536; if (U.getX(i) >= .501 || P0[i * 3 + 1] > 1.3 || v < 516 || v > 562) continue; const x = P[i * 3] - C[0], z = P[i * 3 + 2] - C[1], r = Math.hypot(x, z) || 1; P[i * 3] -= x / r * .012; P[i * 3 + 2] -= z / r * .012 }
  return o;
}
// Martin 2.1.: „oprav chyby“ (diery pod opaskom, odchlípená látka v strede vzadu, schod na stehnách). Nohavice ženy po zmene figúry (P = výsledné polohy, N = normály, J/W = váhy kostí):
// záhyb vzadu sa vyhladí, horný okraj sa hýbe s pásom a spodný okraj šortiek priľne k nohe, z ktorej pokračuje látka.
export function seatW(G, P, N, J, W, hem) {
  const P0 = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, n = P.length / 3, id = new Int32Array(n).fill(-1), H = new Map(), V = [], T = [], leg = [], LT = [];
  const inS = i => { const u = U.getX(i) * 1024, v = U.getY(i) * 1536; return u > 616 && u < 648 && v > 411 && v < 509 }, inL = i => U.getX(i) < .5 && U.getY(i) < 1 / 3 && P0[i * 3 + 1] < .95 && P0[i * 3 + 1] > .6 && Math.abs(P0[i * 3]) < .3;
  for (let t = 0; t < I.length; t += 3) { const q = [I[t], I[t + 1], I[t + 2]]; if (q.every(inS)) { T.push(q.map(i => { if (id[i] < 0) { const k = [0, 1, 2].map(j => Math.round(P0[i * 3 + j] * 2e4)).join(); let a = H.get(k); if (a === undefined) { H.set(k, a = V.length); V.push({ v: [], nb: new Set(), y: P0[i * 3 + 1], x: P0[i * 3], z: P0[i * 3 + 2] }) } id[i] = a; V[a].v.push(i) } return id[i] })) } else if (q.every(inL)) LT.push(q) }
  const E = new Map(); for (const q of T) for (let j = 0; j < 3; j++) { const a = q[j], b = q[(j + 1) % 3]; if (a === b) continue; V[a].nb.add(b); V[b].nb.add(a); const k = a < b ? a + "|" + b : b + "|" + a; E.set(k, (E.get(k) || 0) + 1) } for (const [k, c] of E) if (c === 1) for (const a of k.split("|")) V[a].edge = 1;
  // okraj šortiek je podhnutý dovnútra a nahor: podhnutý kúsok vypadne, okrajom sa stane jeho prvý vonkajší rad
  const cut = new Set(); if (hem) for (let z = 0; z < 2; z++) { const low = new Set(V.map((q, a) => q.edge && q.y < .9 ? a : -1).filter(a => a >= 0)); for (let t = T.length - 1; t >= 0; t--) if (T[t].some(a => low.has(a))) { T[t].forEach(a => { if (!low.has(a)) V[a].edge = 1 }); T.splice(t, 1) } for (const a of low) { V[a].off = 1; V[a].edge = 0; for (const i of V[a].v) cut.add(i); for (const q of V) q.nb.delete(a) } }
  const X = V.map(q => [0, 1, 2].map(j => P[q.v[0] * 3 + j]));
  // v757 (Martin 2.1.: „túto dierku odstráň“): rovnako sa vyrovná aj miesto, z ktorého sa kreslí stredový šev. Zložené body záhybu mali všetky x = 0, takže zo švu bol tmavý kosoštvorec.
  const X0 = V.map(q => [q.x, q.y, q.z]), moved = new Set();
  for (let z = 0; z < 72; z++) for (const A of z < 24 ? [X, X0] : [X0]) { const Y = A.map(q => q.slice()); V.forEach((q, a) => { if (q.edge || q.off || q.z > .03) return; const w = ss(.045, .012, Math.abs(q.x)) * (A === X ? ss(.93, 1.0, q.y) : ss(.84, .88, q.y)); if (!w) return; moved.add(a); const m = [0, 0, 0]; for (const b of q.nb) for (let j = 0; j < 3; j++) m[j] += A[b][j] / q.nb.size; for (let j = 0; j < 3; j++) Y[a][j] += (m[j] - A[a][j]) * w * .6 }); Y.forEach((q, a) => A[a] = q) }
  // okraj pri páse: váhy najbližšieho bodu pásu, aby sa pri pohybe neoddelil
  const wb = []; for (let i = 0; i < n; i++) { const v = U.getY(i) * 1536; if (U.getX(i) < .501 && P0[i * 3 + 1] < 1.3 && v > 514 && v < 516) wb.push(i) }
  const pos = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  V.forEach((q, a) => { if (!q.edge || q.y < 1) return; let m = 9, k = -1; for (const i of wb) { const e = d2(pos(i), X[a]); if (e < m) m = e, k = i } if (k >= 0) for (const i of q.v) for (let j = 0; j < 4; j++) { J[i * 4 + j] = J[k * 4 + j]; W[i * 4 + j] = W[k * 4 + j] } });
  const ND = new Map(), rest = [], DX = new Map(), top = new Set(), keep = new Set(), hid = new Set();
  // pri šve rozhoduje skutočné miesto po vyrovnaní (ks = o koľko figúra rozšírila boky), prehnutá látka má inak znamienko x naopak
  let k0 = 0, k1 = 0; V.forEach((q, a) => { const x = Math.abs(q.x); if (q.z < .03 && q.y > .93 && q.y < 1.02 && x > .045 && x < .08) { k0 += x; k1 += Math.abs(X[a][0]) } }); const ks = k1 / k0 || 1;
  for (const a of moved) { const w = ss(.045, .02, Math.abs(V[a].x)); X0[a][0] += (X[a][0] / ks - X0[a][0]) * w }
  for (const a of moved) for (const i of V[a].v) rest.push([i, X0[a]]);
  if (hem) {
    // noha nad okrajom šortiek sa schová dovnútra, okraj sa prilepí na jej povrch aj s váhami a normálou
    V.forEach((q, a) => { if (!q.edge || q.y > 1) return; const p = [X[a][0], X[a][1] - .034, X[a][2]]; let bd = 9, B = null; for (const t of LT) { const A = t.map(pos); if (d2(A[0], p) > .01) continue; const c = near3(p, ...A), e = d2(c.p, p); if (e < bd) bd = e, B = [t, c] } if (!B) return; const [t, c] = B, nn = [0, 1, 2].map(j => t.reduce((s, i, k) => s + N[i * 3 + j] * c.w[k], 0)), l = Math.hypot(...nn) || 1; const x0 = X[a]; X[a] = c.p.map((v, j) => v + nn[j] / l * .0003); ND.set(a, nn.map(v => v / l)); { const o = [0, 1, 2].map(j => t.reduce((s, i, k) => s + P0[i * 3 + j] * c.w[k], 0)); for (const i of q.v) rest.push([i, o]); DX.set(a, [...X[a].map((v, j) => v - x0[j]), o[0] - q.x, o[1] - q.y, o[2] - q.z]) }
      const m = new Map(); t.forEach((i, k) => { for (let j = 0; j < 4; j++) if (W[i * 4 + j]) m.set(J[i * 4 + j], (m.get(J[i * 4 + j]) || 0) + W[i * 4 + j] * c.w[k]) }); for (const i of q.v) setW(J, W, i, m) });
    for (const t of LT) if (t.every(i => P0[i * 3 + 1] > .772)) t.forEach(i => top.add(i));
    for (const t of LT) if (!t.every(i => P0[i * 3 + 1] > .772)) t.forEach(i => keep.add(i)); for (const i of keep) { const k = ss(.755, .79, P0[i * 3 + 1]) * .010; for (const j of [0, 1, 2]) P[i * 3 + j] -= N[i * 3 + j] / 127 * k }
    // posun okraja sa nad ním plynule stratí, stehno si drží tvar
    let D = V.map((q, a) => DX.get(a) || [0, 0, 0, 0, 0, 0]); const act = V.map((q, a) => a).filter(a => !DX.has(a) && !V[a].off && V[a].y < .97); for (let z = 0; z < 160; z++) { const Y = D.slice(); for (const a of act) { const m = [0, 0, 0, 0, 0, 0], n = V[a].nb.size; for (const b of V[a].nb) for (let j = 0; j < 6; j++) m[j] += D[b][j] / n; Y[a] = m } D = Y }
    for (const a of act) { X[a] = X[a].map((v, j) => v + D[a][j]); const q = V[a], o = X0[a].map((v, j) => v + D[a][j + 3]); for (const i of q.v) rest.push([i, o]) } }
  V.forEach((q, a) => { for (const i of q.v) P.set(X[a], i * 3) });
  // tričko zastrčené pod pásom nesmie presvitať cez nohavice (veľké brucho)
  const R = V.map((q, a) => q.edge && q.y > 1 ? [Math.atan2(X[a][0], X[a][2] - .035), Math.hypot(X[a][0], X[a][2] - .035), X[a][1], q.v[0]] : 0).filter(q => q).sort((a, b) => a[0] - b[0]);
  if (R.length) for (let i = 0; i < n; i++) { const v = U.getY(i) * 1536; if ((U.getX(i) < .501 ? v < 517 || v > 562 : v > 408) || P0[i * 3 + 1] > 1.25 || Math.abs(P0[i * 3]) > .2) continue; const x = P[i * 3], z = P[i * 3 + 2] - .035, a = Math.atan2(x, z); let k = R.findIndex(q => q[0] > a); if (k < 0) k = 0; const e = R[k], d = R[(k + R.length - 1) % R.length], g = (e[0] - d[0] + 6.2832) % 6.2832 || 1, u = ((a - d[0] + 6.2832) % 6.2832) / g, t = d[2] + (e[2] - d[2]) * u - P[i * 3 + 1]; const wk = ss(-.075, -.012, t); if (wk && v < 408) { const b = (u > .5 ? e : d)[3], m = new Map(); for (const [o, f] of [[i, 1 - wk], [b, wk]]) for (let j = 0; j < 4; j++) if (W[o * 4 + j] * f) m.set(J[o * 4 + j], (m.get(J[o * 4 + j]) || 0) + W[o * 4 + j] * f); setW(J, W, i, m) } if (t < -.014) continue; if (t > .012 && v < 408) hid.add(i); const m = d[1] + (e[1] - d[1]) * u - (t > 0 ? .002 + Math.min(.07, t * 1.35) : .002 + t * 1.2), l = Math.hypot(x, z); if (l > m) { P[i * 3] = x * m / l; P[i * 3 + 2] = .035 + z * m / l } }
  const A = V.map(() => [0, 0, 0]); for (const [a, b, c] of T) { const u = X[b].map((v, j) => v - X[a][j]), v = X[c].map((v, j) => v - X[a][j]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, c]) for (let j = 0; j < 3; j++) A[q][j] += m[j] }
  V.forEach((q, a) => { const m = ND.get(a) || A[a], l = Math.hypot(...m) || 1; for (const i of q.v) for (let j = 0; j < 3; j++) N[i * 3 + j] = Math.round(m[j] / l * 127) });
  return { rest, drop: (a, b, c) => cut.has(a) || cut.has(b) || cut.has(c) || top.has(a) && top.has(b) && top.has(c) || hid.has(a) && hid.has(b) && hid.has(c) };
}
// štyri najväčšie váhy kostí, súčet 255
function setW(J, W, i, m) { const w = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, b) => a + b[1], 0) || 1, f = w.map(b => Math.round(b[1] / s * 255)); f[0] += 255 - f.reduce((a, b) => a + b, 0); for (let j = 0; j < 4; j++) { J[i * 4 + j] = w[j] ? w[j][0] : 0; W[i * 4 + j] = f[j] || 0 } }
// najbližší bod trojuholníka (váhy rohov)
function near3(p, a, b, c) {
  const s = (x, y) => x.map((v, j) => v - y[j]), d = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], r = (u, v, w) => ({ w: [u, v, w], p: a.map((q, j) => q * u + b[j] * v + c[j] * w) }), ab = s(b, a), ac = s(c, a), ap = s(p, a), d1 = d(ab, ap), d2 = d(ac, ap); if (d1 <= 0 && d2 <= 0) return r(1, 0, 0);
  const bp = s(p, b), d3 = d(ab, bp), d4 = d(ac, bp); if (d3 >= 0 && d4 <= d3) return r(0, 1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return r(1 - v, v, 0) }
  const cp = s(p, c), d5 = d(ab, cp), d6 = d(ac, cp); if (d6 >= 0 && d5 <= d6) return r(0, 0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return r(1 - w, 0, w) }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return r(0, 1 - w, w) } const q = 1 / (va + vb + vc); return r(1 - vb * q - vc * q, vb * q, vc * q);
}
export function trousersMat(THREE, G, mat, type, col) {
  const f = G.who === "f", a = bone(G, "lowerleg01"), b = bone(G, "foot"), h = bone(G, "upperleg01"), c = new THREE.Color(col), lum = c.r * .3 + c.g * .59 + c.b * .11, prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "";
  // v686: 5 kárované šortky, 6 jednofarebné šortky, 7 dlhé z károvanej látky (škótske káro z obrázka postáv zozadu)
  const HEM = -.1, short = type === 5 || type === 6, tart = type === 5 || type === 7, ld = b.map((v, j) => v - a[j]), ll = Math.hypot(...ld);
  const wy = f ? 1.10 : 1.06, cy = f ? .908 : .895, lt = lum > .35, sm = `float LN(float d, float r, float w){ return 1. - smoothstep(max(0., r - w), r + w, abs(d)); } float SG(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }`;
  // miesto na nohe: th = uhol okolo nohy (0 vpredu, + von), u = vzdialenosť od puku po látke v metroch
  const S = `vec3 rq = vRest, rx = dFdx(rq), ry = dFdy(rq); float w = .5 * length(abs(rx) + abs(ry)) + 1e-5, ax = abs(rq.x), y = rq.y; vec3 cc = y > ${F(a[1])} ? mix(vec3(${a.map(F)}), vec3(${h.map(F)}), min(1., (y - ${F(a[1])}) / ${F(h[1] - a[1])})) : mix(vec3(${b.map(F)}), vec3(${a.map(F)}), (y - ${F(b[1])}) / ${F(a[1] - b[1])});
    float th = atan(ax - cc.x, rq.z - cc.z - ${f ? ".018" : ".0"}), r = mix(mix(.060, .074, smoothstep(.1, .5, y)), .106, smoothstep(.45, .95, y)), u = th * r, fr = step(0., rq.z - .01), dc = length(vec2(ax, y - ${F(cy)})), fade = 1. / (1. + w * 700.);
    float sd = (abs(th) - 1.5708) * r, side = th > 0. ? sd : 9., ins = th < 0. && y < ${F(cy - .045)} ? sd : 9., mid = y > ${F(cy - .005)} ? ax : 9.; vec3 col = tCol; float H = 0.;
    float weave = sin((rq.x + rq.z) * 5200. + y * 5200.) * .5 + .5; col *= 1. - .05 * (1. - smoothstep(.0001, .0005, w)) * weave;`;
  const plaid = `float dz = rq.z - cc.z - ${f ? ".018" : ".0"}, up = smoothstep(${F(cy - .14)}, ${F(cy + .02)}, y), pu = atan(ax - cc.x, mix(abs(dz), max(abs(dz), dz > 0. ? .125 : .085), up * (1. - smoothstep(cc.x, cc.x + .03, ax)))) * r; vec2 g = vec2(pu / .086, (y - .02) / .092), q = abs(fract(g) - .5), e = w / vec2(.086, .092), band = 1. - smoothstep(.17 - e, .17 + e, q), hs = min(vec2(1.), .0011 / vec2(w));
    vec2 l1 = (1. - smoothstep(.009 - e, .009 + e, abs(q - .17))) * hs, l2 = (1. - smoothstep(.007 - e, .007 + e, abs(q - .115))) * hs, l3 = (1. - smoothstep(.007 - e, .007 + e, abs(q - .5))) * hs, l4 = (1. - smoothstep(.006 - e, .006 + e, abs(q - .33))) * hs;
    float tw = mix(.5, step(.5, fract((pu + y) * 420.)), 1. - smoothstep(.0003, .0009, w)); vec3 li = ${lt ? "tCol * .40" : "mix(tCol, vec3(.46, .49, .55), .62)"}; col = mix(col, ${lt ? "col * .80" : "col * .50"}, (band.x + band.y) * .5); col = mix(col, li, clamp((l1.x + l1.y) * .52 + (l2.x + l2.y) * .20 + (l3.x + l3.y) * .34 + (l4.x + l4.y) * .13, 0., .8) * (.72 + .5 * tw));`;
  const tartan = `float dz = rq.z - cc.z, up = smoothstep(${F(cy - .14)}, ${F(cy + .02)}, y), pu = atan(ax - cc.x, mix(abs(dz), max(abs(dz), dz > 0. ? .125 : .085), up * (1. - smoothstep(cc.x, cc.x + .03, ax)))) * r; vec2 g = vec2(pu / .056 + .25, (y - .02) / .056), q = abs(fract(g) - .5), e = w / vec2(.056), bd = 1. - smoothstep(.25 - e, .25 + e, q), ln = (1. - smoothstep(.016 - e, .016 + e, abs(q - .375))) * step(.5, fract(g * .5)) , l2 = (1. - smoothstep(.010 - e, .010 + e, abs(q - .125)));
    float tw = mix(.5, step(.5, fract((pu + y) * 420.)), 1. - smoothstep(.0003, .0009, w)); vec3 dkc = tCol * ${lt ? ".74" : ".50"}, lic = ${lt ? "mix(tCol, vec3(1.), .3)" : "tCol * 1.55 + .02"}; col = mix(lic, tCol, (bd.x + bd.y) * .5); col = mix(col, dkc, bd.x * bd.y * .85 + (bd.x + bd.y) * .12); col = mix(col, ${lt ? "vec3(.10, .13, .25)" : "vec3(.72, .76, .72)"}, clamp(max(ln.x, ln.y) * .74 + max(l2.x, l2.y) * .10, 0., 1.) * (.76 + .4 * tw));`;
  const T = `
    float seam = 0., st = 0., wl = ${f ? "1.118 - .115 * rq.z - .16 * min(rq.z, 0.)" : F(wy)};
    // záhyby: pri rozkroku lúče, pod kolenom a nad lemom mäkké vlny
    float phi = atan(y - ${F(cy)}, ax + .004); H += fr * .0016 * sin(phi * 8. + 1.) * exp(-pow(dc - .045, 2.) / .0012);
    H += .0021 * sin((y + .012 * cos(th * 2. + sign(rq.x))) * 105. + 1.3 * sin(th * 1.5)) * smoothstep(.10, .13, y) * (1. - smoothstep(.16, .27, y)) * ${short ? "0." : "1."} * (.55 + .45 * cos(th - .4));
    H += .0011 * sin((y + .02 * cos(th)) * 78. + sign(rq.x)) * exp(-pow((y - ${F(a[1] - .06)}) / .05, 2.)) * (.35 + .65 * step(1.2, abs(th)));
    float ao = 1. - .13 * exp(-dc * dc / .0016) - .16 * exp(-max(0., wl - y) / .012) * ${f ? "step(y, wl) * .5" : "1."}; col *= ao;
    ${f ? "{ float d = y - wl; seam = LN(d, .0007, w); st = LN(d - .004, .0004, w); H += .0016 * smoothstep(-.001, .001, d); }" : ""}
    float dk = ${lt ? ".62" : ".50"};
    ${type === 2 ? "" : tart ? tartan : short ? "" : type === 3 ? plaid : `float cr = (y < ${F(cy + .055)} ? 1. : 0.) * smoothstep(${F(cy + .055)}, ${F(cy - .03)}, y); float du = abs(th) < 1.2 ? u : (3.14159 - abs(th)) * r; H += cr * .0020 * exp(-abs(du) / .0045); col *= 1. + cr * .11 * exp(-du * du / .000012) * fade * 1.4 - cr * .085 * smoothstep(0., .002, du * (abs(th) < 1.2 ? 1. : 0.)) * exp(-abs(du) / .03);`}
    // švy: bočný, vnútorný a stredový
    seam = max(seam, max(max(LN(side, .0006, w), LN(ins, .0006, w)), LN(mid, .0006, w)) * fade * 1.3 * step(y, wl)); H -= .0009 * (exp(-side * side / 4e-6) + exp(-ins * ins / 4e-6) + exp(-mid * mid / 4e-6));
    // rázporok: prešitie do oblúka
    if (fr > .5 && rq.x > -.002 && y > ${F(cy)} && y < wl) { float fy = ${F(cy + .055)}, d = y > fy ? rq.x - .024 : (length(vec2(rq.x / .024, (y - fy) / .042)) - 1.) * .024; st = max(st, LN(d, .00045, w) * step(rq.x, .03)); H += .0008 * (1. - smoothstep(-.002, .002, d)) * step(.0008, rq.x); }
    // šikmé predné vrecká
    { vec2 p = vec2(ax, y), A = vec2(${f ? ".082" : ".098"}, ${F(wy + .012)}), B = vec2(${f ? ".158" : ".168"}, ${F(wy - .155)}); vec2 e = normalize(B - A); float dl = (p.x - A.x) * e.y - (p.y - A.y) * e.x, al = dot(p - A, e), on = fr * step(0., al) * step(al, length(B - A)) * step(y, wl); if (th > 1.62) on = 0.; float L0 = LN(dl, .0007, w) * on, L1 = LN(dl - .0055, .0004, w) * on;
      ${type === 2 ? "col = mix(col, pip, LN(dl, .0015, w) * on);" : "seam = max(seam, L0 * 1.15);"} st = max(st, L1); H += on * .0011 * smoothstep(-.001, .001, dl) * exp(-max(0., dl) / .02); }
    // zadné vrecká s gombíkom
    if (rq.z < .0 && th > 0. || rq.z < -.03) { vec2 p = vec2(ax - ${f ? ".082" : ".092"}, y - ${F(wy - .078)}); p.y += p.x * .10; float bx = max(abs(p.x) - .056, abs(p.y) - .0055); seam = max(seam, LN(bx, .0006, w)); seam = max(seam, LN(max(abs(p.x) - .056, abs(p.y)), .0005, w) * step(abs(p.x), .056)); H -= .0008 * exp(-p.y * p.y / 3e-6) * step(abs(p.x), .056);
      float bt = length(p - vec2(0., -.017)); col = mix(col, ${lt ? "tCol * .72" : "tCol * 1.9 + .02"}, 1. - smoothstep(.0052 - w, .0052 + w, bt)); seam = max(seam, LN(bt - .0052, .0005, w)); H += .0010 * (1. - smoothstep(.004, .0056, bt)); }
    // lem
    ${short ? `{ float tl = dot(vec3(ax, y, rq.z) - vec3(${a.map(F)}), vec3(${ld.map(v => F(v / ll))})), hy = tl - ${F((HEM - .055) * ll)}; st = max(st, LN(hy, .0005, w)); H -= .0006 * exp(-hy * hy / 3e-6); col *= 1. - .30 * smoothstep(${F((HEM - .012) * ll)}, ${F(HEM * ll)}, tl); }` : `{ float hy = ${f ? "y - .205" : "y - (.133 - .013 * cos(th))"}; st = max(st, LN(hy, .0005, w)); H -= .0006 * exp(-hy * hy / 3e-6); }`}
    ${type === 2 ? `float kz = step(abs(th), 1.5708), k1 = y - (.635 + .032 * sin(th)), k2 = y - (.468 - .010 * cos(th * 2.)); seam = max(seam, max(LN(k1, .0006, w), LN(k2, .0006, w)) * kz * .9); st = max(st, max(LN(k1 - .004, .0004, w), LN(k2 + .004, .0004, w)) * kz * .7); H -= .0009 * kz * (exp(-k1 * k1 / 4e-6) + exp(-k2 * k2 / 4e-6)); col = mix(col, pip, LN(side, .0019, w)); H += .0012 * exp(-side * side / 3e-6);` : ""}
    // prešitie čiarkované len zblízka
    float dash = mix(.62, step(.34, fract((y + ax * .7) / .0032)), 1. - smoothstep(.0004, .0009, w)); col *= 1. - (1. - dk) * clamp(seam, 0., 1.) * ${type === 3 || tart ? ".7" : "1."}; col = mix(col, ${lt ? "tCol * .66" : "tCol * 1.7 + .012"}, clamp(st, 0., 1.) * dash * .8 * min(1., .0009 / w));`;
  mat.onBeforeCompile = (sh, rn) => { if (prev) prev(sh, rn); sh.uniforms.tCol = { value: c };
    if (!sh.vertexShader.includes("vRest")) { sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;"); sh.fragmentShader = "varying vec3 vRest;\n" + sh.fragmentShader }
    const on = f ? `(vMapUv.x < .5 && vMapUv.y < .3333 && vRest.y < 1. || vMapUv.x > .6016 && vMapUv.x < .6328 && vMapUv.y > .2676 && vMapUv.y < .3314) && vRest.y > .165 && abs(vRest.x) < .3` : `vMapUv.x < .5 && vMapUv.y > .3334 && vMapUv.y < .6667 && vRest.y > .02 && vRest.y < 1.2${short ? ` && dot(vec3(abs(vRest.x), vRest.yz) - vec3(${a.map(F)}), vec3(${ld.map(v => F(v / ll))})) < ${F((HEM + .024) * ll)}` : ""}`;
    sh.fragmentShader = "uniform vec3 tCol;\nfloat trH;\n" + sm + "\n" + (sh.fragmentShader.includes("#include <map_fragment>") ? sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n  TROUSERS") : sh.fragmentShader).replace("TROUSERS", `trH = 0.; if (${on}) { vec3 pip = vec3(.42, .44, .48); ${S} ${T} trH = H * fade; diffuseColor.rgb = col; }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), R1 = cross(py, normal), R2 = cross(normal, px); float dt = dot(px, R1) * faceDirection; vec3 gr = sign(dt) * (clamp(dFdx(trH), -.002, .002) * R1 + clamp(dFdy(trH), -.002, .002) * R2); if (abs(dt) > 1e-14) normal = normalize(abs(dt) * normal - gr); }`) };
  const key = pk + "|tr" + type + G.who + lt; mat.customProgramCacheKey = () => key; return mat;
}
