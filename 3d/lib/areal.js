// Okolie areálu v každej jamke (Martin 24.11.2026): hráč má mať pocit, že stojí na skutočnom ihrisku –
// z A3 vidno driving range, z 18-ky clubhouse, susedné jamky, ich stromy a vlajky, cesty.
// Všetko v nízkom detaile v ENU 18-ky (apex.json), akadémia posunutá o AKO. Detailná jamka (okno X0..X1, Y0..Y1)
// ostáva bez zmeny – zem okolia sa vo vnútri okna nekreslí (vyrezané trojuholníky + discard na hrane).
import { buildRangeStation, buildRangeMats, paintRangeTee } from "./rangeset.js";

// posun akadémie (počiatok green 1) do ENU 18-ky – rovnaký ako v 3d/ihrisko.html
const b64u8=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};   // v267: ~15× rýchlejšie ako Uint8Array.from(atob(s),fn)
const terDec=t=>{if(t.cm)return new Int16Array(b64u8(t.cm).buffer);const s=t.cp,w=t.w,H=new Int16Array(w*t.h),n=s.length;let k=0;for(let i=0;i<n;){let c=s.charCodeAt(i++),x;if(c===33){const j=s.indexOf("~",i);x=+s.slice(i,j);i=j+1}else x=(c>92?c-1:c)-79;const p=k%w;H[k]=(p&&k>=w?H[k-1]+H[k-w]-H[k-w-1]:p?H[k-1]:k>=w?H[k-w]:0)+x;k++}return H};   // v300: výšky terénu – nový kompaktný zápis "cp" (rozdiely voči susedom, ~3× menej dát), starý "cm" (base64) stále funguje
export const akoOf = AP => [(17.368905 - AP.origin[1]) * 111320 * Math.cos(AP.origin[0] * Math.PI / 180), (48.0007065 - AP.origin[0]) * 111200];

// načítanie dát druhého ihriska + nízkeho terénu celého areálu (3d/areal-ter.json, 6 m)
const terH = TER => (e, n) => { let c = (e - TER.e0) / TER.step, r = (n - TER.n0) / TER.step; c = Math.min(TER.w - 1.001, Math.max(0, c)); r = Math.min(TER.h - 1.001, Math.max(0, r));
  const c0 = c | 0, r0 = r | 0, fc = c - c0, fr = r - r0, i = r0 * TER.w + c0, H = TER.H; return TER.base + (H[i] * (1 - fc) * (1 - fr) + H[i + 1] * fc * (1 - fr) + H[i + TER.w] * (1 - fc) * fr + H[i + TER.w + 1] * fc * fr) / 100 };
export async function loadAreal(CRS, DATA) {
  const j = f => fetch(f).then(r => r.ok ? r.json() : null).catch(() => null);
  const [AP, AK, TER] = await Promise.all(DATA.course === "borsa" ? [DATA, null, j("borsa-areal-ter.json")] : [CRS === "apex" ? DATA : j("apex.json"), CRS === "apex" ? j("akademia.json") : DATA, j("areal-ter.json")]);
  if (!AP || !TER) return null;
  TER.H = terDec(TER);
  const AKO = akoOf(AP), off = CRS === "apex" ? [0, 0] : AKO;   // ENU tohto ihriska = ENU 18-ky − off
  // v255: zdieľaný profil chodníkov (z terénu areálu) – rovnaký pre okno jamky (hBump) aj okolie, aby na hrane okna nebol schod
  const lev = pathLevel(pathList(AP), terH(TER), { avoid: pathAvoid(AP, AK, AKO), tunnels: (AP.objects || []).filter(O => O.t === "tunnel") });
  return { AP, AK, TER, AKO, off, CRS, lev };
}

const shR = (R, d) => {   // posun dát driving range o d (ENU)
  const s = p => [p[0] + d[0], p[1] + d[1], ...p.slice(2)], sP = P => (P || []).map(s);
  return Object.assign({}, R, { tee: sP(R.tee), fan: sP(R.fan), roof: R.roof && Object.assign({}, R.roof, { a: s(R.roof.a), b: s(R.roof.b) }), hut: R.hut && s(R.hut),
    circle: R.circle && s(R.circle), targets: sP(R.targets), grassTee: sP(R.grassTee), grassTeeLine: sP(R.grassTeeLine) });
};
// akadémia: plochy 18-ky, ktoré zasahujú do okna jamky (spevnené plochy, cvičné greeny, cesty, bunkre, range, cesta Báč),
// pridáme do DATA v súradniciach akadémie, aby ich nakreslila detailná textúra jamky
export function injectForeign(DATA, A) {
  if (!A || A.CRS === "apex") return;
  const AP = A.AP, d = [-A.off[0], -A.off[1]], s = p => [p[0] + d[0], p[1] + d[1], ...p.slice(2)], sP = P => P.map(s);
  DATA.paved = [...(DATA.paved || []), ...(AP.paved || []).map(q => Object.assign({}, q, { p: sP(q.p) }))];
  DATA.practice = { greens: [...((DATA.practice && DATA.practice.greens) || []), ...((AP.practice && AP.practice.greens) || []).map(sP)] };
  DATA.paths = [...(DATA.paths || []), ...(AP.paths || []).map(q => Object.assign({}, q, { p: sP(q.p) }))];
  DATA.bunkers = [...DATA.bunkers, ...(AP.clubBunkers || []).map(sP), ...(AP.rangeBunkers || []).map(sP)];
  if (AP.range) DATA.range = shR(AP.range, d);
  if (AP.area) DATA.area = { roads: (AP.area.roads || []).map(r => Object.assign({}, r, { p: sP(r.p) })) };
}

