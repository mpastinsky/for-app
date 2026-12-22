// v524 (Martin 22.12., fotky): betónový plot pozdĺž státí pri kaštieli s reklamnými panelmi v zelených rámoch (apex.json fences[]).
// F: { p: [[e,n],[e,n]] – priamka, panely sú na pravej strane v smere p[0] → p[1]; h výška múru; pw, ph rozmer panela; gap medzera;
//      ads: [{ bg, fg, t } | { img: "cesta.jpg" }] – striedajú sa po paneloch; skutočná reklama = stačí vymeniť položku za { img } }
// Všetko je v otočenej skupine (x = pozdĺž plota), takže kolízny kváder vozíka (lib/cart.js) sedí presne. pos(e,n,h) -> Vector3, ground(e,n) -> výška
const ADS = [{ bg: "#f1f2ee", fg: "#1f4f86", t: "MIESTO PRE VAŠU REKLAMU" }, { bg: "#1d3557", fg: "#ffffff", t: "MIESTO PRE VAŠU REKLAMU" }, { bg: "#dfe9ee", fg: "#2f5d50", t: "" }, { bg: "#23262b", fg: "#e9e9e6", t: "MIESTO PRE VAŠU REKLAMU" }];
function adTex(THREE, A, ratio) {
  if (A.img) { const t = new THREE.TextureLoader().load(A.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
  const W = 1024, H = Math.round(W / ratio), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  g.fillStyle = A.bg; g.fillRect(0, 0, W, H); g.fillStyle = A.fg; g.globalAlpha = .1; g.beginPath(); g.moveTo(W * .62, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * .4, H); g.fill(); g.globalAlpha = 1;
  if (A.t) { g.textAlign = "center"; g.textBaseline = "middle"; let s = 74; do g.font = `700 ${s -= 2}px Arial, sans-serif`; while (g.measureText(A.t).width > W * .86); g.fillText(A.t, W / 2, H / 2) }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function wallTex(THREE) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); let sd = 977; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#b3aea3"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? "rgba(70,66,58,.12)" : "rgba(255,255,255,.12)"; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4) }
  for (let i = 0; i < 14; i++) { const x = r() * 256; g.fillStyle = "rgba(60,58,50,.10)"; g.fillRect(x, 0, 2 + r() * 9, 60 + r() * 150) }   // zatekanie
  g.fillStyle = "rgba(60,58,50,.22)"; g.fillRect(0, 226, 256, 30);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }
export function buildFence(THREE, F, pos, ground, o = {}) {
  const [A, B] = F.p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), at = s => [A[0] + (B[0] - A[0]) * s / L, A[1] + (B[1] - A[1]) * s / L], h0 = ground(...A), dh = s => ground(...at(Math.max(0, Math.min(L, s)))) - h0;
  const G = new THREE.Group(), O = pos(A[0], A[1], h0), X = pos(B[0], B[1], h0).sub(O).normalize(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3().crossVectors(X, Y);
  G.position.copy(O); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); G.name = "fence";
  const fog = o.fog !== false, H = F.h || 2.2, pw = F.pw || 5.1, ph = F.ph || 2.1, gap = F.gap || .22, N = Math.floor((L - .3) / (pw + gap)), st = (L - N * (pw + gap)) / 2;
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
  for (let k = 0; k <= K; k++) { const x = Math.max(.1, Math.min(L - .1, L * k / K)); box(PO, x - .1, x + .1, -.13, .1, -.3, H + .06) }
  const fr = .1; for (let k = 0; k < N; k++) { const x0 = st + k * (pw + gap) + gap / 2, x1 = x0 + pw, y0 = .4, y1 = y0 + ph, a = dh(x0), b = dh(x1);
    box(FR, x0, x1, .1, .2, y1 - fr, y1); box(FR, x0, x1, .1, .2, y0, y0 + fr); box(FR, x0, x0 + fr, .1, .2, y0 + fr, y1 - fr); box(FR, x1 - fr, x1, .1, .2, y0 + fr, y1 - fr);
    if (y1 > H) quad(FR, [[x1, b + y0, .1], [x0, a + y0, .1], [x0, a + y1, .1], [x1, b + y1, .1]]);   // chrbát panela nad múrom
    quad(AQ[k % AD.length], [[x0 + fr, a + y0 + fr, .17], [x1 - fr, b + y0 + fr, .17], [x1 - fr, b + y1 - fr, .17], [x0 + fr, a + y1 - fr, .17]]) }
  mesh(WL, { map: wallTex(THREE) }, { pad: .15 }); mesh(PO, { color: 0xa39e93 }, { noColl: true, noBall: true }); mesh(FR, { color: 0x1f6b3f }, { noColl: true, noBall: true });
  AQ.forEach((Q, i) => mesh(Q, { map: adTex(THREE, AD[i], (pw - 2 * fr) / (ph - 2 * fr)) }, { noColl: true, noBall: true }));
  return G;
}
