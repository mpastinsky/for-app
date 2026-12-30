// v686 (Martin 30.12., obrázok: „miesto pôvodných typov tvárí daj tieto“): Športová, Klasická, Drsná, Mladistvá – tvar tváre a vrásky.
// Tvar = posun bodov tela aj obočia tou istou funkciou; vrásky (čelo, medzi obočím, od nosa k ústam, pri očiach) počíta grafika z miesta na tvári, takže sú ostré aj pri priblížení.
// v688 (Martin 30.12.: „vyzerá akoby narazil na hlavu, sprav tie typy tváre podľa toho ako som posielal“): líca a spánky sú vyhladené do plynulého oválu, šírka tváre po výške
// je odmeraná z obrázka (W), oči a ústa sú širšie, obočie hrubšie. jaw = šírka sánky (násobok), chin výška brady, nose šírka nosa, brow stiahnuté obočie, mouth kútiky úst, wr vrásky 0–1, sm vyhladenie pleti
export const FACES = [
  { n: "Športová", jaw: 1, sq: .3, chin: 0, nose: .0014, brow: .0008, mouth: .0004, wr: .16, sm: .9, beard: 0 },
  { n: "Klasická", jaw: 1, sq: .1, chin: -.0004, nose: .0008, brow: 0, mouth: .0016, wr: .05, sm: 1, beard: 1 },
  { n: "Drsná", jaw: 1.01, sq: 1, chin: .0010, nose: .0026, brow: .0028, mouth: -.0006, wr: .8, sm: .8, beard: 6 },
  { n: "Mladistvá", jaw: .975, sq: -.4, chin: -.0016, nose: .0002, brow: -.0010, mouth: .0036, wr: 0, sm: 1, beard: 1 }];
const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const lin = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [a, b] = [T[i - 1], T[i]], t = (y - a[0]) / (b[0] - a[0]), u = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * u } return T[T.length - 1][1] };
// násobok šírky tváre muža podľa výšky (m v modeli); smerom k brade sa plynule zužuje do oblúka
const W = [[1.600, .62], [1.612, .66], [1.622, .73], [1.634, .84], [1.646, .94], [1.660, 1.02], [1.675, 1.05], [1.695, 1.03], [1.715, 1], [1.80, 1]];
// vyhladené líca: lícna kosť, priehlbina pod ňou a spánok sa stiahnu do jednej oblej plochy (uši, oči, nos a ústa ostanú)
const SM = new WeakMap();
function calm(G, f) {
  let D = SM.get(G.body); if (D) return D; const P = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, n = P.length / 3, id = new Map(), M = new Int32Array(n), dy = f ? .0145 : 0;
  const ok = i => U.getX(i) < .5 && P[i * 3 + 1] > 1.56 && Math.abs(P[i * 3]) < .1; for (let i = 0; i < n; i++) { if (!ok(i)) { M[i] = -1; continue } const k = [0, 1, 2].map(j => Math.round(P[i * 3 + j] * 2e4)).join(), q = id.get(k); if (q === undefined) { id.set(k, i); M[i] = i } else M[i] = q }
  const nb = new Map(); for (let t = 0; t < I.length; t += 3) for (let j = 0; j < 3; j++) { const a = M[I[t + j]], b = M[I[t + (j + 1) % 3]]; if (a < 0 || b < 0) continue; for (const [u, v] of [[a, b], [b, a]]) { if (!nb.has(u)) nb.set(u, new Set()); nb.get(u).add(v) } }
  const w = new Map(); for (const [i] of nb) { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1] - dy, z = P[i * 3 + 2]; let k = ss(.036, .050, x) * ss(.050, .068, z) * ss(1.605, 1.630, y) * (1 - ss(1.735, 1.765, y)); const ex = Math.hypot((x - .031) / .024, (y - 1.7425) / .017); k *= ss(1, 1.5, ex); if (k > .001) w.set(i, k * .6) }
  const blur = (C, m, W) => { for (let z = 0; z < m; z++) { const N = new Map(C); for (const [i, k] of W || w) { const s = [0, 0, 0], q = nb.get(i); for (const u of q) { const c = C.get(u); s[0] += c[0]; s[1] += c[1]; s[2] += c[2] } const c = C.get(i); N.set(i, c.map((v, j) => v + (s[j] / q.size - v) * k)) } C = N } return C };
  // hrbolčeky preč, ale objem líc ostane: zo zmeny sa odpočíta jej pomalá zložka
  const O = new Map(); for (const [i] of nb) O.set(i, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); const all = new Map([...nb.keys()].map(i => [i, .6])), S = blur(O, 34), Q = new Map([...O].map(([i, p]) => [i, S.get(i).map((v, j) => v - p[j])])), L = blur(Q, 50, all), C = new Map([...O].map(([i, p]) => [i, p.map((v, j) => v + Q.get(i)[j] - L.get(i)[j] * 1.1 * Math.min(1, (w.get(i) || 0) / .4))]));
  D = new Float32Array(n * 3); for (let i = 0; i < n; i++) if (M[i] >= 0 && w.has(M[i])) { const a = O.get(M[i]), b = C.get(M[i]); for (let j = 0; j < 3; j++) D[i * 3 + j] = (b[j] - a[j]) * (f ? .5 : 1) } SM.set(G.body, D); D.nb = nb; D.M = M; return D }
