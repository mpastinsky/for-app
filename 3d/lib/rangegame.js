// v630 (Martin 29.12.: „sprav možnosť si vyskúšať odpalisko, meníme palice, zobrazuje sa najdlhší úder a podobne“): tréning na driving range.
// 3d/?c=apex&range=1&t=N – pseudojamka bez greenu: každý úder z tej istej podložky, bez skóre, vozíka a trestných rán.
import { teeLine } from "./rangeset.js";
import { makeBasket } from "./rangebasket.js";

// podložka, z ktorej sa hrá, a cieľ (stred okna hry): m = [e, n] loptičky, g = bod v smere úderu
const MAT_OFF = 1.28;   // stred podložky pred osou koberca (rangeset.js MAT.off)
// v635 (Martin 29.12.: „umiestni golfistu na tú podložku a loptičku ku kraju“): hráč stojí na podložke, loptička je EDGE metrov od jej stredu na opačnom kraji.
// ballAt(smer) = poloha loptičky v hre (0,0 = pri smere rovno na lúku); keď sa hráč otáča, loptička sa posunie po podložke, aby na nej ostal stáť aj on.
export const EDGE = .56, ballAt = a => [EDGE * (Math.cos(a) - 1), -EDGE * Math.sin(a)];
export function rangeSpot(R) {
  const { at, L } = teeLine(R), k = R.play ?? Math.floor(R.mats * .4), q = at((k + .5) * L / R.mats, MAT_OFF); q.e += q.nn[1] * EDGE; q.n -= q.nn[0] * EDGE; const m = [q.e, q.n];
  // smer: terč na lúke 170–240 m ďaleko, ak je do 10° od kolmice na líniu; inak kolmo na líniu
  let g = [q.e + q.nn[0] * 200, q.n + q.nn[1] * 200], bd = 10;
  for (const t of R.targets || []) { const x = t[0] - q.e, y = t[1] - q.n, d = Math.hypot(x, y); if (d < 170 || d > 240) continue; const a = Math.acos((x * q.nn[0] + y * q.nn[1]) / d) * 180 / Math.PI; if (a < bd) { bd = a; g = [t[0], t[1]] } }
  // v635 (Martin 29.12.: „ak vozík nemám a až na odpalisku naň kliknem, daj ho na pravú časť – za prvú podložku“): miesto za krajnou pravou podložkou, pozdĺž línie
  const e0 = at(.5 * L / R.mats, -(R.teeW / 2 + 1.5)), e1 = at(L - .5 * L / R.mats, -(R.teeW / 2 + 1.5)), rt = p => (p.e - q.e) * q.nn[1] - (p.n - q.n) * q.nn[0], c = rt(e0) > rt(e1) ? e0 : e1, o = c === e0 ? e1 : e0, h = Math.sign((o.e - c.e) * c.nn[1] - (o.n - c.n) * c.nn[0]) || 1;
  return { m, g, cart: [c.e, c.n, Math.atan2(-c.nn[0] * h, c.nn[1] * h)] };   // [e, n, smer] v ENU, čelom pozdĺž podložiek
}

const f0 = d => String(Math.round(d));
export const uder = n => n === 1 ? "úder" : n > 1 && n < 5 ? "údery" : "úderov";

