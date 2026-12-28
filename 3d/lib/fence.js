// v524 (Martin 22.12., fotky): betónový plot pozdĺž státí pri kaštieli s reklamnými panelmi v zelených rámoch (apex.json fences[]).
// F: { p: [[e,n],[e,n]] – priamka, panely sú na pravej strane v smere p[0] → p[1]; h výška múru; pw, ph rozmer panela; gap medzera;
//      ads: [{ bg, fg, t } | { img: "cesta.jpg" }] – striedajú sa po paneloch; skutočná reklama = stačí vymeniť položku za { img } }
// Všetko je v otočenej skupine (x = pozdĺž plota), takže kolízny kváder vozíka (lib/cart.js) sedí presne. pos(e,n,h) -> Vector3, ground(e,n) -> výška
import { convexMat } from "./glassrefl.js";
import { ropeMat, ROPE_R } from "./rope.js";
const ADS = [{ bg: "#f1f2ee", fg: "#1f4f86", t: "MIESTO PRE VAŠU REKLAMU" }, { bg: "#1d3557", fg: "#ffffff", t: "MIESTO PRE VAŠU REKLAMU" }, { bg: "#dfe9ee", fg: "#2f5d50", t: "" }, { bg: "#23262b", fg: "#e9e9e6", t: "MIESTO PRE VAŠU REKLAMU" }];
// v627: každý plagát aj stena sa kreslí len raz a zdieľa ho celý plot (predtým plátno na každý úsek = ~100 MB navyše v prehľade ihriska, iPhonu dochádzala pamäť)
const TXC = new Map(), once = (k, f) => { if (!TXC.has(k)) TXC.set(k, f()); return TXC.get(k) };
const adTex = (THREE, A, ratio) => once([A.img, A.bg, A.fg, A.t, Math.round(1024 / ratio)].join("|"), () => adTex0(THREE, A, ratio)), wallTex = THREE => once("wall", () => wallTex0(THREE));
function adTex0(THREE, A, ratio) {
  if (A.img) { const t = new THREE.TextureLoader().load(A.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
  const W = 1024, H = Math.round(W / ratio), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  g.fillStyle = A.bg; g.fillRect(0, 0, W, H); g.fillStyle = A.fg; g.globalAlpha = .1; g.beginPath(); g.moveTo(W * .62, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * .4, H); g.fill(); g.globalAlpha = 1;
  if (A.t) { g.textAlign = "center"; g.textBaseline = "middle"; let s = 74; do g.font = `700 ${s -= 2}px Arial, sans-serif`; while (g.measureText(A.t).width > W * .86); g.fillText(A.t, W / 2, H / 2) }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function wallTex0(THREE) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); let sd = 977; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#b3aea3"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? "rgba(70,66,58,.12)" : "rgba(255,255,255,.12)"; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4) }
  for (let i = 0; i < 14; i++) { const x = r() * 256; g.fillStyle = "rgba(60,58,50,.10)"; g.fillRect(x, 0, 2 + r() * 9, 60 + r() * 150) }   // zatekanie
  g.fillStyle = "rgba(60,58,50,.22)"; g.fillRect(0, 226, 256, 30);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }
// v525: brečtan – textúra listov (nepriehľadný podklad + samostatné chumáče s priehľadnosťou)
let IVT = null, IVC = null;
function ivyTex(THREE, clump) {
  if (clump ? IVC : IVT) return clump ? IVC : IVT;
  const N = 512, cv = document.createElement("canvas"); cv.width = cv.height = N; const g = cv.getContext("2d"); let sd = clump ? 313 : 727; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  if (!clump) { g.fillStyle = "#1c2f16"; g.fillRect(0, 0, N, N) }
  for (let k = 0; k < (clump ? 90 : 1500); k++) { const x = clump ? N / 2 + (r() + r() - 1) * N * .42 : r() * N, y = clump ? N / 2 + (r() + r() - 1) * N * .42 : r() * N, s = 9 + r() * 13, a = r() * 6.3, c = `hsl(${88 + r() * 26},${34 + r() * 18}%,${17 + r() * 20}%)`;
    for (const dx of clump ? [0] : [-N, 0, N]) for (const dy of clump ? [0] : [-N, 0, N]) { if (x + dx < -30 || x + dx > N + 30 || y + dy < -30 || y + dy > N + 30) continue; g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .45, -s * .3); g.lineTo(s, -s * .1); g.lineTo(s * .5, s * .5); g.lineTo(0, s * .8); g.lineTo(-s * .5, s * .5); g.lineTo(-s, -s * .1); g.lineTo(-s * .45, -s * .3); g.fill(); g.strokeStyle = "rgba(170,190,120,.25)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s * .8); g.lineTo(0, s * .7); g.stroke(); g.restore() } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (!clump) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (clump) IVC = t; else IVT = t; return t }
// F.p môže mať viac bodov (oblúk k bráne): každý úsek = vlastná skupina s presným kvádrom kolízie; ivy: [od, do] v metroch pozdĺž celej čiary (ľavá strana), sign: { s: m od konca, w, h, t: [riadky] } na ľavej strane
export function buildFence(THREE, F, pos, ground, o = {}) {
  const P = F.p; if (P.length === 2) return fenceSeg(THREE, F, pos, ground, Object.assign({ s0: 0, last: true }, o));
  const G = new THREE.Group(); G.name = "fence"; let s0 = 0;
  for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); G.add(fenceSeg(THREE, Object.assign({}, F, { p: [P[i - 1], P[i]] }), pos, ground, Object.assign({}, o, { s0, last: false, sEnd: P.slice(i).reduce((m, q, j, A) => j ? m + Math.hypot(q[0] - A[j - 1][0], q[1] - A[j - 1][1]) : 0, 0) }))); s0 += l }
  G.userData.occl = 1; return G }
function fenceSeg(THREE, F, pos, ground, o) {
  const [A, B] = F.p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), at = s => [A[0] + (B[0] - A[0]) * s / L, A[1] + (B[1] - A[1]) * s / L], h0 = ground(...A), dh = s => ground(...at(Math.max(0, Math.min(L, s)))) - h0;
  const G = new THREE.Group(), O = pos(A[0], A[1], h0), X = pos(B[0], B[1], h0).sub(O).normalize(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3().crossVectors(X, Y);
  G.position.copy(O); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); G.name = "fence";
  const fog = o.fog !== false, H = F.h || 2.2, pw = F.pw || 5.1, ph = F.ph || 2.1, gap = F.gap || .22, N = F.ads === 0 ? 0 : Math.floor((L - .3) / (pw + gap)), st = (L - N * (pw + gap)) / 2;
  const mesh = (Q, mat, ud) => { if (!Q.i.length) return; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(Q.p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(Q.u, 2)); g.setIndex(Q.i); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial(Object.assign({ fog }, mat))); m.castShadow = m.receiveShadow = true; Object.assign(m.userData, ud); G.add(m) };
  const quad = (Q, P, U) => { const b = Q.p.length / 3; for (const q of P) Q.p.push(...q); Q.u.push(...(U || [0, 0, 1, 0, 1, 1, 0, 1])); Q.i.push(b, b + 1, b + 2, b, b + 2, b + 3) };
  // kváder x0..x1, z0..z1 od y0 po y1 nad terénom (na koncoch podľa sklonu)
  const box = (Q, x0, x1, z0, z1, y0, y1) => { const a = dh(x0), b = dh(x1), u0 = x0 / 3, u1 = x1 / 3, w = [u0, 0, u1, 0, u1, 1, u0, 1];
    quad(Q, [[x0, a + y0, z1], [x1, b + y0, z1], [x1, b + y1, z1], [x0, a + y1, z1]], w); quad(Q, [[x1, b + y0, z0], [x0, a + y0, z0], [x0, a + y1, z0], [x1, b + y1, z0]], [u1, 0, u0, 0, u0, 1, u1, 1]);
    quad(Q, [[x0, a + y1, z1], [x1, b + y1, z1], [x1, b + y1, z0], [x0, a + y1, z0]], [u0, .9, u1, .9, u1, .95, u0, .95]);
    quad(Q, [[x0, a + y0, z0], [x0, a + y0, z1], [x0, a + y1, z1], [x0, a + y1, z0]], [0, 0, .06, 0, .06, 1, 0, 1]); quad(Q, [[x1, b + y0, z1], [x1, b + y0, z0], [x1, b + y1, z0], [x1, b + y1, z1]], [0, 0, .06, 0, .06, 1, 0, 1]) };
  const nq = () => ({ p: [], u: [], i: [] }), WL = nq(), PO = nq(), FR = nq(), AD = F.ads && F.ads.length ? F.ads : ADS, AQ = AD.map(nq);
  const K = Math.max(1, Math.round(L / 2.5)); for (let k = 0; k < K; k++) box(WL, L * k / K, L * (k + 1) / K, -.08, .08, -.3, H);
  if (F.ads !== 0) for (let k = 0; k <= K; k++) { const x = Math.max(.1, Math.min(L - .1, L * k / K)); box(PO, x - .1, x + .1, -.13, .1, -.3, H + .06) }
  const fr = .1; for (let k = 0; k < N; k++) { const x0 = st + k * (pw + gap) + gap / 2, x1 = x0 + pw, y0 = .4, y1 = y0 + ph, a = dh(x0), b = dh(x1);
    box(FR, x0, x1, .1, .2, y1 - fr, y1); box(FR, x0, x1, .1, .2, y0, y0 + fr); box(FR, x0, x0 + fr, .1, .2, y0 + fr, y1 - fr); box(FR, x1 - fr, x1, .1, .2, y0 + fr, y1 - fr);
    if (y1 > H) quad(FR, [[x1, b + y0, .1], [x0, a + y0, .1], [x0, a + y1, .1], [x1, b + y1, .1]]);   // chrbát panela nad múrom
    quad(AQ[k % AD.length], [[x0 + fr, a + y0 + fr, .17], [x1 - fr, b + y0 + fr, .17], [x1 - fr, b + y1 - fr, .17], [x0 + fr, a + y1 - fr, .17]]) }
  // brečtan na ľavej (vonkajšej) strane, prevísa cez vrch múru
  // v539: ivy môže byť aj zoznam úsekov [[od, do], …] – medzi nimi holé panely
  for (const iv of !F.ivy ? [] : Array.isArray(F.ivy[0]) ? F.ivy : [F.ivy]) { const a0 = Math.max(o.s0 > 0 ? -.16 : 0, iv[0] - o.s0), a1 = Math.min(o.sEnd > 0 ? L + .16 : L, iv[1] - o.s0);   // presah v zlome oblúka = bez škáry
    if (a1 - a0 > .3) { const IV = nq(), CL = nq(), n = Math.max(1, Math.round((a1 - a0) / .35)), hp = N ? .45 : .2, X0 = o.s0;
    const ns = (x, k) => Math.sin(x * 1.7 + k * 2.1) * .5 + Math.sin(x * 4.3 + k * 5.7) * .3 + Math.sin(x * 9.1 + k * 3.3) * .2, u01 = (x, k) => { const v = Math.sin(x * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v) };
    const prof = x => { const s = x + X0, y = dh(x), T = H + hp + ns(s, 1) * .12; return [[y - .1, -.2 - ns(s, 2) * .07], [y + .6, -.27 - ns(s, 3) * .1], [y + 1.3, -.31 - ns(s, 4) * .11], [y + T - .25, -.34 - ns(s, 5) * .1], [y + T, -.16 - ns(s, 6) * .06], [y + T - .03, .13], [y + H - (N ? 0 : .3 + ns(s, 7) * .2), .1]] };
    for (let k = 0; k <= n; k++) { const x = a0 + (a1 - a0) * k / n, b = IV.p.length / 3, R = prof(x); let v = 0; R.forEach(([y, z], j) => { if (j) v += Math.hypot(y - R[j - 1][0], z - R[j - 1][1]); IV.p.push(x, y, z); IV.u.push(-(x + X0) / 1.6, v / 1.6) });
      if (k) for (let j = 0; j < 6; j++) { const c = b - 7 + j, d = b + j; IV.i.push(c, c + 1, d, d, c + 1, d + 1) } }
    for (let k = 0; k < (a1 - a0) * 9; k++) { const x = a0 + u01(k + X0, 1) * (a1 - a0), R = prof(x), top = u01(k + X0, 2) < .5, y = top ? R[4][0] - .05 + u01(k, 3) * .1 : R[0][0] + .2 + u01(k, 3) * 1.9, z = top ? -.2 + u01(k, 4) * .15 : -.36 - u01(k, 4) * .06, r = .2 + u01(k, 5) * .16, an = u01(k, 6) * 6.3, c = Math.cos(an) * r, s = Math.sin(an) * r, tl = (u01(k, 7) - .5) * .3;
      quad(CL, [[x + c, y + s, z - tl], [x - s, y + c, z + tl], [x - c, y - s, z + tl], [x + s, y - c, z - tl]]) }
    mesh(IV, { map: ivyTex(THREE), side: THREE.DoubleSide }, { noColl: true, noBall: true }); mesh(CL, { map: ivyTex(THREE, true), side: THREE.DoubleSide, alphaTest: .4 }, { noColl: true, noBall: true }) } }
  // v550 (Martin 23.12., fotky konca múra): ivyR = brečtan na pravej strane s roztrapeným spodkom (dolu presvitá betón); holes = [od, do] škáry panelov a kosoštvorcové otvory na oboch stranách
  for (const iv of F.ivyR || []) { const X0 = o.s0, a0 = Math.max(0, iv[0] - X0), a1 = Math.min(L, iv[1] - X0); if (a1 - a0 < .3) continue;
    const IV = nq(), CL = nq(), n = Math.max(1, Math.round((a1 - a0) / .22)), u01 = (x, k) => { const v = Math.sin(x * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v) }, ns = (x, k) => Math.sin(x * 1.3 + k * 2.1) * .5 + Math.sin(x * 3.1 + k * 5.7) * .32 + Math.sin(x * 7.7 + k * 3.3) * .18;
    const low = s => Math.max(.12, Math.min(H * .8, H * (.36 + ns(s, 9) * .42))), prof = x => { const s = x + X0, y = dh(x), T = H + .22 + ns(s, 1) * .12, b = low(s), m = (b + T) / 2; return [[y + T - .04, -.06], [y + T, .14 + ns(s, 6) * .05], [y + T - .25, .33 + ns(s, 5) * .08], [y + m, .34 + ns(s, 4) * .1], [y + b + .15, .26 + ns(s, 3) * .07], [y + b, .1]] };
    for (let k = 0; k <= n; k++) { const x = a0 + (a1 - a0) * k / n, b = IV.p.length / 3; let v = 0; const R = prof(x); R.forEach(([y, z], j) => { if (j) v += Math.hypot(y - R[j - 1][0], z - R[j - 1][1]); IV.p.push(x, y, z); IV.u.push((x + X0) / 1.6, -v / 1.6) });
      if (k) for (let j = 0; j < 5; j++) { const c = b - 6 + j, d = b + j; IV.i.push(c, c + 1, d, d, c + 1, d + 1) } }
    for (let k = 0; k < (a1 - a0) * 14; k++) { const x = a0 + u01(k + X0, 1) * (a1 - a0), y0 = dh(x), b = low(x + X0), q = u01(k + X0, 2), y = q < .45 ? y0 + b - .12 + u01(k, 3) * .25 : q < .65 ? y0 + H + .15 + u01(k, 3) * .15 : y0 + b + u01(k, 3) * (H - b), z = q < .45 ? .14 + u01(k, 4) * .14 : .32 + u01(k, 4) * .12, r = .17 + u01(k, 5) * .15, an = u01(k, 6) * 6.3, c = Math.cos(an) * r, s = Math.sin(an) * r, tl = (u01(k, 7) - .5) * .25;
      quad(CL, [[x + c, y + s, z - tl], [x - s, y + c, z + tl], [x - c, y - s, z + tl], [x + s, y - c, z - tl]]) }
    mesh(IV, { map: ivyTex(THREE), side: THREE.DoubleSide }, { noColl: true, noBall: true }); mesh(CL, { map: ivyTex(THREE, true), side: THREE.DoubleSide, alphaTest: .4 }, { noColl: true, noBall: true }) }
  if (F.holes) { const HO = nq(), JO = nq(), a0 = Math.max(0, F.holes[0] - o.s0), a1 = Math.min(L, F.holes[1] - o.s0);
    for (let x = a0 + .9, k = 0; x < a1 - .3; x += 1.5, k++) for (const z of [-.084, .084]) { const y = dh(x);
      if (k % 2) quad(JO, [[x - .74, y, z], [x - .71, y, z], [x - .71, y + H, z], [x - .74, y + H, z]]);
      for (const [dx, h] of [[0, k % 2 ? 1.55 : 1.1], [.45, k % 2 ? .55 : 1.75]]) quad(HO, [[x + dx - .055, y + h, z], [x + dx, y + h - .15, z], [x + dx + .055, y + h, z], [x + dx, y + h + .15, z]]) }
    mesh(HO, { color: 0x6a3a2c, side: THREE.DoubleSide }, { noColl: true, noBall: true }); mesh(JO, { color: 0x5f5c54, side: THREE.DoubleSide }, { noColl: true, noBall: true }) }
  if (F.sign && o.sEnd != null && F.sign.s >= o.sEnd && F.sign.s < o.sEnd + L) { const g = F.sign, x = L - (g.s - o.sEnd), y = dh(x) + .55, SG = nq(), cv = document.createElement("canvas"); cv.width = 440; cv.height = Math.round(440 * g.h / g.w); const c = cv.getContext("2d"), h = cv.height;
    c.fillStyle = "#f7f7f5"; c.fillRect(0, 0, 440, h); c.strokeStyle = "#c9c9c4"; c.lineWidth = 6; c.strokeRect(3, 3, 434, h - 6); c.textAlign = "center"; c.fillStyle = "#1f5b3a"; c.font = "700 62px Arial, sans-serif"; c.fillText(g.t[0], 220, h * .38, 400); c.fillRect(150, h * .46, 140, 4); c.fillStyle = "#4a4a48"; c.font = "500 46px Arial, sans-serif"; g.t.slice(1).forEach((t, i) => c.fillText(t, 220, h * (.66 + i * .13), 400));
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const w = g.w / 2;
    quad(SG, [[x + w, y, -.12], [x - w, y, -.12], [x - w, y + g.h, -.12], [x + w, y + g.h, -.12]]); mesh(SG, { map: t, side: THREE.DoubleSide }, { noColl: true, noBall: true }) }
  // v540: plot sa dá vozíkom prebúrať po poliach (lib/breakall.js) – kolízia = kváder na pole, brečtan a tabuľa v poli spadnú s múrom, reklamný panel celý
  const BR = [], PB = [], hid = new THREE.MeshBasicMaterial({ visible: false });
  const cell = (x0, x1, y0, y1, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, d), hid); m.position.set((x0 + x1) / 2, dh((x0 + x1) / 2) + (y0 + y1) / 2, 0); m.userData.noBall = true; G.add(m); return m };
  for (let k = 0; k < N; k++) { const x0 = st + k * (pw + gap) + gap / 2, a = dh(x0), b = dh(x0 + pw); PB.push({ n: "reklamný panel", o: G, b: [x0 - .05, x0 + pw + .05, Math.min(a, b) + .35, Math.max(a, b) + .45 + ph, .06, .24], k: "metal", v: [0, 1e9], dir: [0, 0, 1], y0: G.position.y, list: () => [G] }) }
  for (let k = 0; k < K; k++) { const x0 = L * k / K, x1 = L * (k + 1) / K, B = { n: "múr", o: G, b: [x0, x1, Math.min(dh(x0), dh(x1)), Math.max(dh(x0), dh(x1)) + H, -.12, .1], k: "stone", v: [6, 6], burst: 46, size: .3, slow: .35, dmg: 1, list: () => [G],
      sel: (x, y, z, m) => !m.userData.fpost && !m.userData.fpanel && x > x0 - .001 && x < x1 + .001, also: () => PB.filter(p => p.b[0] < x1 - .1 && p.b[1] > x0 + .1) }; BR.push(B); cell(x0, x1, 0, H, .46).userData.brk = B }
  mesh(WL, { map: wallTex(THREE) }, { noColl: true, pad: .15 }); mesh(PO, { color: 0xa39e93 }, { noColl: true, noBall: true, fpost: 1 }); mesh(FR, { color: 0x1f6b3f }, { noColl: true, noBall: true, fpanel: 1 });
  AQ.forEach((Q, i) => mesh(Q, { map: adTex(THREE, AD[i], (pw - 2 * fr) / (ph - 2 * fr)) }, { noColl: true, noBall: true, fpanel: 1 }));
  G.userData.occl = 1; return G;
}
// v525 (Martin 22.12., fotky vjazdu): otvorená zelená dvojkrídlová brána + drevený stĺp elektriny.
// D: { a, b – stĺpiky brány [e,n]; ao, bo – konce otvorených krídel (dovnútra); pole: [e,n] stĺp }
export function buildGate(THREE, D, pos, ground, o = {}) {
  const G = new THREE.Group(), fog = o.fog !== false, gr = new THREE.MeshLambertMaterial({ color: 0x1d4a35, fog }); G.name = "gate";
  const add = (P, geo, m, x, y, z, ud) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; Object.assign(q.userData, ud || {}); P.add(q); return q };
  const brk = (m, n, b, k, v, o) => { m.userData.brk = Object.assign({ n, o: m, b, k, v }, o); return m };   // v540: rozbíjanie vozíkom (lib/breakall.js)
  // skupina každého krídla smeruje k druhému stĺpiku (zatvorené), krídlo sa v nej otáča
  const LF = [], WD = Math.hypot(D.b[0] - D.a[0], D.b[1] - D.a[1]);
  for (const [a, b, c] of [[D.a, D.ao, D.b], [D.b, D.bo, D.a]]) { const h = ground(...a), O = pos(a[0], a[1], h), op = pos(b[0], b[1], h).sub(O), X = pos(c[0], c[1], h).sub(O).normalize(), L = WD / 2 - .05, Y = new THREE.Vector3(0, 1, 0), g = new THREE.Group(); g.position.copy(O); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y))); G.add(g);
    brk(add(g, new THREE.BoxGeometry(.16, 2.5, .16), gr, 0, 1, 0, { pad: .2 }), "stĺpik brány", [-.1, .1, -1.3, 1.3, -.1, .1], "metal", [4, 1e9], { snd: "heavy", slow: .6, dmg: 1 });
    const F = []; const bx = (w, hh, d, x, y) => { const q = new THREE.BoxGeometry(w, hh, d); q.translate(x, y, 0); F.push(q) };
    for (const y of [.18, 1.95]) bx(L - .15, .07, .06, .1 + (L - .15) / 2, y); for (const x of [.13, L]) bx(.07, 1.84, .06, x, 1.065); const n = Math.round((L - .2) / .14); for (let i = 1; i < n; i++) bx(.035, 1.75, .035, .13 + (L - .13) * i / n, 1.065);
    const V = [], N = [], I = []; for (const q of F) { const s = V.length / 3; V.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (const i of q.index.array) I.push(s + i) }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(V, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
    const lf = add(g, q, gr, 0, 0, 0, { pad: .08, dyn: 1 }), Zv = new THREE.Vector3().crossVectors(X, Y), ti = Math.atan2(-op.dot(Zv), op.dot(X)); brk(lf, "bránu", [0, L + .1, 0, 2.1, -.1, .1], "metal", [3, 1e9], { snd: "heavy", slow: .7, dmg: 1 }); LF.push({ lf, ti, to: -Math.sign(ti) * 1.54 }) }
  // v527 (Martin 23.12.): brána sa z vozíka zatvára a otvára. k: 1 = otvorená dovnútra (ako na fotke), 0 = zatvorená, -1 = otvorená von.
  // Otvára sa vždy od vozíka; keď v dráhe krídel stojí vozík, zatvorenie sa odmietne, rozbehnutý pohyb počká. car() hlási polohy vozíkov, tick() každý snímok.
  { const c = [(D.a[0] + D.b[0]) / 2, (D.a[1] + D.b[1]) / 2], lx = (D.b[0] - D.a[0]) / WD, ly = (D.b[1] - D.a[1]) / WD, sg = Math.sign((D.ao[0] - D.a[0]) * -ly + (D.ao[1] - D.a[1]) * lx) || 1, nx = -ly * sg, ny = lx * sg, cars = new Map();
    let k = 1, want = 1, t0 = 0, mv = false;
    const pose = () => { for (const q of LF) { const u = Math.abs(k), e = u * u * (3 - 2 * u); q.lf.rotation.y = e * (k >= 0 ? q.ti : q.to); q.lf.userData.rev = (q.lf.userData.rev || 0) + 1; q.lf.updateWorldMatrix(true, false) } if (o.onMove) o.onMove() };
    const side = (e, n) => (e - c[0]) * nx + (n - c[1]) * ny, busy = (sd, lo) => { const t = performance.now(); for (const [id, p] of cars) { if (t - p[2] > 2000) { cars.delete(id); continue } const s = side(p[0], p[1]) * sd, l = Math.abs((p[0] - c[0]) * lx + (p[1] - c[1]) * ly); if (l < WD / 2 + .6 && s > lo && s < WD / 2 + 1.5) return true } return false };
    G.gate = { center: c, get broken() { return LF.every(q => q.lf.userData.brk.off) }, get k() { return k }, get closed() { return want === 0 },
      near: (e, n) => Math.hypot(e - c[0], n - c[1]) < 11,
      car(id, e, n) { cars.set(id, [e, n, performance.now()]) },
      // vráti správu pre hráča, keď sa nedá; inak null
      toggle(e, n) { if (want !== 0) { if (busy(Math.sign(k) || want, -1.7)) return "🚪 V bráne stojí vozík – choď kúsok ďalej"; want = 0 }
        else { let d = side(e, n) > 0 ? -1 : 1; if (Math.abs(k) > .02) d = Math.sign(k); else if (busy(d, -.2)) { if (busy(-d, -.2)) return "🚪 Brána sa nemá kam otvoriť – cúvni"; d = -d } want = d }
        if (window.SFX && SFX.gateMove) SFX.gateMove(0); return null },
      tick() { const t = performance.now(), dt = Math.min(.1, (t - t0) / 1000); t0 = t; if (k === want) { mv = false; return }
        if (busy(Math.sign(k || want), .3)) return;   // vozík v dráhe krídel: počkať
        mv = true; k = want > k ? Math.min(want, k + dt / 2) : Math.max(want, k - dt / 2); pose(); if (k === want && window.SFX && SFX.gateMove) SFX.gateMove(1) } };
    pose() }
  if (D.pole) { const p = pos(D.pole[0], D.pole[1], ground(...D.pole)); brk(add(G, new THREE.CylinderGeometry(.1, .15, 8.6, 10), new THREE.MeshLambertMaterial({ color: 0x74654f, fog }), p.x, p.y + 4.2, p.z, { pad: .15 }), "stĺp", [-.6, .6, -4.4, 4.4, -.3, .3], "wood", [6, 1e9], { slow: .3, dmg: 1 }); add(G, new THREE.BoxGeometry(.3, 1.5, .22), new THREE.MeshLambertMaterial({ color: 0xaaa79d, fog }), p.x - .22, p.y + .55, p.z, { noColl: true });
    const m = new THREE.MeshLambertMaterial({ color: 0x74654f, fog }); add(G, new THREE.BoxGeometry(1.1, .1, .1), m, p.x, p.y + 8, p.z, { noColl: true }) }
  // v526: poštová schránka s oznamom na múre (box: [[e,n], [smer von]]) a dopravné značky (signs: k "no" zákaz vjazdu | "yield" daj prednosť | "warn" výstraha, d = kam je značka otočená)
  const face = (p, dir, y) => { const h = ground(...p), O = pos(p[0], p[1], h), T = pos(p[0] + dir[0], p[1] + dir[1], h).sub(O).normalize(), Y = new THREE.Vector3(0, 1, 0), g = new THREE.Group(); g.position.copy(O); g.position.y += y; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, T), Y, T)); G.add(g); return g };
  const nc = { noColl: true, noBall: true };
  if (D.box) { const g = face(D.box[0], D.box[1], 0); add(g, new THREE.BoxGeometry(.42, .36, .2), new THREE.MeshLambertMaterial({ color: 0x17181a, fog }), 0, 1.45, .2, nc); add(g, new THREE.BoxGeometry(.4, .24, .02), new THREE.MeshLambertMaterial({ color: 0xf1f1ee, fog }), 0, 1.86, .1, nc) }
  for (const s of D.signs || []) { const g = face(s.p, s.d, 0), cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d"), tri = (up, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 3; i++) { const a = (up ? -90 : 90) * Math.PI / 180 + i * 2.0944; c.lineTo(128 + Math.cos(a) * r, 128 + (up ? 20 : -20) + Math.sin(a) * r) } c.fill() };
    if (s.k === "no") { c.fillStyle = "#e9e9e6"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = "#c8281e"; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.fillStyle = "#f4f4f1"; c.fillRect(38, 106, 180, 44) }
    else { const up = s.k === "warn"; tri(up, 126, "#c8281e"); tri(up, 82, "#f4f4f1"); if (up) { c.fillStyle = "#1b1b1b"; c.fillRect(119, 98, 18, 58); c.beginPath(); c.arc(128, 172, 10, 0, 7); c.fill() } }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const gm = new THREE.MeshLambertMaterial({ color: 0x9aa0a4, fog });
    add(g, new THREE.CylinderGeometry(.03, .03, 2.7, 8), gm, 0, 1.35, 0, { pad: .28 }); brk(g.children[g.children.length - 1], "dopravnú značku", [-.45, .45, -1.4, 1.5, -.1, .1], "metal", [1.5, 1e9], { snd: "pole", list: () => [G] }); const pl = new THREE.PlaneGeometry(.75, .75); add(g, pl, new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, fog }), 0, 2.4, .045, nc);
    const bk = add(g, pl, new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, color: 0x000000, emissive: 0x8b9094, emissiveIntensity: .7, fog }), 0, 2.4, .035, nc); bk.rotation.y = Math.PI; if (s.k !== "no") bk.scale.x = -1, bk.material.side = THREE.DoubleSide }
  G.userData.occl = 1; return G;
}
// v538 (Martin 23.12., fotka od platanov pri cvičnom greene): strihaný živý plot – rovný hranol z drobných listov, mierne nerovný povrch.
// H: { p: [[e,n],[e,n]] os plota, h výška, w šírka } (apex.json boxHedges[]). Otočená skupina (x = pozdĺž plota) ako buildFence, kolízie vozíka aj loptičky = hranol.
let HGT = null, HGC = null;
function hedgeTex(THREE, card) {
  if (card ? HGC : HGT) return card ? HGC : HGT;
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); let sd = card ? 4211 : 1723; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  if (!card) { g.fillStyle = "#24391a"; g.fillRect(0, 0, 256, 256) }
  for (let i = 0; i < (card ? 70 : 2600); i++) { const t = card ? 128 + (r() - .5) * 200 : r() * 256, y = card ? 128 + (r() - .5) * 200 : r() * 256, q = r(), s = card ? 13 : 5.5, l = i / (card ? 70 : 2600);
    g.fillStyle = `hsl(${84 + q * 20},${30 + r() * 14}%,${17 + l * 13 + r() * 10}%)`;
    for (const dx of card ? [0] : [-256, 0, 256]) for (const dy of card ? [0] : [-256, 0, 256]) { if (!card && (t + dx < -9 || t + dx > 265 || y + dy < -9 || y + dy > 265)) continue; g.beginPath(); g.ellipse(t + dx, y + dy, s * (.7 + q * .5), s * .55, q * 6.28, 0, 7); g.fill() } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (!card) t.wrapS = t.wrapT = THREE.RepeatWrapping; return card ? (HGC = t) : (HGT = t) }
