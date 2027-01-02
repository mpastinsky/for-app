// Prenájom golfového vozíka v 3D prehľade (Martin 9.12.2026): voľná jazda po celom areáli ako virtuálna prehliadka.
// Vozík ide po teréne (výška + sklon zo 4 kolies), na chodníku/ceste je o pás vyššie, do bunkra nevojde, stromy (kmene, kríky, tuje)
// a budovy ho zastavia. v307 (Martin 9.12.): rýchlejší (chodník 32 km/h, tráva 24, cúvanie 12); po greene sa dá jazdiť, kolesá nechávajú stopy;
// do vody sa dá vojsť, ďalej od brehu sa vozík utopí → „Utopený vozík“ a späť na prehľad. Počas jazdy sú skryté biele čiary jamiek.
// Ovládanie: mobil = tlačidlá ◀ ▶ (zatáčanie) a Plyn / Brzda-cúvanie, počítač = WASD alebo šípky (+ medzerník brzda).
// Kamera ide za vozíkom; ťahom po obrazovke sa dá rozhliadnuť (po pustení sa vráti za vozík). Nič sa neukladá.
import { cartModel, fatWheels, glassCracks, loadGlass, saveGlass } from "./clubhouse.js";
import { brkOf } from "./breakall.js";
import { WHEEL_Z } from "./steerwheel.js";
import { loadGolfer, seatDriver, lookOf } from "./golfer.js";
import { perCamera } from "./percam.js";
import { roofMap } from "./roof.js";