// evidencia úderov + panel; o = {THREE, scene, key, clubs, tee, g(x,y), quit(), onReset()}
export function makeRange(o) {
  const { THREE, scene, clubs, g } = o, K = "for.range." + o.key;
  let D = {}; try { D = JSON.parse(localStorage.getItem(K) || "null") || {} } catch (e) { }
  const BK = makeBasket(o);   // v633: košík s 36 loptičkami
  const save = () => { try { localStorage.setItem(K, JSON.stringify(D)) } catch (e) { } };
  const top = () => { let b = null; for (const c of clubs) { const d = D[c.k]; if (d && (!b || d.b > b.b)) b = { ...d, c } } return b };
  let last = null, n = 0;   // údery tejto návštevy
  // v631 (Martin 29.12.: „loptičky po odpálení tam nechávaj a nech interagujú spolu; ak to nespomalí hru, nechaj ich tam úplne“): odohrané loptičky
  // ostávajú ležať aj po návrate na range (uložené v zariadení, najviac MAX, potom miznú najstaršie). Všetky = jedno vykreslenie (InstancedMesh);
  // fyzika sa počíta len pre loptičky v pohybe, zrážky sa hľadajú v mriežke 1 m → pri ležiacich loptičkách nestojí nič.
  const MAX = 600, BR = .05, im = new THREE.InstancedMesh(new THREE.SphereGeometry(BR, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf7f7f3, roughness: .5 }), MAX), m4 = new THREE.Matrix4(); im.count = 0; im.frustumCulled = false; scene.add(im);
  const KB = "for.rangeb." + o.balls; let B = null, dirty = false; const GR = new Map(), AW = new Set(), ck = (x, y) => Math.floor(x) * 4096 + Math.floor(y);
  const put = b => { const k = ck(b.x, b.y); if (b.k === k) return; out(b); b.k = k; const L = GR.get(k); L ? L.push(b) : GR.set(k, [b]) }, out = b => { const L = GR.get(b.k); if (L) { L.splice(L.indexOf(b), 1); if (!L.length) GR.delete(b.k) } b.k = null };
  const show = b => { m4.makeTranslation(b.x, b.z, -b.y); im.setMatrixAt(b.i, m4); im.instanceMatrix.needsUpdate = true };
  const mk = (x, y) => { const b = { x, y, z: g(x, y) + BR, vx: 0, vy: 0, vz: 0, i: B.length, k: null }; if (B.length >= MAX) { const a = B[nx % MAX]; out(a); AW.delete(a); b.i = a.i } B[b.i] = b; nx++; put(b); show(b); im.count = B.length; return b };
  let nx = 0; const load = () => { if (B) return; B = []; try { const a = JSON.parse(localStorage.getItem(KB) || "[]"); for (let i = 0; i + 1 < a.length; i += 2) mk(a[i] / 100, a[i + 1] / 100) } catch (e) { } };
  const keep = () => { dirty = false; const a = [], n0 = B.length < MAX ? 0 : nx % MAX; for (let i = 0; i < B.length; i++) { const b = B[(n0 + i) % B.length]; if (!b.sp) a.push(Math.round(b.x * 100), Math.round(b.y * 100)) } try { localStorage.setItem(KB, JSON.stringify(a)) } catch (e) { } };
  const wipe = () => { B = []; nx = 0; GR.clear(); AW.clear(); im.count = 0; keep() };
  // zrážka dvoch rovnako ťažkých guľôčok: a letí z (ox,oy,oz) do a.x,a.y,a.z (stredy), b leží alebo sa kotúľa; e = pružnosť
  const E = .78, DD = 4 * BR * BR;
  function pair(a, b, ox, oy, oz) { const dx = a.x - ox, dy = a.y - oy, dz = a.z - oz, L2 = dx * dx + dy * dy + dz * dz, px = b.x - ox, py = b.y - oy, pz = b.z - oz;
    const p2 = px * px + py * py + pz * pz; let t = L2 > 0 ? (px * dx + py * dy + pz * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); const mx = px - dx * t, my = py - dy * t, mz = pz - dz * t, d2 = mx * mx + my * my + mz * mz; if (d2 >= DD) return false;
    if (p2 > DD && L2 > 0) t = Math.max(0, t - Math.sqrt((DD - d2) / L2)); else t = 0;   // miesto prvého dotyku
    let nxx = px - dx * t, ny = py - dy * t, nz = pz - dz * t, l = Math.hypot(nxx, ny, nz); if (l < 1e-6) { nxx = 1; ny = nz = 0; l = 1 } nxx /= l; ny /= l; nz /= l;
    const vn = (a.vx - b.vx) * nxx + (a.vy - b.vy) * ny + ((a.vz || 0) - b.vz) * nz; if (vn <= .02) return false; const j = (1 + E) / 2 * vn;
    a.x = ox + dx * t; a.y = oy + dy * t; a.z = oz + dz * t; a.vx -= j * nxx; a.vy -= j * ny; a.vz = (a.vz || 0) - j * nz; b.vx += j * nxx; b.vy += j * ny; b.vz += j * nz; if (b.vz < 0) b.vz *= -.3;   // smerom do zeme sa ležiaca loptička odrazí
    if (!AW.has(b)) { b.s = 0; AW.add(b) } if (vn > .4 && o.sound) o.sound(vn); return true }
  const near = (x0, y0, x1, y1, f) => { const a0 = Math.floor(Math.min(x0, x1) - .11), a1 = Math.floor(Math.max(x0, x1) + .11), b0 = Math.floor(Math.min(y0, y1) - .11), b1 = Math.floor(Math.max(y0, y1) + .11);
    for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const L = GR.get(i * 4096 + j); if (L) for (const b of L.slice()) if (f(b)) return true } return false };
  // odpálená loptička S (stred S.z = zem + o.R): len tesne nad zemou
  const T = {}; function hit(S, ox, oy, oz) { if (BK.hit(S, ox, oy, o.R)) { S.knk = 1; spill(); if (o.crash) o.crash() } if (!B || !B.length || S.mode === "fly" && S.z - o.R - g(S.x, S.y) > .6) return; const q = o.R - BR;
    T.x = S.x; T.y = S.y; T.z = S.z - q; T.vx = S.vx; T.vy = S.vy; T.vz = S.mode === "fly" ? S.vz : 0;
    if (near(ox, oy, S.x, S.y, b => pair(T, b, ox, oy, oz - q))) { S.x = T.x; S.y = T.y; S.vx = T.vx; S.vy = T.vy; if (S.mode === "fly") { S.z = T.z + q; S.vz = T.vz } } }
  function tick(dt) { load(); if (!AW.size) { if (dirty) keep(); return } dirty = true; const N = 3, h = Math.min(dt, .05) / N;
    for (const b of [...AW]) { b.s += dt; for (let i = 0; i < N; i++) { const ox = b.x, oy = b.y, oz = b.z; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; let gz = g(b.x, b.y) + BR;
        if (b.z > gz + .004) b.vz -= 9.81 * h; else { b.z = gz; const gx = (g(b.x + .3, b.y) - g(b.x - .3, b.y)) / .6, gy = (g(b.x, b.y + .3) - g(b.x, b.y - .3)) / .6, vs = gx * b.vx + gy * b.vy, rv = b.vz - vs;   // rv = zvislá rýchlosť voči svahu
          if (rv < -.7) b.vz = vs - rv * .32; else if (rv < .35) { const sp = Math.hypot(b.vx, b.vy), F = 2.3, sl = 6.97 * Math.hypot(gx, gy);   // na zemi: valivý odpor trávy + sklon
            if (sp < F * h + .03 && sl < F || b.s > 20) { b.vx = b.vy = b.vz = 0; AW.delete(b); break } b.vx -= (6.97 * gx + (sp ? F * b.vx / sp : 0)) * h; b.vy -= (6.97 * gy + (sp ? F * b.vy / sp : 0)) * h; b.vz = gx * b.vx + gy * b.vy } }
        near(ox, oy, b.x, b.y, c => c !== b && pair(b, c, ox, oy, oz)) } put(b); show(b) } }
  // v634: vozík tlačí a odráža loptičky na lúke. P = {e, n, th, v, hL, hW}
  function cart(P) { load(); if (P.up > .4) return; const c = Math.cos(P.th), s = Math.sin(P.th), hl = P.hL + .1, hw = P.hW + BR, r = Math.hypot(hl, hw);
    near(P.e - r, P.n - r, P.e + r, P.n + r, b => { const rx = b.x - P.e, ry = b.y - P.n, a = rx * c + ry * s, q = ry * c - rx * s, da = hl - Math.abs(a), dq = hw - Math.abs(q); if (da <= 0 || dq <= 0 || b.z - g(b.x, b.y) > .7) return false;
      const w = P.w || 0, vx = P.v * c - w * ry, vy = P.v * s + w * rx, f = da < dq, sg = Math.sign(f ? a : q) || 1, nx = f ? c * sg : -s * sg, ny = f ? s * sg : c * sg, m = f ? da : dq; b.x += nx * m; b.y += ny * m;
      const vn = (vx - b.vx) * nx + (vy - b.vy) * ny; if (vn > 0) { b.vx += 1.5 * vn * nx; b.vy += 1.5 * vn * ny; if (vn > 3) b.vz = Math.min(3, vn * .15) } b.s = 0; AW.add(b); put(b); return false }) }
  // prevrátený košík: loptičky sa rozkotúľajú po zemi
  function spill() { load(); for (const p of BK.dump()) { const b = mk(p[0], p[1]); b.z = Math.max(b.z, p[2]); b.vx = p[3]; b.vy = p[4]; b.vz = p[5]; b.s = 0; b.sp = 1; AW.add(b) } dirty = true }
  // nový košík: vysypané loptičky sa pozbierajú (odohrané na lúke ostávajú)
  function fix() { if (!BK.fix()) return false; for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; if (!b.sp) continue; out(b); AW.delete(b); const q = B.pop(); if (q !== b) { B[i] = q; q.i = i; show(q) } } nx = B.length; im.count = B.length; dirty = true; return true }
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
    last = { k, d, c, n: clubs.find(q => q.k === k).n }; save(); load(); mk(x, y); dirty = true;
    return { rec: rec && !first, all: !!t0 && d > t0.b } }
  const head = k => { const e = D[k], t = top(); return `<span>🧺 <b>${BK.left}</b></span>` + `<span>${e ? "★ <b>" + f0(e.b) + " m</b>" : "Zatiaľ bez úderu"}</span>` + (last ? `<span>posledný ${f0(last.d)} m${last.k !== k ? " (" + last.n + ")" : ""}</span>` : "") + (t && t.c.k !== k ? `<span>najdlhší ${f0(t.b)} m (${t.c.n})</span>` : "") };
  let ov = null; const close = () => { if (ov) { ov.remove(); ov = null } };
  function table() { close(); const t = top(), N = clubs.reduce((a, c) => a + (D[c.k] ? D[c.k].n : 0), 0); ov = document.createElement("div"); ov.id = "rng-ov";
    ov.innerHTML = `<style>#rng-ov{position:fixed;inset:0;z-index:40;background:rgba(8,20,14,.55);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font-family:var(--font)}
#rng-ov .c{background:#f3f4ea;color:#14211a;border-radius:16px;width:min(420px,100%);max-height:100%;overflow:auto;padding:16px 14px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.45);box-sizing:border-box}
#rng-ov h2{margin:0;font-size:1.4rem}#rng-ov p{margin:4px 0 10px;color:#4d5a54;font-size:.9rem}#rng-ov p b{color:#0f6b4a;font-size:1.25rem}
#rng-ov table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;font-size:.9rem;font-variant-numeric:tabular-nums}#rng-ov th{font-size:.74rem;color:#5d6b64;font-weight:600}#rng-ov td,#rng-ov th{padding:7px 4px;border-top:1px solid #e3e8e0;text-align:right}#rng-ov td:first-child,#rng-ov th:first-child{text-align:left;padding-left:8px;font-weight:700}#rng-ov td:last-child,#rng-ov th:last-child{padding-right:8px}#rng-ov tr.t td{background:#fff6d6}
#rng-ov .b{display:flex;gap:8px;margin-top:12px}#rng-ov button{flex:1;min-height:46px;border:0;border-radius:12px;font:700 .92rem var(--font);background:#e2e7e0;color:#14211a}#rng-ov button.g{background:#0f6b4a;color:#fff}</style>
<div class="c"><h2>Driving range</h2><p>${t ? `Najdlhší úder <b>${f0(t.b)} m</b> · ${t.c.n}<br>${N} ${uder(N)} spolu` : "Zatiaľ žiadny úder"}</p>
<table><tr><th>Palica</th><th>Najdlhší</th><th>Dolet</th><th>Priemer</th><th>Údery</th></tr>${clubs.map(c => { const d = D[c.k]; return `<tr${t && t.c.k === c.k ? ' class="t"' : ""}><td>${c.n}</td>` + (d ? `<td>${f0(d.b)} m</td><td>${f0(d.c)} m</td><td>${f0(d.s / d.n)} m</td><td>${d.n}</td>` : "<td>–</td><td>–</td><td>–</td><td>–</td>") + "</tr>" }).join("")}</table>
<div class="b"><button data-a="0">Vynulovať údery</button><button data-a="l">Pozbierať loptičky${B && B.length ? " (" + B.length + ")" : ""}</button></div><div class="b" style="margin-top:8px"><button data-a="q">Ukončiť</button><button class="g" data-a="x">Pokračovať</button></div></div>`;
    let sure = 0; ov.addEventListener("click", e => { e.stopPropagation(); if (e.target === ov) return close(); const b = e.target.closest("button"); if (!b) return; if (b.dataset.a === "x") close(); else if (b.dataset.a === "q") o.quit(); else if (b.dataset.a === "l") { wipe(); b.textContent = "Pozbierané ✓" }
      else if (!sure) { sure = 1; b.textContent = "Naozaj?" } else { D = {}; last = null; n = 0; save(); mark.visible = false; o.onReset(); table() } });
    document.body.appendChild(ov) }
  return { basket: BK, cart, spill, fix, add, hit, tick, get balls() { return B }, mk, head, table, close, showMark, get open() { return !!ov }, get data() { return D } };
}