export function buildHedge(THREE, H, pos, ground, o = {}) {
  const G = new THREE.Group(), fog = o.fog !== false, h = H.h || 1.3, w = H.w || 1.1; let sd = 911; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let s = 1; s < H.p.length; s++) { const A = H.p[s - 1], B = H.p[s], ga = ground(...A), O = pos(A[0], A[1], ga), T = pos(B[0], B[1], ga), len = O.distanceTo(T), S = new THREE.Group();
    S.position.copy(O); S.rotation.y = Math.atan2(-(T.z - O.z), T.x - O.x); G.add(S);
    const nx = Math.max(2, Math.round(len / .35)), cz = [[-.5, -.35], [-.5, .3], [-.5, .75], [-.46, .97], [-.2, 1], [.2, 1], [.46, .97], [.5, .75], [.5, .3], [.5, -.35]], P = [], U = [], I = [], gy = x => { const t = x / len; return ground(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t) - ga };
    const pt = (x, k, e) => { const [z, y] = cz[k], b = Math.sin(x * 2.3 + k * 1.9) * .02 + Math.sin(x * 5.1 + k) * .015 + (r() - .5) * .03; return [x, gy(Math.min(len, Math.max(0, x))) + (y < 0 ? y : (y + (y > .9 ? b : 0)) * h), (z * w + Math.sign(z) * b) * e] };
    for (let i = 0; i <= nx; i++) { let v = 0; for (let k = 0; k < cz.length; k++) { if (k) v += Math.hypot((cz[k][0] - cz[k - 1][0]) * w, (cz[k][1] - cz[k - 1][1]) * h); P.push(...pt(i / nx * len, k, 1)); U.push(i / nx * len / 1.1, v / 1.1) } }
    const m = cz.length; for (let i = 0; i < nx; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + m; I.push(a, a + 1, b, b, a + 1, b + 1) }
    for (const [i, f] of [[0, 1], [nx, 0]]) { const b0 = P.length / 3; for (let k = 0; k < m; k++) { const q = (i * m + k) * 3; P.push(P[q], P[q + 1], P[q + 2]); U.push(P[q + 2] / 1.1, P[q + 1] / 1.1) } for (let k = 1; k < m - 1; k++) f ? I.push(b0, b0 + k + 1, b0 + k) : I.push(b0, b0 + k, b0 + k + 1) }   // čelá
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const core = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: hedgeTex(THREE), side: THREE.DoubleSide, fog })); core.castShadow = core.receiveShadow = true; core.name = "hedge"; core.userData.noColl = true; S.add(core);
    // v540: vozík plot prerazí po úsekoch ~1,5 m; rezné plochy sa zakryjú prierezom plota
    const NC = Math.max(1, Math.round(len / 1.5)), row = [], capAt = {}, hid = new THREE.MeshBasicMaterial({ visible: false });
    const cap = x => { if (capAt[x]) return; const cs = new THREE.Shape(cz.map(([z, y]) => new THREE.Vector2(z * w, y * h))), cg = new THREE.ShapeGeometry(cs); { const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 1.1, u.getY(i) / 1.1) } cg.rotateY(-Math.PI / 2); const m = new THREE.Mesh(cg, core.material); m.position.set(x, gy(x), 0); m.userData.noColl = m.userData.noBall = true; S.add(m); capAt[x] = m };
    for (let k = 0; k < NC; k++) { const j0 = Math.round(nx * k / NC), j1 = Math.round(nx * (k + 1) / NC), x0 = j0 / nx * len, x1 = j1 / nx * len, q = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, w), hid); q.position.set((x0 + x1) / 2, gy((x0 + x1) / 2) + h / 2, 0); q.userData.noBall = true; S.add(q);
      row.push(q.userData.brk = { n: "živý plot", o: S, b: [x0 - .2, x1 + .2, gy((x0 + x1) / 2) + .1, gy((x0 + x1) / 2) + h + .3, -w / 2 - .3, w / 2 + .3], k: "plant", v: [2.5, 2.5], burst: 44, size: .24, slow: .65, list: () => [S], sel: x => x > (k ? x0 : -1) && x < (k < NC - 1 ? x1 : len + 1),
        done: () => { for (const [i, x] of [[k - 1, x0], [k + 1, x1]]) if (row[i]) { if (!row[i].off) cap(x); else if (capAt[x]) { S.remove(capAt[x]); delete capAt[x] } } } }) }
    // chumáčiky listov na povrchu, aby hrany neboli ostré
    const n = Math.round(len * 26), Q = [], N = [], V = [];
    for (let i = 0; i < n; i++) { const x = r() * len, k = r(), top = k < .4, z = top ? (r() - .5) * w : (k < .7 ? -.5 : .5) * w, y = gy(x) + (top ? h : (.1 + r() * .88) * h), a = r() * 6.28, q = .1 + r() * .07, nv = top ? [0, 1, 0] : [0, .35, Math.sign(z)];
      const u = [Math.cos(a) * q, Math.sin(a) * q * (top ? .35 : .8), top ? Math.sin(a) * q : Math.sin(a) * q * .35], t = [-Math.sin(a) * q * .6, q * .8, top ? Math.cos(a) * q * .6 : Math.sign(z) * q * .4], c = (e, f) => [x + u[0] * e + t[0] * f, y + u[1] * e + t[1] * f, z + u[2] * e + t[2] * f];   // obe strany zvlášť s normálou von (DoubleSide by zadnej strane normálu otočil a chumáč by bol čierny)
      for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1], [-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { Q.push(...c(e, f)); N.push(...nv); V.push(e * .5 + .5, f * .5 + .5) } }
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(Q, 3)); tg.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(V, 2));
    const tm = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ map: hedgeTex(THREE, true), alphaTest: .4, fog })); tm.receiveShadow = true; tm.userData.noColl = tm.userData.noBall = true; S.add(tm) }
  G.userData.occl = 1; return G }
