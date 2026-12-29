// v630 (Martin 29.12.: „sprav možnosť si vyskúšať odpalisko, meníme palice, zobrazuje sa najdlhší úder a podobne“): tréning na driving range.
// 3d/?c=apex&range=1&t=N – pseudojamka bez greenu: každý úder z tej istej podložky, bez skóre, vozíka a trestných rán.
import { teeLine } from "./rangeset.js";

// podložka, z ktorej sa hrá, a cieľ (stred okna hry): m = [e, n] loptičky, g = bod v smere úderu
const MAT_OFF = 1.28;   // stred podložky pred osou koberca (rangeset.js MAT.off)
export function rangeSpot(R) {
  const { at, L } = teeLine(R), k = R.play ?? Math.floor(R.mats * .4), q = at((k + .5) * L / R.mats, MAT_OFF), m = [q.e, q.n];
  // smer: terč na lúke 170–240 m ďaleko, ak je do 10° od kolmice na líniu; inak kolmo na líniu
  let g = [q.e + q.nn[0] * 200, q.n + q.nn[1] * 200], bd = 10;
  for (const t of R.targets || []) { const x = t[0] - q.e, y = t[1] - q.n, d = Math.hypot(x, y); if (d < 170 || d > 240) continue; const a = Math.acos((x * q.nn[0] + y * q.nn[1]) / d) * 180 / Math.PI; if (a < bd) { bd = a; g = [t[0], t[1]] } }
  return { m, g };
}

const f0 = d => String(Math.round(d));
export const uder = n => n === 1 ? "úder" : n > 1 && n < 5 ? "údery" : "úderov";