// driving range na plátne (rovnaký vzhľad ako drawRange v 3d/ihrisko.html); tx,ty: ENU -> px, S: px/m
export function paintRange(g, R, tx, ty, S, fine) {
  const pth = P => { g.beginPath(); P.forEach(([e, n], i) => i ? g.lineTo(tx(e), ty(n)) : g.moveTo(tx(e), ty(n))); g.closePath() },
    line = P => { g.beginPath(); P.forEach(([e, n], i) => i ? g.lineTo(tx(e), ty(n)) : g.moveTo(tx(e), ty(n))) };
  for (const t of R.targets || []) { g.beginPath(); g.ellipse(tx(t[0]), ty(t[1]), t[2] * S, t[3] * S, 0, 0, 7); g.fillStyle = "#7fb653"; g.fill() }
  if (R.grassTee && R.grassTee.length) { pth(R.grassTee); g.fillStyle = "#7cb84e"; g.fill() }
  if (R.grassTeeLine && R.grassTeeLine.length) { line(R.grassTeeLine); g.lineCap = g.lineJoin = "round"; g.lineWidth = 2 * S; g.strokeStyle = "#9a9f86"; g.stroke() }
  const T = R.tee, mc = R.fan.reduce((a, p) => [a[0] + p[0] / R.fan.length, a[1] + p[1] / R.fan.length], [0, 0]);
  const nrm = T.map((p, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    const m = T[T.length >> 1]; if ((mc[0] - m[0]) * n[0] + (mc[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n });
  g.save(); pth(R.fan); g.fillStyle = "#6fab45"; g.fill(); g.clip(); g.lineCap = "butt";
  for (let k = 0; k < 12; k++) { const d = 2 + k * 6 + 3; line(T.map((p, i) => [p[0] + nrm[i][0] * d, p[1] + nrm[i][1] * d])); g.lineWidth = 6 * S; g.strokeStyle = k % 2 ? "#6aa443" : "#80bd52"; g.stroke() }
  if (fine) { let sd = 3; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); g.fillStyle = "rgba(150,120,80,.35)";
    for (let k = 0; k < 900; k++) { const i = Math.floor(rr() * (T.length - 1)), f = rr(), d = 2.5 + rr() * 7, e = T[i][0] + (T[i + 1][0] - T[i][0]) * f + nrm[i][0] * d, n = T[i][1] + (T[i + 1][1] - T[i][1]) * f + nrm[i][1] * d; g.beginPath(); g.ellipse(tx(e), ty(n), .13 * S, .07 * S, 0, 0, 7); g.fill() } }
  g.restore();
  paintRangeTee(g, R, tx, ty, S);
  if (R.circle) { const c = R.circle; g.beginPath(); g.arc(tx(c[0]), ty(c[1]), c[2] * S, 0, 7); g.fillStyle = "#efede4"; g.fill();
    if (fine) { g.beginPath(); g.arc(tx(c[0]), ty(c[1]), c[2] * .35 * S, 0, 7); g.strokeStyle = "#c9c5b6"; g.lineWidth = .2 * S; g.stroke() } }
}
// hlavná cesta (asfalt) a príjazd ku clubhousu.
// v248 (Martin: cesta „kostrbatá, zubatá“): hlavnú cestu už nemaľujeme do textúry terénu (hrubé pixely, zuby na okrajoch),
// tu len mäkká krajnica pod ňou – samotnú vozovku kreslí 3D pás buildRoad (ostré okraje a čiary pri každom priblížení)
export function paintRoads(g, roads, tx, ty, S) {
  for (const r of roads || []) { g.lineCap = g.lineJoin = "round"; g.beginPath(); r.p.forEach(([e, n], i) => i ? g.lineTo(tx(e), ty(n)) : g.moveTo(tx(e), ty(n)));
    if (r.t === "main") { g.lineWidth = (r.w + 3) * S; g.strokeStyle = "rgba(96,104,70,.55)"; g.stroke(); g.lineWidth = (r.w + 1) * S; g.strokeStyle = "#8a887c"; g.stroke(); continue }
    g.lineWidth = (r.w + .8) * S; g.strokeStyle = "rgba(96,100,70,.35)"; g.stroke() }   // v250: príjazd a rampy kreslí 3D pás buildPaths
}
// pod 3D pásom chodníka len mäkká stopa v tráve (aby okraj pásu splynul s terénom)
export function paintPathVerge(g, paths, tx, ty, S) {
  for (const Pp of paths || []) { g.lineCap = g.lineJoin = "round"; g.beginPath(); Pp.p.forEach(([e, n], i) => i ? g.lineTo(tx(e), ty(n)) : g.moveTo(tx(e), ty(n))); g.lineWidth = ((Pp.w || 2.4) + .6) * S; g.strokeStyle = "rgba(110,110,84,.35)"; g.stroke() }
}
// textúra vozovky (zdieľaná): naprieč celý pás (krajnica + asfalt + krajnica), pozdĺž 18 m = dve prerušované čiary 3 m / 6 m medzera
const ROAD_SH = 1.1, ROAD_TL = 18; let ROADTEX = null;
function roadTex(THREE, w) {
  if (ROADTEX) return ROADTEX;
  const Wt = w + 2 * ROAD_SH, PX = 256 / Wt, cv = document.createElement("canvas"); cv.width = 256; cv.height = Math.round(ROAD_TL * PX); const g = cv.getContext("2d"), H = cv.height;
  const X = o => (o + Wt / 2) * PX;                       // o = vzdialenosť od osi (m)
  let sd = 9; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // krajnica: štrk, na vonkajšom okraji plynulo do priehľadna (žiadna ostrá hrana na tráve)
  const gr = g.createLinearGradient(0, 0, 256, 0), f = ROAD_SH / Wt;
  gr.addColorStop(0, "rgba(128,126,110,0)"); gr.addColorStop(f * .55, "rgba(140,137,120,.9)"); gr.addColorStop(f, "#9a978a"); gr.addColorStop(1 - f, "#9a978a"); gr.addColorStop(1 - f * .55, "rgba(140,137,120,.9)"); gr.addColorStop(1, "rgba(128,126,110,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, H);
  g.fillStyle = "#6f7173"; g.fillRect(X(-w / 2), 0, w * PX, H);                                   // asfalt
  for (let k = 0; k < 2600; k++) { const v = r(); g.fillStyle = v < .5 ? "rgba(40,42,44,.16)" : "rgba(170,170,165,.13)"; g.fillRect(X(-w / 2) + r() * w * PX, r() * H, 1 + r() * 1.5, 1 + r() * 1.5) }
  g.fillStyle = "rgba(60,62,64,.25)"; for (const o of [-w / 4, w / 4]) g.fillRect(X(o) - .5 * PX, 0, 1 * PX, H);                 // vyjazdené stopy
  g.fillStyle = "rgba(246,246,240,.95)"; const lw = Math.max(2, .15 * PX);
  for (const s of [-1, 1]) g.fillRect(X(s * (w / 2 - .35)) - lw / 2, 0, lw, H);                 // okrajové plné čiary
  for (let d = 0; d < ROAD_TL; d += 9) g.fillRect(X(0) - lw / 2, H - (d + 3) * PX, lw, 3 * PX);    // stredová prerušovaná 3 m / 6 m
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ROADTEX = t; return t;
}
// 3D pás hlavnej cesty: rovný priečny profil, pozdĺžny profil vyhladený (bez vĺn po mriežke terénu), cez tunel rovno (vozovka na strope tunela).
// r: {w, p:[[e,n],…]}; pos(e,n,h) -> Vector3; ground(e,n) -> výška; o: {off: nad terénom (m), clip(e,n) -> bool, tunnels:[O], step}
export function buildRoad(THREE, r, pos, ground, o = {}) {
  const w = r.w || 9, off = o.off ?? .06, step = o.step || 2, Wt = w + 2 * ROAD_SH, P = r.p, G = new THREE.Group();
  // vzorky pozdĺž osi (oblúkovou dĺžkou)
  const S = []; let acc = 0;
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    for (let d = Math.ceil(acc / step - 1e-9) * step - acc; d <= L + 1e-6; d += step) S.push({ e: a[0] + ux * d, n: a[1] + uy * d, s: acc + d, ux, uy }); acc += L }
  // tunel: os pod cestou nevzorkujeme (DMR tam má otvorený priekop), výška sa preklene
  const tun = (o.tunnels || []).map(T => { const k = S.reduce((m, q, i) => { const d = Math.hypot(q.e - T.p[0], q.n - T.p[1]); return d < m[0] ? [d, i] : m }, [1e9, -1]); return { s: S[k[1]].s, ts: (T.ts || 7.5) + 3 } });
  const cl = S.map(q => !o.clip || o.clip(q.e, q.n));
  const hs = S.map((q, i) => cl[i] && !tun.some(T => Math.abs(q.s - T.s) < T.ts) ? ground(q.e, q.n) : NaN);
  const ok = hs.map(h => !isNaN(h)); if (!ok.some(x => x)) return G;
  for (let i = 0; i < hs.length; i++) if (!ok[i]) { let a = i - 1, b = i + 1; while (a >= 0 && !ok[a]) a--; while (b < hs.length && !ok[b]) b++;
    hs[i] = a < 0 ? hs[b] : b >= hs.length ? hs[a] : hs[a] + (hs[b] - hs[a]) * (i - a) / (b - a) }
  const K = Math.max(1, Math.round(6 / step)), hm = hs.map((_, i) => { let t = 0, n = 0; for (let j = i - K; j <= i + K; j++) if (j >= 0 && j < hs.length) { t += hs[j]; n++ } return t / n });
  // pás: 5 vrcholov naprieč (okraj, hrana asfaltu, os…), súvislé úseky len tam, kde je clip
  const xs = [-Wt / 2, -w / 2, 0, w / 2, Wt / 2], mat = new THREE.MeshLambertMaterial({ map: roadTex(THREE, w), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: o.fog !== false });
  let run = [];
  const flush = () => { if (run.length < 2) { run = []; return } const V = [], U = [], I = [];
    run.forEach((i, k) => { const q = S[i], nx = -q.uy, ny = q.ux; for (const x of xs) { const v = pos(q.e + nx * x, q.n + ny * x, hm[i] + off); V.push(v.x, v.y, v.z); U.push((x + Wt / 2) / Wt, q.s / ROAD_TL) }
      if (k) { const b = (k - 1) * 5, c = k * 5; for (let j = 0; j < 4; j++) I.push(b + j, b + j + 1, c + j, b + j + 1, c + j + 1, c + j) } });
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); gg.setIndex(I); gg.computeVertexNormals();
    // prednou stranou nahor (poradie vrcholov závisí od pos(): prehľad vs. jamka)
    if (gg.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t } gg.setIndex(I); gg.computeVertexNormals() }
    const m = new THREE.Mesh(gg, mat); m.receiveShadow = true; m.renderOrder = 1; G.add(m); run = [] };
  for (let i = 0; i < S.length; i++) { if (cl[i]) run.push(i); else flush() } flush();
  return G;
}
// --- chodníky pre vozíky, príjazd a rampy ako 3D pás (v250, Martin: chodníky „rozmazané a neostré“ – v textúre terénu mali hrubé pixely).
// Zdieľaná textúra (betón): naprieč pevné metrové zóny – mäkký okraj v tráve (F), tmavší lem (E), betón; pozdĺž dilatačné škáry každé 3 m.
// Farba typu (chodník / príjazd / rampa) cez farbu vrcholov – všetky chodníky = jeden mesh, jeden draw call.
const PATH_F = .3, PATH_E = .12, PATH_TL = 6, PU = [0, .125, .1875, .8125, .875, 1]; let PATHTEX = null;
function pathTex(THREE) {
  if (PATHTEX) return PATHTEX;
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const g = cv.getContext("2d"), H = 512, PX = H / PATH_TL;
  let sd = 17; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const gr = g.createLinearGradient(0, 0, 32, 0); gr.addColorStop(0, "rgba(96,100,70,0)"); gr.addColorStop(1, "rgba(118,116,96,.55)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, H); g.save(); g.translate(256, 0); g.scale(-1, 1); g.fillRect(0, 0, 32, H); g.restore();
  g.fillStyle = "#ebe8df"; g.fillRect(32, 0, 192, H);                                                    // betón (tón dodá farba vrcholov)
  for (let k = 0; k < 9000; k++) { const v = r(); g.fillStyle = v < .45 ? "rgba(90,88,80,.10)" : v < .8 ? "rgba(255,255,250,.16)" : "rgba(60,58,52,.15)"; g.fillRect(48 + r() * 160, r() * H, 1 + r() * 1.6, 1 + r() * 1.6) }
  for (let k = 0; k < 30; k++) { g.fillStyle = "rgba(120,116,100,.06)"; g.beginPath(); g.ellipse(48 + r() * 160, r() * H, 12 + r() * 24, 12 + r() * 30, 0, 0, 7); g.fill() }   // fľaky
  g.fillStyle = "rgba(70,70,64,.05)"; for (const x of [88, 168]) g.fillRect(x - 10, 0, 20, H);           // jemne vyjazdené stopy vozíkov
  g.fillStyle = "#c2beb3"; g.fillRect(32, 0, 16, H); g.fillRect(208, 0, 16, H);                            // lem (obrubník)
  g.fillStyle = "rgba(90,88,80,.35)"; g.fillRect(46, 0, 2, H); g.fillRect(208, 0, 2, H);
  g.fillStyle = "rgba(70,68,60,.4)"; for (let d = 0; d < PATH_TL; d += 3) g.fillRect(46, H - d * PX - 1, 164, 2);   // škáry
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; PATHTEX = t; return t;
}
export const PATHC = { path: 0xd9d5ca, access: 0xbdb6a4, ramp: 0xd2c8bc };
// oblúky v zalomeniach (polomer do 4 m) a rovnomerné vzorky po step m s plynulou normálou
function pathSamples(P, step) {
  const Q = [P[0]];
  for (let i = 1; i < P.length - 1; i++) { const [A, B, C] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(A[0] - B[0], A[1] - B[1]), lc = Math.hypot(C[0] - B[0], C[1] - B[1]);
    const d = Math.min(4, .45 * la, .45 * lc); if (!(d > .05)) { Q.push(B); continue }
    const p1 = [B[0] + (A[0] - B[0]) / la * d, B[1] + (A[1] - B[1]) / la * d], p2 = [B[0] + (C[0] - B[0]) / lc * d, B[1] + (C[1] - B[1]) / lc * d];
    for (let k = 0; k <= 6; k++) { const t = k / 6, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; Q.push([a * p1[0] + b * B[0] + c * p2[0], a * p1[1] + b * B[1] + c * p2[1]]) } }
  Q.push(P[P.length - 1]);
  const S = []; let acc = 0;
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
    for (let d = Math.ceil(acc / step - 1e-9) * step - acc; d < L - 1e-6; d += step) S.push({ e: a[0] + (b[0] - a[0]) * d / L, n: a[1] + (b[1] - a[1]) * d / L, s: acc + d }); acc += L }
  const z = Q[Q.length - 1]; S.push({ e: z[0], n: z[1], s: acc });
  S.forEach((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], L = Math.hypot(b.e - a.e, b.n - a.n) || 1; q.ux = (b.e - a.e) / L; q.uy = (b.n - a.n) / L });
  return S;
}
// paths: [{w, p:[[e,n],…], t?:"path"|"access"|"ramp"}]; pos(e,n,h) -> Vector3; ground(e,n) -> výška;
// o: {off, step, clip(e,n) -> bool, avoid:[polygóny bunkrov/greenov] (pás sa tam preruší), fog}
export function buildPaths(THREE, paths, pos, ground, o = {}) {
  const off = o.off ?? .06, step = o.step || 1, G = new THREE.Group(), V = [], U = [], U1 = [], C = [], IE = [], IC = [], IB = [], IT = [], IA = [], col = new THREE.Color();
  let alg = false, pca = 1, psa = 0, psu = 1, psv = 1, po = off;   // dlažba (Pp.tex "beh" | "trav", smer radov Pp.ang °; v521: bez ang = rady kolmo na chodník, vzor sleduje zákruty): uv1 = rovinné súradnice, vzor ide plynulo cez zalomenia aj na susednú plochu; Pp.off = vlastná výška
  const AV = (o.avoid || []).filter(P => P && P.length > 2).map(P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return { P, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } });
  const sdP = (P, x, y) => { let m = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = [P[j], P[i]];
      if ((b[1] > y) !== (a[1] > y) && x < (a[0] - b[0]) * (y - b[1]) / (a[1] - b[1]) + b[0]) c = !c;
      const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / l)); m = Math.min(m, Math.hypot(a[0] + vx * t - x, a[1] + vy * t - y)) } return c ? -m : m };
  const blocked = (e, n, r) => AV.some(A => e > A.b[0] - r && e < A.b[1] + r && n > A.b[2] - r && n < A.b[3] + r && sdP(A.P, e, n) < r);
  // v255 (Martin: chodníky hrboľaté, presakuje tráva): výška = vyhladený pozdĺžny profil (pathLevel), naprieč rovno;
  // nikdy nie pod skutočnou sieťou terénu (o.mesh = presná výška trojuholníkov), aby tráva nepresvitala
  const LV = o.level, gm = o.mesh || ground; let hc = null, al = 1;
  const vert = (e, n, u, v, x = 0) => { const g0 = gm(e, n), p = pos(e, n, (hc == null ? Math.max(g0, ground(e, n)) : Math.max(hc, g0)) + po); V.push(p.x, p.y, p.z); U.push(u, v); if (alg) U1.push(x / psu, v * PATH_TL / psv); else U1.push((e * pca + n * psa) / psu, (-e * psa + n * pca) / psv); C.push(col.r, col.g, col.b, al); return V.length / 3 - 1 };
  const hcOf = q => { if (!LV) return null; const r = LV.query(q.e, q.n); return r && r.w > .5 ? r.h : null };
  const sst = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  // v276: dve vrstvy – najprv okraje (tráva → lem) všetkých chodníkov, potom betón všetkých navrch. Kde sa chodníky stretnú/križujú,
  // betón jedného prekryje lem druhého → plynulé napojenie bez čiar a čapíc cez betón.
  for (const Pp of paths || []) { if (!Pp.p || Pp.p.length < 2) continue;
    const w = Pp.w || 2.4, hw0 = w / 2, S = pathSamples(Pp.p, step), L = S[S.length - 1].s, ty = [Pp.e0 || "hub", Pp.e1 || "hub"];
    const trv = Pp.tex === "trav", asf = Pp.tex === "asf", IC0 = trv ? IT : asf ? IA : Pp.tex === "beh" ? IB : IC; col.setHex(IC0 !== IC ? 0xffffff : PATHC[Pp.t] || PATHC.path); [psu, psv] = trv ? [TRAV_M, TRAV_M] : asf ? [ASF_M, ASF_M] : [BEH_U, BEH_V]; po = Pp.off ?? off; alg = Pp.ang == null && !asf; { const a = (Pp.ang || 0) * Math.PI / 180; pca = Math.cos(a); psa = Math.sin(a) }
    const ok = S.map(q => (!o.clip || o.clip(q.e, q.n)) && !blocked(q.e, q.n, hw0 + .25));
    // šírka a priehľadnosť pozdĺž: voľný koniec sa zúži na 60 % a stratí (posledné ~4 m), ústie do iného chodníka/cesty sa rozšíri (oblé rohy)
    const shape = (q, d0, d1, cut0, cut1) => { let k = 1, a = 1;
      for (const [d, t, cut, jw, fl] of [[d0, ty[0], cut0, Pp.j0, Pp.f0], [d1, ty[1], cut1, Pp.j1, Pp.f1]]) {
        if (cut) { a *= .25 + .75 * sst(d / 2.5); continue }
        if (t === "free") { const f = sst(d / 5); k *= .6 + .4 * f; a *= .15 + .85 * sst(d / 4) }
        else if (t === "t") k += (fl ?? 1.1) / hw0 * (1 - sst(d / 3.5));
        else if (t === "j") k += (Math.max(w, jw || w) / w - 1) * (1 - sst(d / 4)) }
      return [k, a] };
    let run = [];
    const cap = (q, dir, v0, k, a) => {   // polkruhové ukončenie (oblé ako reálny chodník)
      const hw = hw0 * k; hc = hcOf(q); al = a; const c = vert(q.e, q.n, .5, v0, 0), nx = -q.uy, ny = q.ux, R = [hw - PATH_E, hw, hw + PATH_F], UU = [PU[3], PU[4], PU[5]], NA = 8, ring = [];
      for (let k2 = 0; k2 <= NA; k2++) { const an = Math.PI * k2 / NA, ca = Math.cos(an), sa = Math.sin(an) * dir;   // od pravej strany cez čelo k ľavej
        ring.push(R.map((r, j) => vert(q.e + (nx * ca + q.ux * sa) * r, q.n + (ny * ca + q.uy * sa) * r, UU[j], v0 + sa * r / PATH_TL, ca * r))) }
      for (let k2 = 0; k2 < NA; k2++) { const A = ring[k2], B = ring[k2 + 1]; IC0.push(c, A[0], B[0]); for (let j = 0; j < 2; j++) IE.push(A[j], A[j + 1], B[j + 1], A[j], B[j + 1], B[j]) } };
    const flush = () => { if (run.length < 3) { run = []; return } const base = [], i0 = run[0], i1 = run[run.length - 1], c0 = i0 > 0, c1 = i1 < S.length - 1, sa = S[i0].s, sb = S[i1].s;
      const sh = run.map(i => { const q = S[i]; return shape(q, c0 ? q.s - sa : q.s, c1 ? sb - q.s : L - q.s, c0, c1) });
      run.forEach((i, m) => { const q = S[i], nx = -q.uy, ny = q.ux, [k, a] = sh[m], hw = hw0 * k, xs = [-hw - PATH_F, -hw, -hw + PATH_E, hw - PATH_E, hw, hw + PATH_F]; hc = hcOf(q); al = a;
        base.push(xs.map((x, j) => vert(q.e + nx * x, q.n + ny * x, PU[j], q.s / PATH_TL, x))) });
      for (let k = 1; k < base.length; k++) for (let j = 0; j < 5; j++) { const a = base[k - 1][j], b = base[k - 1][j + 1], c = base[k][j], d = base[k][j + 1]; (j === 2 || (trv || asf) && j > 0 && j < 4 ? IC0 : IE).push(a, b, c, b, d, c) }
      const q0 = S[i0], q1 = S[i1];
      const capK = (t, s0) => t === "j" ? [1, s0[1]] : s0;   // v305: ústie užšieho chodníka do širšieho – malá čapica (vyplní kút), nie rozšírená
      if (!c0 && ty[0] !== "t" && ty[0] !== "flat") cap(q0, -1, q0.s / PATH_TL, ...capK(ty[0], sh[0])); if (!c1 && ty[1] !== "t" && ty[1] !== "flat") cap(q1, 1, q1.s / PATH_TL, ...capK(ty[1], sh[sh.length - 1])); hc = null; al = 1; run = [] };
    for (let i = 0; i < S.length; i++) { if (ok[i]) run.push(i); else flush() } flush() }
  if (!V.length) return G;
  // každý trojuholník prednou stranou nahor (poradie vrcholov závisí od pos(): prehľad vs. jamka, a od strany ukončenia)
  for (const I of [IE, IC, IB, IT, IA]) for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = V[b] - V[a], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vz = V[c + 2] - V[a + 2];
    if (uz * vx - ux * vz < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t } }
  const big = V.length / 3 > 65535, mkI = I => big ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1);
  const pA = new THREE.Float32BufferAttribute(V, 3), uA = new THREE.Float32BufferAttribute(U, 2), cA = new THREE.Float32BufferAttribute(C, 4);
  const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", pA); g0.setAttribute("uv", uA); g0.setAttribute("color", cA); g0.setIndex(mkI([...IE, ...IC, ...IB, ...IT, ...IA])); g0.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: pathTex(THREE), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: o.fog !== false });
  [[IE, 2], [IC, 3]].forEach(([I, ro]) => { if (!I.length) return; const gg = new THREE.BufferGeometry(); gg.setAttribute("position", pA); gg.setAttribute("uv", uA); gg.setAttribute("color", cA); gg.setAttribute("normal", g0.attributes.normal); gg.setIndex(mkI(I));
    const m = new THREE.Mesh(gg, mat); m.receiveShadow = true; m.renderOrder = ro; G.add(m) });
  for (const [J, tex] of [[IA, asfTex], [IB, behTex], [IT, travTex]]) { if (!J.length) continue; const bt = tex(THREE).clone(); bt.channel = 1; bt.needsUpdate = true;
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", pA); gg.setAttribute("uv", uA); gg.setAttribute("uv1", new THREE.Float32BufferAttribute(U1, 2)); gg.setAttribute("color", cA); gg.setAttribute("normal", g0.attributes.normal); gg.setIndex(mkI(J));
    const m = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ map: bt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: o.fog !== false }));
    m.receiveShadow = true; m.renderOrder = 3; G.add(m) }
  return G;
}
// --- v494: betónové parkovisko ako 3D plocha (Martin 21.12.: „daj tam normálny betón“; maľované v textúre terénu bolo rozmazané).
// paved: [{t:"parking", mesh:1, p:[[e,n],…]}] – mriežka 2 m orezaná polygónom (Sutherland–Hodgman bunkou), výška = terén (presná sieť) + off;
// textúra betónových platní 5×5 m (škáry), po obvode tmavší obrubník. o: {off, clip(e,n), mesh(e,n)}
let SLABTEX = null;
function slabTex(THREE) {
  if (SLABTEX) return SLABTEX;
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d"); let sd = 29; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#ebe8df"; g.fillRect(0, 0, 512, 512);   // v504: tón ako chodníky (Martin: rovnaký materiál)
  for (let k = 0; k < 16000; k++) { const v = r(); g.fillStyle = v < .45 ? "rgba(90,88,80,.10)" : v < .8 ? "rgba(255,255,250,.14)" : "rgba(60,58,52,.14)"; g.fillRect(r() * 512, r() * 512, 1 + r() * 1.6, 1 + r() * 1.6) }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${110 + r() * 20 | 0},${108 + r() * 16 | 0},96,.07)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 15 + r() * 40, 15 + r() * 40, r() * 3, 0, 7); g.fill() }
  g.fillStyle = "rgba(70,68,60,.45)"; g.fillRect(0, 0, 512, 2); g.fillRect(0, 0, 2, 512);   // škáry (platňa 5 m = celá textúra)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; SLABTEX = t; return t;
}
// v516 (Martin 22.12., fotka): chodníky a parkovisko za kaštieľom = sivá zámková dlažba v tvare „I“ (kosť, 20 × 14 cm), rady posunuté o pol kusa,
// pozdĺžne škáry vlnité (konce kusov vystupujú, stred je zúžený), tmavé škáry miestami s machom/pieskom. Textúra = 5 kusov × 6 radov (1,0 × 0,85 m), bezšvová.
let BEHTEX = null; export const BEH_U = 1.0, BEH_V = .852;
export function behTex(THREE) {
  if (BEHTEX) return BEHTEX;
  const NX = 5, NY = 6, PX = 1024, PY = 1024, L = PX / NX, H = PY / NY, A = H * .08, cv = document.createElement("canvas"); cv.width = PX; cv.height = PY; const g = cv.getContext("2d");
  let sd = 4242; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const wav = x => { const c = Math.cos(2 * Math.PI * x / L); return Math.max(-1, Math.min(1, c * 1.7)) };   // lichobežníková vlna (zámok)
  const off = j => (j % 2) * L / 2, edge = (j, x) => j * H + A * wav(x - off(j));   // hranica medzi radom j-1 a j (rad j-1: konce kusov vystupujú hore)
  g.fillStyle = "#4a4743"; g.fillRect(0, 0, PX, PY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x0 = off(j) + i * L - L / 2, l = 60 + r() * 7, base = `hsl(${30 + r() * 20},${3 + r() * 3}%,${l}%)`;
    for (const dx of [0, -PX, PX]) for (const dy of [0, -PY, PY]) { const X = x0 + dx; if (X > PX || X + L < 0) continue;
      g.save(); g.translate(0, dy); g.beginPath(); const n = 24;
      for (let k = 0; k <= n; k++) { const x = X + L * k / n; g.lineTo(x, edge(j, x - dx)) }   // spodok (v canvase hore) – hranica j
      for (let k = n; k >= 0; k--) { const x = X + L * k / n; g.lineTo(x, edge(j + 1, x - dx)) }
      g.closePath(); g.fillStyle = base; g.fill(); g.clip();
      for (let k = 0; k < 140; k++) { g.fillStyle = r() < .5 ? "rgba(40,40,40,.22)" : "rgba(255,255,255,.18)"; g.fillRect(X + r() * L, j * H - A + r() * (H + 2 * A), 1 + r() * 2, 1 + r() * 2) }   // zrnitosť betónu
      g.restore() } }
  // škáry: vlnité pozdĺžne + rovné priečne, miestami hnedý piesok / mach
  g.lineJoin = "round";
  for (let j = 0; j <= NY; j++) { g.beginPath(); for (let x = -2; x <= PX + 2; x += 2) g.lineTo(x, edge(j % NY, x) + (j === NY ? PY : 0)); g.strokeStyle = "#3b3936"; g.lineWidth = 3.2; g.stroke() }
  for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++) { const x = off(j) + i * L - L / 2; g.beginPath(); g.moveTo(x, edge(j, x)); g.lineTo(x, edge(j + 1, x)); g.strokeStyle = "#3b3936"; g.lineWidth = 3.2; g.stroke() }
  for (let k = 0; k < 26; k++) { const j = r() * NY | 0, x = r() * PX, w = 10 + r() * 30; g.beginPath(); for (let t = x; t < x + w; t += 2) g.lineTo(t, edge(j, t)); g.strokeStyle = r() < .6 ? "rgba(140,105,60,.8)" : "rgba(90,110,50,.75)"; g.lineWidth = 3; g.stroke() }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; BEHTEX = t; return t;
}
// v516 (Martin 22.12., fotka): plocha pod „hríbmi“, chodník k vchodu a terasa pri fasáde (strana cvičných greenov) = travertín v rímskom väzbe (opus romano):
// obdĺžnikové platne 20–60 cm rôznych rozmerov, krémovo-béžové so sivými škvrnami a pórmi, sivé škáry. Textúra = 2,4 m, bezšvová (balenie na torus).
// v525 (Martin 22.12., fotka vjazdu): cesta popri plote = starší sivý asfalt so zrnom a záplatami (Pp.tex "asf"), textúra 4 × 4 m, bezšvová
let ASFTEX = null; const ASF_M = 4;
function asfTex(THREE) {
  if (ASFTEX) return ASFTEX;
  const N = 1024, cv = document.createElement("canvas"); cv.width = cv.height = N; const g = cv.getContext("2d"); let sd = 5519; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#8d8d8b"; g.fillRect(0, 0, N, N);
  for (let k = 0; k < 26; k++) { const x = r() * N, y = r() * N, a = 40 + r() * 130, b = 40 + r() * 130, t = r() * 3; g.fillStyle = r() < .5 ? "rgba(70,70,72,.06)" : "rgba(190,188,180,.06)"; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.ellipse(x + dx, y + dy, a, b, t, 0, 7); g.fill() } }
  for (let k = 0; k < 52000; k++) { const v = r(); g.fillStyle = v < .5 ? "rgba(48,48,50,.28)" : v < .85 ? "rgba(205,203,196,.24)" : "rgba(150,140,125,.3)"; g.fillRect(r() * N, r() * N, 1 + r() * 2.2, 1 + r() * 2.2) }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ASFTEX = t; return t;
}
let TRAVTEX = null; export const TRAV_M = 2.4;
export function travTex(THREE) {
  if (TRAVTEX) return TRAVTEX;
  const N = 12, PX = 1024, cs = PX / N, cv = document.createElement("canvas"); cv.width = cv.height = PX; const g = cv.getContext("2d"); let sd = 7331; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const occ = new Uint8Array(N * N), at = (i, j) => occ[((j % N + N) % N) * N + ((i % N + N) % N)], R = [];
  const fits = (i, j, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (at(i + a, j + b)) return false; return true };
  const SZ = [[3, 2], [2, 3], [2, 2], [3, 3], [2, 2], [3, 2], [2, 3], [2, 1], [1, 2]];   // v bunkách 20 cm (60×40, 40×60, 40×40, 60×60 …)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (at(i, j)) continue;
    const c = SZ.map(s => s).sort(() => r() - .5).find(([w, h]) => fits(i, j, w, h)) || (fits(i, j, 1, 2) ? [1, 2] : fits(i, j, 2, 1) ? [2, 1] : [1, 1]);
    for (let a = 0; a < c[0]; a++) for (let b = 0; b < c[1]; b++) occ[((j + b) % N) * N + (i + a) % N] = 1; R.push([i, j, c[0], c[1]]) }
  g.fillStyle = "#8f877a"; g.fillRect(0, 0, PX, PX);   // škára
  const gr = 2.2;
  for (const [i, j, w, h] of R) { const l = 78 + r() * 8, hu = 32 + r() * 8, sa = 24 + r() * 16, base = `hsl(${hu},${sa}%,${l}%)`;
    for (const dx of [0, -PX]) for (const dy of [0, -PX]) { const x = i * cs + dx, y = j * cs + dy, W = w * cs, H = h * cs;
      if (x + W < 0 || y + H < 0) continue;
      g.save(); g.beginPath(); g.rect(x + gr, y + gr, W - 2 * gr, H - 2 * gr); g.clip(); g.fillStyle = base; g.fillRect(x, y, W, H);
      let s2 = (i * 131 + j * 977 + 1) % 2147483647; const q = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < 10; k++) { g.fillStyle = q() < .5 ? `rgba(${150 + q() * 40 | 0},${140 + q() * 30 | 0},${120 + q() * 20 | 0},.18)` : "rgba(255,252,240,.22)"; g.beginPath(); g.ellipse(x + q() * W, y + q() * H, 10 + q() * 50, 6 + q() * 25, q() * 3, 0, 7); g.fill() }   // mramorovanie
      for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(150,135,110,${.12 + q() * .12})`; g.lineWidth = 1 + q() * 3; g.beginPath(); const y0 = y + q() * H; g.moveTo(x, y0); g.bezierCurveTo(x + W * .3, y0 + (q() - .5) * 40, x + W * .7, y0 + (q() - .5) * 40, x + W, y0 + (q() - .5) * 30); g.stroke() }   // žilky
      for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${70 + q() * 40 | 0},${62 + q() * 30 | 0},50,${.25 + q() * .35})`; g.fillRect(x + q() * W, y + q() * H, 1 + q() * 3.5, 1 + q() * 2.5) }   // póry
      g.restore() } }
  for (let k = 0; k < 4000; k++) { g.fillStyle = r() < .5 ? "rgba(80,74,64,.08)" : "rgba(255,255,248,.10)"; g.fillRect(r() * PX, r() * PX, 1.5, 1.5) }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TRAVTEX = t; return t;
}
let GRAVTEX = null;
function gravTex(THREE) {   // biely riečny štrk okolo hospodárskeho domu (v535)
  if (GRAVTEX) return GRAVTEX;
  const N = 512, cv = document.createElement("canvas"); cv.width = cv.height = N; const g = cv.getContext("2d"); let sd = 977; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#a9a59c"; g.fillRect(0, 0, N, N);
  for (let k = 0; k < 5200; k++) { const x = r() * N, y = r() * N, a = 3 + r() * 4, b = a * (.6 + r() * .4), t = r() * 3; g.fillStyle = `hsl(${30 + r() * 25},${4 + r() * 8}%,${76 + r() * 20}%)`;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { if (x + dx < -9 || x + dx > N + 9 || y + dy < -9 || y + dy > N + 9) continue; g.beginPath(); g.ellipse(x + dx, y + dy, a, b, t, 0, 7); g.fill() } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; GRAVTEX = t; return t;
}
export function buildPaved(THREE, paved, pos, ground, o = {}) {
  const G = new THREE.Group(), off = o.off ?? .08, CS = 2, SL = 5, gm = o.mesh || ground, V = [], U = [], I = [], IT = [], IB = [], IO = [], IG = [];   // IG: biely štrk (Q.tex "grav", v535), IO: starý sivý betón (Q.tex "old", v526), IT: travertín (Q.tex "trav"), IB: zámková dlažba (Q.tex "beh")
  let po = off, uvF = (e, n) => [e / SL, n / SL];
  const clipCell = (P, x0, y0, x1, y1) => { let out = P;
    for (const [ax, lim, ge] of [[0, x0, 1], [0, x1, 0], [1, y0, 1], [1, y1, 0]]) { const inp = out; out = []; if (!inp.length) break;
      const ins = q => ge ? q[ax] >= lim : q[ax] <= lim;
      for (let i = 0; i < inp.length; i++) { const A = inp[(i + inp.length - 1) % inp.length], B = inp[i], ia = ins(A), ib = ins(B);
        if (ia !== ib) { const t = (lim - A[ax]) / (B[ax] - A[ax]); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) } if (ib) out.push(B) } }
    return out };
  const vt = (e, n) => { const p = pos(e, n, Math.max(gm(e, n), ground(e, n)) + po); V.push(p.x, p.y, p.z); U.push(...uvF(e, n)); return V.length / 3 - 1 };
  for (const Q of paved || []) { if (!Q.mesh || !Q.p || Q.p.length < 3) continue;
    const tx = Q.tex, I0 = tx === "trav" ? IT : tx === "beh" ? IB : tx === "old" ? IO : tx === "grav" ? IG : I, a = (Q.ang || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);   // Q.ang = smer radov (° od východu)
    po = Q.off ?? off;
    const [su, sv] = tx === "trav" ? [TRAV_M, TRAV_M] : tx === "beh" ? [BEH_U, BEH_V] : tx === "grav" ? [1.5, 1.5] : [0, 0];
    uvF = su ? (e, n) => [(e * ca + n * sa) / su, (-e * sa + n * ca) / sv] : (e, n) => [e / SL, n / SL];
    const xs = Q.p.map(p => p[0]), ys = Q.p.map(p => p[1]);
    for (let x = Math.floor(Math.min(...xs) / CS) * CS; x < Math.max(...xs); x += CS) for (let y = Math.floor(Math.min(...ys) / CS) * CS; y < Math.max(...ys); y += CS) {
      if (o.clip && !o.clip(x + CS / 2, y + CS / 2)) continue;
      const C = clipCell(Q.p, x, y, x + CS, y + CS); if (C.length < 3) continue;
      const tri = THREE.ShapeUtils.triangulateShape(C.map(p => new THREE.Vector2(p[0], p[1])), []), b = C.map(p => vt(p[0], p[1]));
      for (const t of tri) I0.push(b[t[0]], b[t[1]], b[t[2]]) } }
  if (!I.length && !IT.length && !IB.length && !IO.length && !IG.length) return G;
  for (const J of [I, IT, IB, IO, IG]) for (let i = 0; i < J.length; i += 3) { const a = J[i] * 3, b = J[i + 1] * 3, c = J[i + 2] * 3, ux = V[b] - V[a], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vz = V[c + 2] - V[a + 2];
    if (uz * vx - ux * vz < 0) { const t = J[i + 1]; J[i + 1] = J[i + 2]; J[i + 2] = t } }
  const pA = new THREE.Float32BufferAttribute(V, 3), uA = new THREE.Float32BufferAttribute(U, 2);
  for (const [J, tex, color] of [[I, slabTex, 0xd9d5ca], [IO, slabTex, 0xa5a39c], [IT, travTex, 0xffffff], [IB, behTex, 0xffffff], [IG, gravTex, 0xffffff]]) { if (!J.length) continue;
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", pA); gg.setAttribute("uv", uA);
    gg.setIndex(V.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(J, 1) : new THREE.Uint16BufferAttribute(J, 1)); gg.computeVertexNormals();
    const m = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ map: tex(THREE), color, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, fog: o.fog !== false }));
    m.receiveShadow = true; m.renderOrder = 1; G.add(m) }
  // v524 (Martin 22.12., fotka): detaily pruhu pri plote – Q.curb: [[[e,n],…]] betónový obrubník, Q.red: rad červených kociek medzi státiami a jazdným pruhom,
  // Q.lids: {t:"hole"|"drain", p} poklop / vpusť. Červené kocky sedia presne na rastri behTex (jeden kus v každom rade).
  const mk = (vs, idx, mat) => { if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(vs.p, 3)); if (vs.u) g.setAttribute("uv", new THREE.Float32BufferAttribute(vs.u, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial(Object.assign({ side: THREE.DoubleSide, fog: o.fog !== false }, mat))); m.receiveShadow = true; m.renderOrder = 2; G.add(m) };
  const top = (e, n) => Math.max(gm(e, n), ground(e, n)) + off, flat = { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 };
  const KV = { p: [] }, KI = [], RV = { p: [], u: [] }, RI = [];
  for (const Q of paved || []) { if (!Q.mesh) continue;
    for (const K of Q.curb || []) for (let i = 1; i < K.length; i++) { const A = K[i - 1], B = K[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, k = Math.max(1, Math.ceil(l)), hw = .075;
      if (o.clip && !(o.clip(...A) && o.clip(...B))) continue;
      let pr = -1; for (let j = 0; j <= k; j++) { const s = l * j / k, e = A[0] + ux * s, n = A[1] + uy * s, z = top(e, n), b = KV.p.length / 3;
        for (const [x, h] of [[-hw, -.12], [-hw, .07], [hw, .07], [hw, -.12]]) { const q = pos(e - uy * x, n + ux * x, z + h); KV.p.push(q.x, q.y, q.z) }
        if (pr >= 0) for (let c = 0; c < 3; c++) KI.push(pr + c, b + c, b + c + 1, pr + c, b + c + 1, pr + c + 1); pr = b } }
    const a = (Q.ang || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), H = BEH_V / 6, W = BEH_U / 5;
    for (const K of Q.red || []) for (let i = K.length > 1 ? 1 : 0; i < K.length; i++) { const A = K[i - 1] || K[0], B = K[i], one = K.length < 2; if (o.clip && !(o.clip(...A) && o.clip(...B))) continue;   // jeden bod = jedna samostatná kocka
      const uv = p => [p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca], a0 = uv(A), b0 = uv(B), dv = b0[1] - a0[1]; if (!one && Math.abs(dv) < H) continue; const J0 = one ? Math.floor(a0[1] / H) : Math.ceil(Math.min(a0[1], b0[1]) / H), J1 = one ? J0 + 1 : Math.floor(Math.max(a0[1], b0[1]) / H);
      for (let J = J0; J < J1; J++) { const vc = (J + .5) * H, uu = a0[0] + (b0[0] - a0[0]) * (one ? 0 : (vc - a0[1]) / dv), sh = J % 2 ? 0 : .5, uc = (Math.round(uu / W - sh) + sh) * W, st = RV.p.length / 3, N = 8;
        for (let k = 0; k <= N; k++) { const t = (k / N - .5) * (W - .008), hh = H / 2 - .003 - H * .08 * Math.max(-1, Math.min(1, 1.7 * Math.cos(2 * Math.PI * t / W)));
          for (const s of [-1, 1]) { const u = uc + t, v = vc + s * hh, e = u * ca - v * sa, n = u * sa + v * ca, q = pos(e, n, top(e, n) + .006); RV.p.push(q.x, q.y, q.z); RV.u.push(u / BEH_U, v / BEH_V) } }
        for (let k = 0; k < N; k++) { const b = st + k * 2; RI.push(b, b + 2, b + 3, b, b + 3, b + 1) } } }
    for (const D of Q.lids || []) { if (o.clip && !o.clip(...D.p)) continue;
      if (D.t === "band") { const x = D.q[0] - D.p[0], y = D.q[1] - D.p[1], l = Math.hypot(x, y), k = D.w / 2, vs = { p: [] };   // betónový pás cez dlažbu (v čiare brány)
        const n = Math.ceil(l), ix = []; for (let i = 0; i <= n; i++) { for (const s of [-k, k]) { const e = D.p[0] + x * i / n - y / l * s, m = D.p[1] + y * i / n + x / l * s, q = pos(e, m, top(e, m) + .006); vs.p.push(q.x, q.y, q.z) } if (i) ix.push(i * 2 - 2, i * 2, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2 - 1) }
        mk(vs, ix, Object.assign({ color: D.c ?? 0xb9b6ad }, flat)); continue }
      const hole = D.t === "hole", cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
      if (hole) { g.fillStyle = "#77736b"; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = "#4d4a46"; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.strokeStyle = "#69655f"; g.lineWidth = 3; for (let y = 18; y < 116; y += 12) { const w = Math.sqrt(50 * 50 - (y - 64) ** 2); g.beginPath(); g.moveTo(64 - w, y); g.lineTo(64 + w, y); g.stroke() } }
      else { g.fillStyle = "#cfccc4"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#8f9294"; g.fillRect(22, 22, 84, 84); g.fillStyle = "#1f2122"; for (let x = 28; x < 100; x += 12) for (const y of [28, 66]) g.fillRect(x, y, 7, 34) }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const r = hole ? .35 : .4, vs = { p: [], u: [] };
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = D.p[0] + (x * ca - y * sa) * r, n = D.p[1] + (x * sa + y * ca) * r, q = pos(e, n, top(e, n) + .008); vs.p.push(q.x, q.y, q.z); vs.u.push(x / 2 + .5, y / 2 + .5) }
      mk(vs, [0, 1, 2, 0, 2, 3], Object.assign({ map: t, alphaTest: .5 }, flat)) } }
  mk(KV, KI, { color: 0xbdb9af }); mk(RV, RI, Object.assign({ map: RI.length ? behTex(THREE) : null, color: 0xd98a80 }, flat));
  // v498: trávnaté ostrovčeky v parkovisku (Q.isl) = zvýšený trávnik 15 cm s betónovým obrubníkom
  const IV = [], II = [], CV = [], CI = [];
  for (const Q of paved || []) for (const H of (Q.mesh && Q.isl) || []) {
    if (o.clip && !H.every(p => o.clip(p[0], p[1]))) continue;
    const z = H.map(p => Math.max(gm(p[0], p[1]), ground(p[0], p[1])) + off), hi = .15, b0 = IV.length / 3;
    H.forEach((p, i) => { const q = pos(p[0], p[1], z[i] + hi); IV.push(q.x, q.y, q.z) });
    for (const t of THREE.ShapeUtils.triangulateShape(H.map(p => new THREE.Vector2(p[0], p[1])), [])) {
      const a = b0 + t[0], b = b0 + t[1], c = b0 + t[2], ux = IV[b * 3] - IV[a * 3], uz = IV[b * 3 + 2] - IV[a * 3 + 2], vx = IV[c * 3] - IV[a * 3], vz = IV[c * 3 + 2] - IV[a * 3 + 2];
      if (uz * vx - ux * vz < 0) II.push(a, c, b); else II.push(a, b, c) }
    for (let i = 0; i < H.length; i++) { const A = H[i], B = H[(i + 1) % H.length], za = z[i], zb = z[(i + 1) % H.length], c0 = CV.length / 3;
      for (const [p, h] of [[A, za - .05], [B, zb - .05], [B, zb + hi + .01], [A, za + hi + .01]]) { const q = pos(p[0], p[1], h); CV.push(q.x, q.y, q.z) }
      CI.push(c0, c0 + 1, c0 + 2, c0, c0 + 2, c0 + 3) } }
  if (II.length) {
    const g1 = new THREE.BufferGeometry(); g1.setAttribute("position", new THREE.Float32BufferAttribute(IV, 3)); g1.setIndex(II); g1.computeVertexNormals();
    const mi = new THREE.Mesh(g1, new THREE.MeshLambertMaterial({ color: 0x557636, fog: o.fog !== false })); mi.receiveShadow = true; G.add(mi);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(CV, 3)); g2.setIndex(CI); g2.computeVertexNormals();
    const mc = new THREE.Mesh(g2, new THREE.MeshLambertMaterial({ color: 0xc9c5bb, side: THREE.DoubleSide, fog: o.fog !== false })); mc.receiveShadow = true; G.add(mc) }
  return G;
}
// --- v255: výškový profil chodníkov a zarovnanie terénu pod nimi (Martin 25.11.: chodníky pri podjazde hrboľaté, prerušované, presakuje tráva).
// Profil: priemer terénu na osi a na okrajoch, vyhladený pozdĺž (≈ σ 4 m); v tuneli pod cestou pripnutý na jeho dno.
// lev(e,n,h): terén v páse chodníka (+ margin) = profil, ďalej plynulý prechod (fall) späť na pôvodný terén – chodník je zarezaný/nasypaný ako v skutočnosti.
// Pri podjazde len úzky pás (oporné múry tam drží pôvodný svah). paths/avoid/tunnels v ENU 18-ky, ground(e,n) = pôvodný terén.
export function tunnelFloor(O, ground) {
  const ar = O.a * Math.PI / 180, d = [Math.cos(ar), Math.sin(ar)], r = O.r || [d[1], -d[0]], [e, n] = O.p, Lt = O.len || 11, w = O.w || 4.2, ts = O.ts || 6.5;
  const P = (x, z) => [e + d[0] * x + r[0] * z, n + d[1] * x + r[1] * z], road = (ground(...P(0, ts + 2.5)) + ground(...P(0, -ts - 2.5))) / 2;
  let fl = -1e9; for (let x = -Lt / 2 - 1; x <= Lt / 2 + 1; x += 1) for (let z = -w / 2; z <= w / 2; z += w / 4) fl = Math.max(fl, ground(...P(x, z)));
  const h = Math.min(O.h || 2.7, Math.max(1.6, road - fl - .9)); fl = Math.min(fl, road - h - .9); return { fl, road, h, d, r, Lt, w, ts };
}
export function pathLevel(paths, ground, o = {}) {
  const M0 = o.margin ?? 1, M1 = o.fall ?? 3, CS = 8, AV = (o.avoid || []).filter(P => P && P.length > 2).map(P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return { P, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } });
  const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i]; if ((b[1] > y) !== (a[1] > y) && x < (a[0] - b[0]) * (y - b[1]) / (a[1] - b[1]) + b[0]) c = !c } return c };
  const inAv = (e, n) => AV.some(A => e > A.b[0] && e < A.b[1] && n > A.b[2] && n < A.b[3] && inP(A.P, e, n));
  const TU = (o.tunnels || []).map(O => Object.assign(tunnelFloor(O, ground), { c: O.p }));
  const SEG = [], H = new Map(), key = (i, j) => i * 100003 + j; let bb = [1e9, -1e9, 1e9, -1e9];
  for (const Pp of paths || []) { if (!Pp.p || Pp.p.length < 2) continue;
    const hw = (Pp.w || 2.4) / 2, S = pathSamples(Pp.p, 1), N = S.length, h = new Float64Array(N), pin = new Float64Array(N).fill(NaN), mg = new Float64Array(N), fa = new Float64Array(N);
    S.forEach((q, i) => { const nx = -q.uy, ny = q.ux; h[i] = (ground(q.e, q.n) + ground(q.e + nx * hw, q.n + ny * hw) + ground(q.e - nx * hw, q.n - ny * hw)) / 3; mg[i] = M0; fa[i] = M1;
      for (const T of TU) { const ve = q.e - T.c[0], vn = q.n - T.c[1], x = ve * T.d[0] + vn * T.d[1], z = ve * T.r[0] + vn * T.r[1];
        if (Math.abs(x) < T.Lt / 2 + .5 && Math.abs(z) < T.w / 2 + .5) pin[i] = T.fl;
        if (Math.abs(x) < T.Lt / 2 + 16 && Math.abs(z) < T.ts + 6) { mg[i] = .2; fa[i] = .8 } } });
    for (let i = 0; i < N; i++) if (pin[i] === pin[i]) h[i] = pin[i];
    const t = new Float64Array(N); for (let it = 0; it < 32; it++) { for (let i = 0; i < N; i++) t[i] = pin[i] === pin[i] ? pin[i] : .25 * h[Math.max(0, i - 1)] + .5 * h[i] + .25 * h[Math.min(N - 1, i + 1)]; h.set(t) }
    const ok = S.map(q => !inAv(q.e, q.n));
    for (let i = 0; i < N - 1; i++) { if (!ok[i] || !ok[i + 1]) continue; const a = S[i], b = S[i + 1], sg = { a, b, ha: h[i], hb: h[i + 1], hw, mg: Math.min(mg[i], mg[i + 1]), fa: Math.min(fa[i], fa[i + 1]) }; SEG.push(sg);
      const R = hw + sg.mg + sg.fa, e0 = Math.min(a.e, b.e) - R, e1 = Math.max(a.e, b.e) + R, n0 = Math.min(a.n, b.n) - R, n1 = Math.max(a.n, b.n) + R;
      bb = [Math.min(bb[0], e0), Math.max(bb[1], e1), Math.min(bb[2], n0), Math.max(bb[3], n1)];
      for (let ci = Math.floor(e0 / CS); ci <= Math.floor(e1 / CS); ci++) for (let cj = Math.floor(n0 / CS); cj <= Math.floor(n1 / CS); cj++) { const k = key(ci, cj); let L = H.get(k); if (!L) H.set(k, L = []); L.push(sg) } } }
  const sst = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  // {w: váha zarovnania 0..1, h: výška profilu} alebo null; na križovatkách vážený priemer profilov
  const query = (e, n) => { if (e < bb[0] || e > bb[1] || n < bb[2] || n > bb[3]) return null; const L = H.get(key(Math.floor(e / CS), Math.floor(n / CS))); if (!L) return null;
    let wm = 0, ws = 0, hs = 0;
    for (const g of L) { const vx = g.b.e - g.a.e, vy = g.b.n - g.a.n, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((e - g.a.e) * vx + (n - g.a.n) * vy) / l)), d = Math.hypot(g.a.e + vx * t - e, g.a.n + vy * t - n) - g.hw - g.mg;
      if (d >= g.fa) continue; const w = d <= 0 ? 1 : 1 - sst(d / g.fa), wq = w * w * w + 1e-6; wm = Math.max(wm, w); ws += wq; hs += wq * (g.ha + (g.hb - g.ha) * t) }
    return wm > 0 ? { w: wm, h: hs / ws } : null };
  return { query, lev: (e, n, h) => { const q = query(e, n); return q ? h + q.w * (q.h - h) : h } };
}
// presná výška pravidelnej siete trojuholníkov (ako ju vykreslí GPU): f(i,j) výška uzla, x0,y0 roh, dx,dy krok (môžu byť záporné),
// diag "/" = delenie bunky uhlopriečkou (0,0)–(1,1), "\\" = (1,0)–(0,1)
export function gridTri(f, x0, y0, dx, dy, ni, nj, diag) {
  return (x, y) => { let u = (x - x0) / dx, v = (y - y0) / dy; u = Math.max(0, Math.min(ni - 1.0001, u)); v = Math.max(0, Math.min(nj - 1.0001, v)); const i = u | 0, j = v | 0, fu = u - i, fv = v - j;
    const A = f(i, j), B = f(i + 1, j), C = f(i, j + 1), D = f(i + 1, j + 1);
    if (diag === "/") return fv >= fu ? A + (D - C) * fu + (C - A) * fv : A + (B - A) * fu + (D - B) * fv;
    return fu + fv <= 1 ? A + (B - A) * fu + (C - A) * fv : D + (C - D) * (1 - fu) + (B - D) * (1 - fv) };
}
// polygóny, cez ktoré chodník nevedie (bunkre, greeny) – v ENU 18-ky
export function pathAvoid(AP, AK, AKO) {
  const ak = P => P.map(p => [p[0] + AKO[0], p[1] + AKO[1]]);
  return [...(AP.bunkers || []), ...(AP.clubBunkers || []), ...(AP.rangeBunkers || []), ...(AP.greens || []).filter(Boolean), ...((AP.practice && AP.practice.greens) || []),
    ...(AK ? [...(AK.bunkers || []).map(B => ak(B.p || B)), ...(AK.greens || []).map(ak)] : [])];
}
// typy pre buildPaths: chodníky + príjazd/rampy z area.roads (hlavnú cestu kreslí buildRoad)
const PNET = new WeakMap();
export const pathList = AP => { let L = PNET.get(AP); if (!L) { const R = (AP.area && AP.area.roads) || []; L = pathNet([...(AP.paths || []), ...R.filter(r => r.t !== "main")], R.filter(r => r.t === "main")); PNET.set(AP, L) } return L };
// v518 (Martin 22.12.: „uprav zvuk na tých dlažbách, myslím, že sa teraz nemení“): druh tvrdého povrchu v bode (ENU 18-ky) pre zvuk vozíka a loptičky:
// "beh" = zámková dlažba (nádvorie, parkovisko, chodníky pri kaštieli, terasa Halfway), "trav" = travertín, "hard" = betón / asfalt, null = mimo.
// Predtým sa plochy (paved), nádvorie a terasa Halfway nerátali vôbec – vozík na nich znel ako na tráve; v hre jamky ani chodníky.
export function paveLookup(AP) {
  const PL = pavePolys(AP), C = 8, SG = new Map(), key = (i, j) => i * 100003 + j;
  for (const P of [...pathList(AP), ...((AP.area && AP.area.roads) || []).filter(r => r.t === "main")]) { const h = (P.w || (P.t === "main" ? 9 : 2.4)) / 2 + .1, k = P.tex && P.tex !== "asf" ? P.tex : "hard";
    for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i], s = [a[0], a[1], b[0], b[1], h, k];
      for (let x = Math.floor((Math.min(a[0], b[0]) - h) / C); x <= Math.floor((Math.max(a[0], b[0]) + h) / C); x++)
        for (let y = Math.floor((Math.min(a[1], b[1]) - h) / C); y <= Math.floor((Math.max(a[1], b[1]) + h) / C); y++) { const q = key(x, y); let L = SG.get(q); if (!L) SG.set(q, L = []); L.push(s) } } }
  return (e, n) => {
    for (const Q of PL) { const b = Q.b; if (e > b[0] && e < b[1] && n > b[2] && n < b[3] && inP(Q.p, e, n) && !Q.isl.some(H => inP(H, e, n))) return Q.k }
    const L = SG.get(key(Math.floor(e / C), Math.floor(n / C))); if (!L) return null; let best = null, bd = 1;
    for (const [ax, ay, bx, by, h, k] of L) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((e - ax) * vx + (n - ay) * vy) / l)), d = Math.hypot(e - ax - vx * t, n - ay - vy * t) / h; if (d < bd) { bd = d; best = k } }
    return best } }
