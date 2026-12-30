// v665 (Martin 30.12.: „aby si hráč mohol modifikovať svoju postavu sám už pred výberom čísla jamky či vozíka … nohavice, tričká, okuliare, tvár, topánky, hodinky, niečo ako v Simse“)
// Obrazovka „Moja postava“: postava sa dá otáčať prstom, dole skupiny a možnosti (zoznam je v looks.js menu()). Rovnaká v prehľade ihriska, v hre jamky aj na mobilnom ovládači TV.
// Uloženie v zariadení: for.golfer = m/f, for.look.m a for.look.f = kód podoby (každé pohlavie má vlastný). Vlastný malý WebGL obraz sa po zatvorení hneď uvoľní (pamäť iPhone).
import { loadGolfer, makeGolfer, golferOf, ownLook } from "./golfer.js";
import { menu, pack, unpack, dress } from "./looks.js";
const LS = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch (e) {} };
export const seen = () => { try { return !!localStorage.getItem("for.look.seen") } catch (e) { return true } };
// [výška stredu, výška záberu, uhol (rad)] pre skupiny; hodinky majú stred na zápästí
const VIEW = { all: [.9, 2.55, .35], shirt: [1.32, .95, .35], legs: [.62, 1.35, .4], shoe: [.12, .52, .75], glass: [1.72, .42, .3], face: [1.72, .42, .3], hair: [1.72, .5, 1.05], cap: [1.75, .48, .4], watch: [0, .36, 1.15] };
const CSS = `#wdr{position:fixed;inset:0;z-index:900;display:flex;flex-direction:column;background:#101e2b linear-gradient(#2c5072,#1d3a4a 48%,#122a2a);color:#fff;font-family:Figtree,system-ui,-apple-system,"Segoe UI",sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#wdr *{box-sizing:border-box}#wdr button{font-family:inherit;-webkit-appearance:none;appearance:none;border:0;margin:0;cursor:pointer;color:inherit;touch-action:manipulation}
#wdr .st{position:relative;flex:1 1 auto;min-height:0;overflow:hidden}#wdr canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#wdr .hd{position:absolute;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 12px);display:flex;align-items:center;gap:10px;pointer-events:none}#wdr .hd b{flex:1;font-size:1.3rem;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.35)}
#wdr .ib{pointer-events:auto;width:44px;height:44px;border-radius:14px;background:rgba(13,26,38,.66);display:flex;align-items:center;justify-content:center;padding:0}#wdr .ib svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#wdr .sx{position:absolute;left:16px;bottom:12px;display:flex;background:rgba(13,26,38,.66);border-radius:16px;padding:4px}#wdr .sx button{padding:9px 15px;border-radius:12px;background:none;font-size:.95rem;font-weight:700}#wdr .sx .on{background:#fff;color:#0d1a26}
#wdr .rn{position:absolute;right:16px;bottom:12px;display:flex;gap:8px}#wdr .ld{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-weight:600;opacity:.85}
#wdr .pn{flex:0 0 auto;display:flex;flex-direction:column;min-height:0;background:rgba(10,21,32,.72);border-radius:26px 26px 0 0;padding:12px 0 calc(env(safe-area-inset-bottom,0px) + 12px)}
#wdr .tb{position:relative;display:flex;gap:6px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none;flex:0 0 auto}#wdr .tb::-webkit-scrollbar{display:none}#wdr .tb button{flex:0 0 auto;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.12);font-size:.95rem;font-weight:700;white-space:nowrap}#wdr .tb .on{background:#fff;color:#0d1a26}
#wdr .op{height:210px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 16px}#wdr .op p{margin:8px 0 8px;font-size:.9rem;font-weight:600;opacity:.8}#wdr .rw{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:12px}
#wdr .rw .c{width:42px;height:42px;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.35);position:relative}#wdr .rw .c.on{box-shadow:0 0 0 3px #101e2b,0 0 0 6px #fff}#wdr .rw .t{padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.12);font-size:.95rem;font-weight:600}#wdr .rw .t.on{background:#fff;color:#0d1a26}
#wdr .ok{flex:0 0 auto;margin:10px 16px 0!important;min-height:56px;border-radius:20px;background:#fff;color:#0d1a26!important;font-size:1.1rem;font-weight:800}#wdr button:focus-visible{outline:3px solid #ffb52e;outline-offset:2px}
@media (max-height:700px){#wdr .op{height:168px}}
@media (min-aspect-ratio:1/1){#wdr{flex-direction:row}#wdr .pn{width:min(46vw,440px);border-radius:0;padding-top:calc(env(safe-area-inset-top,0px) + 16px);padding-right:env(safe-area-inset-right,0px)}#wdr .tb{flex-wrap:wrap;overflow:visible}#wdr .op{height:auto;flex:1 1 auto;min-height:0}}
@media (min-aspect-ratio:1/1) and (max-height:520px){#wdr .tb{flex-wrap:nowrap;overflow-x:auto}}`;
let open = false;
// THREE = three.js stránky; o: { done(w) po uložení, title }
export function openWardrobe(THREE, o = {}) {
  if (open) return; open = true;
  let w = golferOf(); const V = { m: unpack(ownLook("m")), f: unpack(ownLook("f")) };
  const D = document.createElement("div"), X = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`; D.id = "wdr"; D.setAttribute("role", "dialog"); D.setAttribute("aria-label", "Moja postava");
  D.innerHTML = `<style>${CSS}</style><div class="st"><canvas></canvas><div class="ld">Prezliekam…</div><div class="hd"><b>${o.title || "Moja postava"}</b><button class="ib x" aria-label="Zavrieť bez uloženia">${X("M6 6l12 12M18 6 6 18")}</button></div>
<div class="sx"><button data-w="m">Muž</button><button data-w="f">Žena</button></div><div class="rn"><button class="ib rd" aria-label="Náhodné oblečenie" title="Náhodné oblečenie">${X("M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3.200-1.600 4.300-3.500M13 9.500C14 8 15 7 17 7h3M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500")}</button><button class="ib rs" aria-label="Pôvodný vzhľad" title="Pôvodný vzhľad">${X("M19 12a7 7 0 1 1-2.500-5.300M19 3v5h-5")}</button></div></div>
<div class="pn"><div class="tb"></div><div class="op"></div><button class="ok">Hotovo</button></div>`;
  const $ = s => D.querySelector(s), cv = $("canvas"), tb = $(".tb"), op = $(".op"); document.body.appendChild(D);
  for (const ev of ["pointerdown", "pointermove", "pointerup", "touchstart", "mousedown", "wheel", "click", "dblclick"]) D.addEventListener(ev, e => e.stopPropagation());
  const kd = e => { e.stopPropagation(); if (e.key === "Escape" && e.type === "keydown") close(false) }; for (const t of ["keydown", "keyup"]) addEventListener(t, kd, true);
  // --- obraz
  let R = null, raf = 0, g = null, cur = null, seq = 0, dirty = true, rot = 0, rotT = -VIEW.all[2], cy = .9, ch = 2.55, tab = "all", W = 0, H = 0;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(20, 1, .1, 40), wr = new THREE.Vector3(.36, 1.1, .2), hold = new THREE.Group(); S.add(hold);
  S.add(new THREE.HemisphereLight(0xffffff, 0x8b9a90, 1.9)); const sun = new THREE.DirectionalLight(0xfff6e8, 2.1); sun.position.set(2.2, 3, 4); S.add(sun);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(.62, 48), new THREE.MeshStandardMaterial({ color: 0x4fae5c, roughness: .95 })); pad.rotation.x = -Math.PI / 2; pad.position.y = -.008; S.add(pad);
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { $(".ld").textContent = "Náhľad sa nedá zobraziť, výber sa však uloží." }
  if (R) R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  function stand(G) {   // pokojový postoj: ruky pri tele
    const P = makeGolfer(THREE, G, {}); for (const b of P.bones) b.quaternion.identity(); const z = (n, a, x = 0) => P.bones.find(b => b.name === n).rotation.set(x, 0, a); z("upperarm01.L", -.55); z("upperarm01.R", .55);
    P.bones[0].position.fromArray(G.bones[0][2]); P.bones[0].parent.updateMatrixWorld(true); if (P.tail) P.tail();
    const b = P.bones.find(b => b.name === "lowerarm02.L"), c = P.bones.find(b => b.name === "wrist.L"); wr.setFromMatrixPosition(b.matrixWorld).lerp(new THREE.Vector3().setFromMatrixPosition(c.matrixWorld), .7).multiplyScalar(G.scale); return P }
  function wear() { const n = ++seq, who = w; loadGolfer(THREE, who).then(B => { if (!open || n !== seq) return; const k = pack(V[who]), G = k ? dress(THREE, B, who + "~" + k) : B; if (g) { hold.remove(g.obj); g.sk.dispose() } if (cur && cur !== cur.base) cur.free();
      cur = G; cur.base = G === B ? G : null; g = stand(G); hold.add(g.obj); $(".ld").hidden = true; dirty = true }).catch(e => { console.warn(e); $(".ld").hidden = false; $(".ld").textContent = "Postava sa nenačítala, skús to znova." }) }
  function frame() { if (!open) return; raf = requestAnimationFrame(frame); if (!R) return; const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return; if (a !== W || b !== H) { W = a; H = b; R.setSize(a, b, false); C.aspect = a / b; C.updateProjectionMatrix(); dirty = true }
    const q = VIEW[tab], ty = tab === "watch" ? wr.y : q[0] * (cur ? cur.scale : 1), k = .16, d0 = rotT - rot, d1 = ty - cy, d2 = q[1] - ch; if (Math.abs(d0) + Math.abs(d1) + Math.abs(d2) > .0008) { rot += d0 * k; cy += d1 * k; ch += d2 * k; dirty = true } if (!dirty) return; dirty = false;
    hold.rotation.y = rot; const D0 = Math.max(ch, ch * .62 / C.aspect) / (2 * Math.tan(C.fov * Math.PI / 360)) * 1.06, f = 1 - Math.min(1, Math.max(0, (ch - .36) / .3)), fx = tab === "watch" || f > .3 ? (wr.x * Math.cos(rot) + wr.z * Math.sin(rot)) * (tab === "watch" ? 1 : 0) : 0, near = tab === "watch" ? wr.z * Math.cos(rot) - wr.x * Math.sin(rot) : 0;
    C.position.set(fx, cy + D0 * .07, D0 + near); C.lookAt(fx, cy, near); R.render(S, C) }
  let pid = null, px = 0; cv.addEventListener("pointerdown", e => { pid = e.pointerId; px = e.clientX; try { cv.setPointerCapture(pid) } catch (_) {} }); cv.addEventListener("pointermove", e => { if (e.pointerId !== pid) return; rotT += (e.clientX - px) * .011; px = e.clientX }); for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, e => { if (e.pointerId === pid) pid = null });
  // --- možnosti
  const look = t => { tab = t; const a = VIEW[t][2]; rotT = -a + Math.round((rotT + a) / (2 * Math.PI)) * 2 * Math.PI };
  function options() { const M = menu(w), m = M.find(q => q.id === tab) || M[0], v = V[w]; op.textContent = "";
    for (const r of m.rows) { if (r.on && !r.on(v)) continue; const p = document.createElement("p"), d = document.createElement("div"); d.className = "rw"; p.textContent = r.n; op.append(p, d);
      r.o.forEach((q, i) => { const b = document.createElement("button"), on = v[r.k] === i; b.className = (q.c ? "c" : "t") + (on ? " on" : ""); b.setAttribute("aria-pressed", on); if (q.c) { b.style.background = q.c; b.title = q.n; b.setAttribute("aria-label", r.n + ": " + q.n) } else b.textContent = q.n;
        b.onclick = () => { v[r.k] = i; const y = op.scrollTop; options(); op.scrollTop = y; wear() }; d.appendChild(b) }) } }
  function tabs() { const M = menu(w); tb.textContent = ""; for (const m of M) { const b = document.createElement("button"); b.textContent = m.n; b.className = m.id === tab || tab === "all" && m === M[0] ? "on" : ""; b.onclick = () => { look(m.id); tabs(); options(); op.scrollTop = 0 }; tb.appendChild(b); if (m.id === tab) requestAnimationFrame(() => tb.scrollTo({ left: b.offsetLeft - tb.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" })) }
    D.querySelectorAll("[data-w]").forEach(b => { b.classList.toggle("on", b.dataset.w === w); b.setAttribute("aria-pressed", b.dataset.w === w) }) }
  D.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { if (w === b.dataset.w) return; w = b.dataset.w; look("all"); tabs(); options(); wear() });
  $(".rd").onclick = () => { const v = V[w], r = n => Math.random() * n | 0; for (const m of menu(w)) for (const q of m.rows) if (["shirt", "pattern", "shirt2", "legs", "legc", "cap", "shoe", "shoeb", "glove", "watch", "glass", "frame"].includes(q.k)) v[q.k] = r(q.o.length); if (r(3)) v.shoeb = r(3); if (r(3)) v.glass = 0; if (r(2)) v.pattern = 0; if (r(2)) v.glove = r(3); look("all"); tabs(); options(); wear() };
  $(".rs").onclick = () => { V[w] = unpack(""); look("all"); tabs(); options(); wear() };
  function close(save) { if (!open) return; open = false; cancelAnimationFrame(raf); for (const t of ["keydown", "keyup"]) removeEventListener(t, kd, true); LS("for.look.seen", "1");
    if (save) { LS("for.golfer", w); LS("for.look.m", pack(V.m)); LS("for.look.f", pack(V.f)) }
    if (g) g.sk.dispose(); if (cur && !cur.base) cur.free(); pad.geometry.dispose(); pad.material.dispose(); if (R) { R.dispose(); try { R.forceContextLoss() } catch (e) {} } D.remove(); if (o.done) o.done(save ? w : null) }
  $(".ok").onclick = () => close(true); $(".x").onclick = () => close(false);
  if (o.dbg) window.__wdr = { set: (k, i) => { V[w][k] = i; options(); wear() }, tab: t => { look(t); tabs(); options() }, V };
  tabs(); options(); wear(); frame();
}
