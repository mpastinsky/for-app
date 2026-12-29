// v655 (Martin 29.12.: „umožni namieriť loptičku hocikde aj do hráča – ak trafí hráča, odrazí sa – môže na to aj nejako reagovať“): loptička a postava golfistu.
// Telo = kapsuly medzi kosťami postavy (hlava, trup, ruky, nohy; medzi stehnami loptička neprejde – sukňa, nohavice) v práve zobrazenej póze. Loptička sa odrazí podľa miesta dotyku (telo tlmí, preto malá pružnosť).
// Trafený hráč poskočí, otočí sa za vinníkom a pohrozí ľavou päsťou (pravá drží palicu); po zásahu do hlavy mu krúžia hviezdičky. Nič sa mu nestane.
const CAPS = [["head", "head", .125, "h", .1], ["neck01", "spine01", .085, "b"], ["spine01", "spine03", .15, "b"], ["spine03", "root", .165, "b"], ["upperleg01.L", "upperleg01.R", .125, "b"], ["lowerleg01.L", "lowerleg01.R", .1, "l"]];
for (const s of ["L", "R"]) CAPS.push(["upperarm01." + s, "lowerarm01." + s, .058, "b"], ["lowerarm01." + s, "wrist." + s, .046, "b"], ["upperleg01." + s, "lowerleg01." + s, .095, "l"], ["lowerleg01." + s, "foot." + s, .062, "l"]);
const E = .32, FR = .72;   // pružnosť v smere nárazu, zvyšok rýchlosti pozdĺž tela
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) };

// zásah: (ox,oy,oz) → S.x,S.y,S.z = dráha loptičky v tomto kroku, P = postava (makeGolfer). Zmení S a vráti { z: miesto h/b/l, v: rýchlosť nárazu } alebo null
export function strike(THREE, P, S, ox, oy, oz, r) {
  const c = P.obj.position, dx = S.x - ox, dy = S.y - oy, dz = S.z - oz, L = Math.hypot(dx, dy, dz); if (L < 1e-6) return null;
  { const px = c.x - ox, py = -c.z - oy, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(px - dx * t, py - dy * t) > 1.5) return null }
  P.obj.updateWorldMatrix(true, false); const at = (n, up) => { const v = new THREE.Vector3(0, up || 0, up ? .02 : 0).applyMatrix4(P.bones.find(b => b.name === n).matrixWorld); return v.applyMatrix4(P.obj.matrixWorld) };
  const C = CAPS.map(([a, b, R, z, up]) => ({ a: at(a, up), b: at(b, up), R: R + r, z })), n = Math.ceil(L / .025), q = new THREE.Vector3(), ab = new THREE.Vector3(), m = new THREE.Vector3(), V0 = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n; q.set(ox + dx * t, oz + dz * t, -(oy + dy * t));
    let k = null, l = 0, dp = 0; const mm = V0;   // najhlbší dotyk
    for (const c of C) { ab.subVectors(c.b, c.a); const u = Math.max(0, Math.min(1, m.subVectors(q, c.a).dot(ab) / (ab.lengthSq() || 1))); m.copy(c.a).addScaledVector(ab, u); m.subVectors(q, m); const e = c.R - m.length(); if (e > dp) { dp = e; k = c; mm.copy(m) } }
    if (k) { m.copy(mm); l = m.length(); if (l < 1e-5) m.set(-dx, 0, dy); m.normalize(); if (S.mode === "roll") { m.y = 0; if (m.lengthSq() < 1e-6) m.set(-dx, 0, dy); m.normalize() }
      const vz = S.mode === "roll" ? 0 : S.vz || 0, vn = S.vx * m.x + vz * m.y - S.vy * m.z; if (vn >= 0) continue;
      const tx = S.vx - vn * m.x, ty = S.vy + vn * m.z, tz = vz - vn * m.y; S.vx = tx * FR - E * vn * m.x; S.vy = ty * FR + E * vn * m.z; S.vz = S.mode === "roll" ? 0 : tz * FR - E * vn * m.y; S.side = 0;
      const o = Math.max(0, k.R - l) + .004; S.x = q.x + m.x * o; S.y = -q.z - m.z * o; if (S.mode !== "roll") S.z = q.y + m.y * o; return { z: k.z, v: -vn } } }
  return null }

const TXT = { h: ["Au! Vidím hviezdičky 🌟", "Au, moja hlava! 🤕"], b: ["Hej! Lúka je tam! 👉", "Au! Pozor, kam mieriš! 😤", "Fóór sa kričí PRED úderom! 😱"], l: ["Au, moje koleno! 🦵", "Hej, noha nie je tee! 😤"], me: ["Ups… vlastný gól 😅"] }; let last = "";
const pick = z => { const L = TXT[z].filter(t => t !== last); return last = (L.length ? L : TXT[z])[Math.floor(Math.random() * (L.length || 1))] };

