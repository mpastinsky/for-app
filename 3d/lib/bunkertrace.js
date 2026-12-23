// v533 (Martin 23.12.: „pohrabať bunker po sebe, inak v stope ostane loptička ďalšieho“): stopy v piesku po údere z bunkra.
// Stopa = šľapaje od kraja bunkra k loptičke, postoj hráča a vyrytá jama po údere. Kým ju hráč nepohrabe, loptička, ktorá v piesku
// zastaví pri niektorej priehlbine, do nej skĺzne (hit) a leží hlbšie. Hrabanie (rake) stopy plynule zahladí a ostanú po ňom ryhy hrablí.
// Súradnice: miestne súradnice jamky (x vpravo, y dopredu); svet three = (x, výška, −y).
const STEP = .36, MAXW = 7, MAXT = 12;
const inP = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] };
// textúra stôp: ľavá polovica = šľapaj, pravá = jama po údere (hore = smer kroku / úderu)
function texMarks() {
  const [c, x] = cv(256, 256);
  const sole = (dx, dy, st, w) => { x.beginPath(); x.ellipse(64 + dx, 84 + dy, 31, 54, 0, 0, 7); x.ellipse(64 + dx, 192 + dy, 25, 34, 0, 0, 7); if (w) { x.lineWidth = w; x.strokeStyle = st; x.stroke() } else { x.fillStyle = st; x.fill() } };
  sole(0, 0, "rgba(255,248,226,.38)", 10); sole(0, 0, "rgba(96,72,40,.72)"); x.fillStyle = "rgba(104,80,46,.5)"; x.fillRect(46, 130, 36, 36);
  x.save(); x.beginPath(); x.ellipse(64, 84, 31, 54, 0, 0, 7); x.ellipse(64, 192, 25, 34, 0, 0, 7); x.clip(); x.strokeStyle = "rgba(70,52,28,.4)"; x.lineWidth = 5; for (let y = 34; y < 230; y += 17) { x.beginPath(); x.moveTo(24, y); x.lineTo(104, y); x.stroke() } x.restore();
  x.save(); x.translate(192, 128); x.scale(.5, 1); const g = x.createRadialGradient(0, 18, 0, 0, 0, 122);
  g.addColorStop(0, "rgba(88,66,36,.78)"); g.addColorStop(.42, "rgba(112,88,52,.6)"); g.addColorStop(.56, "rgba(150,124,84,.35)"); g.addColorStop(.68, "rgba(255,248,226,.55)"); g.addColorStop(1, "rgba(250,238,208,0)");
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.fill(); x.restore(); return c;
}
// textúra po hrabaní: ľavá polovica = pás (ryhy pozdĺž chôdze), pravá = oválna plocha okolo miesta úderu
function texRake() {
  const [c, x] = cv(256, 128), ln = (x0, x1) => { for (let i = x0 + 5; i < x1; i += 8) { x.fillStyle = "rgba(96,72,40,.42)"; x.fillRect(i, 0, 3, 128); x.fillStyle = "rgba(255,250,232,.24)"; x.fillRect(i + 3, 0, 3, 128) } };
  ln(0, 126); ln(130, 256); x.globalCompositeOperation = "destination-in";
  const [m, y] = cv(256, 128), g = y.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.2, "#000"); g.addColorStop(.8, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
  y.fillStyle = g; y.fillRect(0, 0, 126, 128); const r = y.createRadialGradient(193, 64, 30, 193, 64, 62); r.addColorStop(0, "#000"); r.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = r; y.fillRect(130, 0, 126, 128);
  x.drawImage(m, 0, 0); return c;
}
export function makeTraces({ THREE, scene, gS, bunkers }) {
  const L = []; let id = 0, tM = null, tR = null;
  const mat = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 });
  // štvoruholníky položené na piesok: [stred x, y, smer (dx, dy), pol. šírka, pol. dĺžka, u0, u1]; rohy majú výšku terénu, takže sedia aj na svahu bunkra
  function quads(Q, tex, order) {
    const P = [], U = [], I = [];
    for (const [x, y, dx, dy, w, l, u0, u1] of Q) { const k = P.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = x + dy * a * w + dx * b * l, py = y - dx * a * w + dy * b * l; P.push(px, gS(px, py) + .004, -py); U.push(a < 0 ? u0 : u1, b < 0 ? 0 : 1) }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, mat(tex)); m.renderOrder = order; scene.add(m); return m;
  }
  const drop = t => { for (const m of [t.m, t.r]) if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose() } };
  // hráč (owner) hral z piesku na mieste x, y v smere aim
  function add(x, y, aim, owner) {
    const B = bunkers.find(P => inP(x, y, P)); if (!B) return null;
    const ax = Math.sin(aim), ay = Math.cos(aim), sx = x - ay * .55, sy = y + ax * .55;   // stred postoja: vľavo od loptičky (pravák)
    // vstup: blízky kraj bunkra, radšej nie zo strany, kam sa hrá (tam býva vysoká hrana)
    let E = null, bd = 1e9; B.forEach((p, i) => { const q = B[(i + 1) % B.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .5));
      for (let k = 0; k < n; k++) { const ex = p[0] + (q[0] - p[0]) * k / n - sx, ey = p[1] + (q[1] - p[1]) * k / n - sy, d = Math.hypot(ex, ey), c = d * (1.2 + (ex * ax + ey * ay) / (d || 1)); if (c < bd) { bd = c; E = [ex, ey, d] } } });
    const d = Math.max(.01, E[2]), ux = -E[0] / d, uy = -E[1] / d, W = Math.min(d, MAXW), Q = [], K = [], pits = [];   // u = smer chôdze ku loptičke
    const pit = (px, py, r, f) => { if (inP(px, py, B)) { pits.push({ x: px, y: py, r, f }); return true } return false };
    for (let s = W - .15, i = 0; s > .35; s -= STEP, i++) { const o = i % 2 ? .11 : -.11, px = sx - ux * s + uy * o, py = sy - uy * s - ux * o; if (pit(px, py, .5, .75)) Q.push([px, py, ux, uy, .065, .155, 0, .5]);
      const cx = sx - ux * s, cy = sy - uy * s; if (inP(cx - ux * STEP / 2, cy - uy * STEP / 2, B)) K.push([cx, cy, ux, uy, .36, STEP / 2, 0, .492]) }
    for (const o of [-.22, .22]) { const px = sx + ax * o, py = sy + ay * o; if (pit(px, py, .5, .75)) Q.push([px, py, ay, -ax, .07, .165, 0, .5]) }
    pit(x + ax * .06, y + ay * .06, .7, .85); Q.push([x + ax * .08, y + ay * .08, ax, ay, .17, .3, .5, 1]);
    K.push([x - ay * .25, y + ax * .25, ax, ay, .85, .75, .508, 1]);
    tM = tM || new THREE.CanvasTexture(texMarks()); tR = tR || new THREE.CanvasTexture(texRake()); tM.anisotropy = tR.anisotropy = 4;
    if (L.length >= MAXT) drop(L.shift());
    const t = { id: ++id, owner, B, pits, p: 0, K, m: quads(Q, tM, 4), r: null }; L.push(t); return t;
  }
  // skĺzne loptička zastavená na x, y do stopy? → { x, y, f: hĺbka zaborenia, owner }
  function hit(x, y) { let b = null, bd = 1e9; for (const t of L) if (t.p < 1) for (const q of t.pits) { const d = Math.hypot(q.x - x, q.y - y); if (d < q.r && d < bd) { bd = d; b = { x: q.x, y: q.y, f: q.f, owner: t.owner } } } return b }
  const open = o => L.find(t => t.owner === o && t.p < 1) || null;   // najstaršia nepohrabaná stopa hráča
  // hrabanie: p = koľko je hotové (0–1, len dopredu); true = práve dohrabané
  // hráč hrabe naraz všetky svoje stopy v tom istom bunkri (keď sa von dostal až na viackrát)
  function rake(k, p) { const t = L.find(q => q.id === k); if (!t || t.p >= 1 || !(p > t.p)) return false; p = Math.min(1, p);
    for (const q of L) if (q.owner === t.owner && q.B === t.B && q.p < p) { q.p = p; if (!q.r) q.r = quads(q.K, tR, 3); q.r.material.opacity = p; q.m.material.opacity = 1 - p; q.m.visible = p < 1 }
    return p >= 1 }
  return { L, add, hit, open, rake, own(k) { const t = L.find(q => q.id === k); return t ? t.owner : null }, reown(a, b) { for (const t of L) if (t.owner === a) t.owner = b } };
}