// evidencia úderov + panel; o = {THREE, scene, key, clubs, tee, g(x,y), quit(), onReset()}
export function makeRange(o) {
  const { THREE, scene, clubs, g } = o, K = "for.range." + o.key;
  let D = {}; try { D = JSON.parse(localStorage.getItem(K) || "null") || {} } catch (e) { }
  const save = () => { try { localStorage.setItem(K, JSON.stringify(D)) } catch (e) { } };
  const top = () => { let b = null; for (const c of clubs) { const d = D[c.k]; if (d && (!b || d.b > b.b)) b = { ...d, c } } return b };
  let last = null, n = 0;   // údery tejto návštevy
  // odohrané loptičky ostávajú ležať na lúke (posledných 60)
  const MAX = 60, im = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf7f7f3, roughness: .5 }), MAX), m4 = new THREE.Matrix4(); im.count = 0; im.frustumCulled = false; scene.add(im);
  // značka najdlhšieho úderu vybranej palice: tyčka so štítkom
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 80; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, fog: false, sizeAttenuation: false })); lab.center.set(1.05, 0); lab.scale.set(.115, .036, 1); lab.renderOrder = 20;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 6).translate(0, 1.2, 0), new THREE.MeshLambertMaterial({ color: 0xffd23f })); lab.position.y = 2.4;
  const mark = new THREE.Group(); mark.add(pole, lab); mark.visible = false; scene.add(mark);
  function showMark(k) { const d = D[k]; mark.visible = !!(d && d.p); if (!mark.visible) return;
    mark.position.set(d.p[0], g(d.p[0], d.p[1]), -d.p[1]); const x = cv.getContext("2d"); x.clearRect(0, 0, 256, 80); x.fillStyle = "rgba(15,61,43,.92)"; x.beginPath(); x.roundRect(4, 4, 248, 64, 18); x.fill();
    x.fillStyle = "#ffd23f"; x.font = "800 42px system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("★ " + f0(d.b) + " m", 128, 38); tx.needsUpdate = true }
  // úder: k = palica, d = celková dĺžka, c = dolet, x,y = kde ostala ležať; vráti, či je to rekord palice / celkovo
  function add(k, d, c, x, y) {
    const t0 = top(), e = D[k] || (D[k] = { b: 0, c: 0, n: 0, s: 0 }), rec = d > e.b, first = !e.n; n++; e.n++; e.s += d;
    if (rec) { e.b = +d.toFixed(1); e.p = [+x.toFixed(2), +y.toFixed(2)] } if (c > e.c) e.c = +c.toFixed(1);
    last = { k, d, c, n: clubs.find(q => q.k === k).n }; save(); m4.makeTranslation(x, g(x, y) + .05, -y); im.setMatrixAt((n - 1) % MAX, m4); im.count = Math.min(MAX, n); im.instanceMatrix.needsUpdate = true;
    return { rec: rec && !first, all: !!t0 && d > t0.b } }
  const head = k => { const e = D[k], t = top(); return `<span>${e ? "★ <b>" + f0(e.b) + " m</b>" : "Zatiaľ bez úderu"}</span>` + (last ? `<span>posledný ${f0(last.d)} m${last.k !== k ? " (" + last.n + ")" : ""}</span>` : "") + (t && t.c.k !== k ? `<span>najdlhší ${f0(t.b)} m (${t.c.n})</span>` : "") };
  let ov = null; const close = () => { if (ov) { ov.remove(); ov = null } };
  function table() { close(); const t = top(), N = clubs.reduce((a, c) => a + (D[c.k] ? D[c.k].n : 0), 0); ov = document.createElement("div"); ov.id = "rng-ov";
    ov.innerHTML = `<style>#rng-ov{position:fixed;inset:0;z-index:40;background:rgba(8,20,14,.55);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font-family:var(--font)}
#rng-ov .c{background:#f3f4ea;color:#14211a;border-radius:16px;width:min(420px,100%);max-height:100%;overflow:auto;padding:16px 14px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.45);box-sizing:border-box}
#rng-ov h2{margin:0;font-size:1.4rem}#rng-ov p{margin:4px 0 10px;color:#4d5a54;font-size:.9rem}#rng-ov p b{color:#0f6b4a;font-size:1.25rem}
#rng-ov table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;font-size:.9rem;font-variant-numeric:tabular-nums}#rng-ov th{font-size:.74rem;color:#5d6b64;font-weight:600}#rng-ov td,#rng-ov th{padding:7px 4px;border-top:1px solid #e3e8e0;text-align:right}#rng-ov td:first-child,#rng-ov th:first-child{text-align:left;padding-left:8px;font-weight:700}#rng-ov td:last-child,#rng-ov th:last-child{padding-right:8px}#rng-ov tr.t td{background:#fff6d6}
#rng-ov .b{display:flex;gap:8px;margin-top:12px}#rng-ov button{flex:1;min-height:46px;border:0;border-radius:12px;font:700 .92rem var(--font);background:#e2e7e0;color:#14211a}#rng-ov button.g{background:#0f6b4a;color:#fff}</style>
<div class="c"><h2>Driving range</h2><p>${t ? `Najdlhší úder <b>${f0(t.b)} m</b> · ${t.c.n}<br>${N} ${uder(N)} spolu` : "Zatiaľ žiadny úder"}</p>
<table><tr><th>Palica</th><th>Najdlhší</th><th>Dolet</th><th>Priemer</th><th>Údery</th></tr>${clubs.map(c => { const d = D[c.k]; return `<tr${t && t.c.k === c.k ? ' class="t"' : ""}><td>${c.n}</td>` + (d ? `<td>${f0(d.b)} m</td><td>${f0(d.c)} m</td><td>${f0(d.s / d.n)} m</td><td>${d.n}</td>` : "<td>–</td><td>–</td><td>–</td><td>–</td>") + "</tr>" }).join("")}</table>
<div class="b"><button data-a="0">Vynulovať</button><button data-a="q">Ukončiť</button><button class="g" data-a="x">Pokračovať</button></div></div>`;
    let sure = 0; ov.addEventListener("click", e => { e.stopPropagation(); if (e.target === ov) return close(); const b = e.target.closest("button"); if (!b) return; if (b.dataset.a === "x") close(); else if (b.dataset.a === "q") o.quit();
      else if (!sure) { sure = 1; b.textContent = "Naozaj?" } else { D = {}; last = null; n = 0; im.count = 0; save(); mark.visible = false; o.onReset(); table() } });
    document.body.appendChild(ov) }
  return { add, head, table, close, showMark, get open() { return !!ov }, get data() { return D } };
}