// reakcia jednej postavy; from = [x, y] odkiaľ loptička prišla
export function makeReact(THREE, scene, P, z, from, me) {
  const V = (x, y, w) => new THREE.Vector3(x, y, w), Q = () => new THREE.Quaternion(), B = n => P.bones.find(b => b.name === n), DUR = 2.8, hd = B("head"), nk = B("neck01"), a1 = B("upperarm01.L"), f1 = B("lowerarm01.L"), wr = B("wrist.L");
  const spr = (w, h, draw, sx, sy) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); s.scale.set(sx, sy, 1); s.renderOrder = 40; s.userData.noSig = 1; s.raycast = () => { }; scene.add(s); return s };
  const text = pick(me ? "me" : z), F = "800 40px system-ui,-apple-system,Roboto,sans-serif", W = (() => { const x = document.createElement("canvas").getContext("2d"); x.font = F; return Math.ceil(x.measureText(text).width) + 48 })();
  const bub = spr(W, 100, x => { x.fillStyle = "#fff"; x.strokeStyle = "#14211a"; x.lineWidth = 4; x.beginPath(); x.roundRect(4, 4, W - 8, 68, 26); x.fill(); x.stroke(); x.beginPath(); x.moveTo(W / 2 - 13, 70); x.lineTo(W / 2, 94); x.lineTo(W / 2 + 13, 70); x.fill(); x.stroke(); x.fillRect(W / 2 - 12, 64, 24, 8); x.fillStyle = "#14211a"; x.font = F; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, W / 2, 40) }, W * .0044, .44); bub.center.set(.5, 0);
  const st = z === "h" ? [0, 1, 2, 3, 4].map(() => spr(64, 64, x => { x.fillStyle = "#ffd83a"; x.strokeStyle = "#a86a00"; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r) } x.closePath(); x.fill(); x.stroke() }, .13, .13)) : []; for (const s of st) s.material.depthTest = true;
  const qP = Q(), qW = Q(), qT = Q(), qR = Q(), v = V(0, 0, 0), h = V(0, 0, 0), e = V(0, 0, 0), dir = V(0, 0, 0), YX = V(0, 1, 0), XX = V(1, 0, 0); let t = 0, y = 0, w = 0;
  // kosť b otočí tak, aby jej koniec (kosť c) ukazoval v smere d (sústava postavy)
  const aim = ([b], c, d, k) => { h.setFromMatrixPosition(b.matrixWorld); e.setFromMatrixPosition(c.matrixWorld).sub(h).normalize(); qT.setFromUnitVectors(e, d); qR.identity().slerp(qT, k); b.parent.getWorldQuaternion(qP); b.getWorldQuaternion(qW); qW.premultiply(qR); b.quaternion.copy(qP.invert()).multiply(qW); b.updateMatrixWorld(true) };
  const turn = (b, a, x) => { b.parent.getWorldQuaternion(qP); b.getWorldQuaternion(qW); qR.setFromAxisAngle(YX, a).multiply(qT.setFromAxisAngle(XX, x)); qW.premultiply(qR); b.quaternion.copy(qP.invert()).multiply(qW); b.updateMatrixWorld(true) };
  return {
    text, undo() { if (y) { P.obj.position.y -= y; y = 0 } },   // volá sa pred postavením postavy
    // po základnej póze; free = hráč práve nenaprahuje ani nešviha (inak len bublina a hviezdičky)
    pose(dt, free) { t += dt; w += ((free ? 1 : 0) - w) * (1 - Math.exp(-dt * 10)); const k = w * Math.min(ss(t / .22), 1 - ss((t - DUR + .5) / .5));
      if (k > .01) { v.set(from[0], P.obj.position.y, -from[1]); P.obj.updateWorldMatrix(true, false); P.obj.worldToLocal(v); const a = Math.max(-1.15, Math.min(1.15, Math.atan2(v.x, v.z))), wob = z === "h" ? Math.sin(t * 9) * .22 * (1 - ss(t / DUR)) : Math.sin(t * 13) * .1;
        turn(nk, a * .4 * k, -.22 * k); turn(hd, (a * .6 + wob) * k, -.3 * k);
        const s = Math.sin(t * 2 * Math.PI * 3.2); aim([a1], f1, dir.set(.62, .28, .73).normalize(), k); aim([f1], wr, dir.set(.12 + s * .2, .95, .28 + s * .3).normalize(), k);
        const u = t * 2.7; y = u < 4 ? Math.abs(Math.sin(u * Math.PI)) * .17 * (1 - u / 4) * k : 0; P.obj.position.y += y } },
    marks() { h.setFromMatrixPosition(hd.matrixWorld); h.y += .1; P.obj.updateWorldMatrix(true, false); h.applyMatrix4(P.obj.matrixWorld); const o = Math.min(ss(t / .15), 1 - ss((t - DUR + .3) / .3)); bub.position.copy(h); bub.position.y += .32; bub.material.opacity = o; const pop = .7 + .3 * ss(t / .18); bub.scale.set(W * .0044 * pop, .44 * pop, 1);
      st.forEach((s, i) => { const a = t * 4 + i * 1.2566; s.position.set(h.x + Math.cos(a) * .24, h.y + .16 + Math.sin(a * 2) * .02, h.z + Math.sin(a) * .24); s.material.opacity = o }); return t < DUR },
    dispose() { this.undo(); for (const s of [bub, ...st]) { scene.remove(s); s.material.map.dispose(); s.material.dispose() } } };
}