// v570 (Martin 25.12., Street View): oceľové zvodidlá pri hlavnej ceste nad podjazdom k jamke 11 (apex.json guardrails[]).
// R: { p: [[e,n],[e,n]] čiara zvodidla, q: vzdialenosť od osi cesty, side: 1 = cesta je vľavo v smere p[0] → p[1], -1 = vpravo }
// Výška sleduje vozovku (rovnaký vyhladený profil ako buildRoad, cez podjazd rovno), o.off = výška pásu cesty nad terénom; oba konce klesajú k zemi.
export function buildGuardrail(THREE, R, pos, ground, o = {}) {
  const G = new THREE.Group(), [A, B] = R.p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, sd = R.side || 1, q = R.q || 5; G.name = "guardrail";
  const H = .75, RAMP = 4, SEG = 4, N = Math.max(3, Math.round(L / SEG)), dl = L / N;   // výška hornej hrany, dĺžka nábehu, dĺžka zvodnice
  const ax = s => [A[0] + ux * s - uy * sd * q, A[1] + uy * s + ux * sd * q];   // bod na osi cesty
  const tun = (o.tunnels || []).map(T => ({ s: (T.p[0] - A[0]) * ux + (T.p[1] - A[1]) * uy, r: (T.ts || 7.5) + 3, d: Math.abs(-(T.p[0] - A[0]) * uy + (T.p[1] - A[1]) * ux) })).filter(T => T.d < 15);
  const g0 = s => { const T = tun.find(T => Math.abs(s - T.s) < T.r); if (!T) return ground(...ax(s)); const a = ground(...ax(T.s - T.r)), b = ground(...ax(T.s + T.r)); return a + (b - a) * (s - T.s + T.r) / (2 * T.r) };
  const M = 6, HS = Array.from({ length: Math.ceil(L) + 1 }, (_, i) => { let t = 0; for (let j = -M; j <= M; j += 2) t += g0(i + j); return t / (M + 1) + (o.off || 0) });
  const hs = s => { const x = Math.max(0, Math.min(HS.length - 1.001, s)), i = x | 0; return HS[i] + (HS[i + 1] - HS[i]) * (x - i) };
  const top = s => { const k = Math.max(0, Math.min(1, Math.min(s, L - s) / RAMP)); return H * k + .06 * (1 - k) };
  const h0 = hs(L / 2), O = pos(A[0], A[1], h0), X = pos(B[0], B[1], h0), S = new THREE.Group(), th = Math.atan2(-(X.z - O.z), X.x - O.x); S.position.copy(O); S.rotation.y = th; G.add(S);
  const Q = pos(...ax(0), h0).sub(O), zs = Math.sign(Q.x * Math.sin(th) + Q.z * Math.cos(th)) || 1;   // strana cesty v miestnom z
  const W = [[0, 0], [-.02, .01], [-.065, .08], [-.105, .08], [-.15, .01], [-.16, .01], [-.205, .08], [-.245, .08], [-.29, .01], [-.31, 0]];   // profil zvodnice v tvare W: [y od hornej hrany, z k ceste]
  const mat = new THREE.MeshLambertMaterial({ color: 0xa9afb1, emissive: 0x33373a, vertexColors: true, side: THREE.DoubleSide, fog: o.fog !== false }), hid = new THREE.MeshBasicMaterial({ visible: false });
  for (let k = 0; k < N; k++) { const x0 = k * dl, x1 = x0 + dl, P = [], I = [], C = [], c = .92 + .08 * ((k * 7) % 5) / 4;
    const v = (x, y, z, l = 1) => { P.push(x, y, z * zs); C.push(l * c, l * c, l * c); return P.length / 3 - 1 };
    for (let i = 0; i <= 4; i++) { const x = x0 + dl * i / 4, y = hs(x) - h0 + top(x); for (const [a, z] of W) v(x, y + a, z, z < .02 ? .8 : 1); if (i) for (let j = 0; j < W.length - 1; j++) { const b = P.length / 3 - 2 * W.length + j, e = b + W.length; I.push(b, b + 1, e, b + 1, e + 1, e) } }
    // stĺpiky po 2 m za zvodnicou (na nábehu nižšie), zapustené do zeme
    for (const f of [.25, .75]) { const x = x0 + dl * f, y1 = hs(x) - h0 + top(x) - .05, y0 = hs(x) - h0 - .9; if (top(x) < .3) continue;
      for (const [w, a, b, z0, z1] of [[.05, y0, y1, -.16, -.06], [.03, y1 - .2, y1 - .06, -.06, .01]]) { const c8 = []; for (const y of [a, b]) for (const [i, z] of [[-w, z0], [w, z0], [w, z1], [-w, z1]]) c8.push([x + i, y, z]);
        for (const F of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]) { const n = F.map(i => v(...c8[i], .72)); I.push(n[0], n[1], n[2], n[0], n[2], n[3]) } } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.noColl = true; S.add(m);
    // vozík: každá zvodnica = vlastný pevný kváder. v598 (Martin 27.12.: „aby na zábradlie reagoval vozík a nemohol cez ne len tak prejsť“): zvodidlo sa už netrhá a kváder
    // je vyšší aj hlbší než plech, aby vozík zachytil aj zo svahu pod cestou a na nízkych koncoch (nad otvorom podchodu nie, tam by zavadzal vozíku pod mostom)
    const xm = (x0 + x1) / 2, ym = hs(xm) - h0, t = 1.15, lo = tun.some(T => x1 > T.s - 4 && x0 < T.s + 4) ? -.1 : -1.1, b = new THREE.Mesh(new THREE.BoxGeometry(dl + .1, t - lo, .2), hid); b.position.set(xm, ym + (t + lo) / 2, -.04 * zs); Object.assign(b.userData, { noBall: true, pad: .1 });
    b.userData.brk = { n: "zvodidlo", o: S, b: [x0, x1, ym, ym + t + .2, -.3, .3], k: "metal", v: [1e9, 1e9], snd: "rail", slow: .4, dmg: 1, list: () => [m], sel: () => true }; S.add(b) }
  G.userData.occl = 1; return G }
