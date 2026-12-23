// Studňa pri Kaštieli podľa dvoch detailných fotiek (Martin 23.12.: „Detail studne“): múrik zo starých tehál rôznych odtieňov, svetlá kamenná doska zo segmentov
// so škárami a lišajníkom, kovaná mreža zo štvorhranných tyčí (9 × 7) s koncami zahnutými do plochej obruče, vnútri tmavá šachta s pletivom a lístím.
// Rozmery sú odhad z fotiek (dĺžka tehly ≈ 27 cm). Všetko je jedna sieť s jednou textúrou = 1 kresliace volanie.
export const WELL = { r: 1.0, slab: 1.03, h: .9, hole: .56, ring: [.7, .8], top: 1.02 };   // m: múrik, doska, výška dosky, otvor, obruč, výška mreže
const S = 1024, BRICK = [0, 0, 1024, 330], EDGE = [0, 340, 1024, 26], SLAB = [0, 376, 640, 640], FLOOR = [650, 376, 250, 250], IRON = [910, 376, 110, 250], SHAFT = [650, 640, 370, 376];   // výrezy textúry [x, y, š, v]

function wellTex(THREE) {
  const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d");
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, pick = L => L[r() * L.length | 0];
  const clip = ([x, y, w, h], f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore() };
  const dots = (n, w, h, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.beginPath(); g.arc(r() * w, r() * h, a + r() * r() * (b - a), 0, 7); g.fill() } };
  const blot = (x, y, R, col, n = 26) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * R; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, R * (.1 + r() * .22), 0, 7); g.fill() } };
  // tehly: 10 radov, šírka výrezu = pol obvodu, vzor cez okraj pokračuje
  clip(BRICK, (w, h) => {
    g.fillStyle = "#857f72"; g.fillRect(0, 0, w, h); dots(2600, w, h, ["#77716480", "#97907f80", "#a39b8a70"], .6, 2.6);
    const y0 = 34, rh = (h - y0) / 10;
    for (let j = 0; j < 10; j++) for (let x = (j % 2) * 44 + r() * 14 - 20, x1 = x + w; x < x1 - 34;) {
      let bw = r() < .1 ? 34 : 70 + r() * 26; if (x1 - x - bw < 40) bw = x1 - x; const bx = x + 4, by = y0 + j * rh + 3 + r() * 2, W = bw - 8, H = rh - 7 + r() * 2;
      const col = pick(["#b7a67f", "#b7a67f", "#a79d83", "#a79d83", "#9c8c72", "#ddcfa0", "#e4d8ab", "#b9a88a", "#c79a74", "#c08c66", "#ab8470"]), q = s;
      for (const d of [0, -w, w]) { s = q; g.save(); g.translate(bx + d, by); g.beginPath(); g.roundRect(0, 0, W, H, 5); g.fillStyle = col; g.fill(); g.clip();
        dots(46, W, H, ["#5f584a55", "#fff2cc44", "#8a5a3c44", "#7d776855"], .8, 4.5); if (r() < .4) blot(r() * W, r() * H, 14, pick(["#8f897a88", "#e6d9a877", "#a6603a66"]), 12);
        g.fillStyle = "#0000002e"; g.fillRect(0, H - 2.5, W, 3); g.fillStyle = "#ffffff20"; g.fillRect(0, 0, W, 2); g.restore() }
      x += bw }
    for (let i = 0; i < 9; i++) { const x = 40 + r() * (w - 80), L = 60 + r() * 170; for (let y = 0; y < L; y += 7) blot(x + (r() - .5) * 16, y, 13 * (1 - y / L * .6), "#98912f30", 5) }   // mach stekajúci spod dosky
    const k = g.createLinearGradient(0, 0, 0, 30); k.addColorStop(0, "#2a281fa0"); k.addColorStop(1, "#2a281f00"); g.fillStyle = k; g.fillRect(0, 0, w, 30) });
  clip(EDGE, (w, h) => { g.fillStyle = "#a39c84"; g.fillRect(0, 0, w, h); dots(1500, w, h, ["#7d7a3d90", "#8d863f80", "#c9c2ac80", "#5f5d4a70"], 1, 4) });
  // kamenná doska pri pohľade zhora: 6 segmentov, čierne a hrdzavožlté lišajníky, jedna strana stmavnutá
  clip(SLAB, (w, h) => {
    g.fillStyle = "#c9c1b2"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) blot(r() * w, r() * h, 30 + r() * 40, pick(["#ddd6c81c", "#b5a99a1c", "#d8c8b81c"]));
    for (let i = 0; i < 15000; i++) { const a = r() * 6.28, d = 170 + r() * 150, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, dark = Math.max(0, Math.cos(a - 3.5)); if (r() > .22 + dark * dark * .6) continue; g.fillStyle = r() < .8 ? "#3d3a35b0" : "#6b665cb0"; g.beginPath(); g.arc(x, y, .4 + r() * r() * (1 + dark * 2.6), 0, 7); g.fill() }
    for (let i = 0; i < 95; i++) { const a = r() * 6.28, d = 178 + r() * 138, R = 2 + r() * 5; g.fillStyle = "#8a7a3cb0"; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, R, 0, 7); g.fill(); g.fillStyle = "#6d6335a0"; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, R * .5, 0, 7); g.fill() }
    for (let i = 0; i < 26; i++) { const a = r() * 6.28; blot(w / 2 + Math.cos(a) * 192, h / 2 + Math.sin(a) * 192, 13, "#84793a48", 14) }   // mach okolo otvoru
    g.lineWidth = 3; g.strokeStyle = "#2c2924"; for (const a of [.35, 1.35, 2.2, 3.4, 4.45, 5.4]) { g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 160, h / 2 + Math.sin(a) * 160); g.lineTo(w / 2 + Math.cos(a + .02) * 330, h / 2 + Math.sin(a + .02) * 330); g.stroke() } });
  // dno: jemné pletivo, lístie, pár odpadkov
  clip(FLOOR, (w, h) => { g.fillStyle = "#1b1a17"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3a3c3a"; g.lineWidth = 1; for (let i = -h; i < w; i += 7) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke() }
    for (let i = 0; i < 130; i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6.28); g.fillStyle = pick(["#4a3626", "#5b4029", "#33271d", "#6b4c2e", "#7d5a36"]); g.beginPath(); g.ellipse(0, 0, 3 + r() * 6, 2 + r() * 3, 0, 0, 7); g.fill(); g.restore() } });
  // šachta: tmavý kameň, pred ním kosoštvorcové pletivo; nadol tmavne
  clip(SHAFT, (w, h) => { g.fillStyle = "#4b443a"; g.fillRect(0, 0, w, h); dots(700, w, h, ["#5d5446a0", "#39332ba0", "#6b5a44a0", "#2c2722a0"], 2, 12);
    g.strokeStyle = "#15181b"; g.lineWidth = 3; const n = 12, d = w / n; for (let i = -14; i < n; i++) { g.beginPath(); g.moveTo(i * d, 60); g.lineTo((i + 6) * d, 60 + 12 * d); g.moveTo((i + 6) * d, 60); g.lineTo(i * d, 60 + 12 * d); g.stroke() } g.fillStyle = "#1c2024"; g.fillRect(0, 56, w, 9);
    const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#0b0a0900"); k.addColorStop(.25, "#0b0a0960"); k.addColorStop(1, "#0b0a09c8"); g.fillStyle = k; g.fillRect(0, 0, w, h) });
  // pozinkované železo so svetlými odretými miestami
  clip(IRON, (w, h) => { g.fillStyle = "#666c70"; g.fillRect(0, 0, w, h); dots(420, w, h, ["#6f7a8260", "#474f5660", "#8b969c50"], 1, 7); dots(90, w, h, ["#b3bcc070"], .6, 2.4) });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// sieť studne; y = 0 je zem v strede, múrik siaha 25 cm pod ňu (svah)
export function buildWell(THREE) {
  const P = [], N = [], U = [], I = [], C = Math.cos, D = Math.sin, W = WELL, SEG = 48;
  const uv = ([x, y, w, h], a, b) => [(x + 2 + a * (w - 4)) / S, 1 - (y + 2 + b * (h - 4)) / S];   // a, b = 0..1 vo výreze, b zhora nadol
  // štvoruholník: body, normály (jedna alebo 4), uv; poradie vrcholov sa otočí podľa normály (z uhlopriečok – strana môže mať nulovú dĺžku)
  const quad = (p, n, t) => { const o = P.length / 3, k = n.length === 4 ? n : [n, n, n, n]; for (let i = 0; i < 4; i++) { P.push(...p[i]); N.push(...k[i]); U.push(...t[i]) }
    const a = p[2].map((v, i) => v - p[0][i]), b = p[3].map((v, i) => v - p[1][i]), m = k[0], f = (a[1] * b[2] - a[2] * b[1]) * m[0] + (a[2] * b[0] - a[0] * b[2]) * m[1] + (a[0] * b[1] - a[1] * b[0]) * m[2] > 0; I.push(...(f ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])) };
  const UP = [0, 1, 0], DN = [0, -1, 0], at = (a, r, y) => [C(a) * r, y, D(a) * r];
  // plášť valca (dir = 1 von, −1 dnu), výrez R zopakovaný rep×; medzikružie zhora
  const side = (r, y1, y0, R, rep, dir) => { for (let i = 0; i < SEG; i++) { const a = i / SEG * 2 * Math.PI, b = (i + 1) / SEG * 2 * Math.PI, u = i * rep / SEG % 1, v = u + rep / SEG, n = q => [C(q) * dir, 0, D(q) * dir];
    quad([at(a, r, y1), at(b, r, y1), at(b, r, y0), at(a, r, y0)], [n(a), n(b), n(b), n(a)], [uv(R, u, 0), uv(R, v, 0), uv(R, v, 1), uv(R, u, 1)]) } };
  const flat = (r0, r1, y, n, t) => { for (let i = 0; i < SEG; i++) { const a = i / SEG * 2 * Math.PI, b = (i + 1) / SEG * 2 * Math.PI, p = [[a, r0], [b, r0], [b, r1], [a, r1]]; quad(p.map(([q, r]) => at(q, r, y)), n, p.map(([q, r]) => t(q, r))) } };
  const plan = (R, r) => (q, d) => uv(R, .5 + C(q) * d / r / 2, .5 + D(q) * d / r / 2), iron = (q, d) => uv(IRON, .5 + .5 * C(q * 3), (d - W.ring[0]) / .1);
  side(W.r, W.h - .07, -.1, BRICK, 2, 1); side(W.r, -.1, -.25, [0, 300, 1024, 28], 2, 1); side(W.slab, W.h, W.h - .07, EDGE, 2, 1);
  flat(W.r, W.slab, W.h - .07, DN, () => uv(EDGE, .5, .5)); flat(W.hole, W.slab, W.h, UP, plan(SLAB, W.slab));
  side(W.hole, W.h, .12, SHAFT, 3, -1); flat(0, W.hole, .12, UP, plan(FLOOR, W.hole));
  const [r0, r1] = W.ring, yr = W.h + .014; flat(r0, r1, yr, UP, iron); side(r1, yr, W.h, IRON, 6, 1); side(r0, yr, W.h, IRON, 6, -1);
  // tyč: štvorhran na hranu, v ohybe zrezaný; ax = smer tyče, o = posun od stredu
  const H = .018, Rf = .752, YT = W.top - H, to3 = (ax, o, t, y, e) => ax ? [o + e, y, t] : [t, y, o + e];
  const bar = (ax, o) => { const x = Math.sqrt(Rf * Rf - o * o), L = [[-x, yr], [-x, YT - .045], [-x + .014, YT - .013], [-x + .048, YT]], pts = [...L, ...L.map(([t, y]) => [-t, y]).reverse()], n = pts.length;
    const nrm = i => { const d = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, a = d(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), b = d(pts[Math.min(n - 2, i)], pts[Math.min(n - 1, i + 1)]), mx = -(a[1] + b[1]) / 2, my = (a[0] + b[0]) / 2, q = mx * mx + my * my; return [mx / q, my / q] };   // zrezanie v ohybe
    let len = 0; for (let i = 0; i < n - 1; i++) { const p = pts[i], q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m0 = nrm(i), m1 = nrm(i + 1), f = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
      for (const k of [1, -1]) for (const e of [1, -1]) { const w = Math.SQRT1_2, u0 = len % 1, u1 = Math.min(1, u0 + l / 1.6);
        quad([to3(ax, o, p[0] + m0[0] * H * k, p[1] + m0[1] * H * k, 0), to3(ax, o, q[0] + m1[0] * H * k, q[1] + m1[1] * H * k, 0), to3(ax, o, q[0], q[1], H * e), to3(ax, o, p[0], p[1], H * e)],
          to3(ax, 0, f[0] * k * w, f[1] * k * w, e * w), [uv(IRON, 0, u0), uv(IRON, 0, u1), uv(IRON, .3, u1), uv(IRON, .3, u0)]) }
      len += l / 1.6 } };
  const A = [...Array(9)].map((_, i) => (i - 4) * .163), B = [...Array(7)].map((_, i) => (i - 3) * .186); for (const o of A) bar(0, o); for (const o of B) bar(1, o);
  // zhrubnuté kované oká v krížení
  for (const z of A) for (const x of B) { if (Math.hypot(x, z) > Rf - .06) continue; const e = [.026, .027, .044];
    for (const a of [1, -1]) for (const c of [1, -1]) for (const b of [1, -1]) { const n = [a / e[0], b / e[1], c / e[2]], l = Math.hypot(...n), y = YT, q = [x, y + b * e[1], z], w = [x + a * e[0], y, z], v = [x, y, z + c * e[2]]; quad([q, w, v, v], n.map(k => k / l), [uv(IRON, .5, .1), uv(IRON, .7, .2), uv(IRON, .6, .4), uv(IRON, .6, .4)]) } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wellTex(THREE), roughness: .9 })); m.castShadow = m.receiveShadow = true; return m;
}
