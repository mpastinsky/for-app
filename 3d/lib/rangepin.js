// v712 (Martin 30.12.: „pridaj na driving range aj hru kto trafí bližšie k jamke s troma loptičkami – vznikne teda dočasná nová jamka náhodne na driving range“):
// dočasný green so skutočnou jamkou a vlajkou na náhodnom mieste lúky. Miesto musí byť rovné, bez stromov, vody, ciest a tabúľ; fyzika greenu, tyčky a jamky je tá istá ako na ihrisku.
const N = 24, ST = .5, CUT = 3.2;   // sieť greenu: N m × N m, bod každých ST m (jamka je vždy presne v bode siete)
// o = {THREE, scene, h(x,y) výška terénu, TURF, detail(mat), cup(x,y,top) → postaví jamku a vráti jej stred, mats, ok(x,y) môže tu byť green, trees() [{x,y,r}], things() [[x,y]…]}
export function makePin(o) {
  const { THREE, scene, h } = o; let M = null, CUP = null;
  // v720 (Martin 30.12.: „tá jamka sa mení? daj ju tak náhodne raz bližšie, raz ďalej“): striedavo blízko (40–75 m) a ďaleko (100–130 m), presné miesto je náhodné.
  // Blízko je lúka zvlnená, preto tam smie byť green vlnitejší (predtým skoro vždy vyšla vzdialená rovina). Najprv rovné a z podložiek dobre viditeľné, potom sa podmienky povolia
  let far = Math.random() < .5;
  function place() { far = !far; const smax = far ? .035 : .05, dmax = far ? .22 : .5; const mx = o.mats.reduce((a, m) => a + m[0], 0) / o.mats.length, my = o.mats.reduce((a, m) => a + m[1], 0) / o.mats.length, T = o.trees(), Q = o.things();
    for (let i = 0; i < 1200; i++) { const d = far ? 100 + Math.random() * 30 : 40 + Math.random() * 35, a = (Math.random() - .5) * .62, x = mx + Math.sin(a) * d, y = my + Math.cos(a) * d; if (T.some(t => Math.hypot(t.x - x, t.y - y) < t.r + 12) || Q.some(q => Math.hypot(q[0] - x, q[1] - y) < 11)) continue;
      // stromy ani v priamom lete od žiadnej podložky
      if (o.mats.some(m => { const vx = x - m[0], vy = y - m[1], L = vx * vx + vy * vy; return T.some(t => { const k = ((t.x - m[0]) * vx + (t.y - m[1]) * vy) / L; return k > 0 && k < 1 && Math.hypot(m[0] + vx * k - t.x, m[1] + vy * k - t.y) < t.r + 2 }) })) continue;
      const P = [[0, 0]]; for (let k = 0; k < 16; k++) for (const r of [4, 8, 11]) P.push([Math.cos(k * Math.PI / 8) * r, Math.sin(k * Math.PI / 8) * r]); if (P.some(p => !o.ok(x + p[0], y + p[1]))) continue;
      const lim = i < 700 ? 1 : 2, h0 = h(x, y), gx = (h(x + 6, y) - h(x - 6, y)) / 12, gy = (h(x, y + 6) - h(x, y - 6)) / 12; if (Math.hypot(gx, gy) > smax * lim || P.some(p => Math.abs(h(x + p[0], y + p[1]) - h0 - gx * p[0] - gy * p[1]) > dmax * lim)) continue; if (i < 900) { const e = h(mx, my) + 2.2, D = Math.hypot(x - mx, y - my), t0 = (h(x, y) + .1 - e) / D; let v = true; for (let q = 5; q < D - 3; q += 2) if ((h(mx + (x - mx) * q / D, my + (y - my) * q / D) + .05 - e) / q > t0) { v = false; break } if (!v) continue }
      return [x, y] }
    return null }
  // obrys greenu: mierne nepravidelný kruh; jamka nie je v strede
  function outline(x, y) { const a = Math.random() * 6.28, r = Math.random() * 3, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r, f1 = Math.random() * 6.28, f2 = Math.random() * 6.28, P = []; for (let i = 0; i < 48; i++) { const t = i * Math.PI / 24, q = 7 + .7 * Math.sin(2 * t + f1) + .35 * Math.sin(3 * t + f2); P.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q]) } return P }
  function paint(P, x0, y0) { const K = 1024, c = document.createElement("canvas"); c.width = c.height = K; const a = c.getContext("2d"), s = K / N; a.setTransform(s, 0, 0, -s, -x0 * s, (y0 + N) * s); const pth = () => { a.beginPath(); P.forEach(([x, y], i) => i ? a.lineTo(x, y) : a.moveTo(x, y)); a.closePath() }; a.lineJoin = "round";
    for (const [w, al] of [[CUT * 2, .35], [CUT * 2 - .3, .7], [CUT * 2 - .6, 1]]) { a.globalAlpha = al; pth(); a.lineWidth = w; a.strokeStyle = o.TURF.cut; a.stroke() } a.globalAlpha = 1; pth(); a.lineWidth = 3; a.strokeStyle = o.TURF.collar; a.stroke(); pth(); a.fillStyle = o.TURF.green; a.fill();
    a.save(); pth(); a.clip(); for (let i = 0; i * 1.2 < N; i++) { a.fillStyle = i & 1 ? "rgba(255,255,220,.075)" : "rgba(20,70,10,.06)"; a.fillRect(x0 + i * 1.2, y0, 1.2, N) } a.restore(); pth(); a.lineWidth = .12; a.strokeStyle = "rgba(40,90,20,.35)"; a.stroke(); return c }
  function hide() { if (M) { scene.remove(M); M.geometry.dispose(); M.material.map.dispose(); M.material.dispose(); M = null } if (CUP) CUP.visible = false }
  return { hide, show(at) { hide(); const p = at || place(); if (!p) return null; const [x, y] = p, P = outline(x, y), x0 = x - N / 2, y0 = y - N / 2, G = new THREE.PlaneGeometry(N, N, N / ST, N / ST); G.rotateX(-Math.PI / 2); G.translate(x, 0, -y);
    const A = G.attributes.position, U = G.attributes.uv; for (let i = 0; i < A.count; i++) { const X = A.getX(i), Y = -A.getZ(i); A.setY(i, h(X, Y) + .08); U.setXY(i, (X - x0) / N, (Y - y0) / N) } G.computeVertexNormals();
    const t = new THREE.CanvasTexture(paint(P, x0, y0)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; M = new THREE.Mesh(G, o.detail(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .58, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))); M.renderOrder = 1; scene.add(M);
    const top = h(x, y) + .08 + .0015; if (!CUP) { const n = scene.children.length; o.cup(0, 0, 0); CUP = new THREE.Group(); for (const c of scene.children.slice(n)) CUP.add(c); scene.add(CUP) } CUP.visible = true; CUP.position.set(x, top, -y);
    return { x, y, top, P } } };
}