// v539 (Martin 23.12., Street View): zariadenie zákruty – R.t: "mirror" dopravné zrkadlo, "chev" smerová tabuľa (l:1 = šípky doľava), "cabinet" sivá skrinka, "garage" garáž, "stub" odlomený kmeň, "signpost" drevený smerovník, "holesign" cedula jamky, "sign" dopravná značka zozadu.
// R.p [e,n] miesto, R.d [e,n] smer, kam je čelo otočené (apex.json roadside[])
// v550 (Martin 23.12., fotka z cesty): „billboard“ pri jamke 4 – R.img = skutočná reklama (bez nej biela ošúchaná plocha ako na fotke)
export function buildRoadside(THREE, R, pos, ground, o = {}) {
  const G = new THREE.Group(), fog = o.fog !== false, h = ground(...R.p) + (R.y || 0), O = pos(R.p[0], R.p[1], h), T = pos(R.p[0] + R.d[0], R.p[1] + R.d[1], h).sub(O).normalize(), Y = new THREE.Vector3(0, 1, 0);
  G.name = "roadside"; G.position.copy(O); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, T), Y, T));
  const add = (geo, mat, x, y, z, ud) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial(Object.assign({ fog }, mat))); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; Object.assign(m.userData, ud || {}); G.add(m); return m };
  const nc = { noColl: true, noBall: true }, tex = (w, hh, f) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = hh; f(cv.getContext("2d")); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
  if (R.t === "mirror") {
    const st = tex(8, 256, c => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#c62a22" : "#eeeeea"; c.fillRect(0, i * 22, 8, 22) } });
    add(new THREE.CylinderGeometry(.04, .04, 3, 10), { map: st }, 0, 1.5, -.06, { pad: .28 });
    const fc = tex(256, 256, c => { c.fillStyle = "#f0efe8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#c62a22"; for (let i = 0; i < 8; i++) { const a = 10 + i * 31; c.fillRect(a, 4, 17, 14); c.fillRect(a, 238, 17, 14); c.fillRect(4, a, 14, 17); c.fillRect(238, a, 14, 17) }
      c.fillStyle = "#59636a"; c.fillRect(26, 26, 204, 204) });
    const s = add(new THREE.BoxGeometry(.78, .78, .06), { color: 0x8b9094 }, 0, 3.25, 0, nc); s.rotation.x = .08;
    const f = add(new THREE.PlaneGeometry(.78, .78), { map: fc }, 0, 3.25, .034, nc); f.rotation.x = .08;
    // v541 (Martin 23.12.: „toto je tiež zrkadlo“): vypuklé sklo so skutočným odrazom cesty a okolia (lib/glassrefl.js)
    const z = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), convexMat(THREE, "road" + R.p.join(), new THREE.Vector3(0, 0, .05))); z.position.set(0, 3.25, .04); z.rotation.x = .08; Object.assign(z.userData, nc); G.add(z) }
  else if (R.t === "chev") {
    for (const x of [-.33, .33]) add(new THREE.CylinderGeometry(.03, .03, 1.62, 8), { color: 0x9aa0a4 }, x, .81, -.05, { pad: .28 });
    const t = tex(440, 200, c => { c.fillStyle = "#23262b"; c.fillRect(0, 0, 440, 200); c.fillStyle = "#f1f1ee"; c.fillRect(8, 8, 424, 184); if (R.l) { c.translate(440, 0); c.scale(-1, 1) } c.fillStyle = "#c62a22"; for (const x of [50, 235]) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 72, 8); c.lineTo(x + 140, 100); c.lineTo(x + 72, 192); c.lineTo(x, 192); c.lineTo(x + 68, 100); c.fill() } });
    add(new THREE.BoxGeometry(1.1, .5, .03), { color: 0x9aa0a4 }, 0, 1.4, 0, nc); add(new THREE.PlaneGeometry(1.1, .5), { map: t }, 0, 1.4, .018, nc) }
  else if (R.t === "signpost") { if (R.lean) G.rotateZ(-R.lean * Math.PI / 180); signpost(THREE, R, add, tex) }   // R.lean = náklon stĺpika v stupňoch doprava
  // v559 (Martin 23.12., fotky): dopravná značka na pozinkovanom stĺpiku – R.k "rect" 0,5 × 0,7 m | "round" priemer 0,6 m. Na fotkách je len zadná strana, čelo je preto prázdne.
  else if (R.t === "sign") { const rd = R.k === "round", H = R.h || 2.8, ph = rd ? .6 : .7, y = H - ph / 2 - .03, grey = { color: 0x9da2a5, emissive: 0x4a4e50 };
    add(new THREE.CylinderGeometry(.03, .03, H + .2, 10), grey, 0, H / 2 - .1, 0, { pad: .28 });
    add(rd ? new THREE.CylinderGeometry(.3, .3, .02, 40).rotateX(Math.PI / 2) : new THREE.BoxGeometry(.5, .7, .02), { color: 0x858b8f, emissive: 0x43484b }, 0, y, .06, nc);
    add(rd ? new THREE.CircleGeometry(.285, 40) : new THREE.PlaneGeometry(.47, .67), { color: 0xe8e9e6 }, 0, y, .0715, nc);
    for (const k of [-.17, .17]) add(new THREE.BoxGeometry(rd ? .42 : .44, .035, .03), grey, 0, y + k, .035, nc) }
  else if (R.t === "holesign") holesign(THREE, R, add, tex);
  else if (FURN[R.t]) FURN[R.t](THREE, add);
  else if (R.t === "billboard") { billboard(THREE, R, G, add, tex); return G }
  else if (R.t === "cabinet") { add(new THREE.BoxGeometry(.6, .95, .32), { color: 0xa7adb0 }, 0, .42, 0, { pad: .17 }); add(new THREE.BoxGeometry(.66, .05, .38), { color: 0x8f9598 }, 0, .92, 0, nc) }
  // v550 (Martin 23.12., fotky): murovaná garáž pri konci múra. R.p = stred prahu, R.d = kam sú otočené vráta, w × l × h; steny sú pevné
  else if (R.t === "garage") { const w = R.w || 3.2, l = R.l || 5, H = R.h || 2.45, jw = .17, lh = .2, rc = .12; let sd = 4177; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const pl = tex(256, 256, c => { c.fillStyle = "#cbd6b6"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.fillStyle = r() < .5 ? "rgba(214,222,200,.22)" : "rgba(120,132,98,.14)"; c.fillRect(r() * 256, 0, 2 + r() * 10, 60 + r() * 200) } for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(48,52,40,.35)"; c.fillRect(r() * 256, r() * 26, 2 + r() * 5, 2 + r() * 14) } const g = c.createLinearGradient(0, 200, 0, 256); g.addColorStop(0, "rgba(150,140,112,0)"); g.addColorStop(1, "rgba(120,108,84,.6)"); c.fillStyle = g; c.fillRect(0, 200, 256, 56) });
    add(new THREE.BoxGeometry(w, H + .4, l - rc), { map: pl }, 0, H / 2 - .2, -rc - (l - rc) / 2);
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(jw, H + .4, rc), { map: pl }, x * (w - jw) / 2, H / 2 - .2, -rc / 2, nc);
    add(new THREE.BoxGeometry(w - 2 * jw, lh, rc), { color: 0xc6d1b0 }, 0, H - lh / 2, -rc / 2, nc);
    const dw = w - 2 * jw, dh = H - lh, dt = tex(1024, 768, c => { const X = x => x / dw * 1024, Yy = y => 768 - y / dh * 768; c.fillStyle = "#2a5f49"; c.fillRect(0, 0, 1024, 768);
      const xs = [0, .46, dw / 2, dw - .46, dw], ys = [0, dh * .49, dh]; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const a = X(xs[i]), b = X(xs[i + 1]), t = Yy(ys[j + 1]), u = Yy(ys[j]); c.fillStyle = "#33705a"; c.fillRect(a, t, b - a, u - t); c.fillStyle = "#285c48"; c.beginPath(); c.moveTo(b, t); c.lineTo(b, u); c.lineTo(a, u); c.fill() }   // lisované plechy lomené po uhlopriečke
      for (let i = 0; i < 260; i++) { c.fillStyle = r() < .6 ? "rgba(150,150,110,.16)" : "rgba(10,20,14,.2)"; c.fillRect(r() * 1024, r() * 768, 1 + r() * 7, 1 + r() * 9) } const g = c.createLinearGradient(0, 640, 0, 768); g.addColorStop(0, "rgba(40,38,26,0)"); g.addColorStop(1, "rgba(40,36,24,.6)"); c.fillStyle = g; c.fillRect(0, 640, 1024, 128);
      const bar = (x, y, W, HH) => { c.fillStyle = "#1d4535"; c.fillRect(x + 3, y + 3, W, HH); c.fillStyle = "#447f66"; c.fillRect(x, y, W, HH) }; for (const x of [xs[1], xs[3]]) bar(X(x) - 7, 0, 14, 768); bar(0, Yy(ys[1]) - 6, 1024, 12); for (const x of [0, X(dw / 2) - 15, X(dw / 2) + 3, 1010]) bar(x, 0, 12, 768); bar(0, 0, 1024, 12); bar(0, 752, 1024, 14); c.fillStyle = "#0c1a13"; c.fillRect(X(dw / 2) - 3, 0, 5, 768);
      for (const x of [xs[1] + (dw / 2 - xs[1]) / 2, dw / 2 + (xs[3] - dw / 2) / 2]) for (const y of [dh - .42, .32]) for (let k = 0; k < 4; k++) { c.fillStyle = "#0e231a"; c.fillRect(X(x) - 24, Yy(y) + k * 11, 48, 5); c.fillStyle = "#3d755b"; c.fillRect(X(x) - 24, Yy(y) + k * 11 + 5, 48, 3) } });   // vetracie štrbiny
    add(new THREE.PlaneGeometry(dw, dh), { map: dt }, 0, dh / 2, -rc + .012, nc);
    add(new THREE.BoxGeometry(.045, .2, .02), { color: 0x7c5238 }, .06, 1.02, -rc + .03, nc); add(new THREE.BoxGeometry(.13, .025, .025), { color: 0x9da39f }, .1, 1.09, -rc + .06, nc);
    add(new THREE.BoxGeometry(w + .24, .1, l + .3), { color: 0x3a3634 }, 0, H + .05, -l / 2 + .02, nc);
    add(new THREE.BoxGeometry(w + .12, .4, 1.3), { map: tex(128, 128, c => { c.fillStyle = "#8b897f"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 700; i++) { c.fillStyle = r() < .5 ? "rgba(60,62,52,.2)" : "rgba(200,198,186,.2)"; c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3) } }) }, .06, -.13, .65, nc);   // betónový prah
    const k = add(new THREE.BoxGeometry(.055, 1.1, .055), { color: 0xf2f2ee }, -w / 2 - .12, .35, .1, { pad: .28, noBall: true }); k.userData.brk = { n: "kolík", o: k, b: [-.03, .03, -.55, .55, -.03, .03], k: "wood", v: [0, 1.5] } }
  // v550: naklonený odlomený kmeň pri hrubom strome (R.d = kam sa nakláňa)
  else if (R.t === "stub") { let sd = 977; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), g = new THREE.CylinderGeometry(1, 1, 1, 18, 14), q = g.attributes.position, HH = 3.2;
    for (let i = 0; i < q.count; i++) { const t = q.getY(i) + .5, a = Math.atan2(q.getZ(i), q.getX(i)), c = Math.hypot(q.getX(i), q.getZ(i)) > .5 ? 1 : 0, rad = c * (.24 + .13 * (1 - t) + .16 * Math.pow(1 - t, 6)) * (1 + .07 * Math.sin(a * 5 + 1) + .04 * Math.sin(a * 9 + t * 4)); q.setXYZ(i, Math.cos(a) * rad, t * HH - .15 + (t > .99 ? .42 * Math.pow(Math.max(0, Math.sin(a + .6)), 3) * c + .05 * Math.sin(a * 5) * c : 0), Math.sin(a) * rad + 1.7 * Math.pow(t, 1.3)) }
    g.computeVertexNormals(); const bk = tex(256, 256, c => { c.fillStyle = "#85796a"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const x = r() * 256, y = r() * 256, h = 14 + r() * 40; c.strokeStyle = r() < .55 ? "rgba(52,44,36,.55)" : "rgba(172,162,146,.4)"; c.lineWidth = 1 + r() * 3; for (const d of [0, -256]) { c.beginPath(); c.moveTo(x, y + d); c.quadraticCurveTo(x + 5 - r() * 10, y + d + h / 2, x + 3 - r() * 6, y + d + h); c.stroke() } } });
    bk.wrapS = bk.wrapT = THREE.RepeatWrapping; bk.repeat.set(2, 2); add(g, { map: bk }, 0, 0, 0) }
  // v540: vozík to zlomí (lib/breakall.js) – rozmer zo všetkých dielov
  { const B = new THREE.Box3(), q = new THREE.Box3(); for (const m of G.children) { m.updateMatrix(); m.geometry.computeBoundingBox(); B.union(q.copy(m.geometry.boundingBox).applyMatrix4(m.matrix)) }
    const K = { mirror: ["dopravné zrkadlo", [2, 1e9]], chev: ["smerovú tabuľu", [1.5, 9]], cabinet: ["skrinku", [2.5, 1e9]], sign: ["dopravnú značku", [1.5, 1e9]], signpost: ["smerovník", [1.5, 9], "wood"], holesign: ["ceduľu jamky", [2, 9], "wood"], bin: ["kôš", [1.2, 7], "wood"], pole: ["stĺpik", [1.5, 9]], bench: ["lavičku", [1.8, 6], "wood"], table: ["stolík", [1.5, 7]] }[R.t];
    if (K) { const S = { n: K[0], o: G, b: [B.min.x, B.max.x, B.min.y, B.max.y, B.min.z, B.max.z], k: K[2] || "metal", snd: { mirror: "pole", sign: "pole" }[R.t], v: K[1], list: () => [G] }; for (const m of G.children) if (!m.userData.noColl) m.userData.brk = S } }
  return G }
