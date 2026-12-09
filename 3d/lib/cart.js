// Prenájom golfového vozíka v 3D prehľade (Martin 9.12.2026): voľná jazda po celom areáli ako virtuálna prehliadka.
// Vozík ide po teréne (výška + sklon zo 4 kolies), na chodníku/ceste je o pás vyššie, do vody / na green / do bunkra nevojde,
// stromy (kmene, kríky, tuje) a budovy ho zastavia. Max ~20 km/h po chodníku, po tráve o niečo menej, cúvanie 8 km/h.
// Ovládanie: mobil = tlačidlá ◀ ▶ (zatáčanie) a Plyn / Brzda-cúvanie, počítač = WASD alebo šípky (+ medzerník brzda).
// Kamera ide za vozíkom; ťahom po obrazovke sa dá rozhliadnuť (po pustení sa vráti za vozík). Nič sa neukladá.
import { cartModel } from "./clubhouse.js";

export function startCart(o) {
  const { THREE, scene, camera, renderer, W, hG } = o, dom = renderer.domElement;
  const V_PATH = 20 / 3.6, V_GRASS = 16 / 3.6, V_REV = 8 / 3.6, WB = 1.5, HL = 1.15, HW = .58;
  // ---------- prekážky ----------
  // stromy do mriežky 10 m: [e, n, polomer kolízie] – kmeň listnáča/borovice ~0,35–0,6 m, ker a tuja skoro celou korunou
  const TG = new Map(), TC = 10, tk = (i, j) => i * 100003 + j;
  for (const t of o.trees || []) { const [e, n, r, h, kd] = t, rad = kd === "k" || kd === "t" ? Math.max(.5, (r || 1.5) * .7) : Math.min(.6, .3 + (h || 8) * .015);
    const key = tk(Math.floor(e / TC), Math.floor(n / TC)); let L = TG.get(key); if (!L) TG.set(key, L = []); L.push([e, n, rad]) }
  // chodníky a cesty (výška pásu nad terénom) – úseky do mriežky 8 m
  const PG = new Map(), PC = 8;
  for (const P of o.paths || []) { const hw = (P.w || 2.4) / 2 + .1, lift = P.lift || .15;
    for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i], s = [a[0], a[1], b[0], b[1], hw, lift];
      for (let x = Math.floor((Math.min(a[0], b[0]) - hw) / PC); x <= Math.floor((Math.max(a[0], b[0]) + hw) / PC); x++)
        for (let y = Math.floor((Math.min(a[1], b[1]) - hw) / PC); y <= Math.floor((Math.max(a[1], b[1]) + hw) / PC); y++) { const k = tk(x, y); let L = PG.get(k); if (!L) PG.set(k, L = []); L.push(s) } } }
  const onPath = (e, n) => { const L = PG.get(tk(Math.floor(e / PC), Math.floor(n / PC))); if (!L) return 0; let best = 0;
    for (const [ax, ay, bx, by, hw, lift] of L) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((e - ax) * vx + (n - ay) * vy) / l)), d = Math.hypot(e - ax - vx * t, n - ay - vy * t);
      if (d < hw && lift > best) best = lift } return best };
  // plochy, kam vozík nesmie (voda, greeny, bunkre) – polygóny s obálkou
  const BL = (o.blocks || []).filter(B => B.P && B.P.length > 2).map(B => { const xs = B.P.map(p => p[0]), ys = B.P.map(p => p[1]); return { P: B.P, m: B.m, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } });
  const pip = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c };
  // budovy a objekty: každá viditeľná sieť = kváder v jej vlastných súradniciach (otočené budovy sedia presne)
  const CO = [], tmpB = new THREE.Box3();
  scene.updateMatrixWorld(true);
  const visible = x => { for (let p = x; p; p = p.parent) if (!p.visible) return false; return true };
  for (const root of o.colliders || []) root.traverse(m => { if (!m.isMesh || !m.geometry || !visible(m)) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone();
    if (g.type === "LatheGeometry") { b.min.x = Math.max(b.min.x, -1); b.max.x = Math.min(b.max.x, 1); b.min.z = Math.max(b.min.z, -1); b.max.z = Math.min(b.max.z, 1) }   // „hríb“: len stĺp, pod strechou sa dá jazdiť
    tmpB.copy(b).applyMatrix4(m.matrixWorld); if (tmpB.max.y - tmpB.min.y < .3) return;
    CO.push({ m, b, inv: m.matrixWorld.clone().invert(), wb: tmpB.clone().expandByScalar(2.5) }) });
  const B0 = o.bounds, pv = new THREE.Vector3(), pl = new THREE.Vector3();
  const ghost = new Set();   // objekty, v ktorých vozík stojí na začiatku (prístrešok) – kým z nich nevyjde, nebrzdia
  const coHit = (e, n, th, list) => { const c = Math.cos(th), s = Math.sin(th), g = hG(e, n), wp = W(e, n, g), out = [];
    for (const C of list) { if (!C.wb.containsPoint(pv.set(wp.x, C.wb.min.y + .1, wp.z))) continue;
      for (const [a, b] of [[HL, HW], [HL, -HW], [-HL, HW], [-HL, -HW], [0, HW + .02], [0, -HW - .02], [HL + .05, 0], [-HL - .05, 0]]) { const pe = e + c * a - s * b, pn = n + s * a + c * b, ph = hG(pe, pn);
        let hit = false; for (const y of [.45, 1.5]) { pl.copy(W(pe, pn, ph + y)).applyMatrix4(C.inv); if (C.b.containsPoint(pl)) { hit = true; break } }
        if (hit) { out.push(C); break } } }
    return out };
  const hitAt = (e, n, th) => {
    if (e < B0[0] || e > B0[1] || n < B0[2] || n > B0[3]) return "🚧 Tu končí areál";
    const c = Math.cos(th), s = Math.sin(th);
    for (const k of [HL - .1, 0, -HL + .1]) { const x = e + c * k, y = n + s * k; for (const B of BL) if (x > B.b[0] && x < B.b[1] && y > B.b[2] && y < B.b[3] && pip(B.P, x, y)) return B.m }
    for (const k of [-.8, 0, .8]) { const x = e + c * k, y = n + s * k, i = Math.floor(x / TC), j = Math.floor(y / TC);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const L = TG.get(tk(a, b)); if (L) for (const [te, tn, r] of L) if (Math.hypot(te - x, tn - y) < r + .62) return "🌳 Strom" } }
    const H = coHit(e, n, th, CO).filter(C => !ghost.has(C)); if (H.length) return "🏠 Prekážka";
    return null };
  // ---------- vozík ----------
  const car = cartModel(THREE, { rental: true }); scene.add(car);
  let e = o.start.e, n = o.start.n, th = o.start.th, v = 0, st = 0, yS = null, camYaw = Math.PI,   // začiatok: pohľad spredu na vozík v prístrešku, po rozbehu sa kamera stočí za neho
    camFar = false, lastDrag = 0, lastMsg = "", msgT = 0;
  for (const C of coHit(e, n, th, CO)) ghost.add(C);
  const q = new THREE.Quaternion(), mB = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3();
  const near0 = camera.near, far0 = camera.far; camera.near = .3; camera.far = Math.min(far0, 4000); camera.updateProjectionMatrix();
  // ---------- ovládanie ----------
  const key = { f: 0, b: 0, l: 0, r: 0, sp: 0 }, ptr = new Map();
  const css = document.createElement("style"); css.textContent = `body.cartmode .hole,body.cartmode .akl,body.cartmode .clubl,body.cartmode .rngl,body.cartmode .rp18,body.cartmode #fab18,body.cartmode #rec18,body.cartmode #me3b,body.cartmode #me3p,body.cartmode #rnd18,body.cartmode #pop18,body.cartmode #tees,body.cartmode #bar,body.cartmode #nav3,body.cartmode #top,body.cartmode #note{display:none!important}
#cartui{position:fixed;inset:0;z-index:30;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#cartui button{pointer-events:auto;touch-action:none;border:0;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#cartui .ret{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 12px);background:#fff;color:#14211a;font:700 .95rem system-ui;padding:10px 14px;border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .cam{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);width:46px;height:46px;border-radius:50%;background:rgba(15,61,43,.85);color:#fff;font-size:1.2rem;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .hud{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 70px);background:rgba(15,40,28,.85);color:#fff;font:600 .9rem system-ui;padding:6px 14px;border-radius:16px;white-space:nowrap}
#cartui .hud b{font-size:1.1rem}
#cartui .tst{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 112px);background:#fff;color:#14211a;font:700 .9rem system-ui;padding:7px 14px;border-radius:14px;box-shadow:0 3px 10px rgba(0,0,0,.3);transition:opacity .3s;white-space:nowrap}
#cartui .st{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;gap:10px}
#cartui .st button{width:74px;height:74px;border-radius:50%;background:rgba(255,255,255,.88);color:#14211a;font-size:1.8rem;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .pd{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;gap:10px;align-items:flex-end}
#cartui .pd button{width:78px;border-radius:16px;color:#fff;font:800 .85rem system-ui;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .gas{height:120px;background:#1f8a4c}#cartui .brk{height:84px;background:#c0392b}
#cartui button.on{filter:brightness(1.25);transform:scale(.96)}
#cartui .kb{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);color:#fff;font:600 .8rem system-ui;text-shadow:0 1px 3px #000;white-space:nowrap}
@media (pointer:fine){#cartui .st button{width:58px;height:58px;font-size:1.4rem}#cartui .pd button{width:64px}#cartui .gas{height:92px}#cartui .brk{height:66px}}`;
  document.head.appendChild(css); document.body.classList.add("cartmode");
  const ui = document.createElement("div"); ui.id = "cartui";
  ui.innerHTML = `<button class="ret">↩ Vrátiť vozík</button><button class="cam" title="Pohľad (C)">🎥</button><div class="hud"></div><div class="tst" style="opacity:0"></div>
<div class="st"><button data-k="l" aria-label="Doľava">◀</button><button data-k="r" aria-label="Doprava">▶</button></div>
<div class="pd"><button class="brk" data-k="b">BRZDA<br>▼ cúvať</button><button class="gas" data-k="f">PLYN<br>▲</button></div>
${matchMedia("(pointer:fine)").matches ? '<div class="kb">W A S D / šípky · medzerník brzda · C pohľad · ťahom myšou sa rozhliadneš</div>' : ""}`;
  document.body.appendChild(ui);
  const hud = ui.querySelector(".hud"), tst = ui.querySelector(".tst");
  const toast = t => { if (t !== lastMsg || performance.now() - msgT > 2500) { tst.textContent = t; tst.style.opacity = "1"; lastMsg = t; msgT = performance.now() } };
  for (const b of ui.querySelectorAll("[data-k]")) {
    b.addEventListener("pointerdown", ev => { ev.preventDefault(); ptr.set(ev.pointerId, b.dataset.k); b.classList.add("on"); try { b.setPointerCapture(ev.pointerId) } catch (_) { } });
    const up = ev => { if (ptr.get(ev.pointerId) === b.dataset.k) ptr.delete(ev.pointerId); b.classList.remove("on") };
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
    b.addEventListener("contextmenu", ev => ev.preventDefault()) }
  ui.querySelector(".cam").onclick = () => { camFar = !camFar };
  const KM = { KeyW: "f", ArrowUp: "f", KeyS: "b", ArrowDown: "b", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r", Space: "sp" };
  const kd = ev => { if (ev.target.closest && ev.target.closest("input,textarea")) return; if (ev.code === "KeyC" && !ev.repeat) { camFar = !camFar; return } if (ev.code === "Escape") { stop(); return }
    const k = KM[ev.code]; if (k) { key[k] = 1; ev.preventDefault(); ev.stopPropagation() } };
  const ku = ev => { const k = KM[ev.code]; if (k) { key[k] = 0; ev.preventDefault() } };
  addEventListener("keydown", kd, true); addEventListener("keyup", ku, true);
  const blur = () => { for (const k in key) key[k] = 0; ptr.clear() }; addEventListener("blur", blur);
  // rozhliadnutie ťahom po scéne
  let drag = null;
  const pd = ev => { if (ev.target !== dom) return; drag = [ev.pointerId, ev.clientX] };
  const pm = ev => { if (!drag || ev.pointerId !== drag[0]) return; camYaw -= (ev.clientX - drag[1]) * .008; drag[1] = ev.clientX; lastDrag = performance.now() };
  const pu = ev => { if (drag && ev.pointerId === drag[0]) drag = null };
  dom.addEventListener("pointerdown", pd); addEventListener("pointermove", pm); addEventListener("pointerup", pu); addEventListener("pointercancel", pu);
  ui.querySelector(".ret").onclick = () => stop();
  // ---------- fyzika a kamera (volá sa z hlavnej slučky pred vykreslením) ----------
  let t0 = performance.now(), camInit = false, stopped = false;
  const cp = new THREE.Vector3(), ct = new THREE.Vector3(), lookT = new THREE.Vector3();
  function tick() {
    if (stopped) return;
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - t0) / 1000)); t0 = now;
    const inp = { f: key.f, b: key.b, l: key.l, r: key.r }; for (const k of ptr.values()) inp[k] = 1;
    const thr = (inp.f ? 1 : 0) - (inp.b ? 1 : 0), steer = (inp.l ? 1 : 0) - (inp.r ? 1 : 0);
    const lift = onPath(e, n), vmax = lift ? V_PATH : V_GRASS;
    // sklon pozdĺž vozíka (gravitácia spomaľuje do kopca, zrýchľuje z kopca)
    const c = Math.cos(th), s = Math.sin(th), grade = (hG(e + c * HL, n + s * HL) - hG(e - c * HL, n - s * HL)) / (2 * HL);
    let a = -9.81 * grade * .55;
    if (key.sp) a += -Math.sign(v) * 7;
    else if (thr > 0) a += v < -.1 ? 6 : 2.6 * Math.max(0, 1 - v / vmax);
    else if (thr < 0) a += v > .1 ? -6 : -1.8 * Math.max(0, 1 + v / V_REV);
    else a += -Math.sign(v) * 1.4;   // motorová brzda
    const v0 = v; v += a * dt; if (!thr && Math.sign(v) !== Math.sign(v0) && v0 !== 0) v = 0; if (key.sp && Math.sign(v) !== Math.sign(v0)) v = 0;
    if (v > vmax) v = Math.max(vmax, v - 3 * dt); if (v < -V_REV) v = -V_REV;
    if (!thr && Math.abs(v) < .05 && Math.abs(grade) < .06) v = 0;
    // zatáčanie (bicyklový model), menší uhol vo vyššej rýchlosti
    const smax = .55 * (1 - .45 * Math.min(1, Math.abs(v) / V_PATH)); st += (steer * smax - st) * Math.min(1, dt * 6);
    const dth = v * Math.tan(st) / WB * dt, nth = th + dth, ne = e + Math.cos(nth) * v * dt, nn = n + Math.sin(nth) * v * dt;
    if (v !== 0 || dth !== 0) {
      const h = hitAt(ne, nn, nth);
      if (!h) { e = ne; n = nn; th = nth; for (const C of [...ghost]) if (!coHit(e, n, th, [C]).length) ghost.delete(C) }
      else { if (Math.abs(v) > .4) toast(h); v *= -.15; if (Math.abs(v) < .2) v = 0 } }
    // výška a natočenie zo 4 kolies
    const c2 = Math.cos(th), s2 = Math.sin(th), wh = (a2, b2) => { const pe = e + c2 * a2 - s2 * b2, pn = n + s2 * a2 + c2 * b2; return hG(pe, pn) + onPath(pe, pn) };
    const hFL = wh(.75, .55), hFR = wh(.75, -.55), hRL = wh(-.75, .55), hRR = wh(-.75, -.55), yT = (hFL + hFR + hRL + hRR) / 4;
    yS = yS == null ? yT : yS + (yT - yS) * Math.min(1, dt * 12);
    const fw = W(Math.cos(th), Math.sin(th), 0).sub(W(0, 0, 0)).normalize();   // smer jazdy vo svete
    F.copy(fw).multiplyScalar(1.5).setY((hFL + hFR - hRL - hRR) / 2);   // dopredu so sklonom
    const lf = W(-Math.sin(th), Math.cos(th), 0).sub(W(0, 0, 0)).normalize(); Z.copy(lf).multiplyScalar(1.1).setY((hFL + hRL - hFR - hRR) / 2);   // doľava so sklonom
    Y.crossVectors(Z, F).normalize(); if (Y.y < 0) Y.negate(); X.copy(F).normalize().negate(); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X).normalize();
    mB.makeBasis(X, Y, Z); q.setFromRotationMatrix(mB); car.quaternion.slerp(q, camInit ? Math.min(1, dt * 10) : 1);
    car.position.copy(W(e, n, yS));
    for (const f of car.userData.front) f.rotation.y = st;
    // HUD
    const kmh = Math.round(Math.abs(v) * 3.6); hud.innerHTML = `<b>${kmh}</b> km/h${v < -.05 ? " ⟲" : ""}${o.hud ? " · " + o.hud(e, n) : ""}`;
    if (tst.style.opacity === "1" && now - msgT > 1800) tst.style.opacity = "0";
    // kamera za vozíkom
    if (!drag && now - lastDrag > 1200 && Math.abs(v) > .3) camYaw *= Math.pow(.2, dt);
    const D = camFar ? 15 : 6.5, Hc = camFar ? 7 : 2.7, cy = th + camYaw, ce = e - Math.cos(cy) * D, cn = n - Math.sin(cy) * D;
    ct.copy(W(ce, cn, Math.max(yS + Hc, hG(ce, cn) + 1.2)));
    lookT.copy(W(e + Math.cos(cy) * 4, n + Math.sin(cy) * 4, yS + 1.2));
    if (!camInit) { cp.copy(ct); camInit = true } else cp.lerp(ct, 1 - Math.exp(-dt * 5));
    const gmin = hG(cp.x, -cp.z) + .8; if (cp.y < gmin) cp.y = gmin;
    camera.position.copy(cp); camera.lookAt(lookT);
  }
  function stop() {
    if (stopped) return; stopped = true;
    scene.remove(car); car.traverse(m => { if (m.isMesh) m.geometry.dispose() });
    ui.remove(); css.remove(); document.body.classList.remove("cartmode");
    removeEventListener("keydown", kd, true); removeEventListener("keyup", ku, true); removeEventListener("blur", blur);
    dom.removeEventListener("pointerdown", pd); removeEventListener("pointermove", pm); removeEventListener("pointerup", pu); removeEventListener("pointercancel", pu);
    camera.near = near0; camera.far = far0; camera.updateProjectionMatrix();
    if (o.onExit) o.onExit({ e, n, th });
  }
  return { tick, stop, info: () => ({ e, n, th, v, colliders: CO.length, ghost: ghost.size, msg: lastMsg }), set: (a, b, c) => { e = a; n = b; th = c; v = 0; yS = null; camInit = false } };
}
