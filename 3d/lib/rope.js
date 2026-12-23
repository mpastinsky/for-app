// v565 (Martin 23.12.: „nie je to retiazka, je to natiahnuté lano / špagát. To sa lámať nemá, skôr len tak klesne na zem, prípadne sa roztrhne“):
// ohybné lano medzi stĺpikmi (lib/fence.js buildChain) po náraze vozíka: body spojené úsečkami stálej dĺžky (Verlet), padnú na terén a ostanú ležať.
// Koniec pripnutý k stĺpiku (pin) na ňom visí, kým stĺpik stojí.
export const ROPE_R = .013, ROPE_TEAR = 4;   // polomer lana (m); od tejto rýchlosti vozíka (m/s) sa lano roztrhne, pomalší ho len zhodí
const SIDES = 6;
let TEX = null;
// béžové krútené lano – šikmé pramene
export function ropeMat(THREE, fog = true) {
  if (!TEX) { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#e6dfcb"; g.fillRect(0, 0, 32, 32); g.strokeStyle = "#a99f86"; g.lineWidth = 3.5; for (const x of [-32, -16, 0, 16, 32]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 34, -2); g.stroke() }
    TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.anisotropy = 4 }
  return new THREE.MeshLambertMaterial({ map: TEX, fog }) }

export function makeRopes({ THREE, scene, ground }) {
  const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), s = new THREE.Vector3(), u = new THREE.Vector3(), q = new THREE.Vector3();
  // sieť rúrky z bodov; každý úsek má 2 vzorky (Catmull-Rom), aby bol oblúk hladký
  function draw(R) {
    const P = R.p, n = P.length, M = (n - 1) * 2 + 1, V = R.geo.attributes.position, N = R.geo.attributes.normal; let o = 0;
    for (let i = 0; i < M; i++) { const k = i >> 1;
      if (i & 1) { const p0 = P[Math.max(0, k - 1)].c, p1 = P[k].c, p2 = P[k + 1].c, p3 = P[Math.min(n - 1, k + 2)].c; a.copy(p1).add(p2).multiplyScalar(.5625).addScaledVector(p0, -.0625).addScaledVector(p3, -.0625); t.copy(p2).sub(p1) }
      else { a.copy(P[k].c); t.copy(P[Math.min(n - 1, k + 1)].c).sub(P[Math.max(0, k - 1)].c) }
      t.normalize(); s.set(-t.z, 0, t.x); if (s.lengthSq() < .01) s.set(1, 0, 0); s.normalize(); u.crossVectors(s, t).normalize();
      const r = ROPE_R * (R.frayA && i === 0 || R.frayB && i === M - 1 ? 1.9 : 1);   // roztrhnutý koniec sa rozstrapká
      for (let j = 0; j <= SIDES; j++) { const w = j / SIDES * Math.PI * 2, c = Math.cos(w), d = Math.sin(w); b.copy(s).multiplyScalar(c).addScaledVector(u, d); V.setXYZ(o, a.x + b.x * r, a.y + b.y * r, a.z + b.z * r); N.setXYZ(o++, b.x, b.y, b.z) } }
    V.needsUpdate = N.needsUpdate = true }
  function add(W, vel, len, o, mat) {
    const n = W.length, M = (n - 1) * 2 + 1, geo = new THREE.BufferGeometry(), UV = [], I = [], S = SIDES + 1;
    for (let i = 0; i < M; i++) for (let j = 0; j <= SIDES; j++) { UV.push(j / SIDES, i * len / 2 / .07); if (i && j < SIDES) { const k = i * S + j; I.push(k - S, k, k - S + 1, k, k + 1, k - S + 1) } }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(M * S * 3), 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(M * S * 3), 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
    const me = new THREE.Mesh(geo, mat); me.name = "rope"; me.castShadow = me.receiveShadow = true; me.frustumCulled = false; Object.assign(me.userData, { noColl: true, noBall: true, debris: 1 }); scene.add(me);
    const R = Object.assign({ me, geo, len, t: 0, still: 0, on: true, p: W.map((c, i) => ({ c: c.clone(), v: vel[i].clone(), o: c.clone() })) }, o); draw(R); L.push(R); return R }
  /* lano spadne: W = body vo svete, A/B = stĺpiky, na ktorých konce ostali visieť (null = voľný koniec), d = smer a v = rýchlosť vozíka, hit = miesto nárazu, tear = roztrhnúť, over(x, z) = výška chodníka nad terénom */
  function drop(W, { A, B, d, v, hit, tear, mat, over }) {
    let len = 0; for (let i = 1; i < W.length; i++) len += W[i].distanceTo(W[i - 1]); len /= W.length - 1;
    let k = 0, bd = 1e9; if (hit) W.forEach((p, i) => { const e = Math.hypot(p.x - hit.x, p.z - hit.z); if (e < bd) { bd = e; k = i } });
    const vel = W.map((p, i) => { const e = hit ? Math.exp(-Math.pow((i - k) * len / .75, 2)) : i === 0 && !A || i === W.length - 1 && !B ? .6 : .15; return new THREE.Vector3(d.x, 0, d.z).multiplyScalar(Math.min(v, 7) * .55 * e).setY(.5 * e) });
    if (!tear) return [add(W, vel, len, { A, B, over }, mat)];
    k = Math.max(2, Math.min(W.length - 3, k)); return [add(W.slice(0, k + 1), vel.slice(0, k + 1), len, { A, B: null, frayB: 1, over }, mat), add(W.slice(k), vel.slice(k), len, { A: null, B, frayA: 1, over }, mat)] }
  // stĺpik padol → lano sa z neho uvoľní
  function free(post) { for (const R of L) { let c = 0; if (R.A === post) { R.A = null; c = 1 } if (R.B === post) { R.B = null; c = 1 } if (c) { R.on = true; R.t = R.still = 0 } } }
  function step(R, dt) {
    const P = R.p, n = P.length, K = 4, h = dt / K, G = P.map(p => ground(p.c.x, p.c.z) + (R.over ? R.over(p.c.x, p.c.z) : 0) + ROPE_R + .012); R.t += dt; let mv = 0;
    for (let k = 0; k < K; k++) {
      for (let i = 0; i < n; i++) { const p = P[i]; p.o.copy(p.c); if (i === 0 && R.A || i === n - 1 && R.B) { p.v.set(0, 0, 0); continue } p.v.y -= 9.81 * h; p.v.multiplyScalar(1 - 1.1 * h); p.c.addScaledVector(p.v, h) }
      for (let m = 0; m < 14; m++) for (let i = 1; i < n; i++) { const p = P[i - 1], r = P[i], fa = i === 1 && R.A ? 0 : 1, fb = i === n - 1 && R.B ? 0 : 1; if (!(fa + fb)) continue; q.copy(r.c).sub(p.c); const l = q.length() || 1e-6; if (l < R.len) continue; q.multiplyScalar((l - R.len) / l / (fa + fb)); p.c.addScaledVector(q, fa); r.c.addScaledVector(q, -fb) }   // lano drží len v ťahu
      for (let i = 0; i < n; i++) { const p = P[i], g = p.c.y < G[i]; if (g) p.c.y = G[i]; p.v.copy(p.c).sub(p.o).divideScalar(h); if (g) { p.v.y = Math.max(0, p.v.y) * .1; const f = Math.max(0, 1 - 9 * h); p.v.x *= f; p.v.z *= f } } }
    for (const p of P) mv = Math.max(mv, p.v.length());
    R.still = mv < .12 ? R.still + dt : 0; if (R.still > .3 || R.t > 7) R.on = false; draw(R) }
  function tick(dt) { let n = 0; dt = Math.min(dt, .05); for (const R of L) if (R.on) { n++; step(R, dt); if (!R.on) { R.geo.computeBoundingSphere(); R.me.frustumCulled = true } else R.me.frustumCulled = false } return n }
  return { drop, free, tick, list: L, active: () => L.reduce((n, R) => n + (R.on ? 1 : 0), 0) } }