// v555 (Martin 23.12., fotky): drevený smerovník na križovatke chodníkov. R.arms: [text, uhol, horný index] – uhol v stupňoch, 0 = doprava pri pohľade na čelo, 90 = k pozorovateľovi, 180 = doľava.
// Rozmery z pomerov na fotke: stĺpik 10 × 10 cm, výška 2,28 m, šípky 42 × 12 cm. Text je z oboch strán (zadná strana na fotke nie je vidno).
function signpost(THREE, R, add, tex) {
  const H = R.h || 2.28, w = .1, L = .42, h = .118, tip = .075, t = .022, y0 = H - .165, nc = { noColl: true, noBall: true }, CW = 1024, CH = 288; let sd = 4177; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // zvetrané drevo: zvislé vlákna, praskliny a tmavé machové fľaky
  const wood = tex(128, 1024, c => { c.fillStyle = "#94836c"; c.fillRect(0, 0, 128, 1024);
    for (let i = 0; i < 420; i++) { c.fillStyle = r() < .5 ? "rgba(62,50,38,.16)" : "rgba(196,182,158,.16)"; c.fillRect(r() * 128, r() * 1024, 1 + r() * 2, 60 + r() * 320) }
    for (let i = 0; i < 12; i++) { c.fillStyle = "rgba(38,30,24,.55)"; c.fillRect(r() * 128, r() * 1024, 1.5, 40 + r() * 170) }
    for (const [y, k] of [[110, 1], [150, .8], [350, .7], [455, 1], [480, .7], [890, .9]]) { c.strokeStyle = "rgba(48,44,34," + .5 * k + ")"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, y + 34); c.quadraticCurveTo(70, y + 22, 128, y - 26); c.stroke() }
    const g = c.createLinearGradient(0, 880, 0, 1024); g.addColorStop(0, "rgba(52,46,32,0)"); g.addColorStop(1, "rgba(52,46,32,.6)"); c.fillStyle = g; c.fillRect(0, 880, 128, 144) });
  add(new THREE.BoxGeometry(w, H + .3, w), { map: wood }, 0, H / 2 - .15, 0, { pad: .28 });
  add(new THREE.BoxGeometry(.06, .4, .04), { color: 0x8d9494 }, -.055, -.05, .075, nc);   // pozinkovaná kotva pri päte
  const arms = R.arms || [], P = [[0, -h / 2], [L - tip, -h / 2], [L, 0], [L - tip, h / 2], [0, h / 2]], rows = arms.length * 2, WG = [], FG = [];
  // jedna textúra: pre každú šípku riadok s hrotom doprava a riadok s hrotom doľava
  const lab = tex(CW, CH * rows, c => arms.forEach(([txt, , sup], i) => { for (const back of [0, 1]) { const X = x => (back ? L - x : x) / L * CW, Yy = y => (i * 2 + back) * CH + (.5 - y / h) * CH;
    const path = d => { c.beginPath(); c.moveTo(X(d), Yy(-h / 2 + d)); c.lineTo(X(L - tip - d * .4), Yy(-h / 2 + d)); c.lineTo(X(L - d * 1.6), Yy(0)); c.lineTo(X(L - tip - d * .4), Yy(h / 2 - d)); c.lineTo(X(d), Yy(h / 2 - d)); c.closePath() };
    c.fillStyle = "#4a4f40"; c.fillRect(0, (i * 2 + back) * CH, CW, CH); path(.007); c.fillStyle = "#14584b"; c.fill(); path(.0125); c.strokeStyle = "#dfe6e0"; c.lineWidth = 5; c.stroke();
    c.fillStyle = "#ffffff"; c.textBaseline = "alphabetic"; const F = q => "bold " + q + "px Arial, Helvetica, sans-serif", a = sup ? txt.split(" ") : [txt]; let q = 138; const W = () => { c.font = F(q); let l = c.measureText(a[0]).width + (sup ? c.measureText(" " + a[1]).width : 0); if (sup) { c.font = F(q * .62); l += c.measureText(sup).width } return l };
    while (W() > CW * .78) q -= 4;
    let x = X((L - tip * .8) / 2) - W() / 2; const y = Yy(0) + q * .36, put = (s, k, up) => { c.font = F(k); c.fillText(s, x, y - up); x += c.measureText(s).width };
    put(a[0], q, 0); if (sup) { put(sup, q * .62, q * .36); put(" " + a[1], q, 0) } } }));
  arms.forEach(([, deg], i) => { const a = deg * Math.PI / 180, S = new THREE.Shape(P.map(p => new THREE.Vector2(...p))), at = g => g.translate(w / 2, 0, 0).rotateY(-a).translate(0, y0, 0);
    WG.push(at(new THREE.ExtrudeGeometry(S, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2)));
    for (const back of [0, 1]) { const g = new THREE.ShapeGeometry(S), p = g.attributes.position, u = g.attributes.uv; if (back) { g.scale(-1, 1, 1); g.rotateY(Math.PI) }
      for (let k = 0; k < p.count; k++) u.setXY(k, back ? 1 - p.getX(k) / L : p.getX(k) / L, 1 - (i * 2 + back + .5 - p.getY(k) / h) / rows);
      if (back) { const I = g.index; for (let k = 0; k < I.count; k += 3) { const q = I.getX(k); I.setX(k, I.getX(k + 1)); I.setX(k + 1, q) } g.computeVertexNormals() }
      FG.push(at(g.translate(0, 0, (back ? -1 : 1) * (t / 2 + .0015)))) } });
  if (arms.length) { add(mergeGeo(THREE, WG), { color: 0x6b6250 }, 0, 0, 0, nc); add(mergeGeo(THREE, FG), { map: lab, emissive: 0x4a4a4a, emissiveMap: lab }, 0, 0, 0, nc) } }
