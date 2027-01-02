// v682 (Martin 30.12.: „ak chceme prúžky, spravme ich krajšie, teraz sú také kostrbaté“): vzor trička sa nemaľuje do textúry (tá má len asi 1 bod na milimeter a švy uprostred látky),
// ale počíta sa pri kreslení z miesta na tele v pokojovom postoji – hrany sú ostré pri každom priblížení, rovnaké pri každej figúre a držia pri pohybe.
export function restAttr(THREE, G, geos) {   // pôvodná (nezmenená) poloha vrcholov; body pridané na hlave majú svoju polohu
  const P = G.body.attributes.position.array, n = geos[0].attributes.position.count, A = new Float32Array(n * 3); A.set(P.subarray ? P.subarray(0, Math.min(P.length, n * 3)) : P); if (n * 3 > P.length) A.set(geos[0].attributes.position.array.subarray(P.length, n * 3), P.length); const a = new THREE.BufferAttribute(A, 3); for (const g of geos) g.setAttribute("rest", a);
}
// v747 (Martin 2.1.): vzor bol miestami zubatý, lebo tvar postavy posunul susedné body látky rôzne (podpazušie, boky, chrbát). Posun medzi pôvodnou a novou látkou C sa vyhladí, vzor sa potom kreslí podľa hladkej látky
export function restSmooth(G, A, C, n = 40) {
  const P = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, N = P.length / 3, id = new Int32Array(N).fill(-1), H = new Map(), rep = [], E = new Map();
  for (let i = 0; i < N; i++) { if (!(U.getX(i) > .4995 && U.getY(i) < .268 && P[i * 3 + 1] > .9)) continue; const k = [0, 1, 2].map(j => Math.round(P[i * 3 + j] * 2e4)).join(); let h = H.get(k); if (h === undefined) { H.set(k, h = rep.length); rep.push(i) } id[i] = h }
  for (let t = 0; t < I.length; t += 3) for (let j = 0; j < 3; j++) { const a = id[I[t + j]], b = id[I[t + (j + 1) % 3]]; if (a < 0 || b < 0 || a === b) continue; const k = a < b ? a * 1e6 + b : b * 1e6 + a; E.set(k, (E.get(k) || 0) + 1) }
  const nb = rep.map(() => []), ed = new Set(); for (const [k, c] of E) { const a = Math.floor(k / 1e6), b = k % 1e6; nb[a].push(b); nb[b].push(a); if (c < 2) { ed.add(a); ed.add(b) } }
  // okraj látky sa hýbe spolu s vrstvou pod ním (predný diel trička sa prekrýva asi o 2 cm), inak by sa vzor v strede zlomil
  for (const e of ed) { const a = rep[e] * 3, near = []; for (let h = 0; h < rep.length; h++) { const b = rep[h] * 3, dx = A[a] - A[b], dy = A[a + 1] - A[b + 1], dz = A[a + 2] - A[b + 2], d = dx * dx + dy * dy + dz * dz; if (h !== e && d < .0003 && !nb[e].includes(h)) near.push([d, h]) } near.sort((p, q) => p[0] - q[0]); for (const [, h] of near.slice(0, 3)) for (let z = 0; z < 3; z++) { nb[e].push(h); nb[h].push(e) } }
  let X = Float32Array.from(rep.flatMap(i => [0, 1, 2].map(j => C[i * 3 + j] - A[i * 3 + j]))); for (let z = 0; z < n; z++) { const Y = X.slice(), k = .6; for (let a = 0; a < rep.length; a++) if (nb[a].length) for (let j = 0; j < 3; j++) { let s = 0; for (const b of nb[a]) s += X[b * 3 + j]; Y[a * 3 + j] += (s / nb[a].length - X[a * 3 + j]) * k } X = Y }
  for (let i = 0; i < N; i++) if (id[i] >= 0) for (let j = 0; j < 3; j++) A[i * 3 + j] = C[i * 3 + j] - X[id[i] * 3 + j];
}
// kind: 1 prúžky, 5 kosoštvorce, 6 bodky; col = farba vzoru, base = jas látky 0 … 1
export function patternMat(THREE, G, mat, kind, col, base, txt = 4, long = 0) {
  const f = G.who === "f", B = Object.fromEntries(G.bones.map(b => [b[0], b[2]])), a = B["upperarm01.L"], b = B["lowerarm01.L"], n = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, c = new THREE.Color(col), F = v => v.toFixed(5);
  // šev rukáva: od pleca šikmo do podpazušia; sx, xa = jeho miesto hore a dole. Prúžky rukáva a trupu sa na ňom vpredu stretnú (ph)
  const sx = f ? .14 : .152, xa = f ? .187 : .217, sew = y => { let t = Math.max(0, Math.min(1, (y - 1.36) / .14)); t = t * t * (3 - 2 * t); return xa + (sx - xa) * t }, al = (x, y) => (x - a[0]) * dx + (y - a[1]) * dy, ph = .05 - al(sew(1.45), 1.45), E = f ? { a: .148, b: .112, z: .053 } : { a: .167, b: .125, z: .037 }, m = (E.a + E.b) / 2, d = (E.a - E.b) / 2, per = 2 * Math.PI * m;
  // miesto nápisu na hrudi ostane bez vzoru, aby sa dal prečítať: bodky a kosoštvorce, ktoré by doň zasahovali, vypadnú celé
  const hw = Math.min(.052, .008 + .0062 * txt), cx = f ? .08 : txt === 4 ? .077 : .087, R = [cx - hw, cx + hw, 1.442, 1.471], gx = per / 12, cells = new Set();
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 8; j++) { const x = R[0] + (R[1] - R[0]) * i / 20, y = R[2] + .003 + (R[3] - R[2] - .006) * j / 8, p = Math.atan2(x / E.a, (f ? .15 : .14) / E.b - E.z / E.b), u = (m * p + d / 2 * Math.sin(2 * p)) / gx, v = (1.5 - y) / .115 + .3043, h = Math.floor(u), k = Math.floor(v); if (Math.abs(u - h - .5) + Math.abs(v - k - .5) < .46) cells.add(h + "," + k) }
  const D = `vec3 rq = vRest, rx = dFdx(rq), ry = dFdy(rq); float ax = abs(rq.x), pw = 0., w = .5 * length(abs(rx) + abs(ry)) + 1e-5; vec2 av = vec2(ax - ${F(a[0])}, rq.y - ${F(a[1])}); float al = dot(av, vec2(${F(dx)}, ${F(dy)})), pd = dot(av, vec2(${F(dy)}, ${F(-dx)})); float sw = ax - mix(${F(xa)}, ${F(sx)}, smoothstep(1.36, 1.5, rq.y)); bool arm = sw > 0.;`;
  const S = kind === 1 ? `float s = arm ? al + ${F(ph)} : 1.5 - rq.y, d = abs(fract(s / .042) - .5) * .042; pw = 1. - smoothstep(.0085 - w, .0085 + w, d); if (!arm && rq.y > 1.535) pw = 0.;`
    // rozvinutý povrch: trup ako elipsa, rukáv ako valec – vzor sa na bokoch ani na chrbte nestláča
    : `float zt = rq.z - ${F(E.z)}, zr = rq.z - ${F(a[2])}, ph = arm ? atan(zr, pd) : atan(rq.x / ${F(E.a)}, zt / ${F(E.b)}), u = arm ? ph * .055 : ${F(m)} * ph + ${F(d / 2)} * sin(2. * ph), v = arm ? al : 1.5 - rq.y;` + (kind === 6
      // stred najbližšej bodky, vzdialenosť po látke cez derivácie = bodky sú okrúhle všade
      ? `vec2 g = vec2(arm ? .0288 : ${F(per / Math.round(per / .029))}, .028); float r = floor(v / g.y + .5); vec2 q = vec2(u / g.x - .5 * mod(r, 2.), v / g.y - r); q.x -= floor(q.x + .5); q *= g;
      vec3 du = arm ? vec3(sign(rq.x) * ${F(dy)} * -zr, ${F(-dx)} * -zr, pd) * .055 / max(1e-5, pd * pd + zr * zr) : vec3(zt, 0., -rq.x) / ${F(E.a * E.b)} / max(.05, rq.x * rq.x / ${F(E.a * E.a)} + zt * zt / ${F(E.b * E.b)}) * (${F(m)} + ${F(d)} * cos(2. * ph)), dv = arm ? vec3(sign(rq.x) * ${F(dx)}, ${F(dy)}, 0.) : vec3(0., -1., 0.);
      vec3 rn = normalize(cross(rx, ry) + 1e-12); du -= rn * dot(du, rn); dv -= rn * dot(dv, rn); float uu = dot(du, du), uv2 = dot(du, dv), vv = dot(dv, dv), dt = max(.05, uu * vv - uv2 * uv2); vec2 k = vec2(q.x * vv - q.y * uv2, q.y * uu - q.x * uv2) / dt; float d = length(du * k.x + dv * k.y); pw = 1. - smoothstep(.0052 - w, .0052 + w, d); if (!arm && rq.y > 1.54) pw = 0.; if (arm && r > 6.5) pw = 0.; vec3 dc = rq - du * k.x - dv * k.y; if (zt > 0. && dc.x > ${F(R[0] - .005)} && dc.x < ${F(R[1] + .005)} && dc.y > ${F(R[2] - .005)} && dc.y < ${F(R[3] + .005)}) pw = 0.;`
      // horný rad kosoštvorcov sa hrotmi dotkne sedla na pleciach
      : `vec2 g = arm ? vec2(.0576, .09) : vec2(${F(per / 12)}, .115); vec2 cu = vec2(u / g.x, v / g.y + (arm ? .13 : .3043)), ci = floor(cu), q = abs(cu - ci - .5); float m = (q.x + q.y - .5) * g.x * .84; pw = 1. - smoothstep(-w, w, m + .0025); float ln = abs(q.x - q.y) * g.x * .84; ln = (1. - smoothstep(.0007, .0007 + 2. * w, ln)) * .75; if (!arm && zt > 0. && rq.x > 0.) { ${cells.size ? `if (q.x + q.y < .56 && (${[...cells].map(k => `ci == vec2(${k.split(",").map(v => (+v).toFixed(1)).join(", ")})`).join(" || ")})) pw = 0.;` : ""} if (rq.x > ${F(R[0])} && rq.x < ${F(R[1])} && rq.y > ${F(R[2])} && rq.y < ${F(R[3])}) ln = 0.; }
      pw = mix(pw, 1. - pw, ln); if (!arm && rq.y > 1.535) pw = 0.;`);
  mat.onBeforeCompile = sh => { sh.uniforms.pCol = { value: c };
    sh.vertexShader = "attribute vec3 rest;\nvarying vec3 vRest;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvRest = rest;");
    sh.fragmentShader = "uniform vec3 pCol;\nvarying vec3 vRest;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  if (vMapUv.x > .5 && vMapUv.y < .2656 && vRest.y > .5) { float li = dot(pow(diffuseColor.rgb, vec3(.4545)), vec3(.3, .59, .11)); ${D} ${S}
    ${long ? `{ float ry1 = clamp((rq.y - ${f ? "1.355" : "1.352"}) / ${f ? ".225" : ".222"}, 0., 1.); if (arm || ax > mix(${f ? ".192" : ".222"}, ${f ? ".060" : ".078"}, pow(ry1, 1.35)) - w) pw = 0.; }` : ""}   // dlhý rukáv je jednofarebný celý
    if (arm && al > .13 && dot(cross(rx, ry), vec3(sign(rq.x) * ${F(dy)} * pd, ${F(-dx)} * pd, rq.z - ${F(a[2])})) < 0.) pw = 0.;
    ${f && mat.userData.undyed ? "if (li > .74) pw = 0.;" : ""}
    diffuseColor.rgb = mix(diffuseColor.rgb, pCol * pow(min(1.15, .35 + .65 * li / ${F(Math.max(.05, base))}), 2.2), pw); diffuseColor.rgb *= 1. - .3 * (1. - smoothstep(.0004, .0011 + w, abs(sw))) * step(1.3, rq.y); }`) };
  const key = "pat" + kind + G.who + base.toFixed(4) + txt + !!mat.userData.undyed + long; mat.customProgramCacheKey = () => key; return mat;
}
