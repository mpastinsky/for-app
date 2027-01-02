// Postava pod tričkom. v688 (Martin 30.12.: „vyzerá akoby mal prsia a tie tehličky nemôže byť vidieť cez tričko“): látka brušné svaly ani ryhu uprostred nekreslí,
// ostáva len široká rovná hruď s jemným prechodom dolu a mäkký náznak lopatiek, ako na obrázku. Reliéf počíta grafika z miesta na tele.
// a = výraznosť 0 … 1
export function muscleMat(THREE, G, mat, a) {
  const f = G.who === "f", prev = Object.hasOwn(mat, "onBeforeCompile") ? mat.onBeforeCompile : null, pk = Object.hasOwn(mat, "customProgramCacheKey") ? mat.customProgramCacheKey() : "", dy = f ? .03 : 0, k = f ? .86 : 1, F = v => v.toFixed(5);
  const E = (x, y, rx, ry, h, rot = 0) => `pl(p, vec2(${F(x * k)}, ${F(y + dy)}), vec2(${F(rx * k)}, ${F(ry)}), ${F(rot)}) * ${F(h)}`;
  const back = [E(.060, 1.455, .058, .046, .0060, .55), E(.092, 1.395, .046, .044, .0066, -.45), E(.088, 1.295, .052, .088, .0062, .20), E(.030, 1.18, .024, .080, .0046)];
  // Vyšportovaný (v750, Martin 2.1.: „tie tehličky troška uprav, teraz to vyzerá ako kruhy“): podľa fotky dva súvislé pásy brucha, medzi nimi široká plytká ryha,
  // priečne len mäkké vlny, ktoré sa do strán strácajú a na oboch stranách nie sú v rovnakej výške. Nič nemá uzavretý obrys.
  const abs = " + ab", abD = `float sd = smoothstep(-.01, .01, vRest.x) * 2. - 1., ae = smoothstep(1.085, 1.19, p.y) * (1. - smoothstep(1.29, 1.365, p.y)), ac = 1. - smoothstep(.030, .090, p.x), aw = .5 + .5 * cos((p.y - 1.262 - sd * .004 + 2.6 * (p.x - .03) * (p.x - .03)) * ${F(2 * Math.PI / .049)}), ab = ae * (.0036 * ac - .0021 * exp(-p.x * p.x / 2.2e-4) + .0015 * (sqrt(aw + .06) - .8) * smoothstep(.0, .022, p.x) * (1. - smoothstep(.030, .078, p.x)));`;
  mat.onBeforeCompile = (sh, rn) => { if (prev) prev(sh, rn);
    if (!sh.vertexShader.includes("vRest")) { sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;"); sh.fragmentShader = "varying vec3 vRest;\n" + sh.fragmentShader }
    sh.fragmentShader = `float muH;\nfloat pl(vec2 p, vec2 c, vec2 r, float a){ vec2 q = p - c; float s = sin(a), k = cos(a); q = vec2(k * q.x + s * q.y, k * q.y - s * q.x) / r; float d = dot(q, q); return d < 1.6 ? pow(max(0., 1. - d / 1.6), 1.35) : 0.; }\n` + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  muH = 0.; if (vMapUv.x > .5 && vMapUv.y < .2656 && vRest.y > 1.02 && abs(vRest.x) < .22) { vec2 p = vec2(abs(vRest.x), vRest.y); float fr = smoothstep(.01, .05, vRest.z - .02), bk = smoothstep(-.005, -.04, vRest.z - .02), up = smoothstep(1.04, 1.12, p.y);
    ${!f && a > .9 ? abD : ""} float qx = p.x - .042, yl = 1.336 + 2.6 * qx * qx, hf = ${f ? "0." : ".0062 * smoothstep(yl - .034, yl + .030, p.y) * (1. - smoothstep(.085, .165, p.x))" + (a > .9 ? abs : "")}, hb = (${back.join(" + ")}) * .42 - .0016 * exp(-p.x * p.x / 3.2e-4) * (1. - smoothstep(1.46, 1.52, p.y));
    muH = (hf * fr + hb * bk) * up * ${F(a * 1.25)}; diffuseColor.rgb *= 1. + muH * 12.; }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), R1 = cross(py, normal), R2 = cross(normal, px); float dt = dot(px, R1) * faceDirection; float mk = 1. - smoothstep(.080, .125, abs(vRest.x)) * smoothstep(1.25, 1.31, vRest.y) * smoothstep(-.01, .03, vRest.z);   /* pri pazuche by sa z reliéfu stali viditeľné trojuholníky */
    vec3 gr = mk * sign(dt) * (clamp(dFdx(muH), -.003, .003) * R1 + clamp(dFdy(muH), -.003, .003) * R2); if (abs(dt) > 1e-14) normal = normalize(abs(dt) * normal - gr); }`) };
  const key = pk + "|mu" + a + G.who; mat.customProgramCacheKey = () => key; return mat }