export function startCart(o) {
  const SID = "c" + (o.split || 0) + "_" + Math.random().toString(36).slice(2, 6);   // v420: zvuk motora (každý vozík vlastný)
  const { THREE, scene, camera, renderer, W } = o, dom = renderer.domElement;
  // v323 (Martin): podchod pod cestou – vnútri rovné dno tunela (bez hrboľov terénu), bočné steny nepustia vozík von, hore na cestu sa vnútri nedá dostať
  // o.tunnels: [{ e, n, d:[os tunela], r:[os cesty], Lt, w, ts, floor, road }]; tunLow = vozík je dole (pod úrovňou cesty), nie na moste
  const TUN = o.tunnels || []; let tunLow = false;
  const tunLoc = (T, x, y) => { const dx = x - T.e, dy = y - T.n; return [dx * T.d[0] + dy * T.d[1], dx * T.r[0] + dy * T.r[1]] };
  // v574: vozík postavený na miesto bez známej výšky (štart, návrat): na moste stojí hore, dole len keď je v otvore a mieri pozdĺž podchodu
  const tunStart = (T, a, b) => Math.abs(a) >= T.Lt / 2 + .4 || Math.abs(b) < T.w / 2 && Math.abs(Math.cos(th) * T.d[0] + Math.sin(th) * T.d[1]) > .7;
  // v328 (Martin: „spadol som pod cestu“, „chodník hrboľatý“): dole = rovné dno + dlhá hladká rampa len v koridore otvoru (|b| < w/2);
  // hore (na moste) = úroveň cesty; steny podchodu (w/2 < |b| < ts) sú pevné od dna až po cestu
  const hG0 = TUN.length ? (x, y) => { const h0 = o.hG(x, y);
    for (const T of TUN) { const [a, b] = tunLoc(T, x, y); if (Math.abs(b) > T.ts + 3.5 || Math.abs(a) > T.Lt / 2 + T.ramp) continue;
      if (!tunLow) { if (Math.abs(a) < T.Lt / 2 + .4) return Math.max(h0, T.road); return h0 }   // most: cesta, nie diera do podchodu
      if (Math.abs(b) > T.w / 2 + .6 || Math.abs(b) > T.ts + 1) return h0;
      if (Math.abs(a) < T.Lt / 2 + .2) return T.floor + .03;   // vnútri rovné dno tunela
      return h0 + onPath0(x, y) } return h0 } : o.hG;   // rampy: hladký profil chodníka (o.hG = vyrovnaná výška chodníka, ako jeho pás)
  // v472 (Martin: zasekávanie pri tribúne/Halfway, „vyjsť po schodoch a vyskočiť“): podlahy objektov (pódium, schody, terasa) – o.floors [{b:[x0,x1,y0,y1], h:(x,y)=>výška|null}]
  // vozík ide po ich povrchu; strmý schod (> FL_STEP) je hrana, ktorú nevyjde; z okraja podlahy vozík spadne/vyletí (let, dopad na pruženie)
  const FLS = (o.floors || []).filter(F => F && F.b && F.h), FL_STEP = .3;
  const hFl = (x, y) => { let r = null; for (const F of FLS) if (x >= F.b[0] && x <= F.b[1] && y >= F.b[2] && y <= F.b[3]) { const h = F.h(x, y); if (h != null && (r == null || h > r)) r = h } return r };
  // v746 (Martin 2.1.: „umožni vyskočiť vozíkom na strechu“): RF = vozík je na streche (alebo tesne nad ňou). Vtedy je povrchom strecha (lib/roof.js), nie zem pod ňou; zo zeme strecha povrch nie je.
  // Za okrajom strechy platí výška RFy, kým je nad strechou stred alebo zadná náprava vozíka – potom spadne. ROOF_LO = nižšie plochy (stoly, kapoty) strechou nie sú.
  const RFM = o.roofs ? roofMap(THREE, () => o.roofs) : null, ROOF_LO = 1.6, ROOF_T = 1.5; let RF = false, RFy = 0; const rTop = () => (air ? yS : Math.max(yS, RFy)) + ROOF_T;
  const roofAt = (x, y, max) => RFM ? RFM.at(x, y, max, hGb(x, y) + ROOF_LO) : null;
  const hG = (x, y) => { const g = hGb(x, y); if (!RF) return g; const h = roofAt(x, y, rTop()); return Math.max(g, h ?? RFy) };
  // na streche: strmý schod (vikier) alebo stena vyššej časti domu
  const roofWall = (e, n, th) => { const c = Math.cos(th), s = Math.sin(th);
    for (const [a, b] of RPT) { if (a * v < 0) continue; const pe = e + c * a - s * b, pn = n + s * a + c * b, h1 = roofAt(pe, pn, 1e9); if (h1 == null) continue; if (h1 > rTop()) return true;
      const k = .3 / Math.hypot(a, b), h0 = roofAt(pe - (c * a - s * b) * k, pn - (s * a + c * b) * k, rTop()); if (h0 != null && h1 - h0 > .45) return true } return false };
  const roofTick = () => { if (!RFM || yS == null) { RF = false; return } const h = roofAt(e, n, yS + (RF ? .9 : .6)); if (h != null) { RF = true; RFy = h; return }
    if (!RF) return; const q = v < 0 ? .75 : -.75; if (!air && roofAt(e + Math.cos(th) * q, n + Math.sin(th) * q, rTop()) != null) return;
    RF = false; if (!air) { air = true; vY = Math.min(0, vYg); airP = 0; JMP = { slow: false }; const d = v < 0 ? -1 : 1; if (Math.abs(v) < 3.2) v = d * 3.2 } };   // zišiel z okraja: dosť rýchlo, aby nepadal cez stenu
  const hGb = FLS.length ? (x, y) => { const g = hG0(x, y), f = hFl(x, y); return f != null && f > g ? f : g } : hG0;
  // hrana podlahy: bod p je o viac než FL_STEP vyššie než bod kúsok bližšie k stredu vozíka (stena pódia, nie schod)
  const flWall = (e, n, th) => { if (!FLS.length) return false; const c = Math.cos(th), s = Math.sin(th);
    for (const [a, b] of [[HL, HW], [HL, -HW], [-HL, HW], [-HL, -HW], [HL + .05, 0], [-HL - .05, 0], [0, HW + .02], [0, -HW - .02]]) { const pe = e + c * a - s * b, pn = n + s * a + c * b, f = hFl(pe, pn); if (f == null) continue;
      if (a * v < -.05 && b === 0 || a * v < -.05 && Math.abs(v) > .05 && a !== 0) continue;   // hrana za vozíkom ho pri jazde dopredu nedrží (a naopak)
      const l = Math.hypot(a, b), k = .3 / l, h1 = hG(pe, pn), h0 = hG(pe - (c * a - s * b) * k, pn - (s * a + c * b) * k); if (h1 - h0 > FL_STEP && (yS == null || h1 - yS > FL_STEP)) return true }
    return false };
  const tunWall = (x, y) => { for (const T of TUN) { const [a, b] = tunLoc(T, x, y); if (Math.abs(a) < T.Lt / 2 + .3 && Math.abs(b) > T.w / 2 - .05 && Math.abs(b) < T.ts && (tunLow || (yS ?? -1e9) < T.road - .6)) return true } return false };
  const V_PATH = 90 / 3.6, V_GRASS = 68 / 3.6, V_SAND = 27 / 3.6, V_SANDF = 58 / 3.6, V_WATER = 18 / 3.6, V_REV = 30 / 3.6,   // v316 (Martin): ďalších 1,5× (v310: 60/45/18/12)
      // v308: ešte rýchlejší, bunker povolený (pomalší)
    WB = 1.5, HL = 1.15, HW = .58, RPT = [[HL, HW], [HL, -HW], [-HL, HW], [-HL, -HW], [HL, 0], [-HL, 0]];
  // ---------- prekážky ----------
  // stromy do mriežky 10 m: [e, n, polomer kolízie] – kmeň listnáča/borovice ~0,35–0,6 m, ker a tuja skoro celou korunou
  const TG = new Map(), TC = 10, tk = (i, j) => i * 100003 + j;
  // v385 (Martin): malými kríkmi vozík vždy prejde – len pribrzdí (odpor prútov) a lístie odletí; stromy ostávajú prekážkou
  // v626 (Martin 28.12.): aj malé tuje (do SOFT_H, napr. plot pri odpalisku 3) – nahnú sa, lístie šuchoce, vozík prejde; vysoké tuje pri hlavnej ceste (8 m) ostávajú pevné
  const SOFT_H = 4.5, SG = new Map(), soft = (kd, h) => (kd === "k" || kd === "m" || kd === "t") && (h || 0) <= SOFT_H;
  const softAdd = (e, n, r, h, src) => { const key = tk(Math.floor(e / TC), Math.floor(n / TC)); let L = SG.get(key); if (!L) SG.set(key, L = []); L.push([e, n, Math.max(.4, r), h || 1.5, src]) };
  for (const t of o.trunks || []) { const [e, n, rad, , kd, h, r] = t; if (soft(kd, h)) { softAdd(e, n, (r || 1) * .8, h, t); continue }
    const key = tk(Math.floor(e / TC), Math.floor(n / TC)); let L = TG.get(key); if (!L) TG.set(key, L = []); L.push([e, n, Math.max(.25, rad)]) }   // v310: hra jamky – kmene s polomerom
  for (const t of o.trees || []) { const [e, n, r, h, kd] = t; if (soft(kd, h)) { softAdd(e, n, (r || 1) * .8, h, t); continue }
    const rad = kd === "k" || kd === "t" || kd === "w" || kd === "m" ? Math.max(.5, (r || 1.5) * .7) : kd === "p" ? .9 : Math.min(.6, .3 + (h || 8) * .015);
    const key = tk(Math.floor(e / TC), Math.floor(n / TC)); let L = TG.get(key); if (!L) TG.set(key, L = []); L.push([e, n, rad]) }
  // krík pod vozíkom (stred alebo predok/zadok): najväčší prekryv → [e, n, r, h, hĺbka 0–1, tuja?]; hit(rastlina, hĺbka) sa zavolá pre každú, ktorej sa vozík dotýka
  const softAt = (e, n, th, hit) => { const c = Math.cos(th), s = Math.sin(th); let best = null;
    for (const k of [HL * .8, 0, -HL * .8]) { const x = e + c * k, y = n + s * k, i = Math.floor(x / TC), j = Math.floor(y / TC);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const L = SG.get(tk(a, b)); if (L) for (const B of L) { const d = Math.hypot(B[0] - x, B[1] - y), q = 1 - d / (B[2] + HW); if (q <= 0) continue; if (hit) hit(B, q); if (!best || q > best[4]) best = [B[0], B[1], B[2], B[3], Math.min(1, q), !!(B[4] && B[4].bend)] } } }
    return best };
  // v626: nakláňanie tují – stránka dá rastline (o.trees / o.trunks) funkciu bend(x, y) = náklon v radiánoch na východ/sever (kreslenie), tu je pružina:
  // vozík ju tlačí v smere jazdy a do strany, po prejdení sa vráti s doznievajúcim kývaním. Stav je na rastline (s.*), aby sa viac vozíkov (TV) nehádalo.
  const LEAN_MAX = .4, LNS = new Set();
  const leanHit = (B, q, now) => { const t = B[4]; if (!t || !t.bend) return; const s = t.lean || (t.lean = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, hitT: 0, stepT: now });
    if (!LNS.has(t)) { LNS.add(t); if (now - s.stepT > 100) s.stepT = now }
    const dx = B[0] - e, dy = B[1] - n, d = Math.hypot(dx, dy) || 1, f = Math.max(-1, Math.min(1, v / 2)), x = Math.cos(th) * f + dx / d * .5, y = Math.sin(th) * f + dy / d * .5, l = Math.hypot(x, y) || 1, A = LEAN_MAX * Math.min(1, q * 1.8);
    s.tx = x / l * A; s.ty = y / l * A; s.hitT = now };
  const leanStep = now => { for (const t of LNS) { const s = t.lean; let dt = Math.min(.05, (now - s.stepT) / 1000); if (dt <= 0) continue; s.stepT = now;
      const on = now - s.hitT < 80, K = on ? 90 : 55, D = on ? 15 : 3.2, tx = on ? s.tx : 0, ty = on ? s.ty : 0;
      for (; dt > 0; dt -= .0125) { const h = Math.min(dt, .0125); s.vx += ((tx - s.x) * K - s.vx * D) * h; s.vy += ((ty - s.y) * K - s.vy * D) * h; s.x += s.vx * h; s.y += s.vy * h }
      if (!on && Math.hypot(s.x, s.y) < .004 && Math.hypot(s.vx, s.vy) < .03) { s.x = s.y = s.vx = s.vy = 0; LNS.delete(t) }
      t.bend(s.x, s.y) } };
  const leanOff = () => { for (const t of LNS) { t.lean = null; t.bend(0, 0) } LNS.clear() };
  // chodníky a cesty (výška pásu nad terénom) – úseky do mriežky 8 m
  const PG = new Map(), PC = 8;
  for (const P of o.paths || []) { const hw = (P.w || 2.4) / 2 + .1, lift = P.lift || .15;
    for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i], s = [a[0], a[1], b[0], b[1], hw, lift];
      for (let x = Math.floor((Math.min(a[0], b[0]) - hw) / PC); x <= Math.floor((Math.max(a[0], b[0]) + hw) / PC); x++)
        for (let y = Math.floor((Math.min(a[1], b[1]) - hw) / PC); y <= Math.floor((Math.max(a[1], b[1]) + hw) / PC); y++) { const k = tk(x, y); let L = PG.get(k); if (!L) PG.set(k, L = []); L.push(s) } } }
  const inTunZ = (x, y) => { for (const T of TUN) { const [a, b] = tunLoc(T, x, y); if (Math.abs(b) < T.ts + 1 && Math.abs(a) < T.Lt / 2 + T.ramp) return true } return false };
  const onPath = (e, n) => RF ? 0 : tunLow && inTunZ(e, n) ? 0 : onPath0(e, n);   // (v328: hG v koridore už obsahuje chodník)   // v323: v podchode je povrch dno/rampa (hG), nie cesta nad ním
  const onPath0 = (e, n) => { const L = PG.get(tk(Math.floor(e / PC), Math.floor(n / PC))); if (!L) return 0; let best = 0;
    for (const [ax, ay, bx, by, hw, lift] of L) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((e - ax) * vx + (n - ay) * vy) / l)), d = Math.hypot(e - ax - vx * t, n - ay - vy * t);
      if (d < hw && lift > best) best = lift } return best };
  // plochy, kam vozík nesmie (voda, greeny, bunkre) – polygóny s obálkou
  const BL = (o.blocks || []).filter(B => B.P && B.P.length > 2).map(B => { const xs = B.P.map(p => p[0]), ys = B.P.map(p => p[1]); return { P: B.P, m: B.m, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } });
  // voda a greeny (v307): vjazd povolený; voda – hĺbka podľa vzdialenosti od brehu, green – stopy kolies
  const zone = L => (L || []).filter(P => P && P.length > 2).map(P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return { P, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } });
  const WZ = zone(o.water), GZ = zone(o.greens), SZ = zone(o.sand), TZ = zone(o.tees);
  const inZ = (Z, x, y) => { for (const B of Z) if (x > B.b[0] && x < B.b[1] && y > B.b[2] && y < B.b[3] && pip(B.P, x, y)) return B; return null };
  const edgeD = (P, x, y) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l)); m = Math.min(m, Math.hypot(x - ax - vx * t, y - ay - vy * t)) } return m };
  const pip = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c };
  // budovy a objekty: každá viditeľná sieť = kváder v jej vlastných súradniciach (otočené budovy sedia presne)
  const CO = [], tmpB = new THREE.Box3();
  scene.updateMatrixWorld(true);
  const visible = x => { for (let p = x; p; p = p.parent) if (!p.visible) return false; return true };
  for (const root of o.colliders || []) root.traverse(m => { if (!m.isMesh || !m.geometry || !visible(m)) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone();
    if (g.type === "LatheGeometry") { b.min.x = Math.max(b.min.x, -1); b.max.x = Math.min(b.max.x, 1); b.min.z = Math.max(b.min.z, -1); b.max.z = Math.min(b.max.z, 1) }   // „hríb“: len stĺp, pod strechou sa dá jazdiť
    tmpB.copy(b).applyMatrix4(m.matrixWorld); if (tmpB.max.y - tmpB.min.y < .3) return;
    if (m.userData.pad) { const q = m.userData.pad; for (const a of ["x", "z"]) if (b.max[a] - b.min[a] < .5) { b.min[a] -= q; b.max[a] += q } }   // v353: tenká tabuľa – hrubší kváder
    CO.push({ m, b, inv: m.matrixWorld.clone().invert(), wb: tmpB.clone().expandByScalar(2.5) }) });
  const B0 = o.bounds, pv = new THREE.Vector3(), pl = new THREE.Vector3();
  let curPose = null;
  let airH = 0;   // v547: výška nad zemou pri skoku – vozík preletí ponad nízke objekty
  const ghost = new Set();   // objekty, v ktorých vozík stojí na začiatku (prístrešok) – kým z nich nevyjde, nebrzdia
  const coHit = (e, n, th, list) => { if (RF) return []; const c = Math.cos(th), s = Math.sin(th), g = hG(e, n), wp = W(e, n, g), out = [];
    for (const C of list) { const ud = C.m.userData; if (ud.dyn && C.rev !== ud.rev) { C.rev = ud.rev; C.inv.copy(C.m.matrixWorld).invert(); C.wb.copy(C.b).applyMatrix4(C.m.matrixWorld).expandByScalar(2.5) }   // v527: pohyblivá prekážka (krídlo brány)
      if (ud.noColl || ud.brk && ud.brk.off || !C.wb.containsPoint(pv.set(wp.x, C.wb.min.y + .1, wp.z))) continue;
      for (const [a, b] of [[HL, HW], [HL, -HW], [-HL, HW], [-HL, -HW], [0, HW + .02], [0, -HW - .02], [HL + .05, 0], [-HL - .05, 0]]) { const pe = e + c * a - s * b, pn = n + s * a + c * b, ph = hG(pe, pn) + airH;
        let hit = false; for (const y of [.45, 1.5]) { pl.copy(W(pe, pn, ph + y)).applyMatrix4(C.inv); if (C.b.containsPoint(pl)) { hit = true; break } }
        if (hit) { out.push(C); break } } }
    return out };
  const isRail = C => { const b = C.m.userData.brk; return !!b && b.snd === "rail" };
  // v598: dlhý krok (rýchla jazda, zošmyknutie, šmyk) nesmie preskočiť tenké zvodidlo – kontrola po 0,25 m
  const railPath = (e0, n0, t0, e1, n1, t1) => { const ns = Math.ceil(Math.hypot(e1 - e0, n1 - n0) / .25); for (let k = 1; k < ns; k++) { const f = k / ns; if (coHit(e0 + (e1 - e0) * f, n0 + (n1 - n0) * f, t0 + (t1 - t0) * f, RLS).length) return true } return false };
  const RLS = CO.filter(isRail);
  let hitTree = null, edgeGo = false, edgeOK = false, hitCO = null;
  const hitAt = (e, n, th, CL = CO) => { hitCO = null;   // CL: užší zoznam objektov (odskok – len blízke okolie)
    if (o.out ? o.out(e, n) : e < B0[0] || e > B0[1] || n < B0[2] || n > B0[3]) { if (o.onEdge && edgeOK && !edgeGo && !drownT && !flipT) { edgeGo = true; toast("🗺️ Pokračuješ po celom ihrisku…"); setTimeout(() => o.onEdge({ e, n, th }), 350) } return o.onEdge ? "🗺️ Celé ihrisko" : "🚧 Tu končí areál" }   // v349 (Martin): z jamky (napr. akadémia) ďalej po celom areáli – prechod do prehľadu s vozíkom
    if (RF) return roofWall(e, n, th) ? "🧱 Vysoký schod" : null;
    const c = Math.cos(th), s = Math.sin(th);
    for (const k of [HL - .1, 0, -HL + .1]) { const x = e + c * k, y = n + s * k; for (const B of BL) if (x > B.b[0] && x < B.b[1] && y > B.b[2] && y < B.b[3] && pip(B.P, x, y)) return B.m }
    for (const k of [-.8, 0, .8]) { const x = e + c * k, y = n + s * k, i = Math.floor(x / TC), j = Math.floor(y / TC);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const L = TG.get(tk(a, b)); if (L) for (const [te, tn, r] of L) if (Math.hypot(te - x, tn - y) < r + .62) { hitTree = [te, tn, r]; return "🌳 Strom" } } }
    let H = coHit(e, n, th, CL).filter(C => !ghost.has(C)); if (H.some(isRail)) { hitCO = H; return "🏠 Prekážka" }   // v598: zvodidlo nikdy nie je „duch“ (nižšie), inak by ním vozík prešiel
    if (H.length && curPose) { const P = curPose(); if (coHit(P[0], P[1], P[2], CO).length) { for (const C of H) ghost.add(C); H = [] } }   // v488: vozík už v prekážke (napr. zadná stena prístrešku po šmyku/odtlačení) – smie z nej vyjsť, nezasekne sa
    if (H.length) { hitCO = H; return "🏠 Prekážka" }
    if (TUN.length) for (const [a3, b3] of [[HL, HW], [HL, -HW], [-HL, HW], [-HL, -HW]]) if (tunWall(e + c * a3 - s * b3, n + s * a3 + c * b3)) return "🧱 Stena podchodu";
    if (flWall(e, n, th)) return "🧱 Vysoký schod";
    return null };
  // ---------- vozík ----------
  const car = cartModel(THREE, { rental: true, steer: true }); scene.add(car);
  // plameň nitra: dva svietiace kužele za zadnou nápravou, blikajú; po pustení zhasnú
  let flameT = -1e9, FLM = null; const flame = (now, on, dt) => { if (!FLM) { if (!on) return; FLM = new THREE.Group(); for (const [c, r, l, op] of [[0xff7a1a, .1, .95, .55], [0xffe27a, .06, .6, .8], [0x9fd4ff, .035, .3, .9]]) for (const z of [-.3, .3]) { const g = new THREE.ConeGeometry(r, l, 12, 1, true).rotateZ(-Math.PI / 2).translate(l / 2, 0, 0), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(1.3, .36, z); m.userData.noColl = 1; m.renderOrder = 6; FLM.add(m) } FLM.userData.k = 0; car.add(FLM) }
    const k = FLM.userData.k += ((on ? 1 : 0) - FLM.userData.k) * Math.min(1, dt * 12); FLM.visible = k > .03; if (FLM.visible) for (const m of FLM.children) m.scale.set(k * (.75 + Math.random() * .5), k * (.9 + Math.random() * .2), k * (.9 + Math.random() * .2)); if (on && Math.random() < .5) smoke(e - Math.cos(th) * 1.9, n - Math.sin(th) * 1.9, -Math.cos(th) * 2, -Math.sin(th) * 2, .3) };
  let DRV = null, drvW = ""; const seat = () => { const w = lookOf(o.slot); if (w === drvW) return; drvW = w; loadGolfer(THREE, w).then(G => { if (!car.parent || drvW !== w) return; if (DRV) { car.remove(DRV.obj); DRV.dispose() } DRV = seatDriver(THREE, G, car) }).catch(e => console.warn(e)) }; seat();   // v603: vodič = postava hráča (o.slot), pri zmene výberu alebo profilu sa vymení   // v587 (Martin 26.12.: „daj ho do hry aj za golfový vozík“): golfista za volantom, ruky idú s volantom
  const GLS = o.glass || loadGlass(); glassCracks(THREE, car, GLS);   // v408: prasknuté čelné sklo (od loptičky) ostáva, kým nedostaneš nový vozík
  let wSpin = 0, inBush = null, leafT = 0, e = o.start.e, n = o.start.n, th = o.start.th, v = 0, st = 0, yS = null, camYaw = 0, sink = 0, drownT = 0, lastMark = null, greenWarn = false,
    camMode = 0, lkD = 0, lkT = 0, lkP = 0, lastDrag = 0, lastMsg = "", msgT = 0,
    air = false, vY = 0, vYg = 0, airP = 0, tip = 0, bumpT = 0, roll = 0, flipT = 0, flipS = 0, flipW = 0, flipA = 0, flipA0 = 0, flipK = 0;   // v316: skok a prevrátenie
  curPose = () => [e, n, th];
  // v724 (Martin 30.12.: „neumožni vozíkom prejsť alebo zraziť súpera, ak triafa do loptičky … prirodzene uhni s vozíkom bez zastavenia“): o.people() = [[e, n, polomer]] postáv na ihrisku.
  // Vozík mieriaci na postavu sa včas sám stočí na bližšiu voľnú stranu (čím ďalej, tým jemnejšie), rýchlosť ostáva; kruh okolo postavy je nepriechodný a vozík po ňom len skĺzne.
  let AVS = 0, AVN = 0; const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), sideFree = (x, y) => !(o.out ? o.out(x, y) : x < B0[0] || x > B0[1] || y < B0[2] || y > B0[3]) && !hitAt(x, y, th) && !inZ(WZ, x, y);
  const avoidW = (PP, w, now) => { const V = Math.abs(v); if (V < .2) return w; const tr = th + (v < 0 ? Math.PI : 0); let B = null;
    for (const [x, y, R] of PP) { const d = Math.hypot(x - e, y - n), rel = wrapA(Math.atan2(y - n, x - e) - tr), half = (d <= R ? Math.PI / 2 : Math.asin(R / d)) + .03; if (d < R + 1.5 + V * 1.5 && Math.abs(rel) < half && (!B || d < B.d)) B = { x, y, R, d, rel, half } }
    if (!B) return w; if (now - AVN > 700) { AVS = Math.abs(B.rel) > .06 ? -Math.sign(B.rel) : Math.sign(w) || 1; const ok = q => sideFree(B.x - Math.sin(tr) * q * (B.R + .3), B.y + Math.cos(tr) * q * (B.R + .3)); if (!ok(AVS) && ok(-AVS)) AVS = -AVS } AVN = now;
    const need = B.half + AVS * B.rel, q = Math.min(3.5, 2 * need * V / Math.max(.6, B.d - B.R + .6)); return AVS * Math.max(q, w * AVS) };
  const avoidP = (PP, x, y) => { for (const [px, py, R] of PP) { const d0 = Math.hypot(e - px, n - py), d = Math.hypot(x - px, y - py) || 1e-6, m = Math.min(R, d0); if (d < m) { x = px + (x - px) / d * m; y = py + (y - py) / d * m } } return [x, y] };
  let sq = 0, sqV = 0, landT = 0, good = null, goodT = 0, stuckT = 0; let flDrop = false, lastHit = 0, wedgeT = 0;
  // najbližšia voľná poloha (rovnaký smer, potom pootočený), kde sa dá pohnúť vpred aj vzad; r0 = min. posun
  const pushOut = (r0 = 0) => { const ok = (a, b, t) => !hitAt(a, b, t) && (!hitAt(a + Math.cos(t) * .35, b + Math.sin(t) * .35, t) || !hitAt(a - Math.cos(t) * .35, b - Math.sin(t) * .35, t));
    for (let r = Math.max(.25, r0); r <= 4; r += .25) for (const dt2 of [0, .5, -.5, 1.57]) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, pe = e + Math.cos(a) * r, pn = n + Math.sin(a) * r, t = th + dt2;
      if (ok(pe, pn, t) && !inZ(WZ, pe, pn)) { e = pe; n = pn; th = t; v = 0; yS = hG(e, n) + onPath(e, n);   /* v574 (Martin 25.12.: „vozík sa prepadne dole“): vyslobodený vozík ostáva na svojej úrovni – s yS = null sa pri zvodidlách na moste ocitol v podchode */ return true } }
    return false };   // v322: pruženie (stlačenie m, rýchlosť) – po dopade dosadne, jemne dokmitne
  // v543 (Martin 23.12.: „nevracajme vozík na nejaké miesto, ale nech vozík odskočí“): tlačidlo vpravo / H = krátky skok z miesta, kde vozík stojí,
  // na najbližšie voľné miesto – najradšej ~2,6 m preč od prekážky, do ktorej tlačil (dopredu narazil → odskočí dozadu)
  // v547 (Martin 23.12.: „ak držím šípku dopredu uskočí rovno, ak dozadu tak dozadu“): držaný plyn / spiatočka = skutočný skok v smere vozíka (rýchlosť ostáva, bežná fyzika letu
  // a nárazov), bez držania = odskok na voľné miesto. JMP.slow = skok z miesta: počká na výšku nad nízkou prekážkou, vysoká ho len nepustí ďalej (bez poškodenia)
  let JMP = null, HOP = null, hopL = false, hopT = -1e9, lastThr = 1;
  // v610 (Martin 28.12.: „ten skok daj skôr dopredu“): bez držania skočí dopredu (alebo šikmo dopredu, ak je pred ním prekážka); dozadu len keď vpredu niet miesta. auto = samovyslobodenie, to ide preč od prekážky
  // v746: strecha pred vozíkom – najbližšie miesto, kde sa zmestia všetky štyri kolesá → skok s takou výškou, aby preletel ponad okraj; ak je predok pod odkvapom, vozík najprv kúsok cúvne
  const roofHop = (now, dir) => { const y0 = yS, R = Math.min(10, 5 + Math.abs(v) * .6); if (!RFM || tunLow || !RFM.near(e, n, R + 2)) return false; const o0 = roofAt(e, n, 1e9); if (o0 != null && o0 > y0 + 1) return false;   // pod strechou (prístrešok) obyčajný skok
    const fit = (x, y, t) => { const c = Math.cos(t), s = Math.sin(t), q = [[0, 0], [.75, .55], [.75, -.55], [-.75, .55], [-.75, -.55]].map(([a, b]) => roofAt(x + c * a - s * b, y + s * a + c * b, 1e9)); if (q.some(h => h == null)) return null;
      const m = (q[1] + q[2] + q[3] + q[4]) / 4; return Math.abs(q[0] - m) < .35 && Math.abs(q[1] + q[4] - q[2] - q[3]) < .5 && Math.max(...q) - Math.min(...q) < 1.9 && Math.max(q[0], m) - y0 > (RF ? 1 : 1.9) && m - y0 < 9 ? m : null };
    let T = null; for (const da of [0, .2, -.2, .4, -.4]) { const t = th + da, c = Math.cos(t) * dir, s = Math.sin(t) * dir; for (let r = 1; r <= R; r += .25) { let m = fit(e + c * r, n + s * r, t); if (m == null) continue;
        for (const k of [.6, .3]) { const m2 = fit(e + c * (r + k), n + s * (r + k), t); if (m2 != null) { m = m2; r += k; break } } const w = r + Math.abs(da) * 2; if (!T || w < T.w) T = { w, r, t, m, e: e + c * r, n: n + s * r }; break } }
    if (!T) return false;
    const G = 9.81, ux = Math.cos(th) * dir, uy = Math.sin(th) * dir, arc = (up, B) => { const vu = Math.sqrt(2 * G * (T.m - y0 + up)); return { vu, B, t: 0, T: vu / G + Math.sqrt(2 * up / G), e0: e - ux * B, n0: n - uy * B, h0: th, e1: T.e, n1: T.n, h1: T.t, roof: 1 } };
    const cut = H => { let bad = 0; for (let k = 0; k <= 1; k += .04) { const t = k * H.T, y = y0 + H.vu * t - G / 2 * t * t, q = hopS(k), x = H.e0 + (H.e1 - H.e0) * q, z = H.n0 + (H.n1 - H.n0) * q, a0 = H.h0 + (H.h1 - H.h0) * q, c = Math.cos(a0), s = Math.sin(a0);
        for (const [a, b] of RPT) { const h = roofAt(x + c * a - s * b, z + s * a + c * b, 1e9); if (h != null && h > y + (k > .85 ? .8 : .05) && h < y + 2.05) bad++ } } return bad };
    const eo = edgeOK; edgeOK = false; let H = null, hb = 1e9; for (const B of [0, .4, .8, 1.2]) { if (B && hitAt(e - ux * B, n - uy * B, th)) break; for (let up = .8; up < 3; up += .4) { const a = arc(up, B), c = cut(a) + B * .1 + up * .1; if (c < hb) { hb = c; H = a } } } edgeOK = eo;
    hopT = now; HOP = H; H.x0 = e; H.y0 = n; H.P = H.pre = H.B ? .12 + H.B * .2 : 0; JMP = null; vY = H.vu; air = true; v = ex = ey = wy = vYg = 0; tip = airP = 0; stuckT = wedgeT = 0; return true };
  const hopS = k => { const q = Math.max(0, (k - .22) / .78); return q * q * (3 - 2 * q) };   // najprv hore, potom dopredu
  const hop = auto => { const now = performance.now(); if (stopped || drownT || flipT || dead || HOP || air || yS == null || now - hopT < 350) return false;
    // v621 (Martin 28.12.: „nech neodskakuje tak, že sa zastaví, skôr normálne nadskočenie, ktoré poslúži aj keď sa vozík zasekne“): vozík nadskočí a ide ďalej svojou rýchlosťou;
    // zo státia sa pohne dopredu (držaná spiatočka = dozadu). Ak v tom smere nie je miesto alebo vozík väzí v prekážke, ten istý skok ho prenesie na voľné miesto. Bez hlásenia.
    const held = [...ptr.values()], f = key.f || held.includes("f"), b = key.b || held.includes("b"), hd = f && !b ? 1 : b && !f ? -1 : 0, dir = hd || (v < -.5 ? -1 : 1), v1 = Math.max(hd ? 3.6 : 2.4, v * dir), vUp = tunLow ? 1.7 : 4.4;
    if (!auto && roofHop(now, dir)) return true;
    if (RF) { const d = auto ? -lastThr : dir; hopT = now; JMP = { slow: true }; v = d * (auto ? 2.4 : v1); hopL = true; vY = vUp; air = true; ex = ey = wy = vYg = 0; tip = airP = 0; stuckT = wedgeT = 0; return true }   // zo strechy: obyčajný skok, za okrajom dopadne na zem
    // čistý test miesta: bez výnimiek pre objekty, v ktorých vozík práve väzí, a bez prechodu na celé ihrisko pri okraji
    const gh = [...ghost], cp0 = curPose, eo = edgeOK, ah0 = airH; ghost.clear(); curPose = null; edgeOK = false;
    const here = W(e, n, yS), near = CO.filter(C => C.m.userData.dyn || C.wb.distanceToPoint(here) < 14), free = (a, b, t) => !hitAt(a, b, t, near), gy = (a, b) => hG(a, b) + onPath(a, b);
    const clear = () => { const Y0 = Math.max(yS, gy(e, n)), T = 2 * vUp / 9.81, ch = Math.cos(th) * dir, sh = Math.sin(th) * dir; airH = 0; if (!free(e, n, th)) return false;
      for (let k = 1; k <= 8; k++) { const t = T * k / 8, pe = e + ch * v1 * t, pn = n + sh * v1 * t, g = gy(pe, pn), y = Y0 + vUp * t - 4.905 * t * t; airH = k < 8 ? Math.max(0, y - g) : 0; if (!free(pe, pn, th) || g - Y0 > 1.2 || k === 8 && (g - Y0 < -2.5 || !hd && inZ(WZ, pe, pn))) return false }
      return true };
    const restore = () => { airH = ah0; for (const C of gh) ghost.add(C); curPose = cp0; edgeOK = eo };
    if (!auto) { let go = v * dir >= 5; if (!go) try { go = clear() } catch (x) { restore(); throw x } airH = ah0; if (go) restore();
      if (go) { hopT = now; JMP = { slow: v * dir < 5 }; v = dir * v1; hopL = JMP.slow; yS = Math.max(yS, gy(e, n)); vY = vUp; air = true; ex = ey = wy = vYg = 0; tip = airP = 0; stuckT = wedgeT = 0; return true } }
    const y0 = Math.max(yS, gy(e, n)), pref = (auto ? lastThr > 0 : dir < 0) ? th + Math.PI : th, PW = auto ? .8 : 1.3, L = []; let best = null;
    try {
      for (const rs of [[1.8, 2.6, 3.4, 4.4], [5.5, 7, 9, 11]]) { L.length = 0;
        for (const r of rs) for (let k = 0; k < 16; k++) { const a = pref + k / 16 * 6.283, pe = e + Math.cos(a) * r, pn = n + Math.sin(a) * r, y1 = gy(pe, pn), dy = y1 - y0; if (dy > 1.2 || dy < -2.5 || inZ(WZ, pe, pn)) continue;
          for (const dt2 of [0, .5, -.5, 1.57]) { const t = th + dt2, c = Math.cos(t), s = Math.sin(t), sl = Math.max(Math.abs(gy(pe - s * .55, pn + c * .55) - gy(pe + s * .55, pn - c * .55)) / 1.1, Math.abs(gy(pe + c * .75, pn + s * .75) - gy(pe - c * .75, pn - s * .75)) / 1.5); if (sl > .45) continue;
            L.push([Math.abs(r - 2.6) + (1 - Math.cos(a - pref)) * PW + Math.abs(dt2) + Math.abs(dy) + sl * 2 + (inZ(SZ, pe, pn) ? .8 : 0), pe, pn, t, y1]) } }
        L.sort((a, b) => a[0] - b[0]);
        for (const c of L) { if (best && c[0] >= best[0]) break; const [q, pe, pn, t] = c, ct = Math.cos(t), sn = Math.sin(t);
          if (!free(pe, pn, t) || !free(pe + ct * .9, pn + sn * .9, t) && !free(pe - ct * .9, pn - sn * .9, t)) continue;   // po dopade sa musí dať pohnúť
          const D = Math.hypot(pe - e, pn - n); let bad = 0; for (let d = .5; d < D; d += .5) if (!free(e + (pe - e) * d / D, n + (pn - n) * d / D, th)) bad++;   // cez prekážku (plot, múr) len ak niet inej cesty
          const w = q + bad * .9; if (!best || w < best[0]) best = [w, pe, pn, t, c[4]] }
        if (best) break }
    } finally { restore() }
    hopT = now; const [, e1, n1, t1, y1] = best || [0, e, n, th, gy(e, n)], G = 9.81, up = tunLow ? .15 : .8;   // v podchode nízko pod stropom
    vY = Math.sqrt(2 * G * (Math.max(0, y1 - y0) + up)); HOP = { t: 0, T: vY / G + Math.sqrt(2 * (y0 + vY * vY / 2 / G - y1) / G), e0: e, n0: n, h0: th, e1, n1, h1: t1 };
    air = true; yS = y0; v = ex = ey = wy = vYg = 0; tip = airP = 0; stuckT = wedgeT = 0; return !!best };
  const hopTick = dt => { v = ex = ey = wy = 0; const H = HOP;
    if (H.pre > 0) { H.pre -= dt; const q = 1 - Math.max(0, H.pre) / H.P; e = H.x0 + (H.e0 - H.x0) * q; n = H.y0 + (H.n0 - H.y0) * q; return }
    H.t += dt; if (H.roof) { const k = Math.min(1, H.t / H.T), q = hopS(k); e = H.e0 + (H.e1 - H.e0) * q; n = H.n0 + (H.n1 - H.n0) * q; th = H.h0 + (H.h1 - H.h0) * q; if (k >= 1) { HOP = null; hopL = true; ghost.clear() } return }
    const k = Math.min(1, H.t / H.T); e = H.e0 + (H.e1 - H.e0) * k; n = H.n0 + (H.n1 - H.n0) * k; th = H.h0 + (H.h1 - H.h0) * k; if (k >= 1) { const c = Math.cos(Math.atan2(H.n1 - H.n0, H.e1 - H.e0) - th); if (Math.abs(c) > .5) v = c * Math.min(2, Math.hypot(H.e1 - H.e0, H.n1 - H.n0) / H.T); HOP = null; hopL = true; ghost.clear() } };   // v621: po doskoku sa ešte kúsok kotúľa v smere skoku
  const baseQ = new THREE.Quaternion(), BM = o.bumps || [];   // v319: kolíky na odpaliskách – koleso cez ne nadskočí
  // v316: štart pri greene (po dohraní jamky) – prvé voľné miesto smerom k ďalšiemu odpalisku (nie voda, strom, budova, bunker)
  // v405: seek "keep" = vozík, ktorý hráč zaparkoval (v hre jamky / pred odchodom z prehľadu) – ostane presne tam, posunie sa len z budovy či vody
  if (o.start.seek) for (let d = 0; d <= 60; d += 2) { const pe = o.start.e + Math.cos(th) * d, pn = o.start.n + Math.sin(th) * d; if (!hitAt(pe, pn, th) && !inZ(WZ, pe, pn) && (o.start.seek === "keep" || !inZ(SZ, pe, pn) && !inZ(GZ, pe, pn))) { e = pe; n = pn; break } }
  // v307: vozík pristavený pred prístreškom (už vonku, celý vidno), ak je tam voľno; v486: prenájom zaparkovaného vozíka (start.park) = štart presne na jeho mieste v prístrešku
  if (!o.noOut) { const inside = coHit(e, n, th, CO); for (const C of inside) ghost.add(C);
    if (o.start.seek !== "keep" && !o.start.park) for (const d of [5, 4, 3]) { const pe = e + Math.cos(th) * d, pn = n + Math.sin(th) * d; ghost.clear(); if (!hitAt(pe, pn, th)) { e = pe; n = pn; break } for (const C of inside) ghost.add(C) }
    ghost.clear(); for (const C of coHit(e, n, th, CO)) ghost.add(C) }
  else for (const C of coHit(e, n, th, CO)) ghost.add(C);   // v472: hra jamky – vozík zaparkovaný v objekte (napr. pri tribúne) sa nezasekne, kým z neho nevyjde
  // biele prerušované čiary jamiek počas jazdy preč
  const hidLines = []; if (o.hideLines !== false) scene.traverse(x => { if (x.isLine && x.visible && x.material && x.material.isLineDashedMaterial) { x.visible = false; hidLines.push(x) } });
  // stopy kolies na greene: jedna inštančná sieť (kruhový zásobník)
  // v338 (Martin): stopy (green, piesok, odpalisko) ostávajú – jedna spoločná sada pre všetky jazdy na tejto obrazovke, po vystúpení sa nemažú, 6000 odtlačkov (~900 m stopy)
  const MK = 6000, mkMesh = scene.userData.cartMk || new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .42).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), MK);
  if (!scene.userData.cartMk) { scene.userData.cartMk = mkMesh; mkMesh.count = 0; mkMesh.userData.i = 0; mkMesh.frustumCulled = false; mkMesh.renderOrder = 2; scene.add(mkMesh) }
  const mkM = new THREE.Matrix4(), mkQ = new THREE.Quaternion(), mkS = new THREE.Vector3(1, 1, 1), UPV = new THREE.Vector3(0, 1, 0);
  const mkC = new THREE.Color(); if (!mkMesh.instanceColor) mkMesh.setColorAt(0, mkC.set(0xffffff));
  const addMark = (pe, pn, ang, col) => { mkQ.setFromAxisAngle(UPV, ang); mkM.compose(W(pe, pn, hG(pe, pn) + .04), mkQ, mkS); const mkI = mkMesh.userData.i; mkMesh.setMatrixAt(mkI % MK, mkM); mkMesh.setColorAt(mkI % MK, mkC.set(col)); mkMesh.instanceColor.needsUpdate = true; mkMesh.userData.i = mkI + 1; mkMesh.count = Math.min(MK, mkI + 1); mkMesh.instanceMatrix.needsUpdate = true; if (window.__cartMark) try { window.__cartMark(pe, pn) } catch (e) {} };   // v473: TV počíta stopy pri jamke (šípka nad jamkou)
  // čľapnutie pri utopení: rozširujúce sa kruhy na hladine
  const rings = [];
  // v308: padajúce lístie pri náraze do stromu (ako pri zásahu loptičkou v hre) a piesok spod kolies v bunkri
  const LVm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .1), new THREE.MeshLambertMaterial({ color: 0x5f9a3a, side: THREE.DoubleSide }), 60); LVm.frustumCulled = false; LVm.count = 0; scene.add(LVm);
  const LV = [], lE = new THREE.Euler(), lQ = new THREE.Quaternion(), lS = new THREE.Vector3(), lM = new THREE.Matrix4(), lC = new THREE.Color();
  for (let i = 0; i < 60; i++) LVm.setColorAt(i, lC.setHSL(.24 + Math.random() * .08, .45, .3 + Math.random() * .15));
  const leafBurst = (x, y, z, k) => { if (window.SFX) SFX.leaves(k); for (let i = 0; i < k; i++) { if (LV.length >= 60) LV.shift(); LV.push({ x: x + (Math.random() - .5) * 2.4, y: y + (Math.random() - .5) * 2.4, z: z + (Math.random() - .3) * 2, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6, ph: Math.random() * 6, sp: 1.5 + Math.random() * 2, t: 0, s: .8 + Math.random() * .9 }) } };
  const SN = 160, sg = new THREE.BufferGeometry(), sPos = new Float32Array(SN * 3); sg.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const sPts = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfb684, size: .09, sizeAttenuation: true })); sPts.frustumCulled = false; scene.add(sPts);
  const SP = []; let sNext = 0;
  const sandKick = (pe, pn, dx, dy, k) => { const g = hG(pe, pn); for (let i = 0; i < k; i++) { const p = SP[sNext % SN] || (SP[sNext % SN] = {}); sNext++;
    Object.assign(p, { x: pe, y: pn, z: g + .1, vx: dx * (1 + Math.random() * 2) + (Math.random() - .5) * 1.2, vy: dy * (1 + Math.random() * 2) + (Math.random() - .5) * 1.2, vz: 1 + Math.random() * 2.2, g, t: 0 }) } };
  // v388: šmyk na mieste (plyn + brzda naraz) – dym/prach spod zadných kolies
  const MN = 70, mg = new THREE.BufferGeometry(), mPos = new Float32Array(MN * 3); mg.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
  const mPts = new THREE.Points(mg, new THREE.PointsMaterial({ color: 0xd8d4cc, size: .8, sizeAttenuation: true, transparent: true, opacity: .45, depthWrite: false, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(.5, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })() })); mPts.frustumCulled = false; scene.add(mPts);
  const SMK = []; let mNext = 0;
  const smoke = (pe, pn, dx, dy, zz) => { const p = SMK[mNext % MN] || (SMK[mNext % MN] = {}); mNext++; Object.assign(p, { x: pe, y: pn, z: hG(pe, pn) + (zz || .15), vx: dx + (Math.random() - .5) * .8, vy: dy + (Math.random() - .5) * .8, vz: .4 + Math.random() * .6, t: 0 }) };
  function fxTick(dt) {
    { let any = false; for (let k = 0; k < MN; k++) { const p = SMK[k]; if (!p || p.t > 1.6) { mPos[k * 3 + 1] = -1e4; continue } any = true; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= .96; p.vy *= .96;
      const w = W(p.x, p.y, p.z); mPos[k * 3] = w.x; mPos[k * 3 + 1] = w.y; mPos[k * 3 + 2] = w.z } mPts.visible = any; mg.attributes.position.needsUpdate = true }
    let i = 0; for (const l of LV) { l.t += dt; const g = hG(l.x, l.y) + .02; if (l.z > g) { l.z = Math.max(g, l.z - dt * (.9 + .5 * Math.sin(l.t * l.sp + l.ph))); l.x += (l.vx + Math.sin(l.t * l.sp + l.ph) * .5) * dt; l.y += (l.vy + Math.cos(l.t * l.sp * .8 + l.ph) * .4) * dt }
      lE.set(Math.sin(l.t * 3 + l.ph) * 1.2, l.ph + l.t * .7, l.z > g ? Math.cos(l.t * 2.5 + l.ph) : Math.PI / 2); lQ.setFromEuler(lE); lS.setScalar(l.s * Math.min(1, (8 - l.t) / 2));
      lM.compose(W(l.x, l.y, l.z), lQ, lS); LVm.setMatrixAt(i++, lM) }
    for (let k = LV.length - 1; k >= 0; k--) if (LV[k].t > 8) LV.splice(k, 1);
    LVm.count = i; LVm.instanceMatrix.needsUpdate = true;
    let any = false; for (let k = 0; k < SN; k++) { const p = SP[k]; if (!p || p.t > 1.2) { sPos[k * 3 + 1] = -1e4; continue } any = true; p.t += dt; p.vz -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(p.g, p.z + p.vz * dt);
      const w = W(p.x, p.y, p.z); sPos[k * 3] = w.x; sPos[k * 3 + 1] = w.y; sPos[k * 3 + 2] = w.z }
    sPts.visible = any; sg.attributes.position.needsUpdate = true }
  const q = new THREE.Quaternion(), mB = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3();
  const near0 = camera.near, far0 = camera.far, fov0 = camera.fov; camera.near = .3; camera.far = Math.min(far0, 4000); camera.updateProjectionMatrix();
  // ---------- ovládanie ----------
  const key = { f: 0, b: 0, l: 0, r: 0, sp: 0, nt: 0 }, ptr = new Map();
  const css = document.createElement("style"); css.textContent = `${o.hideCss || ""}body.cartmode .hole,body.cartmode .akl,body.cartmode .clubl,body.cartmode .rngl,body.cartmode .rp18,body.cartmode #fab18,body.cartmode #rec18,body.cartmode #rec3b,body.cartmode #me3b,body.cartmode #me3p,body.cartmode #rnd18,body.cartmode #pop18,body.cartmode #tees,body.cartmode #bar,body.cartmode #nav3,body.cartmode #top,body.cartmode #note{display:none!important}
#cartui{position:fixed;inset:0;z-index:30;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#cartui button{pointer-events:auto;touch-action:none;border:0;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#cartui .ret{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 226px);background:#fff;color:#14211a;font:700 .95rem system-ui;padding:10px 14px;border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .act{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 112px);background:#1f6b3a;color:#fff;font:800 1rem system-ui;padding:12px 18px;border-radius:14px;box-shadow:0 3px 12px rgba(0,0,0,.35);white-space:nowrap}
#cartui .ret.hot{background:#1f6b3a;color:#fff;animation:cpul 1.2s ease-in-out infinite}@keyframes cpul{50%{transform:scale(1.06)}}
#cartui .home{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 66px);width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.92);color:#14211a;font:700 1.35rem system-ui;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .home.hop{top:auto;right:21px;bottom:calc(env(safe-area-inset-bottom,0px) + 146px);width:60px;height:60px}
#cartui .home.wav{top:auto;right:21px;bottom:calc(env(safe-area-inset-bottom,0px) + 218px);width:60px;height:60px;font-size:1.9rem;line-height:1;padding:0}@media (max-height:520px){#cartui .home.wav{right:93px;bottom:calc(env(safe-area-inset-bottom,0px) + 146px)}}
#cartui.sunk>.ret,#cartui.sunk>.act,#cartui.sunk>.cam,#cartui.sunk>.home,#cartui.sunk>.kb,#cartui.sunk>.st,#cartui.sunk>.lk,#cartui.sunk>.pd{display:none!important}
#cartui .cam{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);width:46px;height:46px;border-radius:50%;background:rgba(15,61,43,.85);color:#fff;font-size:1.2rem;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .hud{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 70px);background:rgba(15,40,28,.85);color:#fff;font:600 .9rem system-ui;padding:6px 14px;border-radius:16px;white-space:nowrap}
#cartui .hud b{font-size:1.1rem}
#cartui .lean{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 154px);color:#fff;font:800 1rem system-ui;padding:7px 14px;border-radius:14px;white-space:nowrap}#cartui .lean:empty{display:none}
#cartui .tst{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 112px);background:#fff;color:#14211a;font:700 .9rem system-ui;padding:7px 14px;border-radius:14px;box-shadow:0 3px 10px rgba(0,0,0,.3);transition:opacity .3s;white-space:nowrap}
#cartui .st{position:absolute;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);width:136px;height:136px;border-radius:50%;background:rgba(255,255,255,.22);border:3px solid rgba(255,255,255,.75);box-shadow:0 3px 10px rgba(0,0,0,.3);pointer-events:auto;touch-action:none}
#cartui .lk{position:absolute;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 162px);width:60px;height:50px;border-radius:25px;background:rgba(13,26,38,.6);color:#fff;font:700 1.6rem/50px system-ui;padding:0;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.3);touch-action:none}#cartui .lk.r{left:90px}
#cartui .st i{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.35);font:normal 1.1rem system-ui;color:#14211a;display:flex;align-items:center;justify-content:center}
#cartui .pd{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;gap:10px;align-items:flex-end}
#cartui .pd .brk{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}#cartui .pd .brk.on{transform:translateX(-50%) scale(.96)}
#cartui .pd button{width:78px;border-radius:16px;color:#fff;font:800 .85rem system-ui;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#cartui .gas{height:120px;background:#1f8a4c}#cartui .brk{height:84px;background:#c0392b}
#cartui .drn .fb{display:flex;gap:10px;margin-top:14px;justify-content:center}#cartui .drn .fb button{font:800 1rem system-ui;padding:12px 16px;border-radius:14px;background:#fff;color:#14211a}#cartui .drn .fb button.pr{background:#1f8a4c;color:#fff}
#cartui button.on{filter:brightness(1.25);transform:scale(.96)}
#cartui .kb{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);color:#fff;font:600 .8rem system-ui;text-shadow:0 1px 3px #000;white-space:nowrap}
#cartui .drn{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:rgba(15,40,70,.92);color:#fff;font:800 1.6rem system-ui;padding:18px 26px;border-radius:18px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.4)}#cartui .drn small{display:block;font:500 .9rem system-ui;opacity:.85;margin-top:6px}
@media (max-height:520px){#cartui .lk{bottom:calc(env(safe-area-inset-bottom,0px) + 156px);height:36px;line-height:36px}#cartui .ret{left:160px;bottom:calc(env(safe-area-inset-bottom,0px) + 152px)}}@media (max-width:410px){#cartui .st{width:calc(50vw - 66px);height:calc(50vw - 66px)}#cartui .st i{width:50px;height:50px;margin:-25px 0 0 -25px}#cartui .lk{width:56px;bottom:calc(env(safe-area-inset-bottom,0px) + 50vw - 34px)}#cartui .lk.r{left:78px}#cartui .ret{left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 50vw + 24px)}}@media (pointer:fine){#cartui .ret{bottom:calc(env(safe-area-inset-bottom,0px) + 182px)}#cartui .lk{bottom:calc(env(safe-area-inset-bottom,0px) + 128px);width:48px;height:44px;line-height:44px}#cartui .lk.r{left:70px}#cartui .st{width:104px;height:104px}#cartui .st i{width:46px;height:46px;margin:-23px 0 0 -23px}#cartui .pd button{width:64px}#cartui .gas{height:92px}#cartui .brk{height:66px}#cartui .home.hop{right:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 116px);width:52px;height:52px}#cartui .home.wav{right:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 178px);width:52px;height:52px;font-size:1.6rem}}@media (pointer:fine) and (max-height:520px){#cartui .ret{left:130px;bottom:calc(env(safe-area-inset-bottom,0px) + 128px)}#cartui .home.wav{right:80px;bottom:calc(env(safe-area-inset-bottom,0px) + 116px)}}`;
  document.head.appendChild(css); document.body.classList.add("cartmode");
  const ui = document.createElement("div"); ui.id = "cartui";
  ui.innerHTML = `<button class="ret">${o.exitLabel || "↩ Vrátiť vozík"}</button><button class="act" hidden></button><button class="cam" title="Pohľad (C): za vozíkom · z diaľky · od volantu">🎥</button><button class="home hop" title="Skok (H): dopredu; so spiatočkou dozadu" aria-label="Skok vozíka"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-linecap="round" style="display:block;margin:auto"><path stroke="none" fill="currentColor" fill-rule="evenodd" d="M6.9 13.3v-.4q0-.5.5-.5h1.7q.5 0 .5.5v.4h4.8v-.4q0-.5.5-.5h1.7q.5 0 .5.5v.4h1.6V22.3H5.3V13.3zM7 16.9v1.2h2.7v-1.2zM15.1 16.1v.8h-.8v1.2h.8v.8h1.2v-.8h.8v-1.2h-.8v-.8z"/><path stroke-width="2.5" d="M1.9 4.2 3.7 7.2M6.3 2.4 6.6 6.2M22.1 4.2 20.3 7.2M17.7 2.4 17.4 6.2"/><path stroke-width="1.3" d="M3.7 7.2 6.1 11.2M6.6 6.2 7.7 10.9M4.6 8.4 6.8 7.8M20.3 7.2 17.9 11.2M17.4 6.2 16.3 10.9M19.4 8.4 17.2 7.8"/></svg></button><button class="home wav" title="Zamávať (M): ľavá ruka do strany a úsmev" aria-label="Zamávať">👋</button>${o.menu ? '<button class="home menu" title="Prehľad celého ihriska">🗺️</button>' : ""}<div class="hud"></div><div class="tst" style="opacity:0"></div><div class="lean"></div>
<button class="lk" data-l="-1" title="Otočiť pohľad doľava" aria-label="Otočiť pohľad doľava">↶</button><button class="lk r" data-l="1" title="Otočiť pohľad doprava" aria-label="Otočiť pohľad doprava">↷</button>
<div class="st" aria-label="Volant"><i>◀▶</i></div>
<div class="pd"><button class="brk" data-k="b">BRZDA<br>▼ cúvať</button><button class="gas" data-k="f">PLYN<br>▲</button></div>
${matchMedia("(pointer:fine)").matches ? '<div class="kb">W A S D / šípky · W+S šmyk na mieste · medzerník brzda · C pohľad · H skok · M zamávať · ťahom myšou sa rozhliadneš</div>' : ""}`;
  // v391: delená obrazovka – UI len v polovici (hráčovo meno a farba hore), bez dotykových ovládačov (ovláda mobil / klávesnica)
  if (o.split) { ui.classList.add("split"); Object.assign(ui.style, o.uiBox || {}); const nm = document.createElement("div"); nm.className = "pn"; nm.textContent = o.name || "Hráč " + o.split; nm.style.background = o.color || "#1f6b3a"; ui.appendChild(nm);
    if (!document.getElementById("cartsplitcss")) { const c2 = document.createElement("style"); c2.id = "cartsplitcss"; c2.textContent = `#cartui.split .st,#cartui.split .lk,#cartui.split .pd,#cartui.split .kb,#cartui.split .home,#cartui.split .cam{display:none!important}#cartui.split .ret{bottom:16px}#cartui.split .pn{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 14px);color:#fff;font:800 1.05rem system-ui;padding:6px 16px;border-radius:14px;box-shadow:0 3px 10px rgba(0,0,0,.3);white-space:nowrap}#cartui.split .hud{top:calc(env(safe-area-inset-top,0px) + 56px)}#cartui.split .tst{top:calc(env(safe-area-inset-top,0px) + 98px)}#cartui.split .lean{top:calc(env(safe-area-inset-top,0px) + 140px)}#cartui.split .drn{font-size:1.25rem;padding:14px 18px}#cartui.split .ret{left:12px}body.split2 #cmap{right:auto!important;left:50%!important;transform:translateX(-50%);top:auto!important;bottom:10px!important}body.split2 #tvmp{display:none!important}body.split4 #cmap{transform:translateX(-50%) scale(.55)!important;transform-origin:50% 100%}body.split3 #cmap{left:75%!important;top:75%!important;bottom:auto!important;transform:translate(-50%,-50%)!important}#cartui.split{overflow:hidden}body.split4 #cartui.split .pn{top:8px;font-size:.9rem;padding:4px 12px}body.split4 #cartui.split .hud{top:42px}body.split4 #cartui.split .tst{top:76px}body.split4 #cartui.split .lean{top:108px}body.split4 #cartui.split .act{bottom:64px}body.split4 #cartui.split .ret{bottom:10px}body.split4 #cartui.split .drn{font-size:1rem;padding:10px 14px}`   /* v448: štvrtiny TV */; document.head.appendChild(c2) } }
  document.body.appendChild(ui);
  const lean = ui.querySelector(".lean"), hud = ui.querySelector(".hud"), tst = ui.querySelector(".tst"), actB = ui.querySelector(".act"), retB = ui.querySelector(".ret"); let actF = null, actK = 0;
  actB.onclick = () => { if (actF) actF() };
  const toast = t => { if (t !== lastMsg || performance.now() - msgT > 2500) { tst.textContent = t; tst.style.opacity = "1"; lastMsg = t; msgT = performance.now() } };
  for (const b of ui.querySelectorAll("[data-k]")) {
    b.addEventListener("pointerdown", ev => { ev.preventDefault(); ptr.set(ev.pointerId, b.dataset.k); b.classList.add("on"); try { b.setPointerCapture(ev.pointerId) } catch (_) { } });
    const up = ev => { if (ptr.get(ev.pointerId) === b.dataset.k) ptr.delete(ev.pointerId); b.classList.remove("on") };
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
    b.addEventListener("contextmenu", ev => ev.preventDefault()) }
  // v388 (Martin): vľavo dole joystick (plynulé zatáčanie), v strede brzda, vpravo plyn
  let joy = null; const stE = ui.querySelector(".st"), knob = stE.querySelector("i");
  const jmv = ev => { if (!joy || ev.pointerId !== joy[0]) return; const R = stE.getBoundingClientRect(), rr = R.width / 2, dx = Math.max(-1, Math.min(1, (ev.clientX - R.left - rr) / (rr * .8)));
    joy[1] = dx; knob.style.transform = `translateX(${dx * rr * .55}px)` };
  stE.addEventListener("pointerdown", ev => { ev.preventDefault(); joy = [ev.pointerId, 0]; try { stE.setPointerCapture(ev.pointerId) } catch (_) { } jmv(ev) });
  stE.addEventListener("pointermove", jmv);
  const jup = ev => { if (joy && ev.pointerId === joy[0]) { joy = null; knob.style.transform = "" } };
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) stE.addEventListener(t, jup);
  // v362 (Martin 12.12.): pohľady sa striedajú dokola: za vozíkom → z diaľky → od volantu (oči vodiča)
  const CAMN = ["Pohľad za vozíkom", "Pohľad z diaľky", "Pohľad od volantu"], lost = () => drownT || flipT || dead, nextCam = () => { if (lost()) return; camMode = (camMode + 1) % 3; camYaw = 0; toast(CAMN[camMode]) };
  ui.querySelector(".cam").onclick = nextCam;
  for (const b of ui.querySelectorAll(".lk")) { b.addEventListener("pointerdown", ev => { ev.preventDefault(); lkD = +b.dataset.l; b.classList.add("on"); try { b.setPointerCapture(ev.pointerId) } catch (_) { } });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, () => { if (b.classList.contains("on")) { b.classList.remove("on"); lkD = 0 } }); b.addEventListener("contextmenu", ev => ev.preventDefault()) }
  function tp(a, b, c) { e = a; n = b; th = c; v = 0; st = 0; yS = null; RF = false; first = true; air = false; JMP = HOP = null; airH = 0; vY = vYg = 0; tip = 0; sq = sqV = 0; tunLow = false; good = null; stuckT = 0; cp.copy(W(a, b, hG(a, b) + 5)) }
  // v414 (Martin 14.12.): 🗺️ počas jazdy = prehľad celého ihriska zhora (stránka hry si uloží rozohranú jamku a pózu vozíka)
  if (o.menu) ui.querySelector(".menu").onclick = () => { if (lost()) return; o.menu({ e, n, th }) };
  ui.querySelector(".hop").addEventListener("pointerdown", ev => { ev.preventDefault(); hop() });   // pointerdown: druhý prst na iPhone nedostane click, kým prvý drží plyn
  // v651 (Martin 29.12.): zamávať hráčovi – vodič vystrie ľavú ruku do strany a usmeje sa (lib/wave.js); aj počas jazdy
  // v702 (Martin 30.12.): pivo / voda s citrónom vo vozíku; fin(t) = koľko s stihol piť (koniec, vystúpenie). Pri prezlečení vodiča sa pitie ukončí.
  // smer k súperovi voči vozíku: kto je na rade (jeho kamera, window.__oppCam v hre), inak najbližší iný vozík
  const lookAt = () => { let P = window.__oppCam && o.slot != null ? window.__oppCam(o.slot) : null; if (!P) { const S = window.__split; let b = 1e9; if (S && S.on && S.d) S.d.forEach((d, k) => { if (!d || !d.state || d.car === car) return; const q = d.state(), l = Math.hypot(q.e - e, q.n - n); if (l < b) { b = l; P = [q.e, q.n] } }) }
    return P ? Math.atan2(P[1] - n, P[0] - e) - th : null };
  let DK = null; const drink = (kind, fin) => { if (DK || lost() || stopped || !DRV) return false; DRV.drink(kind); DK = { d: DRV, t: 0, fin }; return true }, drinkEnd = () => { const q = DK; DK = null; if (q) try { q.fin(q.t) } catch (e) { console.warn(e) } },
    drinkTick = () => { if (!DK) return; const x = DK.d === DRV && DRV && DRV.drinking(); if (x) DK.t = Math.max(DK.t, x.t); if (!x) drinkEnd() };
  const wave = at => { if (!lost() && !stopped && DRV) DRV.wave(at) }; const bonk = (react, z, from) => !!DRV && !lost() && !stopped && DRV.bonk(react, z, from, () => Math.abs(v) < 1.5);   // v711: vodiča (alebo jeho vozík) trafila loptička; v jazde ostane pravá ruka na volante
  ui.querySelector(".wav").addEventListener("pointerdown", ev => { ev.preventDefault(); wave(ev.timeStamp) });
  const KM0 = { KeyW: "f", ArrowUp: "f", KeyS: "b", ArrowDown: "b", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r", Space: "sp" }, KM = o.keyMap || KM0;
  // v391 (delená TV): o.keyMap = vlastné klávesy tohto vozíka (hráč 1 WASD, hráč 2 šípky); "cam"/"exit" v mape = pohľad/vystúpiť
  const kd = ev => { if (ev.target.closest && ev.target.closest("input,textarea")) return; const k = KM[ev.code];
    if (!o.keyMap && ev.code === "KeyE") { if (!ev.repeat && !actB.hidden && actF) actF(); return }   // v527: E = tlačidlo akcie (brána, „Vyskúšať jamku“)
    if (!o.keyMap && ev.code === "KeyH") { if (!ev.repeat) hop(); return }   // v543: odskok
    if (!o.keyMap && ev.code === "KeyM") { if (!ev.repeat) wave(ev.timeStamp); return }
    if (o.keyMap ? k === "cam" : ev.code === "KeyC") { if (!ev.repeat) nextCam(); return } if (o.keyMap ? k === "exit" : ev.code === "Escape") { if (!lost()) stop({ ret: 1 }); return }
    if (k) { key[k] = 1; if (!o.keyMap) { ev.preventDefault(); ev.stopPropagation() } else ev.preventDefault() } };
  const ku = ev => { const k = KM[ev.code]; if (k && k !== "cam" && k !== "exit") { key[k] = 0; ev.preventDefault() } };
  addEventListener("keydown", kd, true); addEventListener("keyup", ku, true);
  const blur = () => { for (const k in key) key[k] = 0; ptr.clear(); lkD = 0 }; addEventListener("blur", blur);
  // rozhliadnutie ťahom po scéne
  let drag = null;
  const pd = ev => { if (ev.target !== dom) return; drag = [ev.pointerId, ev.clientX] };
  const pm = ev => { if (!drag || ev.pointerId !== drag[0]) return; camYaw -= (ev.clientX - drag[1]) * .008; drag[1] = ev.clientX; lastDrag = performance.now() };
  const pu = ev => { if (drag && ev.pointerId === drag[0]) drag = null };
  if (!o.split) dom.addEventListener("pointerdown", pd); addEventListener("pointermove", pm); addEventListener("pointerup", pu); addEventListener("pointercancel", pu);
  ui.querySelector(".ret").onclick = () => { if (!drownT) stop(flipT ? { flip: 1, ret: 1 } : { ret: 1 }) };   // v409: ret = hráč vozík vrátil (prehľad: ďalší prenájom = nový vozík pri klubovni)
  // ---------- fyzika a kamera (volá sa z hlavnej slučky pred vykreslením) ----------
  let skT = 0, skMsg = 0, axL = null; if (!o.split) window.__cartAx = window.__cartLook = null;
  // v391: náraz od iného vozíka – bočný šmyk (ex, ey m/s), točenie (wy rad/s), spomaľuje trenie pneumatík
  let ex = 0, ey = 0, wy = 0, hitMsg = 0, dmg = 0, dmgT = 0, dead = 0;
  let t0 = performance.now(), first = true, stopped = false, tStart = t0;
  let inPark = !!o.start.park;   // v486: štart v prístrešku (zaparkovaný vozík) – kým z neho nevyjde, kamera spredu-zboku, aby strecha nezakryla vozík
  const cp = camera.position.clone(), ct = new THREE.Vector3(), lookT = new THREE.Vector3(), lookS = (o.look0 || camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(20))).clone();
  const rc = new THREE.Raycaster(), rd = new THREE.Vector3();
  // v641/v642 (Martin 29.12.): utopený, prevrátený alebo zničený vozík – ostane len voľba „Nový vozík / Hrať pešo“; vystúpiť, pohľad, skok, 🗺️ aj „Vyskúšať jamku“ zmiznú (aj klávesy)
  const sunkUI = () => { ui.classList.add("sunk"); actF = null; actB.hidden = true; tst.style.opacity = "0" };
  function drown() {   // vozík ostal ďaleko od brehu: čľapnutie, ponorenie, hláška a späť na prehľad
    drownT = performance.now(); v = 0; sunkUI(); if (window.SFX) { SFX.cartOff(SID); SFX.water(1) } ui.querySelectorAll(".st,.pd").forEach(x => x.style.display = "none");
    const y0 = hG(e, n) + .05;
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(.6, .85, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }));
      m.position.copy(W(e, n, y0)); m.userData.d = k * .35; m.scale.setScalar(.01); scene.add(m); rings.push(m) } }
  function flip(side) {   // v316: prevrátenie – vozík sa zvalí na bok, potom voľba nový vozík / pešo
    flipT = performance.now(); flipS = 0; sunkUI(); if (window.SFX) SFX.cartOff(SID);   /* v445: zvuk až keď vozík dopadne na bok / strechu (flipTick) */
    tst.style.opacity = "0"; flipK = side || 1; flipA0 = roll; flipA = flipK * (Math.PI / 2 + .12); air = false; tip = 0; lean.textContent = ""; ui.querySelectorAll(".st,.pd,.act").forEach(x => x.style.display = "none") }
  function flipTick(now, dt) {
    const k = (now - flipT) / 1000, f = Math.min(1, k / .75), ef = f * f * (3 - 2 * f); roll = flipA0 + (flipA - flipA0) * ef;
    if (!flipS && k >= .68) { flipS = 1; if (window.SFX) { SFX.flipCart(); SFX.bagRattle(6, "land") } if (car.userData.bags) car.userData.bags.jolt(6) }   /* v445 (Martin: „spustí sa až keď sa prevráti“): raz, v okamihu dopadu na bok */
    v *= Math.pow(.15, dt); const ne = e + Math.cos(th) * v * dt, nn = n + Math.sin(th) * v * dt; if (!hitAt(ne, nn, th)) { e = ne; n = nn } else v = 0;
    const yT = hG(e, n) + onPath(e, n); yS += (yT - yS) * Math.min(1, dt * 8);
    // v327 (Martin): prevrátený vo vode → neostane na hladine, čľapne a klesne ku dnu
    const wz = inZ(WZ, e, n);
    if (wz && k > .5) { if (!flipW) { flipW = now; const y0 = hG(e, n) + .05;
        for (let q = 0; q < 3; q++) { const m = new THREE.Mesh(new THREE.RingGeometry(.6, .85, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }));
          m.position.copy(W(e, n, y0)); m.userData.d = q * .35; m.scale.setScalar(.01); scene.add(m); rings.push(m) } }
      const kw = (now - flipW) / 1000; sink = Math.min(2.9, sink + dt * (.35 + kw * .9));
      for (const r of rings) { const u = Math.max(0, kw - r.userData.d); r.scale.setScalar(.01 + u * 4); r.material.opacity = Math.max(0, .8 - u * .55) } }
    car.quaternion.copy(baseQ); car.rotateX(roll);
    if (car.userData.bags) car.userData.bags.step(dt, v, 0, yS, roll);
    car.position.copy(W(e, n, yS + .62 * Math.abs(Math.sin(roll)) + 2.05 * Math.max(0, -Math.cos(roll)) - sink));
    if (k > (flipW ? 3.2 : 1.3) && !ui.querySelector(".drn")) { const d = document.createElement("div"); d.className = "drn"; d.style.pointerEvents = "auto";
      d.innerHTML = `${flipW ? "💦 Utopený vozík" : "🙃 Prevrátený vozík"}<small>${o.flipNote || "Vráť sa pre nový vozík alebo pokračuj pešo."}</small><div class="fb"><button class="pr" data-a>${o.flipNew || "🚗 Nový vozík"}</button><button data-w>${o.flipWalk || "🚶 Hrať pešo"}</button></div>`;
      d.querySelector("[data-a]").onclick = () => stop({ flip: 1, again: 1 }); d.querySelector("[data-w]").onclick = () => { if (o.onWalk) { stopped = true; o.onWalk(e, n) } else stop({ flip: 1 }) }; ui.appendChild(d) }
    fxTick(dt); camera.lookAt(lookS.lerp(W(e, n, yS + .8), Math.min(1, dt * 3))) }
  // v599/v602 (Martin): od volantu širší záber (27.12. „oddiaľ trocha“) a kamera naozaj v mieste hlavy, nad ramenami (28.12. „nech mu nevidíme vnútorné orgány“) –
  // predtým bola za chrbticou vo výške krku a cez orezané plecia bolo vidno do dutého tela. Bližšia orezová rovina, aby sa plecia neorezali.
  const EYE_X = .17, EYE_Y = 1.73, HEAD = 1.2;   // HEAD = najväčšie otočenie hlavy (~70° na každú stranu)
  // v655 (Martin 29.12.: „chýba mu hlava“): hlava je skrytá len pre kameru, ktorá je práve v očiach tohto vodiča – v oknách ostatných hráčov a v odraze v skle ju má.
  const eyeW = new THREE.Vector3(), eyeOff = perCamera(scene, cam => { if (DRV) DRV.headless(cam.position.distanceToSquared(eyeW.set(EYE_X, EYE_Y, WHEEL_Z).applyMatrix4(car.matrixWorld)) < .09) });
  function eyeCam(on) { const f = on ? (camera.aspect < 1 ? 74 : 66) : fov0, nr = on ? .12 : .3; if (camera.fov !== f || camera.near !== nr) { camera.fov = f; camera.near = nr; camera.updateProjectionMatrix() } }
  function tick() {
    if (stopped) return;
    eyeCam(camMode === 2 && !flipT && !drownT);
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - t0) / 1000)); t0 = now;
    if (LNS.size) leanStep(now);
    if (!o.split || o.split === 1) window.__cartPos = [e, n, v, th];   // v345: poloha vozíka pre zvieratá (bažant sa vyplaší)
    if (flipT) { flipTick(now, dt); return }
    if (TUN.length) { let low = false; for (const T of TUN) { const [a, b] = tunLoc(T, e, n); if (Math.abs(b) < T.ts + 1 && Math.abs(a) < T.Lt / 2 + T.ramp) { low = yS == null ? tunStart(T, a, b) : tunLow ? yS < T.road - .6 : yS < T.road - 1.2; break } } tunLow = low }
    if (drownT) {   // potápanie
      const k = (now - drownT) / 1000; sink = Math.min(2.6, sink + dt * (.6 + k * 1.2)); car.position.copy(W(e, n, yS - sink)); car.rotateZ(dt * .25);
      for (const r of rings) { const u = Math.max(0, k - r.userData.d); r.scale.setScalar(.01 + u * 4); r.material.opacity = Math.max(0, .8 - u * .55) }
      // v330 (Martin): po utopení voľba – nový vozík (pristavia ho na odpalisko jamky) alebo pešo
      if (k > 1.6 && !ui.querySelector(".drn")) { const d = document.createElement("div"); d.className = "drn"; d.style.pointerEvents = "auto";
        d.innerHTML = `💦 Utopený vozík<small>${o.drownNote || "Nový vozík ti pristavia na odpalisko jamky."}</small><div class="fb"><button class="pr" data-a>${o.flipNew || "🚗 Nový vozík"}</button><button data-w>${o.flipWalk || "🚶 Hrať pešo"}</button></div>`;
        d.querySelector("[data-a]").onclick = () => stop({ drown: 1, again: 1 }); d.querySelector("[data-w]").onclick = () => { if (o.onWalk) { stopped = true; o.onWalk(e, n) } else stop(true) }; ui.appendChild(d) }
      camera.lookAt(lookS.lerp(W(e, n, yS - sink * .5), Math.min(1, dt * 3))); return }
    const inp = { f: key.f, b: key.b, l: key.l, r: key.r }; for (const k of ptr.values()) inp[k] = 1;
    // v398 (Martin): poškodenie po nárazoch – od 40 % dym spod kapoty (čím viac, tým hustejší), pri 100 % motor zhasne → nový vozík na začiatku jamky / pešo
    if (dmg >= 6 && window.SFX) SFX.smoke(SID, dmg); if (dmg >= 6 && now - dmgT > (dmg >= 8.5 ? 45 : 140)) { dmgT = now; const c0 = Math.cos(th), s0 = Math.sin(th); smoke(e + c0 * .95, n + s0 * .95, -c0 * v * .3, -s0 * v * .3, 1) }
    if (dead) { inp.f = inp.b = 0; if (now - dead > 1300 && !ui.querySelector(".drn")) { const d = document.createElement("div"); d.className = "drn"; d.style.pointerEvents = "auto";
        d.innerHTML = `💥 Zničený vozík<small>${o.deadNote || "Nový vozík ťa čaká na začiatku jamky."}</small><div class="fb"><button class="pr" data-a>${o.flipNew || "🚗 Nový vozík"}</button><button data-w>${o.flipWalk || "🚶 Hrať pešo"}</button></div>`;
        d.querySelector("[data-a]").onclick = () => stop({ flip: 1, again: 1, dead: 1 }); d.querySelector("[data-w]").onclick = () => { if (o.onWalk) { stopped = true; o.onWalk(e, n) } else stop({ flip: 1, dead: 1 }) }; ui.appendChild(d) } }
    // v709 (Martin 30.12.): nitro (za tokeny) – kým sa drží tlačidlo, vozík ide sám plným plynom a dvojnásobne rýchlo, zásoba sa míňa; hrubšie kolesá = piesok ho skoro nebrzdí. Stav hráča drží tvbridge.js (__tvGar)
    const GR = window.__tvGar && o.slot != null ? window.__tvGar.get(o.slot) : null, fat = !!(GR && GR.wh); fatWheels(THREE, car, fat);
    const nit = !!(key.nt && GR && GR.nt > 0 && !dead && !inp.b && !key.sp); if (nit) { inp.f = 1; window.__tvGar.use(o.slot, dt); flameT = now } if (GR && window.SFX && SFX.nitro) SFX.nitro(SID, nit);
    const burn = !!(inp.f && inp.b), thr = burn ? 0 : (inp.f ? 1 : 0) - (inp.b ? 1 : 0);   // v388: plyn + brzda naraz = brzda drží vozík, kolesá sa pretáčajú
    if (thr) lastThr = thr;
    const ax = joy ? joy[1] : axL != null ? axL : !o.split && typeof window.__cartAx === "number" ? window.__cartAx : null, steer = ax != null ? -Math.sign(ax) * Math.pow(Math.abs(ax), 1.5) : (inp.l ? 1 : 0) - (inp.r ? 1 : 0);   /* v481 (Martin: volant príliš citlivý): progresívna krivka joysticku – jemné pohyby zatáčajú menej */
    const lift = RF ? .01 : onPath0(e, n), wz = !RF && inZ(WZ, e, n), sz = !wz && inZ(SZ, e, n), wd = wz ? edgeD(wz.P, e, n) : 0, vmax = (wz ? V_WATER : sz ? (fat ? V_SANDF : V_SAND) : lift ? V_PATH : V_GRASS) * (nit ? 2 : 1);
    // sklon pozdĺž vozíka (gravitácia spomaľuje do kopca, zrýchľuje z kopca)
    const c = Math.cos(th), s = Math.sin(th), grade = (hG(e + c * HL, n + s * HL) - hG(e - c * HL, n - s * HL)) / (2 * HL);
    let a = -9.81 * grade * .55;
    if (air) a = 0;
    if (air) a -= v * .02;
    else if (key.sp || burn) a += -Math.sign(v) * 15;
    else if (thr > 0) a += v < -.1 ? 14 : (nit ? 26 : 11.5) * Math.max(0, 1 - v / vmax);
    else if (thr < 0) a += v > .1 ? -14 : -3.9 * Math.max(0, 1 + v / V_REV);
    else if (RF) { a = -Math.sign(v) * 9; if (Math.abs(v) < .2) a = v = 0 }   // v746: na streche bez plynu brzda drží, nezošmykne sa dolu
    else a += -Math.sign(v) * 1.6;   // motorová brzda
    if (wz) a -= v * .9;   // voda brzdí
    if (sz) a -= v * (fat ? .12 : .7) * (nit ? .5 : 1);   // piesok brzdí
    const bz = air || RF ? null : softAt(e, n, th, (B, q) => leanHit(B, q, now));   // v385: krík – odpor prútov úmerný veľkosti kríka a hĺbke v ňom (~rýchlosť²), nikdy nezastaví úplne pri plyne
    if (bz) { if (bz[5] && Math.abs(v) > .3 && window.SFX) SFX.rustle(v, bz[4]);   /* v626: šuchot, kým sa vozík trie o tuje */
      const k = (.25 + .35 * Math.min(1, bz[3] / SOFT_H)) * bz[4]; a -= v * k * (1 + Math.abs(v) * .08);
      if (Math.abs(v) > 1.5 && bz !== null && (!inBush || inBush[0] !== bz[0] || inBush[1] !== bz[1])) { inBush = bz; if (now - leafT > 350) { leafT = now; leafBurst(bz[0], bz[1], hG(bz[0], bz[1]) + bz[3] * .7, Math.min(24, 6 + Math.abs(v) * 1.5)); if (Math.abs(v) > 4) toast(bz[5] ? "🌿 Cez tuje" : "🌿 Cez krík") } } }
    else inBush = null;
    const pv = o.pave && !RF ? o.pave(e, n) : null; /* v518: dlažba / betón pod vozíkom (areal.js paveLookup) */ if (window.SFX) SFX.cart(SID, v, thr || burn, !!dead, air ? "air" : wz ? "water" : sz ? "sand" : pv ? pv : lift ? "hard" : inZ(GZ, e, n) ? "green" : inZ(TZ, e, n) ? "tee" : "grass", grade);   /* v424: zvuk podľa povrchu */ const v0 = v; v += a * dt; if (!thr && Math.sign(v) !== Math.sign(v0) && v0 !== 0) v = 0; if ((key.sp || burn) && Math.sign(v) !== Math.sign(v0)) v = 0;
    if (v > vmax) v = Math.max(vmax, v - (wz || sz ? 9 : v > V_PATH ? 12 : 4) * dt); if (v < -V_REV) v = -V_REV;
    if (!air && !thr && Math.abs(v) < .05 && Math.abs(grade) < .06) v = 0;
    // zatáčanie (bicyklový model), menší uhol vo vyššej rýchlosti
    const smax = .46 * (1 - .75 * Math.min(1, Math.abs(v) / V_PATH)) * Math.min(1, V_PATH * V_PATH / (v * v + 1e-6));   /* v709: pri nitre menší uhol, inak by sa prevrátil */ st += (steer * smax - st) * Math.min(1, dt * 3.8);   /* v481: menší max. uhol (.55→.46) a pomalšie natáčanie (6→3.8) */   // v rýchlosti menší uhol (ovládateľnosť)
    const PP = o.people ? o.people() : [], e0 = e, n0 = n, dth = air ? 0 : (PP.length ? avoidW(PP, v * Math.tan(st) / WB, now) : v * Math.tan(st) / WB) * dt, nth = th + dth; let ne = e + Math.cos(nth) * v * dt, nn = n + Math.sin(nth) * v * dt; if (PP.length) [ne, nn] = avoidP(PP, ne, nn);
    airH = air && JMP ? Math.max(0, yS - hG(e, n) - onPath(e, n)) : 0;
    if (v !== 0 || dth !== 0) {
      let h = hitAt(ne, nn, nth);
      // v353: tenké objekty (tabule vzdialeností ~10 cm) – pri rýchlej jazde krok snímky (až ~1 m) by ich preskočil → medzikroky
      if (!h) { const ns = Math.ceil(Math.hypot(ne - e, nn - n) / .25); for (let k = 1; k < ns; k++) { const f = k / ns, H = coHit(e + (ne - e) * f, n + (nn - n) * f, th + dth * f, CO).filter(C => !ghost.has(C)); if (H.length) { hitCO = H; h = "🏠 Prekážka"; break } } }
      if (!h && Math.abs(v) > V_PATH) { const ns = Math.ceil(Math.hypot(ne - e, nn - n) / .6); for (let k = 1; k < ns && !h; k++) h = hitAt(e + (ne - e) * k / ns, n + (nn - n) * k / ns, th + dth * k / ns) }   // v709: nitro nesmie preskočiť strom
      // v472 (Martin: vozík sa zasekáva pri tribúne a chatke Halfway): šikmý náraz do budovy/stola = vozík sa po nej zošmykne (natočí pozdĺž), nezastane ako pri čelnom náraze
      let slid = false;
      if (h && air && JMP && JMP.slow && !h.startsWith("🗺️")) { const low = vY > 0 && (h.startsWith("🧱 Vysoký") || h.startsWith("🏠") && hitCO && hitCO.every(C => C.wb.max.y - 2.5 - hG(e, n) < 1.35)); if (!low) v = 0; slid = true; h = null }   // v547: skok z miesta – nízke preskočí, pred vysokým len poskočí
      // v574: zvodidlo sa trhá podľa zložky rýchlosti kolmo naň – pri šikmom náraze sa vozík po ňom zošmykne, neprerazí ho
      const railV = m => { const b = m.userData.brk; if (!b || b.snd !== "rail") return Math.abs(v); const E = b.o.matrixWorld.elements, l = Math.hypot(E[0], E[2]) || 1; return Math.abs(v * (Math.cos(th) * -E[2] - Math.sin(th) * E[0]) / l) };
      // v497 (Martin: „metrovníky sa nedajú zlomiť“): zlomiteľné objekty (tabule vzdialeností, stoličky) sa nezošmyknú – inak sa vozík
      // pri jemnom prieniku (60 fps = malý krok) vždy odklonil, onBump sa nezavolal a tabuľa/stolička sa nikdy nezlomila
      const brk = hitCO && o.onBump && hitCO.some(C => { if (brkOf(C.m, railV(C.m))) return true; /* v540 */ for (let q = C.m; q; q = q.parent) if (q.userData && (q.userData.rangeSign || q.userData.chair)) return true; return false });
      const rail = h && hitCO && hitCO.some(C => { const b = C.m.userData.brk; return b && !b.off && b.snd === "rail" }), vr = Math.abs(v);   // v573: zvodidlo škrípe (náraz aj šúchanie pozdĺž)
      if (h && !air && !brk && /^🏠|^🧱/.test(h) && Math.abs(v) > .05) { const d = Math.hypot(ne - e, nn - n), sg = Math.sign(v);
        for (const k of [.2, -.2, .4, -.4, .65, -.65]) { const t2 = nth + k * sg, e2 = e + Math.cos(t2) * d * Math.cos(k) * sg, n2 = n + Math.sin(t2) * d * Math.cos(k) * sg;
          if (!hitAt(e2, n2, t2) && !(RLS.length && railPath(e, n, th, e2, n2, t2))) { e = e2; n = n2; th = t2; v *= Math.cos(k) * .97; slid = true; lastHit = now; break } } }
      if (rail && !brk && vr > 1 && window.SFX) SFX.rail(vr, slid);
      if (slid) h = null;
      else if (!h) { e = ne; n = nn; th = nth; for (const C of [...ghost]) if (!coHit(e, n, th, [C]).length) ghost.delete(C) }
      else { lastHit = now; const gone = hitCO && o.onBump ? o.onBump(hitCO.map(C => C.m), Math.abs(v), W(e + Math.cos(th) * Math.sign(v), n + Math.sin(th) * Math.sign(v), 0).sub(W(e, n, 0)), W(e + Math.cos(th) * HL * Math.sign(v), n + Math.sin(th) * HL * Math.sign(v), hG(e, n) + 1)) : false, G3 = gone && typeof gone === "object" ? gone : null;   // v350: napr. dávkovač loptičiek; v353: true = prekážka povolila (zlomená tabuľa) – bez odrazu, len pribrzdí
        if (G3 && !G3.stop) { if (G3.dmg) hurt(Math.min(6, Math.abs(v) * .6), 1, false, 300, rail ? "rail" : "post"); v *= G3.slow; toast(G3.msg) }   // v540: rozbitý predmet (lib/breakall.js) povolil, ťažší viac pribrzdí
        else if (gone && !G3) { v *= .8; if (window.SFX) SFX.chair(); toast(typeof gone === "string" ? gone : "💥 Zlomená tabuľa") } else {   // v358: reťazec = vlastná hláška (stolička)
       
        const J0 = Math.abs(v) * 1.15, hm = J0 > 3 && !h.startsWith("🗺️") && !h.startsWith("🚧") ? hurt(J0, 1, v > 0 && J0 > 6.5, 700, rail ? "rail" : h.startsWith("🌳") ? "tree" : /^🏠|^🧱|^🏛|^🏚|^⛺|^🛖/.test(h) ? "bld" : "post") : null;   // v412 (Martin): budova, strom, tuja, stĺp, plot, stena = rovnaké poškodenie ako náraz vozíka (zmena rýchlosti ~ v·1,15)
        if (G3) toast(G3.msg); else if (Math.abs(v) > .4 && (hm || performance.now() - hurtT > 1800)) { toast(hm || h); if (hitTree && h.startsWith("🌳") && now - leafT > 600) { leafT = now; leafBurst(hitTree[0], hitTree[1], hG(hitTree[0], hitTree[1]) + 3 + Math.random() * 2, Math.min(30, 10 + Math.abs(v) * 3)) } } v *= -.15; if (Math.abs(v) < .2) v = 0 } } }
    if (HOP) hopTick(dt);
    roofTick();
    if (ex || ey || wy) {   // v391: šmyk po náraze iného vozíka – po zemi (trenie ~0,6 g), stromy/budovy ho zastavia
      const ne2 = e + ex * dt, nn2 = n + ey * dt, nt2 = th + wy * dt; if (!hitAt(ne2, nn2, nt2) && !(RLS.length && railPath(e, n, th, ne2, nn2, nt2))) { e = ne2; n = nn2; th = nt2 } else { ex = ey = wy = 0 }
      const sl = Math.hypot(ex, ey), dec = (air ? 0 : 6) * dt; if (sl <= dec) ex = ey = 0; else { ex -= ex / sl * dec; ey -= ey / sl * dec }
      wy *= Math.exp(-dt * (air ? .3 : 4)); if (Math.abs(wy) < .02) wy = 0 }
    if (PP.length) {   // po zošmyknutí z prekážky, náraze iného vozíka: nikdy bližšie k postave; ak postava prišla k stojacemu vozíku, vozík sa plynulo odsunie
      if (PP.some(([x, y, R]) => { const d = Math.hypot(e - x, n - y); return d < R - .02 && d < Math.hypot(e0 - x, n0 - y) - 1e-4 })) { e = e0; n = n0 }
      for (const [x, y, R] of PP) { const d = Math.hypot(e - x, n - y); if (d < R - .1) { const k = Math.min(1.6 * dt, R - d), a = d > .05 ? Math.atan2(n - y, e - x) : th, e2 = e + Math.cos(a) * k, n2 = n + Math.sin(a) * k; if (!hitAt(e2, n2, th)) { e = e2; n = n2 } } } }
    // v328: poistka – vozík zaseknutý v prekážke (nedá sa pohnúť) alebo pod povrchom → späť na poslednú dobrú polohu
    if (!air) { const bad = hitAt(e, n, th) || (yS != null && yS < hG(e, n) + onPath(e, n) - 1.5);
      if (!bad) { if (now - goodT > 300) { goodT = now; good = [e, n, th, yS] } stuckT = 0 }
      else if (thr && Math.abs(v) < .3) { if (!stuckT) stuckT = now; else if (now - stuckT > 1200 && (good || true)) { if (!hop(true)) { air = false; HOP = null; vY = 0; if (!pushOut() && good) [e, n, th, yS] = good; v = 0 } stuckT = 0 } } }
    // v472: zakliesnený medzi prekážkami (plyn drží, vozík stojí, vpred aj vzad narazí) → vysunie sa na najbližšie voľné miesto
    if (!air && thr && Math.abs(v) < .3 && now - lastHit < 250 && hitAt(e + Math.cos(th) * .3, n + Math.sin(th) * .3, th) && hitAt(e - Math.cos(th) * .3, n - Math.sin(th) * .3, th)) { if (!wedgeT) wedgeT = now; else if (now - wedgeT > 1500) { wedgeT = 0; if (!hop(true)) { air = false; HOP = null; vY = 0; pushOut(.6) } } } else if (!thr || Math.abs(v) > .6) wedgeT = 0;
    // výška a natočenie zo 4 kolies
    const c2 = Math.cos(th), s2 = Math.sin(th), wh = (a2, b2) => { const pe = e + c2 * a2 - s2 * b2, pn = n + s2 * a2 + c2 * b2; return hG(pe, pn) + onPath(pe, pn) };
    const hFL = wh(.75, .55), hFR = wh(.75, -.55), hRL = wh(-.75, .55), hRR = wh(-.75, -.55), yT = (hFL + hFR + hRL + hRR) / 4;
    if (yS == null) yS = yT;
    if (air) {   // v316: let – gravitácia, nos pomaly klesá; dopad podľa rýchlosti a natočenia
      if (!(HOP && HOP.pre > 0)) { vY -= 9.81 * dt; yS += vY * dt } airP = Math.min(.6, airP + dt * .25);
      if (yS <= yT && !HOP) { const imp = -vY; yS = yT;
        // v575 (Martin 25.12.: „ak dopadne z výšky, neprevracaj ho na bok“): po dopade vozík vždy zostane na kolesách, z akejkoľvek výšky aj na svahu
        // v322 (Martin: „celá hra má zodpovedať fyzike“): vozík po dopade neodskakuje – náraz zachytí pruženie (stlačí sa a tlmene dosadne), stratí časť rýchlosti
        air = hopL = false; JMP = null; airH = 0; vY = 0; landT = now; tip = 0; if (window.SFX && imp > 2) SFX.crash(imp * .6, "land", wz ? "water" : sz ? "sand" : lift || pv ? "hard" : inZ(GZ, e, n) ? "green" : "grass");   /* v470: dopad podľa povrchu */ vYg = v * grade; if (car.userData.bags && imp > .8) car.userData.bags.jolt(imp); if (window.SFX) SFX.bagRattle(imp, "land"); /* v580: palice zahrkajú len pri silnejšom dopade a náraze (hurt) */ sqV -= imp * .3; v *= 1 - Math.min(.25, imp * .02); if (imp > 8) toast("💥 Tvrdý dopad!") } }
    else {
      const yN = yS + (yT - yS) * Math.min(1, dt * 12), vyN = dt > 0 ? (yN - yS) / dt : 0;
      // hrana / hrbolček: terén klesá rýchlejšie než by padal vozík → vozík vyletí
      const la = .25, ae = e + Math.cos(th) * v * la, an = n + Math.sin(th) * v * la;   // 0,25 s dopredu: terén klesá viac než balistická dráha (+15 cm) → odlepenie
      if (Math.abs(v) > 9 && dt > 0 && now - landT > 800 && !tunLow && hG(ae, an) + onPath(ae, an) < yS + vYg * la - 4.9 * la * la - .35) { air = true; vY = Math.min(vYg, Math.abs(v) * .25); airP = 0 }   // v323: len prudký hrebeň, nie každá zmena sklonu; po dopade 0,8 s bez ďalšieho odlepenia   // v320 (Martin): len prirodzený skok – rýchlo cez hrebeň kopca vozík odletí, nespustí sa po svahu
      else if (FLS.length && yS - yT > .2 && hFl(e, n) != null || flDrop && yS - yT > .2) { air = true; vY = Math.min(0, vYg); airP = 0 }   // v472: z okraja pódia/schodu vozík spadne (voľný pád, dopad na pruženie), nekĺže dolu po stene
      else { yS = yN; vYg = vYg + (vyN - vYg) * Math.min(1, dt * 10) } }
    flDrop = FLS.length ? hFl(e, n) != null || hFl(e + Math.cos(th) * HL, n + Math.sin(th) * HL) != null || hFl(e - Math.cos(th) * HL, n - Math.sin(th) * HL) != null : false;
    // voda: čím ďalej od brehu, tým hlbšie; za ~3 m sa vozík utopí
    const wz2 = !RF && inZ(WZ, e, n), wd2 = wz2 ? edgeD(wz2.P, e, n) : 0; if (!air) sink += (Math.min(1.1, wd2 * .4) - sink) * Math.min(1, dt * 3);
    if (wz2 && !wz && !air) toast("💧 Pozor, voda! Ďalej od brehu sa vozík utopí");
    if (wd2 > 2.6 && !air) { drown(); return }
    if (!air && BM.length && Math.abs(v) > 1.2 && now - bumpT > 300) { const c4 = Math.cos(th), s4 = Math.sin(th);
      for (const [be, bn] of BM) { if (Math.abs(be - e) > 2 || Math.abs(bn - n) > 2) continue;
        if ([[.79, .58], [.79, -.58], [-.8, .58], [-.8, -.58]].some(([a4, b4]) => Math.hypot(e + c4 * a4 - s4 * b4 - be, n + s4 * a4 + c4 * b4 - bn) < .22)) { bumpT = now; air = true; vY = .9 + Math.min(1.8, Math.abs(v) * .09); airP = 0; break } } }
    // v316: prevrátenie – ostrá zákruta vo vysokej rýchlosti (alebo zrazenie z kopca iným vozíkom – kick)
    if (!air) { const aL = v * v * Math.tan(st) / WB, sR = (hFL + hRL - hFR - hRR) / 2 / 1.1, mu = lift || pv ? .8 : .6;
      // v585 (Martin 26.12.: „vyjde na prudký kopec, prevráti sa – to by sa v skutočnosti nestalo, dodržme vždy fyziku“): ťažisko je nízko (prevrátenie až od sklonu ~.85 = 40°),
      // pneumatiky však pustia skôr (tráva ~.6, spevnené ~.8) → vozík sa na prudkom bočnom svahu zošmykne nabok dolu, samotný svah ho neprevráti
      if (!tunLow && !RF && Math.abs(sR) > mu && Math.abs(sR) < 2 && hFl(e, n) == null) { const g = 9.81 / Math.hypot(1, sR), sl = Math.sign(sR) * (g * (Math.abs(sR) - mu) + 6) * dt; ex += Math.sin(th) * sl; ey -= Math.cos(th) * sl }   // +6 = trenie šmyku, ktoré sa odpočíta vyššie; sR > 0 = ľavé kolesá vyššie → šmyk doprava
      // v319 (Martin): náklon je so znamienkom – zatočením na opačnú stranu sa vozík vyrovná; prevráti sa až pri náklone 1
      const d = now - landT < 1500 ? 0 : Math.max(0, Math.abs(aL) / 9.81 - 4.5) * 1.2 * (-Math.sign(aL) || 1);   // v575: 1,5 s po dopade sa neprevráti
      if (d && tip && Math.sign(d) !== Math.sign(tip)) tip += d * dt - Math.sign(tip) * dt * 2.5;   // protismer: rýchle vyrovnanie
      else if (d) tip += d * dt;
      else { const rec = Math.abs(aL) > 9.81 && Math.sign(-aL) !== Math.sign(tip) ? 3.5 : 1.5; tip = Math.sign(tip) * Math.max(0, Math.abs(tip) - dt * rec) }
      const lp = Math.round(Math.min(1, Math.abs(tip)) * 100); lean.textContent = lp > 15 ? `⚠️ Náklon ${lp} % – zatoč opačne!` : ""; lean.style.background = lp > 70 ? "#c0392b" : "#e67e22" }
    if (Math.abs(tip) >= 1) { flip(Math.sign(tip)); return }
    // green: stopy kolies (zadné kolesá, každých ~0,3 m)
    // stopy kolies: green (hnedé), odpalisko (tmavé), bunker (vyhrabaný piesok) – v308
    const onG = !RF && inZ(GZ, e, n), onS = !RF && !onG && inZ(SZ, e, n), onT = !RF && !onG && !onS && inZ(TZ, e, n);
    if (onG && !greenWarn) { greenWarn = true; toast("⚠️ Kolesá ničia green!") }
    if ((onG || onS || onT) && !air) { if (!lastMark || Math.hypot(e - lastMark[0], n - lastMark[1]) > .3) { lastMark = [e, n]; const col = onG ? 0x4a3a22 : onS ? 0x9a7f52 : 0x3f5a28;
        for (const b2 of [.55, -.55]) { const pe = e - c2 * .8 - s2 * b2, pn = n - s2 * .8 + c2 * b2; addMark(pe, pn, th + Math.PI / 2, col) } } }
    else lastMark = null;
    if (!onG && Math.abs(v) < .1) greenWarn = false;
    // v388: šmyk – pri plyne s brzdou sa zadné kolesá pretáčajú: tmavé stopy na zemi, dym (v piesku piesok), vozík sa trasie
    if (burn && !air) { if (now - skT > 55) { skT = now; const col = onS ? 0x8a6f45 : onG || onT ? 0x2e2a22 : 0x2b2b26;
        for (const b2 of [.55, -.55]) { const j = (Math.random() - .5) * .25, pe = e - c2 * (.8 + j) - s2 * b2, pn = n - s2 * (.8 + j) + c2 * b2; addMark(pe, pn, th + Math.PI / 2 + (Math.random() - .5) * .3, col);
          if (onS) sandKick(pe, pn, -c2 * 2.5, -s2 * 2.5, 3); else smoke(pe, pn, -c2 * 1.6, -s2 * 1.6) } }
      if (now - skMsg > 4000) { skMsg = now; toast("🔥 Šmyk – kolesá sa pretáčajú") } }
    // bunker: kolesá sa pretáčajú (pri plyne lieta piesok dozadu, vozík sa trasie)
    if (onS && thr && !air && Math.random() < .9) { const dir = thr > 0 ? -1 : 1, spin = Math.max(.4, 1.4 - Math.abs(v) / V_SAND);
      if (!fat || Math.random() < .3) for (const b2 of [.55, -.55]) sandKick(e - c2 * .85 - s2 * b2, n - s2 * .85 + c2 * b2, c2 * dir * 2 * spin, s2 * dir * 2 * spin, 2) }
    const fw = W(Math.cos(th), Math.sin(th), 0).sub(W(0, 0, 0)).normalize();   // smer jazdy vo svete
    F.copy(fw).multiplyScalar(1.5).setY((hFL + hFR - hRL - hRR) / 2);   // dopredu so sklonom
    const lf = W(-Math.sin(th), Math.cos(th), 0).sub(W(0, 0, 0)).normalize(); Z.copy(lf).multiplyScalar(1.1).setY((hFL + hRL - hFR - hRR) / 2);   // doľava so sklonom
    Y.crossVectors(Z, F).normalize(); if (Y.y < 0) Y.negate(); X.copy(F).normalize().negate(); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X).normalize();
    mB.makeBasis(X, Y, Z); q.setFromRotationMatrix(mB); if (first) { baseQ.copy(q); first = false } else if (!air) baseQ.slerp(q, Math.min(1, dt * 10));
    roll += (Math.max(-1, Math.min(1, tip)) * .45 - roll) * Math.min(1, dt * 10); car.quaternion.copy(baseQ); car.rotateZ(air ? airP * .5 : 0); car.rotateX(roll);
    sqV += (-170 * sq - 20 * sqV) * dt; sq += sqV * dt; if (sq < -.2) { sq = -.2; sqV = Math.max(0, sqV) }
    car.position.copy(W(e, n, yS + sq - sink + .62 * Math.abs(Math.sin(roll)) * .5 + (onS && thr || burn ? (Math.random() - .5) * .05 : 0)));
    if (car.userData.bags) car.userData.bags.step(dt, v, v * Math.tan(st) / WB, yS + sq, roll, lift ? .12 : pv ? .35 : .6, air);   // v577: palice v bagoch reagujú na pohyb vozíka
    fxTick(dt);
    for (const f of car.userData.front) f.rotation.y = st;
    if (car.userData.spins) { wSpin += (air ? 0 : v) * dt / car.userData.R; for (const w of car.userData.spins) w.rotation.z = wSpin }   // v455: kolesá sa točia podľa rýchlosti
    if (o.onTick) o.onTick({ e, n, th, v, w: v * Math.tan(st) / WB, dt, hL: HL, hW: HW, up: air && yS != null ? yS - hG(e, n) : 0 });   // v313: napr. odraz loptičky od vozíka v hre jamky
    // HUD
    if (o.act && !dead && ++actK % 10 === 1) { const A = o.act(e, n, th); actF = A && A.f; actB.hidden = !A; if (A && actB.textContent !== A.t) actB.textContent = A.t }   // tlačidlo akcie (napr. „Vyskúšať jamku“ pri odpalisku)
    if (o.exitHot) retB.classList.toggle("hot", !!o.exitHot(e, n));
    const kmh = Math.round(Math.abs(v) * 3.6); hud.innerHTML = `<b>${kmh}</b> km/h${GR && GR.nt > 0 ? " · 🚀 " + Math.ceil(GR.nt) + " s" : ""}${v < -.05 ? " ⟲" : ""}${dmg >= 1 ? " · 💥 " + Math.min(100, Math.round(dmg * 10)) + " %" : ""}${o.hud ? " · " + o.hud(e, n) : ""}`;
    if (tst.style.opacity === "1" && now - msgT > 2200) tst.style.opacity = "0";
    // kamera za vozíkom; na začiatku pomalý prelet z prehľadu, aby bolo vidno, kam vozík pristavili
    // v738 (Martin 31.12.: „celá kamera sa obtočí okolo vozíka dokolečka … stred je vozík“): ↶ ↷ nad joystickom – kamera krúži okolo vozíka (360° za ~4 s), kým sa držia; od volantu sa rozhliada vodič. Po pustení sa v jazde vráti za vozík (camYaw nižšie)
    { let D = o.split ? lkD : lkD || window.__cartLook || 0; if (D !== lkP) { lkP = D; lkT = now } if (now - lkT > 30000) D = 0;   // poistka: mobil vypadol s držaným tlačidlom
      if (D) { lastDrag = now; camYaw -= D * dt * (camMode === 2 ? 1.3 : 1.6); camYaw = Math.atan2(Math.sin(camYaw), Math.cos(camYaw)) } }
    if (!drag && now - lastDrag > 1200 && Math.abs(v) > .3) camYaw *= Math.pow(.2, dt);
    if (car.userData.wheel) car.userData.wheel.rotation.z = st / .46 * .803;   /* v596 (Martin 26.12.: „volant by mal držať“): volant sa točí presne o toľko ako ruky (46°), takže ho stále zvierajú */     // v455 (Martin: točil sa opačne); v362: volant sa točí so zatáčaním
    flame(now, nit, dt); seat(); if (DRV) { DRV.steer(st / .46, DK ? lookAt() : null); } drinkTick();   // v594 (Martin 26.12.: „zobraz časti ruky, ako sa hýbu počas točenia“): z pohľadu od volantu vidno ruky a nohy vodiča, len hlava je skrytá (kamera je v očiach)
    if (camMode === 2) {   // v362: od volantu – oči vodiča (sedadlo pri volante), kamera pevne s vozíkom (sklon, náklon, pruženie); ťahom sa vodič rozhliadne; v594: pohľad nižšie, aby boli ruky na volante nad tlačidlami
      camYaw = Math.max(-HEAD, Math.min(HEAD, Math.atan2(Math.sin(camYaw), Math.cos(camYaw))));
      car.updateMatrixWorld(); const ca = Math.cos(camYaw), sa = Math.sin(camYaw), d0 = camera.aspect < 1 ? .32 : .25, dn = Math.tan(d0 + (.14 - d0) * Math.abs(camYaw) / HEAD);   // dopredu pohľad nižšie (ruky na volante), do strany skôr na ihrisko
      ct.set(EYE_X, EYE_Y, WHEEL_Z).applyMatrix4(car.matrixWorld); lookT.set(EYE_X - 10 * ca, EYE_Y - 10 * dn, WHEEL_Z + 10 * sa).applyMatrix4(car.matrixWorld);
      cp.copy(ct); lookS.copy(lookT); camera.position.copy(cp); camera.lookAt(lookS); return }
    const camFar = camMode === 1;
    if (inPark && (Math.abs(v) > .4 || Math.hypot(e - o.start.e, n - o.start.n) > .6)) { inPark = false; tStart = now - 600 }   /* v488 (Martin): kamera spredu, kým sa vozík nezačne hýbať */   // v486: vyšiel z prístrešku → kamera plynulo za vozík
    const dkF = DK && Math.abs(v) < .3 && !drag && now - lastDrag > 1200, sp = Math.min(1, Math.abs(v) / V_PATH), D = (dkF ? 3.9 : camFar ? 15 : 6.5) + sp * 2.5, Hc = (dkF ? 1.55 : camFar ? 7 : 2.7) + sp * .8, cy = inPark || dkF ? th + Math.PI + (dkF ? (y => .25 + y * .7)(DK.d.drinking().yaw || 0) : .35 + camYaw) : th + camYaw   /* v702: stojí a pije → kamera spredu, nech je pohár vidno */, ce = e - Math.cos(cy) * D, cn = n - Math.sin(cy) * D;
    ct.copy(W(ce, cn, Math.max(yS + Hc, hG(ce, cn) + 1.2)));
    lookT.copy(dkF ? W(e, n, yS + 1.3) : inPark ? W(e, n, yS + .9) : W(e + Math.cos(cy) * 4, n + Math.sin(cy) * 4, yS + 1.2));
    // budova / prístrešok medzi vozíkom a kamerou → kamera bližšie k vozíku (vozík vždy vidno)
    { const from = W(e, n, yS + 1.6), dist = from.distanceTo(ct); rd.copy(ct).sub(from).normalize(); rc.set(from, rd); rc.far = dist;
      const near = []; for (const C of CO) if (!C.m.userData.chairProxy && !C.m.userData.noColl && !(inPark && ghost.has(C)) && C.wb.distanceToPoint(from) < dist + 1) near.push(C.m);
      if (near.length) { const hit = rc.intersectObjects(near, false)[0]; if (hit) ct.copy(from).addScaledVector(rd, Math.max(1.6, hit.distance - .4)) } }
    if (o.snap) { o.snap = false; cp.copy(ct); lookS.copy(lookT) }   // v405: pokračovanie jazdy (z jamky) – kamera hneď za vozíkom, bez preletu z prehľadu
    const ks = (now - tStart) < 1800 ? 1.6 : 5; cp.lerp(ct, 1 - Math.exp(-dt * ks)); lookS.lerp(lookT, 1 - Math.exp(-dt * ks * 1.5));
    const gmin = hG(cp.x, -cp.z) + .8; if (cp.y < gmin) cp.y = gmin;
    camera.position.copy(cp); camera.lookAt(lookS);
  }
  function stop(drowned) {
    if (window.SFX) SFX.cartOff(SID);
    if (stopped) return; stopped = true; leanOff();
    if (RF) { RF = edgeOK = false; air = false; yS = null; curPose = null; ghost.clear(); const e1 = e, n1 = n; let ok = false; for (let r = 2; r < 30 && !ok; r += 1) for (let k = 0; k < 16 && !ok; k++) { const a = th + k / 16 * 6.283, x = e1 + Math.cos(a) * r, y = n1 + Math.sin(a) * r; if (roofAt(x, y, 1e9) == null && !inZ(WZ, x, y) && !hitAt(x, y, th)) { e = x; n = y; ok = true } } }   // v746: vystúpil na streche → vozík stojí na zemi vedľa domu
    window.__cartPos = null;
    if (drowned && (drowned.again || drowned.ret && o.newOnReturn)) { GLS.length = 0; if (o.glassSave !== false) saveGlass(GLS) }   // v408: nový vozík = celé sklo
    eyeOff(); scene.remove(car); car.visible = false; drinkEnd(); if (DRV) { DRV.dispose(); DRV = null }   // v400: geometriu nemažeme (pri strate/obnove GPU kontextu na TV ostávali priehľadné zvyšky)
    for (const x of [LVm, sPts, mPts]) { if (x.material.map) x.material.map.dispose(); scene.remove(x); x.geometry.dispose(); x.material.dispose() }
    for (const r of rings) { scene.remove(r); r.geometry.dispose(); r.material.dispose() }
    for (const x of hidLines) x.visible = true;
    ui.remove(); css.remove(); if (!document.getElementById("cartui")) document.body.classList.remove("cartmode");
    removeEventListener("keydown", kd, true); removeEventListener("keyup", ku, true); removeEventListener("blur", blur);
    dom.removeEventListener("pointerdown", pd); removeEventListener("pointermove", pm); removeEventListener("pointerup", pu); removeEventListener("pointercancel", pu);
    camera.near = near0; camera.far = far0; camera.fov = fov0; camera.updateProjectionMatrix();
    if (o.onExit) o.onExit({ e, n, th, drowned: drowned === true || !!(drowned && drowned.drown), flipped: !!(drowned && drowned.flip), again: !!(drowned && drowned.again), dead: !!(drowned && drowned.dead), returned: !!(drowned && drowned.ret) });
  }
  edgeOK = true;
  // v391: rozhranie pre delenú obrazovku (2 vozíky): vstup z mobilu, stav a náraz
  const press = (code, down, at) => { const k = KM0[code]; if (code === "KeyN") key.nt = down ? 1 : 0; else if (k) key[k] = down ? 1 : 0; else if (down && code === "KeyC") nextCam(); else if (down && code === "KeyH") hop(); else if (down && code === "KeyM") wave(at); else if (down && code === "Escape" && !lost()) stop({ ret: 1 }) };
  const state = () => ({ e, n, th, v, w: air ? wy : v * Math.tan(st) / WB + wy, ex, ey, air, out: stopped || !!drownT || !!flipT, y: yS, hl: HL, hw: HW });
  // v412: spoločné poškodenie (vozík–vozík aj pevné prekážky); J = zmena rýchlosti m/s; front = tvrdý čelný náraz → môže prasknúť čelné sklo
  let hurtT = 0;
  function hurt(J, df = 1, front = false, gap = 250, kind = "cart") {
    const now = performance.now(); if (J <= 1.5 || now - hurtT < gap || stopped || drownT || flipT) return null; hurtT = now;
    if (window.SFX) { SFX.crash(J, kind); SFX.bagRattle(J, "hit") } let tm = null; const d0 = dmg; dmg += Math.min(.75, (J - 1.5) * .11 * df);   /* v416 (Martin): ničí sa omnoho pomalšie – tvrdý náraz max .75 → ~14 tvrdých nárazov do zničenia (predtým 3,2 → 4) */
    if (front && d0 >= 8.5 && GLS.length < 6 && Math.random() < Math.min(.9, (J - 6.5) / 6 + .35)) { GLS.push([+(.3 + Math.random() * .4).toFixed(3), +(.35 + Math.random() * .4).toFixed(3), Math.min(1, (J - 6) / 8 + .35), (Math.random() * 1e9) | 0]); glassCracks(THREE, car, GLS); if (window.SFX) SFX.glass(); if (o.glassSave !== false) saveGlass(GLS); if (o.onGlass) o.onGlass(GLS); tm = "💥 Prasklo čelné sklo!" }
    if (dmg >= 10 && !dead) { dead = now; sunkUI(); tm = "💥 Vozík je zničený – motor zhasol" } else if (dmg >= 8.5 && d0 < 8.5) tm = "💨 Vozík silno dymí!"; else if (dmg >= 6 && d0 < 6) tm = "💨 Vozík dymí – ďalšie nárazy ho zničia";   // v416: dym až neskôr (6 = ~8 tvrdých nárazov, silný 8,5 = ~12); čelné sklo od nárazu praskne len pri silnom dyme, inak len od loptičky
    if (tm) hitMsg = 0; return tm }
  // dv = zmena rýchlosti [e, n] (m/s), dw = zmena točenia, de/dn = vytlačenie z prekryvu
  const kick = (dvE, dvN, dw, de, dn, df = 1) => {   // df: podiel poškodenia (v399: kto narazil, poškodí sa menej)
    // v411: tento riadok bol od v399 súčasťou komentára → lon/lat nedefinované → výnimka v snímke → hra zamrzla pri náraze vozíkov
    if (stopped || drownT || flipT) return; const c = Math.cos(th), s = Math.sin(th), lon = dvE * c + dvN * s, lat = -dvE * s + dvN * c;
    v += lon; ex += -s * lat; ey += c * lat; wy += dw;
    if (de || dn) { const pe = e + de, pn = n + dn; if (!hitAt(pe, pn, th)) { e = pe; n = pn } }
    // v419 (Martin 14.12.: „prevrátenie vozíka druhým vozíkom umožni len ak je zrazený z kopca, nie na rovine“): náraz z boku nakloní vozík len vtedy,
    // keď ho tlačí smerom DOLU bočným svahom (sR > 0 = ľavé kolesá vyššie; lat > 0 = posun doľava). Na rovine / do kopca len šmyk, bez prevrátenia.
    if (Math.abs(lat) > 2.5 && !air) { const c5 = Math.cos(th), s5 = Math.sin(th), wh5 = (a5, b5) => { const pe = e + c5 * a5 - s5 * b5, pn = n + s5 * a5 + c5 * b5; return hG(pe, pn) + onPath(pe, pn) };
      const sR = (wh5(.75, .55) + wh5(-.75, .55) - wh5(.75, -.55) - wh5(-.75, -.55)) / 2 / 1.1, down = -Math.sign(lat) * sR, k = Math.max(0, Math.min(1, (down - .08) / .17));
      if (k > 0) tip += -Math.sign(sR) * (Math.abs(lat) - 2.5) * .3 * (1 + k) * k }   // rovnaký smer náklonu ako bočný svah v tick()   // svah ≥ ~14 % dolu = plný účinok (2× ako v398)
    const J = Math.hypot(dvE, dvN), now = performance.now();
    // v398: poškodenie ~ sila nárazu (impulz nad 1,5 m/s); pár stredných nárazov = dym, viac alebo tvrdé = zničený
    let tm = J > 5 ? "💥 Tvrdý náraz!" : "💥 Náraz do vozíka";
    const hm = hurt(J, df, lon < -6.5 && df >= .5); if (hm) tm = hm;
    if (J > .8 && now - hitMsg > 900 && (!dead || dead === now)) { hitMsg = now; toast(tm) } return J };
  return { tick, stop, toast, press, look: d => { lkD = Math.sign(d) || 0 }, lookA: () => camYaw, state, kick, free: (pe, pn, pt) => !hitAt(pe, pn, pt) && !inZ(WZ, pe, pn), car, ui, cam: () => camMode, steer: a => { axL = typeof a === "number" ? Math.max(-1, Math.min(1, a)) : null }, bushes: () => [...SG.values()].flat(), flip: s => flip(s || 1), hg: (x, y) => [o.hG(x, y), hG(x, y), onPath(x, y), tunLow], tun: TUN, hop, wave, bonk, driver: () => DRV && DRV.P, drink, drinking: () => !!DK, glass: () => { const x = DK && DK.d === DRV && DRV && DRV.drinking(); return x && x.glassHit ? x : null }, info: () => ({ wav: DRV ? DRV.waving() : 0, hop: HOP && { ...HOP }, key: { ...key }, st, e, n, th, v, sink, air, rf: RF, tip, vY, sq, flip: !!flipT, y: yS, drown: !!drownT, cam: camera.position.toArray(), camMode, car: car.position.toArray(), colliders: CO.length, soft: [...SG.values()].reduce((a, L) => a + L.length, 0), bush: inBush, ghost: ghost.size, msg: lastMsg, dmg, dead: !!dead, gl: GLS.length, mk: mkMesh.count, mkIn: !!mkMesh.parent }), set: (a, b, c) => tp(a, b, c), hit: (a, b, c) => { const h = hitAt(a, b, c); return h && hitCO ? h + hitCO.map(C => { const p = new THREE.Vector3(); C.wb.getCenter(p); return ' [' + C.m.geometry.type + ' ' + p.x.toFixed(1) + ',' + p.z.toFixed(1) + ' sz ' + C.wb.getSize(new THREE.Vector3()).toArray().map(x => x.toFixed(1)) + ']' }).join('') : h }, fl: (x, y) => hFl(x, y), roof: (x, y) => roofAt(x, y, 1e9), trs: () => [...TG.values()].flat(), cos: () => CO, srf: (x, y) => inZ(WZ, x, y) ? "w" : inZ(SZ, x, y) ? "s" : onPath0(x, y) ? "p" : inZ(GZ, x, y) ? "g" : inZ(TZ, x, y) ? "t" : "." };
}