// v617 (Martin 28.12., fotky jamky 10): cedula jamky pri odpalisku – dva zvetrané stĺpiky a medzi nimi tabuľa s plánom jamky, R.h = číslo jamky.
// Rozmery z pomerov na fotke (výška 2 m je odhad). Čelá = 3d/signs/hNN.jpg (oficiálne plány jamiek, reklama je neutrálna plocha);
// z diaľky stačí spoločná zmenšenina lo.jpg, ostrý obrázok sa načíta až pri kamere bližšie ako 14 m a za 30 m sa uvoľní (pamäť iPhonu).
const HSG = {};
function holesign(THREE, R, add, tex) {
  const H = 2, pw = .12, pd = .09, bw = .4, bh = .82, y0 = H - .08 - bh / 2, X = (bw + pw) / 2, nc = { noColl: true }, dir = new URL("../signs/", import.meta.url).href;
  const wood = HSG.w || (HSG.w = tex(128, 1024, c => { let sd = 6173; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); c.fillStyle = "#a89a8b"; c.fillRect(0, 0, 128, 1024);
    for (let i = 0; i < 260; i++) { c.fillStyle = r() < .5 ? "rgba(88,76,66,.10)" : "rgba(214,204,190,.12)"; c.fillRect(r() * 128, r() * 1024, 1 + r() * 2, 60 + r() * 300) }
    for (let i = 0; i < 620; i++) { const y = 1024 * Math.pow(r(), .7); c.fillStyle = "rgba(48,42,38," + (.15 + r() * .4) + ")"; c.beginPath(); c.arc(r() * 128, y, .6 + r() * 2.2, 0, 7); c.fill() }   // tmavé machové bodky, dolu hustejšie
    const g = c.createLinearGradient(0, 860, 0, 1024); g.addColorStop(0, "rgba(120,112,52,0)"); g.addColorStop(1, "rgba(112,104,48,.45)"); c.fillStyle = g; c.fillRect(0, 860, 128, 164) }));
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(pw, H + .35, pd), { map: wood }, s * X, H / 2 - .175, 0, { pad: .24 });
  add(new THREE.BoxGeometry(bw, bh, .024), { color: 0xc4c9c7 }, 0, y0, .012, { pad: .1 });
  const i = R.h - 1, lo = HSG.lo || (HSG.lo = new THREE.TextureLoader().load(dir + "lo.jpg", t => { for (const k of HSG.k || []) { k.image = t.image; k.needsUpdate = true } })), k = lo.clone();
  k.colorSpace = THREE.SRGBColorSpace; k.anisotropy = 4; k.repeat.set(166 / 1024, 340 / 1024); k.offset.set(((i % 6) * 170 + 2) / 1024, 1 - ((i / 6 | 0) * 341 + 340) / 1024); (HSG.k || (HSG.k = [])).push(k); if (lo.image) k.needsUpdate = true;
  const f = add(new THREE.PlaneGeometry(bw - .006, bh - .006), { map: k, emissive: 0x6a6a6a, emissiveMap: k }, 0, y0, .0255, { noColl: true, noBall: true }), p = new THREE.Vector3(), q = new THREE.Vector3(); f.castShadow = false;
  let hi = null, on = 0, t0 = 0; const set = t => { f.material.map = f.material.emissiveMap = t };
  f.onBeforeRender = (_, __, cam) => { if (cam.isOrthographicCamera) return; const d = p.setFromMatrixPosition(f.matrixWorld).distanceTo(q.setFromMatrixPosition(cam.matrixWorld)), n = performance.now();
    if (d < 14 && !hi && n > t0) { t0 = n + 8000; hi = new THREE.TextureLoader().load(dir + "h" + String(R.h).padStart(2, "0") + ".jpg", t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; on = 1 }, undefined, () => { hi = null }) }
    else if (hi && on === 1) { set(hi); on = 2 }
    else if (hi && on === 2 && d > 30) { set(k); hi.dispose(); hi = null; on = 0 } } }