// normály líc, sánky a spánkov sa vyhladia, aby na pleti neostali tmavé fľaky (uši, oči, nos a ústa ostanú)
export function calmNormals(G, N, f) {
  const D = calm(G, f), P = G.body.attributes.position.array, dy = f ? .0145 : 0, w = new Map(); for (const [i] of D.nb) { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1] - dy, z = P[i * 3 + 2], ex = Math.hypot((x - .031) / .024, (y - 1.7425) / .017), k = ss(.030, .046, x) * Math.max(ss(.052, .070, z), ss(1.772, 1.785, y)) * ss(1.612, 1.632, y) * (1 - ss(1.825, 1.84, y)) * ss(1, 1.5, ex); if (k > .001) w.set(i, k) }
  let C = new Map(); for (let i = 0; i < D.M.length; i++) { const m = D.M[i]; if (m < 0) continue; const c = C.get(m) || [0, 0, 0]; for (let j = 0; j < 3; j++) c[j] += N[i * 3 + j]; C.set(m, c) } for (const [i, c] of C) { const l = Math.hypot(...c) || 1; C.set(i, c.map(v => v / l)) }
  for (let z = 0; z < 14; z++) { const Q = new Map(C); for (const [i, k] of w) { const s = [0, 0, 0], q = D.nb.get(i); for (const u of q) { const c = C.get(u); s[0] += c[0]; s[1] += c[1]; s[2] += c[2] } const c = C.get(i), v = c.map((a, j) => a + (s[j] / q.size - a) * k * .7), l = Math.hypot(...v) || 1; Q.set(i, v.map(a => a / l)) } C = Q }
  for (let i = 0; i < D.M.length; i++) if (w.has(D.M[i])) { const c = C.get(D.M[i]), k = Math.min(1, w.get(D.M[i]) * 3), v = [0, 1, 2].map(j => N[i * 3 + j] / 127 * (1 - k) + c[j] * k), l = Math.hypot(...v) || 1; for (let j = 0; j < 3; j++) N[i * 3 + j] = Math.round(v[j] / l * 127) }
  return N }
// P = pole bodov (mení sa na mieste); e = stred očí a úst v modeli; G len pre telo (obočie nemá líca), br = obočie
export function faceGeo(P, F, e, f, G) {
  const k = f ? .7 : 1, D = G ? calm(G, f) : null; for (let i = 0; i < P.length; i += 3) { let X = P[i], Y = P[i + 1], Z = P[i + 2]; if (Y < e.my - .09 || Y > e.ey + .09 || Z < -.03 || Math.abs(X) > .1) continue; if (D) { X += D[i]; Y += D[i + 1]; Z += D[i + 2] } const s = Math.sign(X); let a = Math.abs(X); const y0 = Y;
    if (!f) { const fr = ss(mix(.045, -.015, ss(1.625, 1.665, y0)), mix(.085, .055, ss(1.625, 1.665, y0)), Z), q = F.sq * .035 * g(y0, 1.640, .012) * ss(.02, .045, a); a *= 1 + (lin(W, y0) * (y0 < 1.70 ? 1 + (F.jaw - 1) * (1 - ss(1.68, 1.70, y0)) : 1) - 1 + q) * fr * Math.max(ss(1.606, 1.626, y0), ss(.10, .125, Z)); Z -= .0045 * fr * (1 - ss(1.612, 1.655, y0)) * ss(1.600, 1.612, y0) * ss(.0, .035, a) }
    else a *= 1 + (F.jaw - 1) * 1.2 * g(Y, e.my - .01, .025) * ss(.0, .06, Z);
    const n = g(y0, e.ey - .045, .013) * g(a, .014, .009) * ss(.14, .16, Z), c = g(y0, e.my - .05, .02) * (1 - ss(.02, .05, a)) * ss(.08, .12, Z), b = g(y0, e.ey + .021, .008) * g(a, .012, .013) * ss(.11, .13, Z), m = g(y0, e.my, .008) * g(a, .026, .009) * ss(.10, .12, Z);
    // širšie oči (kútiky od dúhovky von) a ústa
    if (!f && Z > .09) { const d = a - e.ex, h = 1 - ss(.010, .022, Math.abs(y0 - e.ey)); a += Math.sign(d) * (d > 0 ? .0030 : .0016) * ss(.0055, .012, Math.abs(d)) * (1 - ss(.014, d > 0 ? .034 : .021, Math.abs(d))) * h; a += .0032 * ss(.004, .024, a) * (1 - ss(.026, .050, a)) * g(y0, e.my, .015) }
    // otvorenejšie viečka a plnšie, zatvorené pery (len pleť, nie očné buľvy a zuby)
    if (!f && D && D.M[i / 3] >= 0 && Z > .09) { const eo = 1 - ss(.008, .017, Math.abs(P[i] * s - e.ex)); Y += eo * (.0014 * g(y0, e.ey + .0055, .0040) - .0004 * g(y0, e.ey - .0060, .0035)); const mo = 1 - ss(.018, .030, Math.abs(P[i])); Y += mo * (.0010 * g(y0, e.my - .0022, .0022) - .0013 * g(y0, e.my - .0100, .0040)); Z += mo * .0009 * g(y0, e.my - .0055, .0050) }
    P[i] = s * (a + k * (F.nose * n + F.mouth * .5 * m)); P[i + 1] = Y - k * (F.chin * c + F.brow * b - F.mouth * m); P[i + 2] = Z + k * (F.chin * .5 * c + F.nose * .3 * n + F.brow * .35 * b) } return P }
