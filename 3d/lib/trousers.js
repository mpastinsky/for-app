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
  const U = G.body.attributes.uv, I = G.body.index.array, N = P.length / 3, inS = i => { const u = U.getX(i) * 1024, v = U.getY(i) * 1536; return u > 616 && u < 648 && v > 411 && v < 509 }, key = i => [0, 1, 2].map(j => Math.round(P[i * 3 + j] * 2e4)).join(), E = new Map(), at = new Map(), C = [.001, .035], ang = (x, z) => Math.atan2(x - C[0], z - C[1]);
  for (let i = 0; i < N; i++) if (inS(i)) { const k = key(i); at.has(k) ? at.get(k).push(i) : at.set(k, [i]) }
  for (let t = 0; t < I.length; t += 3) if (inS(I[t])) for (let j = 0; j < 3; j++) { const a = key(I[t + j]), b = key(I[t + (j + 1) % 3]); if (a === b) continue; const e = a < b ? a + "|" + b : b + "|" + a; E.set(e, (E.get(e) || 0) + 1) }
  const R = []; for (let i = 0; i < N; i++) { const v = U.getY(i) * 1536; if (U.getX(i) < .5 && v > 514 && v < 516) R.push([ang(P[i * 3], P[i * 3 + 2]), Math.hypot(P[i * 3] - C[0], P[i * 3 + 2] - C[1]), P[i * 3 + 1]]) } R.sort((a, b) => a[0] - b[0]); if (!R.length) return 0;
  const top = new Set(); for (const [e, n] of E) if (n === 1) for (const k of e.split("|")) if (P[at.get(k)[0] * 3 + 1] > 1.075) top.add(k);
  const o = []; for (const k of top) { const i0 = at.get(k)[0], a = ang(P[i0 * 3], P[i0 * 3 + 2]); let m = R[0], d = 9; for (const q of R) { let e = Math.abs(q[0] - a); e = Math.min(e, 6.2832 - e); if (e < d) d = e, m = q } const r = m[1] + .0018, q = [C[0] + Math.sin(a) * r, m[2] - .0005, C[1] + Math.cos(a) * r]; for (const i of at.get(k)) { P.set(q, i * 3); o.push([i, q]) } }
  for (let i = 0; i < N; i++) { const v = U.getY(i) * 1536; if (U.getX(i) >= .5 || v < 516 || v > 562) continue; const x = P[i * 3] - C[0], z = P[i * 3 + 2] - C[1], r = Math.hypot(x, z) || 1; P[i * 3] -= x / r * .012; P[i * 3 + 2] -= z / r * .012 }
  return o;
}
export function trousersMat(THREE, G, mat, type, col) {
  const f = G.who === "f", a = bone(G, "lowerleg01"), b = bone(G, "foot"), h = bone(G, "upperleg01"), c = new THREE.Color(col), lum = c.r * .3 + c.g * .59 + c.b * .11, prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "";
  // v686: 5 kárované šortky, 6 jednofarebné šortky, 7 dlhé z károvanej látky (škótske káro z obrázka postáv zozadu)
  const HEM = -.1, short = type === 5 || type === 6, tart = type === 5 || type === 7, ld = b.map((v, j) => v - a[j]), ll = Math.hypot(...ld);
  const wy = f ? 1.10 : 1.06, cy = f ? .908 : .895, lt = lum > .35, sm = `float LN(float d, float r, float w){ return 1. - smoothstep(max(0., r - w), r + w, abs(d)); } float SG(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }`;
  // miesto na nohe: th = uhol okolo nohy (0 vpredu, + von), u = vzdialenosť od puku po látke v metroch
  const S = `vec3 rq = vRest, rx = dFdx(rq), ry = dFdy(rq); float w = .5 * length(abs(rx) + abs(ry)) + 1e-5, ax = abs(rq.x), y = rq.y; vec3 cc = y > ${F(a[1])} ? mix(vec3(${a.map(F)}), vec3(${h.map(F)}), min(1., (y - ${F(a[1])}) / ${F(h[1] - a[1])})) : mix(vec3(${b.map(F)}), vec3(${a.map(F)}), (y - ${F(b[1])}) / ${F(a[1] - b[1])});
    float th = atan(ax - cc.x, rq.z - cc.z - ${f ? ".018" : ".0"}), r = mix(mix(.060, .074, smoothstep(.1, .5, y)), .106, smoothstep(.45, .95, y)), u = th * r, fr = step(0., rq.z - .01), dc = length(vec2(ax, y - ${F(cy)})), fade = 1. / (1. + w * 700.);
    float sd = (abs(th) - 1.5708) * r, side = th > 0. ? sd : 9., ins = th < 0. && y < ${F(cy)} ? sd : 9., mid = y > ${F(cy - .005)} ? ax : 9.; vec3 col = tCol; float H = 0.;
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