// v618 (Martin 28.12., fotky pri jamke 10): kôš a stĺpik vedľa cedule, lavička a okrúhly stolík na rozšírenom chodníku.
// Rozmery z pomerov na fotkách (cedula 2 m, sedák 45 cm). Čelo je +z, zem y = 0; každý kus sú najviac 3 siete.
const FURN = {
  pole(THREE, add) { add(new THREE.CylinderGeometry(.036, .036, 1.24, 14), { color: 0x4c5052 }, 0, .42, 0, { pad: .2 }); add(new THREE.CircleGeometry(.028, 14).rotateX(-Math.PI / 2), { color: 0x17191a }, 0, 1.0415, 0, { noColl: true, noBall: true }) },
  bin(THREE, add) { const S = [], M = [], n = 26;
    for (let i = 0; i < n; i++) S.push(new THREE.BoxGeometry(.033, .68, .014).translate(0, .37, .19).rotateY(i / n * 2 * Math.PI));
    M.push(new THREE.CylinderGeometry(.176, .176, .66, 20).translate(0, .36, 0), new THREE.CylinderGeometry(.202, .202, .035, 28, 1, true).translate(0, .72, 0), new THREE.RingGeometry(.15, .202, 28).rotateX(-Math.PI / 2).translate(0, .737, 0), new THREE.CylinderGeometry(.208, .208, .014, 32).translate(0, .9, 0));
    for (const s of [-1, 1]) M.push(new THREE.BoxGeometry(.014, .2, .04).translate(s * .185, .8, 0));
    add(mergeGeo(THREE, S), { color: 0xa8937d }, 0, 0, 0, { pad: .1 }); add(mergeGeo(THREE, M), { color: 0x5d6467 }, 0, 0, 0, { noColl: true }); add(new THREE.CircleGeometry(.15, 24).rotateX(-Math.PI / 2), { color: 0x1a1c1d }, 0, .7, 0, { noColl: true, noBall: true }) },
  bench(THREE, add) { const W = [], M = [], L = 1.6, bar = (y0, z0, y1, z1, x, w = .05, d = .055) => { const l = Math.hypot(y1 - y0, z1 - z0) + .02; return new THREE.BoxGeometry(w, l, d).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(x, (y0 + y1) / 2, (z0 + z1) / 2) };
    for (const [y, z] of [[.448, .16], [.443, .02], [.435, -.12]]) W.push(new THREE.BoxGeometry(L - .1, .032, .126).translate(0, y, z));
    for (const [y, z] of [[.61, -.218], [.765, -.268]]) W.push(new THREE.BoxGeometry(L, .112, .03).rotateX(-.31).translate(0, y, z));
    for (const s of [-1, 1]) { const x = s * (L / 2 - .025); M.push(bar(-.12, .27, .41, .235, x), bar(.41, .24, .448, .15, x), bar(.446, .16, .425, -.19, x), bar(-.12, -.33, .43, -.185, x), bar(.42, -.185, .82, -.312, x, .045, .04)) }
    add(mergeGeo(THREE, W), { color: 0xb09c8a }, 0, 0, 0, { pad: .1 }); add(mergeGeo(THREE, M), { color: 0x35434c }, 0, 0, 0, { pad: .1 }) },
  table(THREE, add) { const M = [new THREE.BoxGeometry(.1, .66, .1).translate(0, .38, 0)];
    for (let i = 0; i < 6; i++) M.push(new THREE.BoxGeometry(.42 - i * .052, .02, .42 - i * .052).translate(0, .012 + i * .016, 0));
    add(mergeGeo(THREE, M), { color: 0x343d42 }, 0, 0, 0, { pad: .1 }); add(new THREE.CylinderGeometry(.35, .345, .032, 40), { color: 0x4a3d38 }, 0, .725, 0, { pad: .05 }); add(new THREE.CircleGeometry(.335, 40).rotateX(-Math.PI / 2), { color: 0x9a9da3 }, 0, .7418, 0, { noColl: true, noBall: true }) } };
