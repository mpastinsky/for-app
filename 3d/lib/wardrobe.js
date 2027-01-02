// v665 (Martin 30.12.: „aby si hráč mohol modifikovať svoju postavu sám už pred výberom čísla jamky či vozíka … nohavice, tričká, okuliare, tvár, topánky, hodinky, niečo ako v Simse“)
// Obrazovka „Moja postava“: postava sa dá otáčať prstom, dole skupiny a možnosti (zoznam je v looks.js menu()). Rovnaká v prehľade ihriska, v hre jamky aj na mobilnom ovládači TV.
// Uloženie v zariadení: for.golfer = m/f, for.look.m a for.look.f = kód podoby (každé pohlavie má vlastný). Vlastný malý WebGL obraz sa po zatvorení hneď uvoľní (pamäť iPhone).
import { loadGolfer, makeGolfer, golferOf, ownLook } from "./golfer.js";
import { TFONT, needFont } from "./textfont.js";
import { CLUBN } from "./brand.js";
import { liveFace } from "./liveface.js";
import { stance, HOLDS, snap, change } from "./stance.js";
import { menu, pack, unpack, dress, cleanTxt, badTxt } from "./looks.js";
const LS = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch (e) {} };
export const seen = () => { try { return !!localStorage.getItem("for.look.seen") } catch (e) { return true } };
// [výška stredu, výška záberu, uhol (rad)] pre skupiny; hodinky majú stred na zápästí
const VIEW = { all: [.9, 2.55, .35], body: [.9, 2.55, .35], shirt: [1.32, .95, .35], logo: [1.56, .86, .3], legs: [.62, 1.35, .4], belt: [1.06, .52, .2], shoe: [.12, .52, .75], glass: [1.72, .42, .3], face: [1.72, .42, .3], hair: [1.71, .62, .75], beard: [1.69, .4, .4], ear: [1.72, .4, 1.1], cap: [1.75, .48, .4], capt: [1.77, .42, .2], watch: [0, .36, 1.15], glove: [0, .42, .5] };
const CSS = `#wdr{position:fixed;inset:0;z-index:900;display:flex;flex-direction:column;background:#101e2b linear-gradient(#2c5072,#1d3a4a 48%,#122a2a);color:#fff;font-family:Figtree,system-ui,-apple-system,"Segoe UI",sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#wdr *{box-sizing:border-box}#wdr button{font-family:inherit;-webkit-appearance:none;appearance:none;border:0;margin:0;cursor:pointer;color:inherit;touch-action:manipulation}
#wdr .st{position:relative;flex:1 1 auto;min-height:0;overflow:hidden}#wdr canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#wdr .hd{position:absolute;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 12px);display:flex;align-items:center;gap:10px;pointer-events:none}#wdr .hd b{flex:1;font-size:1.3rem;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.35)}
#wdr .ib{pointer-events:auto;width:44px;height:44px;border-radius:14px;background:rgba(13,26,38,.66);display:flex;align-items:center;justify-content:center;padding:0}#wdr .ib svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#wdr .sx{position:absolute;left:16px;bottom:12px;display:flex;background:rgba(13,26,38,.66);border-radius:16px;padding:4px}#wdr .sx button{padding:9px 15px;border-radius:12px;background:none;font-size:.95rem;font-weight:700}#wdr .sx .on{background:#fff;color:#0d1a26}
#wdr .rn{position:absolute;right:16px;bottom:12px;display:flex;gap:8px}#wdr .zm{position:absolute;right:16px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px}#wdr .zm .ib:disabled{opacity:.4;cursor:default}#wdr .tx{display:flex;gap:9px;margin-bottom:6px}#wdr .tx input{flex:1 1 auto;min-width:0;height:48px;border-radius:14px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font:700 1.1rem Figtree,system-ui,sans-serif;padding:0 14px;outline:0;-webkit-user-select:text;user-select:text}#wdr .tx input:focus{border-color:#fff}#wdr .tx input.er{border-color:#ff8f7d}#wdr .tx input::placeholder{color:rgba(255,255,255,.5)}#wdr .tx .t{padding:0 16px;border-radius:14px;background:rgba(255,255,255,.12);font-size:.95rem;font-weight:700}#wdr .op p.nt{margin:0 0 12px;font-weight:500}
#wdr .ld{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-weight:600;opacity:.85}
#wdr .pn{flex:0 0 auto;display:flex;flex-direction:column;min-height:0;background:rgba(10,21,32,.72);border-radius:26px 26px 0 0;padding:12px 0 calc(env(safe-area-inset-bottom,0px) + 12px)}
#wdr .gr{display:flex;margin:0 14px 10px;padding:4px;border-radius:16px;background:rgba(255,255,255,.1);flex:0 0 auto}#wdr .gr button{flex:1 1 0;padding:9px 4px;border-radius:12px;background:none;font-size:1rem;font-weight:800}#wdr .gr .on{background:#fff;color:#0d1a26}
#wdr .tb{position:relative;display:flex;gap:2px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none;flex:0 0 auto}#wdr .tb::-webkit-scrollbar{display:none}#wdr .tb button{flex:0 0 auto;padding:9px 12px;border-radius:14px;background:none;opacity:.75;font-size:.95rem;font-weight:700;white-space:nowrap}#wdr .tb .on{background:rgba(255,255,255,.2);opacity:1}
#wdr .op{height:196px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 16px}#wdr .op p{margin:8px 0 8px;font-size:.9rem;font-weight:600;opacity:.8}#wdr .rw{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:12px}
#wdr .rw .c{width:42px;height:42px;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.35);position:relative}#wdr .rw .c.on{box-shadow:0 0 0 3px #101e2b,0 0 0 6px #fff}#wdr .rw .t{padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.12);font-size:.95rem;font-weight:600}#wdr .rw .t.on{background:#fff;color:#0d1a26}
#wdr .ok{flex:0 0 auto;margin:10px 16px 0!important;min-height:56px;border-radius:20px;background:#fff;color:#0d1a26!important;font-size:1.1rem;font-weight:800}#wdr button:focus-visible{outline:3px solid #ffb52e;outline-offset:2px}
@media (max-height:700px){#wdr .op{height:164px}#wdr .gr{margin-bottom:6px}#wdr .tb{padding-bottom:6px}#wdr .pn{padding-top:10px}}
/* na výšku: farby (a v častiach s viac ako dvoma riadkami aj typy) sú v jednom riadku, ktorý sa posúva do strán, takže je vidno všetko naraz */
@media (max-aspect-ratio:1/1){#wdr .op p{margin:4px 0 3px}#wdr .op .rw.cl{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px 4px;padding:6px 16px}#wdr .rw.cl::-webkit-scrollbar{display:none}#wdr .rw.cl>*{flex:0 0 auto}#wdr .op{height:228px}#wdr .op.ln p{margin:3px 0 0}#wdr .op.ln .rw{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px 2px;padding:5px 16px}#wdr .op.ln .rw::-webkit-scrollbar{display:none}#wdr .op.ln .rw>*{flex:0 0 auto}}
@media (max-aspect-ratio:1/1) and (max-height:700px){#wdr .op{height:192px}}
@media (min-aspect-ratio:1/1){#wdr{flex-direction:row}#wdr .pn{width:min(46vw,440px);border-radius:0;padding-top:calc(env(safe-area-inset-top,0px) + 16px);padding-right:env(safe-area-inset-right,0px)}#wdr .tb{flex-wrap:wrap;overflow:visible}#wdr .op{height:auto;flex:1 1 auto;min-height:0}}
@media (min-aspect-ratio:1/1) and (max-height:520px){#wdr .tb{flex-wrap:nowrap;overflow-x:auto}#wdr .gr{margin-bottom:6px}#wdr .tb{padding-bottom:6px}#wdr .gr button{padding:7px 4px}}`;
let open = false;
// THREE = three.js stránky; o: { done(w) po uložení, title }
export function openWardrobe(THREE, o = {}) {
  if (open) return; open = true;
  let w = golferOf(); const V = { m: unpack(ownLook("m")), f: unpack(ownLook("f")) };
  const D = document.createElement("div"), X = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`; D.id = "wdr"; D.setAttribute("role", "dialog"); D.setAttribute("aria-label", "Moja postava");
  D.innerHTML = `<style>${CSS}</style><div class="st"><canvas></canvas><div class="ld">Prezliekam…</div><div class="hd"><b>${o.title || "Moja postava"}</b><button class="ib x" aria-label="Zavrieť bez uloženia">${X("M6 6l12 12M18 6 6 18")}</button></div>
<div class="sx"><button data-w="m">Muž</button><button data-w="f">Žena</button></div><div class="zm"><button class="ib zi" aria-label="Priblížiť" title="Priblížiť">${X("M12 5v14M5 12h14")}</button><button class="ib zo" aria-label="Oddialiť" title="Oddialiť">${X("M5 12h14")}</button></div><div class="rn"><button class="ib rd" aria-label="Náhodná postava" title="Náhodná postava">${X("M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3.200-1.600 4.300-3.500M13 9.500C14 8 15 7 17 7h3M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500")}</button><button class="ib rs" aria-label="Pôvodný vzhľad" title="Pôvodný vzhľad">${X("M19 12a7 7 0 1 1-2.500-5.300M19 3v5h-5")}</button></div></div>
<div class="pn"><div class="gr"></div><div class="tb"></div><div class="op"></div><button class="ok">Hotovo</button></div>`;
  const $ = s => D.querySelector(s), cv = $("canvas"), tb = $(".tb"), gr = $(".gr"), op = $(".op"); document.body.appendChild(D);
  for (const ev of ["pointerdown", "pointermove", "pointerup", "touchstart", "mousedown", "wheel", "click", "dblclick"]) D.addEventListener(ev, e => e.stopPropagation());
  const kd = e => { e.stopPropagation(); if (e.type !== "keydown" || e.isComposing) return; if (e.key === "Escape") close(false); else if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur() }; for (const t of ["keydown", "keyup"]) addEventListener(t, kd, true);
  // --- obraz
  let R = null, raf = 0, g = null, cur = null, seq = 0, dirty = true, rot = 0, rotT = -VIEW.all[2], cy = .9, ch = 2.55, tab = "all", W = 0, H = 0, zm = 1, zT = 1, ox = 0, oxT = 0, oy = 0, oyT = 0, vh = 2.7;   // zm priblíženie, ox a oy posun záberu (m), T = cieľ, vh = výška záberu bez priblíženia
  const view = () => VIEW[tab], atW = () => tab === "watch" || tab === "glove";
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(20, 1, .1, 40), wr = new THREE.Vector3(.36, 1.1, .2), hold = new THREE.Group(); S.add(hold);
  S.add(new THREE.HemisphereLight(0xffffff, 0x9a948c, 1.3)); const sun = new THREE.DirectionalLight(0xfff6e8, 1.95); sun.position.set(2.2, 3, 4); S.add(sun);
  // v686 (Martin 30.12.: „je vyblednutý totálne“): slabšie svetlo, aby biele tričko a svetlá pleť neboli prepálené
  const pad = new THREE.Mesh(new THREE.CircleGeometry(.62, 48), new THREE.MeshStandardMaterial({ color: 0x4fae5c, roughness: .95 })); pad.rotation.x = -Math.PI / 2; pad.position.y = -.008; S.add(pad);
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { $(".ld").textContent = "Náhľad sa nedá zobraziť, výber sa však uloží." }
  if (R) R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  // v686 (Martin 30.12.: „tu máš správny úchop palice, zvoľ tieto – občas ho môžeš meniť“): každých pár sekúnd postava plynulo vystrieda jeden zo štyroch úchopov; pri priblížení sa nemení
  let hk = 0, hT = performance.now(), mv = null; const HOLD_MS = 9000, MOVE_MS = 1900;
  const wrist = (G, P) => { const b = P.bones.find(b => b.name === "lowerarm02.L"), c = P.bones.find(b => b.name === "wrist.L"); wr.setFromMatrixPosition(b.matrixWorld).lerp(new THREE.Vector3().setFromMatrixPosition(c.matrixWorld), .7).multiplyScalar(G.scale) };
  function stand(G) { const P = makeGolfer(THREE, G, {}); mv = null; if (hk === 3 && V[w].fig === 4) hk = 0; stance(THREE, G, P, hk); wrist(G, P); return P }   // postoj s palicou (lib/stance.js)
  function regrip(now) {
    if (g && cur && !mv && now - hT > HOLD_MS && zT < 1.3 && !PT.size) { const a = snap(g), w0 = wr.clone(), h0 = hk; hk = (hk + 1) % HOLDS; if (hk === 3 && V[w].fig === 4) hk = 0; stance(THREE, cur, g, hk); wrist(cur, g); const b = snap(g); mv = { f: change(THREE, cur, g, a, b, hk === 3 ? 1 : h0 === 3 ? -1 : 0), w0, w1: wr.clone(), t: now, g } }
    if (!mv) return; if (mv.g !== g) { mv = null; return } let k = Math.min(1, (now - mv.t) / MOVE_MS); const e = k * k * (3 - 2 * k);   // pohyb ruky a palice: change() v stance.js
    mv.f(k); wr.lerpVectors(mv.w0, mv.w1, e);
    g.bones[0].parent.updateMatrixWorld(true); if (g.tail) g.tail(); dirty = true; if (k >= 1) { mv = null; hT = now } }
  // v752 (Martin 2.1.: „môže občas zatvoriť a otvoriť oči, usmiať sa … ale nemeň to často“): žmurknutie raz za 5–10 s, krátky úsmev raz za 20–35 s
  let fc = null, bT = performance.now() + 3000, sT = performance.now() + 9000; const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k) };
  function mien(now) { if (!g || !cur) return; if (!fc || fc.g !== g) { if (fc) fc.dispose(); try { fc = Object.assign(liveFace(THREE, cur, g), { g }) } catch (e) { console.warn(e); fc = { g, set: () => false, dispose() {} } } }
    const b = (now - bT) / 1000, s = (now - sT) / 1000; if (b > .34) bT = now + 5000 + Math.random() * 5000; if (s > 4.6) sT = now + 20000 + Math.random() * 15000;
    if (fc.set(.5 * ease(s / .7) * (1 - ease((s - 3.8) / .8)), ease(b / .11) * (1 - ease((b - .15) / .17)))) dirty = true }
  const drop = g => { if (fc && fc.g === g) { fc.dispose(); fc = null } g.sk.dispose(); for (const k in g.club) g.club[k].geometry.dispose() };
  function wear() { const n = ++seq, who = w; Promise.all([loadGolfer(THREE, who, 1), needFont(V[who].txtf), needFont(V[who].txhf)]).then(([B]) => { if (!open || n !== seq) return; const k = pack(V[who]), G = dress(THREE, B, k ? who + "~" + k : who); if (g) { hold.remove(g.obj); drop(g) } if (cur && cur !== cur.base) cur.free();
      cur = G; cur.base = G === B ? G : null; g = stand(G); hold.add(g.obj); $(".ld").hidden = true; dirty = true }).catch(e => { console.warn(e); $(".ld").hidden = false; $(".ld").textContent = "Postava sa nenačítala, skús to znova." }) }
  function frame() { if (!open) return; raf = requestAnimationFrame(frame); if (!R) return; const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return; if (a !== W || b !== H) { W = a; H = b; R.setSize(a, b, false); C.aspect = a / b; C.updateProjectionMatrix(); dirty = true }
    regrip(performance.now()); mien(performance.now()); const q = view(), ty = atW() ? wr.y : q[0] * (cur ? cur.scale : 1), k = .16, d0 = rotT - rot, d1 = ty - cy, d2 = q[1] - ch; const e0 = zT - zm, e1 = oxT - ox, e2 = oyT - oy; if (Math.abs(e0) + (Math.abs(e1) + Math.abs(e2)) * 3 > .002) { zm += e0 * .3; ox += e1 * .3; oy += e2 * .3; dirty = true } if (Math.abs(d0) + Math.abs(d1) + Math.abs(d2) > .0008) { rot += d0 * k; cy += d1 * k; ch += d2 * k; dirty = true } if (!dirty) return; dirty = false;
    hold.rotation.y = rot; const D0 = Math.max(ch, ch * .62 / C.aspect) / (2 * Math.tan(C.fov * Math.PI / 360)) * 1.06, f = 1 - Math.min(1, Math.max(0, (ch - .36) / .3)), fx = atW() || f > .3 ? (wr.x * Math.cos(rot) + wr.z * Math.sin(rot)) * (atW() ? 1 : 0) : 0, near = atW() ? wr.z * Math.cos(rot) - wr.x * Math.sin(rot) : 0;
    if (C.zoom !== zm) { C.zoom = zm; C.updateProjectionMatrix() } vh = Math.max(ch, ch * .62 / C.aspect) * 1.06; C.position.set(fx, cy + D0 * .07, D0 + near); C.lookAt(fx, cy, near); C.translateX(ox); C.translateY(oy); R.render(S, C) }
  // v677 (Martin 30.12.: „pri príprave postavy umožni aj zoom“): dva prsty alebo koliesko = priblíženie k tomu miestu, + a − vpravo; jeden prst do strán otáča, pri priblížení hore a dole posúva. Dvojklik = pôvodný záber.
  const lim = () => { const c = view()[1], a = Math.min(1, Math.max(.33, c / 2.55)), b = Math.max(2, c / .17); return [a, b] };
  // z = nové priblíženie, bod (mx, my) v rozsahu −.5 … .5 obrazu ostane na mieste; dx, dy = posun obrazu v podieloch výšky
  function zoom(z, mx = 0, my = 0, dx = 0, dy = 0) { const [a, b] = lim(); z = Math.max(a, Math.min(b, z)); const u = 1 / zT - 1 / z, m = atW() ? wr.y : cy; oxT += (mx * C.aspect * u - dx / z) * vh; oyT += (-my * u + dy / z) * vh; const s = cur ? cur.scale : 1; oxT = Math.max(-.6, Math.min(.6, oxT)); oyT = Math.max(.02 - m, Math.min(1.9 * s - m, oyT)); zT = z; $(".zi").disabled = z >= b - .001; $(".zo").disabled = z <= a + .001; dirty = true }
  const flat = () => { zT = 1; oxT = oyT = 0; zoom(1) }, PT = new Map(), rel = (x, y) => { const q = cv.getBoundingClientRect(); return [(x - q.left) / q.width - .5, (y - q.top) / q.height - .5, q.height] };
  cv.addEventListener("pointerdown", e => { if (PT.size > 1) return; PT.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId) } catch (_) {} });
  cv.addEventListener("pointermove", e => { const p = PT.get(e.pointerId); if (!p) return; const n = [e.clientX, e.clientY], h = cv.clientHeight || 1;
    if (PT.size === 1) { rotT += (n[0] - p[0]) * .011 / Math.max(1, Math.sqrt(zT)); if (zT > 1.02 || oyT) zoom(zT, 0, 0, 0, (n[1] - p[1]) / h) }
    else { const o = [...PT].find(q => q[0] !== e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(n[0] - o[0], n[1] - o[1]), [mx, my] = rel((n[0] + o[0]) / 2, (n[1] + o[1]) / 2); if (d0 > 12 && d1 > 12) zoom(zT * d1 / d0, mx, my, (n[0] - p[0]) / 2 / h, (n[1] - p[1]) / 2 / h) }
    PT.set(e.pointerId, n) });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(t, e => PT.delete(e.pointerId));
  cv.addEventListener("wheel", e => { e.preventDefault(); const [mx, my] = rel(e.clientX, e.clientY), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1); zoom(zT * Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? .01 : .0022)), mx, my) }, { passive: false });
  cv.addEventListener("dblclick", flat); for (const t of ["gesturestart", "gesturechange"]) D.addEventListener(t, e => e.preventDefault());
  $(".zi").onclick = () => zoom(zT * 1.5); $(".zo").onclick = () => zoom(zT / 1.5);
  // --- možnosti
  const look = t => { if (t !== tab) flat(); tab = t; zoom(zT); const a = VIEW[t][2]; rotT = -a + Math.round((rotT + a) / (2 * Math.PI)) * 2 * Math.PI };
  const flatM = () => menu(w).flatMap(g => g.tabs), LT = [];   // LT = naposledy otvorená časť v každej skupine
  let ltab = ""; function options() { const M = flatM(), m = M.find(q => q.id === tab) || M[0], v = V[w]; const sl = tab === ltab ? [...op.querySelectorAll(".rw")].map(d => d.scrollLeft) : 0; ltab = tab; op.textContent = ""; op.classList.toggle("ln", m.rows.filter(r => !r.on || r.on(v)).length > 2);
    for (const r of m.rows) { if (r.on && !r.on(v)) continue; const p = document.createElement("p"), d = document.createElement("div"); d.className = "rw" + (r.o && r.o.some(q => q.c) ? " cl" : ""); p.textContent = r.n; op.append(p, d);
      if (!r.o) { textRow(r, v, p, d); continue }
      r.o.forEach((q, n) => { const i = q.v ?? n, b = document.createElement("button"), on = v[r.k] === i; b.className = (q.c ? "c" : "t") + (on ? " on" : ""); b.setAttribute("aria-pressed", on); if (q.c) { b.style.background = q.c; b.title = q.n; b.setAttribute("aria-label", r.n + ": " + q.n) } else b.textContent = q.n; if (q.f) { b.style.fontFamily = q.f; if (q.i) { b.style.fontWeight = TFONT[q.i][3]; needFont(q.i) } }
        b.onclick = () => { v[r.k] = i; if (r.both) V.m[r.k] = V.f[r.k] = i; if (q.set) Object.assign(v, q.set); const y = op.scrollTop; options(); op.scrollTop = y; wear() }; d.appendChild(b) }) }
    op.querySelectorAll(".rw").forEach((d, i) => { const o = d.querySelector(".on"); d.scrollLeft = sl ? sl[i] || 0 : o ? o.getBoundingClientRect().left - d.getBoundingClientRect().left - d.clientWidth / 2 + 21 : 0 }) }
  // vlastný nápis: rovnaký pre muža aj ženu, prekreslí sa chvíľu po dopísaní
  let txT = 0; function textRow(r, v, p, d) { const i = document.createElement("input"), b = document.createElement("button"), m = document.createElement("p"), hint = () => { const bad = badTxt(i.value); i.classList.toggle("er", bad); m.textContent = bad ? "Bez vulgarizmov, prosím. Uprav nápis." : `Najviac ${r.max} znakov, len na ${r.na}. Prázdne pole = ${CLUBN}.` }; d.className = "tx"; m.className = "nt"; i.type = "text"; i.maxLength = r.max; i.value = v[r.k] || ""; i.placeholder = CLUBN; i.setAttribute("aria-label", r.n); i.autocomplete = "off"; i.spellcheck = false; i.enterKeyHint = "done"; b.className = "t"; b.textContent = "Vymazať";
    const put = () => { const t = cleanTxt(i.value, 1), ok = badTxt(t) ? "" : t; hint(); if (V.m[r.k] === ok && V.f[r.k] === ok) return; V.m[r.k] = V.f[r.k] = ok; clearTimeout(txT); txT = setTimeout(() => open && wear(), 450) };
    i.oninput = e => { if (e.isComposing) return; const t = cleanTxt(i.value); if (t !== i.value) i.value = t; put() }; i.addEventListener("compositionend", () => { i.value = cleanTxt(i.value); put() }); b.onclick = () => { i.value = ""; put() }; hint(); d.append(i, b); op.appendChild(m) }
  function tabs() { const M = menu(w), at = Math.max(0, M.findIndex(g => g.tabs.some(m => m.id === tab))), go = id => { look(id); tabs(); options(); op.scrollTop = 0 }, btn = (d, n, on, f) => { const b = document.createElement("button"); b.textContent = n; b.className = on ? "on" : ""; b.setAttribute("aria-pressed", on); b.onclick = f; d.appendChild(b); return b };
    if (tab !== "all") LT[at] = tab; gr.textContent = tb.textContent = ""; M.forEach((g, i) => btn(gr, g.n, i === at, () => i !== at && go((g.tabs.find(m => m.id === LT[i]) || g.tabs[0]).id)));
    for (const m of M[at].tabs) { const b = btn(tb, m.n, m.id === tab || tab === "all" && m === M[0].tabs[0], () => go(m.id)); if (m.id === tab) requestAnimationFrame(() => tb.scrollTo({ left: b.offsetLeft - tb.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" })) }
    D.querySelectorAll("[data-w]").forEach(b => { b.classList.toggle("on", b.dataset.w === w); b.setAttribute("aria-pressed", b.dataset.w === w) }) }
  D.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { if (w === b.dataset.w) return; w = b.dataset.w; look("all"); tabs(); options(); wear() });
  // v695 (Martin 30.12.: „daj náhodné všetky veci, aj postavu, fúzy a podobne“): celá ponuka okrem vlastného nápisu; typ postavy, tvár a účes sa vždy zmenia
  $(".rd").onclick = () => { const v = V[w], r = n => Math.random() * n | 0, Q = {}; for (const m of flatM()) for (const q of m.rows) if (q.o && !q.both) (Q[q.k] = Q[q.k] || []).push(...q.o.map((o, i) => o.v ?? i)); for (const k in Q) { const A = ["fig", "face", "hairs"].includes(k) ? Q[k].filter(x => x !== v[k]) : Q[k]; v[k] = A[r(A.length)] }
    // doplnky a farby s mierou, aby sa hodili k sebe
    if (v.legs > 4 && r(2)) v.legc = 0; if (r(3)) v.shoeb = r(3); if (r(2)) v.glass = 0; if (r(2)) v.frame = v.lens = 0; if (r(2)) v.pattern = 0; if (r(2)) v.glove = r(3); if (r(4)) v.bcol = 0; if (!r(4)) v.hat = 1; look("all"); tabs(); options(); wear() };
  $(".rs").onclick = () => { V[w] = unpack(""); for (const q of [V.m, V.f]) { q.txt = q.txth = ""; q.txtf = q.txtc = q.txhf = q.txhc = 0 } look("all"); tabs(); options(); wear() };
  function close(save) { if (!open) return; open = false; clearTimeout(txT); cancelAnimationFrame(raf); for (const t of ["keydown", "keyup"]) removeEventListener(t, kd, true); LS("for.look.seen", "1");
    if (save) { LS("for.golfer", w); LS("for.look.m", pack(V.m)); LS("for.look.f", pack(V.f)) }
    if (g) drop(g); if (cur && !cur.base) cur.free(); pad.geometry.dispose(); pad.material.dispose(); if (R) { R.dispose(); try { R.forceContextLoss() } catch (e) {} } D.remove(); if (o.done) o.done(save ? w : null) }
  $(".ok").onclick = () => close(true); $(".x").onclick = () => close(false);
  if (o.dbg) window.__wdr = { zoom: () => [zT, oxT, oyT], set: (k, i) => { V[w][k] = i; options(); wear() }, tab: t => { look(t); tabs(); options() }, V };
  tabs(); options(); wear(); frame();
}
