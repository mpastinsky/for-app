// v541 (Martin 23.12.: „v oknách odraz miesto statického obrázka“): sklo so skutočným odrazom okolia.
// 1. okolie (obloha, stromy, tráva, budovy): kocková snímka scény odfotená pred fasádou len raz, keď sa kamera priblíži – potom je to jedno čítanie textúry
//    na pixel, takže hru nespomaľuje. Odraz sa mení podľa uhla pohľadu, s paralaxou voči zemi.
// 2. jazdiace vozíky a voľný nábytok: každý snímok zrkadlová kamera nakreslí len ich (vrstva LAYER) do malej textúry najbližšej fasády.
// Materiál nesie všetko, čo treba (userData.refl), takže funguje aj po zlúčení meshov podľa materiálu (mergeStatic). Geometria skla musí byť v súradniciach skupiny klubovne.
// 3. dopravné zrkadlo (vypuklé, convexMat): snímka aj živé vozíky sa fotia priamo z miesta zrkadla, vypuklosť robí široký záber. Múry, ploty a brány
//    (userData.occl) sa do živej časti kreslia tiež, aby vozík za múrom nebolo vidno.
const LAYER = 9, OCCL = 10;
const LIVE = [];   // vozíky, ktoré sa odrážajú naživo
export function liveReflect(o) { LIVE.push(typeof WeakRef === "function" ? new WeakRef(o) : { deref: () => o }); return o }

const VERT = `varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vM;uniform mat4 uMM;
#include <fog_pars_vertex>
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vT=uv-.5;vM=uMM*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FRAG = `uniform samplerCube uCube;uniform sampler2D uMir;uniform mat4 uMM;uniform float uHas,uG,uDg,uMOn,uSee,uConv,uK;uniform vec3 uC,uIn;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vM;
#include <common>
#include <fog_pars_fragment>
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
void main(){vec3 V=normalize(vP-cameraPosition),N=normalize(vN);if(dot(N,V)>0.)N=-N;
if(uConv>0.){vec3 A=normalize(cross(vec3(0.,1.,0.),N));N=normalize(N+uConv*(vT.x*A+vT.y*cross(N,A)));}   // vypuklé zrkadlo
else N=normalize(N+vec3(vT.x,vT.y,-vT.x)*.014);   // každá tabuľa sedí v ráme trochu inak
vec3 R=reflect(V,N);float t=R.y<-.001?min(40.,(uG+uDg-vP.y)/R.y):40.;vec3 D=vP+R*max(t,.0)-uC;D.y-=uDg;if(uConv>0.)D=R;   // uDg: zem pri skle voči zemi pod snímkou (svah)
vec3 e=mix(vec3(.10,.16,.05),mix(vec3(.50,.64,.74),vec3(.20,.42,.72),clamp(R.y*1.4,0.,1.)),smoothstep(-.02,.04,R.y));   // kým nie je snímka hotová: obloha a tráva
if(uHas>0.)e=mix(e,lin(textureCube(uCube,D).rgb),uHas);
float lv=0.;vec4 q=uConv>0.?uMM*vec4(uC+R,1.):vM;
if(uMOn>0.&&q.w>0.){vec4 m=texture2D(uMir,q.xy/q.w);if(m.a>.004)e=e*(1.-m.a)+lin(m.rgb/m.a)*m.a;lv=m.a;}
float c=1.-abs(dot(V,N)),f=mix(.46*uK,.96,c*c*c);
gl_FragColor=uConv>0.?vec4(e*.94,1.):uSee>0.?vec4(e,mix(uSee+.2*lv,1.,c*c*c)):vec4(mix(uIn,e,f),1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
let DUM = null;
// probe = kľúč snímky, at = jej poloha v súradniciach skupiny (o.eye m nad zemou), o.plane: false = bez živého zrkadla (strešné okná), o.see: priehľadnosť skla, o.k: sila odrazu pri kolmom pohľade (1 = bežné okno)
export function glassMat(THREE, probe, at, o = {}) {
  if (!DUM || DUM.T !== THREE) { const px = new Uint8Array([120, 140, 150, 255]), c = new THREE.CubeTexture(Array.from({ length: 6 }, () => new THREE.DataTexture(px, 1, 1))), t = new THREE.DataTexture(new Uint8Array(4), 1, 1); c.needsUpdate = t.needsUpdate = true; DUM = { T: THREE, c, t } }
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, fog: true, side: THREE.DoubleSide, transparent: !!o.see, depthWrite: !o.see,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uHas: { value: 0 }, uG: { value: 0 }, uDg: { value: o.dg || 0 }, uC: { value: new THREE.Vector3() }, uIn: { value: new THREE.Color(o.color ?? 0x2b2926) }, uSee: { value: o.see || 0 }, uConv: { value: o.conv || 0 }, uK: { value: o.k ?? 1 }, uMOn: { value: 0 }, uMM: { value: new THREE.Matrix4() }, uCube: { value: null }, uMir: { value: null } }) });
  m.uniforms.uCube.value = DUM.c; m.uniforms.uMir.value = DUM.t;
  m.userData.refl = { probe, eye: o.eye || 1.9, at: at.clone(), plane: o.plane !== false && !o.conv, conv: o.conv || 0 }; return m }
