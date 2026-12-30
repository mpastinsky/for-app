// v686 (Martin 30.12., obrázok: „miesto pôvodných typov tvárí daj tieto“): Športová, Klasická, Drsná, Mladistvá – tvar tváre a vrásky.
// Tvar = posun bodov tela aj obočia tou istou funkciou; vrásky (čelo, medzi obočím, od nosa k ústam, pri očiach) počíta grafika z miesta na tvári, takže sú ostré aj pri priblížení.
// jaw šírka sánky, chk lícne kosti, hol prepadnuté líca, chin výška brady, nose šírka nosa, brow stiahnuté obočie, mouth kútiky úst, wr vrásky 0–1, sm vyhladenie pleti
export const FACES = [
  { n: "Športová", jaw: .0005, chk: .0014, hol: .0020, chin: 0, nose: -.0006, brow: .0012, mouth: .0002, wr: .20, sm: .8, beard: 0 },
  { n: "Klasická", jaw: -.0022, chk: .0004, hol: 0, chin: -.0008, nose: -.0012, brow: .0002, mouth: .0008, wr: .07, sm: .95, beard: 1 },
  { n: "Drsná", jaw: .0042, chk: .0020, hol: .0036, chin: .0022, nose: .0026, brow: .0032, mouth: -.0007, wr: 1, sm: .6, beard: 6 },
  { n: "Mladistvá", jaw: -.0040, chk: .0010, hol: -.0030, chin: -.0036, nose: -.0022, brow: -.0014, mouth: .0024, wr: 0, sm: 1, beard: 1 }];
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
// P = pole bodov (mení sa na mieste); e = stred očí a úst v modeli
export function faceGeo(P, F, e, f) {
  const k = f ? .95 : 1; for (let i = 0; i < P.length; i += 3) { const X = P[i], Y = P[i + 1], Z = P[i + 2]; if (Y < e.my - .075 || Y > e.ey + .05 || Z < -.02 || Math.abs(X) > .1) continue; const a = Math.abs(X), s = Math.sign(X);
    const j = g(Y, e.my - .01, .032) * ss(.03, .055, a) * ss(-.02, .04, Z), n = g(Y, e.ey - .045, .013) * g(a, .014, .009) * ss(.14, .16, Z), c = g(Y, e.my - .05, .02) * (1 - ss(.02, .05, a)) * ss(.08, .12, Z), h = g(Y, e.ey - .030, .012) * g(a, .056, .016) * ss(.03, .09, Z), o = g(Y, e.my + .014, .016) * g(a, .054, .014) * ss(.03, .09, Z);
    const b = g(Y, e.ey + .021, .008) * g(a, .012, .013) * ss(.11, .13, Z), m = g(Y, e.my, .008) * g(a, .026, .009) * ss(.10, .12, Z);
    P[i] = X + s * k * (F.jaw * j + F.nose * n + F.chk * h - F.hol * o + F.mouth * .5 * m); P[i + 1] = Y - k * (F.chin * c + F.brow * b - F.mouth * m); P[i + 2] = Z + k * (F.chin * .5 * c + F.nose * .4 * n + F.chk * .5 * h - F.hol * .5 * o + F.brow * .35 * b) } return P }
export function faceMat(THREE, G, mat, F, e) {
  const f = G.who === "f", w = F.wr * (f ? .32 : 1); if (w < .02) return mat; const prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "", N = v => v.toFixed(5), ey = N(e.ey), ex = N(e.ex), my = N(e.my);
  mat.onBeforeCompile = (sh, rn) => { if (prev) prev(sh, rn);
    if (!sh.vertexShader.includes("vRest")) { sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;"); sh.fragmentShader = "varying vec3 vRest;\n" + sh.fragmentShader }
    sh.fragmentShader = `float faH;\nfloat gv(float d, float w){ return exp(-d * d / (w * w)); }\nfloat ln2(vec2 p, vec2 a, vec2 b, float w){ vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return gv(length(p - a - d * t), w) * smoothstep(0., .22, t) * (1. - smoothstep(.62, 1., t)); }\n` + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  faH = 0.; if (vMapUv.x < .5 && vRest.y > ${N(e.my - .03)} && vRest.y < ${N(e.ey + .085)} && vRest.z > .06) { vec2 p = vec2(abs(vRest.x), vRest.y); float x = vRest.x, l = 0., s = 0.;
    for (int k = 0; k < 3; k++) { float fk = float(k), yc = ${ey} + .0405 + fk * .0105 + .0022 * cos(p.x * 70.) + .0007 * sin(x * 210. + fk * 2.1), en = 1. - smoothstep(.024 + .005 * (1. - abs(fk - 1.)), .046, p.x + .003 * sin(fk * 3. + x * 40.)); l += (.62 - .10 * fk) * gv(p.y - yc, .00115) * en * (.75 + .25 * sin(x * 130. + fk * 1.7)); s += .5 * gv(p.y - yc - .002, .0040) * en; }
    l += .62 * ln2(p, vec2(.0066, ${ey} + .012), vec2(.0088, ${ey} + .033), .00125) + .35 * ln2(vec2(x, p.y), vec2(-.0015, ${ey} + .014), vec2(-.0005, ${ey} + .032), .0010); s += .35 * gv(p.x - .008, .0045) * gv(p.y - ${ey} - .022, .011);
    { float y0 = ${ey} - .043, y1 = ${my} - .006, t = clamp((y0 - p.y) / (y0 - y1), 0., 1.), xc = mix(.0185, .0365, pow(t, .8)); float r = smoothstep(${my} - .013, ${my} + .003, p.y) * (1. - smoothstep(y0 - .004, y0 + .003, p.y)); l += 1.0 * gv(p.x - xc, .0017) * r; s += .75 * gv(p.x - xc + .001, .0050) * r; }
    for (int k = 0; k < 3; k++) { float m = float(k) - 1.; l += .42 * ln2(p, vec2(${ex} + .0185, ${ey} + m * .0035 - .001), vec2(${ex} + .0315, ${ey} + m * .0105 - .003), .00085); }
    { vec2 q = (p - vec2(${ex} - .001, ${ey} - .001)) / vec2(.0195, .0150); float d = (length(q) - 1.) * .0150; if (q.y < 0.) { l += .50 * gv(d, .0011) * (1. - smoothstep(.55, .95, abs(q.x))); s += .35 * gv(d, .0032) * (1. - smoothstep(.6, 1., abs(q.x))); } }
    s += .30 * gv((p.x - .053) / .012, 1.) * gv((p.y - ${my} - .020) / .018, 1.);
    float W = ${N(w)}; faH = -.00095 * W * l + .00022 * W * s; diffuseColor.rgb *= pow(vec3(.80, .66, .60), vec3(W * (l * .78 + s * .42))); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  if (faH != 0.) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), R1 = cross(py, normal), R2 = cross(normal, px); float dt = dot(px, R1) * faceDirection; vec3 gr = sign(dt) * (clamp(dFdx(faH), -.0006, .0006) * R1 + clamp(dFdy(faH), -.0006, .0006) * R2); if (abs(dt) > 1e-14) normal = normalize(abs(dt) * normal - gr); }`) };
  const key = pk + "|fc" + F.n + G.who; mat.customProgramCacheKey = () => key; return mat }
