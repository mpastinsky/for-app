// Clubhouse Kaštieľ Báč + okolie (DATA.clubhouse v apex.json), zdieľané medzi 3d/index.html a 3d/ihrisko.html.
// pos(e,n) -> THREE.Vector3 na teréne (každá stránka má svoj prevod), ground(e,n) -> výška terénu.
// Vráti {group, hits:[meshe na klik], carts, chairs:[skupiny stoličiek na terase, v358 zlomiteľné], center:[e,n], top:výška} alebo null.
import { behTex, BEH_U, BEH_V, travTex, TRAV_M } from "./areal.js";
import { glassMat, liveReflect } from "./glassrefl.js";
import { golfBags } from "./golfbag.js";
import { steeringWheel, wheelSimple, WHEEL_Z } from "./steerwheel.js";
import { buildWell, WELL } from "./well.js";
import { buildHouses } from "./houses.js";
// klubovňa z obrysu (C.p, C.h) + radom zaparkované vozíky (C.carts = [[e,n],…]); rovnaký tvar výsledku ako buildClubhouse
function buildBlocks(THREE, C, pos, ground) {
  const G = buildHouses(THREE, [{ p: C.p, h: C.h || 5, c: C.c || "#c9c8c4", club: 1 }], pos, ground), hits = [], carts = [];
  G.traverse(m => { if (m.isMesh) hits.push(m) });
  const v = C.v, u = [v[1], -v[0]], center = [C.o[0] + u[0] * C.wing / 2 + v[0] * C.L / 2, C.o[1] + u[1] * C.wing / 2 + v[1] * C.L / 2];
  (C.carts || []).forEach(([e, n], i) => { const h = ground(e, n), a = pos(e, n, h), b = pos(e - u[0], n - u[1], h), c = cartModel(THREE, { num: i + 1 });
    c.position.copy(a); c.position.y += .06; c.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); G.add(c); carts.push(c) });
  return { group: G, hits, carts, chairs: [], openings: [], center, top: pos(center[0], center[1], ground(...center) + (C.h || 5)).y, bar: null };
}
export function buildClubhouse(THREE, C, pos, ground, opt = {}) {
  if (!C) return null;
  if (C.kind === "blocks") return buildBlocks(THREE, C, pos, ground);   // Hrubá Borša: jednoduchá moderná budova z obrysu (lib/houses.js)
  const G = new THREE.Group(), hits = [];
  // v540: rozbíjanie vozíkom (lib/breakall.js) – opn = okno/dvere/lampa v stene (x pozdĺž steny, +z von), brk = predmet na kolíznom kvádri
  const openings = [], opn = (par, x, y, z, ry, o) => { const f = new THREE.Object3D(); f.position.set(x, y, z); f.rotation.y = ry; par.add(f); openings.push(Object.assign({ f }, o)); return f };
  const brk = (m, n, b, k, v, o) => { m.userData.brk = Object.assign({ n, o: m, b, k, v }, o); return m };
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
    const k = 1.12 / 395 * .76, f = s * k; g.save(); g.translate(cx - 567.5 * f, y0 - 895 * f); g.scale(f, f);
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
  // v530: spec = [[x, spodné okno 0/1, spodok horného okna v m (0 = žiadne)], ...] – presné osi okien z dronových fotiek; inak pravidelné osi
  const facadeTex = (len, H, door, side, spec, wins = []) => { const s = Math.min(32, 4096 / len), W2 = Math.round(len * s), H2 = Math.round(H * s), BAY = door != null ? 3.4 : 4.2, LO = .72, UP = 4.12;
    let xs = []; const ax = door ?? side;
    if (spec && spec.length) xs = spec;
    else if (ax != null) { for (let x = ax; x > 1.4; x -= BAY) xs.push([x, 1, UP]); for (let x = ax + BAY; x < len - 1.4; x += BAY) xs.push([x, 1, UP]) }
    else { const n = Math.max(1, Math.round(len / BAY)); for (let i = 0; i < n; i++) xs.push([(i + .5) * len / n, 1, UP]) }
    return cv(W2, H2, (g, w, h) => { g.fillStyle = "#f5e098"; g.fillRect(0, 0, w, h); g.fillStyle = "#b9b4a8"; g.fillRect(0, h - .45 * s, w, .45 * s);   // sivý sokel (dron)
      g.fillStyle = "#efe2a6"; g.fillRect(0, 0, w, .28 * s); if (door != null) { g.fillStyle = "#f0e8cf"; g.fillRect(0, 0, w, .6 * s); g.fillStyle = "rgba(120,105,70,.35)"; g.fillRect(0, .33 * s, w, .02 * s); g.fillRect(0, .59 * s, w, .03 * s); g.fillStyle = "#4c5a60"; g.fillRect(0, h - .38 * s, w, .38 * s); g.fillStyle = "#e4e6e4"; g.fillRect(0, h - .42 * s, w, .04 * s) }   // vstupná fasáda (fotka 23.12.): široká svetlá rímsa pod žľabom, tmavý sokel s bielou lištou
      if (side != null) doorDraw(g, side * s, h, s);
      for (const [x, lo, up] of xs) { const dr = door != null && Math.abs(x - door) < .5; if (lo && !dr && (side == null || Math.abs(x - side) > 1.2)) { winDraw(g, x * s, h - LO * s, s); wins.push([x, LO]) } if (up) { const y = door != null ? 4.35 : up; winDraw(g, x * s, h - y * s, s); wins.push([x, y]) } } }) };
  const roofTex = cv(64, 64, (g, w, h) => { g.fillStyle = "#d25f3c"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = "rgba(120,40,10,.35)"; g.fillRect(0, y, w, 1.5) } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "255,170,110" : "150,60,25"},.25)`; g.fillRect(Math.random() * w, Math.random() * h, 6, 3) } });
  const glassTex = cv(64, 64, (g, w, h) => { g.fillStyle = "#9fb9c4"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, 0, w, h / 2); g.fillStyle = "#f4f4f0"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); g.fillRect(0, 0, w, 3); g.fillRect(0, h / 2, w, 3) });
  const mGlass = M({ map: glassTex, roughness: .25, metalness: .2 });
  const LIT = (map, k) => ({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: k }), mWall = M(LIT(wallTex, .5)), mRoof = M({ map: roofTex, roughness: .9 }), mRoofB = M({ map: roofTex, roughness: .9 }), mFlat = M({ color: 0x4d535b, roughness: .6 }), mCream = M({ color: 0xf1ead8, side: THREE.DoubleSide }), mPole = M({ color: 0x8a8a86 }), mWood = M({ color: 0x8a6a48 }), mDark = M({ color: 0x5b4a3c }), mWhite = M({ color: 0xfafafa, side: THREE.DoubleSide });
  // v530 (Martin 23.12., dve dronové fotky): hlavné krídlo je úzke, južné užšie než severné; všetky strechy majú rovnaký sklon.
  // WM = šírka hlavného krídla, WS / WN = južné / severné krídlo, E = odkvap, SL = sklon strechy (tg). Merané spätným premietaním z fotky (kamera z rohov strechy).
  const WM = C.wM, WS = C.wS, WN = C.wN, E = C.eave, SL = C.slope, OV = .45, H = SL * (WN / 2 + OV);
  const svc = [[22.1, WS], [24.6, C.L - WN]];   // bočné dvere na nádvorí
  const P3 = (a, b, h) => pos(...at(a, b), base + h);
  // osi okien z fotiek: [u, v, spodné okno, spodok horného okna]; steny, ktoré na fotkách nevidno, majú pravidelné osi
  const WIN = [...[[2.7, 0], [7.1, 1]].map(([v, l]) => [C.wing, v, l, 4.2]), ...[34.6, 37.5, 40.4].map(v => [C.wing, v, 1, 4.0]),   // čelá krídel
    ...[10.5, 13.0, 16.0, 20.1, 24.2, 30.0].map(v => [WM, v, 0, 4.45]),                                                            // hlavné krídlo nad plechovou strechou
    ...[[30.0, 0], [30.5, 2], [24.9, 0], [25.5, 2], [21.5, 0], [16.7, 0], [14.8, 0], [10.8, 0]].map(([u, l]) => [u, WS, l ? 1 : 0, l ? 0 : 4.12]),   // južné krídlo do nádvoria
    ...[29.6, 24.5, 21.3, 17.8, 14.6, 11.3, 7.9, 3.3].map(u => [u, C.L, 1, 4.12]),
    ...(C.porch ? [[6.25, 0], [9.3, 1], [10.9, 1], [14.95, 1], [16.8, 1], [20.15, 1], [C.porch, 0], [29.1, 0]].map(([u, l]) => [u, 0, l, 4.12]) : [])];                                               // severné krídlo k parkovisku; južné krídlo zvonka z fotiek bočného vchodu (Martin 23.12.)
  // v541 (Martin 23.12.: „odraz miesto statického obrázka“): sklá = samostatné tabule tesne pred stenou so skutočným odrazom (lib/glassrefl.js), v súradniciach skupiny.
  // Každá fasáda (rovina) má jeden materiál a jeden mesh; PRB: miesto snímky okolia [u, v] pred fasádou a bod pri stene (výška zeme pri skle), výška snímky – nádvorie nad slnečníkmi.
  const PRB = { nw: [-5, C.L / 2, -.5, C.L / 2], sw: [C.wing / 2, -5, C.wing / 2, -.5], ne: [C.wing / 2, C.L + 5, C.wing / 2, C.L + .5], se: [C.wing + 6, C.L / 2, C.wing + .5, C.L - 5], court: [24.5, (WS + C.L - WN) / 2, 21.5, (WS + C.L - WN) / 2, 4.2] }, GMAT = {}, PANES = {};
  const gMat = (key, o) => { if (GMAT[key]) return GMAT[key]; const k = key.split("|")[0], [pu, pv, wu, wv, eye = 1.9] = PRB[k], [e, n] = at(pu, pv), q = at(wu, wv); return GMAT[key] = glassMat(THREE, k, pos(e, n, ground(e, n) + eye), Object.assign({ eye, dg: ground(...q) - ground(e, n) }, o)) };
  // polys = tabule jedného okna (konvexné mnohouholníky z Vector3), nr = vonkajšia normála
  const pane = (key, polys, nr, o) => { const B = PANES[key] || (PANES[key] = { P: [], N: [], U: [] }); gMat(key, o);
    for (const q of polys) { const r0 = Math.random(), r1 = Math.random(); for (let i = 1; i < q.length - 1; i++) for (const x of [q[0], q[i], q[i + 1]]) { B.P.push(x.x, x.y, x.z); B.N.push(nr.x, nr.y, nr.z); B.U.push(r0, r1) } } };
  // hotová geometria (oblúky dverí, kvádre) → samostatný mesh v súradniciach skupiny
  const paneGeo = (key, geo, M4, o) => { const q = geo.index ? geo.toNonIndexed() : geo.clone(), U = q.attributes.uv, r0 = Math.random(), r1 = Math.random(); q.applyMatrix4(M4); for (let i = 0; i < U.count; i++) U.setXY(i, r0, r1);
    const m = new THREE.Mesh(q, gMat(key, o)); m.userData.noColl = 1; m.userData.noBall = 1; G.add(m); return m };
  const panesDone = () => { for (const key in PANES) { const B = PANES[key], q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(B.P, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(B.N, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(B.U, 2));
    const m = new THREE.Mesh(q, GMAT[key]); m.userData.noColl = 1; m.userData.noBall = 1; G.add(m); } };
  // sklá okna winDraw (2×3 tabule) v metroch od stredu a spodku rámu; k = mierka kresby
  const WPX = 1.12 / 395 * .76, WCELL = [[385, 556], [570, 748]].flatMap(([a, b]) => [[293, 461], [474, 642], [655, 822]].map(([c, d]) => [(a - 567.5) * WPX, (895 - d) * WPX, (b - 567.5) * WPX, (895 - c) * WPX]));
  const DCELL = [[-.64, 1.0, -.12, 2.15], [.12, 1.0, .64, 2.15]];   // sklá bočných dverí doorDraw
  const nrm = (a, b) => P3(a, b, 0).sub(P3(0, 0, 0)).setY(0).normalize(), NU = nrm(1, 0), NV = nrm(0, 1);
  // krídlo: kváder + valbová strecha; (a0..a1) v smere u, (b0..b1) v smere v
  function wing(a0, a1, b0, b1, eave) {
    const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, A = a1 - a0, B = b1 - b0, [e, n] = at(ca, cb), p = pos(e, n, base);
    const box = new THREE.BoxGeometry(A, eave, B);
    const body = new THREE.Mesh(box, mWall); body.position.set(p.x, p.y + eave / 2, p.z);
    for (const m of [body]) { m.rotation.y = RU; m.castShadow = m.receiveShadow = true; G.add(m); hits.push(m) }
    // každá bočná stena vlastná textúra (UV 0..1 = celá stena); stena, pri ktorej je hlavný vchod (C.door), má osi okien od vchodu
    body.updateMatrix(); const P = box.attributes.position, UV = box.attributes.uv, dp = C.door != null ? pos(...at(0, C.door), base) : null, mats = [];
    for (let f = 0; f < 6; f++) { if (f === 2 || f === 3) { mats.push(mWall); continue }
      let pa, pb; for (let i = f * 4; i < f * 4 + 4; i++) { if (UV.getY(i) > .5) continue; const v3 = new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(body.matrix); if (UV.getX(i) < .5) pa = v3; else pb = v3 }
      const dx = pb.x - pa.x, dz = pb.z - pa.z, len = Math.hypot(dx, dz); let door = null;
      if (dp) { const t = ((dp.x - pa.x) * dx + (dp.z - pa.z) * dz) / len, off = Math.abs((dp.x - pa.x) * dz - (dp.z - pa.z) * dx) / len; if (off < 1.5 && t > 0 && t < len) door = t }
      const nx = dz / len, nz = -dx / len, cx = (pa.x + pb.x) / 2 - body.position.x, cz = (pa.z + pb.z) / 2 - body.position.z, sg = nx * cx + nz * cz > 0 ? 1 : -1;   // vonkajšia normála steny
      const side = svc.map(q => { const w = pos(...at(...q), base), t = ((w.x - pa.x) * dx + (w.z - pa.z) * dz) / len; return Math.abs((w.x - pa.x) * dz - (w.z - pa.z) * dx) / len < .5 && t > 0 && t < len ? t : null }).find(t => t != null);
      const spec = WIN.map(q => { const w = pos(...at(q[0], q[1]), base), t = ((w.x - pa.x) * dx + (w.z - pa.z) * dz) / len; return Math.abs((w.x - pa.x) * dz - (w.z - pa.z) * dx) / len < .1 && t > 0 && t < len ? [t, q[2], q[3]] : null }).filter(Boolean);
      const wins = [], nX = nx * sg, nZ = nz * sg, dl = t => [pa.x + dx * t / len, pa.z + dz * t / len]; mats.push(M(LIT(facadeTex(len, eave, door, side, spec, wins), side != null ? .58 : sg * (nx * -.8 + nz * -.6) < 0 ? .5 : .12)));   // stena odvrátená od slnka (SZ) žiari vlastnou textúrou – v515: predtým plochý SHADE farbil aj sklá do oranžova
      { const nr = new THREE.Vector3(nx * sg, 0, nz * sg), du = nr.dot(NU), dv = nr.dot(NV), ce = body.position.clone().add(new THREE.Vector3(cx, 0, cz)).sub(P3(0, 0, 0)), cu = ce.dot(NU), cw = ce.dot(NV), dir = new THREE.Vector3(dx / len, 0, dz / len), o0 = pa.clone().addScaledVector(nr, .02);
        const key = du < -.9 ? "nw" : dv < -.9 && cw < 1 ? "sw" : dv > .9 && cw > C.L - 1 ? "ne" : du > .9 && cu > C.wing - 1 ? "se" : du > .9 ? "court|m" : dv > 0 ? "court|s" : "court|n";
        const put = (x, y, L) => pane(key, L.map(([a, b, c1, d]) => [[a, b], [c1, b], [c1, d], [a, d]].map(([p, q]) => o0.clone().addScaledVector(dir, x + p).setY(pa.y + y + q))), nr);
        for (const [x, y] of wins) put(x, y, WCELL); if (side != null) put(side, 0, DCELL) }
      for (const [t, lo] of wins) if (lo < 1) { const [x, z] = dl(t); opn(G, x, p.y, z, Math.atan2(nX, nZ), { n: "okno", w: .8, h: 1.16, y: .87, k: "glass", d: [-.05, .15], hole: { w: .79, h: 1.15, y: .875, z: .012 } }) }
      if (side != null) { const [x, z] = dl(side); opn(G, x, p.y, z, Math.atan2(nX, nZ), { n: "dvere", w: 1.52, h: 2.24, y: .06, k: "wood", glass: 1, d: [-.05, .3], hole: { z: .012 } }) } }
    body.material = mats;
    return body }
  wing(0, WM, 0, C.L, E);                                     // hlavné krídlo (SZ fasáda k ihrisku, terasa)
  wing(WM - .01, C.wing, C.L - WN, C.L, E);                   // severné krídlo
  wing(WM - .01, C.wing, 0, WS, E);                           // južné krídlo
  // nádvorie podľa fotky (Martin 24.11.): pri vnútornej fasáde hlavného krídla nízka prístavba cez celú šírku s tmavou pultovou strechou,
  // pred ňou presklená reštaurácia so špicatým (lomeným) čelom a červenou valbovou strechou so strešnými oknami; dlažba, trávniky, živé ploty, 2 smreky
  const mesh = (tris, mat, uvs) => { const g = new THREE.BufferGeometry(), arr = []; for (const t of tris) for (const q of t) { const v3 = P3(...q); arr.push(v3.x, v3.y, v3.z) }
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); if (uvs) g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; m.userData.noColl = 1; G.add(m); hits.push(m); return m };
  // v530: kolízie vozíka = neviditeľné kvádre v osiach budovy (siete z mesh() sú vo svetových osiach, ich kváder by bol natočený a väčší)
  const mColl = new THREE.MeshBasicMaterial({ visible: false }), collBox = (u0, u1, v0, v1, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, h, v1 - v0), mColl); m.position.copy(P3((u0 + u1) / 2, (v0 + v1) / 2, h / 2)); m.rotation.y = RU; m.userData.noBall = 1; m.userData.noMerge = true; G.add(m); return m };
  const walls = (poly, h0, h1, mat, rep = 3.2) => { const T = [], U = []; for (let i = 0; i < poly.length - 1; i++) { const [a, b] = [poly[i], poly[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / rep;
      T.push([[a[0], a[1], h0], [b[0], b[1], h0], [b[0], b[1], h1]], [[a[0], a[1], h0], [b[0], b[1], h1], [a[0], a[1], h1]]); U.push(0, 0, L, 0, L, (h1 - h0) / 3.6, 0, 0, L, (h1 - h0) / 3.6, 0, (h1 - h0) / 3.6) } return mesh(T, mat, U) };
  // v530: strecha budovy ako celok – plochy s rovnakým sklonom, nárožia a úžľabia presne ako na dronových fotkách; hrebenáče, žľaby, zvody, snehové zábrany, vetráky
  { const a = -OV, b = C.wing + OV, s0 = -OV, s1 = WS + OV, n0 = C.L - WN - OV, n1 = C.L + OV, m1 = WM + OV, hm = (m1 - a) / 2, hs = (s1 - s0) / 2, hn = (n1 - n0) / 2, sm = (s0 + s1) / 2, nm = (n0 + n1) / 2, X = E + .02;
    const p = (u, v, d) => [u, v, X + SL * d], CS = Math.hypot(1, SL), T = [], U = [];
    const S1 = p(a + hs, sm, hs), S2 = p(b - hs, sm, hs), N1 = p(a + hn, nm, hn), N2 = p(b - hn, nm, hn), R1 = p(a + hm, s1 - hm, hm), R2 = p(a + hm, n0 + hm, hm), I1 = p(m1, s1, 0), I2 = p(m1, n0, 0);
    const face = (poly, al) => {   // al = os odkvapu (0 = u, 1 = v): textúra škridiel beží pozdĺž odkvapu
      for (const t of THREE.ShapeUtils.triangulateShape(poly.map(q => new THREE.Vector2(q[0], q[1])), [])) { T.push(t.map(i => poly[i])); for (const i of t) U.push(poly[i][al] / 3, (poly[i][2] - X) / SL * CS / 3) } };
    face([p(a, s0, 0), p(b, s0, 0), S2, S1], 0); face([p(b, s0, 0), p(b, s1, 0), S2], 1); face([p(b, s1, 0), I1, R1, S1, S2], 0);
    face([p(a, n1, 0), p(b, n1, 0), N2, N1], 0); face([p(b, n0, 0), p(b, n1, 0), N2], 1); face([p(b, n0, 0), I2, R2, N1, N2], 0);
    face([p(a, s0, 0), S1, R1, R2, N1, p(a, n1, 0)], 1); face([I1, R1, R2, I2], 1);
    mesh(T, mRoof, U);
    const parts = [], tmp = new THREE.Object3D(), Yv = new THREE.Vector3(0, 1, 0), mCap = M({ color: 0xe08058, roughness: .85 }), mGut = M({ color: 0x3f3c38, roughness: .6 }), mVent = M({ color: 0xa8402a, roughness: .85 }), mValley = M({ color: 0x55504c, roughness: .6 }), mZn = M({ color: 0xd8dadb, roughness: .5 });
    const rod = (m, r, A, B, sg = 6) => { const q = P3(...A), d = P3(...B).sub(q), L = d.length(), Q = new THREE.Quaternion().setFromUnitVectors(Yv, d.normalize()); parts.push({ g: new THREE.CylinderGeometry(r, r, L, sg), m, M: new THREE.Matrix4().compose(q.addScaledVector(d, L / 2), Q, new THREE.Vector3(1, 1, 1)) }) };
    const bx = (m, w, h, d, u, v, y) => { tmp.position.copy(P3(u, v, y)); tmp.rotation.set(0, RU, 0); tmp.updateMatrix(); parts.push({ g: new THREE.BoxGeometry(w, h, d), m, M: tmp.matrix.clone() }) };
    for (const [A, B] of [[S1, S2], [N1, N2], [R1, R2], [p(a, s0, 0), S1], [p(a, n1, 0), N1], [p(b, s0, 0), S2], [p(b, s1, 0), S2], [p(b, n0, 0), N2], [p(b, n1, 0), N2], [S1, R1], [N1, R2]]) rod(mCap, .11, A, B);   // hrebene a nárožia
    for (const [A, B] of [[I1, R1], [I2, R2]]) rod(mValley, .09, A, B);                                                               // plechové úžľabia
    const eaveL = [[a, s0], [b, s0], [b, s1], [m1, s1], [m1, n0], [b, n0], [b, n1], [a, n1], [a, s0]];
    for (let i = 0; i < 8; i++) rod(mGut, .08, [...eaveL[i], E - .02], [...eaveL[i + 1], E - .02]);                                     // žľaby
    for (const [u, v] of [[b - .35, s1 - .3], [b - .35, n0 + .3], [b - .35, n1 - .35], [b - .35, s0 + .35], [20.0, n1 - .35], [.3, n1 - .35], [.3, s0 + .35], ...(C.porch ? [[18.2, s0 + .35]] : [])]) rod(mGut, .055, [u, v, 0], [u, v, E - .05]);   // zvody
    // snehové zábrany: rad hákov ~0,9 m nad odkvapom
    const at2 = (u, v) => X + SL * Math.max(Math.min(v - s0, s1 - v, u - a, b - u), Math.min(n1 - v, v - n0, u - a, b - u), Math.min(u - a, m1 - u, v - s0, n1 - v));
    const row = (A, B, dx, dy) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / .5); for (let i = 0; i <= n; i++) { const u = A[0] + (B[0] - A[0]) * i / n + (i % 2) * dx, v = A[1] + (B[1] - A[1]) * i / n + (i % 2) * dy; bx(mVent, .12, .07, .12, u, v, at2(u, v) + .03) } }, e = .95;
    row([a + e, s0 + e], [b - e, s0 + e], 0, .2); row([b - e, s0 + e], [b - e, s1 - e], -.2, 0); row([m1 + 1, s1 - e], [b - e, s1 - e], 0, -.2);
    row([a + e, n1 - e], [b - e, n1 - e], 0, -.2); row([b - e, n0 + e], [b - e, n1 - e], -.2, 0); row([m1 + 1, n0 + e], [b - e, n0 + e], 0, .2); row([a + e, s0 + e], [a + e, n1 - e], .2, 0); row([m1 - e, s1], [m1 - e, n0], -.2, 0);
    // komíny a vetráky [u, v, polomer, výška, biela čiapka]
    for (const [u, v, r, h, cap] of [[17.6, 5.7, .22, .95, 1], [13.6, 7.8, .1, .35], [18.4, 7.8, .1, .35], [22.1, 7.9, .1, .35], [22.8, 7.9, .1, .35], [31.0, 5.2, .12, .35], [12.2, 36.9, .13, 1.2, 1], [12.9, 37.6, .13, 1.1, 1], [13.9, 38.0, .13, 1.1, 1], [19.1, 32.9, .1, .35], [27.2, 33.2, .1, .35], [26.8, 40.8, .1, .35], [27.7, 40.8, .1, .35], [15.5, 40.5, .1, .35]]) {
      const y = at2(u, v); rod(mVent, r, [u, v, y - .15], [u, v, y + h], 10); if (cap) rod(mZn, r * 1.2, [u, v, y + h], [u, v, y + h + .12], 10) }
    // dva trojuholníkové strešné výlezy na severnom krídle (tmavé)
    const DM = []; for (const [u, v, sg] of [[9.8, 33.4, -1], [10.3, 38.8, 1]]) { const y = at2(u, v), lo = [u, v + sg * .8], yl = at2(...lo), A = [u - .65, ...[lo[1], yl]], B = [u + .65, lo[1], yl], K = [u, lo[1], yl + .95], Z = [u, v - sg * .55, at2(u, v - sg * .55) + .03]; DM.push([A, B, K], [A, K, Z], [B, Z, K]) }
    mesh(DM, M({ color: 0x2c2a2a, roughness: .6 }));
    // satelit a antény na styku hrebeňov
    { const [u, v, y] = [a + hn + .3, nm, N1[2]]; rod(mZn, .035, [u, v, y - .1], [u, v, y + 1.9]); rod(mZn, .02, [u - .9, v + .1, y + 1.7], [u + .9, v - .1, y + 1.7]); for (let k = -4; k <= 4; k++) rod(mZn, .012, [u + k * .2, v - .35, y + 1.7], [u + k * .2, v + .35, y + 1.7]);
      const g = new THREE.SphereGeometry(.55, 14, 6, 0, Math.PI * 2, 0, .85), q = P3(u, v + .3, y + 1.1), d = P3(u + 6, v + 5, y + 4).sub(q).normalize(); parts.push({ g: g.translate(0, -.45, 0), m: M({ color: 0xe9ebec, roughness: .5, side: THREE.DoubleSide }), M: new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d), new THREE.Vector3(1, 1, 1)) }) }
    for (const m of mergeParts(THREE, parts)) { m.userData.noColl = 1; m.userData.noBall = 1; G.add(m) } }
  // v530: presklená sála podľa dronových fotiek – čelo uF = 18,5 m, stred vystupuje do nádvoria ako „prova“ (hrana 2,05 m pred čelom), strecha = tri plochy zbiehajúce sa
  // k špicu (zadná trojuholníková s pásom strešných okien, bočné so strešnými oknami 2×4). Okolo nej po celej šírke nízka prístavba s tmavou plechovou strechou.
  const b0 = WS, b1 = C.L - WN, c = (b0 + b1) / 2 - .2, uF = 18.5, uL = uF - .1, hl = 3.6, hh = 4.15, PRW = 2.05;
  const seamTex = cv(64, 64, (g, w, h) => { g.fillStyle = "#4d5157"; g.fillRect(0, 0, w, h); g.fillStyle = "#6b7076"; g.fillRect(0, 0, 3, h); g.fillStyle = "#34383d"; g.fillRect(3, 0, 3, h) });
  const mLow = M({ map: seamTex, roughness: .6 });   // tmavá falcovaná plechová strecha
  const lowTex = cv(236, 230, (g, w, h) => { const S = 64, Y = y => h - y * S; g.fillStyle = "#f5e098"; g.fillRect(0, 0, w, h); g.fillStyle = "#b9b4a8"; g.fillRect(0, Y(.4), w, .4 * S); g.fillStyle = "#3f3c38"; g.fillRect(0, 0, w, 7);
    g.fillStyle = "#fbfbf7"; g.fillRect(.35 * S, Y(2.3), 1.6 * S, 1.7 * S); const gr = g.createLinearGradient(0, Y(2.2), 0, Y(.7)); gr.addColorStop(0, "#5d6a71"); gr.addColorStop(1, "#33383a"); g.fillStyle = gr; g.fillRect(.45 * S, Y(2.2), 1.4 * S, 1.5 * S) });   // okno hneď vedľa sály
  mesh([[b0, c - 7.1, 1], [c + 7.1, b1, 0]].flatMap(([v0, v1]) => [[[uL, v0, 0], [uL, v1, 0], [uL, v1, hl]], [[uL, v0, 0], [uL, v1, hl], [uL, v0, hl]]]), M(LIT(lowTex, .5)), [[b0, c - 7.1, 1], [c + 7.1, b1, 0]].flatMap(([v0, v1, f]) => { const L = (v1 - v0) / (236 / 64), A = f ? L : 0, B = f ? 0 : L; return [A, 0, B, 0, B, 1, A, 0, B, 1, A, 1] }));
  pane("court|low", [[[c - 7.1, -1]], [[c + 7.1, 1]]].map(([[v0, s]]) => [[.45, .7], [1.85, .7], [1.85, 2.2], [.45, 2.2]].map(([x, y]) => P3(uL + .02, v0 + s * x, y))), NU);
  mesh([[[WM, b0, hh], [uL + .06, b0, hl], [uL + .06, b1, hl]], [[WM, b0, hh], [uL + .06, b1, hl], [WM, b1, hh]]], mLow, [b0, 0, b0, 1, b1, 1, b0, 0, b1, 1, b1, 0].map((q, i) => i % 2 ? q : q / .6));
  const gw = 7.2, PK = 7.7, PR = [[-gw, 3.75], [-2.1, 6.4], [0, PK], [2.1, 6.4], [gw, 3.75]];   // profil čela (x od stredu, výška)
  const uOf = x => uF + PRW * Math.max(0, 1 - Math.abs(x) / 2.1);                               // pôdorys čela: rovné, v strede prova
  collBox(WM, uF, b0, b1, 3.6); collBox(uF, uF + 1, c - 1.1, c + 1.1, 3.6); collBox(uF + 1, uF + PRW - .1, c - .5, c + .5, 3.6);
  for (const s of [-1, 1]) { const on = (x, w, y, h, n, k, o) => opn(G, ...P3(uOf(x), c + x, 0).toArray(), o && o.ry != null ? o.ry : RU + Math.PI / 2, Object.assign({ n, w, h, y, k, d: [-.05, .2], hole: { z: .02 } }, o));   // v540: dolné tabule presklenia sály
    for (const x of [3.83, 5, 6.17]) on(s * x, 1.12, .62, 1.3, "sklo reštaurácie", "glass"); on(s * 2.6, .58, .68, 1.6, "okno", "glass"); if (s > 0) { const q = NU.clone().addScaledVector(NV, PRW / 2.1); on(1.385, 1.68, .06, 2.08, "dvere", "wood", { glass: 1, ry: Math.atan2(q.x, q.z), hole: { z: .03 } }) } }   // v541: dvere sú v šikmej rovine provy
  const roofH = x => { for (let i = 0; i < PR.length - 1; i++) { const [x0, h0] = PR[i], [x1, h1] = PR[i + 1]; if (x <= x1) return h0 + (h1 - h0) * (x - x0) / (x1 - x0) } return PR[PR.length - 1][1] };
  const YEL = "#f4e1a0", S2 = 72, FW = Math.round(2 * gw * S2), FH = Math.round((PK + .2) * S2), BAND = .5;
  const HBAY = []; const hallTex = cv(FW, FH, (g, w, h) => { const X = x => (x + gw) * S2, Y = y => h - y * S2, top = x => roofH(x) - BAND;
    g.fillStyle = YEL; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e3d6a8"; g.fillRect(0, Y(.35), w, .35 * S2);                                   // sokel
    g.strokeStyle = "#5e584c"; g.lineWidth = 4; g.beginPath(); PR.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](X(x), Y(y) + 2)); g.stroke();   // plechové oplechovanie hrany
    g.strokeStyle = "rgba(120,100,50,.18)"; g.lineWidth = 10; g.beginPath(); PR.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](X(x), Y(y - .28))); g.stroke();   // tieň pod presahom
    // okenný otvor = polygón (spodok, vrch podľa hrany strechy alebo rovný), biely rám, sklo s odrazom oblohy, vnútri tmavšie, priečky
    const bay = (x0, x1, y0, y1, mul, tr, o = {}) => { HBAY.push([x0, x1, y0, y1, mul, tr]);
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
      bay(...P(2.3, 2.9), .66, 5.4, 1, [2.3, 3.9, 4.7]);                                                    // úzke okno
      bay(...P(3.25, 6.75), .6, 99, 3, [1.95], { beams: true, tables: true }) }                               // veľké presklenie sály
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
      const W3 = q.map(([x, y]) => [uOf(x), c + x, y]); T.push([W3[0], W3[1], W3[2]], [W3[0], W3[2], W3[3]]);
      for (const k of [0, 1, 2, 0, 2, 3]) U.push(...uvOf(...q[k])) }
    mesh(T, M({ map: hallTex, roughness: .45, emissive: 0xffffff, emissiveMap: hallTex, emissiveIntensity: .5 }), U) }
  // sklá sály: každá tabuľa medzi priečkami, zhora orezaná šikmou hranou strechy; vystupujúca prova má dve vlastné roviny
  { const tp = x => roofH(x) - BAND, W3 = ([x, y]) => P3(uOf(x) + .03, c + x, y), cut = (q) => { const r = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length], da = tp(a[0]) - a[1], db = tp(b[0]) - b[1]; if (da >= 0) r.push(a); if (da * db < 0) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } }); return r };
    for (const [x0, x1, y0, y1, mul, tr] of HBAY) { const cells = [], ys = [y0, ...tr, Math.min(y1, PK)]; for (let k = 0; k < mul; k++) for (let i = 0; i < ys.length - 1; i++) { const e = .042, a = x0 + (x1 - x0) * k / mul + (k ? e : 0), b = x0 + (x1 - x0) * (k + 1) / mul - (k < mul - 1 ? e : 0), lo = ys[i] + (i ? e : 0), hi = ys[i + 1] - (i < ys.length - 2 ? e : 0);
        if (hi <= lo) continue; const q = cut([[a, lo], [b, lo], [b, hi], [a, hi]]); if (q.length > 2) cells.push(q.map(W3)) }
      const m = (x0 + x1) / 2, pr = Math.abs(m) < 2.1, nr = pr ? NU.clone().addScaledVector(NV, Math.sign(m) * PRW / 2.1).normalize() : NU; if (cells.length) pane(pr ? "court|p" + (m < 0 ? 0 : 1) : "court|hall", cells, nr) }
    const nr = NU.clone().addScaledVector(NV, PRW / 2.1).normalize(); pane("court|p1", [[.8, 1.36], [1.41, 1.97]].map(([a, b]) => [[a, .08], [b, .08], [b, 2.12], [a, 2.12]].map(W3)), nr) }
  // strecha sály: Q = bod, kde sa plochy zbiehajú, BL/BR = zadné rohy na plechovej streche, okraj čela s presahom ov
  { const ov = .3, T = [], U = [], F = [], K = [], Q = [18.3, c, 7.05], BL = [11.0, c - gw, 4.25], BR = [11.0, c + gw, 4.25], f = PR.map(([x, h]) => [uOf(x) + ov, c + x, h]);
    const tri = (A, B, D) => { T.push([A, B, D]); for (const q of [A, B, D]) U.push(q[1] / 3, q[0] / 3) };
    tri(Q, BL, BR); tri(Q, f[0], BL); tri(Q, f[1], f[0]); tri(Q, f[2], f[1]); tri(Q, f[3], f[2]); tri(Q, f[4], f[3]); tri(Q, BR, f[4]);
    for (let i = 0; i < 4; i++) { const A = f[i], B = f[i + 1], d = (q, k) => [q[0], q[1], q[2] + k], in_ = q => [q[0] - ov, q[1], q[2] - .4];
      F.push([A, B, d(B, -.4)], [A, d(B, -.4), d(A, -.4)], [in_(A), in_(B), d(B, -.4)], [in_(A), d(B, -.4), d(A, -.4)]);   // žltá atika a spodok presahu
      const o = (q, k) => [q[0] + .03, q[1], q[2] + k]; K.push([o(A, .08), o(B, .08), o(B, -.04)], [o(A, .08), o(B, -.04), o(A, -.04)]) }
    mesh(T, mRoofB, U); mesh(F, mYel); mesh(K, M({ color: 0x4a463e, roughness: .5, side: THREE.DoubleSide }));
    walls([[BL[0], BL[1]], [uF, c - gw]], 3.5, 3.75, mYel); walls([[BR[0], BR[1]], [uF, c + gw]], 3.5, 3.75, mYel);
    // strešné okná: obdĺžnik [u0,u1]×[v0,v1] položený na rovinu troch bodov
    const skyT = cv(256, 128, (g, w, h) => { g.fillStyle = "#cfd2d2"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const gr = g.createLinearGradient(0, j * 64, 60, j * 64 + 64); gr.addColorStop(0, "#5f7078"); gr.addColorStop(1, "#2b3236"); g.fillStyle = gr; g.fillRect(i * 64 + 6, j * 64 + 6, 52, 52) } });
    const sky = (P, A, B, D, e, us) => { const n = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]), z = (u, v) => { const s = ((u - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (v - A[1])) / n, t = ((B[0] - A[0]) * (v - A[1]) - (u - A[0]) * (B[1] - A[1])) / n; return A[2] + s * (B[2] - A[2]) + t * (D[2] - A[2]) + e };
      const [u0, u1, v0, v1] = P, q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [u, v, z(u, v)]), uv = us ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 0, 0, 1, 1, 1, 1, 0], k = [0, 1, 2, 0, 2, 3];
      return [[[q[0], q[1], q[2]], [q[0], q[2], q[3]]], k.flatMap(i => [uv[i * 2], uv[i * 2 + 1]])] };
    const Z = [sky([11.7, 13.9, c - 3.3, c + 3.3], Q, BL, BR, .1, 0), sky([14.0, 17.3, c - 6.3, c - 4.5], Q, BL, f[0], .1, 1), sky([14.0, 17.3, c + 4.5, c + 6.3], Q, BR, f[4], .1, 1)];
    for (const [i, q] of Z.entries()) { const [a, b, d] = q[0][0].map(x => P3(...x)), e = P3(...q[0][1][2]), nr = b.clone().sub(a).cross(e.clone().sub(a)).normalize(); if (nr.y < 0) nr.negate(); const f = (s, t) => a.clone().lerp(b, s).lerp(e.clone().lerp(d, s), t).addScaledVector(nr, .02), nx = i ? 4 : 2, ny = i ? 2 : 4, L = [];
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) L.push([[.1, .1], [.9, .1], [.9, .9], [.1, .9]].map(([s, t]) => f((x + s) / nx, (y + t) / ny))); pane("court|sky", L, nr, { plane: false }) }   // v541: strešné okná odrážajú oblohu
    mesh(Z.flatMap(q => q[0]), M({ map: skyT, roughness: .25, metalness: .15 }), Z.flatMap(q => q[1]));
    // nástenné svietidlá (nerez) po bokoch hrany provy vo výške ~2,7 m
    const mLampS = M({ color: 0x9a9c9c, emissive: 0x3a3a38, roughness: .4 }), mLampG = new THREE.MeshBasicMaterial({ color: 0xfff1cc });
    for (const s of [-1, 1]) { const p = P3(uOf(.36) + .08, c + s * .36, 2.7), l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .26, 10), mLampS); l.position.copy(p); G.add(l);
      const gl = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .05, 10), mLampG); gl.position.copy(p); gl.position.y -= .15; G.add(gl) } }
  const addH = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m };
  // lucerny na konzolách pri rohoch sály (na nízkych spojovacích častiach), čierne šesťboké so svetlým sklom
  { const mBk = M({ color: 0x1e1e1c, roughness: .5 }), mLg = M({ color: 0xf3e6c2, emissive: 0xb09a60, roughness: .3 });
    for (const s of [-1, 1]) { const g0 = new THREE.Group(); g0.position.copy(P3(uL, c + s * (gw + 2.2), 2.9)); g0.rotation.y = RU; G.add(g0);
      addH(g0, new THREE.BoxGeometry(.55, .04, .04), mBk, .27, .18, 0);
      addH(g0, new THREE.CylinderGeometry(.13, .1, .34, 6), mLg, .5, -.06, 0); addH(g0, new THREE.ConeGeometry(.17, .14, 6), mBk, .5, .18, 0);
      addH(g0, new THREE.CylinderGeometry(.1, .08, .05, 6), mBk, .5, -.25, 0) } }
  // kvetináče s guľovitými stromčekmi pri vchode a pri presklení (foto 5, street view)
  { const mPot = M({ color: 0x3b3a38, roughness: .7 }), mBox = M({ color: 0x4f7a35, roughness: .95 }), mStem = M({ color: 0x6a5038 });
    for (const [du, dv] of [[2.05, .75], [.65, 2.6], [.65, -2.6], [.6, -6.4], [.6, 6.4]]) { const g0 = new THREE.Group(); g0.position.copy(P3(uF + du, c + dv, .06)); g0.rotation.y = RU; G.add(g0);
      addH(g0, new THREE.BoxGeometry(.48, .5, .48), mPot, 0, .25, 0); addH(g0, new THREE.CylinderGeometry(.025, .03, .55, 5), mStem, 0, .75, 0); addH(g0, new THREE.SphereGeometry(.3, 12, 9), mBox, 0, 1.1, 0); const hb = brk(new THREE.Mesh(new THREE.BoxGeometry(.6, 1.4, .6), mColl), "kvetináč", [-.31, .31, -.75, .75, -.31, .31], "plant", [1.4, 5]); hb.position.y = .7; hb.userData.noBall = 1; g0.add(hb); for (const m of g0.children) if (m !== hb) m.userData.noColl = 1 } }
  // dlažba a trávniky na nádvorí (tenká plocha nad terénom), živé ploty; dva smreky stoja PRED budovou, mimo nádvoria (Martin 24.11.)
  // v517 (Martin 22.12.): nádvorie = tá istá sivá zámková dlažba ako chodníky a parkovisko (rovnaké súradnice a smer vzoru), trávnik pri krídlach zvlášť
  // v530: trávniky a kríky pri krídlach odstránené (snímka 2023 aj foto 5: celé nádvorie je dláždené); na ich mieste schodíky k bočným dverám,
  // sivý okapový chodník okolo krídel, záhon a živý plot pred čelami krídel (obe dronové fotky, snímka 2023) – plot kopíruje dnešný chodník
  { const U0 = uL, U1 = C.wing, an = Math.atan2(v[1], v[0]), ca = Math.cos(an), sa = Math.sin(an);
    const quad = (x0, x1, y0, y1, h) => [[[x0, y0, h], [x1, y0, h], [x1, y1, h]], [[x0, y0, h], [x1, y1, h], [x0, y1, h]]];
    const uvB = T => { const uv = []; for (const t of T) for (const q of t) { const [e, n] = at(q[0], q[1]); uv.push((e * ca + n * sa) / BEH_U, (-e * sa + n * ca) / BEH_V) } return uv };
    const T = [...quad(U0, U1, b0, b1, .06), ...quad(U1, U1 + .8, -.7, WS, .06), ...(C.porch ? quad(0, C.porch - 1.55, -.53, 0, .06) : []), ...quad(U1, U1 + .8, C.L - WN, C.L + .8, .06), ...(C.wash ? [...quad(4.4, U1, C.L, C.L + .8, .06), ...quad(-.6, 4.4, C.L, C.L + .6, .06), ...quad(-.6, 0, 36.1, C.L, .06)] : quad(3, U1, C.L, C.L + .8, .06))];
    mesh(T, M({ map: behTex(THREE), roughness: .95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), uvB(T));   // offset: ostré dlaždice trávnika v prehľade majú offset -1/-2 a presvitali cez dlažbu
    const parts = [], tmp = new THREE.Object3D(), mStep = M({ color: 0xc9a98c, roughness: .9 }), mHedge = M({ color: C.porch ? 0x42592a : 0x3f6a2c, roughness: 1 }), mBed = M({ color: 0x7a6a55, roughness: 1 });
    const bx = (m, w, h, dd, a, b, y) => { tmp.position.copy(P3(a, b, y)); tmp.rotation.set(0, RU, 0); tmp.updateMatrix(); parts.push({ g: new THREE.BoxGeometry(w, h, dd), m, M: tmp.matrix.clone() }) };
    bx(mStep, 1.9, .16, 1.1, svc[0][0], WS + .55, .1); bx(mStep, 1.9, .16, 1.1, svc[1][0], C.L - WN - .55, .1);
    bx(mBed, .9, .1, WS + 1.4, U1 + 1.25, WS / 2 + .2, .02); bx(mBed, .9, .1, WN - 1.0, U1 + 1.25, C.L - WN / 2 + .5, .02);
    // živý plot = rad prekrývajúcich sa nepravidelných guľovitých kríkov (jeden mesh)
    const hedge = L => { for (let i = 0; i < L.length - 1; i++) { const [A, B] = [L[i], L[i + 1]], D = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(D / .55));
      for (let k = 0; k < n; k++) { const t = k / n, w = Math.sin(i * 7.3 + k * 2.1), a = A[0] + (B[0] - A[0]) * t, b = A[1] + (B[1] - A[1]) * t, g = new THREE.IcosahedronGeometry(1, 1); g.scale(.5 + .05 * w, .52 + .06 * w, .5 - .05 * w);
        tmp.position.copy(P3(a, b, .42)); tmp.rotation.set(0, i + k * 1.7, 0); tmp.updateMatrix(); parts.push({ g, m: mHedge, M: tmp.matrix.clone() }) } } };
    hedge([[U1 + .3, 14.3], [U1 + 1.75, 12.9], [U1 + 1.95, -1.2], ...(C.porch ? [] : [[30.8, -1.2]])]); hedge([[U1 + .3, 27.9], [U1 + 1.75, 29.4], [U1 + 1.95, C.L + .6]]);
    for (const [u0, u1, w0, w1] of [[U1 + 1.5, U1 + 2.4, -1.6, 13.0], [U1 + 1.5, U1 + 2.4, 29.3, C.L + 1], ...(C.porch ? [] : [[30.4, U1 + 1.6, -1.6, -.8]])]) { const al = w1 - w0 > u1 - u0, n = Math.max(1, Math.round((al ? w1 - w0 : u1 - u0) / 1.5));   // v540: po úsekoch 1,5 m
      for (let i = 0; i < n; i++) { const q = al ? [u0, u1, w0 + (w1 - w0) * i / n, w0 + (w1 - w0) * (i + 1) / n] : [u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, w0, w1], X = (q[1] - q[0]) / 2, Z = (q[3] - q[2]) / 2; brk(collBox(...q, .9), "živý plot", [al ? -X - .4 : -X, al ? X + .4 : X, -.6, .9, al ? -Z : -Z - .4, al ? Z : Z + .4], "plant", [2, 2], { near: .6, burst: 26, size: .2, slow: .7 }) } }
    for (const m of mergeParts(THREE, parts)) { m.receiveShadow = true; m.userData.noColl = 1; m.userData.noBall = 1; G.add(m) }
    // v500/v502: 3 modrasté smreky za nádvorím (polohy z mapy.com 2017). v505 (Martin 21.12., fotka): už nie kužele tu, ale skutočné stromy
    // druhu "s" v apex.json trees (lib/species.js „smrek“: holý kmeň, riedke poschodia konárov s chochlami) – instancing/LOD a kolízia kmeňa ako ostatné stromy.
  }
  // ---- okolie podľa Martinových fotiek (25.11.2026; novšie než mapy.com) ----
  const grp = (e, n, rot = RU) => { const g = new THREE.Group(); g.position.copy(pos(e, n, ground(e, n))); g.rotation.y = rot; G.add(g); return g };
  const add = (g, geo, mat, x = 0, y = 0, z = 0, hit = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); if (hit) hits.push(m); return m };
  const mSteelD = M({ color: 0x3a3a3a, roughness: .5 }), mBlk = M({ color: 0x24211f, roughness: .55, side: THREE.DoubleSide }), mOch = M({ color: 0xeaa246, roughness: .7, side: THREE.DoubleSide }), mSteel = M({ color: 0xb4b6b8, metalness: .5, roughness: .4 });
  const mCanvas = M({ color: 0xe6dcc3, roughness: .9, side: THREE.DoubleSide });   // svetlá plachta zhora (hríby, prístrešky)
  const mCable = new THREE.LineBasicMaterial({ color: 0x8f9396 }), mHid = new THREE.MeshBasicMaterial({ visible: false });
  // štvorcové slnečníky: terasa pred kaštieľom béžové (foto 6), nádvorie čierne/krémové (foto 5)
  const sqUmb = (g, x, z, w, col) => { add(g, new THREE.CylinderGeometry(.05, .05, 2.7, 5), mPole, x, 1.35, z);
    const c = add(g, new THREE.ConeGeometry(w * .707, .55, 4, 1, true), M({ color: col, roughness: .9, side: THREE.DoubleSide }), x, 2.75, z); c.rotation.y = Math.PI / 4 };
  const tentG = (C.tents || []).map(([e, n]) => { const g = grp(e, n); sqUmb(g, 0, 0, 4.2, 0xa3988a); return g });
  // stoly so stoličkami pod slnečníkmi na terase (Martin 25.11. + foto zo street view): okrúhly stôl, 4 ratanové stoličky
  const mRat = M({ color: 0x6f665c, roughness: .95 }), mTop = M({ color: 0x8b8378, roughness: .6 });
  const table = (g) => { add(g, new THREE.CylinderGeometry(.5, .5, .04, 16), mTop, 0, .74, 0); add(g, new THREE.CylinderGeometry(.04, .04, .72, 6), mSteelD, 0, .37, 0);
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4, cg = new THREE.Group(); cg.position.set(Math.cos(t) * .85, 0, Math.sin(t) * .85); cg.rotation.y = -t - Math.PI / 2; g.add(cg);
      add(cg, new THREE.BoxGeometry(.5, .08, .5), mRat, 0, .45, 0); add(cg, new THREE.BoxGeometry(.5, .5, .07), mRat, 0, .72, -.24);
      for (const [x, z] of [[-.21, -.21], [.21, -.21], [-.21, .21], [.21, .21]]) add(cg, new THREE.BoxGeometry(.05, .42, .05), mRat, x, .21, z);
      // v358: zlomiteľná (lib/chairbreak.js); neviditeľný kváder = kolízia vozíka aj loptičky (nohy a sedák sú na to príliš tenké)
      cg.userData.chair = true; const px = new THREE.Mesh(chProxyG, chProxyM); px.position.y = .48; px.userData.chairProxy = true; px.userData.noMerge = true; cg.add(px); chairs.push(cg) } };
  const chairs = [], chProxyG = new THREE.BoxGeometry(.56, .96, .56), chProxyM = new THREE.MeshBasicMaterial({ visible: false });
  // v540: slnečník so stolom = jeden predmet (stolička má vlastné rozbíjanie)
  const umbBrk = (g, r, n) => { for (const m of g.children) if (m.isMesh) m.userData.noColl = 1; const q = brk(new THREE.Mesh(new THREE.BoxGeometry(.7, 2.2, .7), mHid), n, [-r, r, -1.15, 2.1, -r, r], "wood", [1.2, 4.5], { list: () => [g] }); q.position.y = 1.1; q.userData.noBall = 1; q.userData.noMerge = true; g.add(q) };
  for (const g of tentG) { table(g); umbBrk(g, 3, "slnečník so stolom") }
  for (const [a, b, k] of C.cups || []) { const [e, n] = at(a, C.L / 2 + b), g = new THREE.Group(); g.position.copy(pos(e, n, base + .06)); g.rotation.y = RU; G.add(g); sqUmb(g, 0, 0, 3.6, k ? 0xe9e3cf : 0x262524); umbBrk(g, 2.7, "slnečník") }
  // v530: čierne kovové stoly so stoličkami v nádvorí (foto 5) – jeden zlúčený mesh
  { const parts = [], tmp = new THREE.Object3D(), mK = M({ color: 0x2b2a29, roughness: .6 }), mG2 = M({ color: 0x4a5250, roughness: .25 });
    const set = (P, ry) => { const o = new THREE.Matrix4().compose(P, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, 1, 1));
      const bx = (m, w, h, d, x, y, z, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(0, 0, rz); tmp.updateMatrix(); parts.push({ g: new THREE.BoxGeometry(w, h, d), m, M: o.clone().multiply(tmp.matrix) }) };
      bx(mG2, 1.3, .04, .85, 0, .73, 0); for (const x of [-.58, .58]) for (const z of [-.36, .36]) bx(mK, .04, .72, .04, x, .36, z);
      for (const [x, z] of [[-1, -.22], [-1, .3], [1, -.3], [1, .22]]) { const s = Math.sign(x); bx(mK, .46, .04, .46, x, .44, z); bx(mK, .04, .5, .46, x + s * .26, .7, z, -s * .18); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) bx(mK, .03, .44, .03, x + a, .22, z + b) } };
    for (const [a, b] of [...(C.cups || []), [29.8, 4.4], [29.8, 8.0]]) { const y = C.L / 2 + b + .75, p = P3(a, y, .06); set(p, RU); brk(collBox(a - 1, a + 1, y - .4, y + .4, .75), "stôl so stoličkami", [-1.4, 1.4, -.42, .75, -.52, .52], "metal", [1, 3], { snd: "chair" }) }
    for (const m of mergeParts(THREE, parts)) { m.userData.noColl = 1; G.add(m) } }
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
  const barDoors = [];
  function bar(g) { const R = 2.5, Ri = 2.02, HB = 1.1, PL = .16, GAP = .36;   // polomer, vnútorná stena, výška dosky, sokel, uhol otvoru dverí (~0,9 m)
    g.updateMatrixWorld(true); const cc = at(C.wing / 2, C.L / 2), lc = g.worldToLocal(pos(cc[0], cc[1], 0)), ad = C.barDoor != null ? C.barDoor * Math.PI / 180 : Math.atan2(lc.z, lc.x);   // v496: C.barDoor = uhol dverí v stupňoch (lokálne); 195° = k cvičným greenom (Martin)   // smer dverí ku klubovni (lokálne x,z)
    const a0 = ad + GAP / 2, aL = Math.PI * 2 - GAP;   // pult = oblúk od a0 dĺžky aL (mimo otvoru)
    const th = a => Math.PI / 2 - a;                   // náš uhol (x=cos,z=sin) -> theta CylinderGeometry (x=sin,z=cos), smer theta opačný
    const arcCyl = (r, h, y, as, al, mat, seg) => { const geo = new THREE.CylinderGeometry(r, r, h, seg, 1, true, th(as + al), al); return add(g, geo, mat, 0, y, 0) };
    const sl = arcCyl(R, HB - PL, PL + (HB - PL) / 2, a0, aL, mSlat, 48); sl.userData.noColl = 1; slatTex.repeat.set(4, 1.6);
    arcCyl(R - .05, PL, PL / 2, a0, aL, mPlinth, 48).userData.noColl = 1;
    arcCyl(Ri, HB - .05, (HB - .05) / 2, a0, aL, mInner, 40).userData.noColl = 1;
    const ann = (r1, r2, as, al, d, mat, y) => { const P = [], n = 48, q = (a, b, c, e) => P.push(...a, ...b, ...c, ...a, ...c, ...e), pt = (r, a, h) => [Math.cos(a) * r, h, Math.sin(a) * r];   // v540: po dielikoch, aby sa dal vylomiť úsek pultu
      for (let k = 0; k < n; k++) { const a = as + al * k / n, b = as + al * (k + 1) / n; q(pt(r1, a, y + d), pt(r1, b, y + d), pt(r2, b, y + d), pt(r2, a, y + d)); q(pt(r1, a, y), pt(r2, a, y), pt(r2, b, y), pt(r1, b, y)); q(pt(r2, a, y), pt(r2, a, y + d), pt(r2, b, y + d), pt(r2, b, y)); q(pt(r1, a, y), pt(r1, b, y), pt(r1, b, y + d), pt(r1, a, y + d)) }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals(); return add(g, geo, mat) };
    ann(Ri - .06, R + .1, a0, aL, .06, mTopD, HB).userData.noColl = 1;                 // tmavá doska s presahom von
    ann(Ri - .48, Ri, a0 + .1, aL - .2, .05, mInner, .86).userData.noColl = 1;         // vnútorný nižší pracovný pult (spodok zakrytý vnútornou stenou)
    for (const a of [a0, a0 + aL]) { const b = add(g, new THREE.BoxGeometry(R - Ri, HB, .05), mInner, Math.cos(a) * (R + Ri) / 2, HB / 2, Math.sin(a) * (R + Ri) / 2); b.rotation.y = -a; b.userData.noColl = 1 }   // čelá pri dverách
    { const a = ad + Math.PI * .8, x = Math.cos(a) * (Ri - .25), z = Math.sin(a) * (Ri - .25), k = add(g, new THREE.BoxGeometry(.42, .38, .36), M({ color: 0x2a2a2a, roughness: .4, metalness: .4 }), x, 1.12 + .19, z); k.rotation.y = -a; k.userData.noColl = 1;
      const f = add(g, new THREE.BoxGeometry(.06, .16, .3), M({ color: 0xa82a22, roughness: .4 }), x + Math.cos(a) * .2, 1.12 + .26, z + Math.sin(a) * .2); f.rotation.y = -a; f.userData.noColl = 1 }   // kávovar (foto)
    // kolízia: 18 neviditeľných kvádrov pozdĺž pultu (x = radiálne, z = tangenta) + 1 v otvore dverí (vozík sa dnu nezmestí)
    const box = (as, al) => { const am = as + al / 2, len = 2 * R * Math.sin(al / 2) + .06, m = new THREE.Mesh(new THREE.BoxGeometry(R - Ri + .1, HB + .06, len), mHid);
      m.position.set(Math.cos(am) * (R + Ri) / 2, (HB + .06) / 2, Math.sin(am) * (R + Ri) / 2); m.rotation.y = -am; m.userData.noBall = 1; g.add(m);
      const da = a => Math.abs(Math.atan2(Math.sin(a - am), Math.cos(a - am))), sel = (x, y, z) => { const r = Math.hypot(x, z); return y < 1.7 && r > 1.35 && r < 2.8 && da(Math.atan2(z, x)) <= al / 2 + .001 };   // v540: úsek pultu
      return brk(m, "bar", [-2.8, 2.8, -.1, 1.7, -2.8, 2.8], "wood", [2.5, 2.5], { o: g, sel, list: () => [g], burst: 26, size: .17, slow: .6, dmg: 1, clr: [0xc9a878, 0xb08a5a, 0x2b2826, 0xb9b5ae] }) };
    for (let k = 0; k < 18; k++) box(a0 + aL * k / 18, aL / 18); const doorC = box(ad - GAP / 2, GAP);
    // dvierka z latiek (pánt pri a0, otvárajú sa von) + zdvíhacia doska pultu nad nimi (pánt pri druhom okraji otvoru, zdvihne sa nahor)
    const ga = ad - GAP / 2 + .01, gl = GAP - .02, hA = ga + gl, hx = Math.cos(hA) * R, hz = Math.sin(hA) * R, DH = HB - PL - .08;
    const dsh = new THREE.Shape(); dsh.absarc(0, 0, R, ga, hA, false); dsh.absarc(0, 0, R - .05, hA, ga, true);
    const dg = new THREE.ExtrudeGeometry(dsh, { depth: DH, bevelEnabled: false, curveSegments: 8 }); dg.rotateX(Math.PI / 2); dg.translate(-hx, DH, -hz);
    { const uv = dg.attributes.uv, P = dg.attributes.position; for (let q = 0; q < uv.count; q++) uv.setXY(q, Math.atan2(P.getZ(q) + hz, P.getX(q) + hx) / (Math.PI * 2), P.getY(q) / (HB - PL)) }   // latky ako na stene
    const dP = new THREE.Group(); dP.position.set(hx, PL, hz); g.add(dP);
    const dm = new THREE.Mesh(dg, mSlat); dm.castShadow = true; dm.userData.noColl = 1; dm.userData.noBall = 1; dP.add(dm);
    const fP = new THREE.Group(); fP.rotation.order = "YXZ"; fP.position.set(Math.cos(ga) * (R + Ri) / 2, HB, Math.sin(ga) * (R + Ri) / 2); fP.rotation.y = -ga; g.add(fP);
    const fw = 2 * R * Math.sin(gl / 2), fm = new THREE.Mesh(new THREE.BoxGeometry(R - Ri + .16, .06, fw), mTopD); fm.geometry.translate(.02, .03, fw / 2); fm.castShadow = true; fm.userData.noColl = 1; fm.userData.noBall = 1; fP.add(fm); doorC.userData.brk.hide = [dm, fm];
    const mid = new THREE.Vector3(Math.cos(ad) * R - hx, 0, Math.sin(ad) * R - hz).applyAxisAngle(new THREE.Vector3(0, 1, 0), .4), sgn = Math.hypot(mid.x + hx, mid.z + hz) > R ? 1 : -1;   // von = stred dverí sa vzdiali
    barDoors.push({ g, dP, fP, k: 0, man: null, sgn, c: new THREE.Vector3(Math.cos(ad) * (R + .8), .9, Math.sin(ad) * (R + .8)), meshes: [dm, fm], w: new THREE.Vector3() }) }
  C.umbrellas.forEach(([e, n, r], i) => { const g = grp(e, n, RU + Math.PI / 6), H0 = 3.75, rf = 3.0;
    const prof = []; for (let k = 0; k <= 10; k++) { const t = k / 10; prof.push(new THREE.Vector2(.75 + (rf - .75) * Math.pow(t, 2.4), H0 * t)) }
    add(g, new THREE.LatheGeometry(prof, 24), mFun, 0, 0, 0, true);
    // v530 (dron + letecké snímky): zhora svetlá plachta z 12 dielov s tmavými švami, takmer kruhový okraj, v strede tmavý lievik s rebrami; zospodu okrová (foto 1–3)
    const ring = [], N = 12, ri = 1.35, h1 = H0 + .06; for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2; ring.push([Math.cos(t) * r, H0 + (k % 2 ? .3 : .42), Math.sin(t) * r, Math.cos(t) * ri, h1, Math.sin(t) * ri]) }
    const top = [], bot = [], rim = [], hole = [];
    for (let k = 0; k < N; k++) { const a = ring[k], b = ring[(k + 1) % N], A = a.slice(0, 3), B = b.slice(0, 3), Ai = a.slice(3), Bi = b.slice(3), c = [0, H0 - .05, 0];
      top.push(...Ai, ...B, ...A, ...Ai, ...Bi, ...B); hole.push(...c, ...Bi, ...Ai); bot.push(c[0], c[1] - .08, c[2], A[0], A[1] - .08, A[2], B[0], B[1] - .08, B[2]);
      rim.push(...A, ...B, B[0], B[1] - .24, B[2], ...A, B[0], B[1] - .24, B[2], A[0], A[1] - .24, A[2]) }
    for (const [arr, mat] of [[top, mCanvas], [bot, mOch], [rim, mBlk], [hole, mBlk]]) { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); gg.computeVertexNormals(); add(g, gg, mat, 0, 0, 0, true) }
    for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2, y1 = ring[k][1], L = r - ri, rb = add(g, new THREE.BoxGeometry(Math.hypot(L, y1 - h1), k % 2 ? .06 : .1, k % 2 ? .05 : .09), mBlk, Math.cos(t) * (r + ri) / 2, (h1 + y1) / 2 + .03, Math.sin(t) * (r + ri) / 2); rb.rotation.order = "YXZ"; rb.rotation.y = -t; rb.rotation.z = Math.atan2(y1 - h1, L); rb.userData.noColl = 1 }
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2, rb = add(g, new THREE.BoxGeometry(r - 1, .22, .16), mBlk, Math.cos(t) * (r + 1) / 2, H0 - .06, Math.sin(t) * (r + 1) / 2); rb.rotation.order = "YXZ"; rb.rotation.y = -t; rb.rotation.z = .08 }
    add(g, new THREE.CylinderGeometry(.09, .12, 3.2, 8), mSteel, 0, H0 + 1.5, 0);
    const L = []; for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2; L.push(0, H0 + 3, 0, Math.cos(t) * r * .7, H0 + .25, Math.sin(t) * r * .7) }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, mCable));
    if (i === (C.bar ?? 0)) bar(g) });
  // oblúkové prístrešky na vozíky (foto 2, 7, 8): tmavé zahnuté rebrá, béžová plachta, otvorené k ihrisku; dĺžka s pozdĺž hlavného krídla
  // (mHid je definovaný vyššie pri bare)
  // drevený prístrešok (v519 pro shop, v520 aj prístrešky na vozíky – Martin 22.12., na fotke sú rovnaké): dva oblúky chrbtami k sebe pozdĺž lokálnej osi x,
  // dĺžka s, n polí (n + 1 lepených rebier), okrová plachta, oceľové stožiare v x = ±mx so vzperami. Vráti diely (parts) na doplnenie a zlúčenie cez mergeParts
  const mRib = M({ color: 0x54392a, roughness: .6 }), mFrm = M({ color: 0x35261d, roughness: .6 }), mTube = M({ color: 0xe4e3dc, roughness: .45 }), mBin = M({ color: 0x94734c }), mBeam = M({ color: 0x5e4230, roughness: .7 });
  const mCloth = M({ color: 0xe9c886, roughness: .9, side: THREE.DoubleSide, emissive: 0xc98a3a, emissiveIntensity: .22 });   // plachta presvitá – zospodu nesmie byť tmavá
  function woodHoods(g, s, n, mx) { const bay = s / n;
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
      for (let b = 0; b <= n; b++) { const x = -s / 2 + b * bay, rg = new THREE.ExtrudeGeometry(ribS, { depth: .14, bevelEnabled: false }); rg.translate(0, 0, -.07); put(rg, mRib, x, 0, 0, -sg * Math.PI / 2) }
      for (let k = 0; k < N; k++) { const [w0, y0] = mid[k], [w1, y1] = mid[k + 1]; if (y1 < .4) continue; const z0 = w0 * sg, z1 = w1 * sg; cl.push(-s / 2, y0, z0, -s / 2, y1, z1, s / 2, y1, z1, -s / 2, y0, z0, s / 2, y1, z1, s / 2, y0, z0) }
      const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(cl, 3)); cg.computeVertexNormals(); add(g, cg, mCloth, 0, 0, 0, true).userData.noColl = 1;
      { const tl = []; for (let k = 0; k < N; k++) { const P = q => { const t = q / N, d = crv.getTangent(t), o = out[q]; return [o[1] - d.x * .03, (o[0] + d.y * .03) * sg] }, [y0, z0] = P(k), [y1, z1] = P(k + 1); if (y1 < .4) continue; tl.push(-s / 2, y0, z0, -s / 2, y1, z1, s / 2, y1, z1, -s / 2, y0, z0, s / 2, y1, z1, s / 2, y0, z0) }   // v530: zhora je plachta svetlá (dron, snímka 2023), okrová len zospodu
        const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tl, 3)); tg.computeVertexNormals(); const tm = add(g, tg, mCanvas); tm.userData.noColl = 1; tm.userData.noBall = 1 }
      for (const [w, y] of [near(inn, .42), near(inn, 1.6), inn[17], inn[N - 2]]) box(mRib, s, .1, .1, 0, y + .06, w * sg);       // pozdĺžne priečky medzi rebrami
      for (let b = 0; b < n; b++) { const x0 = -s / 2 + b * bay + .1, x1 = x0 + bay - .2, A = near(inn, .5), B = near(inn, 1.6), D = inn[14];     // zavetrovacie lanká do X
        for (const [p, q] of [[A, B], [B, D]]) { rod(mSteel, .008, [x0, p[1], p[0] * sg], [x1, q[1], q[0] * sg]); rod(mSteel, .008, [x1, p[1], p[0] * sg], [x0, q[1], q[0] * sg]) } } }
    // stožiare v medzere medzi prístreškami a rúrkové vzpery na rebrá
    for (const x of [-mx, mx]) { put(new THREE.CylinderGeometry(.13, .13, 4.5, 14), mTube, x, 1.95, 0);
      for (const sg of [1, -1]) for (const dx of [-bay, bay]) rod(mTube, .035, [x, 4.0, 0], [x + dx * .98, 3.36, 2.5 * sg]) }
    return { parts, put, box, rod, inn, near } }
  // [e, n, šírka, rot]: rot=1 → otvor k hríbom/terase, rot=2 → opačne; dvojice stoja chrbtami k sebe (Martin 25.11.); každý prístrešok 2 rebrá-polia ≈ 2 vozíky
  // golfové vozíky (Martin 25.11.): biele, strecha na 4 stĺpikoch, prídou čelom von z prístrešku; zopár miest voľných
  // v306: model vozíka je spoločný s prenájmom vozíka (cartModel nižšie); parkované vozíky sa vracajú v carts (klik = ponuka prenájmu)
  const carts = [];
  const cart = (g, x, z) => { const c = cartModel(THREE, { num: carts.length + 1 }); c.position.set(x, 0, z); g.add(c); carts.push(c) };
  (C.pergolas || []).forEach(([e, n, s, r], i, L) => {
    const g = grp(e, n, RU + (r === 1 ? Math.PI / 2 : r === 2 ? -Math.PI / 2 : 0));
    for (const k of [0, 1]) if ((i * 2 + k) % 5 !== 3) cart(g, -.4, (k ? 1 : -1) * s / 4);
    if (i % 2) return;                                                        // konštrukcia je spoločná pre dvojicu (rot 1 + rot 2)
    const q = L[i + 1], h = grp((e + q[0]) / 2, (n + q[1]) / 2);
    for (const m of mergeParts(THREE, woodHoods(h, s, 4, s / 4).parts)) { m.receiveShadow = true; m.userData.noColl = 1; h.add(m) }
    // v487 (Martin: „už sa tam nedá zaparkovať“): vozík narazí len do chrbta, otvorenou stranou a bokmi pod strechu vojde (neviditeľný kváder)
    const wb = new THREE.Mesh(new THREE.BoxGeometry(s + .2, 1.7, .8), mHid); wb.position.set(0, .85, 0); wb.userData.cartWall = 1; wb.userData.noBall = 1; h.add(wb) });
  // presklený obchod / pro shop – v519 (Martin 22.12., detailná fotka od terasy + letecká snímka): dva dlhé oblúkové prístrešky chrbtami k sebe rovnobežne s u,
  // každý 6 lepených drevených rebier (5 polí) s okrovou plachtou. Pod prvým (vyložený k vchodu, −v) stojí sklenená predajňa v 3 stredných poliach – 3 veľké tabule
  // na dlhej strane, 2 na čele; krajné polia a druhý prístrešok (k parkovisku, +v) sú otvorené. Medzi nimi 2 oceľové stožiare so vzperami.
  // Lokálne: x = u, z = −v; w = vzdialenosť od chrbta prístrešku von. C.shop = [e, n, dĺžka]
  if (C.shop) { const [e, n, s] = C.shop, g = grp(e, n), bay = s / 5, X = bay * 1.5, WG = 3.3, YB = .28, YT = 2.4, YH = 2.84;
    const { parts, put, box, rod, inn, near } = woodHoods(g, s, 5, X);
    // rám predajne: sokel, stĺpiky, vysoký drevený veniec
    box(mFrm, 2 * X + .1, YB + .3, .14, 0, (YB - .3) / 2, WG); box(mBeam, 2 * X + .16, YH - YT, .16, 0, (YH + YT) / 2, WG);
    for (let k = 0; k <= 3; k++) box(mFrm, k % 3 ? .12 : .18, YH - YB, .18, -X + k * bay, (YH + YB) / 2, WG);
    for (const x of [-X, X]) { const w0 = .5, wb = near(inn, YT)[0] + .1, wm = 1.95;
      box(mFrm, .14, YB + .3, WG - w0, x, (YB - .3) / 2, (WG + w0) / 2); box(mFrm, .15, YH - YT, WG - wb, x, (YH + YT) / 2, (WG + wb) / 2); box(mFrm, .12, YT - YB, .12, x, (YT + YB) / 2, wm);
      const o = x + Math.sign(x) * .12; rod(mSteel, .014, [o, YH - .2, WG - .16], [o, YB - .02, wm + .12]);                               // tiahla so strieborným terčom
      rod(mSteel, .014, [x * .97, YH - .2, WG + .12], [x / 3, YB - .02, WG + .12]);
      for (const [px, py, pz] of [[o, YH - .2, WG - .16], [o, YB - .02, wm + .12], [x * .97, YH - .2, WG + .12], [x / 3, YB - .02, WG + .12]]) put(new THREE.SphereGeometry(.05, 8, 6), mSteel, px, py, pz) }
    // v541: sklo so skutočným odrazom (predtým namaľovaná obloha a stromy), cez ktoré vidno dnu; čelá sú priehľadnejšie
    g.updateMatrix(); { PRB.shop = [WG + 4.5, WG + .5].flatMap(z => { const i = new THREE.Vector3(0, 0, z).applyMatrix4(g.matrix).sub(P3(0, 0, 0)); return [i.dot(NU), i.dot(NV)] }) }
    paneGeo("shop", new THREE.PlaneGeometry(2 * X, YT - YB), g.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(0, (YT + YB) / 2, WG)), { see: .5 });
    const es = new THREE.Shape([[WG, YB], [WG, YT], ...inn.filter(q => q[1] > YB && q[1] < YT).reverse(), [near(inn, YB)[0], YB]].map(([w, y]) => new THREE.Vector2(w, y)));
    for (const sx of [1, -1]) { const eg = new THREE.ShapeGeometry(es), Q = eg.attributes.position, U = eg.attributes.uv; for (let i = 0; i < Q.count; i++) { U.setXY(i, Q.getX(i) / 5, (Q.getY(i) - YB) / (YT - YB)) }
      eg.rotateY(-Math.PI / 2); if (sx > 0) { const I = eg.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t } eg.computeVertexNormals() }   // čelá smerujú von
      paneGeo("shop|" + sx, eg, g.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(sx * X, 0, 0)), { see: .3 }) }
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
    for (const [w, h, d, x, z, n, v2] of [[2 * X + .2, 2.4, WG - .1, 0, (WG + .2) / 2], [s + .1, 1.7, .9, 0, 0], [1.9, 2, .45, 4, -3.05, "informačnú tabuľu", [2, 4.5]], [1.4, .95, .6, 4, -6.1, "koše", [1.4, 3.5]]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mHid); q.position.set(x, h / 2, z); q.userData.noBall = 1; g.add(q); if (n) brk(q, n, [-w / 2 - .1, w / 2 + .1, -h / 2 - .35, h / 2 + .35, -d / 2 - .1, d / 2 + .1], "wood", v2) }
    // v540: výklady predajne (celá tabuľa skla vypadne, rám ostane)
    opn(g, 0, 0, WG, 0, { n: "výklad", w: 2 * X, h: YT - YB, y: YB, k: "glass", d: [-.02, .02], flat: true, near: .05 });
    for (const sx of [1, -1]) opn(g, sx * X, 0, (WG + .35) / 2, sx * Math.PI / 2, { n: "výklad", w: WG - .2, h: YT - YB, y: YB, k: "glass", d: [-.02, .02], flat: false, near: .3, v: 1.5 }) }
  // hlavný vstup v strede SZ fasády, C.door = v (m od W rohu). v530 (Martin 23.12., detailná fotka): pieskovcový portál – stĺpiky s pätkou a rímsou,
  // stlačený oblúk s vyrezávaným klenákom (voluty), biela hliníková stena: dvojkrídlové dvere s C madlami, bočné svetlíky a oblúkový nadsvetlík,
  // travertínový podest so schodom, tmavá rohož, nerezový kôš, lampa, čierny zvod. Mierka: dverné krídlo 2,1 m. Lokálne −x = von, +z = na fotke vpravo.
  if (C.door != null) { const g = new THREE.Group(); g.position.copy(P3(0, C.door, 0)); g.rotation.y = RU; G.add(g);
    const parts = [], tmp = new THREE.Object3D(), st = .16, PF = -.02;   // st = výška podesty, PF = rovina zasklenia
    const put = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { tmp.position.set(x, y + st, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); parts.push({ g: geo, m, M: tmp.matrix.clone() }) };
    const box = (m, w, h, d, x, y, z, ...r) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z, ...r);
    const mSt = M({ color: 0xdcbb88, roughness: .95, emissive: 0x5a4426, emissiveIntensity: .35 }), mStD = M({ color: 0xa9834f, roughness: .95 }), mAl = M({ color: 0xf4f6f8, roughness: .4 }), mSs = M({ color: 0xc4c7ca, metalness: .55, roughness: .35 }), mMat = M({ color: 0x1b1a1c, roughness: 1 }), mBk = M({ color: 0x1d201f, roughness: .5 }), mLg = M({ color: 0xf3e6c2, emissive: 0x8a7a50, roughness: .4 });
    // elipsovité oblúky: vnútorný a = 1,46 / b = 1,03, vonkajší a = 1,88 / b = 1,48, päta vo výške 1,72 m
    const Y0 = 1.72, ell = (a, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return [a * Math.cos(t), Y0 + b * Math.sin(t)] });
    const ext = (P, dep, x, m) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a, b))), { depth: dep, bevelEnabled: false }); q.rotateY(-Math.PI / 2); put(q, m, x, 0, 0) };   // tvar (z, y), vysunutý do −x
    const ring = (a0, b0, a1, b1) => [...ell(a1, b1), ...ell(a0, b0).reverse()];
    ext(ring(1.46, 1.03, 1.88, 1.48), .17, .02, mSt); ext(ring(1.76, 1.36, 1.88, 1.48), .05, -.15, mSt); ext(ring(1.46, 1.03, 1.52, 1.09), .03, -.15, mStD);   // oblúk, vonkajšia lišta, vnútorná hrana
    for (const q of [-1, 1]) { const z = q * 1.67; box(mSt, .2, Y0 - .2, .42, -.08, (Y0 - .2) / 2, z); box(mSt, .3, .24, .52, -.11, .12, z); box(mStD, .27, .03, .47, -.11, .255, z);   // stĺpik, pätka
      box(mSt, .27, .2, .48, -.1, Y0 - .1, z); box(mStD, .29, .03, .5, -.11, Y0 - .21, z); box(mStD, .29, .03, .5, -.11, Y0 + .01, z); box(mStD, .02, .1, .3, -.24, Y0 - .1, z);          // rímsa (impost) s kazetou
      put(new THREE.TorusGeometry(.13, .02, 5, 18, Math.PI), mStD, -.16, Y0 + .03, z, 0, Math.PI / 2, 0);                                                                                     // polkruh nad rímsou
      { const t = Math.PI * (q > 0 ? .28 : .72); box(mStD, .02, .46, .02, -.155, Y0 + 1.255 * Math.sin(t), 1.67 * Math.cos(t), Math.PI / 2 - Math.atan2(1.255 * Math.sin(t), 1.67 * Math.cos(t))) } }   // škáry medzi klenákmi
    // klenák: lichobežník, dve voluty (špirály) a stredový list
    ext([[-.23, 2.72], [.23, 2.72], [.33, 3.25], [-.33, 3.25]], .12, -.15, mSt);
    for (const q of [-1, 1]) { const P = []; for (let i = 0; i <= 26; i++) { const t = i / 26, r = .115 * (1 - t * .8), a = t * Math.PI * 3.4; P.push(new THREE.Vector3(0, r * Math.sin(a + .6), -q * r * Math.cos(a + .6))) }
      const tb = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, .026, 5); put(tb.clone(), mSt, -.3, 2.88, q * .15); put(tb, mSt, -.3, 3.12, q * .2, 0, 0, 0, 0);
      put(new THREE.SphereGeometry(.035, 8, 6), mSt, -.3, 2.88, q * .15); put(new THREE.TorusGeometry(.1, .022, 5, 14), mSt, -.18, 3.02, q * .37, 0, Math.PI / 2, 0) }
    put(new THREE.SphereGeometry(.06, 8, 8).scale(.6, 2.6, 1), mStD, -.27, 3.0, 0);
    // zasklenie: jedna plocha so skutočným odrazom (v541), pod ňou tmavý interiér
    { const q = new THREE.ShapeGeometry(new THREE.Shape([[-1.46, 0], [1.46, 0], ...ell(1.46, 1.03)].map(([a, b]) => new THREE.Vector2(a, b))), 4); q.rotateY(-Math.PI / 2); g.updateMatrix(); const V2 = (a, b) => new THREE.Vector2(a, b), dr = [V2(-.84, .03), V2(-.84, 2.15), V2(.84, 2.15), V2(.84, .03)], sh = new THREE.Shape([V2(-1.46, 0), V2(1.46, 0), ...ell(1.46, 1.03).map(q => V2(...q))]); sh.holes.push(new THREE.Path(dr));
      add(g, q, M({ color: 0x2b2926, roughness: .9, side: THREE.DoubleSide }), PF + .012, st, 0, true); for (const S of [sh, new THREE.Shape(dr)]) paneGeo("nw|door", new THREE.ShapeGeometry(S, 4).rotateY(-Math.PI / 2), g.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(PF, st, 0))) }   // dvere majú sklo zvlášť – pri rozbití odletí s nimi
    // biele rámy: obvod, dva stĺpiky, priečka, krídla dverí
    const topA = z => Y0 + 1.03 * Math.sqrt(Math.max(0, 1 - (z / 1.46) ** 2)), fx = PF - .03;
    ext(ring(1.41, .98, 1.46, 1.03), .07, PF, mAl); for (const q of [-1, 1]) { box(mAl, .07, Y0, .05, fx, Y0 / 2, q * 1.435); box(mAl, .09, topA(.88), .12, fx, topA(.88) / 2, q * .9) }
    box(mAl, .09, .1, 1.7, fx, 2.2, 0); box(mAl, .07, .05, 2.9, fx, .025, 0); for (const q of [-1, 1]) box(mAl, .06, .06, .5, fx, .06, q * 1.19);
    for (const q of [-1, 1]) { const z = q * .425; for (const e of [-1, 1]) box(mAl, .08, 2.1, .1, fx - .02, 1.08, z + e * .365); for (const [y, h] of [[2.08, .11], [.1, .14]]) box(mAl, .08, h, .83, fx - .02, y, z);   // krídlo
      put(new THREE.TorusGeometry(.14, .02, 8, 18, Math.PI), mAl, fx - .12, 1.08, q * .09, 0, q > 0 ? -Math.PI / 2 : Math.PI / 2, -Math.PI / 2 * 1); for (const y of [.94, 1.22]) box(mAl, .1, .03, .03, fx - .07, y, q * .09);   // C madlá
      for (const y of [.22, 1.05, 1.9]) box(mAl, .06, .1, .05, fx - .05, y, q * .86) }                                                                                                        // pánty
    box(mSs, .03, .03, 2.9, fx - .02, 0, 0);
    // plagát na pravom krídle a červená nálepka na ľavom
    const post = cv(128, 160, (c, w, h) => { c.fillStyle = "#f2f4f5"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fa9cf"; c.fillRect(6, 6, w - 12, 40); c.fillStyle = "#79a05a"; c.fillRect(6, 46, w - 12, 46); c.fillStyle = "#fafafa"; c.fillRect(24, 42, 70, 28); c.fillStyle = "#33434f"; c.fillRect(30, 70, 14, 12); c.fillRect(78, 70, 14, 12); c.fillStyle = "#2c4a6b"; c.fillRect(20, 104, 88, 8); c.fillRect(30, 118, 68, 5); c.fillStyle = "#a33"; c.fillRect(20, 132, 40, 5) });
    { const q = add(g, new THREE.PlaneGeometry(.42, .52), M({ map: post, roughness: .7 }), PF - .012, st + 1.68, .42); q.rotation.y = -Math.PI / 2; q.castShadow = false; q.userData.noColl = 1; q.userData.noBall = 1 }
    box(M({ color: 0xc8322b }), .01, .05, .1, PF - .01, 1.98, -.72);
    // lampa vpravo, nerezový kôš vľavo, čierny zvod s kolenom
    box(mSs, .1, .28, .14, -.06, 2.2, 1.95); box(mLg, .1, .16, .15, -.09, 2.2, 1.95); box(mSs, .15, .04, .2, -.09, 2.35, 1.95); box(mSs, .15, .04, .2, -.09, 2.05, 1.95);
    put(new THREE.CylinderGeometry(.16, .16, .62, 14), mSs, -.32, .31 - st, -2.12); put(new THREE.BoxGeometry(.06, .1, .18), mBk, -.47, .5 - st, -2.12); put(new THREE.CylinderGeometry(.165, .165, .03, 14), mBk, -.32, .63 - st, -2.12);
    put(new THREE.CylinderGeometry(.055, .055, E - .75, 8), mBk, -.1, (E - .75) / 2 - st, -2.45); { const A = new THREE.Vector3(-.1, E - .77 - st, -2.45), B = new THREE.Vector3(-.42, E - .08 - st, -2.6), D = B.clone().sub(A), L = D.length(); tmp.position.copy(A).addScaledVector(D, .5); tmp.position.y += st; tmp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()); tmp.updateMatrix(); parts.push({ g: new THREE.CylinderGeometry(.055, .055, L, 8), m: mBk, M: tmp.matrix.clone() }) }
    for (const y of [2.6, 5.2]) box(mBk, .13, .04, .15, -.08, y, -2.45);
    // podesta z travertínových platní, rohož
    { const TX = travTex(THREE), q = new THREE.BoxGeometry(1.9, st, 4.7), P = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / TRAV_M, (P.getZ(i) + P.getY(i)) / TRAV_M); add(g, q, M({ map: TX, roughness: .9 }), -.95, st / 2, 0, true) }
    box(mMat, .5, .015, 2.0, -.62, .008, 0);
    for (const m of mergeParts(THREE, parts)) { m.receiveShadow = true; m.userData.noColl = 1; m.userData.noBall = 1; g.add(m) }
    opn(g, PF, st, 0, -Math.PI / 2, { n: "dvere kaštieľa", w: 1.7, h: 2.14, y: .02, k: "wood", glass: 1, d: [-.05, .3], hole: { z: .02 } });   // v540
    for (const q of [-1, 1]) opn(g, PF, st, q * 1.19, -Math.PI / 2, { n: "okno", w: .4, h: 1.7, y: .1, k: "glass", d: [-.02, .02], hole: { z: .025 } }); opn(g, 0, st, 1.95, -Math.PI / 2, { n: "lampu", w: .24, h: .5, y: 1.95, k: "glass", d: [-.02, .3], near: .05 });
    { const q = brk(new THREE.Mesh(new THREE.BoxGeometry(.5, .7, .5), mHid), "kôš", [-.24, .24, -.36, .36, -.24, .24], "metal", [1.2, 6]); q.position.set(-.32, .35, -2.12); q.userData.noBall = 1; g.add(q) } }
  // bočný vchod (Martin 23.12., 4 fotky): biele presklené zádverie so špicatým pôdorysom pri južnom krídle. Rozmery z kamier fotiek (ukotvené na osi okien a roh):
  // hrebeň kolmo na stenu, krátke bočné steny, dve šikmé steny do špica; vľavo dve tabule, vpravo úzka tabuľa a dvojkrídlové dvere, žalúzie, sokel 20 cm.
  if (C.porch) { const c = C.porch, HW = 1.55, D1 = .76, D = 2.24, Z0 = .2, ZT = 2.35, ZE = 2.66, ZR = 3.6, parts = [], UP = new THREE.Vector3(0, 1, 0);
    const mW = M({ color: 0xf6f7f5, roughness: .45, emissive: 0x8a8b89 }), mCon = M({ color: 0xa39d90, roughness: .95, emissive: 0x2c2a26 }), mCap = M({ color: 0xb9bbba, roughness: .6, emissive: 0x4c4d4c }), mTile = M({ color: 0xc9c3b8, roughness: .8 }), mHdl = M({ color: 0xd8d9d8, roughness: .4, emissive: 0x6a6b6a });
    const zAt = u => ZR - (ZR - ZE) * Math.abs(u - c) / HW, V = (q, h) => P3(q[0], q[1], h);
    // lišta z A do B (Vector3): w = šírka v rovine steny, t = hrúbka v smere normály n, o = posun von
    const bar = (m, A, B, n, w, t, o = 0) => { const x = B.clone().sub(A), L = x.length(); x.normalize(); const y = n.clone().cross(x).normalize(), z = x.clone().cross(y), g = new THREE.BoxGeometry(L, w, t);
      parts.push({ g, m, M: new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.clone().add(B).multiplyScalar(.5).addScaledVector(n, o)) }) };
    const blT = cv(8, 256, (g, w, h) => { g.fillStyle = "#cfe0da"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = "#a3b9b3"; g.fillRect(0, y, w, 2); g.fillStyle = "#e6f0ec"; g.fillRect(0, y + 4, w, 2) } }), BT = [], BU = [];
    const A0 = [c - HW, 0], A1 = [c - HW, -D1], T = [c, -D], B1 = [c + HW, -D1], B0 = [c + HW, 0];
    // [od, do, delenie 0..1, žalúzie, kľúč skla, dvere od–do]
    for (const [P, Q, S, bl, key, dr] of [[A0, A1, [0, 1], 0, "a"], [A1, T, [0, .49, 1], 1, "l"], [T, B1, [0, .16, .58, 1], 1, "r", [.16, 1]], [B1, B0, [0, 1], 0, "b"]]) {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), at_ = f => [P[0] + (Q[0] - P[0]) * f, P[1] + (Q[1] - P[1]) * f], X = V(Q, 0).sub(V(P, 0)).normalize(), n = UP.clone().cross(X); if (n.dot(V([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], 0).sub(V([c, 0], 0))) < 0) n.negate();
      const W = (f, h) => V(at_(f), h), top = f => zAt(at_(f)[0]);
      bar(mCon, W(-.01, Z0 / 2), W(1.01, Z0 / 2), n, Z0, .16); bar(mW, W(0, Z0 + .04), W(1, Z0 + .04), n, .08, .08); bar(mW, W(0, ZT), W(1, ZT), n, .1, .08); bar(mW, W(0, top(0) - .05), W(1, top(1) - .05), n, .11, .08);
      S.forEach((f, i) => { const e = i === 0 || i === S.length - 1, k = e ? (i ? 1 - .045 / L : .045 / L) : f; bar(mW, W(k, Z0), W(k, top(f) - .02), n, e ? .1 : .085, .085) });
      for (let i = 1; i < S.length; i++) { const e = .05 / L, a = S[i - 1] + (i === 1 ? .09 / L : e), b = S[i] - (i === S.length - 1 ? .09 / L : e), door = dr && i > 1, y0 = Z0 + .08;
        const rect = (a, b, y0, y1, o) => [W(a, y0), W(b, y0), W(b, y1), W(a, y1)].map(q => q.addScaledVector(n, o));
        if (door) { const w = .055; for (const f of [a + w / L, b - w / L]) bar(mW, W(f, y0), W(f, ZT - .05), n, .11, .07, .025); for (const h of [y0 + .06, ZT - .11]) bar(mW, W(a, h), W(b, h), n, .12, .07, .025);
          for (const h of [.55, 1.3, 2.05]) { const f = i === 2 ? a - .01 / L : b + .01 / L; bar(mW, W(f, h - .06), W(f, h + .06), n, .035, .05, .07) }                                                              // pánty
          if (i === 3) { bar(mHdl, W(a + .055 / L, 1.12), W(a + .055 / L, 1.34), n, .035, .012, .065); bar(mHdl, W(a + .05 / L, 1.29), W(a + .17 / L, 1.29), n, .022, .02, .1) } }                                    // kľučka
        const g = door ? .11 / L : 0, lo = rect(a + g, b - g, y0 + (door ? .12 : 0), ZT - (door ? .17 : .05), door ? .03 : 0);
        pane("sw|p" + key, [lo], n, { see: .22 });
        if (bl && !(dr && i === 1)) { const q = rect(a - .03 / L, b + .03 / L, y0, ZT - .03, -.045), h = (ZT - y0) * 2.2; for (const k of [0, 1, 2, 0, 2, 3]) { BT.push(q[k]); BU.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? h : 0) } }
        pane("sw|p" + key, [[W(a, ZT + .05), W(b, ZT + .05), W(b, top(b) - .1), W(a, top(a) - .1)]], n, { see: .22 });
        if (!door) { const m = W((a + b) / 2, 0); opn(G, m.x, m.y, m.z, Math.atan2(n.x, n.z), { n: "sklo zádveria", w: (b - a) * L, h: ZT - y0 - .05, y: y0, k: "glass", d: [-.06, .03], near: .02, hole: { z: -.02 } }) } }
      if (dr) { const m = W((dr[0] + dr[1]) / 2, 0); opn(G, m.x, m.y, m.z, Math.atan2(n.x, n.z), { n: "bočné dvere", w: (dr[1] - dr[0]) * L - .12, h: ZT - Z0 - .08, y: Z0 + .03, k: "wood", glass: 1, d: [-.06, .16], near: .02, hole: { z: -.02 } }) } }
    { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(BT.flatMap(q => [q.x, q.y, q.z]), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(BU, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M(Object.assign(LIT(blT, .35), { side: THREE.DoubleSide }))); m.userData.noColl = 1; m.userData.noBall = 1; G.add(m) }   // žalúzie
    // sklená strecha: dve roviny od hrebeňa, priečky na 1/3, presah, sivý hrebenáč so zaobleným čelom
    for (const s of [-1, 1]) { const o = .1, k = 1 + o / HW, z = f => ZR + .05 - (ZR - ZE) * f, R0 = P3(c, 0, z(0)), R1 = P3(c, -D - .14, z(0)), E1 = P3(c + s * HW * k, -D1 - .1, z(k)), E0 = P3(c + s * HW * k, 0, z(k)), n = E0.clone().sub(R0).cross(R1.clone().sub(R0)).normalize(); if (n.y < 0) n.negate();
      pane("sw|pt" + (s < 0 ? 0 : 1), [[R0, R1, E1, E0]], n, { see: .28, plane: false });
      bar(mW, E0, E1, n, .09, .07); bar(mW, R1, E1, n, .1, .09, .01); bar(mW, P3(c, -.04, z(0)), P3(c + s * HW * k, -.04, z(k)), n, .08, .07);
      for (const [vv, f] of [[-D1, k], [-(D + D1) / 2, .52]]) bar(mW, P3(c, vv, z(0)), P3(c + s * HW * f, vv, z(f)), n, .06, .07);
      bar(mCap, P3(c + s * .07, 0, z(0) + .02), P3(c + s * .07, -D - .16, z(0) + .02), n, .17, .035) }
    { const tm = new THREE.Object3D(), put = (g, m, u, v, h, ry = 0) => { tm.position.copy(P3(u, v, h)); tm.rotation.set(0, RU + ry, 0); tm.updateMatrix(); parts.push({ g, m, M: tm.matrix.clone() }) };
      const cap = new THREE.CylinderGeometry(.13, .13, .12, 6); cap.rotateX(Math.PI / 2); put(cap, mCap, c, -D - .16, ZR + .05);
      put(new THREE.SphereGeometry(.17, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf6f3ea }), c, -.95, 2.8); put(new THREE.CylinderGeometry(.01, .01, .6, 4), mCap, c, -.95, 3.2);                                 // guľové svietidlo vnútri
      put(new THREE.BoxGeometry(1.0, 2.05, .05), mW, c, -.03, Z0 + 1.02);                                                                                                                                        // vnútorné dvere do krídla (za žalúziami, odhad)
      const slab = (P, h, m) => { const sh = new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a - c, b))), g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); put(g, m, c, 0, 0) };
      slab([A0, A1, T, B1, B0], Z0 - .02, mTile); slab([[c + .05, -D - .02], [c + .1, -D - .42], [c + 1.05, -D - .42], [c + 2.35, -1.45], [c + 2.35, -D1 + .05], [c + HW, -D1 + .05]], .14, mTile);              // podlaha a schodík pred dverami
      // nástenná lampa a vypínač vpravo od zádveria
      put(new THREE.CylinderGeometry(.1, .1, .2, 14), M({ color: 0xe8d9a4, emissive: 0x6b5a2c }), c + 2.35, -.17, 2.42); for (const h of [2.31, 2.53]) put(new THREE.CylinderGeometry(.14, .14, .025, 16), mCap, c + 2.35, -.17, h); put(new THREE.CylinderGeometry(.08, .06, .07, 12), mCap, c + 2.35, -.17, 2.26); put(new THREE.BoxGeometry(.05, .2, .1), mCap, c + 2.35, -.04, 2.42); put(new THREE.BoxGeometry(.08, .08, .03), mW, c + 1.78, -.02, 1.45);
      { const q = P3(c + 2.35, 0, 0); opn(G, q.x, q.y, q.z, Math.atan2(-NV.x, -NV.z), { n: "lampu", w: .28, h: .4, y: 2.2, k: "glass", d: [-.02, .33], near: .05 }) }
      // chodníček medzi stenou a plotom s obrubníkom, hlina pri stene vpravo, poklop v trávniku pri plote (Martin 23.12.: len tento jeden; zelený vrch, betónový prstenec)
      put(new THREE.BoxGeometry(22.5, .1, .06), mCon, 11.35, -.56, .03); put(new THREE.BoxGeometry(C.wing - c - 2.4, .06, 1.1), M({ color: 0x6d5a45, roughness: 1 }), (C.wing + c + 2.4) / 2, -.55, 0);
      for (const [u, vv] of [[16.9, -2.75]]) { put(new THREE.CylinderGeometry(.46, .48, .06, 24), mCon, u, vv, .02); put(new THREE.CylinderGeometry(.36, .38, .05, 24), M({ color: 0x55753a, roughness: 1 }), u, vv, .045) } }
    for (const m of mergeParts(THREE, parts)) { m.receiveShadow = true; m.userData.noColl = 1; m.userData.noBall = 1; G.add(m) }
    // tvarovaný živý plot: uzavreté kusy po ~1,5 m (rozbitie vozíkom), povrch zvlnený podľa polohy, aby kusy nadväzovali
    const lfT = cv(256, 256, (g, w, h) => { g.fillStyle = "#33451c"; g.fillRect(0, 0, w, h); const C_ = ["#26350f", "#4a5f27", "#5d7230", "#6f8138", "#3c5120", "#1d290d"]; for (let i = 0; i < 5200; i++) { g.fillStyle = C_[Math.random() * 6 | 0]; g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 3.14); g.fillRect(-4, -1, 8, 2.2); g.restore() } }), mLf = M(Object.assign(LIT(lfT, .22), { roughness: 1 }));
    const clip = (u0, u1, v0, v1, h) => { const N = Math.max(1, Math.round((u1 - u0) / 1.5)); for (let i = 0; i < N; i++) { const a = u0 + (u1 - u0) * i / N, b = u0 + (u1 - u0) * (i + 1) / N, wd = v1 - v0, mid = (v0 + v1) / 2, g = new THREE.BoxGeometry(b - a, h, wd, 8, 7, 6), Q = g.attributes.position, U = g.attributes.uv, Nr = g.attributes.normal;
        for (let k = 0; k < Q.count; k++) { let x = Q.getX(k) + (a + b) / 2, y = Q.getY(k) + h / 2, z = Q.getZ(k); if (Math.abs(Nr.getX(k)) > .5) U.setXY(k, z / 1.1, y / 1.1); else if (Math.abs(Nr.getY(k)) > .5) U.setXY(k, x / 1.1, z / 1.1); else U.setXY(k, x / 1.1, y / 1.1);
          const j = Math.sin(x * 5.1 + y * 3.7) * .5 + Math.sin(x * 11.3 - z * 7.1 + y * 9.7) * .5, r = Math.min(1, (h - y) / .15), e = Math.abs(z) / (wd / 2); z *= (.93 + .07 * r) * (1 + .07 * j) * (y < .1 ? .9 : 1); y += y > .1 ? .035 * j - .04 * (1 - r) * e * e : 0;
          const end = i === 0 && x < u0 + .01 ? 1 : i === N - 1 && x > u1 - .01 ? -1 : 0; x += end * (.05 + .05 * j); Q.setXYZ(k, x - (a + b) / 2, y - h / 2, z) }
        g.computeVertexNormals(); const m = new THREE.Mesh(g, mLf); m.position.copy(P3((a + b) / 2, mid, h / 2)); m.rotation.y = RU; m.castShadow = m.receiveShadow = true; m.userData.noColl = 1; m.userData.noBall = 1; G.add(m);
        const X = (b - a) / 2; brk(collBox(a, b, v0 + .05, v1 - .05, h), "živý plot", [-X - .05, X + .05, -h / 2 - .1, h / 2 + .15, -wd / 2 - .1, wd / 2 + .1], "plant", [2, 2], { near: .6, burst: 26, size: .2, slow: .7 }) } };
    clip(2.9, c - HW - .15, -1.8, -.75, 1.2); clip(c + 2.75, C.wing + 1.9, -1.4, -.45, .85);
    // kolízia: štvorec otočený o 45° (šikmé steny) + kváder pri stene
    { const q = HW * Math.SQRT2, m = new THREE.Mesh(new THREE.BoxGeometry(q, 2.6, q), mColl); m.position.copy(P3(c, -D + HW, 1.3)); m.rotation.y = RU + Math.PI / 4; m.userData.noMerge = true; G.add(m); collBox(c - HW, c + HW, -D1, 0, 2.6) }
    { const g = grp(...at(c + .4, -D - .13)), b = add(g, new THREE.CylinderGeometry(.14, .14, .62, 20), M({ color: 0xa4a7a8, metalness: .3, roughness: .35, emissive: 0x3c3e40 }), 0, .45, 0), r = add(g, new THREE.CylinderGeometry(.155, .155, .03, 20), M({ color: 0xd4d6d7, roughness: .3, emissive: 0x55585a }), 0, .77, 0), q = brk(new THREE.Mesh(new THREE.BoxGeometry(.3, .8, .3), mHid), "kôš", [-.17, .17, -.42, .45, -.17, .17], "metal", [1.2, 6]); for (const m of [b, r]) m.userData.noColl = 1; q.position.y = .4; q.userData.noBall = 1; g.add(q) } }
  // studňa podľa detailných fotiek (lib/well.js); naráža sa do neviditeľných valcov (múrik s doskou, mreža), pri rozbití zmizne celá sieť, ktorá leží v oblasti b
  if (C.well) { const g = grp(...C.well), wm = buildWell(THREE), mc = new THREE.MeshBasicMaterial({ visible: false }); wm.userData.noColl = 1; wm.userData.noBall = 1; g.add(wm);
    const cyl = (r, y0, y1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 20), mc); m.position.y = (y0 + y1) / 2; m.userData.noMerge = true; g.add(m); return m };
    const wb = brk(cyl(WELL.slab, 0, WELL.h), "studňu", [-1.06, 1.06, -.75, .6, -1.06, 1.06], "stone", [6, 6], { burst: 70, size: .24, slow: .3, dmg: 1, clr: [0xb7a67f, 0xa79d83, 0xdccb92, 0xc08c66, 0x857f72, 0xc9c1b2, 0x666c70] });
    cyl(WELL.ring[1], WELL.h - .35, WELL.top).userData.brk = wb.userData.brk }
  // drevený latkový kôš so žltým vrecom (fotky z ulice 23.12.): pri hospodárskom dome aj pri umývaní palíc
  const mBag = M({ color: 0xe0a526, roughness: .7 }), slatBin = (box, m, mIn, x, y, z) => {
    for (const a of [-.32, .32]) for (const b of [-.25, .25]) box(m, .08, 1.05, .08, x + a, y + .52, z + b); box(m, .78, .05, .62, x, y + 1.06, z); box(mIn, .48, .68, .36, x, y + .5, z);
    for (let i = -2; i <= 2; i++) for (const b of [-.26, .26]) box(m, .08, .66, .025, x + i * .115, y + .5, z + b); for (let i = -1; i <= 1; i++) for (const a of [-.33, .33]) box(m, .025, .66, .08, x + a, y + .5, z + i * .13) };
  // v537 (Martin 23.12., dve fotky od cesty): umývanie palíc pri severnom rohu – biely pult s kamennou doskou, drezom a batériou, 3 čierne stĺpiky s háčikmi (uterák), zelená stojanová kefa,
  // hadica, vedro, kôš; bonsaj pri fasáde. Polohy zamerané z fotky (walkfit.py): u od rohu dovnútra, v od steny von. Lokálne x = u, z = −v od steny (v = C.L).
  if (C.wash) { const [e0, n0] = at(0, C.L), g = grp(e0, n0), parts = [], tmp = new THREE.Object3D(), gy = (x, z) => ground(...at(x, C.L - z)) - ground(e0, n0) + .05;
    const put = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); parts.push({ g: geo, m, M: tmp.matrix.clone() }) }, box = (m, W, H, D, ...a) => put(new THREE.BoxGeometry(W, H, D), m, ...a), cyl = (m, r0, r1, h, ...a) => put(new THREE.CylinderGeometry(r0, r1, h, 12), m, ...a);
    const hid = (W, H, D, x, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mHid); q.position.set(x, gy(x, z) + H / 2, z); g.add(q); return q };
    const mWt = M({ color: 0xf1f2f2, roughness: .45 }), mSt = M({ color: 0xa08c78, roughness: .6 }), mCr = M({ color: 0xc9ced2, metalness: .7, roughness: .25 }), mSk = M({ color: 0x4b4540, roughness: .5 }), mBk = M({ color: 0x23282a, roughness: .6 }), mGn = M({ color: 0x1f6b4a, roughness: .6 }), mHo = M({ color: 0x1f4f4c, roughness: .6 }), mTw = M({ color: 0xf4f6f8, roughness: 1 }), mTw2 = M({ color: 0x7fa9d6, roughness: 1 }), mBl = M({ color: 0x2b62a8, roughness: .5 }), mBr2 = M({ color: 0x2a2522, roughness: 1 }), mWd2 = M({ color: 0x8a7a66, roughness: .9 });
    { const x = .15, z = -1.12, y = gy(x, z), B = [-.42, z + .02], bw = .5, bd = .38;                                                          // pult 1,6 × 0,75 m, drez pri rohu
      box(mWt, 1.6, .84, .75, x, y + .44, z); box(mBk, .06, .06, .02, x - .81, y + .62, z + .05, 0, Math.PI / 2);
      const T = y + .885, X0 = x - .83, X1 = x + .83, Z0 = z - .4, Z1 = z + .4, a0 = B[0] - bw / 2, a1 = B[0] + bw / 2, b0 = B[1] - bd / 2, b1 = B[1] + bd / 2;   // doska okolo otvoru drezu
      for (const [p0, p1, q0, q1] of [[X0, a0, Z0, Z1], [a1, X1, Z0, Z1], [a0, a1, Z0, b0], [a0, a1, b1, Z1]]) box(mSt, p1 - p0, .05, q1 - q0, (p0 + p1) / 2, T, (q0 + q1) / 2);
      box(mSk, bw, .02, bd, B[0], y + .87, B[1]); cyl(mCr, .025, .025, .006, B[0], y + .883, B[1]);
      const fz = b1 + .07; cyl(mCr, .035, .04, .1, B[0], T + .07, fz); cyl(mCr, .014, .014, .42, B[0], T + .3, fz - .1, -.5); put(new THREE.TorusGeometry(.05, .013, 8, 12, Math.PI), mCr, B[0], T + .48, fz - .25, 0, Math.PI / 2); box(mCr, .1, .02, .03, B[0] + .06, T + .11, fz);
      brk(hid(4.4, .95, .8, 1.5, z), "umývanie palíc", [-2.35, 2.35, -.7, 1.0, -.65, .75], "stone", [2.5, 4], { slow: .55, dmg: 1 }) }                                                                                                             // jedna prekážka od pultu po posledný stĺpik – vozík sa medzi ne nesmie zakliniť
    for (const [i, x] of [2.1, 2.95, 3.6].entries()) { const z = -.85, y = gy(x, z); cyl(mBk, .03, .03, 1.3, x, y + .65, z); cyl(mBk, .1, .1, .015, x, y + .01, z); put(new THREE.SphereGeometry(.035, 8, 6), mBk, x, y + 1.31, z);
      for (const s of [-1, 1]) { box(mBk, .09, .014, .014, x + s * .05, y + 1.13, z); box(mBk, .014, .06, .014, x + s * .095, y + 1.155, z) }
      if (i < 2) { for (const [k, h, c] of [[-1, .6, mTw], [1, .52, mTw2]]) put(new THREE.CylinderGeometry(.03, .13, h, 9, 1, false, k).scale(.42, 1, 1), c, x - .1 + k * .012, y + 1.15 - h / 2, z + k * .035) } }   // uteráky na háčikoch
    { const x = 3.0, z = -2.2, y = gy(x, z); box(mBr2, .62, .04, .34, x, y + .02, z); box(mGn, .46, .13, .26, x, y + .13, z); cyl(mGn, .025, .025, 1.0, x, y + .65, z); cyl(mBk, .02, .02, .28, x, y + 1.15, z, 0, 0, Math.PI / 2);   // stojanová kefa: štetiny hore aj po bokoch
      for (const s of [-1, 1]) { box(mBr2, .07, .14, .3, x + s * .27, y + .15, z); cyl(mBk, .018, .018, .45, x + s * .42, y + .11, z + .05, 0, 0, s * 1.15) } for (let i = -4; i <= 4; i++) box(mBr2, .03, .05, .24, x + i * .05, y + .215, z); }
    for (let i = 0; i < 5; i++) put(new THREE.TorusGeometry(.2 + (i % 3) * .035, .013, 6, 24), mHo, 2.25 + (i % 2) * .04, gy(2.25, -1.35) + .02 + i * .022, -1.4 + i * .015, Math.PI / 2);                                             // zvinutá hadica
    { const x = 1.3, z = -1.45, y = gy(x, z); put(new THREE.CylinderGeometry(.16, .12, .3, 18, 1, true), M({ color: 0x2b62a8, roughness: .5, side: THREE.DoubleSide }), x, y + .15, z); cyl(mBl, .12, .12, .01, x, y + .01, z); cyl(M({ color: 0x7fa3b8, roughness: .1 }), .15, .15, .005, x, y + .24, z);
      put(new THREE.TorusGeometry(.16, .006, 6, 20, Math.PI), mCr, x, y + .3, z, .5); cyl(mWd2, .012, .012, .42, x + .06, y + .34, z, 0, 0, -.35); box(mBr2, .05, .1, .05, x + .0, y + .2, z) }                                          // vedro s vodou a ručnou kefou
    slatBin(box, mWd2, mBag, 2.9, gy(2.9, -2.95), -2.95); brk(hid(.9, 1.1, 1.8, 2.95, -2.4), "kefu a kôš", [-.75, .75, -.75, .85, -1.05, 1], "wood", [1.4, 3.5]);
    box(mWt, .3, .42, .015, .17, 1.55, -.02);                                                                                              // biela tabuľka pri rohu
    { const x = -2.2, z = 3.8, y = gy(x, z) - .05; for (const [W, D, a, b] of [[1.1, .12, 0, -.49], [1.1, .12, 0, .49], [.12, .86, -.49, 0], [.12, .86, .49, 0]]) box(M({ color: 0xcdbfa6, roughness: .9 }), W, .28, D, x + a, y + .14, z + b);   // bonsaj v kamennom lôžku
      box(mBr2, .88, .2, .88, x, y + .11, z); const mTr = M({ color: 0x5b4636, roughness: 1 }), mNd = M({ color: 0x2c4a2c, roughness: 1 });
      cyl(mTr, .05, .09, .8, x, y + .6, z, 0, 0, .15); cyl(mTr, .035, .05, .9, x + .02, y + 1.35, z, 0, 0, -.18);
      for (const [a, h, b, k] of [[-.45, .85, .1, .34], [.45, 1.0, -.15, .36], [-.1, 1.1, .45, .32], [.05, 1.25, -.42, .32], [-.35, 1.5, -.1, .3], [.4, 1.6, .15, .28], [.08, 1.95, 0, .3], [.12, 2.3, 0, .2]]) for (let i = 0; i < 3; i++) put(new THREE.IcosahedronGeometry(k, 1).scale(1, .5, 1), mNd, x + a + Math.cos(i * 2.1) * k * .4, y + h + i * .04, z + b + Math.sin(i * 2.1) * k * .4, 0, i, 0);
      brk(hid(1.1, 1.6, 1.1, x, z), "bonsaj", [-1.05, 1.05, -1.1, 2.2, -1.05, 1.05], "plant", [3, 5], { slow: .6, dmg: 1 }) }
    for (const m of mergeParts(THREE, parts)) { m.castShadow = m.receiveShadow = true; m.userData.noColl = 1; g.add(m) } }
  // menšie budovy (v530, Martin 23.12. dve dronové fotky + foto 4): Garden room (5 presklených oblúkov k terase, 5 strešných okien, biely komín pri zadnej stene)
  // a hospodársky dom (v535 podľa fotiek z ulice). Lokálne x = pozdĺž (S.a), +y ENU vľavo = strana k terase = −z.
  { // omietka (v550, Martin 23.12., dve fotky štítu): svetložltá, drsná, jemne zašpinená; svieti vlastnou textúrou ako steny kaštieľa, inak bola v tieni olivová. 1 dlaždica = 2 m
    const plTex = cv(512, 512, (c, w0, h0) => { c.fillStyle = "#e6d899"; c.fillRect(0, 0, w0, h0); const wrap = (x, y, R, f) => { for (const dx of [-w0, 0, w0]) for (const dy of [-h0, 0, h0]) if (x + dx > -R && x + dx < w0 + R && y + dy > -R && y + dy < h0 + R) f(x + dx, y + dy) };
      for (let i = 0; i < 46; i++) { const R = 30 + Math.random() * 60, k = Math.random() < .5 ? "176,160,104" : "244,234,182"; wrap(Math.random() * w0, Math.random() * h0, R, (x, y) => { const q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${k},.1)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R) }) }
      for (let i = 0; i < 9000; i++) { c.fillStyle = Math.random() < .55 ? "rgba(140,122,70,.16)" : "rgba(255,250,215,.2)"; c.fillRect(Math.random() * w0, Math.random() * h0, 1 + Math.random() * 3, 1 + Math.random() * 1.5) }
      for (let i = 0; i < 420; i++) { const x = Math.random() * w0, y = Math.random() * h0; c.strokeStyle = "rgba(128,110,62,.22)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + Math.random() * 8 - 4, x + 5 + Math.random() * 12, y + Math.random() * 8 - 4); c.stroke() } });
    plTex.repeat.set(.5, .5); plTex.anisotropy = 8;
    const GLOW = (c, k, o) => M(Object.assign({ color: c, emissive: c, emissiveIntensity: k }, o)), mWallS = M(Object.assign(LIT(plTex, .5), { roughness: 1 })), mWallF = GLOW(0xe4d699, .5), mRf = M({ color: 0x594a4c, roughness: .9 }), mWh = GLOW(0xe6e2d6, .36, { roughness: .9 }), mBr = M({ color: 0x5a2a20, roughness: .75 }), mDk = M({ color: 0x2f3a40, roughness: .3, metalness: .2 }), mPip = M({ color: 0x4a3028, roughness: .6 }), mShg = M({ roughness: .95, map: cv(256, 256, (c, w0, h0) => { c.fillStyle = "#4a4442"; c.fillRect(0, 0, w0, h0); const R = 6, T = 3, dx = w0 / R, dy = h0 / T;   // šesťhranné šindle, 1 dlaždica = 1 m; os x = po spáde
      for (let i = -1; i <= R; i++) for (let j = -1; j <= T; j++) { const x = i * dx, y = (j + (i & 1) / 2) * dy, l = 36 + [4, 0, 7, 2, 6, 1, 3, 8, 5, 0, 6, 2, 7, 3, 1, 5, 8, 4][(i + R) % R * T + (j + T) % T]; c.fillStyle = `hsl(${12 + l % 5 * 3},6%,${l}%)`; c.beginPath(); c.moveTo(x + 1.5, y + dy * .22); c.lineTo(x + dx * .55, y + 2); c.lineTo(x + dx * 1.4, y + 2); c.lineTo(x + dx * 1.4, y + dy - 2); c.lineTo(x + dx * .55, y + dy - 2); c.lineTo(x + 1.5, y + dy * .78); c.closePath(); c.fill() } }) });
    for (const S of C.sheds || []) { const [e, n] = S.c, g = grp(e, n, ang(e, n, Math.cos(S.a), Math.sin(S.a))), eh = S.eave, k = S.k === "garden" ? .62 : .96, w = S.W / 2, rh = k * w, sa0 = Math.atan(k), L = S.L, garden = S.k === "garden", parts = [], tmp = new THREE.Object3D();
      const put = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); parts.push({ g: geo, m, M: tmp.matrix.clone() }) }, box = (m, W, H, D, ...a) => put(new THREE.BoxGeometry(W, H, D), m, ...a);
      const prism = (P, len) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a, b))), { depth: len, bevelEnabled: false }); q.translate(0, 0, -len / 2); q.rotateY(Math.PI / 2); return q };
      // telo so štítmi
      const bd = add(g, prism([[-w, -.6], [w, -.6], [w, eh], [0, eh + rh], [-w, eh]], garden ? L : L - .3), mWallS, 0, 0, 0, true);
      const slab = (o, t0, t1) => [[-w - o, eh - k * o + t0], [0, eh + rh + t0], [w + o, eh - k * o + t0], [w + o, eh - k * o + t1], [0, eh + rh + t1], [-w - o, eh - k * o + t1]];
      add(g, prism(slab(garden ? .5 : .3, .02, .2), L + (garden ? .7 : -.58)), garden ? mRf : mShg, 0, 0, 0, true);
      box(mRf, L + (garden ? .3 : -.4), .1, .3, 0, eh + rh + .2, 0);                                                                  // hrebeň
      if (garden) for (const s of [-1, 1]) { put(new THREE.CylinderGeometry(.07, .07, L + .5, 6), mPip, 0, eh - k * .5, s * (w + .52), 0, 0, Math.PI / 2); for (const x of [-1, 1]) put(new THREE.CylinderGeometry(.05, .05, eh, 6), mPip, x * (L / 2 - .12), eh / 2 - .25, s * (w + .06)) }   // žľaby a zvody
      // v541: miesta snímok okolia pre sklá tejto budovy (lokálne x, z → u, v)
      g.updateMatrix(); const prb = (k, ...L) => { PRB[k] = L.flatMap(([x, z]) => { const i = new THREE.Vector3(x, 0, z).applyMatrix4(g.matrix).sub(P3(0, 0, 0)); return [i.dot(NU), i.dot(NV)] }) }, glz = (key, Q, W, H, x, y, z, o) => paneGeo(key, new THREE.PlaneGeometry(W, H), g.matrix.clone().multiply(Q).multiply(new THREE.Matrix4().makeTranslation(x, y, z)), o);
      if (garden) { prb("garden", [0, -w - 4.6], [0, -w - .5]); prb("gardenE", [-L / 2 - 4, 0], [-L / 2 - .5, 0]) } else { prb("barnA", [-L / 2 - 3.5, 0], [-L / 2 - .5, 0]); prb("barnB", [L / 2 + 3.5, 0], [L / 2 + .5, 0]) }
      const sc = f => L / 2 - f * L;               // f = podiel od čela bližšie ku kaštieľu
      // v532 (Martin 23.12., dve fotky Garden roomu): na čele ďalej od kaštieľa sú dvoje rovnaké presklené dvere ako na dlhej strane; dvere = 2 krídla po 2×4 tabuľkách,
      // plný spodok, biela šambrána; nerezové lampy medzi oblúkmi, krokvy pod odkvapom, mriežka pri rohu; terasa = travertín, drevené stoličky, kvetináče s červenými mandevillami
      // spoločné pre obe budovy: oblúk (šírka, výška, vzopätie), rám steny a nástenná lampa
      const el = (a, b, y0, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return [a * Math.cos(t), y0 + b * Math.sin(t)] }), V2 = P => P.map(([a, b]) => new THREE.Vector2(a, b));
      const arcs = (W, Hh, B) => { const sp = Hh - B; return { hw: y => y <= sp ? W / 2 : W / 2 * Math.sqrt(Math.max(0, 1 - ((y - sp) / B) ** 2)), yt: x => sp + B * Math.sqrt(Math.max(0, 1 - (x / (W / 2)) ** 2)), outl: d => [[W / 2 + d, 0], ...el(W / 2 + d, B + d, sp), [-W / 2 - d, 0]] } };
      const mLmp = M({ color: 0xb9bcbd, metalness: .5, roughness: .35 });
      // rám steny: O = [x, z, uhol]; lokálne X pozdĺž steny, Y hore, +Z von zo steny
      const wall = (x, z0, ry, outl) => { const Q = new THREE.Matrix4().makeRotationY(ry).setPosition(x, .02, z0), pt = (geo, m, a = 0, b = 0, d = 0, rz = 0) => { tmp.position.set(a, b, d); tmp.rotation.set(0, 0, rz); tmp.updateMatrix(); parts.push({ g: geo, m, M: Q.clone().multiply(tmp.matrix) }) };
        return { Q, pt, bx: (m, a, b, c0, ...r) => pt(new THREE.BoxGeometry(a, b, c0), m, ...r), ring: (o, i, dep, m, d) => { const S0 = new THREE.Shape(V2([...outl(o), ...outl(i).reverse()])); pt(new THREE.ExtrudeGeometry(S0, { depth: dep, bevelEnabled: false }), m, 0, 0, d) } } };
      const lamp = (x, z0, ry) => { const q = wall(x, z0, ry); q.pt(new THREE.CylinderGeometry(.055, .055, .24, 10), mLmp, 0, 1.8, .1); q.bx(mLmp, .06, .08, .08, 0, 1.8, .03); opn(g, x, .02, z0, ry, { n: "lampu", w: .16, h: .3, y: 1.65, k: "glass", d: [-.02, .2] }) };
      if (garden) { const W = 2.2, Hh = 2.6, { hw, yt, outl } = arcs(W, Hh, .75);
        const mFr = M({ color: 0x4a2c20, roughness: .6 }), mBrass = M({ color: 0xb08d4a, metalness: .6, roughness: .35 }), mIns = M({ color: 0x1d1916, roughness: .9 });   // tmavý interiér za sklom
        const gGeo = new THREE.ShapeGeometry(new THREE.Shape(V2(outl(-.04))));
        const door2 = (x, z0, ry) => { const q = wall(x, z0, ry, outl); q.ring(.2, 0, .07, mWh, 0); q.ring(.0, -.1, .05, mFr, .0); opn(g, x, .02, z0, ry, { n: "dvere", w: W - .06, h: Hh - .03, y: -.01, k: "wood", glass: 1, d: [-.02, .2], hole: { pts: outl(-.09), z: .012 } });
          q.pt(gGeo.clone(), mIns, 0, 0, .006); hits.push(paneGeo(ry === Math.PI ? "garden" : "gardenE", gGeo, g.matrix.clone().multiply(q.Q).multiply(new THREE.Matrix4().makeTranslation(0, 0, .014))));
          q.bx(mFr, W - .1, .42, .05, 0, .21, .03); q.bx(mFr, .17, Hh - .06, .06, 0, Hh / 2 - .03, .035); q.bx(mPip, .02, Hh - .1, .02, 0, Hh / 2 - .05, .06);   // plný spodok, stredové stĺpiky krídel, škára
          for (const y of [.95, 1.5, 2.05]) q.bx(mFr, 2 * hw(y) - .1, .05, .04, 0, y, .03);
          for (const a of [-W / 4 - .02, W / 4 + .02]) q.bx(mFr, .05, yt(a) - .05, .04, a, yt(a) / 2, .03);
          q.bx(mBrass, .03, .22, .03, .05, 1.05, .08); q.bx(mBrass, .12, .025, .03, .1, 1.1, .1); for (const s of [-1, 1]) for (const y of [.35, 1.25, 1.75]) q.bx(mPip, .04, .1, .03, s * (W / 2 - .02), y, .06) };
        for (const [f] of S.arches) door2(sc(f), -w, Math.PI); for (const f of [.045, .24, .415, .59, .765, .955]) lamp(sc(f), -w, Math.PI);
        for (const zz of [-1.9, 1.9]) door2(-L / 2, zz, -Math.PI / 2); for (const zz of [-3.55, 0, 3.55]) lamp(-L / 2, zz, -Math.PI / 2);         // čelo ďalej od kaštieľa
        for (const zz of [-3.55, -1.2, 1.2, 3.55]) lamp(L / 2, zz, Math.PI / 2);                                                             // plné čelo ku kaštieľu (foto 4): len lampy
        { const q = wall(-L / 2, -w + .75, -Math.PI / 2); q.bx(mPip, .42, .5, .03, 0, .62, .015) }                                             // vetracia mriežka
        for (const s of [-1, 1]) for (let i = 0, n = 23; i <= n; i++) { const x = -L / 2 + .1 + (L - .2) * i / n; box(mPip, .12, .16, .62, x, eh - k * .24 - .09, s * (w + .24), s * sa0) }   // krokvy pod odkvapom
        const iF = parts.length;   // v541: nábytok a kvetináče zvlášť – v oknách sa odrážajú naživo (userData.refl)
        // terasa: drevené stoličky s krížovým operadlom, tmavé stoly na jednej nohe, latkové kvetináče s mandevillami
        const mWd = M({ color: 0x8a5a34, roughness: .7 }), mCus = M({ color: 0xd9cfbd, roughness: .95 }), mTb = M({ color: 0x33231c, roughness: .4 }), mPl = M({ color: 0x8b5b38, roughness: .8 }), mLf = M({ color: 0x3c6b2f, roughness: 1 }), mFl = M({ color: 0xd4202c, roughness: .8 });
        const gy = (x, z1) => ground(e + Math.cos(S.a) * x + Math.sin(S.a) * z1, n + Math.sin(S.a) * x - Math.cos(S.a) * z1) - ground(e, n);       // terén pod kusom nábytku (svah pozdĺž terasy)
        const seat = (i0, x, z1) => { const T = new THREE.Matrix4().makeTranslation(0, gy(x, z1), 0); for (let i = i0; i < parts.length; i++) parts[i].M.premultiply(T) };
        const hid = (W0, H0, D0, x, z1) => { const q = new THREE.Mesh(new THREE.BoxGeometry(W0, H0, D0), mHid); q.position.set(x, H0 / 2 + gy(x, z1), z1); q.userData.noBall = 1; g.add(q); return q };
        const chair = (x, z1, ry) => { const q = wall(x, z1, ry); q.bx(mWd, .42, .04, .42, 0, .44, 0); q.bx(mCus, .4, .05, .4, 0, .48, 0); for (const a of [-.18, .18]) { q.bx(mWd, .035, .9, .035, a, .45, -.2); q.bx(mWd, .035, .44, .035, a, .22, .18) } q.bx(mWd, .42, .06, .035, 0, .89, -.2);
          for (const s of [-1, 1]) q.bx(mWd, .03, .48, .02, 0, .68, -.2, s * .75);
          const h = hid(.56, .95, .56, x, z1); h.rotation.y = ry; brk(h, "stoličku", [-.27, .27, -.5, .55, -.27, .27], "wood", [.7, 2.8], { snd: "chair" }) };
        for (const f of [.07, .24, .415, .59, .8]) { const x = sc(f), z1 = -w - 1.55, i0 = parts.length; box(mTb, .8, .04, .8, x, .75, z1); box(mTb, .09, .7, .09, x, .38, z1); box(mTb, .5, .05, .5, x, .055, z1);
          for (const s of [-1, 1]) { chair(x + s * .68, z1 - .02, -s * Math.PI / 2); chair(x + .02, z1 + s * .68, s > 0 ? Math.PI : 0) } seat(i0, x, z1); brk(hid(.8, .85, .8, x, z1), "stôl", [-.42, .42, -.5, .5, -.42, .42], "wood", [1, 3.4]) }
        for (const f of [.03, .27, .5, .73, .97]) { const x = sc(f), z1 = -w - 3.2, i0 = parts.length; put(new THREE.CylinderGeometry(.27, .27, .72, 16), mPl, x, .38, z1); for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI; put(new THREE.BoxGeometry(.012, .72, .02), mPip, x + Math.cos(t) * .272, .38, z1 + Math.sin(t) * .272, 0, -t, 0) }
          for (let i = 0; i < 15; i++) { const h = .85 + (i / 15) * .85, t = i * 2.4, r = .2 * (1.15 - i / 22); put(new THREE.IcosahedronGeometry(.17, 0), mLf, x + Math.cos(t) * r, h, z1 + Math.sin(t) * r, i, i * 2, 0); if (i % 5 < 4) put(new THREE.IcosahedronGeometry(.065, 0), mFl, x + Math.cos(t + .6) * (r + .15), h + .06, z1 + Math.sin(t + .6) * (r + .15), i, 0, i) } seat(i0, x, z1); brk(hid(.56, 1.6, .56, x, z1), "kvetináč", [-.68, .68, -.9, 1.15, -.68, .68], "plant", [1.4, 4.2], { slow: .7 }) }
        for (const f of [.15, .385, .615, .85]) put(new THREE.CylinderGeometry(.09, .1, .03, 12), mLmp, sc(f), .06 + gy(sc(f), -w - 3.3), -w - 3.3);                  // zemné svietidlá pri okraji
        for (const m of mergeParts(THREE, parts.splice(iF))) { m.receiveShadow = true; m.userData.noColl = 1; m.userData.refl = 1; g.add(m) } }
      const slope = (x, d, up) => [x, eh + k * (w - d) + up, -d], sa = Math.atan(k);                                  // bod na streche k terase, d = vzdialenosť od hrebeňa
      if (garden) { for (const f of [.13, .31, .49, .72, .89]) { const [x, y, q] = slope(sc(f), w * .52, .24); box(mWh, .7, .1, 1.05, x, y, q, -sa); box(mDk, .5, .04, .8, x, y + .06, q - .02, -sa); paneGeo("garden|sky", new THREE.PlaneGeometry(.5, .8), g.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(x, y + .06, q - .02)).multiply(new THREE.Matrix4().makeRotationX(-sa - Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, 0, .025)), { plane: false }) }
        for (let i = 0; i < 18; i++) { const [x, y, q] = slope(-L / 2 + .8 + i * (L - 1.6) / 17, .45, .24); box(mWh, .22, .08, .12, x, y, q, -sa) }          // vetracie škridly pri hrebeni
        box(mWallF, 2.2, S.chim[1], .9, S.chim[0], S.chim[1] / 2, w + .1); box(mWh, 2.3, .14, 1.0, S.chim[0], S.chim[1], w + .1) }                             // komín pri zadnej stene
      else {
        // v535 (Martin 23.12., dve fotky z ulice): rozmery zamerané z oboch fotiek naraz (barnfit.py) – strmá strecha 44° zo šesťhranných šindľov medzi vyvýšenými štítmi s tmavým oplechovaním,
        // na oboch dlhých stranách 3 hnedé latkové brány (stredná k terase má otvorené pravé krídlo), na čelách okná s okenicami. X = metre od čela ku Garden roomu.
        const X = x => x - L / 2, W = 2.55, Hh = 2.63, { hw, yt, outl } = arcs(W, Hh, .55), mCap = M({ color: 0x3d3638, roughness: .5, metalness: .2 }), mGt = GLOW(0x5a4038, .22, { roughness: .7 }), mRail = GLOW(0x4b342d, .22, { roughness: .7 }), mGut = GLOW(0x43342e, .15, { roughness: .5 }), mBlk = M({ color: 0x17181a, roughness: .5 }), mHin = GLOW(0xd8cfa6, .3), mBrs = M({ color: 0xb8965a, metalness: .5, roughness: .4 }), mIn = M({ color: 0x33404e, roughness: .5 });
        for (const s of [-1, 1]) { add(g, prism([[-w, -.6], [w, -.6], [w, eh - .1], [w + .23, eh + .04], [w + .23, eh - k * .23 + .42], [0, eh + rh + .42], [-w - .23, eh - k * .23 + .42], [-w - .23, eh + .04], [-w, eh - .1]], .3), mWallS, s * (L / 2 - .15), 0, 0, true); put(prism(slab(.27, .42, .48), .4), mCap, s * (L / 2 - .15));                       // štítové múry s oplechovaním
          put(new THREE.CylinderGeometry(.08, .08, L, 10), mGut, 0, eh - .08, s * (w + .34), 0, 0, Math.PI / 2); box(mWallF, L - .3, .16, .16, 0, eh - .12, s * (w + .07));                               // žľab a rímsa
          { const gx = L / 2 - .13, A = [w + .34, eh - .12], B = [w + .34, eh - .3], C1 = [w + .09, eh - .46], D = [w + .09, .02];                                                                      // zvod pri kaštieli: kotlík, dvojité koleno späť k stene
            for (const [P, Q] of [[A, B], [B, C1], [C1, D]]) { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); put(new THREE.CylinderGeometry(.052, .052, l, 10), mGut, gx, (P[1] + Q[1]) / 2, s * (P[0] + Q[0]) / 2, s * Math.atan2(P[0] - Q[0], P[1] - Q[1])) }
            for (const P of [B, C1]) put(new THREE.SphereGeometry(.056, 10, 8), mGut, gx, P[1], s * P[0]); for (const y of [.5, 1.9]) put(new THREE.CylinderGeometry(.062, .062, .04, 10), mGut, gx, y, s * (w + .09)) } }
        for (const x of [4.2, 11.6]) put(new THREE.CylinderGeometry(.012, .012, 1, 4), mCap, X(x), eh + rh + .7, 0);                                                                                   // bleskozvody
        const leaf = s => { const P = [[0, .02], [s * W / 2, .02]]; for (let i = 0; i <= 10; i++) { const x = W / 2 * (1 - i / 10); P.push([s * x, yt(x)]) } return new THREE.ExtrudeGeometry(new THREE.Shape(V2(P)), { depth: .05, bevelEnabled: false }) };
        // krídlo brány: s = strana (+1 vpravo pri pohľade zvonku), vodorovné laty, 3 polia s priečkami; pt/bx kreslí do rámu steny alebo do otvoreného krídla
        const wing = (q, s) => { q.pt(leaf(s), mGt, 0, 0, 0); const mid = y => s * hw(y) / 2; for (let y = .3; y < Hh - .1; y += .13) q.bx(mRail, hw(y) - .06, .014, .012, mid(y), y, .054);
          for (const [y, h] of [[.14, .24], [.98, .1], [1.8, .1]]) q.bx(mRail, hw(y) - .02, h, .03, mid(y), y, .06); q.bx(mRail, .09, Hh - .08, .03, s * .05, Hh / 2 - .02, .06); q.bx(mRail, .09, Hh - .57, .03, s * (W / 2 - .05), (Hh - .55) / 2, .06) };
        const gate = (x, z0, ry, open) => { const q = wall(x, z0, ry, outl); q.ring(.2, 0, .07, mWh, 0); wing(q, -1);
          opn(g, x, .02, z0, ry, open ? { n: "bránu", w: W, h: Hh + .03, y: -.01, k: "wood", d: [-.06, .14], hole: { pts: outl(-.02), z: .012 } } : { n: "bránu", w: W, h: Hh + .03, y: -.01, k: "wood", d: [-.02, .14], hole: { pts: outl(-.02), z: .012 } }); if (!open) return wing(q, 1);
          q.pt(leaf(1), mGt, 0, 0, -.03); q.bx(mWh, W / 2 - .04, 2.05, .02, W / 4, 1.03, .03); q.bx(mIn, .86, 1.98, .02, W / 4 + .14, 1.0, .045); q.bx(mLmp, .03, .14, .04, W / 4 - .2, 1.02, .07);               // vnútorné dvere
          const H = q.Q.clone().multiply(new THREE.Matrix4().makeTranslation(W / 2, 0, .06)).multiply(new THREE.Matrix4().makeRotationY(1.5)).multiply(new THREE.Matrix4().makeTranslation(-W / 2, 0, 0));
          const pt = (geo, m, a = 0, b = 0, d = 0, rz = 0) => { tmp.position.set(a, b, d); tmp.rotation.set(0, 0, rz); tmp.updateMatrix(); parts.push({ g: geo, m, M: H.clone().multiply(tmp.matrix) }) };
          wing({ pt, bx: (m, a, b, c0, ...o) => pt(new THREE.BoxGeometry(a, b, c0), m, ...o) }, 1);
          const hq = new THREE.Mesh(new THREE.BoxGeometry(.12, 2, W / 2), mHid); hq.position.set(x - W / 2, 1, z0 - W / 4 - .06); g.add(hq); hq.userData.pad = .1; brk(hq, "krídlo brány", [-.35, .35, -1.1, 1.7, -.78, .78], "wood", [2, 5]) };                                                             // otvorené krídlo zastaví vozík
        for (const [x, open] of S.gates[0]) gate(X(x), -w, Math.PI, open); for (const [x] of S.gates[1]) gate(X(x), w, 0, 0);
        for (const x of [.78, 4.76, 9.09, 13.87]) lamp(X(x), -w, Math.PI); for (const x of [.8, 5.24, 9.52, 13.85]) lamp(X(x), w, 0);
        box(mWh, .3, .3, .02, X(.35), .95, w + .01);                                                                                                                                                   // revízne dvierka
        // v550 (Martin 23.12., dve fotky štítu ku kaštieľu; rozmery z homografie štítu, chyba do 5 cm): jednokrídlové okná .86 × 1.24 m bez priečok, okenice takmer pri stene
        // so strednou priečkou, hnedý parapet; hore lamelové dvierka na povalu s kľučkou, zámkom a dvoma pántmi. rm = biela šambrána okolo otvoru W0 × H0 od výšky y0
        const rm = (q, W0, H0, y0, t) => { for (const c of [-1, 1]) q.bx(mWh, t, H0 + 2 * t, .07, c * (W0 + t) / 2, y0 + H0 / 2, .02); q.bx(mWh, W0, t, .07, 0, y0 + H0 + t / 2, .02) };
        const louv = (B, W0, H0, n) => { const f = .06; for (const c of [-1, 1]) { B(mRail, f, H0, .04, c * (W0 - f) / 2, 0, 0); B(mRail, W0, f + .01, .04, 0, c * (H0 - f) / 2, 0) } B(mRail, W0, f, .042, 0, 0, 0); B(mRail, W0 - f, H0 - f, .016, 0, 0, 0);
          for (const c of [-1, 1]) for (let i = 0; i < n; i++) { const h = (H0 / 2 - f * 1.6) / n; B(mGt, W0 - 2 * f, h * .72, .028, 0, c * (f * .55 + h * (i + .5)), 0) } };
        const win = (s, z0, scr) => { const q = wall(s * L / 2, z0, s * Math.PI / 2), y0 = .96; rm(q, .86, 1.24, y0, .165); q.bx(mRail, .86, 1.24, .02, 0, y0 + .62, .0);
          for (const c of [-1, 1]) q.bx(mRail, .07, 1.24, .05, c * .395, y0 + .62, .02); q.bx(mRail, .86, .08, .05, 0, y0 + 1.2, .02); q.bx(mRail, .86, .11, .05, 0, y0 + .055, .02);                      // rám jedného krídla
          glz((s < 0 ? "barnA" : "barnB") + (scr ? "|sietka" : ""), q.Q, .72, 1.06, 0, y0 + .63, .022, scr ? { color: 0x55544c, k: .28 } : { color: 0x0f1211, k: .6 });                                    // ľavé okno má sieťku proti hmyzu
          opn(g, s * L / 2, .02, z0, s * Math.PI / 2, { n: "okno", w: .86, h: 1.24, y: y0, k: "glass", d: [.01, .06], hole: { w: .84, h: 1.2, y: y0 + .02, z: .06 } });
          q.bx(mRail, 1.0, .035, .16, 0, y0 - .015, .08);                                                                                                                                              // parapet
          for (const c of [-1, 1]) { const Q = q.Q.clone().multiply(new THREE.Matrix4().makeTranslation(c * .445, y0 + .62, .075)).multiply(new THREE.Matrix4().makeRotationY(-c * .16));
            louv((m, a, b, d, x, y, z) => parts.push({ g: new THREE.BoxGeometry(a, b, d), m, M: Q.clone().multiply(new THREE.Matrix4().makeTranslation(c * .225 + x, y, z)) }), .44, 1.23, 9);
            for (const y of [.2, 1.02]) q.bx(mBlk, .1, .035, .03, c * .43, y0 + y, .085); q.bx(mBlk, .02, .1, .03, c * .87, y0 + .6, .17) } };                                                          // pánty a zarážky
        for (const [s, z0, scr] of [[-1, -1.6], [-1, 1.4], [1, -1.575], [1, 1.63, 1]]) win(s, z0, scr);
        { const q = wall(L / 2, .02, Math.PI / 2), y0 = 2.94, W0 = 1.08, H0 = 1.65; rm(q, W0, H0, y0, .16); q.bx(mWh, W0, .16, .07, 0, y0 - .08, .02); q.bx(mBlk, W0, H0, .02, 0, y0 + H0 / 2, 0);
          louv((m, a, b, d, x, y, z) => q.bx(m, a, b, d, x, y0 + H0 / 2 + y, z + .03), W0 - .04, H0 - .04, 9); for (const y of [.25, 1.4]) q.bx(mHin, .03, .13, .03, W0 / 2 - .02, y0 + y, .055);
          q.bx(mBrs, .045, .17, .012, -.46, y0 + .89, .056); q.bx(mBrs, .15, .022, .022, -.4, y0 + .89, .085); q.bx(mBrs, .02, .02, .04, -.46, y0 + .89, .07); q.bx(mBlk, .07, .1, .035, -.46, y0 + .76, .065);
          opn(g, L / 2, .02, .02, Math.PI / 2, { n: "dvierka", w: W0, h: H0, y: y0, k: "wood", d: [.01, .11], hole: { w: W0 - .02, h: H0 - .02, y: y0 + .01, z: .012 } });
          q.bx(mWallF, .17, .3, .07, 3.27, ground(e + Math.cos(S.a) * L / 2 + Math.sin(S.a) * -3.27, n + Math.sin(S.a) * L / 2 - Math.cos(S.a) * -3.27) - ground(e, n) + .09, .035) }                                                                                                                                                 // skrinka pri zemi v rohu
        { const y0 = ground(e + Math.cos(S.a) * X(-1.45) + Math.sin(S.a) * -3.7, n + Math.sin(S.a) * X(-1.45) - Math.cos(S.a) * -3.7) - ground(e, n), mB = M({ color: 0x8a7a66, roughness: .9 }), bx = X(-1.45), bz = -3.7;   // drevený latkový kôš na štrku
          slatBin(box, mB, mBag, bx, y0, bz);
          const hq = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.1, .65), mHid); hq.position.set(bx, y0 + .55, bz); g.add(hq); brk(hq, "kôš", [-.5, .5, -.65, .65, -.42, .42], "wood", [1.4, 4]) } }
      for (const m of mergeParts(THREE, parts)) { m.receiveShadow = true; m.userData.noColl = 1; g.add(m) } } }
  panesDone();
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
  return { group: G, hits, carts, chairs, openings, center, top: base + E + H, bar: barDoors.length ? barApi : null };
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
      blk: M({ color: 0x232527, roughness: .75 }), mat: M({ color: 0x1c1d1e, roughness: .95 }), gold: M({ color: 0xb8964a, roughness: .4, metalness: .5 }), roofU: M({ color: 0xdedcd5, roughness: .6 }),
      glass: new THREE.MeshLambertMaterial({ color: 0xa89c8c, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xfff4d0 }) } }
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
  box(K.dark, -.95, 1.05, .2, .34, 1.0); box(K.mat, -.56, .1, .34, .4, 1.1);
  // predná biela kapota: po stranách s oblúkom kolesa, v strede (medzi kolesami) zozadu vybratá – v584 priestor na nohy siaha až pod palubnú dosku
  const nose = () => { const s = new THREE.Shape(); s.moveTo(-1.2, .33); s.lineTo(-1.24, .62); s.quadraticCurveTo(-1.22, .84, -1.0, .88); s.lineTo(-.6, .9); return s }, FW = .33;   // FW = polovica šírky vybratia
  { const s = nose(); s.lineTo(-.5, .62); s.lineTo(-.46, .33); s.lineTo(WF + R + .08, .33); s.absarc(WF, .27, R + .08, .2, Math.PI - .2, false); s.lineTo(-1.2, .33);
    const w = BW / 2 - FW, g = new THREE.ExtrudeGeometry(s, { depth: w - .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(w - .07) / 2);
    for (const z of [-1, 1]) put(g.clone(), K.teal, 0, 0, z * (FW + w / 2)); g.dispose() }
  { const s = nose(); s.lineTo(-.6, .84); s.lineTo(-.76, .8); s.lineTo(-.76, .62); s.lineTo(-.6, .36); s.lineTo(-.6, .33); s.lineTo(-1.2, .33); side(s, K.teal, FW * 2 + .14) }
  // čierny obvodový nárazník: profil okolo spodku kapoty (dopredu vypuklý), na bokoch pokračuje k podbehu kolesa; pod ním hranatý blok s mriežkou
  { const s = new THREE.Shape(); s.moveTo(-1.2, .3); s.lineTo(-1.33, .34); s.quadraticCurveTo(-1.36, .44, -1.31, .53); s.lineTo(-1.25, .55); s.lineTo(-1.25, .38); s.lineTo(-1.2, .3); side(s, K.blk, BW + .04, .02) }
  for (const z of [-1, 1]) { const g = new THREE.BoxGeometry(.2, .2, .05); put(g, K.blk, -1.18, .44, z * (SZ + .01)) }
  box(K.blk, -1.4, -1.26, .2, .37, .62); for (let i = 0; i < 4; i++) box(K.dark, -1.405, -1.39, .23 + i * .035, .245 + i * .035, .5);
  // čierny lem okolo zadnej hrany kapoty a palubná doska s držiakmi pohárov
  box(K.blk, -.64, -.54, .84, .93, BW + .02); box(K.blk, -.62, -.47, .72, .86, 1.0);
  for (const z of [-.18, .18]) put(new THREE.CylinderGeometry(.04, .04, .02, 10), K.dark, -.55, .87, z);
  // v584 (Martin 26.12.: „vozík nemá priestor na nohy, vytvor tam miesto a daj tam 2 pedále“): medzi kapotou a sedadlom je otvorená podlaha s gumenou rohožou,
  // šikmá opierka nôh pod palubnou doskou a pred volantom brzda (širšia, bližšie k stredu) a plyn (užší, vyšší, vpravo)
  { const ax = -.54, ay = .385, bx = -.72, by = .66, L = Math.hypot(bx - ax, by - ay), t = Math.atan2(by - ay, bx - ax);
    put(new THREE.BoxGeometry(L, .02, FW * 2), K.mat, (ax + bx) / 2, (ay + by) / 2, 0, 0, 0, t); box(K.mat, -.73, -.715, .62, .8, FW * 2);
    for (const z of [-1, 1]) box(K.mat, -.73, -.47, .4, .8, .012, z * (FW + .002)); }                      // čierne bočné steny pod palubnou doskou
  for (const [ax, ay, bx, by] of [[-.424, .39, -.458, .622], [-.458, .618, -.51, .76]]) for (const z of [-1, 1])
    put(new THREE.BoxGeometry(.014, Math.hypot(bx - ax, by - ay), .23), K.mat, (ax + bx) / 2, (ay + by) / 2, z * .43, 0, 0, Math.atan2(ax - bx, by - ay));   // obklad za podbehmi kolies
  for (let i = 0; i < 9; i++) box(K.dark, -.5, -.02, .4, .406, .03, (i - 4) * .115);                         // ryhy rohože
  for (const z of [-1, 1]) box(K.steel, -.41, .0, .4, .412, .04, z * (SZ - .035));                           // hliníková nástupná lišta
  const pedal = (z, w, h, y) => { const x = -.52, t = .5, c = Math.cos(t), sn = Math.sin(t);                    // plocha pedálu mieri na vodiča, hore sklonená dopredu
    const at = (m, a, b, d, u, v) => put(new THREE.BoxGeometry(a, b, d), m, x + u * c - v * sn, y + u * sn + v * c, z, 0, 0, t);   // u = od plochy k vodičovi, v = po ploche hore
    at(K.steel, .012, h, w, 0, 0); at(K.blk, .012, h - .024, w - .024, .008, 0); for (let i = 0; i < 4; i++) at(K.steel, .006, .007, w - .045, .014, (i - 1.5) * (h - .03) / 4);
    rod(K.grey, [x - .012, y, z], [-.7, .76, z], .012) };
  pedal(WHEEL_Z - .02, .14, .11, .54); pedal(WHEEL_Z - .155, .08, .17, .53);   // v606: vodič vľavo – brzda pri ňom, plyn vpravo bližšie k stredu (podbeh kolesa)
  // zadná biela karoséria pod sedadlom s oblúkom kolesa (začína až pod prednou hranou sedadla)
  { const s = new THREE.Shape(); s.moveTo(.07, .36); s.lineTo(.07, .8); s.lineTo(1.18, .8); s.quadraticCurveTo(1.24, .8, 1.24, .7); s.lineTo(1.24, .36); s.lineTo(WR + R + .08, .36);
    s.absarc(WR, .27, R + .08, .2, Math.PI - .2, false); s.lineTo(.07, .36); side(s, K.cream, BW) }
  // čierne lemy blatníkov (predné aj zadné) a prahy, zadný čierny nárazník cez celú zadnú stenu
  const flare = (x, y0) => { const s = new THREE.Shape(); s.absarc(x, .27, R + .14, Math.PI - .1, .1, true); s.absarc(x, .27, R + .07, .1, Math.PI - .1, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false, curveSegments: 14 }); for (const z of [-1, 1]) put(g.clone().translate(0, 0, -.035), K.blk, 0, 0, z * (SZ - .01)); g.dispose() };
  flare(WF); flare(WR);
  for (const z of [-1, 1]) { box(K.blk, WF + R + .1, .04, .3, .4, .07, z * (SZ - .01)); box(K.blk, .04, WR - R - .1, .3, .47, .07, z * (SZ - .01)) }
  box(K.blk, 1.2, 1.32, .3, .62, BW - .04);
  // zlatá linka po boku a čierny ovál s číslom vozíka
  for (const z of [-1, 1]) box(K.gold, .08, 1.16, .735, .745, .006, z * (SZ + .002));
  // sedadlo: béžová lavica so zaobleným predkom, operadlo z dvoch vypuklín, čierny kryt za operadlom
  box(K.seat, .02, .6, .82, .97, 1.0); put(new THREE.CylinderGeometry(.075, .075, 1.0, 12), K.seat, .03, .895, 0, Math.PI / 2);
  for (const z of [-.25, .25]) put(new THREE.SphereGeometry(.26, 16, 12).scale(.3, .95, .98), K.seat, .64, 1.22, z, 0, 0, -.16);
  put(new THREE.BoxGeometry(.13, .28, .98), K.seat, .6, 1.04, 0, 0, 0, -.16);
  box(K.blk, .7, .82, .82, 1.32, 1.06);
  // čierne madlá v tvare D po stranách sedadla
  { const cv = new THREE.CatmullRomCurve3([[.56, .84], [.56, 1.06], [.46, 1.16], [.3, 1.13], [.15, 1.0], [.07, .82]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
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
  rod(K.dark, [-.5, .85, WHEEL_Z], o.steer ? [-.415, 1.19, WHEEL_Z] : [-.36, 1.22, WHEEL_Z], .02);
  if (!o.steer) { put(wheelSimple(THREE), K.dark, -.36, 1.24, WHEEL_Z, 0, Math.PI / 2, 0); put(new THREE.BoxGeometry(.31, .03, .012), K.steel, -.36, 1.24, WHEEL_Z, 0, Math.PI / 2, 0); put(new THREE.CylinderGeometry(.045, .045, .03, 10), K.dark, -.355, 1.24, WHEEL_Z, 0, 0, Math.PI / 2) }
  // zadný nosič bagov (čierny)
  box(K.blk, 1.2, 1.3, .3, .5, 1.12);
  if (o.rental) { const b = golfBags(THREE); c.add(...b.meshes); c.userData.bags = b.motion }   // v572: nosič s dvoma bagmi a palicami podľa Martinovej predlohy (golfbag.js)
  else { box(K.blk, 1.2, 1.5, .34, .4, .9); rod(K.blk, [1.5, .4, -.42], [1.5, .95, -.42]); rod(K.blk, [1.5, .4, .42], [1.5, .95, .42]); rod(K.blk, [1.5, .95, -.42], [1.5, .95, .42]); }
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
  c.userData.front = pivots; c.userData.spins = spins; c.userData.R = R; c.userData.WX = [WF, WR]; c.userData.tyre = K.tyre;
  // v362: volant vozíka, ktorý sa dá riadiť, je samostatný a otáča sa (vidno ho z pohľadu od volantu); os stĺpika = lokálna os Z prstenca
  if (o.steer) { const hub = new THREE.Group(); hub.position.set(-.36, 1.24, WHEEL_Z); hub.rotation.set(0, Math.PI / 2, 0); c.add(hub);   // v596: ramená volantu pri jazde rovno vodorovne, tenší veniec, aby ho ruky mohli zovrieť
   
    const { turn: sw, fixed } = steeringWheel(THREE); hub.add(sw, fixed);   // v605: volant podľa Martinovho obrázka (steerwheel.js)
    c.userData.wheel = sw }
  if (o.rental) liveReflect(c);   // v541: jazdiaci vozík sa odráža v oknách naživo (zaparkované sú v snímke okolia)
  return c;
}

// v408 (Martin 14.12.): prasknuté čelné sklo – loptička trafí sklo spredu → pavučina trhlín na mieste dopadu (vidno ich aj od volantu).
// Zásahy [u, v, veľkosť, seed] v súradniciach skla (PlaneGeometry UV); vlastný vozík si ich pamätá v sessionStorage for.glass (prehľad ↔ hra), nový vozík = čisté sklo.
// v709 (Martin 30.12.: „za 2 tokeny dostanem na vozík lepšie, hrubšie kolesá, s ktorými ľahšie prekonávam piesok“): široká terénna pneumatika cez pôvodné koleso (disk ostáva vnútri vidno).
let FATG = null; const fatGeo = THREE => { if (FATG) return FATG; const Ro = .286, w = .18, P = [[.165, -w * .8], [.2, -w], [.255, -w], [Ro, -w * .72], [Ro, w * .72], [.255, w], [.2, w], [.165, w * .8]].map(p => new THREE.Vector2(...p)), m = new THREE.MeshBasicMaterial(), I = new THREE.Matrix4(), parts = [{ g: new THREE.LatheGeometry(P, 28), m, M: I.clone().makeRotationX(Math.PI / 2) }], E = new THREE.Euler(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 18 * Math.PI * 2; parts.push({ g: new THREE.BoxGeometry(.03, .045, w * .95), m, M: new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (Ro - .004), Math.sin(a) * (Ro - .004), s * w * .5), Q.setFromEuler(E.set(0, 0, a)), one) }) }
  FATG = mergeParts(THREE, parts)[0].geometry; m.dispose(); return FATG };
export function fatWheels(THREE, car, on) { const U = car && car.userData; if (!U || !U.WX || !!on === !!U.fat) return; U.fat = !!on; if (!U.fatL) { if (!on) return; U.fatL = []; const g = fatGeo(THREE), mk = (p, x, y, z, s) => { const m = new THREE.Mesh(g, U.tyre); m.position.set(x, y, z + s * .045); p.add(m); U.fatL.push(m) };
    if (U.spins.length) U.spins.forEach((sp, i) => mk(sp, 0, 0, 0, i % 2 ? 1 : -1)); else for (const x of U.WX) for (const s of [-1, 1]) mk(car, x, U.R, s * .56, s) }
  for (const m of U.fatL) m.visible = !!on }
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
