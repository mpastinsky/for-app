// Clubhouse Kaštieľ Báč + okolie (DATA.clubhouse v apex.json), zdieľané medzi 3d/index.html a 3d/ihrisko.html.
// pos(e,n) -> THREE.Vector3 na teréne (každá stránka má svoj prevod), ground(e,n) -> výška terénu.
// Vráti {group, hits:[meshe na klik], carts, chairs:[skupiny stoličiek na terase, v358 zlomiteľné], center:[e,n], top:výška} alebo null.
import { behTex, BEH_U, BEH_V } from "./areal.js";
export function buildClubhouse(THREE, C, pos, ground, opt = {}) {
  if (!C) return null;
  const G = new THREE.Group(), hits = [];
  const v = C.v, u = [v[1], -v[0]];                       // v = hlavné krídlo (W→N roh), u = krídla smerom na JV
  const at = (a, b) => [C.o[0] + u[0] * a + v[0] * b, C.o[1] + u[1] * a + v[1] * b];   // lokálne (u,v) metre -> ENU
  // uhol rotácie (okolo Y), ktorý otočí lokálnu os x meshu do smeru (de,dn) v ENU – cez prevod stránky (každá má iný rámec)
  const ang = (e, n, de, dn) => { const a = pos(e, n, 0), b = pos(e + de, n + dn, 0); return Math.atan2(-(b.z - a.z), b.x - a.x) };
  const RU = ang(C.o[0], C.o[1], u[0], u[1]);              // lokálne x = smer krídel (u)
  const base = Math.min(...[[0, 0], [C.wing, 0], [0, C.L], [C.wing, C.L]].map(([a, b]) => ground(...at(a, b))));
  const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .85 }, o));
  const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t };
  // fasáda podľa fotky vchodu (Martin 25.11.): žltkastá omietka, okná s hrubým bielym ostením a parapetom, 1 okno na podlažie v každej osi,
  // okná nad sebou v rovnakých osiach, nikdy cez seba (predtým sa 2-okenná dlaždica opakovala 2× na výšku -> 4 rady na 2 podlažia)
  // v515 (Martin 22.12., detailná fotka okna): široká biela šambrána (hore so sivým nádychom), zapustené ostenie (svetlá pravá strana, tieň hore),
  // biely rám s hrubšou spodnou priečkou, 2×3 tabule s tenkými priečkami, tmavé sklo, plechový parapet s tieňom. Kreslené v pixeloch fotky (k = m/px).
  const winDraw = (g, cx, y0, s) => {   // cx, y0 = stred a spodok rámu okna v px, s = px na meter
    const k = 1.12 / 395, f = s * k; g.save(); g.translate(cx - 567.5 * f, y0 - 895 * f); g.scale(f, f);
    const R = (c, x0, y0_, x1, y1) => { g.fillStyle = c; g.fillRect(x0, y0_, x1 - x0, y1 - y0_) };
    R("#f3f2ea", 275, 150, 890, 980);                                   // šambrána
    R("rgba(150,150,135,.18)", 300, 155, 880, 185);                     // zašpinená horná hrana šambrány
    R("rgba(120,115,95,.16)", 275, 965, 890, 980);
    R("#dfe0d6", 355, 235, 825, 905);                                   // ostenie (zapustené)
    R("#f8f8f3", 765, 245, 825, 905);                                   // osvetlená pravá strana ostenia
    R("#cdcfc3", 355, 235, 825, 270);                                   // tieň pod horným nadpražím
    R("#fbfbf7", 370, 280, 765, 895);                                   // rám okna
    const gr = g.createLinearGradient(0, 293, 0, 822); gr.addColorStop(0, "#3a3836"); gr.addColorStop(.55, "#4b4843"); gr.addColorStop(1, "#37342f");
    g.fillStyle = gr; g.fillRect(385, 293, 363, 529);                   // sklo
    g.fillStyle = "rgba(205,200,185,.22)"; g.beginPath(); g.moveTo(610, 420); g.lineTo(700, 380); g.lineTo(748, 520); g.lineTo(748, 822); g.lineTo(600, 822); g.closePath(); g.fill();   // odlesk/záclona vpravo
    R("#d9d7cf", 556, 293, 570, 822); R("#d9d7cf", 385, 461, 748, 474); R("#d9d7cf", 385, 642, 748, 655);   // priečky 2×3
    R("rgba(0,0,0,.18)", 385, 293, 748, 300);
    R("#ebebe6", 345, 893, 840, 913); R("rgba(60,55,40,.28)", 352, 913, 835, 925);   // parapet + tieň pod ním
    g.restore() };
  // biele dvojkrídlové bočné dvere do krídel z nádvoria (street view): plné spodky, hore sklo, nad nimi svietidlo
  const doorDraw = (g, cx, y0, s) => { const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(cx + x * s, y0 - (y + h) * s, w * s, h * s) };
    R("#d8c684", -.86, 0, 1.72, 2.4); R("#f7f6f0", -.76, .06, 1.52, 2.24); R("#c9c8c0", -.015, .06, .03, 2.24);
    for (const x of [-.64, .12]) { R("#dddcd4", x - .03, .97, .58, 1.21); R("#6d6f6c", x, 1.0, .52, 1.15); R("#e6e5dd", x, .2, .52, .62) }
    R("#8e8e8a", .05, 1.0, .04, .16); R("#77756e", -.13, 2.68, .26, .2); R("#fff3cf", -.09, 2.66, .18, .06) };
  const wallTex = cv(256, 256, (g, w, h) => { g.fillStyle = "#f5e098"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9e4d6"; g.fillRect(0, h - 24, w, 24); winDraw(g, 128, 184, 60) });
  // celá stena krídla ako jedna textúra: osi okien rovnomerne, alebo od vchodu (door = m od začiatku steny), nad vchodom len horné okno
  const facadeTex = (len, H, door, side) => { const s = Math.min(32, 4096 / len), W2 = Math.round(len * s), H2 = Math.round(H * s), BAY = 4.2;
    let xs = []; if (door != null) { for (let x = door; x > 1.7; x -= BAY) xs.push(x); for (let x = door + BAY; x < len - 1.7; x += BAY) xs.push(x) }
    else { const n = Math.max(1, Math.round(len / BAY)); for (let i = 0; i < n; i++) xs.push((i + .5) * len / n) }
    return cv(W2, H2, (g, w, h) => { g.fillStyle = "#f5e098"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9e4d6"; g.fillRect(0, h - .45 * s, w, .45 * s);
      g.fillStyle = "#efe2a6"; g.fillRect(0, 0, w, .28 * s); g.fillStyle = "#f3e7b8"; g.fillRect(0, h - H / 2 * s - .12 * s, w, .16 * s);   // rímsa pod strechou, kordónová rímsa medzi podlažiami
      for (const x of xs) { if (side != null && Math.abs(x - side) < 1) doorDraw(g, x * s, h, s); else if (door == null || Math.abs(x - door) > .5) winDraw(g, x * s, h - 1.0 * s, s); winDraw(g, x * s, h - (H / 2 + 1.1) * s, s) } }) };
  const roofTex = cv(64, 64, (g, w, h) => { g.fillStyle = "#d9692f"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = "rgba(120,40,10,.35)"; g.fillRect(0, y, w, 1.5) } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "255,170,110" : "150,60,25"},.25)`; g.fillRect(Math.random() * w, Math.random() * h, 6, 3) } });
  const glassTex = cv(64, 64, (g, w, h) => { g.fillStyle = "#9fb9c4"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, 0, w, h / 2); g.fillStyle = "#f4f4f0"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); g.fillRect(0, 0, w, 3); g.fillRect(0, h / 2, w, 3) });
  const mGlass = M({ map: glassTex, roughness: .25, metalness: .2 });
  const LIT = (map, k) => ({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: k }), mWall = M(LIT(wallTex, .5)), mRoof = M({ map: roofTex, roughness: .9 }), mRoofB = M({ map: roofTex, roughness: .9 }), mFlat = M({ color: 0x4d535b, roughness: .6 }), mCream = M({ color: 0xf1ead8, side: THREE.DoubleSide }), mPole = M({ color: 0x8a8a86 }), mWood = M({ color: 0x8a6a48 }), mDark = M({ color: 0x5b4a3c }), mWhite = M({ color: 0xfafafa, side: THREE.DoubleSide });
  // valbová strecha nad obdĺžnikom a×b (a pozdĺž lokálneho x), výška hr
  function hipRoof(a, b, hr, mat) {
    const r = Math.min(a, b) / 2, P = [[-a / 2, 0, -b / 2], [a / 2, 0, -b / 2], [a / 2, 0, b / 2], [-a / 2, 0, b / 2]];
    const R = a >= b ? [[-a / 2 + r, hr, 0], [a / 2 - r, hr, 0]] : [[0, hr, -b / 2 + r], [0, hr, b / 2 - r]];
    const pos = [], uv = [], tri = (p, q, s) => { pos.push(...p, ...q, ...s); uv.push(p[0] / 3 + p[2] / 3, p[1] / 1.2, q[0] / 3 + q[2] / 3, q[1] / 1.2, s[0] / 3 + s[2] / 3, s[1] / 1.2) };
    if (a >= b) { tri(P[0], R[0], P[1]); tri(P[1], R[0], R[1]); tri(P[1], R[1], P[2]); tri(P[2], R[1], P[3]); tri(P[3], R[1], R[0]); tri(P[3], R[0], P[0]) }
    else { tri(P[0], R[0], P[1]); tri(P[1], R[0], R[1]); tri(P[1], R[1], P[2]); tri(P[2], R[1], P[3]); tri(P[3], R[1], R[0]); tri(P[3], R[0], P[0]) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; return m }
  const ww = C.ww, E = C.eave, H = C.roof, sdU = ww + (C.wing - ww) * .7, svc = [[sdU, ww], [sdU, C.L - ww]];   // svc = bočné dvere na nádvorí (os 4. okna krídla)
  // krídlo: kváder + valbová strecha; (a0..a1) v smere u, (b0..b1) v smere v
  function wing(a0, a1, b0, b1, eave, hr, roofM = mRoof) {
    const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, A = a1 - a0, B = b1 - b0, [e, n] = at(ca, cb), p = pos(e, n, base);
    const box = new THREE.BoxGeometry(A, eave, B);
    const body = new THREE.Mesh(box, mWall); body.position.set(p.x, p.y + eave / 2, p.z);
    const roof = hipRoof(A + .9, B + .9, hr, roofM); roof.position.set(p.x, p.y + eave, p.z);
    for (const m of [body, roof]) { m.rotation.y = RU; m.castShadow = m.receiveShadow = true; G.add(m); hits.push(m) }
    // každá bočná stena vlastná textúra (UV 0..1 = celá stena); stena, pri ktorej je hlavný vchod (C.door), má osi okien od vchodu
    body.updateMatrix(); const P = box.attributes.position, UV = box.attributes.uv, dp = C.door != null ? pos(...at(0, C.door), base) : null, mats = [];
    for (let f = 0; f < 6; f++) { if (f === 2 || f === 3) { mats.push(mWall); continue }
      let pa, pb; for (let i = f * 4; i < f * 4 + 4; i++) { if (UV.getY(i) > .5) continue; const v3 = new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(body.matrix); if (UV.getX(i) < .5) pa = v3; else pb = v3 }
      const dx = pb.x - pa.x, dz = pb.z - pa.z, len = Math.hypot(dx, dz); let door = null;
      if (dp) { const t = ((dp.x - pa.x) * dx + (dp.z - pa.z) * dz) / len, off = Math.abs((dp.x - pa.x) * dz - (dp.z - pa.z) * dx) / len; if (off < 1.5 && t > 0 && t < len) door = t }
      const nx = dz / len, nz = -dx / len, cx = (pa.x + pb.x) / 2 - body.position.x, cz = (pa.z + pb.z) / 2 - body.position.z, sg = nx * cx + nz * cz > 0 ? 1 : -1;   // vonkajšia normála steny
      const side = svc.map(q => { const w = pos(...at(...q), base), t = ((w.x - pa.x) * dx + (w.z - pa.z) * dz) / len; return Math.abs((w.x - pa.x) * dz - (w.z - pa.z) * dx) / len < .5 && t > 0 && t < len ? t : null }).find(t => t != null);
      mats.push(M(LIT(facadeTex(len, eave, door, side), side != null ? .58 : sg * (nx * -.8 + nz * -.6) < 0 ? .5 : .12))) }   // stena odvrátená od slnka (SZ) žiari vlastnou textúrou – v515: predtým plochý SHADE farbil aj sklá do oranžova
    body.material = mats;
    return body }
  wing(0, ww, 0, C.L, E, H);                                   // hlavné krídlo (SZ fasáda k ihrisku, terasa)
  wing(ww - .01, C.wing, C.L - ww, C.L, E, H);                 // severné krídlo
  wing(ww - .01, C.wing, 0, ww, E, H);                         // južné krídlo
  // nádvorie podľa fotky (Martin 24.11.): pri vnútornej fasáde hlavného krídla nízka prístavba cez celú šírku s tmavou pultovou strechou,
  // pred ňou presklená reštaurácia so špicatým (lomeným) čelom a červenou valbovou strechou so strešnými oknami; dlažba, trávniky, živé ploty, 2 smreky
  const P3 = (a, b, h) => pos(...at(a, b), base + h);
  const mesh = (tris, mat, uvs) => { const g = new THREE.BufferGeometry(), arr = []; for (const t of tris) for (const q of t) { const v3 = P3(...q); arr.push(v3.x, v3.y, v3.z) }
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); if (uvs) g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; G.add(m); hits.push(m); return m };
  const walls = (poly, h0, h1, mat, rep = 3.2) => { const T = [], U = []; for (let i = 0; i < poly.length - 1; i++) { const [a, b] = [poly[i], poly[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / rep;
      T.push([[a[0], a[1], h0], [b[0], b[1], h0], [b[0], b[1], h1]], [[a[0], a[1], h0], [b[0], b[1], h1], [a[0], a[1], h1]]); U.push(0, 0, L, 0, L, (h1 - h0) / 3.6, 0, 0, L, (h1 - h0) / 3.6, 0, (h1 - h0) / 3.6) } return mesh(T, mat, U) };
  // v263 podľa fotiek nádvoria (Martin 26.11.: street view + foto 5): presklená sála má ROVNÉ čelo do nádvoria so štítom – strmý stredný štít so špicom,
  // po stranách miernejšie skosené strechy; žltá omietka, veľké sklá s bielymi rámami, stredný žltý pilier, vchod vpravo od neho; po bokoch nízke žlté spojovacie časti
  const c = C.L / 2, b0 = ww, b1 = C.L - ww, uF = ww + 9.5, d = uF - ww - .8, hl = 4.0, hh = 4.6;   // uF = čelo sály, d = hĺbka nízkej prístavby
  const mLow = M({ color: 0x5b6067, roughness: .7 });   // tmavá plechová strecha (dron)
  const lowTex = cv(192, 256, (g, w, h) => { const S = 64, Y = y => h - y * S; g.fillStyle = "#f5e098"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfc7ac"; g.fillRect(0, Y(.4), w, .4 * S); g.fillStyle = "#5e584c"; g.fillRect(0, 0, w, 5);
    g.fillStyle = "#fbfbf7"; g.fillRect(.55 * S, Y(2.3), 1.9 * S, 1.75 * S); const gr = g.createLinearGradient(0, Y(2.2), 0, Y(.65)); gr.addColorStop(0, "#5d6a71"); gr.addColorStop(1, "#33383a"); g.fillStyle = gr; g.fillRect(.63 * S, Y(2.22), 1.74 * S, 1.59 * S); g.fillStyle = "#fbfbf7"; g.fillRect(1.47 * S, Y(2.22), 5, 1.59 * S) });
  const lowW = c - 7.0 - b0;   // viditeľná šírka nízkej časti vedľa sály: jedno veľké okno (street view, foto 5)
  mesh([b0, b1 - lowW].flatMap(v0 => [[[ww + d + .03, v0, 0], [ww + d + .03, v0 + lowW, 0], [ww + d + .03, v0 + lowW, hl]], [[ww + d + .03, v0, 0], [ww + d + .03, v0 + lowW, hl], [ww + d + .03, v0, hl]]]), M(LIT(lowTex, .5)), [0, 1].flatMap(() => [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]));
  walls([[ww, b0], [ww + d, b0], [ww + d, b1], [ww, b1]], 0, hl, mWall);
  mesh([[[ww, b0, hh], [ww + d, b0, hl], [ww + d, b1, hl]], [[ww, b0, hh], [ww + d, b1, hl], [ww, b1, hh]]], mLow);
  // v515 (Martin 22.12., street view + foto 5): štít sály – strmý stred so špicom, kde končí pilier, po stranách miernejšie; profil podľa foto 5
  // (polšírka : výška ≈ 0,8). Okná: pri pilieri vysoké so šikmým vrchom, úzke okno, veľké trojdielne presklenie; vchod vpravo od piliera.
  const gw = 7.0, PK = 9.3, PR = [[-gw, 4.4], [-2.15, 6.75], [0, PK], [2.15, 6.75], [gw, 4.4]], u0 = ww + 1.5;   // profil strechy (x od stredu, výška)
  const roofH = x => { for (let i = 0; i < PR.length - 1; i++) { const [x0, h0] = PR[i], [x1, h1] = PR[i + 1]; if (x <= x1) return h0 + (h1 - h0) * (x - x0) / (x1 - x0) } return PR[PR.length - 1][1] };
  const YEL = "#f4e1a0", S2 = 72, FW = Math.round(2 * gw * S2), FH = Math.round((PK + .2) * S2), BAND = .7;
  const hallTex = cv(FW, FH, (g, w, h) => { const X = x => (x + gw) * S2, Y = y => h - y * S2, top = x => roofH(x) - BAND;
    g.fillStyle = YEL; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e3d6a8"; g.fillRect(0, Y(.35), w, .35 * S2);                                   // sokel
    g.strokeStyle = "#5e584c"; g.lineWidth = 4; g.beginPath(); PR.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](X(x), Y(y) + 2)); g.stroke();   // plechové oplechovanie hrany
    g.strokeStyle = "rgba(120,100,50,.18)"; g.lineWidth = 10; g.beginPath(); PR.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](X(x), Y(y - .28))); g.stroke();   // tieň pod presahom
    // okenný otvor = polygón (spodok, vrch podľa hrany strechy alebo rovný), biely rám, sklo s odrazom oblohy, vnútri tmavšie, priečky
    const bay = (x0, x1, y0, y1, mul, tr, o = {}) => {
      const tp = x => Math.min(y1, top(x)), poly = [[x0, y0], [x1, y0], [x1, tp(x1)]]; if (x0 < 0 !== x1 < 0) poly.push([0, tp(0)]); poly.push([x0, tp(x0)]);
      const path = () => { g.beginPath(); poly.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](X(x), Y(y))); g.closePath() };
      path(); g.strokeStyle = "#fbfbf7"; g.lineWidth = 9; g.lineJoin = "miter"; g.stroke();
      g.save(); path(); g.clip(); const yt = Math.max(tp(x0), tp(x1));
      const gr = g.createLinearGradient(0, Y(yt), 0, Y(y0)); gr.addColorStop(0, "#cfe0ea"); gr.addColorStop(.45, "#9fb4c0"); gr.addColorStop(.75, "#6f7f88"); gr.addColorStop(1, "#4d575c");
      g.fillStyle = gr; g.fillRect(X(x0), Y(yt), X(x1) - X(x0), Y(y0) - Y(yt));
      if (o.beams) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 7; for (let k = 0; k < 4; k++) { const yy = 3.0 + k * .55; g.beginPath(); g.moveTo(X(x0 + .2), Y(yy)); g.lineTo(X(x0 + 1.6), Y(yy + .9)); g.stroke() } }   // odraz strešných nosníkov (street view)
      if (o.tables) { for (let x = x0 + .5; x < x1 - .3; x += 1.25) { g.fillStyle = "#3a2e26"; g.fillRect(X(x - .32), Y(1.0), .14 * S2, .55 * S2); g.fillRect(X(x + .2), Y(1.0), .14 * S2, .55 * S2);   // stoličky
        g.fillStyle = "#f2f0ea"; g.fillRect(X(x - .3), Y(.8), .6 * S2, .12 * S2); g.fillStyle = "#e4e1d8"; g.fillRect(X(x - .3), Y(.68), .6 * S2, .3 * S2) } }   // stoly s bielymi obrusmi
      g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(X(x0), Y(yt), X(x1) - X(x0), (Y(y0) - Y(yt)) * .4);
      g.fillStyle = "#fbfbf7"; for (let k = 1; k < mul; k++) g.fillRect(X(x0 + (x1 - x0) * k / mul) - 3, Y(yt), 6, Y(y0) - Y(yt)); for (const yy of tr) g.fillRect(X(x0), Y(yy) - 3, X(x1) - X(x0), 6);
      g.restore() };
    for (const s of [-1, 1]) { const P = (a, b) => s < 0 ? [-b, -a] : [a, b];
      if (s < 0) bay(...P(.68, 1.55), .45, 99, 1, [2.6, 4.5]); else bay(...P(.68, 1.55), 2.45, 99, 1, [4.5]);   // vysoké okná pri pilieri; vpravo nad vchodom
      bay(...P(2.13, 2.78), .66, 5.75, 1, [2.4, 4.4, 5.3]);                                                    // úzke okno
      bay(...P(3.18, 6.7), .6, 99, 3, [1.95], { beams: true, tables: true }) }                               // veľké presklenie sály
    // vchod: dvojkrídlové presklené dvere v bielom ráme, nad nimi nadpražie, madlá
    g.fillStyle = "#fbfbf7"; g.fillRect(X(.72), Y(2.2), X(2.05) - X(.72), 2.2 * S2);
    const dg = g.createLinearGradient(0, Y(2.1), 0, Y(0)); dg.addColorStop(0, "#7d8f99"); dg.addColorStop(1, "#3f4549"); g.fillStyle = dg;
    for (const [a, b] of [[.8, 1.36], [1.41, 1.97]]) g.fillRect(X(a), Y(2.12), X(b) - X(a), 2.04 * S2);
    g.fillStyle = "#c9ccce"; for (const x of [1.31, 1.46]) g.fillRect(X(x) - 2, Y(1.4), 4, .6 * S2);
    g.fillStyle = "#e9e6dc"; g.fillRect(X(.72), Y(.08), X(2.05) - X(.72), .08 * S2);                   // prah
    g.fillStyle = "#1f4f8a"; g.fillRect(X(.55) - 0, Y(1.75), .12 * S2, .16 * S2) });                // tabuľka pri dverách
  hallTex.wrapS = hallTex.wrapT = THREE.ClampToEdgeWrapping; hallTex.anisotropy = 4;
  const mYel = M({ color: 0xf4e1a0, emissive: 0xf4e1a0, emissiveIntensity: .5, side: THREE.DoubleSide }), mYelD = M({ color: 0xe3cd86, emissive: 0xe3cd86, emissiveIntensity: .42, side: THREE.DoubleSide });
  { const T = [], U = [], uvOf = (x, y) => [(x + gw) / (2 * gw), y / (PK + .2)];
    for (let i = 0; i < PR.length - 1; i++) { const [x0, h0] = PR[i], [x1, h1] = PR[i + 1], q = [[x0, 0], [x1, 0], [x1, h1], [x0, h0]];
      T.push([[uF, c + q[0][0], q[0][1]], [uF, c + q[1][0], q[1][1]], [uF, c + q[2][0], q[2][1]]], [[uF, c + q[0][0], q[0][1]], [uF, c + q[2][0], q[2][1]], [uF, c + q[3][0], q[3][1]]]);
      for (const k of [0, 1, 2, 0, 2, 3]) U.push(...uvOf(...q[k])) }
    mesh(T, M({ map: hallTex, roughness: .45, emissive: 0xffffff, emissiveMap: hallTex, emissiveIntensity: .5 }), U) }
  walls([[u0, c - gw], [uF, c - gw]], 0, 4.4, mYel); walls([[uF, c + gw], [u0, c + gw]], 0, 4.4, mYel);
  // strecha sály = profil štítu vytiahnutý dozadu ku krídlu, červená škridla; žltý presah (atika) s tmavým oplechovaním pozdĺž čela
  { const T = [], U = [], F = [], K = [], ov = .3, ub = u0;
    for (let i = 0; i < PR.length - 1; i++) { const [x0, h0] = PR[i], [x1, h1] = PR[i + 1];
      T.push([[uF + ov, c + x0, h0], [uF + ov, c + x1, h1], [ub, c + x1, h1]], [[uF + ov, c + x0, h0], [ub, c + x1, h1], [ub, c + x0, h0]]);
      const sl = Math.hypot(x1 - x0, h1 - h0) / 3; U.push(0, 0, sl, 0, sl, (uF - ub) / 3, 0, 0, sl, (uF - ub) / 3, 0, (uF - ub) / 3);
      F.push([[uF + ov, c + x0, h0], [uF + ov, c + x1, h1], [uF + ov, c + x1, h1 - .45]], [[uF + ov, c + x0, h0], [uF + ov, c + x1, h1 - .45], [uF + ov, c + x0, h0 - .45]]);
      F.push([[uF, c + x0, h0 - .45], [uF, c + x1, h1 - .45], [uF + ov, c + x1, h1 - .45]], [[uF, c + x0, h0 - .45], [uF + ov, c + x1, h1 - .45], [uF + ov, c + x0, h0 - .45]]);   // spodok presahu
      K.push([[uF + ov + .02, c + x0, h0 + .06], [uF + ov + .02, c + x1, h1 + .06], [uF + ov + .02, c + x1, h1 - .02]], [[uF + ov + .02, c + x0, h0 + .06], [uF + ov + .02, c + x1, h1 - .02], [uF + ov + .02, c + x0, h0 - .02]]) }
    mesh(T, mRoofB, U); mesh(F, mYel); mesh(K, M({ color: 0x4a463e, roughness: .5, side: THREE.DoubleSide })) }
  // stredný pilier: hranol s vystupujúcou hranou (foto 5 – jedna strana svetlá, druhá v tieni), hore zrezaný podľa štítu, hrana končí v špici
  { const pw = .62, pd = .5, T = [], tp = x => roofH(x) + .05;
    const A = [uF, c - pw, 0], B = [uF + pd, c, 0], D = [uF, c + pw, 0], At = [uF, c - pw, tp(-pw)], Bt = [uF + pd, c, PK + .12], Dt = [uF, c + pw, tp(pw)];
    T.push([A, B, Bt], [A, Bt, At], [At, Bt, Dt]); mesh(T, mYel); mesh([[B, D, Dt], [B, Dt, Bt]], mYelD);
    // nástenné svietidlá (nerez) po bokoch piliera vo výške ~2,7 m
    const mLampS = M({ color: 0x9a9c9c, emissive: 0x3a3a38, roughness: .4 }), mLampG = new THREE.MeshBasicMaterial({ color: 0xfff1cc });
    for (const s of [-1, 1]) { const p = P3(uF + pd * .5 + .07, c + s * (pw * .5 + .1), 2.7), l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .26, 10), mLampS); l.position.copy(p); G.add(l);
      const gl = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .05, 10), mLampG); gl.position.copy(p); gl.position.y -= .15; G.add(gl) } }
  const addH = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m };
  // lucerny na konzolách pri rohoch sály (na nízkych spojovacích častiach), čierne šesťboké so svetlým sklom
  { const mBk = M({ color: 0x1e1e1c, roughness: .5 }), mLg = M({ color: 0xf3e6c2, emissive: 0xb09a60, roughness: .3 });
    for (const s of [-1, 1]) { const g0 = new THREE.Group(); g0.position.copy(P3(ww + d, c + s * (gw + .55), 3.2)); g0.rotation.y = RU; G.add(g0);
      addH(g0, new THREE.BoxGeometry(.55, .04, .04), mBk, .27, .18, 0);
      addH(g0, new THREE.CylinderGeometry(.13, .1, .34, 6), mLg, .5, -.06, 0); addH(g0, new THREE.ConeGeometry(.17, .14, 6), mBk, .5, .18, 0);
      addH(g0, new THREE.CylinderGeometry(.1, .08, .05, 6), mBk, .5, -.25, 0) } }
  // kvetináče s guľovitými stromčekmi pri vchode a pri presklení (foto 5, street view)
  { const mPot = M({ color: 0x3b3a38, roughness: .7 }), mBox = M({ color: 0x4f7a35, roughness: .95 }), mStem = M({ color: 0x6a5038 });
    for (const [du, dv] of [[.7, .58], [.7, 2.35], [.6, -2.45], [.6, -6.2], [.6, 6.2]]) { const g0 = new THREE.Group(); g0.position.copy(P3(uF + du, c + dv, .06)); g0.rotation.y = RU; G.add(g0);
      addH(g0, new THREE.BoxGeometry(.48, .5, .48), mPot, 0, .25, 0); addH(g0, new THREE.CylinderGeometry(.025, .03, .55, 5), mStem, 0, .75, 0); addH(g0, new THREE.SphereGeometry(.3, 12, 9), mBox, 0, 1.1, 0) } }
  // dlažba a trávniky na nádvorí (tenká plocha nad terénom), živé ploty; dva smreky stoja PRED budovou, mimo nádvoria (Martin 24.11.)
  // v517 (Martin 22.12.): nádvorie = tá istá sivá zámková dlažba ako chodníky a parkovisko (rovnaké súradnice a smer vzoru), trávnik pri krídlach zvlášť
  { const U0 = ww + d, U1 = C.wing, gw2 = (b1 - b0) / 16, UG = U0 + .8 * (U1 - U0), an = Math.atan2(v[1], v[0]), ca = Math.cos(an), sa = Math.sin(an);
    const quad = (x0, x1, y0, y1, h) => [[[x0, y0, h], [x1, y0, h], [x1, y1, h]], [[x0, y0, h], [x1, y1, h], [x0, y1, h]]];
    const T = quad(U0, U1, b0, b1, .06), uv = []; for (const t of T) for (const q of t) { const [e, n] = at(q[0], q[1]); uv.push((e * ca + n * sa) / BEH_U, (-e * sa + n * ca) / BEH_V) }
    mesh(T, M({ map: behTex(THREE), roughness: .95 }), uv);
    mesh([...quad(U0, UG, b0, b0 + gw2, .075), ...quad(U0, UG, b1 - gw2, b1, .075)], M({ color: 0x6f9a46, roughness: .95 }));
    const mHedge = M({ color: 0x3f6a2c }), hu = sdU + 1.3; for (const s of [-1, 1]) { const hg = new THREE.Mesh(new THREE.BoxGeometry(C.wing - hu, .9, .7), mHedge); hg.position.copy(P3((hu + C.wing) / 2, c + s * (b1 - b0) * .47, .45)); hg.rotation.y = RU; G.add(hg) }
    // v500/v502: 3 modrasté smreky za nádvorím (polohy z mapy.com 2017). v505 (Martin 21.12., fotka): už nie kužele tu, ale skutočné stromy
    // druhu "s" v apex.json trees (lib/species.js „smrek“: holý kmeň, riedke poschodia konárov s chochlami) – instancing/LOD a kolízia kmeňa ako ostatné stromy.
  }
  // ---- okolie podľa Martinových fotiek (25.11.2026; novšie než mapy.com) ----
  const grp = (e, n, rot = RU) => { const g = new THREE.Group(); g.position.copy(pos(e, n, ground(e, n))); g.rotation.y = rot; G.add(g); return g };
  const add = (g, geo, mat, x = 0, y = 0, z = 0, hit = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); if (hit) hits.push(m); return m };
  const mSteelD = M({ color: 0x3a3a3a, roughness: .5 }), mBlk = M({ color: 0x24211f, roughness: .55, side: THREE.DoubleSide }), mOch = M({ color: 0xeaa246, roughness: .7, side: THREE.DoubleSide }), mSteel = M({ color: 0xb4b6b8, metalness: .5, roughness: .4 });
  const mCable = new THREE.LineBasicMaterial({ color: 0x8f9396 });
  // štvorcové slnečníky: terasa pred kaštieľom béžové (foto 6), nádvorie čierne/krémové (foto 5)
  const sqUmb = (g, x, z, w, col) => { add(g, new THREE.CylinderGeometry(.05, .05, 2.7, 5), mPole, x, 1.35, z);
    const c = add(g, new THREE.ConeGeometry(w * .707, .55, 4, 1, true), M({ color: col, roughness: .9, side: THREE.DoubleSide }), x, 2.75, z); c.rotation.y = Math.PI / 4 };
  for (const [e, n] of C.tents || []) sqUmb(grp(e, n), 0, 0, 4.2, 0xa3988a);
  // stoly so stoličkami pod slnečníkmi na terase (Martin 25.11. + foto zo street view): okrúhly stôl, 4 ratanové stoličky
  const mRat = M({ color: 0x6f665c, roughness: .95 }), mTop = M({ color: 0x8b8378, roughness: .6 });
  const table = (g) => { add(g, new THREE.CylinderGeometry(.5, .5, .04, 16), mTop, 0, .74, 0); add(g, new THREE.CylinderGeometry(.04, .04, .72, 6), mSteelD, 0, .37, 0);
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4, cg = new THREE.Group(); cg.position.set(Math.cos(t) * .85, 0, Math.sin(t) * .85); cg.rotation.y = -t - Math.PI / 2; g.add(cg);
      add(cg, new THREE.BoxGeometry(.5, .08, .5), mRat, 0, .45, 0); add(cg, new THREE.BoxGeometry(.5, .5, .07), mRat, 0, .72, -.24);
      for (const [x, z] of [[-.21, -.21], [.21, -.21], [-.21, .21], [.21, .21]]) add(cg, new THREE.BoxGeometry(.05, .42, .05), mRat, x, .21, z);
      // v358: zlomiteľná (lib/chairbreak.js); neviditeľný kváder = kolízia vozíka aj loptičky (nohy a sedák sú na to príliš tenké)
      cg.userData.chair = true; const px = new THREE.Mesh(chProxyG, chProxyM); px.position.y = .48; px.userData.chairProxy = true; px.userData.noMerge = true; cg.add(px); chairs.push(cg) } };
  const chairs = [], chProxyG = new THREE.BoxGeometry(.56, .96, .56), chProxyM = new THREE.MeshBasicMaterial({ visible: false });
  for (const [e, n] of C.tents || []) table(grp(e, n));
  for (const [a, b, k] of C.cups || []) { const [e, n] = at(a, C.L / 2 + b), g = new THREE.Group(); g.position.copy(pos(e, n, base + .06)); g.rotation.y = RU; G.add(g); sqUmb(g, 0, 0, 3.6, k ? 0xe9e3cf : 0x262524) }
  // "hríby" (foto 1–3): lievikový stĺp z čiernych rebier so žltými klinmi, 6-ramenná strecha (hore čierna, spodok okrový), oceľový stožiar s lanami; pod severným okrúhly drevený bar
  const funTex = cv(256, 64, (g, w, h) => { g.fillStyle = "#1f1d1b"; g.fillRect(0, 0, w, h); g.fillStyle = "#e6a346"; for (let i = 0; i < 6; i++) { const x0 = (i + .5) * w / 6, hw = w / 12 * .7; g.beginPath(); g.moveTo(x0 - 1, h); g.lineTo(x0 + 1, h); g.lineTo(x0 + hw, 0); g.lineTo(x0 - hw, 0); g.closePath(); g.fill() } });
  funTex.wrapT = THREE.ClampToEdgeWrapping;
  const woodTex = cv(128, 32, (g, w, h) => { g.fillStyle = "#6e4a33"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { g.fillStyle = x % 8 ? "#5a3a27" : "#7d5640"; g.fillRect(x, 0, 2, h) } g.fillStyle = "#3b2a20"; g.fillRect(0, 0, w, 3) });
  woodTex.repeat.set(6, 1);
  const mFun = M({ map: funTex, roughness: .6, side: THREE.DoubleSide }), mBar = M({ map: woodTex, roughness: .8 });
  // v491 (Martin 21.12. + foto): obruč pod severným hríbom je BAR – dutý prstenec (pult), vo vnútri miesto pre barmana, dvierka + zdvíhacia doska pultu.
  // Obklad = vodorovné svetlé drevené latky, svetlosivý sokel, tmavá pracovná doska s presahom, vnútri nižší sivý pracovný pult a kávovar.
  // Dvere: smer ku klubovni (na fotke nie sú vidieť – odhad). Otvárajú sa, keď je kamera/vozík do ~5 m, alebo klikom (barDoors). Neviditeľné kvádre = kolízia vozíka
  // (aj cez otvor dverí, vozík sa doň nezmestí); loptička v hre naráža do skutočnej steny (noBall na kvádroch a dverách).
  const slatTex = cv(512, 128, (g, w, h) => { g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, w, h); const n = 14, sh = h / n;   // 14 latiek na dlaždicu, dlhé kusy so škárou
    for (let k = 0; k < n; k++) { let x = -Math.random() * 200; while (x < w) { const L = 180 + Math.random() * 160, l = 72 + Math.random() * 10 | 0;
      g.fillStyle = `hsl(${30 + Math.random() * 6},${42 + Math.random() * 12}%,${l}%)`; g.fillRect(x, k * sh + 1.2, L - 1.5, sh - 2.6);
      g.fillStyle = "rgba(140,95,50,.16)"; for (let q = 0; q < 6; q++) g.fillRect(x + Math.random() * L, k * sh + 1.5 + Math.random() * (sh - 4), 14 + Math.random() * 30, .9); x += L } } });
  const mSlat = M({ map: slatTex, roughness: .75 }), mPlinth = M({ color: 0xc3c4c2, roughness: .7 }), mTopD = M({ color: 0x2b2826, roughness: .35 }), mInner = M({ color: 0xb9b5ae, roughness: .8, side: THREE.DoubleSide });
  const barDoors = [], mHid = new THREE.MeshBasicMaterial({ visible: false });
  function bar(g) { const R = 2.5, Ri = 2.02, HB = 1.1, PL = .16, GAP = .36;   // polomer, vnútorná stena, výška dosky, sokel, uhol otvoru dverí (~0,9 m)
    g.updateMatrixWorld(true); const cc = at(C.wing / 2, C.L / 2), lc = g.worldToLocal(pos(cc[0], cc[1], 0)), ad = C.barDoor != null ? C.barDoor * Math.PI / 180 : Math.atan2(lc.z, lc.x);   // v496: C.barDoor = uhol dverí v stupňoch (lokálne); 195° = k cvičným greenom (Martin)   // smer dverí ku klubovni (lokálne x,z)
    const a0 = ad + GAP / 2, aL = Math.PI * 2 - GAP;   // pult = oblúk od a0 dĺžky aL (mimo otvoru)
    const th = a => Math.PI / 2 - a;                   // náš uhol (x=cos,z=sin) -> theta CylinderGeometry (x=sin,z=cos), smer theta opačný
    const arcCyl = (r, h, y, as, al, mat, seg) => { const geo = new THREE.CylinderGeometry(r, r, h, seg, 1, true, th(as + al), al); return add(g, geo, mat, 0, y, 0) };
    const sl = arcCyl(R, HB - PL, PL + (HB - PL) / 2, a0, aL, mSlat, 48); sl.userData.noColl = 1; slatTex.repeat.set(4, 1.6);
    arcCyl(R - .05, PL, PL / 2, a0, aL, mPlinth, 48).userData.noColl = 1;
    arcCyl(Ri, HB - .05, (HB - .05) / 2, a0, aL, mInner, 40).userData.noColl = 1;
    const ann = (r1, r2, as, al, d, mat, y) => { const sh = new THREE.Shape(); sh.absarc(0, 0, r2, as, as + al, false); sh.absarc(0, 0, r1, as + al, as, true);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 40 }); geo.rotateX(Math.PI / 2); geo.translate(0, y + d, 0); return add(g, geo, mat) };   // shape (x,y) -> (x,z) po rotácii
    ann(Ri - .06, R + .1, a0, aL, .06, mTopD, HB).userData.noColl = 1;                 // tmavá doska s presahom von
    ann(Ri - .48, Ri, a0 + .1, aL - .2, .05, mInner, .86).userData.noColl = 1;         // vnútorný nižší pracovný pult (spodok zakrytý vnútornou stenou)
    for (const a of [a0, a0 + aL]) { const b = add(g, new THREE.BoxGeometry(R - Ri, HB, .05), mInner, Math.cos(a) * (R + Ri) / 2, HB / 2, Math.sin(a) * (R + Ri) / 2); b.rotation.y = -a; b.userData.noColl = 1 }   // čelá pri dverách
    { const a = ad + Math.PI * .8, x = Math.cos(a) * (Ri - .25), z = Math.sin(a) * (Ri - .25), k = add(g, new THREE.BoxGeometry(.42, .38, .36), M({ color: 0x2a2a2a, roughness: .4, metalness: .4 }), x, 1.12 + .19, z); k.rotation.y = -a; k.userData.noColl = 1;
      const f = add(g, new THREE.BoxGeometry(.06, .16, .3), M({ color: 0xa82a22, roughness: .4 }), x + Math.cos(a) * .2, 1.12 + .26, z + Math.sin(a) * .2); f.rotation.y = -a; f.userData.noColl = 1 }   // kávovar (foto)
    // kolízia: 18 neviditeľných kvádrov pozdĺž pultu (x = radiálne, z = tangenta) + 1 v otvore dverí (vozík sa dnu nezmestí)
    const box = (as, al) => { const am = as + al / 2, len = 2 * R * Math.sin(al / 2) + .06, m = new THREE.Mesh(new THREE.BoxGeometry(R - Ri + .1, HB + .06, len), mHid);
      m.position.set(Math.cos(am) * (R + Ri) / 2, (HB + .06) / 2, Math.sin(am) * (R + Ri) / 2); m.rotation.y = -am; m.userData.noBall = 1; g.add(m) };
    for (let k = 0; k < 18; k++) box(a0 + aL * k / 18, aL / 18); box(ad - GAP / 2, GAP);
    // dvierka z latiek (pánt pri a0, otvárajú sa von) + zdvíhacia doska pultu nad nimi (pánt pri druhom okraji otvoru, zdvihne sa nahor)
    const ga = ad - GAP / 2 + .01, gl = GAP - .02, hA = ga + gl, hx = Math.cos(hA) * R, hz = Math.sin(hA) * R, DH = HB - PL - .08;
    const dsh = new THREE.Shape(); dsh.absarc(0, 0, R, ga, hA, false); dsh.absarc(0, 0, R - .05, hA, ga, true);
    const dg = new THREE.ExtrudeGeometry(dsh, { depth: DH, bevelEnabled: false, curveSegments: 8 }); dg.rotateX(Math.PI / 2); dg.translate(-hx, DH, -hz);
    { const uv = dg.attributes.uv, P = dg.attributes.position; for (let q = 0; q < uv.count; q++) uv.setXY(q, Math.atan2(P.getZ(q) + hz, P.getX(q) + hx) / (Math.PI * 2), P.getY(q) / (HB - PL)) }   // latky ako na stene
    const dP = new THREE.Group(); dP.position.set(hx, PL, hz); g.add(dP);
    const dm = new THREE.Mesh(dg, mSlat); dm.castShadow = true; dm.userData.noColl = 1; dm.userData.noBall = 1; dP.add(dm);
    const fP = new THREE.Group(); fP.rotation.order = "YXZ"; fP.position.set(Math.cos(ga) * (R + Ri) / 2, HB, Math.sin(ga) * (R + Ri) / 2); fP.rotation.y = -ga; g.add(fP);
    const fw = 2 * R * Math.sin(gl / 2), fm = new THREE.Mesh(new THREE.BoxGeometry(R - Ri + .16, .06, fw), mTopD); fm.geometry.translate(.02, .03, fw / 2); fm.castShadow = true; fm.userData.noColl = 1; fm.userData.noBall = 1; fP.add(fm);
    const mid = new THREE.Vector3(Math.cos(ad) * R - hx, 0, Math.sin(ad) * R - hz).applyAxisAngle(new THREE.Vector3(0, 1, 0), .4), sgn = Math.hypot(mid.x + hx, mid.z + hz) > R ? 1 : -1;   // von = stred dverí sa vzdiali
    barDoors.push({ g, dP, fP, k: 0, man: null, sgn, c: new THREE.Vector3(Math.cos(ad) * (R + .8), .9, Math.sin(ad) * (R + .8)), meshes: [dm, fm], w: new THREE.Vector3() }) }
  C.umbrellas.forEach(([e, n, r], i) => { const g = grp(e, n, RU + Math.PI / 6), H0 = 3.75, rf = 3.0;
    const prof = []; for (let k = 0; k <= 10; k++) { const t = k / 10; prof.push(new THREE.Vector2(.75 + (rf - .75) * Math.pow(t, 2.4), H0 * t)) }
    add(g, new THREE.LatheGeometry(prof, 24), mFun, 0, 0, 0, true);
    const ring = [], N = 12; for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2, tip = k % 2 === 0, rr = tip ? r : r * .72; ring.push([Math.cos(t) * rr, tip ? H0 + .4 : H0 + .12, Math.sin(t) * rr]) }
    const top = [], bot = [], rim = [];
    for (let k = 0; k < N; k++) { const A = ring[k], B = ring[(k + 1) % N], c = [0, H0 - .05, 0];
      top.push(...c, ...A, ...B); bot.push(c[0], c[1] - .08, c[2], A[0], A[1] - .08, A[2], B[0], B[1] - .08, B[2]);
      rim.push(...A, ...B, B[0], B[1] - .28, B[2], ...A, B[0], B[1] - .28, B[2], A[0], A[1] - .28, A[2]) }
    for (const [arr, mat] of [[top, mBlk], [bot, mOch], [rim, mBlk]]) { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); gg.computeVertexNormals(); add(g, gg, mat, 0, 0, 0, true) }
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2, rb = add(g, new THREE.BoxGeometry(r - 1, .22, .16), mBlk, Math.cos(t) * (r + 1) / 2, H0 - .02, Math.sin(t) * (r + 1) / 2); rb.rotation.y = -t; rb.rotation.z = .08 }
    add(g, new THREE.CylinderGeometry(.09, .12, 3.2, 8), mSteel, 0, H0 + 1.5, 0);
    const L = []; for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2; L.push(0, H0 + 3, 0, Math.cos(t) * r * .7, H0 + .25, Math.sin(t) * r * .7) }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, mCable));
    if (i === (C.bar ?? 0)) bar(g) });
  // oblúkové prístrešky na vozíky (foto 2, 7, 8): tmavé zahnuté rebrá, béžová plachta, otvorené k ihrisku; dĺžka s pozdĺž hlavného krídla
  // (mHid je definovaný vyššie pri bare)
  const mMem = M({ color: 0xe7c98c, roughness: .9, side: THREE.DoubleSide });
  const hood = (D, Hh) => { const P = []; for (let k = 0; k <= 12; k++) { const t = k / 12, ang2 = t * Math.PI / 2; P.push([D / 2 - D * (1 - Math.cos(ang2)) * .95, 1.7 + (Hh - 1.7) * Math.sin(ang2)]) } P.unshift([D / 2, 0]); return P };
  function shelter(g, len, D = 3.4, Hh = 3.0) { const P = hood(D, Hh), bays = Math.max(1, Math.round(len / 2.4)), arr = [];
    for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1]; arr.push(x0, y0, -len / 2, x1, y1, -len / 2, x1, y1, len / 2, x0, y0, -len / 2, x1, y1, len / 2, x0, y0, len / 2) }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); gg.computeVertexNormals(); add(g, gg, mMem, 0, 0, 0, true).userData.noColl = 1;
    const curve = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x + .03, y + .05, 0))), rg = new THREE.TubeGeometry(curve, 16, .09, 5, false);
    for (let b = 0; b <= bays; b++) add(g, rg, mBlk, 0, 0, -len / 2 + b * len / bays).userData.noColl = 1;
    add(g, new THREE.BoxGeometry(.5, .1, len + .3), mBlk, P[P.length - 1][0] + .2, Hh + .02, 0).userData.noColl = 1;
    // v487 (Martin: „už sa tam nedá zaparkovať“): vozík narazí len do zadnej steny, otvorenou stranou a bokmi pod strechu vojde (neviditeľný kváder)
    const wb = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.7, len + .2), mHid); wb.position.set(D / 2 + .05, .85, 0); wb.userData.cartWall = 1; g.add(wb) }
  // [e, n, šírka, rot]: rot=1 → otvor k hríbom/terase, rot=2 → opačne; dvojice stoja chrbtami k sebe (Martin 25.11.); každý prístrešok 2 rebrá-polia ≈ 2 vozíky
  // golfové vozíky (Martin 25.11.): biele, strecha na 4 stĺpikoch, prídou čelom von z prístrešku; zopár miest voľných
  // v306: model vozíka je spoločný s prenájmom vozíka (cartModel nižšie); parkované vozíky sa vracajú v carts (klik = ponuka prenájmu)
  const carts = [];
  const cart = (g, x, z) => { const c = cartModel(THREE, { num: carts.length + 1 }); c.position.set(x, 0, z); g.add(c); carts.push(c) };
  (C.pergolas || []).forEach(([e, n, s, r], i) => { const g = grp(e, n, RU + (r === 1 ? Math.PI / 2 : r === 2 ? -Math.PI / 2 : 0)); shelter(g, s);
    for (const k of [0, 1]) if ((i * 2 + k) % 5 !== 3) cart(g, .1, (k ? 1 : -1) * s / 4) });
  // presklený obchod / pro shop – v519 (Martin 22.12., detailná fotka od terasy + letecká snímka): dva dlhé oblúkové prístrešky chrbtami k sebe rovnobežne s u,
  // každý 6 lepených drevených rebier (5 polí) s okrovou plachtou. Pod prvým (vyložený k vchodu, −v) stojí sklenená predajňa v 3 stredných poliach – 3 veľké tabule
  // na dlhej strane, 2 na čele; krajné polia a druhý prístrešok (k parkovisku, +v) sú otvorené. Medzi nimi 2 oceľové stožiare so vzperami.
  // Lokálne: x = u, z = −v; w = vzdialenosť od chrbta prístrešku von. C.shop = [e, n, dĺžka]
  if (C.shop) { const [e, n, s] = C.shop, g = grp(e, n), bay = s / 5, X = bay * 1.5, WG = 3.3, YB = .28, YT = 2.4, YH = 2.84;
    const mRib = M({ color: 0x54392a, roughness: .6 }), mFrm = M({ color: 0x35261d, roughness: .6 }), mTube = M({ color: 0xe4e3dc, roughness: .45 }), mBin = M({ color: 0x94734c }), mBeam = M({ color: 0x5e4230, roughness: .7 });
    const mCloth = M({ color: 0xe9c886, roughness: .9, side: THREE.DoubleSide, emissive: 0xc98a3a, emissiveIntensity: .22 });   // plachta presvitá – zospodu nesmie byť tmavá
    const parts = [], tmp = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0);
    const put = (geo, m, x = 0, y = 0, z = 0, ry = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(0, ry, 0); tmp.updateMatrix(); parts.push({ g: geo, m, M: tmp.matrix.clone() }) };
    const box = (m, w, h, d, x, y, z, ry) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z, ry);
    const rod = (m, r, a, b) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
      parts.push({ g: new THREE.CylinderGeometry(r, r, L, 6), m, M: new THREE.Matrix4().compose(A.addScaledVector(d, L / 2), q, new THREE.Vector3(1, 1, 1)) }) };
    // profil rebra [w, y]: takmer zvislá noha, oblúk, mierne klesajúca konzola; vnútorná hrana = odsadenie o výšku rebra (ku koncu sa zužuje)
    const crv = new THREE.CatmullRomCurve3([[.15, -.3], [.2, .7], [.33, 1.55], [.6, 2.3], [1.08, 2.92], [1.8, 3.27], [2.6, 3.35], [3.4, 3.25], [4.15, 3.03]].map(([w, y]) => new THREE.Vector3(w, y, 0)));
    const N = 28, out = [], inn = [], mid = [];
    for (let k = 0; k <= N; k++) { const t = k / N, q = crv.getPoint(t), d = crv.getTangent(t), h = .32 - .1 * t; out.push([q.x, q.y]); inn.push([q.x + d.y * h, q.y - d.x * h]); mid.push([q.x + d.y * .1, q.y - d.x * .1]) }
    const ribS = new THREE.Shape([...out, ...inn.slice().reverse()].map(([w, y]) => new THREE.Vector2(w, y)));
    const near = (L, y) => L.find(q => q[1] >= y) || L[L.length - 1];
    for (const sg of [1, -1]) {                                              // 1 = prístrešok nad predajňou (−v), −1 = otvorený (+v)
      const cl = [];
      for (let b = 0; b <= 5; b++) { const x = -s / 2 + b * bay, rg = new THREE.ExtrudeGeometry(ribS, { depth: .14, bevelEnabled: false }); rg.translate(0, 0, -.07); put(rg, mRib, x, 0, 0, -sg * Math.PI / 2) }
      for (let k = 0; k < N; k++) { const [w0, y0] = mid[k], [w1, y1] = mid[k + 1]; if (y1 < .4) continue; const z0 = w0 * sg, z1 = w1 * sg; cl.push(-s / 2, y0, z0, -s / 2, y1, z1, s / 2, y1, z1, -s / 2, y0, z0, s / 2, y1, z1, s / 2, y0, z0) }
      const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(cl, 3)); cg.computeVertexNormals(); add(g, cg, mCloth, 0, 0, 0, true).userData.noColl = 1;
      for (const [w, y] of [near(inn, .42), near(inn, 1.6), inn[17], inn[N - 2]]) box(mRib, s, .1, .1, 0, y + .06, w * sg);       // pozdĺžne priečky medzi rebrami
      for (let b = 0; b < 5; b++) { const x0 = -s / 2 + b * bay + .1, x1 = x0 + bay - .2, A = near(inn, .5), B = near(inn, 1.6), D = inn[14];     // zavetrovacie lanká do X
        for (const [p, q] of [[A, B], [B, D]]) { rod(mSteel, .008, [x0, p[1], p[0] * sg], [x1, q[1], q[0] * sg]); rod(mSteel, .008, [x1, p[1], p[0] * sg], [x0, q[1], q[0] * sg]) } } }
    // stožiare v medzere medzi prístreškami a rúrkové vzpery na rebrá
    for (const x of [-X, X]) { put(new THREE.CylinderGeometry(.13, .13, 4.5, 14), mTube, x, 1.95, 0);
      for (const sg of [1, -1]) for (const dx of [-bay, bay]) rod(mTube, .035, [x, 4.0, 0], [x + dx * .98, 3.36, 2.5 * sg]) }
    // rám predajne: sokel, stĺpiky, vysoký drevený veniec
    box(mFrm, 2 * X + .1, YB + .3, .14, 0, (YB - .3) / 2, WG); box(mBeam, 2 * X + .16, YH - YT, .16, 0, (YH + YT) / 2, WG);
    for (let k = 0; k <= 3; k++) box(mFrm, k % 3 ? .12 : .18, YH - YB, .18, -X + k * bay, (YH + YB) / 2, WG);
    for (const x of [-X, X]) { const w0 = .5, wb = near(inn, YT)[0] + .1, wm = 1.95;
      box(mFrm, .14, YB + .3, WG - w0, x, (YB - .3) / 2, (WG + w0) / 2); box(mFrm, .15, YH - YT, WG - wb, x, (YH + YT) / 2, (WG + wb) / 2); box(mFrm, .12, YT - YB, .12, x, (YT + YB) / 2, wm);
      const o = x + Math.sign(x) * .12; rod(mSteel, .014, [o, YH - .2, WG - .16], [o, YB - .02, wm + .12]);                               // tiahla so strieborným terčom
      rod(mSteel, .014, [x * .97, YH - .2, WG + .12], [x / 3, YB - .02, WG + .12]);
      for (const [px, py, pz] of [[o, YH - .2, WG - .16], [o, YB - .02, wm + .12], [x * .97, YH - .2, WG + .12], [x / 3, YB - .02, WG + .12]]) put(new THREE.SphereGeometry(.05, 8, 6), mSteel, px, py, pz) }
    // sklo: odraz oblohy, stromov a trávnika (ako na fotke), cez čelo lepšie vidno dnu
    const reflTex = cv(512, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(150,185,215,.75)"); gr.addColorStop(.42, "rgba(205,220,226,.7)"); c.fillStyle = gr; c.fillRect(0, 0, w, h * .6);
      for (let i = 0; i < 260; i++) { const x = Math.random() * w, k = .5 + .5 * Math.sin(x / 31) * Math.sin(x / 83 + 1); c.fillStyle = `rgba(${38 + Math.random() * 30 | 0},${58 + Math.random() * 36 | 0},${30 + Math.random() * 18 | 0},.6)`; c.beginPath(); c.arc(x, h * (.6 - Math.random() * (.08 + .24 * k)), 5 + Math.random() * 9, 0, 7); c.fill() }
      const g2 = c.createLinearGradient(0, h * .6, 0, h); g2.addColorStop(0, "rgba(78,104,40,.75)"); g2.addColorStop(1, "rgba(92,128,44,.55)"); c.clearRect(0, h * .6, w, h * .4); c.fillStyle = g2; c.fillRect(0, h * .6, w, h * .4) });
    const mGl = o => new THREE.MeshStandardMaterial({ map: reflTex, transparent: true, opacity: o, roughness: .12, metalness: .1, depthWrite: false });
    const glass = (geo, m, x, y, z, ry) => { const q = add(g, geo, m, x, y, z, true); q.rotation.y = ry; q.castShadow = false; q.userData.noColl = 1 };
    glass(new THREE.PlaneGeometry(2 * X, YT - YB), mGl(.95), 0, (YT + YB) / 2, WG, 0);
    const es = new THREE.Shape([[WG, YB], [WG, YT], ...inn.filter(q => q[1] > YB && q[1] < YT).reverse(), [near(inn, YB)[0], YB]].map(([w, y]) => new THREE.Vector2(w, y))), mE = mGl(.42);
    for (const sx of [1, -1]) { const eg = new THREE.ShapeGeometry(es), Q = eg.attributes.position, U = eg.attributes.uv; for (let i = 0; i < Q.count; i++) { U.setXY(i, Q.getX(i) / 5, (Q.getY(i) - YB) / (YT - YB)) }
      eg.rotateY(-Math.PI / 2); if (sx > 0) { const I = eg.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t } eg.computeVertexNormals() }   // čelá smerujú von
      glass(eg, mE, sx * X, 0, 0, 0) }
    // vnútro: podlaha, police so šiltovkami, vešiaky s oblečením, drevený stojan (stolička s tabuľou) v rohu
    const ip = parts.length, mFl = M({ color: 0x9a7a55 }), mShelf = M({ color: 0xb98a52 }), cols = [0xf2f2ee, 0xf2f2ee, 0xc8392e, 0x2b3038, 0x8a8f94, 0xf08a2a].map(c => M({ color: c, roughness: .95 }));
    box(mFl, 2 * X - .1, .3, WG - .6, 0, YB - .17, (WG + .5) / 2);
    box(mShelf, 2 * X - .5, .06, .45, 0, 1.75, 1.0); box(mShelf, 2 * X - .5, .5, .5, 0, YB + .22, 1.0);
    for (let k = 0; k < 13; k++) put(new THREE.SphereGeometry(.11, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), cols[k * 5 % 6], -X + .5 + k * (2 * X - 1) / 12, 1.78, 1.0);
    const shirts = (x0, x1, z0, z1, n) => { rod(mSteel, .015, [x0, 1.62, z0], [x1, 1.62, z1]); const ry = Math.atan2(-(z1 - z0), x1 - x0);
      for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, m = cols[(k * 7 + n) % 11 % 6]; box(m, .05, .68, .4, x, 1.2, z, ry + .15 * Math.sin(k * 3)); box(m, .05, .2, .66, x, 1.44, z, ry + .15 * Math.sin(k * 3)) } };
    for (const sx of [1, -1]) shirts(sx * (X - .45), sx * (X - .45), 1.0, 2.0, 8); shirts(-1.5, 1.5, 1.45, 1.45, 18);
    for (const dz of [-.2, .2]) { rod(mShelf, .025, [X - .35, YB, 2.75 + dz], [X - .5, 1.75, 2.75 + dz * .3]); rod(mShelf, .025, [X - .75, YB, 2.75 + dz], [X - .5, 1.75, 2.75 + dz * .3]) } box(mShelf, .04, .75, .5, X - .42, 1.3, 2.75);
    const inner = parts.splice(ip);
    // biele kamienky okolo sokla a pri nohách druhého prístrešku
    const pebTex = cv(128, 128, (c, w, h) => { c.fillStyle = "#bdb9ae"; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const l = 82 + Math.random() * 16 | 0; c.fillStyle = `hsl(42,14%,${l}%)`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 3, 2 + Math.random() * 2, Math.random() * 3, 0, 7); c.fill() } });
    const mPeb = M({ map: pebTex, roughness: 1 });
    const peb = (x0, x1, z0, z1) => { const pg = new THREE.BoxGeometry(x1 - x0, .4, z1 - z0), P = pg.attributes.position, U = pg.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / .9, P.getZ(i) / .9); const q = add(g, pg, mPeb, (x0 + x1) / 2, -.16, (z0 + z1) / 2); q.castShadow = false; q.userData.noColl = 1 };
    peb(-X - .4, X + .4, WG, WG + .4); for (const sx of [1, -1]) peb(Math.min(sx * X, sx * (X + .4)), Math.max(sx * X, sx * (X + .4)), .6, WG); peb(-s / 2 - .3, s / 2 + .3, -.6, .6);
    // informačná tabuľa so strieškou pri otvorenom prístrešku a dva drevené koše
    for (const dx of [-.75, .75]) box(mFrm, .1, 2.3, .1, 4 + dx, .95, -3.05); box(mBeam, 1.5, 1.15, .07, 4, 1.42, -3.05); box(mFrm, 1.85, .07, .4, 4, 2.12, -3.05);
    for (let k = 0; k < 9; k++) box(mFrm, 1.4, .012, .09, 4, .93 + k * .125, -3.05);
    for (const x of [3.6, 4.4]) { box(mShelf, .46, .72, .46, x, .46, -6.1); for (let k = 0; k < 5; k++) for (const [dx, dz] of [[k * .11 - .22, .24], [k * .11 - .22, -.24], [.24, k * .11 - .22], [-.24, k * .11 - .22]]) box(mBin, dz === .24 || dz === -.24 ? .07 : .025, .8, dz === .24 || dz === -.24 ? .025 : .07, x + dx, .48, -6.1 + dz) }
    for (const m of mergeParts(THREE, parts)) { m.receiveShadow = true; m.userData.noColl = 1; g.add(m); hits.push(m) }
    for (const m of mergeParts(THREE, inner)) { m.castShadow = false; m.userData.noColl = 1; m.userData.noBall = 1; g.add(m) }
    // kolízie vozíka: predajňa, chrbty prístreškov a tabuľa (neviditeľné kvádre); loptička naráža do skutočných dielov
    for (const [w, h, d, x, z] of [[2 * X + .2, 2.4, WG - .1, 0, (WG + .2) / 2], [s + .1, 1.7, .9, 0, 0], [1.6, 2, .2, 4, -3.05], [1.3, .85, .5, 4, -6.1]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mHid); q.position.set(x, h / 2, z); q.userData.noBall = 1; g.add(q) } }
  // hlavný vstup (street view): kamenný oblúk okolo presklených dverí v strede SZ fasády, schodík; C.door = v (m od W rohu)
  if (C.door != null) { const g = new THREE.Group(); g.position.copy(P3(0, C.door, 0)); g.rotation.y = RU; G.add(g);
    const W2 = 1.75, Hs = 2.6, out = new THREE.Shape(); out.moveTo(-W2 - .35, 0); out.lineTo(-W2 - .35, Hs); out.absarc(0, Hs, W2 + .35, Math.PI, 0, true); out.lineTo(W2 + .35, 0); out.lineTo(-W2 - .35, 0);
    const hole = new THREE.Path(); hole.moveTo(-W2, 0); hole.lineTo(-W2, Hs); hole.absarc(0, Hs, W2, Math.PI, 0, true); hole.lineTo(W2, 0); hole.lineTo(-W2, 0); out.holes.push(hole);
    const fg = new THREE.ExtrudeGeometry(out, { depth: .25, bevelEnabled: false }); fg.rotateY(Math.PI / 2); add(g, fg, M({ color: 0xd9c9a0, roughness: .9 }), -.2, 0, 0, true);
    const gs = new THREE.Shape(); gs.moveTo(-W2, 0); gs.lineTo(-W2, Hs); gs.absarc(0, Hs, W2, Math.PI, 0, true); gs.lineTo(W2, 0); gs.lineTo(-W2, 0);
    const gg = new THREE.ShapeGeometry(gs, 16); gg.rotateY(Math.PI / 2); add(g, gg, M({ color: 0x3c4c55, roughness: .2, metalness: .3, side: THREE.DoubleSide }), -.06, 0, 0);
    for (const [z, y, w, h] of [[0, 1.2, .08, 2.4], [-.6, 1.2, .07, 2.4], [.6, 1.2, .07, 2.4], [0, 2.42, 1.3, .07], [0, Hs + .55, 2 * W2, .07]]) add(g, new THREE.BoxGeometry(.05, h, w), mWhite, -.1, y, z);
    add(g, new THREE.BoxGeometry(1.4, .16, 4.4), M({ color: 0xd6ccb5, roughness: .95 }), -.7, .08, 0) }
  // v514 (Martin 22.12.: chodník od parkoviska končil v stene južného krídla): bočný vchod – kamenné ostenie, hnedé dvere s presklením, schodík.
  // C.sideDoors = [[u, v], ...] lokálne metre na stene (v = 0 → južná stena krídla, dvere smerom von = −v)
  for (const [a, b] of C.sideDoors || []) { const g = new THREE.Group(); g.position.copy(P3(a, b, 0)); g.rotation.y = ang(...at(a, b), v[0], v[1]); G.add(g);
    const Wd = 1.3, Hd = 2.45, fr = .22, mStone = M({ color: 0xd9c9a0, roughness: .9 }), mLeaf = M({ color: 0x5a3a24, roughness: .7 });
    add(g, new THREE.BoxGeometry(.12, Hd + fr, Wd + 2 * fr), mStone, -.04, (Hd + fr) / 2, 0);                       // ostenie
    add(g, new THREE.BoxGeometry(.14, .2, Wd + 2 * fr + .3), mStone, -.06, Hd + fr + .1, 0);                          // nadpražie (rímsa)
    add(g, new THREE.BoxGeometry(.06, Hd, Wd), mLeaf, -.1, Hd / 2, 0);                                                // dvere (2 krídla)
    for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(.03, Hd * .42, Wd / 2 - .26), M({ color: 0x3c4c55, roughness: .2, metalness: .3 }), -.14, Hd * .66, s * Wd / 4);   // presklenie
    add(g, new THREE.BoxGeometry(.03, Hd, .04), M({ color: 0x2e1d12 }), -.14, Hd / 2, 0);                            // škára medzi krídlami
    for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(.05, .04, .18), M({ color: 0xc9b06a, metalness: .7, roughness: .3 }), -.17, 1.05, s * .12);   // kľučky
    add(g, new THREE.BoxGeometry(.9, .16, Wd + 1.0), M({ color: 0xd6ccb5, roughness: .95 }), -.45, .08, 0) }       // schodík
  // kamenná studňa (foto 2)
  // v489: otvor zakrytý kovovou mrežou (Martin 21.12.) – tmavá šachta + rám + mriežka 1 InstancedMesh (2 draw cally navyše)
  if (C.well) { const g = grp(...C.well); add(g, new THREE.CylinderGeometry(.85, .9, .7, 14), M({ color: 0x9a948a, roughness: 1 }), 0, .35, 0);
    add(g, new THREE.CylinderGeometry(.62, .62, .02, 14), M({ color: 0x0d0c0b, roughness: 1 }), 0, .705, 0);
    const mIron = M({ color: 0x4a4e54, roughness: .5, metalness: .6 }), R = .6, S = .11, W = .022, H = .025, Y = .73;
    const ring = add(g, new THREE.TorusGeometry(R, .028, 4, 20), mIron, 0, Y, 0); ring.rotation.x = Math.PI / 2;
    const offs = []; for (let x = -R + S / 2; x < R; x += S) offs.push(x);
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, H, W), mIron, offs.length * 2), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
    let k = 0; for (const rot of [0, Math.PI / 2]) { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot); for (const o of offs) { const len = 2 * Math.sqrt(Math.max(0, R * R - o * o));
      p3.set(rot ? o : 0, Y + (rot ? H * .5 : 0), rot ? 0 : o); sc.set(len, 1, 1); bars.setMatrixAt(k++, mt.compose(p3, q, sc)) } }
    bars.castShadow = bars.receiveShadow = true; g.add(bars) }
  // menšie budovy (Garden room a sála): krémová omietka, oblúkové okná/dvere na dlhých stranách (foto 4, 6), tmavohnedá sedlová strecha
  const archTex = cv(128, 128, (g, w, h) => { g.fillStyle = "#f1e2b4"; g.fillRect(0, 0, w, h); g.fillStyle = "#e2d4a8"; g.fillRect(0, h - 8, w, 8);
    g.fillStyle = "#fbf6ea"; g.beginPath(); g.moveTo(36, h - 8); g.lineTo(36, 52); g.arc(64, 52, 28, Math.PI, 0); g.lineTo(92, h - 8); g.fill();
    g.fillStyle = "#5b2f1e"; g.beginPath(); g.moveTo(41, h - 8); g.lineTo(41, 54); g.arc(64, 54, 23, Math.PI, 0); g.lineTo(87, h - 8); g.fill();
    g.fillStyle = "#3b4c55"; g.beginPath(); g.moveTo(45, h - 10); g.lineTo(45, 55); g.arc(64, 55, 19, Math.PI, 0); g.lineTo(83, h - 10); g.fill();
    g.fillStyle = "#5b2f1e"; g.fillRect(62, 34, 4, h - 44); for (const y of [56, 78, 100]) g.fillRect(45, y, 38, 2) });
  const mShedEnd = M({ color: 0xf1e2b4 }), mShedRoof = M({ color: 0x4a4340, roughness: .9 });
  for (const S of C.sheds || []) { const [e, n] = S.c, p = pos(e, n, ground(e, n)), eh = 3.6, rh = 2.8, R = ang(e, n, Math.cos(S.a), Math.sin(S.a));
    const bg = new THREE.BoxGeometry(S.L, eh, S.W), uvA = bg.attributes.uv, nw = Math.max(2, Math.round(S.L / 5));
    for (let i = 16; i < 24; i++) uvA.setX(i, uvA.getX(i) * nw);
    const tx = archTex.clone(); tx.needsUpdate = true; const mA = M({ map: tx });
    const body = new THREE.Mesh(bg, [mShedEnd, mShedEnd, mShedEnd, mShedEnd, mA, mA]); body.position.set(p.x, p.y + eh / 2, p.z); body.rotation.y = R; body.castShadow = body.receiveShadow = true; G.add(body); hits.push(body);
    const sh = new THREE.Shape([new THREE.Vector2(-S.W / 2 - .5, 0), new THREE.Vector2(S.W / 2 + .5, 0), new THREE.Vector2(0, rh)]);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: S.L + .6, bevelEnabled: false }); rg.translate(0, 0, -(S.L + .6) / 2); rg.rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(rg, mShedRoof); roof.position.set(p.x, p.y + eh, p.z); roof.rotation.y = R; roof.castShadow = true; G.add(roof) }
  G.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow || false } });
  const center = at(C.wing / 2, C.L / 2);
  // v491: dvere baru – tick(body[]) každý snímok (kamera / vozík bližšie ako 5 m = otvoriť), toggle(obj) po kliku na dvere/dosku
  const barApi = { meshes: barDoors.flatMap(D => D.meshes),
    toggle(o) { for (const D of barDoors) if (D.meshes.includes(o)) { D.man = D.k > .5 ? 0 : 1; D.manT = performance.now(); return true } return false },
    tick(pts) { const t = performance.now(), dt = Math.min(.1, (t - (barApi.t0 || t)) / 1000); barApi.t0 = t;
      for (const D of barDoors) { D.g.localToWorld(D.w.copy(D.c)); let near = false; for (const p of pts || []) if (p && p.distanceTo(D.w) < 5) near = true;
        if (D.man != null && t - D.manT > 12000) D.man = null;   // ručné otvorenie/zatvorenie platí 12 s, potom znova podľa blízkosti
        const want = D.man != null ? D.man : near ? 1 : 0; if (Math.abs(want - D.k) < 1e-4) continue;
        D.k = want > D.k ? Math.min(want, D.k + dt / 1.2) : Math.max(want, D.k - dt / 1.2);
        const f = Math.min(1, D.k * 2), d = Math.max(0, (D.k - .3) / .7), ez = x => x * x * (3 - 2 * x);
        D.fP.rotation.x = -ez(f) * 1.62; D.dP.rotation.y = D.sgn * ez(d) * 1.7 } } };
  return { group: G, hits, carts, chairs, center, top: base + E + H, bar: barDoors.length ? barApi : null };
}

// golfový vozík: v311 podľa fotky skutočného vozíka z ihriska (Club Car, Martin 9.12.) – biela karoséria aj sedadlá, sivé nárazníky a prahy,
// tmavé stĺpiky, biele disky. Predtým (v307) tyrkysový návrh. Pôvodný popis:
// strieborné stĺpiky, predné sklo, kolesá so striebornými diskami; prenajatý má vzadu nosič s dvoma bagmi a palicami.
// Dĺžka pozdĺž x, predok k -x, zem y=0. Diely sa zlúčia podľa materiálu (málo kresliacich volaní – 16 parkovaných vozíkov na iPhone).
// userData.front = otočné uzly predných kolies (len pri o.steer).
let CMAT = null;
function mergeParts(THREE, parts) {
  const by = new Map();
  for (const { g, m, M } of parts) { let L = by.get(m); if (!L) by.set(m, L = []); const q = (g.index ? g.toNonIndexed() : g.clone()); q.applyMatrix4(M); L.push(q); g.dispose() }
  const out = [];
  for (const [m, L] of by) { let n = 0; for (const q of L) n += q.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const q of L) { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; q.dispose() }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; out.push(mesh) }
  return out;
}
// v454: textúry štítku „Club Car“ a oválu s číslom (čierne, zlaté písmo), jedna na text
const DEC = {};
function decal(THREE, t) { if (DEC[t] && DEC[t].T === THREE) return DEC[t].m;
  const cc = t === "cc", cv = document.createElement("canvas"); cv.width = cc ? 256 : 128; cv.height = cc ? 52 : 84; const x = cv.getContext("2d"), W = cv.width, H = cv.height;
  x.fillStyle = "#16181b"; if (cc) { x.fillRect(0, 0, W, H); x.strokeStyle = "#b8964a"; x.lineWidth = 3; x.strokeRect(3, 3, W - 6, H - 6) } else { x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 2, H / 2 - 2, 0, 0, 7); x.fill(); x.strokeStyle = "#e8e4d8"; x.lineWidth = 3; x.stroke() }
  x.fillStyle = "#d8b864"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = cc ? "600 32px Georgia, serif" : "bold 52px Arial, sans-serif"; x.fillText(cc ? "Club Car" : t, W / 2, H / 2 + 2);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace || tx.colorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: tx, roughness: .45, transparent: !cc, alphaTest: cc ? 0 : .5, polygonOffset: true, polygonOffsetFactor: -2 }); DEC[t] = { T: THREE, m }; return m }
export function cartModel(THREE, o = {}) {
  if (!CMAT || CMAT.T !== THREE) { const M = c => new THREE.MeshStandardMaterial(Object.assign({ roughness: .55 }, c));
    CMAT = { T: THREE, cream: M({ color: 0xf1f0ea, roughness: .4 }), teal: M({ color: 0xf4f3ee, roughness: .3, metalness: .05 }), dark: M({ color: 0x2b2d2f, roughness: .8 }), grey: M({ color: 0x55595d, roughness: .7 }),
      seat: M({ color: 0xe6dfcd, roughness: .75 }), seatD: M({ color: 0x8a8e92, roughness: .7 }), silver: M({ color: 0x2f3134, metalness: .3, roughness: .5 }), rim: M({ color: 0xd4d6d8, metalness: .45, roughness: .35 }), steel: M({ color: 0xc9cdd2, metalness: .7, roughness: .3 }), tyre: M({ color: 0x1b1b1b, roughness: .9 }),
      bagA: M({ color: 0x6b3a2a, roughness: .6 }), bagB: M({ color: 0xe8e2d0, roughness: .5 }), bagT: M({ color: 0x3f6f7a, roughness: .5 }),
      blk: M({ color: 0x232527, roughness: .75 }), mat: M({ color: 0x1c1d1e, roughness: .95 }), gold: M({ color: 0xb8964a, roughness: .4, metalness: .5 }), roofU: M({ color: 0xdedcd5, roughness: .6 }),
      glass: new THREE.MeshLambertMaterial({ color: 0xa89c8c, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff4d0 }), iron: M({ color: 0xd9dde2, metalness: .8, roughness: .25 }), cover: [M({ color: 0x1d2f55, roughness: .9 }), M({ color: 0x9b2c2c, roughness: .9 })] } }
  if (o.num == null && o.rental) o = Object.assign({ num: 10 }, o);
  const K = CMAT, c = new THREE.Group(), parts = [], tmp = new THREE.Object3D();
  const put = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); parts.push({ g, m, M: tmp.matrix.clone() }) };
  const box = (m, x0, x1, y0, y1, w, z = 0) => put(new THREE.BoxGeometry(x1 - x0, y1 - y0, w), m, (x0 + x1) / 2, (y0 + y1) / 2, z);
  const rod = (m, a, b, r = .022) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); tmp.position.copy(A).add(B).multiplyScalar(.5); tmp.quaternion.copy(q); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); parts.push({ g, m, M: tmp.matrix.clone() }) };
  const side = (shape, m, w, bev = .035) => { const g = new THREE.ExtrudeGeometry(shape, { depth: w - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(w - 2 * bev) / 2); put(g, m, 0, 0, 0) };
  const R = .27, WF = -.78, WR = .8, BW = 1.16, SZ = BW / 2 + .004;
  // v454 (Martin 19.12., fotky vozíkov Apex = Club Car Precedent): biela karoséria, čierny obvodový nárazník + mriežka, čierne lemy blatníkov a prahy,
  // zlatá linka a čierny ovál s číslom na boku, béžové sedadlo s dvoma vypuklinami operadla, čierne madlá (D) po stranách, hrubé čierne zadné stĺpiky
  // z čierneho krytu za operadlom, dymové sklo, biela strecha s rebrami zospodu, strieborné disky s 5 otvormi, štítok „Club Car“ na kapote, bez svetiel
  // podvozok a podlaha (čierna gumená rohož)
  box(K.dark, -.95, 1.05, .2, .34, 1.0); box(K.mat, -.55, .1, .34, .4, 1.06);
  // predná biela kapota s oblúkom kolesa
  { const s = new THREE.Shape(); s.moveTo(-1.2, .33); s.lineTo(-1.24, .62); s.quadraticCurveTo(-1.22, .84, -1.0, .88); s.lineTo(-.6, .9); s.lineTo(-.5, .62); s.lineTo(-.46, .33); s.lineTo(WF + R + .08, .33);
    s.absarc(WF, .27, R + .08, .2, Math.PI - .2, false); s.lineTo(-1.2, .33); side(s, K.teal, BW) }
  // čierny obvodový nárazník: profil okolo spodku kapoty (dopredu vypuklý), na bokoch pokračuje k podbehu kolesa; pod ním hranatý blok s mriežkou
  { const s = new THREE.Shape(); s.moveTo(-1.2, .3); s.lineTo(-1.33, .34); s.quadraticCurveTo(-1.36, .44, -1.31, .53); s.lineTo(-1.25, .55); s.lineTo(-1.25, .38); s.lineTo(-1.2, .3); side(s, K.blk, BW + .04, .02) }
  for (const z of [-1, 1]) { const g = new THREE.BoxGeometry(.2, .2, .05); put(g, K.blk, -1.18, .44, z * (SZ + .01)) }
  box(K.blk, -1.4, -1.26, .2, .37, .62); for (let i = 0; i < 4; i++) box(K.dark, -1.405, -1.39, .23 + i * .035, .245 + i * .035, .5);
  // čierny lem okolo zadnej hrany kapoty a palubná doska s držiakmi pohárov
  box(K.blk, -.64, -.54, .84, .93, BW + .02); box(K.blk, -.62, -.47, .62, .86, 1.0);
  for (const z of [-.18, .18]) put(new THREE.CylinderGeometry(.04, .04, .02, 10), K.dark, -.55, .87, z);
  // zadná biela karoséria pod sedadlom s oblúkom kolesa
  { const s = new THREE.Shape(); s.moveTo(-.46, .36); s.lineTo(-.46, .8); s.lineTo(1.18, .8); s.quadraticCurveTo(1.24, .8, 1.24, .7); s.lineTo(1.24, .36); s.lineTo(WR + R + .08, .36);
    s.absarc(WR, .27, R + .08, .2, Math.PI - .2, false); s.lineTo(-.46, .36); side(s, K.cream, BW) }
  // čierne lemy blatníkov (predné aj zadné) a prahy, zadný čierny nárazník cez celú zadnú stenu
  const flare = (x, y0) => { const s = new THREE.Shape(); s.absarc(x, .27, R + .14, Math.PI - .1, .1, true); s.absarc(x, .27, R + .07, .1, Math.PI - .1, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false, curveSegments: 14 }); for (const z of [-1, 1]) put(g.clone().translate(0, 0, -.035), K.blk, 0, 0, z * (SZ - .01)); g.dispose() };
  flare(WF); flare(WR);
  for (const z of [-1, 1]) box(K.blk, WF + R + .1, WR - R - .1, .3, .47, .07, z * (SZ - .01));
  box(K.blk, 1.2, 1.32, .3, .62, BW - .04);
  // zlatá linka po boku a čierny ovál s číslom vozíka
  for (const z of [-1, 1]) box(K.gold, -.44, 1.16, .735, .745, .006, z * (SZ + .002));
  // sedadlo: béžová lavica so zaobleným predkom, operadlo z dvoch vypuklín, čierny kryt za operadlom
  box(K.seat, .02, .6, .82, .97, 1.0); put(new THREE.CylinderGeometry(.075, .075, 1.0, 12), K.seat, .03, .895, 0, Math.PI / 2);
  for (const z of [-.25, .25]) put(new THREE.SphereGeometry(.26, 16, 12).scale(.3, .95, .98), K.seat, .64, 1.22, z, 0, 0, -.16);
  put(new THREE.BoxGeometry(.13, .28, .98), K.seat, .6, 1.04, 0, 0, 0, -.16);
  box(K.blk, .7, .82, .82, 1.32, 1.06);
  // čierne madlá v tvare D po stranách sedadla
  { const cv = new THREE.CatmullRomCurve3([[.56, .84], [.56, 1.06], [.46, 1.16], [.28, 1.13], [.1, 1.0], [-.02, .86]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    for (const z of [-.56, .56]) put(new THREE.TubeGeometry(cv, 20, .028, 6, false), K.blk, 0, 0, z) }
  // strecha: biela so zaoblenými rohmi, mierne klenutá, zospodu rebrá
  const rr = (L, Wd, r) => { const s = new THREE.Shape(), a = L / 2, b = Wd / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s };
  { const g = new THREE.ExtrudeGeometry(rr(1.96, 1.24, .22), { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); put(g, K.cream, 0, 1.93, 0);
    const g2 = new THREE.ExtrudeGeometry(rr(1.6, .96, .2), { depth: .04, bevelEnabled: true, bevelSize: .06, bevelThickness: .03, bevelSegments: 2, curveSegments: 6 }); g2.rotateX(-Math.PI / 2); put(g2, K.cream, 0, 2.0, 0) }
  for (const x of [-.6, -.2, .2, .6]) box(K.roofU, x - .04, x + .04, 1.9, 1.92, .96);
  // stĺpiky: predné tenké čierne (od kapoty), zadné hrubé čierne z krytu za operadlom – rovno hore, hore ohnuté dopredu
  for (const z of [-.5, .5]) { rod(K.silver, [-.58, .9, z], [-.82, 1.94, z], .024); rod(K.blk, [.78, 1.2, z], [.76, 1.72, z], .05); rod(K.blk, [.76, 1.72, z], [.66, 1.94, z], .05) }
  rod(K.silver, [-.66, 1.25, -.5], [-.66, 1.25, .5], .018);
  // volant
  rod(K.dark, [-.5, .85, -.27], [-.36, 1.22, -.27], .02);
  if (!o.steer) { const g = new THREE.TorusGeometry(.17, .025, 6, 18); put(g, K.dark, -.36, 1.24, -.27, 0, Math.PI / 2, .5) }
  // zadný nosič bagov (čierny)
  box(K.blk, 1.2, 1.5, .34, .4, .9); box(K.blk, 1.2, 1.3, .3, .5, 1.12); rod(K.blk, [1.5, .4, -.42], [1.5, .95, -.42]); rod(K.blk, [1.5, .4, .42], [1.5, .95, .42]); rod(K.blk, [1.5, .95, -.42], [1.5, .95, .42]);
  if (o.rental) for (const [z, mb] of [[-.24, K.bagA], [.24, K.bagB]]) {   // dva bagy s palicami
    put(new THREE.CylinderGeometry(.16, .14, .95, 12), mb, 1.3, .9, z, 0, 0, -.25); put(new THREE.CylinderGeometry(.165, .165, .12, 12), K.bagT, 1.43, 1.33, z, 0, 0, -.25);
    // palice hlavami hore (v310, Martin: „nech to vyzerá ako golfové palice“): driver a drevo s návlekmi, železá s plochou čepeľou, putter
    const ax = [Math.sin(.25), Math.cos(.25)], top = [1.3 + .475 * ax[0], .9 + .475 * ax[1]];
    const CL = [[-.07, -.05, .52, "drv"], [.06, -.06, .46, "fw"], [-.08, .05, .4, "ir"], [0, .07, .38, "ir"], [.08, .03, .36, "ir"], [.03, -.01, .33, "pt"]];
    for (const [ox, oz, L, kd] of CL) { const bx = top[0] + ox * ax[1], by = top[1] - ox * ax[0] - .05, ex = bx + ax[0] * L, ey = by + ax[1] * L, zz = z + oz;
      rod(K.steel, [bx, by, zz], [ex, ey, zz], .009);
      if (kd === "drv" || kd === "fw") { const r = kd === "drv" ? .075 : .06; put(new THREE.SphereGeometry(r, 10, 8).scale(1.15, .8, .95), K.cover[kd === "drv" ? 0 : 1], ex + .01, ey + r * .55, zz);   // návlek na hlave
        put(new THREE.CylinderGeometry(r * .55, r * .75, .09, 8), K.cover[kd === "drv" ? 0 : 1], ex - .005, ey - .03, zz, 0, 0, -.25); put(new THREE.TorusGeometry(r * .55, .012, 5, 10), K.bagB, ex - .01, ey - .07, zz, Math.PI / 2, 0, -.25) }
      else if (kd === "ir") { put(new THREE.BoxGeometry(.085, .045, .014), K.iron, ex + .035, ey + .005, zz, 0, 0, -.25 - .2); put(new THREE.CylinderGeometry(.012, .009, .05, 6), K.iron, ex, ey - .02, zz, 0, 0, -.25) }
      else { put(new THREE.BoxGeometry(.1, .025, .03), K.dark, ex + .045, ey, zz, 0, 0, -.25); put(new THREE.BoxGeometry(.03, .028, .032), K.iron, ex + .005, ey, zz, 0, 0, -.25) } }
  }
  // kolesá: pneumatika + strieborný disk
  const wheel = (gp, x, z, list) => { const s = z > 0 ? 1 : -1; const g1 = new THREE.CylinderGeometry(R, R, .2, 16), g2 = new THREE.CylinderGeometry(.165, .165, .21, 14);
    list.push({ g: g1, m: K.tyre, x, z }, { g: g2, m: K.rim, x, z: z + s * .005 }, { g: new THREE.CylinderGeometry(.04, .04, .216, 10), m: K.dark, x, z: z + s * .005 });   // strieborný disk + stredová krytka
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; list.push({ g: new THREE.CylinderGeometry(.03, .03, .214, 7).translate(Math.cos(a) * .1, 0, Math.sin(a) * .1), m: K.dark, x, z: z + s * .005 }) } };   // 5 otvorov v disku
  const fixed = [], front = [];
  const rear = [];
  for (const z of [-.56, .56]) { wheel(c, WR, z, o.steer ? rear : fixed); wheel(c, WF, z, o.steer ? front : fixed) }
  for (const w of fixed) put(w.g, w.m, w.x, R, w.z, Math.PI / 2);
  for (const m of mergeParts(THREE, parts)) c.add(m);
  // sklo a svetlá (vlastné materiály)
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.06), K.glass);   /* v364 (Martin): sklo cez celú prednú konštrukciu – šírka stĺpik po stĺpik (1,0 m), výška od kapoty po strechu; predtým šírka/výška naopak (0,75 m široké) */ gl.position.set(-.69, 1.42, 0); gl.rotation.set(0, Math.PI / 2, .23, "ZYX"); gl.userData.glass = 1; c.userData.glass = gl;   /* v363 (Martin: „daj sklo rovno“): najprv otočiť čelom dopredu, potom nakloniť ako stĺpiky – predtým sa obdĺžnik pootočil vo svojej rovine a hrany šli šikmo */ c.add(gl) }
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(.38, .075), decal(THREE, "cc")); b.position.set(-1.283, .71, 0); b.rotation.set(0, -Math.PI / 2, 0); c.add(b) }   // štítok „Club Car“ (čierny, zlaté písmo)
  if (o.num != null) for (const z of [-1, 1]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(.17, .11), decal(THREE, String(o.num))); n.position.set(.42, .6, z * (SZ + .004)); n.rotation.y = z > 0 ? 0 : Math.PI; c.add(n) }   // ovál s číslom
  const pivots = [];
  // v455 (Martin 19.12.: „kolesá pri pohybe stoja“): riadený vozík má všetky 4 kolesá samostatne – rotácia okolo osi (spin.rotation.z), predné navyše v otočnom čape
  const spins = [];
  if (o.steer) for (const [L, x, steer] of [[front, WF, 1], [rear, WR, 0]]) for (const z of [-.56, .56]) { const pv = new THREE.Group(); pv.position.set(x, R, z); c.add(pv); if (steer) pivots.push(pv);
    const sp = new THREE.Group(); pv.add(sp); spins.push(sp);
    const sub = L.filter(w => Math.abs(w.z - z) < .01).map(w => { tmp.position.set(0, 0, w.z - z); tmp.rotation.set(Math.PI / 2, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); return { g: w.g, m: w.m, M: tmp.matrix.clone() } });
    for (const m of mergeParts(THREE, sub)) sp.add(m) }
  c.userData.front = pivots; c.userData.spins = spins; c.userData.R = R;
  // v362: volant vozíka, ktorý sa dá riadiť, je samostatný a otáča sa (vidno ho z pohľadu od volantu); os stĺpika = lokálna os Z prstenca
  if (o.steer) { const hub = new THREE.Group(); hub.position.set(-.36, 1.24, -.27); hub.rotation.set(0, Math.PI / 2, .5); c.add(hub);
    const sw = new THREE.Group(); hub.add(sw); sw.add(new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 8, 24), K.dark));
    sw.add(new THREE.Mesh(new THREE.BoxGeometry(.32, .035, .02), K.dark)); { const sp = new THREE.Mesh(new THREE.BoxGeometry(.035, .16, .02), K.dark); sp.position.y = -.08; sw.add(sp) }
    { const cap = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .04, 12), K.grey); cap.rotation.x = Math.PI / 2; sw.add(cap) }
    c.userData.wheel = sw }
  return c;
}

// v408 (Martin 14.12.): prasknuté čelné sklo – loptička trafí sklo spredu → pavučina trhlín na mieste dopadu (vidno ich aj od volantu).
// Zásahy [u, v, veľkosť, seed] v súradniciach skla (PlaneGeometry UV); vlastný vozík si ich pamätá v sessionStorage for.glass (prehľad ↔ hra), nový vozík = čisté sklo.
export const GLKEY = "for.glass";
export function loadGlass() { try { const a = JSON.parse(sessionStorage.getItem(GLKEY) || "[]"); return Array.isArray(a) ? a : [] } catch (_) { return [] } }
export function saveGlass(L) { try { if (L && L.length) sessionStorage.setItem(GLKEY, JSON.stringify(L)); else sessionStorage.removeItem(GLKEY) } catch (_) { } }
function crackDraw(x, W, L) {
  x.clearRect(0, 0, W, W); x.lineCap = "round"; x.lineJoin = "round";
  for (const [u, v, sz, sd] of L) {
    let q = (sd * 2654435761 >>> 0) || 1; const rnd = () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296;
    const cx = u * W, cy = (1 - v) * W, Rm = W * (.12 + .2 * sz);
    { const g = x.createRadialGradient(cx, cy, 0, cx, cy, Rm * .35); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.25, "rgba(235,242,248,.28)"); g.addColorStop(1, "rgba(235,242,248,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, Rm * .35, 0, 7); x.fill() }
    const N = 9 + (rnd() * 6 | 0), rays = [];
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2 + (rnd() - .5) * .5, len = Rm * (.45 + rnd() * .75), pts = [[cx, cy]]; let a = a0, r = 0;
      while (r < len) { r += 4 + rnd() * 9; a += (rnd() - .5) * .3; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) }
      rays.push({ pts, a0 });
      if (rnd() < .6) { const k = 2 + (rnd() * (pts.length - 2) | 0), b = [pts[k]]; let ba = a + (rnd() < .5 ? -1 : 1) * (.4 + rnd() * .5), br = 0, bl = len * (.2 + rnd() * .3);
        while (br < bl) { br += 5 + rnd() * 10; ba += (rnd() - .5) * .4; const P = b[b.length - 1]; b.push([P[0] + Math.cos(ba) * 8, P[1] + Math.sin(ba) * 8]) } rays.push({ pts: b }) } }
    const rings = [];   // pavučina – sústredné praskliny medzi lúčmi
    for (const f of [.12, .26, .45]) { if (f > .3 && rnd() < .3) continue; const ring = []; for (const R of rays) if (R.a0 != null) { const k = Math.min(R.pts.length - 1, Math.max(1, Math.round(R.pts.length * f))); ring.push(R.pts[k]) } rings.push(ring) }
    const stroke = (w, c) => { x.strokeStyle = c; x.lineWidth = w;
      for (const R of rays) { x.beginPath(); R.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke() }
      for (const ring of rings) for (let i = 0; i < ring.length; i++) { if (rnd() < .2) continue; const A = ring[i], B = ring[(i + 1) % ring.length], m = [(A[0] + B[0]) / 2 + (rnd() - .5) * 6, (A[1] + B[1]) / 2 + (rnd() - .5) * 6]; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(m[0], m[1]); x.lineTo(B[0], B[1]); x.stroke() } };
    const s0 = q; stroke(3.2, "rgba(40,52,62,.28)"); q = s0; stroke(1.4, "rgba(255,255,255,.92)");
    x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.arc(cx, cy, 3 + sz * 3, 0, 7); x.fill() } }
export function glassCracks(THREE, car, L) {
  const gl = car && car.userData.glass; if (!gl) return; const n = L ? L.length : 0, U = car.userData;
  if ((U.glN || 0) === n && (n === 0 || U.glL === L)) return; U.glN = n; U.glL = L;
  if (!n) { if (U.glOv) U.glOv.visible = false; return }
  if (!U.glOv) { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace || t.colorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(gl.geometry, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.renderOrder = 3; m.userData.cv = cv; gl.add(m); U.glOv = m }
  const m = U.glOv; m.visible = true; crackDraw(m.userData.cv.getContext("2d"), 512, L); m.material.map.needsUpdate = true }
// bod v súradniciach vozíka (x dopredu záporné, y hore od zeme, z doľava) → [u, v] na čelnom skle
export function glassUV(THREE, car, x, y, z) { const gl = car && car.userData.glass; if (!gl) return null; gl.updateMatrix();
  const p = new THREE.Vector3(x, y, z).applyMatrix4(gl.matrix.clone().invert()); return [Math.min(.97, Math.max(.03, .5 + p.x / 1.0)), Math.min(.97, Math.max(.03, .5 + p.y / 1.06))] }

// panel s menu reštaurácie (DATA.clubhouse.menu; kým chýba, zobrazí sa info)
export function clubMenu(C) {
  let el = document.getElementById("clubmenu");
  if (!el) {
    const st = document.createElement("style");
    st.textContent = `#clubmenu{position:fixed;inset:0;z-index:5000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.35)}
#clubmenu .cm{background:#fff;color:#1d2a1f;width:min(520px,100%);max-height:80vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));font:15px/1.45 system-ui,-apple-system,sans-serif;box-shadow:0 -6px 24px rgba(0,0,0,.25)}
#clubmenu h2{margin:0 0 2px;font-size:20px}#clubmenu .sub{color:#667;margin-bottom:12px}#clubmenu h3{margin:14px 0 4px;font-size:15px;color:#2f6b2c}
#clubmenu .it{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #eee}#clubmenu .it b{font-weight:600}
#clubmenu .x{float:right;border:0;background:#eef2ee;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}
#clubmenu .ph{background:#f5f7f2;border-radius:12px;padding:14px;color:#556}`;
    document.head.appendChild(st);
    el = document.createElement("div"); el.id = "clubmenu"; document.body.appendChild(el);
    el.addEventListener("click", e => { if (e.target === el || e.target.closest(".x")) el.remove() });
  }
  const m = C && C.menu, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let body = "";
  if (m && m.sections) for (const s of m.sections) { body += `<h3>${esc(s.name)}</h3>`; for (const it of s.items || []) body += `<div class="it"><span><b>${esc(it.name)}</b>${it.desc ? `<br><small>${esc(it.desc)}</small>` : ""}</span><span>${it.price != null ? esc(it.price) : ""}</span></div>` }
  else body = `<div class="ph">🍽 Jedálny lístok reštaurácie sem doplníme čoskoro.</div>`;
  el.innerHTML = `<div class="cm"><button class="x" aria-label="Zavrieť">✕</button><h2>${esc((C && C.name) || "Clubhouse")}</h2><div class="sub">Clubhouse · reštaurácia${m && m.note ? " · " + esc(m.note) : ""}</div>${body}</div>`;
}