const mergeGeo = (THREE, L) => { const P = [], N = [], U = []; for (const g0 of L) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array) }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); return g };
// v550: billboard s dvomi golfovými palicami. Počiatok = stred čela na zemi, x pozdĺž panela, +z k ceste. Rozmery: dĺžka z leteckej snímky (13,5 m), zvyšok z pomerov na fotke.
function billboard(THREE, R, G, add, tex) {
  const L = R.L || 13.5, H = R.h || 2.6, Y0 = R.y || 3, D = .4, nc = { noColl: true }, nn = { noColl: true, noBall: true }, steel = 0x3a3d40, X0 = -L / 2, bot = -.5;
  // materiály spoločné, geometrie zlúčené: celý billboard = 5 kreslených sietí
  const box = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const bar = (a, b, r, n = 6) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); return new THREE.CylinderGeometry(r, r, l, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l))).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2) };
  // stojky: 5 zvislých a za nimi šikmé vzpery
  const LG = [], px = [0, 1, 2, 3, 4].map(k => X0 + 1.2 + k * (L - 2.3) / 4), foot = -1.9;
  for (const x of px) { LG.push(box(x - .08, x + .08, bot, Y0 + H - .1, -D + .02, -D + .18), bar([x, bot, foot - .3], [x, Y0 + .1, -D + .06], .07), box(x - .06, x + .06, Y0 - .16, Y0, -D - .1, 1)) }
  // rám, chrbát s rebrami a lávka pred panelom (na oboch koncoch presahuje)
  const f = .1; LG.push(box(X0, -X0, Y0, Y0 + f, -D, .04), box(X0, -X0, Y0 + H - f, Y0 + H, -D, .04), box(X0, X0 + f, Y0, Y0 + H, -D, .04), box(-X0 - f, -X0, Y0, Y0 + H, -D, .04), box(X0 - 1.35, -X0 + 1.3, Y0 - .1, Y0 - .04, .06, .95));
  // palice: driek z hornej hrany von, hlava drivera vytočená von
  const HD = [], FC = [];
  for (const s of [-1, 1]) { const top = Y0 + H, z = -D / 2; LG.push(bar([s * .3, top - .25, z], [s * .72, top + 1.36, z], .055, 8));
    const p = (x, y) => [s * x, top + y], S = k => { const q = new THREE.Shape(), c = [1.32, 1.6], t = (x, y) => p(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k), cv = (...a) => q.bezierCurveTo(...t(a[0], a[1]), ...t(a[2], a[3]), ...t(a[4], a[5]));
      q.moveTo(...t(.67, 1.3)); cv(.72, 1.62, .98, 1.93, 1.42, 1.93); cv(1.7, 1.93, 1.88, 1.74, 1.9, 1.56); cv(1.74, 1.36, 1.5, 1.27, 1.24, 1.28); cv(1.05, 1.29, .95, 1.33, .82, 1.34); q.lineTo(...t(.67, 1.3)); return q };
    HD.push(new THREE.ExtrudeGeometry(S(1), { depth: .2, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z - .1));
    const g = new THREE.ShapeGeometry(S(.9), 10), b = g.clone().rotateY(Math.PI); b.scale(-1, 1, 1); { const I = b.index; for (let i = 0; i < I.count; i += 3) { const w = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, w) } b.computeVertexNormals() }
    FC.push(g.translate(0, 0, z + .11), b.translate(0, 0, z - .11)) }
  add(mergeGeo(THREE, LG), { color: steel }, 0, 0, 0, nc); add(mergeGeo(THREE, HD), { color: 0x2f3336, side: THREE.DoubleSide }, 0, 0, 0, nc); add(mergeGeo(THREE, FC), { color: 0xc3c9cb }, 0, 0, 0, nn);
  // čelo: reklama alebo prázdna biela plocha so škvrnami a spojom v strede
  const ad = R.img ? adTex(THREE, { img: R.img }) : tex(2048, Math.round(2048 * H / L), c => { const W = 2048, h = c.canvas.height; let sd = 4177; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    c.fillStyle = "#dfe3e3"; c.fillRect(0, 0, W, h);
    for (let i = 0; i < 46; i++) { c.fillStyle = r() < .55 ? "rgba(120,130,134,.07)" : "rgba(255,255,255,.12)"; c.fillRect(r() * W, r() * h, 60 + r() * 330, 20 + r() * 90) }
    for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(92,98,98,.06)"; c.fillRect(r() * W, 0, 2 + r() * 7, 30 + r() * h * .8) }
    for (const [x, y, q] of [[.64, .62, 26], [.75, .43, 24], [.42, .42, 9], [.43, .6, 8], [.41, .22, 7]]) { const g = c.createRadialGradient(x * W, y * h, 0, x * W, y * h, q * 1.6); g.addColorStop(0, "rgba(84,92,96,.5)"); g.addColorStop(1, "rgba(84,92,96,0)"); c.fillStyle = g; c.fillRect(x * W - 60, y * h - 60, 120, 120) }
    c.fillStyle = "rgba(80,86,88,.35)"; c.fillRect(W * .525, 0, 2, h) });
  add(new THREE.PlaneGeometry(L - 2 * f, H - 2 * f), { map: ad }, 0, Y0 + H / 2, 0, nc);
  // plech na chrbte (zvislé rebrá)
  add(box(X0 + f, -X0 - f, Y0 + f, Y0 + H - f, -D + .19, -D + .22), { map: tex(512, 64, c => { c.fillStyle = "#8f9698"; c.fillRect(0, 0, 512, 64); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? "rgba(40,46,48,.28)" : "rgba(255,255,255,.12)"; c.fillRect(i * 8, 0, 4, 64) } }) }, 0, 0, 0, nc);
  // vozík: naráža do stojok a pätiek vzpier; pri rýchlom náraze sa celý billboard prevráti (lib/breakall.js)
  const hid = new THREE.MeshBasicMaterial({ visible: false }), B = { n: "billboard", o: G, b: [X0 - 1.5, -X0 + 1.5, bot - .1, Y0 + H + 2.1, foot - .5, 1.05], k: "metal", snd: "heavy", v: [5, 1e9], slow: .35, dmg: 1, lay: [1.75, 1.65], list: () => [G] };
  for (const x of px) for (const z of [-D + .1, foot]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, 2.2, .2), hid); m.position.set(x, 1, z); Object.assign(m.userData, { pad: .22, noBall: true, brk: B }); G.add(m) } }
// v558 (Martin 23.12., fotka chodníka k hospodárskemu domu): nízke tmavozelené stĺpiky, medzi nimi voľne prevesené svetlé lano (Martin: „nie retiazka, lano / špagát“).
// C: { p: [[e,n], …] stĺpiky po poradí, h výška } (apex.json chains[]). Všetko v dvoch sieťach; vozík zlomí stĺpik (obe susedné laná sa z neho uvoľnia) alebo lano zhodí či roztrhne (lib/breakall.js, lib/rope.js)
export function buildChain(THREE, C, pos, ground, o = {}) {
  const G = new THREE.Group(), fog = o.fog !== false, H = C.h || .8, O = pos(C.p[0][0], C.p[0][1], ground(...C.p[0])), hid = new THREE.MeshBasicMaterial({ visible: false }), V = (x, y, z) => new THREE.Vector3(x, y, z);
  G.name = "chain"; G.position.copy(O); let sd = 3571; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const join = (L, mat, ud) => { const P = [], N = [], I = [], U = []; for (const g of L) { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(b + i) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; Object.assign(m.userData, { noColl: true }, ud); G.add(m); return m };
  const box = g => { g.computeBoundingBox(); const b = g.boundingBox; return [b.min.x - .01, b.max.x + .01, b.min.y - .01, b.max.y + .01, b.min.z - .01, b.max.z + .01] };
  // stĺpiky – každý trochu inak naklonený, stojí na zemi; T = miesto uchytenia lana
  const PG = [], T = [], B = C.p.map(p => { const q = pos(p[0], p[1], ground(...p)).sub(O), g = new THREE.BoxGeometry(.075, H, .075); g.translate(0, H / 2 + .008, 0); const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - .5) * .24, r() * 1.5, (r() - .5) * .24)); M.setPosition(q); g.applyMatrix4(M); PG.push(g); T.push(V(0, H - .07, 0).applyMatrix4(M)); return { q, b: box(g) } });
  const CG = [], CB = [], CP = []; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], l = a.distanceTo(b), sag = Math.min(.34, .05 + l * (.045 + r() * .03)), K = []; for (let k = 0; k <= 12; k++) { const t = k / 12, c = a.clone().lerp(b, t); c.y -= sag * 4 * t * (1 - t); K.push(c) } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(K), 14, ROPE_R, 6), U = g.attributes.uv; for (let k = 0; k < U.count; k++) U.setXY(k, U.getY(k), U.getX(k) * l / .07); CG.push(g); CP.push(K); CB.push(box(g)) }
  const PM = join(PG, new THREE.MeshLambertMaterial({ fog, color: 0x2f5a48 })), CM = CG.length ? join(CG, ropeMat(THREE, fog), { noBall: true }) : null;
  // v565: lano sa neláme – z hotovej siete zmizne jeho úsek a ďalej padá ako ohybné lano (lib/rope.js)
  // chodník je kreslený ako pás o.lift nad terénom → lano na ňom musí ležať, nie pod ním (o.paths = chodníky z dát)
  const SG = []; for (const P of o.paths || []) for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i]; if (!C.p.some(q => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(q[0] - a[0] - x * t, q[1] - a[1] - y * t) < 8 })) continue; const A = pos(a[0], a[1], 0), D = pos(b[0], b[1], 0); SG.push([A.x, A.z, D.x - A.x, D.z - A.z, (P.w || 2.4) / 2 + .12]) }
  const over = (x, z) => { for (const [a, b, u, w, h] of SG) { const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * w) / (u * u + w * w || 1))); if (Math.hypot(x - a - u * t, z - b - w * t) < h) return o.lift || .15 } return 0 };
  const posts = B.map(({ b }) => ({ n: "stĺpik", o: G, b, k: "metal", snd: "post", v: [.6, .6], slow: .85, list: () => [PM] }));
  const chain = CB.map((b, i) => ({ n: "lano", o: G, b, k: "metal", v: [.4, .4], slow: .96, rope: { A: posts[i], B: posts[i + 1], mat: CM.material, over, pts: () => { G.updateWorldMatrix(true, false); const c = new THREE.CatmullRomCurve3(CP[i]); return c.getSpacedPoints(18).map(p => p.applyMatrix4(G.matrixWorld)) },
    hide: () => { const P = CM.geometry.attributes.position, n = CG[i].attributes.position.count; let s = 0; for (let k = 0; k < i; k++) s += CG[k].attributes.position.count; for (let k = s; k < s + n; k++) P.setXYZ(k, P.getX(s), P.getY(s), P.getZ(s)); P.needsUpdate = true } } }));
  posts.forEach((p, i) => { p.also = () => [chain[i - 1], chain[i]].filter(Boolean) });
  const cell = (w, h, d, c, ry, brk) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hid); m.position.copy(c); m.rotation.y = ry; Object.assign(m.userData, { noBall: true, brk }); G.add(m) };
  B.forEach(({ q, b }, i) => cell(.64, H, .64, V(q.x, q.y + H / 2, q.z), 0, posts[i]));
  chain.forEach((c, i) => { const a = T[i], b = T[i + 1], d = b.clone().sub(a), l = Math.hypot(d.x, d.z) - .5; if (l > .3) cell(l, .7, .3, V((a.x + b.x) / 2, (a.y + b.y) / 2 - .2, (a.z + b.z) / 2), -Math.atan2(d.z, d.x), c) });
  return G }