// vypuklé zrkadlo: at v súradniciach meshu (tesne pred zrkadlom), UV 0..1 cez celú plochu; conv = sklon normály na okraji ×2
export const convexMat = (THREE, probe, at, conv = .6) => glassMat(THREE, probe, at, { conv });

// o.low = telefón / TV (menšie snímky, menej naraz), o.cull(kamera|null) = výber stromov pre snímku / späť pre hru, o.ready() = scéna je dostavaná
export function installGlass(THREE, renderer, scene, o = {}) {
  const low = !!o.low, SIZE = low ? 384 : 512, POOL = o.pool || (low ? 2 : 6), NMIR = low ? 1 : 2, NEAR = 55, MW = low ? 512 : 1024;
  let mats = null, probes = new Map(), tries = 0, frame = 0, busy = false, job = null, first = 0, tScan = -1e9, live = [];
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), w = new THREE.Vector3(), cp = new THREE.Vector3(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), box = new THREE.Box3(), clr = new THREE.Color();
  const cam = new THREE.CubeCamera(.3, 1500, { texture: {} }); cam.coordinateSystem = renderer.coordinateSystem; cam.updateCoordinateSystem();
  const mcam = new THREE.PerspectiveCamera(), MIR = [];
  mcam.matrixAutoUpdate = true; mcam.layers.set(LAYER);
  // výstup snímok musí byť rovnaký ako na obrazovku (sRGB), inak by si každý materiál scény vyžiadal druhý shader a obraz by sekol
  const asScreen = rt => { rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace; rt.texture.internalFormat = "RGBA8"; return rt };
  function scan() { const by = new Map(); scene.updateMatrixWorld();
    scene.traverse(q => { if (q.isMesh && !Array.isArray(q.material) && q.material.userData.refl) (by.get(q.material) || by.set(q.material, []).get(q.material)).push(q) });
    if (!by.size) return; mats = [];
    for (const [m, L] of by) { const R = m.userData.refl, M = L[0].matrixWorld; let p = probes.get(R.probe);
      if (!p) { probes.set(R.probe, p = { c: R.at.clone().applyMatrix4(M), rt: null, face: 0, k: 0, mats: [] }) }
      p.mats.push(m); m.uniforms.uC.value.copy(p.c); m.uniforms.uG.value = p.c.y - R.eye;
      const b = new THREE.Box3(); for (const q of L) b.union(box.setFromObject(q)); const a = L[0].geometry.attributes.normal;
      const g = { m, p, plane: R.plane, conv: R.conv, b, L, n: new THREE.Vector3().fromBufferAttribute(a, 0).transformDirection(M), q: new THREE.Vector3().fromBufferAttribute(L[0].geometry.attributes.position, 0).applyMatrix4(M) }; if (g.plane) rect(g); mats.push(g) } }
  // v655: skutočný obdĺžnik skla v jeho rovine. Kváder b je pri šikmej budove oveľa väčší než sklo (kamera bola „v ňom“), takže na TV, kde stačí na jedno zrkadlo,
  // vyhrala vzdialená stena kaštieľa pred výkladom predajne, pred ktorým vozík stál, a jeho odraz chýbal.
  function rect(g) { const t = g.t = new THREE.Vector3(-g.n.z, 0, g.n.x).normalize(), s = new THREE.Vector3().crossVectors(g.n, t), r = g.r = [1e9, -1e9, 1e9, -1e9];
    for (const q of g.L) { const P = q.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(q.matrixWorld).sub(g.q); const a = v.dot(t), c = v.dot(s); r[0] = Math.min(r[0], a); r[1] = Math.max(r[1], a); r[2] = Math.min(r[2], c); r[3] = Math.max(r[3], c) } }
    g.s = s; g.c = [[0, 2], [1, 2], [1, 3], [0, 3]].map(([a, c]) => g.q.clone().addScaledVector(t, r[a]).addScaledVector(s, r[c])) }
  const rectDist = (g, p) => { v2.copy(p).sub(g.q); const a = v2.dot(g.t), c = v2.dot(g.s), r = g.r; return Math.hypot(v2.dot(g.n), Math.max(r[0] - a, 0, a - r[1]), Math.max(r[2] - c, 0, c - r[3])) };
  const rectSeen = g => fr.planes.every(P => g.c.some(c => P.distanceToPoint(c) > 0));
  // kreslenie do textúry bez vedľajších účinkov (mapa tieňov, pozadie, matice)
  function into(rt, face, f) { const S = renderer.shadowMap, s0 = S.autoUpdate, s1 = S.needsUpdate, m0 = scene.matrixWorldAutoUpdate, r0 = renderer.getRenderTarget(), f0 = renderer.getActiveCubeFace(), l0 = renderer.getActiveMipmapLevel();
    S.autoUpdate = S.needsUpdate = false; scene.matrixWorldAutoUpdate = false; busy = true;
    try { renderer.setRenderTarget(rt, face); f() } finally { renderer.setRenderTarget(r0, f0, l0); S.autoUpdate = s0; S.needsUpdate = s1; scene.matrixWorldAutoUpdate = m0; busy = false } }
  const setProbe = (p, k) => { p.k = k; for (const m of p.mats) { m.uniforms.uHas.value = k; m.uniforms.uCube.value = k > 0 ? p.rt.texture : DUM.c } };
  const drop = p => { setProbe(p, 0); if (p.rt) p.rt.dispose(); p.rt = null; p.face = 0 };
  function capture(p, main) {   // jedna strana kocky
    if (!p.rt) p.rt = asScreen(new THREE.WebGLCubeRenderTarget(SIZE, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }));
    cam.position.copy(p.c); cam.updateMatrixWorld(true); const c = cam.children[p.face], hid = [];
    for (const q of scene.children) if (q.visible && (q.isLine || q.isSprite)) hid.push(q);
    for (const q of live) if (q.visible) hid.push(q);
    for (const q of hid) q.visible = false;
    if (o.cull) o.cull(c);
    p.rt.texture.generateMipmaps = p.face === 5;
    try { into(p.rt, p.face, () => renderer.render(scene, c)) } finally { for (const q of hid) q.visible = true; if (o.cull) o.cull(null, main) }
    if (++p.face < 6) return; p.t = performance.now(); job = null;
    // hĺbka už netreba – uvoľní pamäť GPU (iPhone)
    const P = renderer.properties.get(p.rt), gl = renderer.getContext(); try { for (const q of P.__webglDepthbuffer || []) gl.deleteRenderbuffer(q); for (const q of P.__webglFramebuffer || []) gl.deleteFramebuffer(q); } catch (_) { } }
  // p.d = vzdialenosť najbližšieho pohľadu za posledných 1,5 s (delená TV strieda až 4 kamery; preto aj každé 5. kreslenie – vystrieda všetky)
  function pickJob() { let best = null, bd = NEAR; for (const p of probes.values()) { const d = p.d; if (!p.rt && d < bd) { bd = d; best = p } } if (!best) return;
    const on = [...probes.values()].filter(p => p.rt); if (on.length >= POOL) { const far = on.reduce((a, b) => a.d > b.d ? a : b); if (far.d < bd + 12) return; drop(far) }
    job = best }
  const root = q => { while (q.parent) q = q.parent; return q === scene };
  const shown = q => { for (; q; q = q.parent) if (!q.visible) return false; return true };
  function liveScan() { live = []; for (let i = LIVE.length - 1; i >= 0; i--) { const q = LIVE[i].deref(); if (!q) LIVE.splice(i, 1); else if (root(q)) live.push(q) }
    scene.traverse(q => { if (q.userData.refl === 1) live.push(q); if (q.isLight) { q.layers.enable(LAYER); q.layers.enable(OCCL) } if (q.userData.occl) q.traverse(a => a.layers.enable(OCCL)) }); for (const q of live) q.traverse(a => a.layers.enable(LAYER)) }
  const where = (q, t) => { if (q.isMesh && !q.isInstancedMesh) { if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); return t.copy(q.geometry.boundingSphere.center).applyMatrix4(q.matrixWorld) } return t.setFromMatrixPosition(q.matrixWorld) };
  const wide = q => q.isMesh && q.geometry.boundingSphere ? q.geometry.boundingSphere.radius : 0;
  const flat = (a, b) => a.plane && b.plane && a.n.dot(b.n) > .9995 && Math.abs(v2.copy(a.q).sub(b.q).dot(b.n)) < .06;
  const bias = M => M.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
  // nakreslí mcam len vybrané živé objekty na priehľadné pozadie
  function liveInto(rt, near) { const um = mats.map(g => g.m.uniforms.uMir.value); for (const g of mats) g.m.uniforms.uMir.value = DUM.t;   // aj odletené sklo sa kreslí naživo – nesmie čítať textúru, do ktorej sa práve kreslí
    const hid = live.filter(q => q.visible && !near.includes(q)); for (const q of hid) q.visible = false;
    const bg = scene.background, a0 = renderer.getClearAlpha(); renderer.getClearColor(clr); scene.background = null; renderer.setClearColor(0, 0);
    try { into(rt, 0, () => { renderer.clear(); renderer.render(scene, mcam) }) } finally { scene.background = bg; renderer.setClearColor(clr, a0); for (const q of hid) q.visible = true; mats.forEach((g, i) => { g.m.uniforms.uMir.value = um[i] }) } }
  function mirrors(main) { for (const g of mats) g.m.uniforms.uMOn.value = 0; if (!live.length) return;
    fr.setFromProjectionMatrix(pm.multiplyMatrices(main.projectionMatrix, main.matrixWorldInverse)); const C = [];
    for (const g of mats) { if (!g.plane) continue; const h = v.copy(cp).sub(g.q).dot(g.n), d = rectDist(g, cp); if (h < .05 || d > 45 || !rectSeen(g)) continue;
      const near = live.filter(q => { const s = where(q, w).sub(g.q).dot(g.n), r = wide(q); w.copy(where(q, w)); return s > -r && s < 14 + r && rectDist(g, w) < 16 + r && shown(q) }); if (near.length) C.push({ g, d, near }) }
    C.sort((a, b) => a.d - b.d);
    const D = []; for (const c of C) if (D.length < NMIR && !D.some(q => flat(q.g, c.g))) D.push(c);   // sklá v jednej rovine (okná a dvere tej istej steny) majú spoločné zrkadlo
    D.forEach(({ g, near }, i) => { const rt = MIR[i] || (MIR[i] = asScreen(new THREE.WebGLRenderTarget(MW, MW / 2)));
      // zrkadlová kamera podľa roviny skla
      const n = g.n, refl = (a, k) => a.addScaledVector(n, -2 * (a.dot(n) - k)), k0 = g.q.dot(n);
      refl(mcam.position.copy(cp), k0); refl(mcam.up.set(0, 1, 0).applyQuaternion(main.getWorldQuaternion(qt)), 0); refl(v.set(0, 0, -1).applyQuaternion(qt), 0); mcam.lookAt(v.add(mcam.position));
      mcam.near = main.near; mcam.far = 120; mcam.updateMatrixWorld(true); mcam.projectionMatrix.copy(main.projectionMatrix); mcam.projectionMatrixInverse.copy(main.projectionMatrixInverse);
      liveInto(rt, near); const U = g.m.uniforms; U.uMir.value = rt.texture; U.uMOn.value = 1; bias(U.uMM.value);
      for (const q of mats) if (q !== g && flat(q, g)) { const V = q.m.uniforms; V.uMir.value = rt.texture; V.uMOn.value = 1; V.uMM.value.copy(U.uMM.value) } }) }
  // živé vozíky vo vypuklom zrkadle: kamera v mieste zrkadla, záber 150°; obraz nezávisí od polohy hráča, stačí ho obnoviť 15× (telefón, TV) / 30× za sekundu
  function convex() { for (const g of mats) { if (!g.conv || g.p.c.distanceTo(cp) > 40 || v.copy(cp).sub(g.q).dot(g.n) < .05 || !fr.intersectsBox(g.b)) continue;
      const near = live.filter(q => { const d = where(q, w).sub(g.p.c); return d.length() < 60 && d.dot(g.n) > -1 && shown(q) }); if (!near.length) continue;
      const U = g.m.uniforms, now = performance.now(); if (g.rt && now - g.tl < (low ? 66 : 33)) { U.uMOn.value = 1; continue } g.tl = now;
      const rt = g.rt || (g.rt = asScreen(new THREE.WebGLRenderTarget(low ? 512 : 1024, low ? 512 : 1024)));
      mcam.position.copy(g.p.c); mcam.up.set(0, 1, 0); mcam.lookAt(v.copy(g.p.c).add(g.n)); mcam.fov = 150; mcam.aspect = 1; mcam.near = .2; mcam.far = 120; mcam.updateProjectionMatrix(); mcam.updateMatrixWorld(true);
      mcam.layers.enable(OCCL); try { liveInto(rt, near) } finally { mcam.layers.set(LAYER) }
      U.uMir.value = rt.texture; U.uMOn.value = 1; bias(U.uMM.value) } }
  const qt = new THREE.Quaternion();
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = function (r, sc, main, target) { prev.apply(this, arguments); if (busy || target || !main.isPerspectiveCamera) return; const now = performance.now();
    if (!mats) { if (tries < 4 && now - tScan > 2000) { tries++; tScan = now; scan() } return }
    if (!first) first = now; frame++; cp.setFromMatrixPosition(main.matrixWorld);
    let near = false; for (const p of probes.values()) { const d = p.c.distanceTo(cp); if (!(d > p.d) || now - p.dt > 1500) { p.d = d; p.dt = now } if (d < NEAR + 20) near = true; if (p.face === 6 && p.k < 1) setProbe(p, Math.min(1, (now - p.t) / 500 + .01)) } if (!near) return;
    if (now - tScan > 700) { tScan = now; liveScan() }
    if (frame > 5 && (!o.ready || o.ready() || now - first > 15000) && frame % 5 === 0) { if (!job) pickJob(); if (job) capture(job, main) }
    mirrors(main); if (live.length) convex() };
  // strata grafického kontextu: snímky sa odfotia znova
  renderer.domElement.addEventListener("webglcontextrestored", () => { job = null; for (const p of probes.values()) drop(p); for (const m of MIR) m.dispose(); MIR.length = 0; for (const g of mats || []) if (g.rt) { g.rt.dispose(); g.rt = null } });
  return { info: () => ({ mats: mats && mats.length, probes: [...probes].map(([k, p]) => [k, p.face, +p.k.toFixed(2)]), live: live.length, mir: mats && mats.filter(g => g.m.uniforms.uMOn.value).map(g => g.m.userData.refl.probe) }) } }