const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c };
// polygóny dlažieb: paved + nádvorie kaštieľa (bez trávnikov pri krídlach; rozmery ako v lib/clubhouse.js) + terasa Halfway (lib/courseobj.js); x: 1 = nie je v AP.paved
export function pavePolys(AP) {
  const L = (AP.paved || []).filter(Q => Q.p && Q.p.length > 2).map(Q => ({ p: Q.p, k: Q.tex && Q.tex !== "old" && Q.tex !== "grav" ? Q.tex : "hard", isl: (Q.isl || []).map(H => H.p || H) })), K = AP.clubhouse;
  if (K && K.v) { const v = K.v, u = [v[1], -v[0]], U0 = K.wM + 8.7, U1 = K.wing, UG = U0 + .8 * (U1 - U0), b0 = K.wS, b1 = K.L - K.wN, g = (b1 - b0) / 16;
    L.push({ x: 1, k: "beh", isl: [], p: [[U0, b0 + g], [UG, b0 + g], [UG, b0], [U1, b0], [U1, b1], [UG, b1], [UG, b1 - g], [U0, b1 - g]].map(([a, b]) => [K.o[0] + u[0] * a + v[0] * b, K.o[1] + u[1] * a + v[1] * b]) }) }
  for (const O of AP.objects || []) if (O.t === "halfway") { const A = O.a * Math.PI / 180, F = (O.fa ?? O.a + 90) * Math.PI / 180, w = (O.W || 4) / 2, t = O.patio || [-3.3, 4.6, 4.4];
    L.push({ x: 1, k: "beh", isl: [], p: [[t[0], w], [t[1], w], [t[1], w + t[2]], [t[0], w + t[2]]].map(([a, b]) => [O.p[0] + Math.cos(A) * a + Math.cos(F) * b, O.p[1] + Math.sin(A) * a + Math.sin(F) * b]) }) }
  for (const Q of L) { const xs = Q.p.map(p => p[0]), ys = Q.p.map(p => p[1]); Q.b = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] }
  return L }
