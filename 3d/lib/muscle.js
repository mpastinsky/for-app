// v686 (Martin 30.12., obrázky postáv spredu a zozadu: „sprav to presne takto, pozri detaily“): svaly pod priliehavým tričkom (prsia, brucho, chrbát, lopatky). Reliéf počíta grafika z miesta na tele, sieť trička je na ne príliš hrubá.
// a = výraznosť 0 … 1
export function muscleMat(THREE, G, mat, a) {
  const f = G.who === "f", prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "", dy = f ? .03 : 0, k = f ? .86 : 1, F = v => v.toFixed(5);
  const E = (x, y, rx, ry, h, rot = 0) => `pl(p, vec2(${F(x * k)}, ${F(y + dy)}), vec2(${F(rx * k)}, ${F(ry)}), ${F(rot)}) * ${F(h)}`;
  const front = [...(f ? [] : [E(.064, 1.375, .064, .056, .0085, -.18)]), ...[[1.268, .0046], [1.218, .0046], [1.168, .0040]].map(([y, h]) => E(.030, y, .028, .0245, h)), E(.098, 1.24, .030, .085, .0030, .18), E(.112, 1.33, .030, .040, .0024, .5)], back = [E(.060, 1.455, .058, .046, .0060, .55), E(.092, 1.395, .046, .044, .0066, -.45), E(.088, 1.295, .052, .088, .0062, .20), E(.030, 1.18, .024, .080, .0046)];
  mat.onBeforeCompile = (sh, rn) => { if (prev) prev(sh, rn);
    if (!sh.vertexShader.includes("vRest")) { sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;"); sh.fragmentShader = "varying vec3 vRest;\n" + sh.fragmentShader }
    sh.fragmentShader = `float muH;\nfloat pl(vec2 p, vec2 c, vec2 r, float a){ vec2 q = p - c; float s = sin(a), k = cos(a); q = vec2(k * q.x + s * q.y, k * q.y - s * q.x) / r; float d = dot(q, q); return d < 1.6 ? pow(max(0., 1. - d / 1.6), 1.35) : 0.; }\n` + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  muH = 0.; if (vMapUv.x > .5 && vMapUv.y < .2656 && vRest.y > 1.02 && abs(vRest.x) < .22) { vec2 p = vec2(abs(vRest.x), vRest.y); float fr = smoothstep(.01, .05, vRest.z - .02), bk = smoothstep(-.005, -.04, vRest.z - .02), up = smoothstep(1.04, 1.12, p.y);
    float hf = ${front.join(" + ")} - .0030 * exp(-p.x * p.x / 6e-5) * smoothstep(1.08, 1.14, p.y) * (1. - smoothstep(1.40, 1.46, p.y)), hb = ${back.join(" + ")} - .0050 * exp(-p.x * p.x / 1.1e-4) * (1. - smoothstep(1.46, 1.52, p.y));
    muH = (hf * fr + hb * bk) * up * ${F(a * 1.25)}; diffuseColor.rgb *= 1. + (muH - .0014 * (fr + bk) * up * ${F(a)}) * 46.; }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), R1 = cross(py, normal), R2 = cross(normal, px); float dt = dot(px, R1) * faceDirection; vec3 gr = sign(dt) * (clamp(dFdx(muH), -.003, .003) * R1 + clamp(dFdy(muH), -.003, .003) * R2); if (abs(dt) > 1e-14) normal = normalize(abs(dt) * normal - gr); }`) };
  const key = pk + "|mu" + a + G.who; mat.customProgramCacheKey = () => key; return mat }