export function faceMat(THREE, G, mat, F, e) {
  const f = G.who === "f", w = F.wr * (f ? .32 : 1); if (w < .02) return mat; const prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "", N = v => v.toFixed(5), ey = N(e.ey), ex = N(e.ex), my = N(e.my);
  mat.onBeforeCompile = (sh, rn) => { if (prev) prev(sh, rn);
    if (!sh.vertexShader.includes("vRest")) { sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;"); sh.fragmentShader = "varying vec3 vRest;\n" + sh.fragmentShader }
    sh.fragmentShader = `float faH;\nfloat gv(float d, float w){ return exp(-d * d / (w * w)); }\nfloat ln2(vec2 p, vec2 a, vec2 b, float w){ vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return gv(length(p - a - d * t), w) * smoothstep(0., .22, t) * (1. - smoothstep(.62, 1., t)); }\n` + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  faH = 0.; if (vMapUv.x < .5 && vRest.y > ${N(e.my - .03)} && vRest.y < ${N(e.ey + .085)} && vRest.z > .06) { vec2 p = vec2(abs(vRest.x), vRest.y); float x = vRest.x, l = 0., s = 0.;
    for (int k = 0; k < 3; k++) { float fk = float(k), yc = ${ey} + .0405 + fk * .0105 + .0022 * cos(p.x * 70.) + .0007 * sin(x * 210. + fk * 2.1), en = 1. - smoothstep(.024 + .005 * (1. - abs(fk - 1.)), .046, p.x + .003 * sin(fk * 3. + x * 40.)); l += (.62 - .10 * fk) * gv(p.y - yc, .00115) * en * (.75 + .25 * sin(x * 130. + fk * 1.7)); s += .5 * gv(p.y - yc - .002, .0040) * en; }
    l += .62 * ln2(p, vec2(.0066, ${ey} + .012), vec2(.0088, ${ey} + .033), .00125) + .35 * ln2(vec2(x, p.y), vec2(-.0015, ${ey} + .014), vec2(-.0005, ${ey} + .032), .0010); s += .35 * gv(p.x - .008, .0045) * gv(p.y - ${ey} - .022, .011);
    { float y0 = ${ey} - .043, y1 = ${my} - .006, t = clamp((y0 - p.y) / (y0 - y1), 0., 1.), xc = mix(.0185, .0365, pow(t, .8)); float r = smoothstep(${my} - .013, ${my} + .003, p.y) * (1. - smoothstep(y0 - .004, y0 + .003, p.y)); l += 1.0 * gv(p.x - xc, .0017) * r; s += .75 * gv(p.x - xc + .001, .0050) * r; }
    for (int k = 0; k < 3; k++) { float m = float(k) - 1.; l += .20 * ln2(p, vec2(${ex} + .0205, ${ey} + m * .0035 - .001), vec2(${ex} + .0290, ${ey} + m * .0085 - .003), .00110); }
    { vec2 q = (p - vec2(${ex} - .001, ${ey} - .001)) / vec2(.0195, .0150); float d = (length(q) - 1.) * .0150; if (q.y < 0.) { l += .50 * gv(d, .0011) * (1. - smoothstep(.55, .95, abs(q.x))); s += .35 * gv(d, .0032) * (1. - smoothstep(.6, 1., abs(q.x))); } }
    s += .30 * gv((p.x - .053) / .012, 1.) * gv((p.y - ${my} - .020) / .018, 1.);
    float W = ${N(w)}; faH = -.00095 * W * l + .00022 * W * s; diffuseColor.rgb *= pow(vec3(.80, .66, .60), vec3(W * (l * .78 + s * .42))); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  if (faH != 0.) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), R1 = cross(py, normal), R2 = cross(normal, px); float dt = dot(px, R1) * faceDirection; vec3 gr = sign(dt) * (clamp(dFdx(faH), -.0006, .0006) * R1 + clamp(dFdy(faH), -.0006, .0006) * R2); if (abs(dt) > 1e-14) normal = normalize(abs(dt) * normal - gr); }`) };
  const key = pk + "|fc" + F.n + G.who; mat.customProgramCacheKey = () => key; return mat }