// v276 (Martin 28.11.: chodníky „zle zakončené“ – oblé čapice uprostred, presahy cez iný chodník, dvojité pásy): sieť chodníkov.
// 1) úseky, ktoré na seba nadväzujú (spoločný koniec len dvoch, rovnaký typ/šírka) = jeden pás, oblúk v zlome namiesto dvoch čapíc;
// 2) koniec pri inom chodníku (T) sa pritiahne na jeho os (preč presah aj medzera) → e0/e1 = "t" (bez čapice, rozšírené ústie);
//    koniec pri hlavnej ceste sa skráti na jej okraj → "t"; spoločný bod 3+ koncov → "hub" (čapica, pokryje ju betón ostatných);
// 3) voľný koniec → "free" (pás sa zúži a stratí v tráve).
function pathNet(list, mains) {
  const P = list.filter(p => p.p && p.p.length > 1).map(p => Object.assign({}, p, { p: p.p.map(q => [q[0], q[1]]) }));
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), end = (A, k) => k ? A.p[A.p.length - 1] : A.p[0];
  const prj = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l)), q = [a[0] + vx * t, a[1] + vy * t]; return { d: D(p, q), q, t } };
  const endsAt = pt => { const r = []; P.forEach((B, j) => { for (const k of [0, 1]) if (D(end(B, k), pt) < .6) r.push([j, k]) }); return r };
  for (let ch = true; ch;) { ch = false;
    for (let i = 0; i < P.length && !ch; i++) for (const k of [0, 1]) { const A = P[i], E = endsAt(end(A, k)); if (E.length !== 2) continue;
      const [j, kj] = E.find(([j, kk]) => j !== i || kk !== k); if (j === i) continue; const B = P[j];
      if ((A.t || "path") !== (B.t || "path") || (A.tex || "") !== (B.tex || "") || A.ang !== B.ang || Math.abs((A.w || 2.4) - (B.w || 2.4)) > .3) continue;
      const a = k ? A.p : A.p.slice().reverse(), b = kj ? B.p.slice().reverse() : B.p;
      A.p = [...a, ...b.slice(1)]; A.w = Math.max(A.w || 2.4, B.w || 2.4); if (B.sq) A.sq = B.sq; P.splice(j, 1); ch = true; break } }
  for (const A of P) for (const k of [0, 1]) { const key = k ? "e1" : "e0", pt = end(A, k), hw = (A.w || 2.4) / 2;
    const EA = endsAt(pt); if (EA.length > 1) { A[key] = EA.length === 2 && EA.some(([j]) => (P[j].tex || "") !== (A.tex || "") || P[j].ang !== A.ang) ? "flat" : "hub"; continue }   // v517: zmena materiálu na tom istom chodníku = rovný rez
    // hlavná cesta: skrátiť na okraj vozovky
    let mr = null; for (const R of mains) for (let i = 1; i < R.p.length; i++) { const r = prj(pt, R.p[i - 1], R.p[i]); if (r.d < (R.w || 9) / 2 + 1.5 && (!mr || r.d < mr.d)) mr = Object.assign(r, { R }) }
    if (mr) { const Q = k ? A.p.slice().reverse() : A.p, rw = (mr.R.w || 9) / 2 - .3, dR = p => Math.min(...mr.R.p.slice(1).map((b, i) => prj(p, mr.R.p[i], b).d));
      let i = 0; while (i < Q.length - 1 && dR(Q[i + 1]) < rw) i++;
      if (i < Q.length - 1) { const a = Q[i], b = Q[i + 1]; let lo = 0, hi = 1; for (let it = 0; it < 24; it++) { const m = (lo + hi) / 2; dR([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]) < rw ? lo = m : hi = m }
        const N = [[a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi], ...Q.slice(i + 1)]; A.p = k ? N.reverse() : N; A[key] = "t"; continue } }
    // T: iný chodník blízko (nie jeho koniec) → koniec na jeho os
    let best = null; P.forEach(B => { if (B === A) return; for (let i = 1; i < B.p.length; i++) { const r = prj(pt, B.p[i - 1], B.p[i]); if (r.d < (B.w || 2.4) / 2 + 2.5 && (!best || r.d < best.d)) best = Object.assign(r, { B }) } });
    if (!best) { A[key] = A.sq ? "flat" : "free"; continue }   // v510: sq = rovný koniec bez zúženia (krátka spojka pred vchodom)
    if (hw > 1.75 || D(best.q, end(best.B, 0)) < .6 || D(best.q, end(best.B, 1)) < .6) { A[key] = "hub"; continue }   // široké plochy a styk pri konci: len čapica
    const Q = k ? A.p.slice().reverse() : A.p.slice(); Q[0] = best.q; while (Q.length > 2 && D(Q[0], Q[1]) < 1.2) Q.splice(1, 1);
    // v305 (Martin 9.12.: zúbky pri ostrom Y-napojení): rozšírené ústie pod ostrým uhlom vytŕča cez okraj druhého chodníka –
    // ústie najviac tak široké, aby jeho rez (kolmý na prichádzajúci chodník) ostal v šírke druhého chodníka
    const B = best.B, sb = B.p.reduce((m, q, i) => i && D(prj(best.q, B.p[i - 1], q).q, best.q) < .01 && m < 0 ? i : m, -1), b0 = B.p[Math.max(0, sb - 1)], b1 = B.p[Math.max(1, sb)];
    const ux = Q[1][0] - Q[0][0], uy = Q[1][1] - Q[0][1], hx = b1[0] - b0[0], hy = b1[1] - b0[1], cs = Math.abs(ux * hx + uy * hy) / (Math.hypot(ux, uy) * Math.hypot(hx, hy) || 1);
    A[k ? "f1" : "f0"] = Math.max(0, Math.min(1.1, ((B.w || 2.4) / 2 - .1) / Math.max(cs, .05) - hw));
    A.p = k ? Q.reverse() : Q; A[key] = "t" }
  // v305 (Martin 9.12.: hrubší chodník/rampa na styku trčí oblou čapicou a úzke ho križujú): v spoločnom bode, kde je jeden pás
  // výrazne širší (> .3 m), široký končí rovno ("flat", bez čapice) a užšie sa k nemu plynulo rozšíria na jeho šírku ("j", malá čapica vyplní kút)
  const done = new Set();
  for (const A of P) for (const k of [0, 1]) { const pt = end(A, k), id = pt[0].toFixed(1) + "," + pt[1].toFixed(1); if ((k ? A.e1 : A.e0) !== "hub" || done.has(id)) continue; done.add(id);
    const G = endsAt(pt).map(([j, kk]) => [P[j], kk]); if (G.length < 2) continue;
    const ws = G.map(([B]) => B.w || 2.4).sort((a, b) => b - a); if (ws[0] - ws[1] <= .3) continue;
    const W = ws[0];
    for (const [B, kk] of G) { const key = kk ? "e1" : "e0"; if ((B.w || 2.4) === W) B[key] = "flat"; else { B[key] = "j"; B[kk ? "j1" : "j0"] = W } } }
  return P;
}
// farby: asfalt, príjazd, betónové rampy k tunelu pod cestou (jamka 11, Martin 25.11.)
export const ROADC = { main: "#7d7f80", access: "#a9a291", ramp: "#c4b8ae" };
// tunel pod hlavnou cestou k jamke 11 (DATA.objects t:"tunnel", v246 – Martin: priechodný, nech je vidno skrz).
// Terén má pod cestou otvorený priekop; objekt = dno, bočné steny a strop s vozovkou (pruhy) navrchu.
// O: {p:[e,n] stred (os cesty), a: os tunela (° od východu, kolmo na cestu), len, w, h, ts: polovica dĺžky bloku pozdĺž cesty,
//     rw: šírka vozovky, r:[e,n] smer cesty, d0: vzdialenosť stredu od začiatku cesty (fáza prerušovanej čiary)}
// pos(e,n,h) -> THREE.Vector3, ground(e,n) -> výška
export function buildTunnel(THREE, O, pos, ground) {
  const ar = O.a * Math.PI / 180, d = [Math.cos(ar), Math.sin(ar)], r = O.r || [d[1], -d[0]], [e, n] = O.p;
  const Lt = O.len || 11, w = O.w || 4.2, ts = O.ts || 6.5, rw = O.rw || 9, P = (x, z) => [e + d[0] * x + r[0] * z, n + d[1] * x + r[1] * z];
  // úroveň cesty: terén na osi cesty kúsok za blokom (obe strany); dno: najvyšší terén v otvore, aby ho nič neprekrývalo
  const road = (ground(...P(0, ts + 2.5)) + ground(...P(0, -ts - 2.5))) / 2;
  let fl = -1e9; for (let x = -Lt / 2 - 1; x <= Lt / 2 + 1; x += 1) for (let z = -w / 2; z <= w / 2; z += w / 4) fl = Math.max(fl, ground(...P(x, z)));
  const h = Math.min(O.h || 2.7, Math.max(1.6, road - fl - .9)); fl = Math.min(fl, road - h - .9); const R = road - fl;
  const a = pos(e, n, 0), b = pos(e + d[0], n + d[1], 0), g = new THREE.Group(); g.position.copy(pos(e, n, fl)); g.userData = { floor: fl, road, h }; const th = Math.atan2(-(b.z - a.z), b.x - a.x); g.rotation.y = th;
  // lokálne: x = os tunela (kolmo na cestu), z = pozdĺž cesty; zs = znamienko smeru cesty v lokálnom z
  const c0 = pos(...P(0, 0), 0), c1 = pos(...P(0, 1), 0), zs = Math.sign((c1.x - c0.x) * Math.sin(th) + (c1.z - c0.z) * Math.cos(th)) || 1;
  const mC = new THREE.MeshLambertMaterial({ color: 0xb9b2a8 }), mI = new THREE.MeshLambertMaterial({ color: 0x8f8a82 }), mF = new THREE.MeshLambertMaterial({ color: 0xa69d93 }),
    mA = new THREE.MeshLambertMaterial({ color: 0x7d7f80 }), mS = new THREE.MeshLambertMaterial({ color: 0x8f9a6a });
  const box = (sx, sy, sz, x, y, z, m = mC) => { const k = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k };
  const sw = ts - w / 2;
  box(Lt, 2, w + .2, 0, -.97, 0, mF);                                                                   // dno (betón, siaha pod terén)
  for (const s of [-1, 1]) {
    box(Lt, R + 1.5, sw, 0, (R - 1.5) / 2, s * (w / 2 + sw / 2), [mC, mC, mC, mC, s > 0 ? mC : mI, s > 0 ? mI : mC]); // bočné steny (vnútri tmavší betón)
    box(.35, .25, 2 * ts, s * (Lt / 2 - .1), R + .12, 0);                                               // rímsa na čele
  }
  box(Lt, R - h, w + .02, 0, h + (R - h) / 2, 0, mI);                                                   // strop
  // v248: vozovku navrchu kreslí pás buildRoad (rovnaká textúra ako celá cesta) – tu len betónová doska mosta
  box(Lt - .2, .06, 2 * ts, 0, R - .01, 0, mC);
  // krídla portálov (v248, Martin: podjazd „hrubý“): oporné múry pozdĺž priekopu, vrch kopíruje svah, šikmo klesá od portálu
  { const T = .4, zw = 2.9 - T;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const pts = []; let x = Lt / 2, top = R + .25;
      for (let k = 0; k <= 14; k++) { x = Lt / 2 + k; const gt = ground(...P(sx * x, sz * (zw + T + .9))) - fl + .25; top = Math.min(R + .25, Math.max(.35, gt)); pts.push([x - Lt / 2, top]); if (top <= .36 && k > 1) break }
      const sh = new THREE.Shape(); sh.moveTo(0, -1); for (const [x2, y2] of pts) sh.lineTo(x2, y2); sh.lineTo(pts[pts.length - 1][0], -1); sh.closePath();
      const gg = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }); const k2 = new THREE.Mesh(gg, mC); k2.castShadow = k2.receiveShadow = true;
      // tvar je v rovine x-y (x od portálu von), hrúbka pozdĺž z; zrkadlenie pre -x cez rotáciu
      k2.rotation.y = sx > 0 ? 0 : Math.PI; k2.position.set(sx * Lt / 2, 0, sx > 0 ? (sz > 0 ? zw : -zw - T) : (sz > 0 ? zw + T : -zw)); g.add(k2);}
  }
  return g;
}

// v341: stroj na loptičky na driving range (Martin 10.12.: malá búdka v strede radu, hneď za zelenými plochami odpaliska; snímka 2023)
// R.hut = [e,n] stred; ang = smer miestneho úseku línie
export function rangeHutPose(R) {
  const h = R.hut, T = R.tee; let bi = 0, bd = 1e9;
  for (let k = 0; k < T.length - 1; k++) { const [a, b] = [T[k], T[k + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((h[0] - a[0]) * dx + (h[1] - a[1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(a[0] + dx * t - h[0], a[1] + dy * t - h[1]); if (d < bd) { bd = d; bi = k } }
  const a = T[bi], b = T[bi + 1]; return { e: h[0], n: h[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
// v558: plechový dávkovač v drevenom prístrešku + košíky, kôš, kohútik, lavičky, lampa (lib/rangeset.js)
export const buildRangeHut = (THREE, R, pos, ground, Mat) => buildRangeStation(THREE, R, rangeHutPose(R), pos, ground, Mat || THREE.MeshLambertMaterial);
export { buildRangeMats, paintRangeTee };
// tabule vzdialeností na driving range: žlté kruhy s čiernym číslom na jednom svetlom stĺpiku (v558, Martinove fotky z odpaliska).
// [m od odpaliskovej línie, m od osi range (+ = vpravo pri pohľade na lúku)] – vypočítané zo smerov na tabule na troch fotkách (tvar V);
// v561 (Martin 23.12.: pravé tabule boli za kopcom): celá skupina o ~11 m vľavo – terén aj fotky (na všetkých troch vidno každú tabuľu) sedia len tak;
// vpravo ich kryje pahorok (100–130 m, 15–40 m od osi). Kruh zväčšený na 1 m (na fotke vychádza 0,75 m), aby sa čísla dali prečítať.
export const RANGE_SIGNS = [[50, -36], [100, -29], [150, -21], [200, -14], [150, -3], [100, 9], [50, 20]];
export function rangeSignSpots(R) {
  const a = R.tee[0], b = R.tee[R.tee.length - 1], lc = R.tee[R.tee.length >> 1]; let nn = [-(b[1] - a[1]), b[0] - a[0]]; const L = Math.hypot(...nn); nn = [nn[0] / L, nn[1] / L];
  const mc = R.fan.reduce((s, p) => [s[0] + p[0] / R.fan.length, s[1] + p[1] / R.fan.length], [0, 0]); if ((mc[0] - lc[0]) * nn[0] + (mc[1] - lc[1]) * nn[1] < 0) nn = [-nn[0], -nn[1]];
  return RANGE_SIGNS.map(([d, o]) => ({ d, e: lc[0] + nn[0] * d + nn[1] * o, n: lc[1] + nn[1] * d - nn[0] * o, nn }));
}
// pos(e,n,h) -> Vector3, ground(e,n) -> výška; čelom k odpaliskovej línii
export function buildRangeSigns(THREE, R, pos, ground, filter) {
  if (R.noSigns) return new THREE.Group();   // vzdialenosti tabúľ nepoznáme
  const G = new THREE.Group(), r = .5, y0 = .42, T = .03;   // polomer, spodok kruhu nad zemou, hrúbka
  const post = new THREE.MeshLambertMaterial({ color: 0xc9c8c0 }), edge = new THREE.MeshLambertMaterial({ color: 0xc9b81c }), pg = new THREE.CylinderGeometry(.034, .034, y0 + r + .1, 8);
  const dg = new THREE.CylinderGeometry(r, r, T, 36).rotateX(Math.PI / 2), P = dg.attributes.position, N = dg.attributes.normal, UV = dg.attributes.uv;
  for (let i = 0; i < P.count; i++) if (Math.abs(N.getZ(i)) > .5) UV.setXY(i, .5 + Math.sign(N.getZ(i)) * P.getX(i) / (2 * r), .5 + P.getY(i) / (2 * r));   // číslo čitateľné z oboch strán
  const faces = {}, face = d => { if (faces[d]) return faces[d];
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d");
    x.fillStyle = "#f2e02a"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#1d1c10"; x.font = `700 ${d < 100 ? 104 : 92}px Arial, Helvetica, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(d), 128, 132);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return faces[d] = new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .4 }) };   // čelo je odvrátené od slnka – inak by žltá stmavla
  for (const S of rangeSignSpots(R)) { if (filter && !filter(S.e, S.n)) continue;
    const g = new THREE.Group(), z = ground(S.e, S.n); g.position.copy(pos(S.e, S.n, z));
    const a = pos(S.e, S.n, 0), b = pos(S.e - S.nn[0], S.n - S.nn[1], 0); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);   // čelo (+z) k odpaliskovej línii
    const bd = new THREE.Mesh(dg, [edge, face(S.d), face(S.d)]); bd.position.y = y0 + r; bd.castShadow = true; bd.userData.board = { r, t: T }; bd.userData.pad = .15; g.add(bd);
    const p = new THREE.Mesh(pg, post); p.position.set(0, (y0 + r + .1) / 2 - .1, -.043); p.castShadow = true; p.userData.post = true; p.userData.pad = .1; g.add(p);
    g.userData.rangeSign = { d: S.d };   // v353: zlomiteľná (lib/rangesigns.js)
    G.add(g) }
  return G;
}

// pomocník: zlúči statické meshe skupiny podľa materiálu (clubhouse ~100 objektov -> pár volaní kreslenia)
function mergeStatic(THREE, G, keep) {
  G.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), by = new Map(), m = new THREE.Matrix4();
  G.traverse(o => { if (!o.isMesh || o.isInstancedMesh || keep && keep.has(o)) return; let gg = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); m.multiplyMatrices(inv, o.matrixWorld); gg.applyMatrix4(m);
    if (!gg.attributes.normal) gg.computeVertexNormals();
    const put = (mat, x) => { const rf = o.userData.refl === 1, k = mat.uuid + rf; if (!by.has(k)) by.set(k, { mat, rf, g: [] }); by.get(k).g.push(x) };
    if (!Array.isArray(o.material)) return put(o.material, gg);
    for (const gr of gg.groups) { const x = new THREE.BufferGeometry(); for (const nm of ["position", "normal", "uv"]) { const a = gg.attributes[nm]; if (a) x.setAttribute(nm, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)) } put(o.material[gr.materialIndex], x) }
    gg.dispose() });
  const out = new THREE.Group();
  for (const { mat, rf, g } of by.values()) { let n = 0; for (const x of g) n += x.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
    for (const x of g) { const c = x.attributes.position.count; P.set(x.attributes.position.array.subarray(0, c * 3), o * 3); N.set(x.attributes.normal.array.subarray(0, c * 3), o * 3); if (x.attributes.uv) U.set(x.attributes.uv.array.subarray(0, c * 2), o * 2); o += c; x.dispose() }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(P, 3)); bg.setAttribute("normal", new THREE.BufferAttribute(N, 3)); bg.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    const q = new THREE.Mesh(bg, mat); if (rf) q.userData.refl = 1; out.add(q) }   // v541: refl = odráža sa v oknách naživo
  return out;
}

// okolie: zem (terén 6 m + namaľovaný povrch celého areálu), stromy, vlajky ostatných jamiek, clubhouse, driving range.
// o: {A, hNum, loc (ENU ihriska -> lokálne x,y), hL (lokálne -> výška od odpaliska), H0, win:[X0,X1,Y0,Y1], farY, mobile, club (true = clubhouse už kreslí jamka), groundFog}
// kópia pre kolízie loptičky bez userData.brk (odkazy na objekty sa nedajú kopírovať)
// v716: jazda za oknom jamky – stromy do 40 m od vozíka (kamery) sa kreslia podrobne podľa druhu (lib/species.js), ich hrubá náhrada sa vtedy skryje
function nearTrees(THREE, G, SPK, TR, LT, V, hA, L) {
  const NR = 40, CAP = 60, K = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Matrix4().makeScale(0, 0, 0), on = new Map();
  const T = TR.map(([e, n, r, h, kc], i) => { const kd = SPK.KIND[kc] || "dub"; if (!K.has(kd)) { const k = SPK.kit(kd, 2), M = [new THREE.InstancedMesh(k.wg, k.wm, CAP), new THREE.InstancedMesh(k.lg, k.lm, CAP)]; for (const x of M) { x.count = 0; x.frustumCulled = false; G.add(x) } K.set(kd, { k, M, L: [] }) }
    const [x, y] = L(e, n); return { x, y, e, n, r, h, kc, g: K.get(kd), low: [] } });
  for (const I of LT) I.userData.track.src.forEach((ix, j) => T[ix].low.push([I, j]));
  return cams => { const now = new Set();
    for (const t of T) { let d = 1e9; for (const c of cams) d = Math.min(d, Math.hypot(c.position.x - t.x, -c.position.z - t.y)); if (d < (on.has(t) ? NR + 6 : NR)) now.add(t) }
    if (now.size === on.size && [...now].every(t => on.has(t))) return;
    const put = (t, hide) => { for (const [I, j] of t.low) { if (hide) I.setMatrixAt(j, Z); else I.instanceMatrix.array.set(I.userData.track.MX.subarray(j * 16, j * 16 + 16), j * 16); I.instanceMatrix.needsUpdate = true } };
    for (const g of K.values()) g.L.length = 0;
    for (const t of now) { if (t.g.L.length < CAP) t.g.L.push(t); else now.delete(t) }
    for (const t of on.keys()) if (!now.has(t)) put(t, false);
    for (const t of now) if (!on.has(t)) put(t, true);
    on.clear(); for (const t of now) on.set(t, 1);
    for (const { k, M, L: A } of K.values()) { A.forEach((t, i) => { const sc = Math.max(.3, Math.min(2.2, t.h / k.H)), fx = Math.max(.72, Math.min(1.4, 2 * t.r / (k.W * sc)));
        m.compose(V(t.e, t.n, hA(t.e, t.n)), q.setFromAxisAngle(Y, (Math.abs(t.e * 7 + t.n * 3)) % 6.283), s.set(sc * fx, sc, sc * fx)); for (const x of M) x.setMatrixAt(i, m) });
      for (const x of M) { x.count = A.length; x.instanceMatrix.needsUpdate = true } } }
}
function cloneBall(g) { const K = []; g.traverse(o => { if (o.userData.brk) { K.push([o, o.userData.brk]); delete o.userData.brk } }); const c = g.clone(); for (const [o, b] of K) o.userData.brk = b; return c }
export async function buildAreal(THREE, o) {
  const { A, loc, hL, H0, mobile } = o, [X0, X1, Y0, Y1] = o.win, AP = A.AP, AK = A.AK, TER = A.TER, AKO = A.AKO, off = A.off;
  const L = (e, n) => loc([e - off[0], n - off[1]]);                    // ENU 18-ky -> lokálne súradnice jamky
  const inWin = (x, y, m = 0) => x > X0 + m && x < X1 - m && y > Y0 + m && y < Y1 - m;
  const hT0 = terH(TER), hT = (e, n) => A.lev.lev(e, n, hT0(e, n));   // v255: pod chodníkmi zarovnaný terén
  // výška (absolútna): v okne jamky jej vlastný terén (aby objekty sedeli na detailnej zemi), inak terén areálu
  const hA = (e, n) => { const [x, y] = L(e, n); return inWin(x, y, 1) ? hL(x, y) + H0 : hT(e, n) };
  const akp = p => [p[0] + AKO[0], p[1] + AKO[1], ...p.slice(2)];
  const G = new THREE.Group(); G.matrixAutoUpdate = false;
  // matica ENU 18-ky (x=e, y=h, z=−n) -> scéna jamky (x, h−H0, −y)
  { const [ax, ay] = L(0, 0), [bx, by] = L(1, 0), [cx, cy] = L(0, 1), r0 = bx - ax, r1 = cx - ax, u0 = by - ay, u1 = cy - ay;
    G.matrix.set(r0, 0, -r1, ax, 0, 1, 0, -H0, -u0, 0, u1, -ay, 0, 0, 0, 1); G.matrixWorldNeedsUpdate = true }
  const V = (e, n, h) => new THREE.Vector3(e, h, -n);
  // oblasť okolia: okno jamky + R metrov (viac nevidno cez hmlu)
  const R = mobile ? 520 : 700, cs = [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]].map(([x, y]) => { // lokálne -> ENU 18-ky (inverzia afinného L)
    const [ax, ay] = L(0, 0), [bx, by] = L(1, 0), [cx, cy] = L(0, 1), a = bx - ax, b = cx - ax, c = by - ay, d = cy - ay, D = a * d - b * c, X = x - ax, Y = y - ay; return [(d * X - b * Y) / D, (-c * X + a * Y) / D] });
  let e0 = Math.min(...cs.map(p => p[0])) - R, e1 = Math.max(...cs.map(p => p[0])) + R, n0 = Math.min(...cs.map(p => p[1])) - R, n1 = Math.max(...cs.map(p => p[1])) + R;
  const ST = TER.step; e0 = Math.max(TER.e0, Math.floor((e0 - TER.e0) / ST) * ST + TER.e0); n0 = Math.max(TER.n0, Math.floor((n0 - TER.n0) / ST) * ST + TER.n0);
  e1 = Math.min(TER.e0 + (TER.w - 1) * ST, e1); n1 = Math.min(TER.n0 + (TER.h - 1) * ST, n1);
  // v716 (Martin 30.12.: „ak hráme akadémiu, nemôžem prejsť ďalej ako načítané ihrisko“): o.drive (TV) – vozíkom sa dá jazdiť aj za oknom jamky,
  // preto okolie siaha cez celý areál (18-ka aj akadémia) a vracia sa výška zeme, stromy a podchody pre jazdu (ext)
  if (o.drive) { const E = [], N = []; for (const k of ["south", "north", "akad"]) for (const p of (AP.area && AP.area[k]) || []) { E.push(p[0]); N.push(p[1]) }
    if (E.length) { const sn = (v, a) => Math.round((v - a) / ST) * ST + a; e0 = Math.max(TER.e0, Math.min(e0, sn(Math.min(...E) - 60, TER.e0))); n0 = Math.max(TER.n0, Math.min(n0, sn(Math.min(...N) - 60, TER.n0)));
      e1 = Math.min(TER.e0 + (TER.w - 1) * ST, Math.max(e1, sn(Math.max(...E) + 60, TER.e0))); n1 = Math.min(TER.n0 + (TER.h - 1) * ST, Math.max(n1, sn(Math.max(...N) + 60, TER.n0))) } }
  const DTR = [], DTUN = []; let nearT = null;
  const near = (e, n, m = 0) => e > e0 - m && e < e1 + m && n > n0 - m && n < n1 + m;
  // --- textúra povrchu
  const PPM = Math.min(o.drive ? 2.2 : 1.3, (o.drive ? (mobile ? 2048 : 4096) : mobile ? 1536 : 2048) / Math.max(e1 - e0, n1 - n0)), TW = Math.round((e1 - e0) * PPM), TH = Math.round((n1 - n0) * PPM);
  const cv = document.createElement("canvas"); cv.width = TW; cv.height = TH; const g = cv.getContext("2d"), tx = e => (e - e0) * PPM, ty = n => (n1 - n) * PPM;
  const path = P => { g.beginPath(); P.forEach(([e, n], i) => i ? g.lineTo(tx(e), ty(n)) : g.moveTo(tx(e), ty(n))); g.closePath() };
  let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // mimo areálu: polia (pásy), v areáli rough rovnakej farby ako jamka
  g.fillStyle = "#6a8a3c"; g.fillRect(0, 0, TW, TH);
  for (let k = 0; k < 60; k++) { g.save(); g.translate(rnd() * TW, rnd() * TH); g.rotate(.35 + (rnd() < .5 ? 0 : Math.PI / 2)); g.fillStyle = ["rgba(150,140,70,.18)", "rgba(60,90,30,.18)", "rgba(120,150,60,.15)"][k % 3]; g.fillRect(-150 * PPM, -60 * PPM, (120 + rnd() * 200) * PPM, (40 + rnd() * 90) * PPM); g.restore() }
  const ar = AP.area || {}; g.fillStyle = "#86a352"; for (const k of ["south", "north", "akad"]) if (ar[k]) { path(ar[k]); g.fill() }
  // v756: trávnik medzi akadémiou a 18-kou (pri klubovni) je v skutočnosti súvislý – obal akadémie a južného cípu 18-ky rovnakou farbou (bol tam tmavý klin poľa)
  if (ar.akad && ar.south) { const Q = [...ar.akad, ...ar.south.filter(p => p[1] < -400)].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = S => { const H = []; for (const p of S) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p) } H.pop(); return H }; path([...half(Q), ...half(Q.slice().reverse())]); g.fill() }
  for (let k = 0; k < 2500; k++) { g.fillStyle = rnd() < .5 ? "rgba(90,130,50,.10)" : "rgba(150,180,90,.10)"; g.beginPath(); g.arc(rnd() * TW, rnd() * TH, (4 + rnd() * 10) * PPM, 0, 7); g.fill() }
  const fl = (P, c) => { path(P); g.fillStyle = c; g.fill() };
  const READY = AP.ready || [];
  if (AK) { for (const P of [...(AK.woods||[]).map((P,i)=>(((AK.woodsThin||[])[i]||{}).area)||P), ...(AK.groves || []).map(G => G.p)]) fl(P.map(akp), "#55783a"); for (const P of AK.fairways || []) fl(P.map(akp), "#74b04a") }
  for (const h of READY) for (const P of (AP.mow && AP.mow[h]) || []) fl(P, "#74b04a");
  for (const P of AP.water || []) { path(P); g.lineWidth = 2.5 * PPM; g.strokeStyle = "#6f9a4a"; g.stroke(); g.fillStyle = "#3d7397"; g.fill() }
  for (const T of AP.teeboxes || []) fl(T.p, "#86c45a");
  for (const h of READY) for (const p of AP.pads[h] || []) { g.beginPath(); g.arc(tx(p[0]), ty(p[1]), 4.5 * PPM, 0, 7); g.fillStyle = "#86c45a"; g.fill() }
  if (AK) for (const h in AK.pads) for (const p of AK.pads[h].map(akp)) { g.beginPath(); g.arc(tx(p[0]), ty(p[1]), 4 * PPM, 0, 7); g.fillStyle = "#86c45a"; g.fill() }
  const grn = P => { path(P); g.lineJoin = "round"; g.lineWidth = 6 * PPM; g.strokeStyle = "#7cba4b"; g.stroke(); g.fillStyle = "#98c552"; g.fill() };
  for (const h of READY) if (AP.greens[h - 1]) grn(AP.greens[h - 1]);
  if (AK) for (const P of AK.greens) grn(P.map(akp));
  for (const Q of AP.paved || []) fl(Q.p, Q.t === "parking" ? "#8d8c86" : "#d6ccb5");
  for (const P of (AP.practice && AP.practice.greens) || []) grn(P);
  if (AP.range) paintRange(g, AP.range, tx, ty, PPM, false);
  for (const P of [...AP.bunkers, ...(AK ? AK.bunkers.map(B => B.map(akp)) : [])]) fl(P, "#eadcae");
  for (const O of (AP.objects || []).filter(O => O.t === "sandstore")) { fl(O.out, "#6d8547"); fl(O.floor, "#a8a086"); for (const P of O.sand) fl(P, "#d6ccb2") }   // v576: zásobáreň piesku v okolí inej jamky
  paintRoads(g, ar.roads, tx, ty, PPM);
  paintPathVerge(g, AP.paths, tx, ty, PPM);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // --- zem: mriežka 6 m, trojuholníky celé v okne jamky vynecháme; okraj klesne k rovine okolia
  let gridH = hT;
  { const NX = Math.round((e1 - e0) / ST) + 1, NY = Math.round((n1 - n0) / ST) + 1, P = new Float32Array(NX * NY * 3), UV = new Float32Array(NX * NY * 2), IN = new Uint8Array(NX * NY), farA = o.farY + H0;
    // v716: pri jazde za okno jamky sa zem okolia na hrane okna plynule (18 m) napojí na podrobný terén – bez schodu (bol až 0,5 m)
    const jn = o.drive ? (e, n) => { const [ax, ay] = L(0, 0), [bx, by] = L(1, 0), [qx, qy] = L(0, 1), [x, y] = L(e, n), cx = Math.max(X0 + .5, Math.min(X1 - .5, x)), cy = Math.max(Y0 + .5, Math.min(Y1 - .5, y)), dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy); if (d > 18) return 0;
      const w = 1 - d / 18, E = e + (bx - ax) * dx + (by - ay) * dy, N = n + (qx - ax) * dx + (qy - ay) * dy; return (hL(cx, cy) + H0 - hT(E, N)) * w * w * (3 - 2 * w) } : () => 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, e = e0 + i * ST, n = n0 + j * ST, ed = Math.min(i, j, NX - 1 - i, NY - 1 - j), ramp = Math.min(1, ed / 5);
      P[k * 3] = e; P[k * 3 + 1] = farA + (hT(e, n) + jn(e, n) - farA) * ramp * ramp * (3 - 2 * ramp); P[k * 3 + 2] = -n; UV[k * 2] = (e - e0) / (e1 - e0); UV[k * 2 + 1] = (n - n0) / (n1 - n0); const [x, y] = L(e, n); IN[k] = inWin(x, y, -.5) ? 1 : 0 }
    const idx = []; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; if (IN[a] && IN[b] && IN[c] && IN[d]) continue; idx.push(a, b, c, b, d, c) }   // v756 (Martin 2.1.: „načítaj vždy celé ihrisko, aj keď hrám len akadémiu“): trojuholníky boli otočené lícom dole, takže zem okolia (fairwaye, greeny, bunkre, jazerá) sa zhora vôbec nekreslila – bola vidno len zelená rovina pod ňou
    gridH = gridTri((i, j) => P[(j * NX + i) * 3 + 1], e0, n0, ST, ST, NX, NY, "\\");
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
    geo.setIndex(NX * NY > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); geo.computeVertexNormals();
    // okraj (posledných 5 riadkov) plynulo klesá k rovine okolia; normály tam smerom hore, inak by svah vyšiel ako tmavý pás na obzore (Martin 24.11.)
    // v261: normály mriežky vychádzali obrátene (dole) – zem okolia bola pri pohľade do diaľky tmavá (čierny pás pod stromami na obzore, Martin 26.11.) → otočiť nahor
    { const Nn = geo.attributes.normal; for (let k = 0; k < Nn.count; k++) if (Nn.getY(k) < 0) Nn.setXYZ(k, -Nn.getX(k), -Nn.getY(k), -Nn.getZ(k));
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (Math.min(i, j, NX - 1 - i, NY - 1 - j) < 6) Nn.setXYZ(j * NX + i, 0, 1, 0) }
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, fog: o.groundFog !== false });
    if (o.grass) o.grass(mat); const gd = o.grass ? mat.onBeforeCompile : null;   // v756: zrno trávy a piesku ako v okne jamky
    mat.onBeforeCompile = sh => { if (gd) gd(sh); sh.uniforms.uWin = { value: new THREE.Vector4(X0 + .3, Y0 + .3, X1 - .3, Y1 - .3) };
      sh.vertexShader = "varying vec3 vAw;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvAw=(modelMatrix*vec4(transformed,1.)).xyz;");
      sh.fragmentShader = "uniform vec4 uWin;varying vec3 vAw;\n" + sh.fragmentShader.replace("void main() {", "void main() {\nif(vAw.x>uWin.x&&vAw.x<uWin.z&&-vAw.z>uWin.y&&-vAw.z<uWin.w)discard;") };
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = !mobile; m.frustumCulled = false; G.add(m) }
  // --- stromy: jednoduché koruny (2 inštancované objekty pre všetky); vlastné stromy v okne už kreslí jamka
  const own = A.CRS, TR = [];
  // v241 (Martin: stromy pri clubhouse vyzerali inak než tie, ktoré hráme): cudzie stromy v okne jamky kreslí jamka svojím detailným generátorom (o.detail), tu ostanú len stromy mimo dosahu hry
  let nd = 0;
  const addT = (e, n, r, h, mine, kc, tl) => { if (!near(e, n)) return; const [x, y] = L(e, n); if (inWin(x, y, 2)) { if (mine) return; if (o.detail && o.detail(x, y, r, h, kc, nd++, 0, tl && L(e + tl[0], n + tl[1]).map((v, i) => v - (i ? y : x)))) return }
    else if (o.drive) DTR.push([x, y, r, h, kc]);
    if (!inWin(x, y, 2) && o.detail && o.band && inWin(x, y, -o.band) && o.detail(x, y, r, h, kc, nd++, hA(e, n) - H0)) return;   // pás za oknom: rovnaký vzhľad, len bez kolízií (loptička tam nedoletí)
    TR.push([e, n, r, h, kc]) };
  for (const t of AP.trees || []) addT(t[0], t[1], t[2] || 3, t[3] || 10, own === "apex", t[5], t[6]);
  if (AK) { for (const t of AK.trees || []) { const [e, n] = akp(t); addT(e, n, t[2] || 3.5, t[3] || 10, own !== "apex") }
    for (const t of AK.row || []) { const [e, n] = akp(t); addT(e, n, 2.6, 8, own !== "apex") }
    let s2 = 7; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647), pip = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++)if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c };
    // v483: preriedené lesy akadémie (AK.woodsThin[wi] = {max, gap}) aj v okolí jamiek 18-ky
    [...(AK.woods || []), ...(AK.groves || []).filter(G => G.n !== 0).map(G => G.p)].forEach((P, wi) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), WT = (AK.woodsThin || [])[wi], WP = [];
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 8) for (let y = Math.min(...ys); y < Math.max(...ys); y += 8) { const px = x + (r2() - .5) * 6, py = y + (r2() - .5) * 6; if (pip(P, px, py)) { if ((AK.objects || []).some(O => O.clr && Math.hypot(px - O.p[0], py - O.p[1]) < O.clr)) continue;   /* v484: pivnica/kôlňa v parku */ if (WT && wi < (AK.woods || []).length) { if (WP.length >= WT.max || WP.some(q => Math.hypot(px - q[0], py - q[1]) < WT.gap)) continue; WP.push([px, py]) } const [e, n] = akp([px, py]); addT(e, n, 3 + r2() * 1.5, 9 + r2() * 4, own !== "apex") } }
      if (WT && WT.pts && wi < (AK.woods || []).length) for (const [px, py, h] of WT.pts) { const [e, n] = akp([px, py]); addT(e, n, h * .34, h, own !== "apex") } }) }
  if (TR.length) { const { lowTrees } = await import("./treeshapes.js");   // tvar a farba podľa druhu (apex.json trees[k][5])
    const LT = lowTrees(THREE, TR, V, hA, o.drive ? { track: 1 } : {}); for (const I of LT) G.add(I);
    if (o.drive && o.SPK) nearT = nearTrees(THREE, G, o.SPK, TR, LT, V, hA, L) }
  // --- vlajky na ostatných greenoch (18-ka červené, akadémia tmavomodré), aktuálna jamka má svoju
  // v246: vlajky ostatných jamiek v okne jamky kreslí jamka sama (aj so skutočnou dierou – dá sa trafiť „nesprávna“ jamka); tu len vrátime ich polohu
  const cups = [];
  { const F = []; for (const h of READY) if (AP.gc[h - 1] && !(own === "apex" && h === o.hNum)) F.push([...AP.gc[h - 1], 0xd8262a, String(h)]);
    if (AK) AK.gc.forEach((p, i) => { if (!(own !== "apex" && i + 1 === o.hNum)) F.push([...akp(p), 0x16285a, "A" + (i + 1)]) });
    for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; if (!f[3]) continue; const [x, y] = L(f[0], f[1]); if (inWin(x, y, 6)) { cups.push({ x, y, h: f[3], col: f[2] }); F.splice(i, 1) } }
    const Fs = F.filter(p => near(p[0], p[1])), N = Fs.length;
    if (N) { const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .06, 2.1, 4), new THREE.MeshStandardMaterial({ color: 0xf4f4f0 }), N),
        cl = new THREE.InstancedMesh(new THREE.PlaneGeometry(.75, .5), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide }), N), m = new THREE.Matrix4(), c = new THREE.Color();
      Fs.forEach(([e, n, col], k) => { const z = hA(e, n); m.makeTranslation(e, z + 1.05, -n); pole.setMatrixAt(k, m); m.makeTranslation(e + .38, z + 1.8, -n); cl.setMatrixAt(k, m); cl.setColorAt(k, c.setHex(col)) });
      G.add(pole, cl) } }
  // --- driving range: búdka pri línii (strechu Martin zrušil v217 – podľa 3D záberov 2023 už nie je); strecha len ak je v dátach
  const Rg = AP.range; let HUT = null;
  if (Rg && Rg.tee && near(Rg.tee[0][0], Rg.tee[0][1])) { const a = Rg.tee[0], b = Rg.tee[Rg.tee.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (Rg.roof) { const [ra, rb] = [Rg.roof.a, Rg.roof.b], Ln = Math.hypot(rb[0] - ra[0], rb[1] - ra[1]), mid = [(ra[0] + rb[0]) / 2, (ra[1] + rb[1]) / 2], an2 = Math.atan2(rb[1] - ra[1], rb[0] - ra[0]);
      const rg = new THREE.Group(); rg.position.copy(V(mid[0], mid[1], hA(...mid))); rg.rotation.y = an2;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(Ln, .18, Rg.roof.w), new THREE.MeshStandardMaterial({ color: 0xa5432f, roughness: .8 })); roof.position.y = Rg.roof.h; roof.rotation.x = -.1; rg.add(roof);
      const pm = new THREE.MeshStandardMaterial({ color: 0x5a4a3a }), pg = new THREE.CylinderGeometry(.09, .09, Rg.roof.h, 5);
      for (let k = 0; k <= 6; k++) for (const z of [-1, 1]) { const po = new THREE.Mesh(pg, pm); po.position.set(-Ln / 2 + k * Ln / 6, Rg.roof.h / 2, z * (Rg.roof.w / 2 - .2)); rg.add(po) }
      G.add(rg) }
    if (Rg.hut) { HUT = buildRangeHut(THREE, Rg, V, hA, THREE.MeshStandardMaterial); G.add(HUT) } }
  // --- tabule vzdialeností na range (namiesto vlajok)
  let SIGNS = null; if (AP.range && AP.range.tee) { SIGNS = buildRangeSigns(THREE, AP.range, V, hA, (e, n) => near(e, n)); G.add(SIGNS) }
  // --- tunel pod cestou mimo okna jamky (v okne ho kreslí jamka)
  for (const O of AP.objects || []) if (O.t === "tunnel" && near(O.p[0], O.p[1])) { const [x, y] = L(...O.p); if (!inWin(x, y, 2)) { const g = buildTunnel(THREE, O, V, hA); G.add(g); DTUN.push({ O, floor: g.userData.floor - H0, road: g.userData.road - H0 }) } }
  // --- hlavná cesta ako 3D pás (v248): ostré okraje a čiary, rovný profil; v okne jamky na jej detailnom teréne
  // --- chodníky, príjazd, rampy ako 3D pás (v250); cez bunkre a greeny sa prerušia
  // v255: presná výška vykreslenej zeme (sieť jamky 2 m v okne, sieť okolia 6 m mimo) – chodník nikdy pod ňou
  const wsx = Math.floor((X1 - X0) / 2), wsy = Math.floor((Y1 - Y0) / 2), hWin = gridTri((i, j) => hL(X0 + i * (X1 - X0) / wsx, Y1 - j * (Y1 - Y0) / wsy), X0, Y1, (X1 - X0) / wsx, -(Y1 - Y0) / wsy, wsx + 1, wsy + 1, "\\");
  const hMesh = (e, n) => { const [x, y] = L(e, n); return inWin(x, y, 1) ? hWin(x, y) + H0 : gridH(e, n) };
  G.add(buildPaths(THREE, pathList(AP), V, (e, n) => hA(e, n), { level: A.lev, mesh: hMesh, off: .1, fog: o.groundFog !== false, clip: (e, n) => near(e, n, -8), avoid: pathAvoid(AP, AK, AKO) }));
  G.add(buildPaved(THREE, AP.paved, V, (e, n) => hA(e, n), { mesh: hMesh, off: .08, fog: o.groundFog !== false, clip: (e, n) => near(e, n, -8) }));   // v494
  if (AP.range && AP.range.tee) G.add(buildRangeMats(THREE, AP.range, V, (e, n) => hMesh(e, n) + .03, (e, n) => near(e, n), true));   // v558
  const FN = []; for (const F of AP.fences || []) if (F.p.some(p => near(p[0], p[1]))) { const { buildFence } = await import("./fence.js"), g = buildFence(THREE, F, V, hMesh, { fog: o.groundFog !== false }); G.add(g); FN.push(g) }
  for (const H of AP.boxHedges || []) if (H.p.some(p => near(p[0], p[1]))) { const { buildHedge } = await import("./fence.js"), g = buildHedge(THREE, H, V, hMesh, { fog: o.groundFog !== false }); G.add(g); FN.push(g) }   // v538: strihané živé ploty
  for (const C of AP.chains || []) if (C.p.some(p => near(p[0], p[1]))) { const { buildChain } = await import("./fence.js"), g = buildChain(THREE, C, V, hMesh, { fog: o.groundFog !== false, paths: pathList(AP), lift: .1 }); G.add(g); FN.push(g) }
  for (const R of AP.roadside || []) if (near(...R.p)) { const { buildRoadside } = await import("./fence.js"), g = buildRoadside(THREE, R, V, hMesh, { fog: o.groundFog !== false }); G.add(g); FN.push(g) }
  for (const R of AP.guardrails || []) if (R.p.some(p => near(p[0], p[1]))) { const { buildGuardrail } = await import("./fence.js"), g = buildGuardrail(THREE, R, V, hA, { off: .08, tunnels: (AP.objects || []).filter(O => O.t === "tunnel"), fog: o.groundFog !== false }); G.add(g); FN.push(g) }   // v570: zvodidlá nad podjazdom
  for (const D of AP.gates || []) if (near(...D.a)) { const { buildGate } = await import("./fence.js"), g = buildGate(THREE, D, V, hMesh, { fog: o.groundFog !== false }); G.add(g); FN.push(g) }   // v525: brána pri ceste   // v524: plot s panelmi
  for (const r of ar.roads || []) if (r.t === "main") G.add(buildRoad(THREE, r, V, hA, { off: .08, fog: o.groundFog !== false, clip: (e, n) => near(e, n, -8), tunnels: (AP.objects || []).filter(O => O.t === "tunnel") }));
  // --- domy v okolí (AP.houses, zatiaľ len Hrubá Borša): v okne jamky samostatná skupina kvôli odrazu loptičky, zvyšok bez kolízií
  if (AP.houses) { const { buildHouses } = await import("./houses.js"), inn = h => { const [x, y] = L(...h.p[0]); return inWin(x, y, -15) };
    G.add(buildHouses(THREE, AP.houses.filter(h => near(...h.p[0]) && !inn(h)), V, hA)); const g = buildHouses(THREE, AP.houses.filter(inn), V, hA); G.add(g); if (g.children.length) FN.push(g) }
  // --- clubhouse (ak ho nekreslí jamka): zjednodušený na pár zlúčených objektov
  let CLB = null, CH = null, CLC = null, PC = null;
  if (!o.club && AP.clubhouse && near(AP.clubhouse.o[0], AP.clubhouse.o[1])) { const { buildClubhouse } = await import("./clubhouse.js");
    CLB = buildClubhouse(THREE, AP.clubhouse, V, hA);
    // v358: stoličky na terase ostanú samostatné (zlomiteľné, lib/chairbreak.js) – presunú sa do vlastnej skupiny v G, nezlúčia sa
    if (CLB && CLB.chairs && CLB.chairs.length) { CLB.group.updateMatrixWorld(true); CH = new THREE.Group(); for (const c of CLB.chairs) { const M = c.matrixWorld.clone(); c.parent.remove(c); M.decompose(c.position, c.quaternion, c.scale); CH.add(c) } G.add(CH) }
    // v542: keď klubovňa zasahuje do okna jamky, vozík do nej naráža a rozbíja vybavenie ako v prehľade: zlúčená kópia sa kreslí, pôvodné diely ostanú
    // ako neviditeľné prekážky; bar a slnečníky (brk.list / hide) ostanú samostatné, lebo sa vyrezávajú z vlastnej skupiny
    if (CLB) { const [cx, cy] = L(...AP.clubhouse.o);
      if (!o.drive && (cx < X0 - 80 || cx > X1 + 80 || cy < Y0 - 80 || cy > Y1 + 80)) G.add(mergeStatic(THREE, CLB.group));
      else { CLB.group.updateMatrixWorld(true); PC = new THREE.Group(); for (const c of CLB.carts || []) PC.attach(c); G.add(PC);   // v640: zaparkované vozíky sa nezlučujú – dajú sa odtlačiť (index.html parkCarts)
        const keep = new Set(), hid = new THREE.MeshBasicMaterial({ visible: false }); CLB.group.traverse(o => { const b = o.userData.brk; if (!b) return; for (const q of b.list ? b.list() : []) q.traverse(m => { if (m.isMesh) keep.add(m) }); for (const m of b.hide || []) keep.add(m) });
        const mg = mergeStatic(THREE, CLB.group, keep); CLB.group.traverse(o => { if (o.isMesh && !keep.has(o)) o.material = hid }); G.add(mg); G.add(CLB.group); CLC = { group: CLB.group, draw: mg, openings: CLB.openings || [] } } } }
  // kolízie s budovami: pôvodné (nezlúčené) meshe clubhouse v ENU 18-ky + matica do scény jamky (G.matrix)
  const ext = o.drive ? { near: nearT, trees: DTR, tunnels: DTUN, away: (x, y) => !inWin(x, y, 1), out: (e, n) => !near(e, n, -34),
    h: (e, n) => { const g = gridH(e, n), q = A.lev.query(e, n); return (q && q.w > .5 ? Math.max(g, q.h) : g) - H0 } } : null;   // e, n = ENU 18-ky; výška voči odpalisku
  return { ext, group: G, clubhouse: CLB, coll: CLB ? { root: CLB.group, matrix: G.matrix } : null, colls: [...(CLB ? [{ root: CLB.group, matrix: G.matrix }] : []), ...(HUT ? [{ root: cloneBall(HUT), matrix: G.matrix, hut: true }] : []), ...FN.map(g => ({ root: cloneBall(g), matrix: G.matrix, src: g })), ...(SIGNS ? SIGNS.children.map(sg => ({ root: sg.clone(), matrix: G.matrix, sign: sg })) : [])], hut: HUT, fences: FN, club: CLC, carts: PC ? PC.children.slice() : null, signs: SIGNS && SIGNS.children.length ? SIGNS : null, chairs: CH, cups };
}
