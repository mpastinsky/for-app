// v375 (Martin 13.12.: „napriamo to neseká“): TV/projektor – hra beží priamo na stránke (3d/?…&tv=1), nie v iframe.
// Tento skript sa načíta v 3d/index.html pri ?tv=1 a robí to, čo predtým airconsole/screen.html: párovanie mobilu (QR + kód cez PeerJS),
// príkazy z ovládača → hra (window.__g, tlačidlá, klávesy vozíka), stav hry → ovládač. Pri zmene jamky/kvality sa stránka znova načíta;
// kód TV ostane rovnaký (sessionStorage) a mobil sa sám znova pripojí.
(() => {
"use strict";
const P = new URLSearchParams(location.search);
const PSO = () => { const h = P.get("ps"); if (!h) return {}; const [host, port] = h.split(":"); return { host, port: +port, path: "/", secure: false } };   // len na test: vlastný signalizačný server
const COURSES = { akademia: { n: "Akadémia", holes: [1, 2, 3] }, apex: { n: "Apex Golf Báč", holes: [...Array(18)].map((_, i) => i + 1) } };
const QUAL = [{ n: "Nízka", q: "3" }, { n: "Stredná", q: "2" }, { n: "Vysoká", q: "" }, { n: "Minimálna", q: "4" }];
let crs = P.get("c") === "apex" ? "apex" : "akademia", hole = +P.get("h") || 1, master = null, last = "";
let qi = Math.max(0, QUAL.findIndex(x => x.q === (P.get("q") || "")));
// v654: verzia mobilného ovládača (rovnaké číslo je CTLV v controller.html). Pri zmene ovládača zvýšiť obe – mobil so starou otvorenou stránkou sa potom sám obnoví
const CTLV=755;
const RNGP = P.get("range") === "1";   // v649: driving range – každý hráč na svojej podložke, nikto nečaká na rad (3d/lib/rangemulti.js)
const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch (e) { return null } };
// v379: parametre TV pre odkazy na jamku z prehľadu ihriska (jazda vozíkom → „Vyskúšať jamku“) – ihrisko.html ich pridá v forNav
const OVP = /ihrisko\.html$/.test(location.pathname);
window.__tvSuffix = () => "&dbg=1&tv=1" + (QUAL[qi].q ? "&q=" + QUAL[qi].q + "&fpsmax=30" : "") + (P.get("ps") ? "&ps=" + P.get("ps") : "");
window.__tvLeave = () => { try { saveCarts() } catch (e) {} ss("fl.tvgo", String(Date.now())); if (PL.length > 1) { const keep = PL.filter((_, i) => LOBBY ? online(i) : here(i, AWAYMAX)); if (keep.length) ss("fl.tvpl", JSON.stringify(keep)) } window.__navLock = true; NET.bye() };
// v384 (Martin 13.12.: „po dohraní jamky to preskočilo na pôvodné zobrazenie“): každý odkaz v 3D (tlačidlá výsledku jamky, späť na prehľad,
// vozík, ↺) na TV ponechá TV režim – inak sa otvorila bežná hra/prehľad bez ovládania mobilom. Odchod z 3D (napr. ../) ostane bez zmeny.
function tvUrl(u) {
  try {
    const x = new URL(u, location.href); if (x.origin !== location.origin || !/\/3d\/(index\.html|ihrisko\.html)?$/.test(x.pathname) || x.searchParams.get("tv") === "1") return u;
    const q = x.searchParams; q.set("tv", "1"); if (QUAL[qi].q) q.set("q", QUAL[qi].q); else q.delete("q"); if (P.get("ps")) q.set("ps", P.get("ps"));
    if (/ihrisko\.html$/.test(x.pathname) && q.get("cart") === "1" && gameN() > 1) q.set("cart", "2");   // v395
    if (!/ihrisko\.html$/.test(x.pathname)) { q.set("dbg", "1"); if (QUAL[qi].q) q.set("fpsmax", "30"); if (q.get("play") && !q.get("one")) q.set("one", "1") }
    return x.pathname + "?" + q.toString();
  } catch (e) { return u }
}
if (typeof window.forNav === "function") { const f0 = window.forNav; window.forNav = u => { const v = tvUrl(u); if (v !== u) { window.__tvLeave(); try { const x = new URL(v, location.href); if (!/ihrisko\.html$/.test(x.pathname) && x.searchParams.get("cart")) ss("fl.tvride", "1") } catch (e) {} } return f0(v) } }
// v418 (Martin 14.12.: „klikol na jamku 18 a hra bola už len pre jedného“): „⛳ Vyskúšať jamku“ z jazdy vozíkom (prehľad / iná jamka) otvorí jamku
// ako ▶ Štart / zmena jamky z mobilu – každý hráč najprv svoj vozík (fl.tvride); predtým sa hra viacerých na novej jamke vôbec nezapla
// v386 (Martin 13.12.: „daj tam možnosť prehľad ihriska, požičanie vozíka, všetko ako v apke“)
const ovT = () => crs === "apex" ? (P.get("t") || 0) : (P.get("ov") || 2);
const tvQ = () => "&tv=1" + (QUAL[qi].q ? "&q=" + QUAL[qi].q : "") + (P.get("ps") ? "&ps=" + P.get("ps") : "");
function ovGo(cart) { try { localStorage.setItem("fl.tvq", qi); if (cart) sessionStorage.setItem("for.cart", "1") } catch (e) {} const two = cart && gameN() > 1; window.__tvLeave(); location.href = "ihrisko.html?t=" + ovT() + (cart ? "&cart=" + (two ? 2 : 1) : "") + tvQ() }   // v391: 2+ hráči = delená obrazovka
// v391 (Martin 13.12.): delená TV – hráči pre dva vozíky (najprv pripojení), meno a farba; __split v ihrisko.html
const onlineN = () => PL.filter((_, i) => online(i)).length;
// v648 (Martin 29.12.: „po chvíli nečinnosti ostal v hre len 1 vozík, ktorý je hrateľný aj jedným aj druhým hráčom“): mobil, ktorý na chvíľu zaspal, je stále v hre –
// počet vozíkov a okien sa ráta z hráčov videných za posledných 5 min (here), nie len z práve pripojených. Čas videnia prežije aj zmenu stránky (fl.tvseen).
const here = (i, ms = 300000) => online(i) || Date.now() - (SEEN[PL[i]] || T_START) < ms;
const inGame = i => LOBBY ? online(i) : here(i), gameN = () => PL.filter((_, i) => inGame(i)).length;
// jediný vozík v prehľade (hrá jeden) riadi len jeho hráč; ostatným ho mobil neovláda
const rider = () => Math.max(0, PL.findIndex((_, i) => online(i)));
let RIDER = null; window.__tvRider = () => RIDER ?? 0;
window.__tvPlayers = () => { const on = PL.map((_, i) => i).filter(inGame), L = on.length ? on : PL.map((_, i) => i); return L.slice(0, 4).map(i => ({ slot: i, n: pname(i), c: PCOL[i] })) };   // v448: až 4 vozíky (4 okná na TV)
const splitK = i => { const S = window.__split;   // v396: aj v hre jamky (spoločná jazda k loptičkám)
  if (!S || !S.on) return -2; return S.pl.findIndex((p, k) => (p && p.slot != null ? p.slot : k) === i) };
function cartGo() {   // po jamke: jazda vozíkom po celom ihrisku k inej jamke (prehľad ihrisko.html, štart pri greene dohranej jamky)
  const a = document.querySelector('#p-res a[href*="cart=1"]'), t = P.get("t");
  let u = a ? a.getAttribute("href") : "ihrisko.html?t=" + (crs === "apex" ? (t || 0) : 2) + "&cart=1&from=" + (crs === "apex" ? "" : "A") + hole;
  if (gameN() > 1) u = u.replace("cart=1", "cart=2");   // v395: 2+ hráči = delená TV, každý svojím vozíkom od greenu
  u += "&tv=1" + (QUAL[qi].q ? "&q=" + QUAL[qi].q : "") + (P.get("ps") ? "&ps=" + P.get("ps") : "");
  try { localStorage.setItem("fl.tvq", qi); sessionStorage.setItem("for.cart", "1") } catch (e) {}
  window.__tvLeave(); location.href = u;
}
// v649 (Martin 29.12.: „v multiplayer umožni aj vyskúšať odpalisko“): správca kedykoľvek (aj z lobby) otvorí driving range pre všetkých pripojených
function rangeGo(q = qi) {
  if (q !== qi) ss("fl.tvqmsg", "1"); try { localStorage.setItem("fl.tvq", q) } catch (e) {}
  if (LOBBY) { LOBBY = false; newGame() } const ps = P.get("ps"); ss("fl.tvride", "0"); window.__tvLeave();
  location.href = "./?c=apex&range=1&t=0&dbg=1&tv=1" + (QUAL[q].q ? "&q=" + QUAL[q].q + "&fpsmax=30" : "") + (ps ? "&ps=" + ps : "");
}
// hráči pre range (aj krátko odpojení, nech im pri uzamknutí mobilu postava hneď nezmizne)
const lookKey = i => { const w = j => { const p = prof(j); return p && p.g === "f" ? "f" : "m" }; let n = 0; for (let j = 0; j < i; j++) if (w(j) === w(i)) n++; n %= 4; return n ? w(i) + n : w(i) };
// v665: vlastná postava z mobilu (profil .l, kód podoby z 3d/lib/looks.js) má prednosť pred automatickou. Dvaja s úplne rovnakou postavou: druhý má inú farbu trička (prvý znak kódu)
const lookAll = () => { const U = new Set(), A = []; for (let i = 0; i < PL.length; i++) { const p = prof(i), g = p && p.g === "f" ? "f" : "m"; let k = p && p.l ? g + "~" + p.l : lookKey(i); if (k[1] === "~") for (let n = 0; U.has(k) && n < 15; n++) { const c = parseInt(k[2], 36) % 15 + 1; k = k.slice(0, 2) + c.toString(36) + k.slice(3) } U.add(k); A.push(k) } return A };
let LKS = "", LKA = []; const lookNow = i => { const s = PL.map((_, j) => { const p = prof(j); return p ? p.g + "~" + (p.l || "") : "" }).join("|"); if (s !== LKS) { LKS = s; LKA = lookAll() } return LKA[i] || "m" };   // v662: rovnaká podoba na range ako na ihrisku (lookOf v 3d/lib/golfer.js)
window.__tvRange = RNGP ? { won(C) { const n = C.length === 1 ? TOKW : TOKT; for (const c of C) tokAdd(c, n, 0); return n }, tok: c => tokOf(PL.indexOf(c)), adm: () => { const a = admI(); return a >= 0 ? pname(a) : "" }, list() { balls(); return LOBBY ? [] : PL.map((c, i) => { const p = prof(i), B = BALLS[BI[i]]; return { cid: c, n: pname(i), c: B.ui, b: B.b, lt: B.lt ? 1 : 0, g: p && p.g === "f" ? "f" : "m", w: lookNow(i), on: online(i) } }).filter(q => q.on || Date.now() - (SEEN[q.cid] || 0) < 60000) },
  vib(c, p) { for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; if (PL[slotOf(id)] === c) NET.send(id, { t: "vib", p }) } } } : null;
function rangeCtl(m, who) {   // true = vybavené
  const R = window.__rng, c = PL[who]; if (m.t === "quality") { rangeGo(Number.isInteger(m.q) && QUAL[m.q] ? m.q : qi); return true }
  if (!/^(turn|dist|club|shot|contest|ctgo|pull|zoom|opt|key|steer|exit|drive|mark|take|rake|free|range|sc)$/.test(m.t)) return false;
  if (R) { if (m.t === "turn") R.turn(c, m.v); else if (m.t === "dist") R.dist(c, m.v); else if (m.t === "club") R.club(c, m.v); else if (m.t === "zoom") R.zoom(c); else if (m.t === "pull") R.pull(c, m.off ? -1 : m.p ?? null); else if (m.t === "shot") R.shot(c, m.p, m.u); else if (m.t === "contest") { R.contest(m.v === 2 ? 2 : !!m.v); if (!m.v) toast("Súťaž je ukončená") } else if (m.t === "ctgo") { R.begin(); toast("▶ Súťaž začína!") } }
  return true;
}
let RIDEN = true;   // v734: false = na novej jamke nezačínať jazdou vozíkom
function go(c, h, q) {
  if (q !== qi) ss("fl.tvqmsg", "1");   // nová jamka / kvalita = nové načítanie stránky (rovnaký kód TV)
  try { localStorage.setItem("fl.tvq", q) } catch (e) {}
  const ps = P.get("ps"), u = "./?" + (c === "apex" ? "c=apex&" : "") + "h=" + h + "&play=1&one=1&dbg=1&tv=1" + (QUAL[q].q ? "&q=" + QUAL[q].q + "&fpsmax=30" : "") + (ps ? "&ps=" + ps : "");
  ss("fl.tvride", RIDEN ? "1" : "0"); window.__tvLeave(); location.href = u;
}

// v401 (Martin 14.12.: „na ďalšej jamke pokračovať s vozíkmi tam, kde sme ich nechali“): pri odchode z jamky uložíme vozíky (súradnice ENU ihriska),
// na novej jamke štartovacia jazda začne z nich (ak sú v okne jamky a nie vo vode), inak pri odpalisku
// v405 (Martin 14.12.: „hráč je vždy naviazaný na svoj vozík“): súradnice sú ENU prehľadu celej 18-ky (aj z akadémie), takže vozík
// prejde aj jamka → prehľad (jazda po areáli) → jamka; v prehľade sa ukladajú vozíky z jazdy (__ovCarts)
let NEWG = false;   // v411: nová hra – pri odchode na prehľad neukladať vozíky z jamky (štart od klubovne)
function saveCarts() {
  if (NEWG || RNGP) return;
  const o = { V: {} };
  if (OVP) { const L = window.__ovCarts && window.__ovCarts(); if (!L) return; for (const c of L) { const k = c.slot != null ? c.slot : 0; if (PL[k] != null) o.V[PL[k]] = [c.e, c.n, c.th] } }
  else { const g = G(), CO = window.__cartOV; if (!g || !CO) return;
    const poseOf = i => { if (riding(i)) { const S = window.__split, k = S.pl.findIndex(p => p && p.slot === i), st = S.d[k] && S.d[k].state(); if (st) return [st.e, st.n, st.th] }
      if (i === (MP.on ? MP.cur : 0)) { const c = window.__cartMP && window.__cartMP.get(); return c && c[0] }
      const p = MP.on && MP.P[i]; return p && p.s && p.s.cart && p.s.cart[0] };
    PL.forEach((c, i) => { const P = poseOf(i), E = P && CO.to(P[0], P[1], P[2]); if (E) o.V[c] = E }) }
  ss("fl.tvcarts", JSON.stringify(o));
}
let TVC;
const tvcLoad = () => { if (TVC === undefined) { let o = null; try { o = JSON.parse(ss("fl.tvcarts") || "null") } catch (e) {} TVC = o && o.V || null } return TVC };
function savedCart(i) { const E = tvcLoad() && TVC[PL[i]], CO = window.__cartOV; if (!E || !CO) return null; return CO.from(E[0], E[1], E[2]) }
window.__tvDropCart = i => { if (tvcLoad() && PL[i] != null && TVC[PL[i]]) { delete TVC[PL[i]]; ss("fl.tvcarts", JSON.stringify({ V: TVC })) } };   // v409: vrátený vozík – ďalší prenájom od klubovne
window.__tvSavedCart = i => { const E = tvcLoad() && TVC[PL[i]]; return E ? { e: E[0], n: E[1], th: E[2], seek: "keep" } : null };   // v405: prehľad – vozík hráča (slot i) tam, kde ho nechal

// ---------- obrazovka párovania + kód ----------
const css = document.createElement("style");
css.textContent = `#tvj[hidden],#tvw[hidden]{display:none!important}
#tvx{position:absolute;right:18px;top:14px;font:600 26px system-ui;color:#fff;background:rgba(255,255,255,.15);border:0;border-radius:50%;width:48px;height:48px;cursor:pointer}
body:has(#tvj:not([hidden])) #cmap{display:none!important}
#tvj{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;background:rgba(5,15,8,.78);z-index:5003;text-align:center;color:#fff;font-family:system-ui,sans-serif}
#tvj h1{font-size:44px;margin:0 0 10px}#tvj p{font-size:22px;opacity:.9;margin:6px}#tvqr{width:250px;height:250px;background:#fff;border-radius:12px;margin:12px}#tvqr svg{width:100%;height:100%}#tvqr:empty{display:none}#tvpl{font-size:26px;margin-top:10px;line-height:1.5}#tvpl:empty{display:none}#tvpl b{display:inline-block;margin:0 10px;padding:2px 14px;border-radius:20px;color:#fff}
#tvk{position:fixed;right:12px;bottom:8px;z-index:5001;font:15px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:4px 10px;border-radius:9px;pointer-events:none}
#tvk b{font-weight:inherit;pointer-events:auto;cursor:pointer;-webkit-user-select:none;user-select:none}
#tvw{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:5001;font:600 18px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:8px 16px;border-radius:12px;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none}
#tvcp{font:600 22px system-ui,sans-serif;color:#0b3d22;background:#fff;border:0;border-radius:14px;padding:12px 24px;margin:12px;cursor:pointer}#tvcp[hidden]{display:none}
#p-rk,#p-un,.p-tn,#p-hit,#p-l,#p-r,#p-cp,#p-cm,#p-z,#p-pull,#cartui .st,#cartui .lk,#cartui .pd,#cartui .kb,#cartui .ret,#cartui .home,#cartui .cam{opacity:0!important;pointer-events:none!important}`;
document.head.appendChild(css);
const J = document.createElement("div"); J.id = "tvj"; J.hidden = true; J.innerHTML = `<button id="tvx" title="Skryť">✕</button><h1>⛳ Fairway Live</h1><p>Pripoj mobil ako ovládač</p><div id="tvqr"></div><p id="tvh">Pripájam sa…</p><button id="tvcp" hidden>📋 Kopírovať odkaz</button><div id="tvpl"></div>`;
const K = document.createElement("div"); K.id = "tvk"; const WT = document.createElement("div"); WT.id = "tvw"; WT.hidden = true;
document.body.append(J, K, WT);
const $ = id => document.getElementById(id);
$("tvx").onclick = () => { J.hidden = true; WT.textContent = "📱 Pripoj mobil: mpastinsky.github.io/for-app/m · kód " + code + " · 📋 kopírovať"; WT.hidden = false };   // QR sa dá zavrieť – kód ostane malý dole
let code = "", VER = "", FPSV = "";
const KB = document.createElement("b"), KT = document.createTextNode(""); KB.title = "Kopírovať odkaz na pripojenie"; K.append(KB, KT);
const kc = () => { KB.textContent = code ? "📋 kód " + code : ""; KT.data = (code ? " · " : "") + [VER, FPSV, QUAL[qi].n].filter(Boolean).join(" · ") };
try { caches.keys().then(k => { const v = k.filter(x => /^for-v/.test(x)).sort().pop(); if (v) { VER = v.slice(4); kc() } }).catch(() => {}) } catch (e) {}
const CTLURL = "https://mpastinsky.github.io/for-app/m/?k=";
// v646 (Martin 29.12.: „ak hráme multiplayer, umožni aj skopírovanie toho linku“): odkaz aj s kódom, kto ho otvorí, kód už nezadáva; ťuknúť sa dá aj na malý kód vpravo dole
async function copyLink(e) {
  if (!code) return; const u = CTLURL + code; let ok = false; if (e && e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();   // Enter má ďalej spúšťať hru, nie tlačidlo
  try { await navigator.clipboard.writeText(u); ok = true } catch (_) { const t = document.createElement("textarea"); t.value = u; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { ok = document.execCommand("copy") } catch (_) {} t.remove() }
  const b = $("tvcp"); clearTimeout(b._t); b.textContent = ok ? "✓ Odkaz je skopírovaný" : u; b._t = setTimeout(() => { b.textContent = "📋 Kopírovať odkaz" }, ok ? 2500 : 15000); if (J.hidden) toast(ok ? "📋 Odkaz je skopírovaný, pošli ho hráčom" : u);
}
$("tvcp").onclick = K.onclick = WT.onclick = copyLink; WT.title = "Kopírovať odkaz na pripojenie";
function showCode() {
  try { const q = qrcode(0, "M"); q.addData(CTLURL + code); q.make(); $("tvqr").innerHTML = q.createSvgTag({ cellSize: 7, margin: 2, scalable: true }) } catch (e) {}
  $("tvh").innerHTML = "Naskenuj QR mobilom<br>alebo otvor <b>mpastinsky.github.io/for-app/m</b> a zadaj kód <b style=\"font-size:44px;letter-spacing:6px\">" + code + "</b>"; $("tvcp").hidden = false; kc();
}
// po načítaní ďalšej jamky mobil čaká na pripojenie – namiesto celej obrazovky s QR len malý nápis (celá až po 25 s)
let joinT = 0;
// v387: lobby – po otvorení TV ostane QR, kým sa nepripoja všetci hráči a niekto na mobile nestlačí ▶ Štart (po zmene jamky z hry sa nečaká)
let LOBBY = Date.now() - (+ss("fl.tvgo") || 0) >= 60000;
// v452 (Martin 17.12.: „vždy keď sa začína nová hra, umožni hráčom vybrať si z dostupných loptičiek“): nová hra (lobby) = nové id hry; mobil s profilom z inej hry najprv ukáže výber loptičky
let GID = ss("fl.tvgid"); if (LOBBY || !GID) { GID = Math.random().toString(36).slice(2, 8); ss("fl.tvgid", GID) }
function lobbyUI() { const e = $("tvpl"); if (!e) return; if (!LOBBY || !PL.length) { e.innerHTML = ""; return }
  e.innerHTML = "Pripojení: " + PL.map((c, i) => online(i) ? "<b style=\"background:" + PCOL[i] + "\">" + (pname(i) || "Hráč " + (i + 1)).replace(/</g, "&lt;") + "</b>" : "").join("") + "<br>Keď sú všetci, stlač <b style=\"background:#2f9a55\">▶ Štart hry</b> na mobile" }
window.__tvLobby = () => LOBBY;
// v401 (Martin 14.12.: „po štarte hry sa ako prvé zobrazí ťah s loptičkou – nech každý najprv dostane golfový vozík“): po ▶ Štart a po zmene jamky z mobilu
let RIDE0 = !OVP && ss("fl.tvride") === "1"; ss("fl.tvride", "0");
setInterval(() => {
  if (!RIDE0 || LOBBY) return; const g = G(); if (!g || !g.rideStart) return; const S = g.S; if (S.mode !== "aim") return;
  if (!S.tee || S.strokes) { RIDE0 = false; return }
  if (!PL.every((_, i) => online(i)) && Date.now() - T_START < 12000) return;   // po načítaní jamky počkáme, kým sa mobily znova pripoja
  if (gameN() > 1 && !MP.on) { try { g.prepare() } catch (e) {} return }   // najprv hra viacerých (každý svoje odpalisko)
  RIDE0 = false; try { g.rideStart(MP.on ? null : savedCart(0)) } catch (e) { console.warn(e) } last = "";
}, 300);   // v394: ihrisko.html?cart=… spustí vozík(y) až po ▶ Štart (s menami pripojených hráčov)
// v411 (Martin 14.12.: „chcem, aby sme začínali od clubhousu“): ▶ Štart = nová hra → zabudnúť vozíky z minulej hry (polohy, sklo, súčty)
// a ísť na prehľad ihriska: každý hráč dostane vozík pri klubovni a k jamke dôjde sám (v hre jamky sa už pri odpalisku vozík nepristavuje)
function newGame() { TVC = {}; try { sessionStorage.removeItem("fl.tvcarts"); sessionStorage.removeItem("fl.tvsum"); sessionStorage.removeItem("fl.tvsc"); sessionStorage.removeItem("fl.tvhon"); sessionStorage.removeItem("fl.tvrng"); sessionStorage.removeItem("for.glass") } catch (e) {} window.__tvNew = true; NEWG = true }
// v727 (Martin 30.12.: „ak dohráme akadémiu či 18tku, nedávať zopakovať jamku, radšej daj začať nové kolo“): po poslednej jamke alebo keď sú dohrané všetky
// jamky ihriska = Nové kolo: skóre a scorekarta od nuly, tokeny ostávajú, prvá jamka toho istého ihriska s vozíkmi pri odpalisku
const roundFin = () => { const H = COURSES[crs].holes, r = $("p-res"); if (OVP || RNGP || hole !== H[H.length - 1] && !H.every(h => (jget("fl.tvsc", { h: [] }).h || []).some(x => x.k === crs + ":" + h))) return false; return !!(MP.res || r && !r.hidden) };
window.__tvFin = roundFin;
function newRound() { newGame(); go(crs, COURSES[crs].holes[0], qi) }
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-newr]")) { e.preventDefault(); e.stopPropagation(); newRound() } }, true);
// v733 (Martin 31.12.: „nedávaj hneď po začatí hry ľudí na vozík, daj prehľad jamiek a administrátor sa rozhodne“): ▶ Štart = prehľad ihriska bez vozíkov
// (jeden aj viac hráčov); správca na mobile vyberie jamku (všetci rovno na odpalisko), vozíky alebo driving range. Na TV nápis #tvpick, kto vyberá.
const ovFree = () => OVP && !LOBBY && !document.getElementById("cartui") && !(window.__split && window.__split.on);
function lobbyGo() { if (!LOBBY) return; for (let i = PL.length - 1; i >= 0; i--) if (!online(i) && PL.length > 1) dropPlayer(i); if (RNGP) { LOBBY = false; J.hidden = true; WT.hidden = true; last = ""; return } LOBBY = false; newGame(); if (!OVP || P.has("cart")) { RIDE0 = false; J.hidden = true; toast("⛳ Hra začína – správca vyberie jamku"); setTimeout(() => ovGo(0), 600); return } RIDE0 = false; J.hidden = true; WT.hidden = true; lobbyUI(); last = ""; const n = PL.filter((_, i) => online(i)).length; toast("⛳ Hra začína" + (n > 1 ? " – " + n + " hráči" : "")) }
window.addEventListener("keydown", e => { if (LOBBY && e.code === "Enter" && PL.length) lobbyGo() });
function waiting() {
  if (master != null) return;
  const rl = Date.now() - (+ss("fl.tvgo") || 0) < 60000;   // v381: malý nápis len tesne po zmene jamky z hry; po obnovení/otvorení stránky hneď QR
  if (rl && !joinT) { WT.textContent = "📱 Čakám na mobil… (kód " + code + ")"; WT.hidden = false; joinT = setTimeout(() => { if (master == null) { WT.hidden = true; J.hidden = false } }, 25000) }
  else if (!rl) J.hidden = false;
}
function joined() { if (!LOBBY) J.hidden = true; WT.hidden = true; clearTimeout(joinT); joinT = 0; ss("fl.tvpaired", "1"); last = "" }

// ---------- prenos: PeerJS (mobil cez kód) + BroadcastChannel (lokálny test v druhej karte) ----------
const OUT = {}, NET = { send(to, d) { const f = OUT[to]; if (f) try { f(d) } catch (e) {} }, bye() {} };
// v378 (Martin 13.12.: „dvaja hráči sa pripoja súčasne a hrajú proti sebe“): každý mobil = hráč (max. MAXP), identita ovládača cid (posiela v hello);
// sloty hráčov PL (zoznam cid) ostanú cez jamky (sessionStorage). Jeden hráč = presne ako predtým.
const MAXP = 4, PCOL = ["#2f80ff", "#e0312b", "#f2c230", "#a04ce0"], PCN = ["modrý", "červený", "žltý", "fialový"];   // v448 (Martin 17.12.): max. 4 hráči = 4 vozíky naraz (4 okná na TV); v446 dočasne 5
// v413 (Martin 14.12.: „miešajú sa loptičky… pred hrou daj na výber z 5 loptičiek“): každý hráč (mobil) má vlastnú loptičku – farba hráča = farba loptičky
// na TV (loptička, značka nad ňou, tabuľka, minimapa, vozík) aj na mobile. Výber v profile (p.b); dvaja rovnakú nemajú – kto ju má skôr (pripojený), ten ju drží.
const BALLS = [{ n: "biela", b: "#ffffff", ui: "#d9dee6", e: "⚪", lt: 1 }, { n: "žltá", b: "#ffe23a", ui: "#f2c230", e: "🟡", lt: 1 }, { n: "oranžová", b: "#ff8a2a", ui: "#ff8a1f", e: "🟠" }, { n: "červená", b: "#ff4040", ui: "#e0312b", e: "🔴" }, { n: "modrá", b: "#4f9dff", ui: "#2f80ff", e: "🔵" }];
const BI = [], BX = [];   // BI[slot] = index loptičky, BX[slot] = vlastný výber (alebo -1)
function balls() {
  const used = new Set(), want = i => { const p = prof(i), b = p && p.b; return Number.isInteger(b) && b >= 0 && b < BALLS.length ? b : -1 };
  const ord = PL.map((_, i) => i).sort((a, b) => (online(b) ? 1 : 0) - (online(a) ? 1 : 0) || a - b);
  for (const i of ord) { const w = want(i); BX[i] = -1; BI[i] = -1; if (w >= 0 && !used.has(w)) { BI[i] = BX[i] = w; used.add(w) } }
  for (const i of ord) if (BI[i] < 0) { let k = 0; while (used.has(k) && k < BALLS.length - 1) k++; BI[i] = k; used.add(k) }
  PL.forEach((_, i) => { const B = BALLS[BI[i]]; PCOL[i] = B.ui; PCN[i] = B.n + " loptička" });
}
let PL = []; try { PL = JSON.parse(ss("fl.tvpl") || "[]") || [] } catch (e) { PL = [] }
const CID = {};   // id spojenia → cid ovládača
// v734 (Martin 31.12.: „dokázal som ovládať viacerými telefónmi rovnakú osobu… zachovaj identitu“): keď sa mobil hráča na rade na chvíľu odpojil (zhasnutý displej),
// jeho loptičku mohol hrať ktorýkoľvek iný mobil. Loptičku teraz ovláda vždy len jej hráč; ctlI = kto ovláda hru (mimo hry viacerých prvý pripojený).
const ctlI = () => { if (MP.on || online(MP.cur)) return MP.cur; const i = PL.findIndex((_, k) => online(k)); return i < 0 ? MP.cur : i };
const cidOf = id => CID[id] || id;
const slotOf = id => PL.indexOf(cidOf(id));
const LASTM = {};   // v382: čas poslednej správy od spojenia – PeerJS zatvorenie spojenia (zatvorená karta, uzamknutý mobil) často nehlási, preto mobil posiela každé 3 s „ping“
const PINGED = {};   // v383: spojenie, ktoré už poslalo ping (nová verzia ovládača); staršia verzia bez pingu sa ráta ako pripojená, kým je spojenie otvorené
const online = i => Object.keys(OUT).some(id => slotOf(id) === i && (id === "bc" || id.startsWith("bc:") || !PINGED[id] || Date.now() - (LASTM[id] || 0) < 12000));
// v473 (Martin 20.12.: „umožni len 1 administrátora, ktorý bude ovládať hru – určovať jamky, odštartovať hru“): správca = prvý pripojený hráč (cid v fl.tvadm).
// Len on: ▶ Štart, výber/zmena jamky, odznova, prehľad ihriska, požičanie vozíkov pre všetkých, kvalita, poradie, „Vyskúšať jamku“ z vozíka.
// Keď je správca odpojený dlhšie ako 90 s, správcom sa stane prvý pripojený hráč; správca môže úlohu odovzdať (menu na mobile).
let ADM = ss("fl.tvadm") || "";
const admI = () => PL.indexOf(ADM);
function admSet(j, why) { if (PL[j] == null || PL[j] === ADM) return; ADM = PL[j]; ss("fl.tvadm", ADM); last = ""; try { mpHud() } catch (e) {} if (why) toast("👑 Správca hry: " + pname(j)) }
function admFix() { const i = admI(); if (i >= 0 && (online(i) || Date.now() - (SEEN[ADM] || T_START) < 90000)) return;
  const j = PL.findIndex((_, k) => online(k)); if (j >= 0 && j !== i) admSet(j, i >= 0) }
const ADMT = /^(range|contest|ctgo|start|hole|again|play|course|cart|ov|quality|free|act|adm|sc)$/;
const admMsg = () => { toast("👑 Toto ovláda správca hry – " + pname(admI())); last = "" };
function addPlayer(id) {   // nový mobil: voľný slot, alebo slot hráča, ktorého mobil už nie je pripojený
  const c = cidOf(id); if (PL.includes(c)) return PL.indexOf(c);
  // v473: plné miesta – nový mobil prevezme slot len v lobby alebo po hráčovi, ktorý je preč 30 min (kto minimalizoval hru, svoje miesto drží)
  if (PL.length < MAXP) PL.push(c); else { const i = PL.findIndex((_, k) => !online(k) && (LOBBY || Date.now() - (SEEN[PL[k]] || T_START) > AWAYMAX)); if (i < 0) return -1; PL[i] = c }
  ss("fl.tvpl", JSON.stringify(PL)); if (admI() < 0) { ADM = c; ss("fl.tvadm", c) } last = ""; mpHud();
  { const g = G(); if (g && MP.T0 && !MP.on && PL.length > 1 && g.S.mode === "aim" && g.S.strokes === 0 && g.S.tee) setTimeout(() => { try { g.prepare() } catch (e) {} }, 0) }   // druhý hráč pred prvým úderom → hneď hra viacerých
  return PL.indexOf(c);
}
// v382 (Martin 13.12.: „ukazuje 4 hráčov, pritom som sa pripojil sám“): sloty prežili obnovenie stránky a znovuotvorenie odkazu na mobile dalo nový slot.
// Teraz: id hráča = zariadenie (controller.html, localStorage); hráč, ktorý sa po načítaní stránky nepripojí do 20 s (alebo počas hry zmizne na 60 s), z hry vypadne (aj jeho loptička).
const T_START = Date.now(), SEEN = (() => { try { return JSON.parse(ss("fl.tvseen") || "{}") || {} } catch (e) { return {} } })(), AWAYMAX = 1800000;   // v473: počas hry hráč drží miesto 30 min (minimalizovaná appka, uzamknutý mobil)
function dropPlayer(i) {
  const g = G(), wasCur = i === MP.cur;
  PL.splice(i, 1); ss("fl.tvpl", JSON.stringify(PL));
  if (GH[i]) { try { g && g.scene.remove(GH[i].m, GH[i].sp); if (GH[i].mk) g.scene.remove(GH[i].mk) } catch (e) {} } GH.splice(i, 1);
  if (MP.on) {
    MP.P.splice(i, 1); if (MP.cur > i) MP.cur--; if (MP.want === i) MP.want = null; else if (MP.want > i) MP.want--;
    if (MP.P.length && MP.P.every(q => q && q.done)) { finish(); try { g && g.showRes(MP.P[0].n) } catch (e) {} setTimeout(patchRes, 0); last = ""; mpHud(); return }   // v449: vypadol posledný, kto ešte nedohral → výsledok jamky
    if (PL.length < 2) {   // ostal jeden hráč → normálna hra jedného hráča (jeho loptička, bez cudzích loptičiek a zrážok)
      const keep = MP.P[0]; if (keep && keep.wc) { waterPut(keep.s, ...keep.wc[0].p); keep.s.strokes++; keep.s.tee = false; keep.wc = null } MP.on = false; MP.cur = 0;
      if (g && keep && wasCur && keep.s && !keep.done && g.S.mode === "aim") { put(g.S, keep.s); clubsFor(0); MP.P = []; ghosts(); try { g.prepare() } catch (e) {} }
      else { MP.P = []; ghosts() }
      if (g && g.S.mode === "aim" && g.S.strokes === 0 && g.S.tee) { put(g.S, teeSnap(0)); clubsFor(0); try { g.prepare() } catch (e) {} }   // na odpalisku: odpalisko podľa pohlavia zvyšného hráča
    } else if (wasCur) { MP.cur = Math.min(MP.cur, PL.length - 1); MP.drop = 1; if (g && g.S.mode === "aim") try { g.prepare() } catch (e) {} }
  } else { MP.cur = 0; const g2 = G(); if (PL.length === 1 && g2 && MP.T0 && g2.S.mode === "aim" && g2.S.strokes === 0 && g2.S.tee) { put(g2.S, teeSnap(0)); clubsFor(0); try { g2.prepare() } catch (e) {} } }
  last = ""; mpHud();
}
// hra mohla prvý úder pripraviť skôr, ako sa tento skript načítal → zachytiť odpalisko teraz a znova pripraviť (odpalisko podľa pohlavia, hra viacerých)
// v707 (Martin 30.12.: „dal som ďalšiu jamku, najprv zobrazilo ženu, potom hneď prekliklo na správneho muža“): po načítaní jamky sa mobily pripájajú postupne a hra dovtedy ukázala hráča v prvom slote
// alebo toho, kto sa pripojil skôr. Hráči z predošlej jamky (PL zo sessionStorage) sa preto 20 s po spustení hry berú ako prítomní a hra viacerých sa zapne hneď.
let G_T0 = 0; const ONP = {};
const onl = i => { if (online(i)) { ONP[PL[i]] = 1; return true } return !LOBBY && !ONP[PL[i]] && (!G_T0 || Date.now() - G_T0 < 20000) };
const teeRk = i => { const H = jget("fl.tvhon", []), r = H.indexOf(PL[i]), p = prof(i); return (p && p.g === "f" ? 1000 : 0) + (r < 0 ? 50 + i : r) };   // prvý úder jamky: muži pred ženami, medzi nimi česť
const firstI = () => { let b = 0; for (let i = 1; i < PL.length; i++) if (teeRk(i) < teeRk(b)) b = i; return b };
setInterval(() => { const g = G(); if (!g) return; if (!G_T0) G_T0 = Date.now(); if (RNGP || OVP || LOBBY || MP.on || PL.length < 2 || g.S.mode !== "aim" || g.S.strokes || !g.S.tee || g.S.wPend) return; try { g.prepare() } catch (e) {} }, 60);
function ensureT0() { const g = G(); if (RNGP || !g || g.S.mode !== "aim" || g.S.wPend || LOBBY) return;
  if (!MP.T0) { if (g.S.strokes !== 0 || !g.S.tee) return; try { g.prepare() } catch (e) {} return }
  // v418: prvé prepare jamky prebehlo skôr, ako hra sprístupnila window.__g (next() vtedy hru viacerých nezapol) → 2+ pripojení hráči a stále hra jedného = zapnúť teraz
  if (!MP.on && PL.filter((_, i) => online(i)).length > 1) try { g.prepare() } catch (e) {} }
// v648: počítač / TV zaspala (časovač stál) → čas spánku sa hráčom neráta ako neprítomnosť, inak by po zobudení všetci hneď vypadli
let TICK = Date.now();
// v648: hrá jeden vozík a pripojil sa (vrátil sa) ďalší hráč → každý dostane svoj vozík a okno; jazdiaci ostane presne tam, kde je
function upSplit() {
  if (LOBBY || onlineN() < 2 || document.querySelector("#cartui .drn")) return; const S = window.__split; if (S && S.on) return;
  if (OVP) { if (window.__toSplit && document.getElementById("cartui")) window.__toSplit(window.__tvPlayers(), RIDER ?? rider()); return }
  const g = G(), c = window.__cartPos, rb = document.querySelector("#cartui .ret"); if (!g || MP.on || g.S.mode !== "ride" || !c || !rb) return;
  if (!g.S.strokes && Math.hypot(c[0] - g.S.x, c[1] - g.S.y) >= 40) return;   // ďaleko od odpaliska by „Vystúpiť“ otvorilo inú jamku
  RIDE0 = !g.S.strokes && g.S.tee; rb.click();
}
setInterval(() => { const now = Date.now(), gap = now - TICK; TICK = now; if (gap > 15000) { for (const c in SEEN) SEEN[c] += gap; for (const k in LASTM) LASTM[k] += gap } ensureT0(); upSplit(); ss("fl.tvseen", JSON.stringify(SEEN));
  { const g = G(); if (g && MP.on && !onl(MP.cur) && g.S.mode === "aim" && !g.S.wPend && MP.P.some((q, i) => q && !q.done && online(i))) try { g.prepare() } catch (e) {} }   // hráč na rade nie je pripojený → hrá ďalší
  // v734: odpojený hráč na rade nechal otvorenú voľbu (voda) → vyberie ju hra, nech ostatní nestoja
  { const g = G(); if (g && MP.on && g.S.wPend && !onl(MP.cur) && MP.P.some((q, i) => q && !q.done && online(i))) { const b = document.querySelector("#p-wch:not(.mini) button"); if (b && b.offsetParent !== null) b.click() } }
  // v473 (Martin 20.12.: „neodpájaj hráča, ak minimalizuje hru“): v lobby ako predtým (starý slot 20 s, odišiel 60 s); počas hry ostáva hráč v hre
  // so svojím miestom, skóre aj poradím 30 min – po návrate sa mobil sám pripojí. Kým je preč, jeho ťah sa preskočí; ak je preč 5 min
  // a ešte nedohral jamku, jamka sa mu zapíše ako nedohraná (ostatní nemusia čakať), ale z hry nevypadne.
  for (let i = PL.length - 1; i >= 0; i--) { if (online(i)) { SEEN[PL[i]] = now; continue } const off = now - (SEEN[PL[i]] || T_START);
    if (LOBBY ? (SEEN[PL[i]] ? off > 60000 : off > 20000) : off > AWAYMAX) { dropPlayer(i); continue }
    if (!LOBBY && MP.on && MP.P[i] && !MP.P[i].done && off > 300000) abandon(i) }
  admFix() }, 2000);
function abandon(i) { const p = MP.P[i], g = G(); if (!p || p.done) return; p.done = true; p.n = 99; p.ab = 1; ghosts(); toast("📵 " + pname(i) + " je dlho preč – jamku nedohral");
  if (MP.P.every(q => q && q.done)) { finish(); const ok = MP.P.filter(q => q.n !== 99); try { g && g.showRes(ok.length ? ok[0].n : 0) } catch (e) {} setTimeout(patchRes, 0) }
  else if (g && i === MP.cur && g.S.mode === "aim") try { g.prepare() } catch (e) {}
  last = ""; mpHud() }   // v449: hráč s nedohranou loptičkou vypadne až po 5 min   // starý slot z predošlej stránky: 20 s; hráč, ktorý tu už hral (napr. uzamknutý mobil): 60 s – medzitým sa jeho ťah preskočí
// v694: hráč sa vrátil s novým id → tokeny, súčty aj scorekarta idú s ním
function recid(a, b) { if (ADM === a) { ADM = b; ss("fl.tvadm", b) } garSave(); GAR = null; for (const k of ["fl.tvtok", "fl.tvsum", "fl.tvgar"]) { const o = jget(k, {}); if (o[a]) { o[b] = o[a]; delete o[a]; ss(k, JSON.stringify(o)) } }
  const sc = jget("fl.tvsc", null); if (sc && sc.s[a]) { sc.s[b] = sc.s[a]; delete sc.s[a]; ss("fl.tvsc", JSON.stringify(sc)) }
  const H = jget("fl.tvhon", []), j = H.indexOf(a); if (j >= 0) { H[j] = b; ss("fl.tvhon", JSON.stringify(H)) } }
// v734: miesto odpojeného hráča prevzal mobil s rovnakým menom, no pôvodný mobil sa vrátil → sú to dva telefóny: pôvodný dostane späť svojho hráča, druhý vlastné miesto
function slotMove(j, c, p) { const a = PL[j]; if (p) PROF[c] = p; { const g = G(); if (g && g.BTR) g.BTR.reown(a, c) } recid(a, c); PL[j] = c; ss("fl.tvpl", JSON.stringify(PL)); ss("fl.tvprof", JSON.stringify(PROF)); last = "" }
function reclaim(c) { const W = jget("fl.tvwas", {}), n = W[c]; if (!n || PL.includes(c)) return; delete W[c]; ss("fl.tvwas", JSON.stringify(W)); const j = PL.indexOf(n); if (j < 0) return;
  slotMove(j, c, PROF[c] || PROF[n]); const id = Object.keys(OUT).find(k => CID[k] === n); if (id && addPlayer(id) < 0) OUT[id]({ t: "watch" }) }
const inMsg = (id, d) => {
  LASTM[id] = Date.now(); if (d && d.t === "ping") { PINGED[id] = 1; OUT[id] && OUT[id]({ t: "pong" }); if (CID[id] && PL.includes(CID[id])) return }   // v473: pong = mobil vie, že spojenie žije (inak sa sám pripojí znova)
  if (d && d.t === "hello" && d.cid) CID[id] = String(d.cid);
  reclaim(cidOf(id));
  // v383: mobil s novým id, ale s rovnakým menom ako odpojený hráč (napr. iný prehliadač / stará verzia) = ten istý hráč, prevezme jeho slot aj loptičku
  if (d && d.t === "hello" && d.p && d.p.n && d.cid && !PL.includes(String(d.cid))) {
    const j = PL.findIndex((c, k) => PROF[c] && PROF[c].n === String(d.p.n).trim().slice(0, 14) && !online(k));
    if (j >= 0) { const c = String(d.cid), W = jget("fl.tvwas", {}); W[PL[j]] = c; ss("fl.tvwas", JSON.stringify(W)); slotMove(j, c, PROF[PL[j]]) }
  }
  const i = addPlayer(id); if (i < 0) { OUT[id] && OUT[id]({ t: "watch" }); return }
  if (d && d.t === "hello" && d.p) setProf(i, d.p);
  if (master == null || !OUT[master]) { master = id; joined() }
  onCtl(d, i);
};
// BroadcastChannel (lokálny test): viac kariet ovládača – každá má svoj cid
const bc = new BroadcastChannel("fl-airconsole"); OUT.bc = d => bc.postMessage({ to: "ctl", d });
bc.onmessage = e => { const m = e.data; if (m.to !== "screen") return; const c = m.d && m.d.cid, id = c ? "bc:" + c : "bc"; if (c) { CID[id] = String(c); OUT[id] = d => bc.postMessage({ to: "ctl", cid: c, d }) } inMsg(id, m.d) };
// v379 (Martin 13.12.: „po jamke sa očakáva znova pripojenie“): pri novom načítaní stránky (ďalšia jamka) držal signalizačný server
// starý identifikátor fwlive-KÓD ešte ~1 min → nová stránka ho nedostala a po 18 s si vymyslela nový kód (= nové párovanie).
// Teraz: kód sa už nemení. Každá stránka má aj vlastný jedinečný identifikátor fwlive-KÓD-k (k = poradie stránky); mobil v každom stave
// dostane „nx“ = identifikátor nasledujúcej stránky a po prechode sa pripojí rovno naň. Základný fwlive-KÓD (pre nové mobily z QR) sa skúša na pozadí, kým ho nedostaneme.
let peer = null, peerK = null, tries = 0;
const rnd = () => String(1000 + Math.floor(Math.random() * 9000));
const PK = (+ss("fl.tvk") || 0) + 1; ss("fl.tvk", String(PK));   // poradie tejto stránky
const NXID = () => code ? "fwlive-" + code + "-" + (PK + 1) : "";
function wire(pr) {
  pr.on("disconnected", () => { try { pr.reconnect() } catch (e) {} });
  // v568 (Martin 24.12.: správca, ktorý zdieľa dáta, sa nevie pripojiť): iPhone s hotspotom pošle TV len adresu mobilnej siete, nie svoju adresu v hotspote.
  // Tá je na iPhone vždy 172.20.10.1 → TV skúsi navyše aj ju s tým istým portom (mimo hotspotu sa jednoducho neozve). Neoverené na skutočnom iPhone.
  pr.socket.on("message", m => { const p = m && m.type === "CANDIDATE" && m.payload, k = p && p.candidate, x = k && String(k.candidate).split(" ");
    if (!x || x[2].toLowerCase() !== "udp" || x[7] !== "host") return; x[4] = "172.20.10.1";
    const c = pr.getConnection(m.src, p.connectionId), pc = c && c.peerConnection; if (pc) pc.addIceCandidate({ candidate: x.join(" "), sdpMid: k.sdpMid, sdpMLineIndex: k.sdpMLineIndex }).catch(() => {}) });
  pr.on("connection", c => { c.on("open", () => { OUT[c.peer] = d => c.send(d) }); c.on("data", d => inMsg(c.peer, d));
    c.on("close", () => { delete OUT[c.peer]; delete LASTS[c.peer]; mpHud(); if (master === c.peer) { master = Object.keys(OUT).find(k => k !== "bc") || null; last = ""; if (master == null) waiting() } }) });
}
function startK() {   // jedinečný identifikátor tejto stránky (na neho sa po prechode pripoja spárované mobily)
  if (peerK || !code) return; const pr = peerK = new Peer("fwlive-" + code + "-" + PK, PSO()); wire(pr);
  pr.on("open", () => { if (!peer || !peer.open) { showCode(); waiting() } });
  pr.on("error", e => { if (e.type === "unavailable-id") { try { pr.destroy() } catch (_) {} peerK = null; setTimeout(startK, 2000) } });
}
function start() {
  if (!window.Peer) { $("tvh").textContent = "Nepodarilo sa načítať PeerJS"; waiting(); return }
  const own = ss("fl.tvcode"); code = own || rnd(); kc();
  if (own) startK();
  const pr = peer = new Peer("fwlive-" + code, PSO()); wire(pr);
  pr.on("open", () => { tries = 0; ss("fl.tvcode", code); showCode(); waiting(); startK() });
  pr.on("error", e => {
    if (e.type === "unavailable-id") { try { pr.destroy() } catch (_) {}
      if (own) setTimeout(start, Math.min(6000, 1500 + 500 * ++tries));   // náš kód ešte drží predošlá stránka – kód nemeníme, skúšame ďalej (spárované mobily idú cez fwlive-KÓD-k)
      else setTimeout(start, 200) }   // nový kód je obsadený inou TV → iný
    else if (!peerK || !peerK.open) { $("tvh").textContent = "Spojenie: " + e.type + " – obnov stránku"; waiting() } });
}
NET.bye = () => { try { peer && peer.destroy() } catch (e) {} try { peerK && peerK.destroy() } catch (e) {} };
addEventListener("pagehide", NET.bye);

// ---------- ovládač → hra ----------
// v389: posun kruhu dopadu ďalej/bližšie z mobilu – plynulo, kým je tlačidlo stlačené (ako ťah kruhu v hre)
let DIST = 0, distT = 0; setInterval(() => { const tn = performance.now(), dt = Math.min(.2, (tn - distT) / 1000); distT = tn; if (!DIST) return; const g = G(); if (!g || g.S.mode !== "aim") return; const cl = g.CLUBS[g.S.club]; if (!cl.a) return;
  const L = g.tgtL(), nL = Math.max(3, Math.min(g.S.man ? cl.c * g.S.lie.m : 330, L + DIST * Math.max(6, L * .15) * dt)); if (Math.abs(nL - L) < .01) return;
  g.setTarget(g.S.x + Math.sin(g.S.aim) * nL, g.S.y + Math.cos(g.S.aim) * nL) }, 50);
const G = () => { const g = window.__g; return g && g.S ? g : null };
function key(code, down, at) { const e = new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code, bubbles: true, cancelable: true }); if (at > 0) Object.defineProperty(e, "timeStamp", { value: at }); window.dispatchEvent(e) }   // at = čas ťuknutia na mobile (v656)
function OPTS() { return [...document.querySelectorAll("#p-wch:not(.mini) button,#cartui .drn button")].filter(b => b.offsetParent !== null && b.getClientRects().length) }
function onCtl(m, who) {
  const g = G();
  if (admI() < 0) admFix();
  if (ADMT.test(m.t) && who !== admI()) { admMsg(); return }   // v473: len správca
  if (RNGP && !LOBBY && rangeCtl(m, who)) return;   // v648
  { const k = splitK(who); if (k > -2 && (OVP || (k >= 0 && window.__split.d[k])) && /^(steer|key|look|exit|opt|act|rent)$/.test(m.t)) {   // v401: v hre jamky len hráč, ktorý práve šoféruje (kto vystúpil, ovláda hru)
      // v391: delená obrazovka – každý mobil riadi svoj vozík
    const d = k >= 0 && window.__split.d[k];
    if (m.t === "rent" && window.__splitJoin) { window.__splitJoin(who); last = ""; return }
    if (m.t === "rent" && who !== admI()) { admMsg(); return }   // v394: hráč bez vozíka (vrátil ho / nebol v delenej TV) dostane vozík
    if (d) { if (m.t === "steer") d.steer(m.v); else if (m.t === "look") d.look(+m.v || 0); else if (m.t === "key") d.press(m.code, m.down, m.at); else if (m.t === "exit") window.__splitExit(k); else if (m.t === "opt") window.__splitOpt(k, m.i, m.l); else if (m.t === "act") window.__splitAct(k) }
    last = ""; return } }
  if (!OVP && MP.on && window.__split && window.__split.on && /^(steer|key|exit)$/.test(m.t)) return;   // v701: kto nejazdí (napr. dvojité ťuknutie na „Vystúpiť“), nesmie vysadiť ani riadiť cudzí vozík
  if (OVP && document.getElementById("cartui") && /^(steer|key|look|exit|opt|act)$/.test(m.t)) {   // v648: jediný vozík v prehľade patrí jednému hráčovi (kým sa neodpojí)
    if (RIDER == null || (who !== RIDER && !here(RIDER, 60000))) RIDER = who; if (who !== RIDER) return }
  if (m.t === "opt" && MP.on && MP.P[who] && MP.P[who].wc) { waterPick(who, m); return }   // v681
  if (prepCtl(m, who)) return;   // v649: príprava úderu, kým letí cudzia loptička
  if ((MP.on || (PL.length > 1 && g)) && /^(turn|look|unpl|club|zoom|shot|opt|key|exit|steer|dist)$/.test(m.t) && who !== ctlI()) return;   // nie si na rade
  if (LOBBY && !/^(hello|prof|start|range|ping)$/.test(m.t)) return;   // v387: v lobby len meno a štart
  // v449 (Martin 17.12.: „neumožni jednému hráčovi ukončenie kola bez toho, aby dohrali ostatní hráči“): kým jamku nedohrajú všetci, nikto ju neukončí z mobilu
  // v653 (Martin 29.12.: „odstráň to pravidlo, že jamku musia dohrať všetci, máme 1 administrátora, ten to bude mať na starosti“): správca prepne jamku kedykoľvek (mobil sa ho raz spýta, či naozaj).
  if (!OVP && m.t === "quality" && holeBusy()) { toast("⚙ Kvalitu zmeníš po dohraní jamky (zmena načíta jamku odznova)"); last = ""; return }
  switch (m.t) {
    case "start": lobbyGo(); break;
    case "range": if (RNGP) lobbyGo(); else { leaveHole(); rangeGo() }; break;
    case "hello": last = ""; for (const k in LASTS) delete LASTS[k]; break;
    case "turn": if (g && g.S.mode === "aim") g.turnSet(m.v); break;
    case "look": if (document.getElementById("cartui") && !(window.__split && window.__split.on)) window.__cartLook = Math.sign(+m.v || 0); else if (g && g.lookSet) g.lookSet(Math.sign(+m.v || 0)); break;   // v725: ↶ ↷ otáčanie kamery okolo vlastnej osi
    case "unpl": if (g && g.unplay && g.unplay()) { toast("🚫 " + (MP.on ? pname(who) + " – nehrateľná" : "Nehrateľná") + " loptička · +2 trestné rany"); last = "" } break;
    case "club": if (g && g.S.mode === "aim") { const b = $(m.v > 0 ? "p-cp" : "p-cm"); b && b.click() } break;
    case "zoom": { const b = g && $("p-z"); b && b.click() } break;
    case "shot": if (g && g.S.mode === "aim") { const cl = g.CLUBS[g.S.club]; const p = Math.max(.03, Math.min(1.1, m.p)); /* v583: ťah do strany smer nemení, rozhoduje ručička */ if (!cl.a) g.S.pRes = g.puttLine(p); g.shoot(p, Math.max(-1, Math.min(1, m.u))) } break;
    case "dist": DIST = +m.v || 0; break;   // v389: kruh dopadu ďalej/bližšie (drží sa tlačidlo)
    case "steer": window.__cartAx = typeof m.v === "number" ? Math.max(-1, Math.min(1, m.v)) : null; break;   // v388: joystick na mobile
    case "key": try { key(m.code, m.down, m.at) } catch (e) {} break;
    case "opt": { const b = OPTS()[m.i]; if (b && b.textContent.trim() === m.l) b.click(); last = ""; break }
    case "exit": if (OVP) { const rb = document.querySelector("#cartui .ret"); if (rb) rb.click(); break } if (g && g.S.mode === "ride") { const rb = document.querySelector("#cartui .ret"); if (rb) rb.click(); else { key("Escape", 1); key("Escape", 0) } } break;
    case "prof": setProf(who, m.p); break;
    // v647 (Martin 29.12.: „postava sa nehýbe, ak mierim, až keď odpálim“): mobil počas ťahania posiela silu (p) → postava na TV naprahuje spolu s prstom; bez p (stará verzia) len „ťahá“, off = pustil bez úderu
    case "pull": if (who === ctlI()) { MP.busy = performance.now(); if (g) g.S.tvP = !m.off && g.S.mode === "aim" && m.p >= 0 ? [Math.min(1.1, +m.p), performance.now()] : null } break;   // hráč na TV práve ťahá loptičku – nikto mu TV nezoberie
    case "take": take(who); break;
    case "mark": mark(who); break;
    case "rake": rakeT(who, m); break;
    case "buy": buy(who, m.k); break;   // v688: pivo / voda s citrónom za token
    case "drive": driveNow(who); break;   // v453: hráč, ktorý nie je na rade, sa môže voziť vlastným vozíkom   // v416: označiť / vrátiť loptičku na greene
    case "sc": SCV = m.v == null ? !SCV : !!m.v; scDraw(); last = ""; break;   // v475: správca zobrazí / skryje scorekartu skupiny na TV
    case "free": MP.free = !MP.free; ss("fl.tvfree", MP.free ? "1" : "0"); toast(MP.free ? "🏌️ Voľné poradie – kto je pripravený, hrá" : "⛳ Golfové poradie – hrá ten, kto je ďalej"); last = ""; break;
    case "ov": leaveHole(); ovGo(0); break;
    case "rent": if (!OVP && !RNGP && MP.on && who !== MP.cur) { driveNow(who); break }   // v734: každý len svoj vozík
      if (!OVP && window.__cartRideNow && G() && holeBusy()) { window.__cartRideNow(); last = ""; break }   // v449: počas jamky len jazda vlastným vozíkom
      if (!OVP && window.__cartRideNow && window.__cartRideNow()) { last = ""; break }   // v405: v hre jamky = jazda vlastným zaparkovaným vozíkom (nie nový z klubovne)
      if (who !== admI()) { admMsg(); break }   // v473: vozíky pre všetkých / prechod na prehľad – len správca
      if (OVP && window.__rent) { if (!document.getElementById("cartui")) { if (window.__rent2 && gameN() > 1) window.__rent2(window.__tvPlayers(), true); else window.__rent("club") } } else ovGo(1); break;
    case "play": if (ovFree() && !Object.keys(tvcLoad() || {}).length) RIDEN = false;   // v734: začiatok hry – z prehľadu rovno na odpalisko; kto už vozík má, pokračuje na ňom
      if (m.c !== crs || +m.h !== hole) leaveHole(); go(m.c === "apex" ? "apex" : "akademia", +m.h || 1, qi); break;
    case "act": { const b = document.querySelector("#cartui .act"); if (b && !b.hidden) b.click(); break }
    case "cart": leaveHole(); cartGo(); break;
    case "hole": { if (m.v === 1 && roundFin()) { newRound(); break } leaveHole(); const H = COURSES[crs].holes; go(crs, H[(H.indexOf(hole) + m.v + H.length) % H.length], qi); break }
    case "again": go(crs, hole, qi); break;
    case "quality": go(crs, hole, Number.isInteger(m.q) && m.q >= 0 && m.q < QUAL.length ? m.q : (qi + 1) % QUAL.length); break;   // v451: mobil posiela zvolenú kvalitu
    case "course": leaveHole(); go(crs === "akademia" ? "apex" : "akademia", 1, qi); break;
    case "adm": { const on = PL.map((_, i) => i).filter(i => online(i) && i !== who); if (on.length) admSet(on.find(i => i > who) ?? on[0], 1); break }   // v473: správca odovzdá úlohu ďalšiemu
  }
}

// v533 (Martin 23.12.: pohrabať bunker po sebe): hráč hrabe svoju stopu potieraním na mobile, aj keď nie je na rade – hra naňho nečaká
function rakeT(i, m) { const g = G(), B = g && g.BTR; if (!B || B.own(+m.k) !== PL[i]) return;
  if (m.a) {   // v697: mobil kreslí skutočný výrez bunkra so stopami a posiela ťahy hrablí v jeho súradniciach
    const d = B.geo(+m.k, +m.a, +m.w); if (d) for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; if (slotOf(id) === i) NET.send(id, Object.assign({ t: "rkg" }, d)) } return }
  if (!(m.p > 0) && !m.s) return; if (window.SFX) SFX.rake();
  if (B.rake(+m.k, m.p, m.s)) { toast("🧹 " + pname(i) + ": bunker pohrabaný"); last = "" } }

// ---------- hra → ovládač (len pri zmene) ----------
let PHD = 0;
// v453 (Martin 17.12.: „ak hráč č. 1 odohrá, nezatváraj mu displej, umožni mu jazdiť na vozíku“): kto nie je na rade, môže kedykoľvek sadnúť do svojho vozíka (vlastné okno delenej TV)
function canDrive(i) { const g = G(), p = MP.P[i], S = window.__split; return !!(g && !OVP && !LOBBY && MP.on && i !== MP.cur && online(i) && p && !p.done && p.s && p.s.cart && p.s.cart[0] && !riding(i) && !p.wc && S && S.on && S.add) }
function driveNow(i) { if (!canDrive(i)) return; const p = MP.P[i], s = p.s, c = s.cart[0];
  const r = { slot: i, n: pname(i), c: PCOL[i], ball: [s.x, s.y], cart: c.slice(), c0: s.cart[1] ? s.cart[1].slice() : c.slice(), gl: s.cart[2] || (s.cart[2] = []) };
  const S = window.__split; if (S.add(r)) { s.rideDone = 0; if (S.lay) S.lay(); carts(); last = "" } }
// v688 (Martin 30.12.: „ak hráč čaká na súpera, môže si okrem jazdenia kúpiť pivo, stojí 1 token, ktorý získa, keď vyhrá jamku“, „daj na výber pivo a vodu s citrónom“):
// fl.tvtok = { cid: [získané, minuté] }; v697 (Martin 30.12.: „ak je remíza, tak im daj aj tak 1 token, 2 tokeny získa ten, kto vyhrá“): víťaz TOKW, pri remíze každý z najlepších TOKT – jamka a celé kolo (finish()), súťaž na range (__tvRange.won); ▶ Štart ich nemaže. Pije sa vo vlastnom okne delenej TV (window.__drink v 3d/index.html). Hra na pijúceho nečaká:
// kto príde na rad skôr, než sa stihol napiť (3 s), dostane token späť.
const TOKW = 2, TOKT = 1, DRKN = { pivo: "🍺 pivo", voda: "🍋 vodu s citrónom", liter: "🍺 liter piva" };
const tokOf = i => { const o = jget("fl.tvtok", {})[PL[i]] || [0, 0]; return Math.max(0, o[0] - o[1]) };
const tokT = n => n + (n === 1 ? " token" : n > 1 && n < 5 ? " tokeny" : " tokenov");
function tokAdd(c, won, spent) { const T = jget("fl.tvtok", {}), o = T[c] || [0, 0]; T[c] = [o[0] + won, o[1] + spent]; ss("fl.tvtok", JSON.stringify(T)); last = "" }
// v702 (Martin 30.12.: „umožni dať si pivo či limonádu aj vo vozíku“): vozík hráča, ktorý vie piť (lib/cart.js drink) – na jamke aj v prehľade ihriska
const drCart = i => { const k = splitK(i), S = window.__split, d = k >= 0 && !LOBBY && !RNGP && S.d ? S.d[k] : null; return d && d.drink ? d : null };
const drOn = i => { const c = drCart(i); return !!(c && c.drinking() || window.__drink && window.__drink.on(i)) };
// v709 (Martin 30.12.: „za 3 tokeny sa dá kúpiť nitro do vozíka… za 2 tokeny lepšie hrubšie kolesá… za 3 tokeny veľké 1 litrové pivo. Vytvor malé otváracie okno s možnosťami minutia tokenov“):
// ceny musia sedieť s oknom obchodu v controller.html. fl.tvgar = { cid: { nt: sekundy nitra, wh: hrubé kolesá } } – výbava ostáva hráčovi do zatvorenia hry na TV ako tokeny; číta ju lib/cart.js cez __tvGar.
const PRICE = { pivo: 1, voda: 1, liter: 3, nitro: 3, kolesa: 2 }, NITRO = 15; let GAR = null, garT = 0;
const garOf = i => { if (!GAR) GAR = jget("fl.tvgar", {}); const c = PL[i]; return c == null ? {} : GAR[c] || (GAR[c] = { nt: 0, wh: 0 }) };
function garSave() { if (GAR) ss("fl.tvgar", JSON.stringify(GAR)) }
window.__tvGar = { get: garOf, use(i, dt) { const q = garOf(i), t = performance.now(); q.nt = Math.max(0, q.nt - dt); if (!q.nt) toast("🚀 " + pname(i) + " – nitro minuté"); if (!q.nt || t - garT > 500) { garT = t; garSave() } } };
addEventListener("pagehide", garSave);
// v711 (Martin 30.12.: „tie hrubšie kolesá nech zmiznú po dohraní jamky“): volá finish(); nitro ostáva, kým sa neminie
function wheelsOff() { garOf(0); let n = 0; for (const c in GAR) if (GAR[c].wh) { GAR[c].wh = 0; n = 1 } if (!n) return; garSave(); carts(); if (window.__cartMP && window.__cartMP.fat) window.__cartMP.fat(); last = "" }
function buyGear(i, k) { const q = garOf(i), c = PL[i]; if (LOBBY || tokOf(i) < PRICE[k] || (k === "nitro" ? q.nt > 0 : q.wh)) { last = ""; return }
  if (k === "nitro") q.nt = NITRO; else q.wh = 1; garSave(); tokAdd(c, 0, PRICE[k]); toast(dot(i) + " " + pname(i) + (k === "nitro" ? " má vo vozíku 🚀 nitro" : " má do konca jamky 🛞 hrubé kolesá")); if (!OVP && MP.on) { carts(); if (i === MP.cur && !riding(i) && window.__cartMP) window.__cartMP.fat && window.__cartMP.fat() } }
const SIP = 3.1;   // s: pred prvým dúškom sa token vracia
function canDrink(i) { if (drCart(i)) return online(i) && !(MP.idle && MP.wf === i) && !(MP.on && MP.res) && !document.body.classList.contains("done"); const g = G(), p = MP.P[i], S = window.__split, r = $("p-res"); return !!(g && window.__drink && !OVP && !LOBBY && !RNGP && MP.on && !MP.res && p && p.s && p.s.x != null && !p.wc && online(i) && !riding(i) && (i !== MP.cur || MP.idle && g.S.mode === "ride") && S && S.on && S.lay && !(r && !r.hidden)) }
function buy(i, k) { if (k === "nitro" || k === "kolesa") { buyGear(i, k); return } if (!DRKN[k] || !canDrink(i) || drOn(i)) return; const pr = PRICE[k]; if (tokOf(i) < pr) { last = ""; return }
  const g = G(), c = PL[i], n = pname(i), p = MP.P[i], V = drCart(i), s = V ? null : p.done ? { x: g.PIN[0], y: g.PIN[1], r: [9, 12, 15] } : { x: p.s.x, y: p.s.y, r: [1.6, 3, 5] };
  const fin = t => { if (t < SIP) { tokAdd(c, 0, -pr); toast("🎟️ " + n + (pr > 1 ? " – tokeny vrátené," : " – token vrátený,") + " nestihol sa napiť".replace("nestihol", (prof(PL.indexOf(c)) || {}).g === "f" ? "nestihla" : "nestihol")) } last = "" };
  if (V && !V.drink(k, fin)) return;
  tokAdd(c, 0, pr); toast(dot(i) + " " + n + " si kúpil" + ((prof(i) || {}).g === "f" ? "a " : " ") + DRKN[k]);
  if (!V) window.__drink.start(i, lookNow(i), k, s, fin) }
// v452 (Martin: „ani sme nezačali jamku, chcel som prehľad ihriska a dalo mi oznámenie…“): jamka prebieha = niekto už odpálil (alebo dohral) a niekto ešte nedohral
function holeBusy() { const g = G(); if (!g || !MP.on || !MP.P.some(q => q && !q.done)) return false;
  return MP.P.some((q, i) => q && (q.done || (i === MP.cur ? g.S.strokes > 0 : q.s && q.s.strokes > 0))) }
// v648: stav pre mobily na driving range – každý hráč má vlastný (svoja palica, loptička letí / môže odpáliť)
function rangePoll() {
  if (!last) { for (const k in LASTS) delete LASTS[k]; last = "1" }
  const R = window.__rng, rb = R ? R.rows() : [], ad = admI(), pl = PL.map((c, i) => ({ c: PCOL[i], cn: PCN[i], e: dot(i), b: BI[i], bx: BX[i], lt: (BALLS[BI[i]] || {}).lt ? 1 : 0, n: pname(i), s: 0, tk: tokOf(i), on: online(i) }));
  for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; const i = slotOf(id); if (i < 0) continue;
    const s = R && R.st(PL[i]), d = Object.assign({ t: "state", rg: 1, crs: "Driving range", ql: QUAL[qi].n, pl, me: i, cur: i, pc: i, gid: GID, adm: ad, an: ad >= 0 ? pname(ad) : "", nx: NXID(), ph: 0, pin: 0, strokes: 0, lie: "fair", rb: rb.map(r => ({ ...r, cid: 0, tk: tokOf(PL.indexOf(r.cid)), me: r.cid === PL[i] ? 1 : 0 })), ct: R ? R.ct : null }, s || { mode: "load" });
    d.cv = CTLV; const k = JSON.stringify(d); if (LASTS[id] === k) continue; LASTS[id] = k; NET.send(id, d) }
}
function poll() {
  if (RNGP && !LOBBY) { rangePoll(); return }
  if (!last) { for (const k in LASTS) delete LASTS[k]; last = "1" }   // last="" = poslať všetkým znova
  const g = G(); let s;
  const cu = OVP && document.getElementById("cartui");
  if (!g && cu) {   // v379: prehľad ihriska – jazda vozíkom k inej jamke
    const hd = cu.querySelector(".hud"), ab = cu.querySelector(".act");
    s = { t: "state", mode: "ride", ov: 1, crs: COURSES[crs].n, hole, ql: QUAL[qi].n, hud: hd ? hd.textContent : "", act: ab && !ab.hidden ? ab.textContent : "" };
    { const O = OPTS(); if (O.length) { s.opts = O.map(b => b.textContent.trim()); const dr = O[0].closest(".drn"); s.ot = dr && dr.firstChild ? dr.firstChild.textContent.trim() : "" } }   // v397: prevrátený/utopený vozík – voľby na mobile
  } else if (!g && OVP && window.__rent) s = { t: "state", mode: "ov", crs: COURSES[crs].n, hole, ql: QUAL[qi].n };   // prehľad ihriska bez vozíka
  else if (!g) s = { t: "state", mode: "load", crs: COURSES[crs].n, hole, ql: QUAL[qi].n };
  else {
    const S = g.S, cl = g.CLUBS[S.club], res = $("p-res"), done = res && !res.hidden;
    if (done && !PHD) { PHD = 1; ss("fl.tvph", String((+ss("fl.tvph") || 0) + 1)) }   // v451: počet dohraných jamiek na tejto TV (menu mobilu: ďalšia/predošlá/odznova až po prvej)
    const lie = S.lie === g.SURF.sand ? "sand" : S.lie === g.SURF.rough ? "rough" : "fair";
    let q = 1; if (S.mode === "aim" && !done) { try { q = cl.a ? g.tgtL() / (cl.c * S.lie.m) : Math.max(.04, Math.min(1, S.pN / S.pV || q)) } catch (e) {} }
    s = { t: "state", mode: done ? "done" : S.mode, fin: done && roundFin() ? 1 : 0, crs: COURSES[crs].n, hole, club: cl.n, full: !!cl.a, carry: Math.round(cl.c * S.lie.m),
      pin: Math.round(Math.hypot(g.PIN[0] - S.x, g.PIN[1] - S.y) * (cl.a ? 1 : 10)) / (cl.a ? 1 : 10), strokes: S.strokes, lie, q: Math.round(q * 1000) / 1000,
      msg: ($("p-msg") || {}).textContent || "", ql: QUAL[qi].n, mk: S.mk ? 1 : 0, ch: window.__cheer | 0, cg: !done && g.canMark && (S.mk || g.canMark()) ? 1 : 0, un: !done && g.canUnp && g.canUnp() ? 1 : 0 };   // v417: marker pre hráča na rade; v725: nehrateľná loptička
    const O = OPTS(); if (O.length) { s.opts = O.map(b => b.textContent.trim()); const pn = O[0].closest("#p-wch,.drn");
      s.ot = pn && pn.firstChild && pn.firstChild.nodeType === 3 ? pn.firstChild.textContent.trim() : (pn && pn.firstElementChild && pn.firstElementChild.tagName === "DIV" ? pn.firstElementChild.textContent.trim() : "") }
    if (S.mode === "ride") { const u = $("cartui"); if (u) { const hd = u.querySelector(".hud"), rb = u.querySelector(".ret"), ab = u.querySelector(".act"); s.hud = hd ? hd.textContent : ""; s.hot = !!(rb && rb.classList.contains("hot")); s.act = ab && !ab.hidden ? ab.textContent : "" } }   // v406: „Vyskúšať jamku M“ aj z hry jamky
  }
  if (LOBBY) { s = { t: "state", mode: "lobby", crs: COURSES[crs].n, hole, ql: QUAL[qi].n }; lobbyUI() }
  if (LOBBY || MP.on || PL.length > 1 || (PL.length === 1 && prof(0))) { s.pl = PL.map((c, i) => { const p = MP.P[i]; return { c: PCOL[i], cn: PCN[i], e: dot(i), b: BI[i], bx: BX[i], lt: (BALLS[BI[i]] || {}).lt ? 1 : 0, n: pname(i), tk: tokOf(i), s: p ? (p.done ? p.n : i === MP.cur ? (g ? g.S.strokes : 0) : (p.s && p.s.strokes) || 0) : 0,   /* v401: počas jamky aktuálny počet úderov (predtým 0 až do dohrania) */ d: !!(p && p.done), on: online(i), gr: MP.on && i !== MP.cur && onGreen(i) ? 1 : 0, mk: p && p.mk ? 1 : 0, cr: canDrive(i) ? 1 : 0 } }); s.cur = MP.idle && MP.wf != null ? MP.wf : ctlI(); s.pc = ctlI(); { const f = shotSt(); if (f && !MP.idle) s.tf = f }   /* v450: „na rade“ = hráč, ktorého loptička je v hre (čakanie na jazdiaceho len keď hra stojí) */ s.free = MP.free ? 1 : 0; s.want = MP.want; if (MP.res) s.res = MP.res }
  if (PEN && Date.now() - PEN.k < 6000 && !LOBBY) s.pen = PEN;
  { const u = !OVP && !LOBBY && unfin(); if (u && u.length) s.hb = u.join(", ") } s.ph = +ss("fl.tvph") || 0; s.sc = SCV ? 1 : 0; s.gid = GID; s.adm = admI(); s.an = s.adm >= 0 ? pname(s.adm) : "";
  if (!LOBBY && (MP.on || PL.length > 1)) { s.sb = board(); s.cur = s.cur ?? (MP.on ? MP.cur : 0) }   // v473: skóre (kto koľko rán, kto vedie)
  // každému pripojenému mobilu (hráčovi) jeho vlastnú kópiu s číslom hráča „me“
  for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; const i = slotOf(id); if (i < 0) continue;
    const d = Object.assign({}, s, { me: i, nx: NXID() }); { const T = g && g.BTR && !LOBBY && g.BTR.open(PL[i]); if (T) d.rk = T.id }   // v533: nepohrabaná stopa tohto hráča
    { const sk = splitK(i); if (sk > -2 && !LOBBY) { const h = sk >= 0 && window.__splitHud(sk); if (h) { Object.assign(d, { mode: "ride", ov: OVP ? 1 : 0, sp: 1, act: h.act || "", hud: h.hud }); if (h.opts) { d.opts = h.opts; d.ot = h.ot } else { delete d.opts; delete d.ot } } else if (OVP) { d.mode = "ov"; d.sj = 1; delete d.hud; delete d.act } else if (g && g.S.mode === "ride") { d.mode = "wait"; d.msg = MP.wf != null && MP.wf !== i ? "⏳ Na rade je " + pname(MP.wf) + (MP.P[MP.wf] && MP.P[MP.wf].wc ? " – vyberá si miesto po vode" : whyT(MP.wf) + " – čakáme, kým vystúpi z vozíka (najviac " + wLeft() + " s)") : "🚗 Čakáme, kým ostatní dojdú vozíkom"; delete d.hud; delete d.hot } } }   // v391: delená TV – každý svoj vozík
    if (MP.on && prepOk(i)) { Object.assign(d, prepInfo(i), { mode: "aim", pre: 1, msg: "", cg: 0, mk: 0, un: 0 }); delete d.opts; delete d.ot }   // v649
    { const w = MP.on && MP.P[i] && !MP.P[i].done && MP.P[i].wc; if (w) { d.mode = "wait"; d.wc = 1; d.opts = w.map(o => o.l); d.ot = "Voda · trestná rana – kde budeš hrať?"; delete d.hud; delete d.act } }   // v681
    if (!OVP && MP.on && MP.idle && MP.wt && MP.wf === i) { if (d.mode === "ride") { d.hot = 1; d.hud = "⏳ Si na rade · vystúpiš automaticky o " + wLeft() + " s" } else if (d.wc) d.ot += " (" + wLeft() + " s)" }   // v701
    if (!s.rg && !LOBBY && PL.length > 1) { const q = garOf(i); d.shp = { n: tokOf(i), d: canDrink(i) ? 1 : 0, on: drOn(i) ? 1 : 0, nt: Math.ceil((q.nt || 0) / NITRO * 20) * 5, wh: q.wh ? 1 : 0 } }   // v688, v709: obchod
    d.cv = CTLV; const k = JSON.stringify(d); if (LASTS[id] === k) continue; LASTS[id] = k; NET.send(id, d) }
}
const LASTS = {};
// počítadlo snímok (vpravo dole)
{ let f0 = -1, t0 = 0; setInterval(() => { const g = G(); if (!g) return; const f = g.renderer.info.render.frame, t = performance.now();
  if (f0 >= 0) { FPSV = Math.round((f - f0) * 1000 / (t - t0)) + " fps"; kc() } f0 = f; t0 = t }, 2000) }

// ---------- v378: hra viacerých hráčov (striedanie úderov, každý vlastná loptička a skóre) ----------
// Hra volá window.__mp.next(S) na začiatku každej prípravy úderu (prepare) a __mp.holed(n) po dohraní jamky.
// Na rade je ten, kto je najďalej od jamky (ako v golfe); na odpalisku podľa cti (lepší výsledok na predošlej jamke), inak hráč 1.
const MP = { on: false, P: [], cur: 0, T0: null, res: null, free: ss("fl.tvfree") === "1", want: null, busy: 0 }, GH = [];
// v420: zvuky hrá TV (3d/lib/sfx.js), mobil hráča na rade len zavibruje (voda, jamka, tyčka, strom, náraz vozíka)
{ let vT = 0; window.__sfxVib = p => { const n = performance.now(); if (n - vT < 150) return; vT = n; if (RNGP) return; const cur = MP.on ? MP.cur : 0;
  for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; if (slotOf(id) === cur) NET.send(id, { t: "vib", p }) } } }
window.__mpBalls = () => { const g = G(); if (!MP.on || !g) return null; return MP.P.map((p, i) => p && !p.done && online(i) ? (i === MP.cur ? { x: g.S.x, y: g.S.y, c: PCOL[i] } : p.s ? { x: p.s.x, y: p.s.y, c: PCOL[i] } : null) : null).filter(Boolean) };   // v390: minimapa
// v471 (Martin 19.12.: „v minimapke ukazuje len 1 hráča, nie oboch“): značky VŠETKÝCH hráčov pre minimapu – loptička + vozík, farba a písmeno hráča (lokálne súradnice jamky)
window.__mpMarks = () => { const g = G(); if (!MP.on || !g) return null; return MP.P.map((p, i) => { if (!p || !online(i) && !riding(i)) return null; const me = i === MP.cur, s = me ? g.S : p.s;
  let cart = null; if (me) { const c = window.__cartMP && window.__cartMP.get(); cart = c && c[0] } else if (p.s && p.s.cart) cart = p.s.cart[0];
  const ini = k => (String(pname(k) || "").trim()[0] || "").toUpperCase(), l0 = ini(i), uniq = l0 && !/^Hráč /.test(pname(i)) && MP.P.every((q, k) => k === i || !q || ini(k) !== l0); return { i, c: PCOL[i], lt: (BALLS[BI[i]] || {}).lt ? 1 : 0, l: uniq ? l0 : String(i + 1), ball: !p.done && s && s.x != null ? [s.x, s.y] : null, cart: cart ? cart.slice(0, 3) : null, cur: me ? 1 : 0 } }).filter(Boolean) };
const KEYS = ["x", "y", "z", "strokes", "tee", "sinkF", "trk", "trkO", "lastPutt", "club", "rideDone"];
function snap(S) { const g = G(), o = {}; for (const k of KEYS) o[k] = S[k]; if (window.__cartMP) o.cart = window.__cartMP.get(); /* v393: každý hráč svoj vozík */ o.prev = S.prev ? S.prev.slice() : null; if (g) { o.bp = g.ball.position.clone() } return o }
function put(S, o) { for (const k of KEYS) S[k] = o[k]; if (window.__cartMP) { window.__cartMP.set(o.cart || null); carts() } S.prev = o.prev ? o.prev.slice() : null; S.sink = 0; S.oc = null; S.vx = S.vy = S.vz = 0 }
const jget = (k, d) => { try { return JSON.parse(ss(k) || "null") ?? d } catch (e) { return d } };
// v379 (Martin 13.12.): meno a pohlavie hráča z mobilu (PROF podľa cid); žena = červené odpalisko, muž = žlté (dolet palíc podľa odpaliska ako v hre)
let PROF = jget("fl.tvprof", {});
const prof = i => PROF[PL[i]] || null;
const pname = i => { const p = prof(i); return p && p.n ? p.n : "Hráč " + (i + 1) };
function teeOf(i) {   // index odpaliska hráča (alebo -1 = odpalisko stránky)
  const g = G(), p = prof(i); if (!g || !g.TEE || !p || !p.g) return -1;
  const ok = k => k >= 0 && g.TEE.pads[k] ? k : -1;   // v692 (Martin 30.12.: „odpalisko nedávaj ako výber“): vždy podľa postavy – žena červené, muž žlté
  return ok(g.TEE.N.indexOf(p.g === "f" ? "červené" : "žlté"));
}
function teeSnap(i) {   // začiatok jamky hráča: jeho odpalisko
  const g = G(), k = teeOf(i), o = Object.assign({}, MP.T0); if (i !== MP.cur) o.cart = null;   // v648: vozík z T0 patrí hráčovi na rade – predtým ho dostali všetci (jeden vozík pre oboch)
  if (k < 0 || k === g.TEE.i) return o;
  const [x, y] = g.TEE.pads[k], z = g.gS(x, y) + g.R; Object.assign(o, { x, y, z, bp: new g.THREE.Vector3(x, z, -y) }); return o;
}
// v419 (Martin 14.12.: „pri výbere jamky dalo ženu hrať z čiernych“): profil prišiel až po prvom prepare / počas štartovacej jazdy → loptičku presunúť
// na odpalisko hráča len polohou (vozík a ostatné ostávajú), kým ešte neodpálil
function reTee(s, i) { const t = teeSnap(i); if (!s || !t || t.x == null) return s; s.x = t.x; s.y = t.y; s.z = t.z; if (t.bp) s.bp = t.bp.clone(); return s }
function clubsFor(i) {   // dolet palíc podľa odpaliska hráča
  const g = G(); if (!g || !g.TEE) return; const k = teeOf(i), n = g.TEE.N[k < 0 ? g.TEE.i : k], p = prof(i),
    K = (k < 0 ? g.TEE.K : (g.TEE.D[n] ?? 1)) * (p && p.g === "f" && g.TEE.W ? g.TEE.W(n) : 1);   // v633: golfistka má o niečo kratší dolet
  for (const cl of g.CLUBS) if (cl.a) { cl.c = Math.round(cl.c0 * K) }
}
function setProf(i, m) {
  const c = PL[i]; if (!c || !m) return; const n = String(m.n || "").trim().slice(0, 14), gg = m.g === "f" ? "f" : m.g === "m" ? "m" : "";
  const b = Number.isInteger(m.b) && m.b >= 0 && m.b < BALLS.length ? m.b : null;
  const t = typeof m.t === "string" ? m.t.slice(0, 12) : "", l = typeof m.l === "string" && /^[0-9a-z]{1,64}(-([0-9a-z]{4}){0,12}){0,2}$/.test(m.l) ? m.l : "";   // v690: predtým najviac 24 znakov – položiek je už 28 (sklá, typ trička, opasok), TV celú podobu zahodila a ukázala pôvodnú postavu; presnú kontrolu robí okCode v 3d/lib/looks.js
  const o = PROF[c]; if (o && o.n === n && o.g === gg && o.b === b && (o.t || "") === t && (o.l || "") === l) return; PROF[c] = { n, g: gg, b, t, l }; balls(); { const gg2 = G(); if (gg2 && MP.on) { tint(gg2.ball, MP.cur); ghosts() } else if (gg2 && i === 0) tint(gg2.ball, 0) } ss("fl.tvprof", JSON.stringify(PROF)); last = ""; mpHud(); try { const S = window.__split; if (S && S.on && S.lay) S.lay() } catch (e) {}   // v473: meno v okne delenej TV hneď
  const g = G(); if (g && !MP.T0) { ensureT0(); return }   // prepare použije už nový profil
  if (!g) return;
  // ešte neodpálil na tejto jamke → hneď na svoje odpalisko
  if (MP.on) { const P = MP.P[i]; if (P && !P.done && P.s.strokes === 0) { reTee(P.s, i); if (i === MP.cur && g.S.strokes === 0 && g.S.tee) { reTee(g.S, i); clubsFor(i); if (g.S.mode === "aim") g.prepare() } else ghosts() } }
  else if (g.S.strokes === 0 && g.S.tee) { if (i === 0) { reTee(g.S, 0); clubsFor(0) } if (g.S.mode === "aim") g.prepare() }   // v419: aj počas jazdy vozíkom (predtým len v režime mierenia → ostalo čierne odpalisko)   // pred prvým úderom jamky (pri 2+ hráčoch prepare zapne hru viacerých)
}
const dot = i => (BALLS[BI[i]] || {}).e || "⚪";
const tint = (m, i) => { try { const B = BALLS[BI[i]]; if (B && m && m.material) m.material.color.set(B.b) } catch (e) {} };
// v401 (Martin 14.12.): hráč, ktorý práve šoféruje vozík (delená TV v hre jamky) – hra naňho nečaká, hrajú ostatní
const riding = i => { const S = window.__split; return !OVP && !!(S && S.on && S.add && S.pl.some((p, k) => p && p.slot === i && S.d[k])) };
// v413 (Martin 14.12.: „púšťaš hrať toho, kto je bližšie, nie toho, kto je na rade“): poradie sa počíta zo VŠETKÝCH hráčov (aj tých, čo ešte šoférujú):
// na odpalisku česť (lepší výsledok na predošlej jamke, inak hráč 1), inak ten najďalej od jamky (vodorovne od vlajky k loptičke).
// Ak je na rade hráč, ktorý ešte jazdí vozíkom, ostatní čakajú, kým vystúpi (najviac wLim, potom ho hra vysadí a hrá on).
const wLim = i => MP.P[i] && MP.P[i].s && MP.P[i].s.strokes ? 45000 : 20000, wLeft = () => Math.max(0, Math.ceil((wLim(MP.wf) - (Date.now() - MP.wt)) / 1000));   // na odpalisku 20 s, inak 45 s
const whyT = i => MP.P[i] && MP.P[i].s && MP.P[i].s.strokes ? " (ďalej od jamky)" : " (ešte neodpálil)";
function force(i) {   // hráč na rade nevystúpil / nevybral si miesto po vode → urobí to hra
  const p = MP.P[i]; if (p && p.wc) { waterPick(i, { i: 0, l: p.wc[0].l }); return }
  const k = splitK(i), h = k >= 0 && window.__splitHud && window.__splitHud(k); if (!h) return;
  if (h.opts && h.opts.length) window.__splitOpt(k, 0, h.opts[0]); if (riding(i)) window.__splitExit(k);
}
function order() {
  const g = G(), H = jget("fl.tvhon", []), rk = i => { const r = H.indexOf(PL[i]); return r < 0 ? 50 + i : r };
  let C = MP.P.map((p, i) => i).filter(i => MP.P[i] && !MP.P[i].done);
  { const on = C.filter(onl); if (on.length) C = on }   // v382: na rade len pripojený hráč (odpojený čaká, kým sa nepripojí alebo nevypadne)
  const st = i => MP.P[i].s.strokes || 0, d = i => { const s = MP.P[i].s; return Math.hypot(s.x - g.PIN[0], s.y - g.PIN[1]) };
  return C.sort((a, b) => !st(a) !== !st(b) ? (st(a) ? 1 : -1)   // v681: kto ešte neodpálil z odpaliska, ide vždy pred tými, čo už hrali (aj keď ich loptička leží ďalej – krátky úder alebo opakovanie po vode)
    : !st(a) && !st(b) ? teeRk(a) - teeRk(b)   // v707 (Martin 30.12.: „žena by vždy mala ísť za mužom“): na odpalisku muži, potom ženy; medzi nimi česť
    : Math.abs(d(a) - d(b)) > .5 ? d(b) - d(a) : st(a) !== st(b) ? st(a) - st(b) : rk(a) - rk(b));
}
function pick() {
  const C = order(), R = C.filter(i => !riding(i) && !MP.P[i].wc); MP.wf = null;
  if (!R.length) { MP.wt = 0; if (C.length && MP.P[C[0]].wc) MP.wf = C[0]; return null }   // v401: všetci zvyšní šoférujú → hra počká
  if (MP.free) {   // v380 voľné poradie: kto si vzal TV („Hrám ja“), inak ostáva ten istý hráč, kým nedohrá
    if (MP.want != null && R.includes(MP.want)) { const w = MP.want; MP.want = null; return w }
    if (R.includes(MP.cur)) return MP.cur;
    return R[0];
  }
  if (C[0] !== R[0]) {   // na rade je hráč, ktorý ešte jazdí → čakáme naňho
    // v701 (Martin 30.12.: „potrebujeme vždy dodržať postupku – ten, kto je ďalej od jamkoviska, ide“): nikto nehrá mimo poradia (tlačidlo „Hrať hneď“ z v696 je preč).
    // Aby hra nestála na hráčovi vo vozíku, po odpočte (wLim) ho hra sama vysadí (force) a je na rade on.
    const now = Date.now(); if (!MP.wt || MP.wk !== C[0]) { MP.wt = now; MP.wk = C[0] }
    const left = wLim(C[0]) - (now - MP.wt);
    if (left > -4000) { MP.wf = C[0]; clearTimeout(MP.wT); MP.wT = setTimeout(() => { const g = G(); if (!g || !MP.on || !MP.idle || g.S.mode !== "ride") return; try { if (MP.wf != null && Date.now() - MP.wt >= wLim(MP.wf)) force(MP.wf); if (MP.idle && g.S.mode === "ride") g.prepare() } catch (e) { console.warn(e) } }, left > 0 ? left + 50 : 1500); return null }
    toast("⏩ " + pname(C[0]) + " sa nedá vysadiť – hrá " + pname(R[0]));   // len poistka
  }
  MP.wt = 0; return R[0];
}
// v681 (Martin 30.12., jamka 9): loptička vo vode – kým si hráč vyberá miesto ďalšieho úderu, na rad ide hneď ten, kto má hrať (neodpálil z odpaliska alebo je ďalej od jamky).
// O = [{l: text, p: [x, y]}]; do výberu sa jeho loptička ráta na prvej ponúknutej pozícii (kvôli poradiu) a nekreslí sa.
function waterPass(S, O) {
  const g = G(), c = MP.cur, p = MP.P[c]; if (!g || !p || MP.free || OVP || RNGP || !online(c)) return false;
  const [x, y] = O[0].p, D = (a, b) => Math.hypot(a - g.PIN[0], b - g.PIN[1]), d0 = D(x, y);
  if (!MP.P.some((q, i) => q && i !== c && !q.done && online(i) && q.s && (!q.s.strokes || D(q.s.x, q.s.y) > d0 + .5))) return false;
  p.wc = O; last = ""; waterPut(S, x, y); g.ball.position.set(x, S.z, -y); toast("💧 " + pname(c) + " – vyber si na mobile, kde budeš hrať"); return true;
}
function waterPut(s, x, y) { const g = G(); s.x = x; s.y = y; s.z = g.gS(x, y) + g.R; s.sink = 0; s.sinkF = 0; s.trk = 0; if (s.bp) s.bp.set(x, s.z, -y) }
function waterPick(i, m) {
  const g = G(), p = MP.P[i], o = p.wc && p.wc[m.i]; if (!g || !o || o.l !== m.l) { last = ""; return }
  p.wc = null; MP.wt = 0; for (const s of i === MP.cur ? [p.s, g.S] : [p.s]) { waterPut(s, ...o.p); s.strokes++; s.tee = false }
  if (i === MP.cur) g.ball.position.set(o.p[0], g.S.z, -o.p[1]);
  ghosts(); mpHud(); toast("💧 " + pname(i) + " · trestná rana · " + o.l); last = "";
  if (MP.idle && g.S.mode === "ride") { try { g.prepare() } catch (e) { console.warn(e) } return }   // hra čakala na výber
  const s = p.s, c = s.cart && s.cart[0]; if (c && Math.hypot(s.x - c[0], s.y - c[1]) > 35) driveNow(i);   // ďaleko od vozíka → hneď sa vezie, kým hrá druhý
  const S = window.__split; if (S && S.on && S.lay) S.lay();
}
// v393: zaparkované vozíky ostatných hráčov (každý hráč má na jamke svoj vozík)
function carts() { if (!window.__cartMP) return; window.__cartMP.others(MP.P.map((p, i) => i !== MP.cur && !riding(i) && p && p.s && p.s.cart && p.s.cart[0] && Object.assign(p.s.cart[0].slice(), { gl: p.s.cart[2] || (p.s.cart[2] = []), fw: garOf(i).wh ? 1 : 0 })).filter(Boolean)) }
// v649 (Martin 29.12.: „ak už loptička 1 hráča letí, umožni už pripravovať svoj úder druhému hráčovi, nemusíme čakať na doletenie“):
// kým loptička hráča na rade letí / kotúľa sa, ostatní pripravení (nejazdia, nemusia dôjsť vozíkom) si na mobile volia palicu a mieria. Príprava ostáva uložená,
// kým je hráč naozaj na rade (nech je poradie po dopade akékoľvek); zahodí sa, len keď sa pohla jeho loptička. Výpočty a obraz: window.__prep a prepView v 3d/index.html.
const PH = {}; let PON = "", PT0 = 0;
function prepOk(i) {
  const g = G(), p = MP.P[i]; if (!g || !window.__prep || RNGP || OVP || LOBBY || !MP.on || MP.idle || i === MP.cur || !p || p.done || !p.s || p.s.x == null || p.ret || p.wc || ROLL.some(r => r.i === i)) return false;
  if (!/^(fly|roll|wait|drop|in|sink|plug)$/.test(g.S.mode) || !online(i) || riding(i)) return false; const r = $("p-res"); if (r && !r.hidden) return false;
  const s = p.s, c = s.cart && s.cart[0]; return !(c && !s.rideDone && !s.tee && s.strokes && !s.lastPutt && Math.hypot(s.x - c[0], s.y - c[1]) > 35);   // ako rideList: k loptičke sa ešte musí odviezť
}
const prepK = (i, s) => [s.x.toFixed(2), s.y.toFixed(2), s.strokes, teeOf(i)].join();
function asClubs(i, fn) { clubsFor(i); try { return fn() } finally { clubsFor(MP.cur) } }
function prepOf(i) { const p = MP.P[i], k = prepK(i, p.s); if (!p.pre || p.pre.k !== k) p.pre = Object.assign(asClubs(i, () => window.__prep.init(p.s)), { k, t: 0 }); return p.pre }
const prepInfo = i => { const p = MP.P[i]; return p && p.s ? asClubs(i, () => window.__prep.info(p.s, prepOf(i))) : null };
function prepNext() { const C = order().filter(i => i !== MP.cur); return C.length ? C[0] : -1 }
// okno s pohľadom dostane predpokladaný ďalší hráč a každý, kto si už úder upravil (ostatní len tabuľku – šetrí výkon TV)
const prepOn = i => prepOk(i) && (prepNext() === i || prepOf(i).t > 0);
function prepCtl(m, who) {
  if (/^(turn|club|dist)$/.test(m.t) && m.v && window.__drink && window.__drink.raw[who]) window.__drink.stop(who);   // v688: začal mieriť → dopil
  if (!/^(turn|club|dist|look)$/.test(m.t)) return false; const h = PH[who] || (PH[who] = { turn: 0, dist: 0, look: 0, T: 0 });
  if (m.t !== "club") h[m.t] = +m.v || 0;
  if (!prepOk(who)) return false; const q = prepOf(who); q.t = 1;
  if (m.t === "club") asClubs(who, () => window.__prep.club(MP.P[who].s, q, m.v)); return true;
}
setInterval(() => {
  const g = G(), now = performance.now(), dt = Math.min(.2, (now - PT0) / 1000); PT0 = now; if (!g || !MP.on || !window.__prep) return;
  for (const w in PH) { const i = +w, h = PH[w]; if (!h.turn && !h.dist && !h.look) { h.T = 0; continue } if (!prepOk(i)) {
      if (i === MP.cur && g.S.mode === "aim" && h.T) { if (h.turn) g.turnSet(h.turn); if (h.dist) DIST = h.dist; if (h.look && g.lookSet) g.lookSet(h.look); h.T = 0 }   // prišiel na rad s podržaným tlačidlom → otáča sa ďalej
      continue }
    const q = prepOf(i), s = MP.P[i].s; h.T += dt; if (h.look) q.look = (q.look || 0) + h.look * dt * Math.min(1.5, .5 + h.T * .8); asClubs(i, () => { if (h.turn) window.__prep.turn(s, q, h.turn * dt * Math.min(1.2, .2 + h.T * .8)); if (h.dist) window.__prep.dist(s, q, h.dist * dt) }) }
  const on = MP.P.map((p, i) => prepOn(i) ? i : "").join(); if (on !== PON) { PON = on; last = ""; const S = window.__split; if (S && S.on && S.lay) S.lay() }
}, 50);
window.__mp = {
  waterPass,
  // v676: víťaz práve dohranej jamky (pri remíze všetci s najmenej údermi) – oslava pred výsledkom (3d/lib/cheer.js)
  winners() { return (MP.W || []).map(i => ({ i, n: pname(i), c: PCOL[i], look: lookNow(i), s: MP.wn })) },
  // v650: ležiace loptičky ostatných, ktoré môže odraziť jazdiaci vozík (nie označené markerom, neodpálené na odpalisku ani tie, čo sa už kotúľajú)
  restBalls() { const n = Date.now(); return MP.P.map((p, i) => p && !p.done && !p.mk && !p.wc && !p.ret && i !== MP.cur && p.s && p.s.strokes && !(n - p.kn < 3000) && !ROLL.some(r => r.i === i) ? { i, x: p.s.x, y: p.s.y, z: p.s.z } : null).filter(Boolean) },
  vib(i, p) { for (const id of Object.keys(OUT)) { if (id === "bc" && Object.keys(OUT).some(k => k.startsWith("bc:"))) continue; if (slotOf(id) === i) NET.send(id, { t: "vib", p }) } },   // v711: zavibruje mobil hráča i
  cartKnock(i, vx, vy) { MP.P[i].kn = Date.now(); rollGhost(i, vx, vy); toast("🚗 Vozík odrazil loptičku: " + pname(i)) },
  prepOn, prepInfo, prepAt(i) { return prepOk(i) ? { s: MP.P[i].s, p: prepOf(i), c: PCOL[i] } : null },
  prepGet(S) { const p = MP.P[MP.cur], q = p && p.pre; return q && q.t && q.k === prepK(MP.cur, S) ? q : null },
  gen(i) { const p = prof(i); return p ? p.g || "" : "" },   // v603: postava hráča (golfista / golfistka) podľa profilu v mobile
  look(i) { return lookNow(i) },   // v665: podoba postavy (lookOf v 3d/lib/golfer.js)
  who() { return PL[MP.on ? MP.cur : firstI()] || "" }, nameOf(c) { const i = PL.indexOf(c); return i < 0 ? "" : pname(i) },   // v533: kto nechal stopu v bunkri (cid) a jeho meno
  carts() { carts() },   // v474: hra po spustení jazdy v delenej TV prepočíta zaparkované vozíky (podľa hráča)
  get on() { return MP.on }, get idx() { return MP.on || LOBBY || PL.length < 2 ? MP.cur : firstI() }, get idle() { return MP.on && MP.idle },
  // v449 (Martin 17.12.: „obrazovka je už len rozdvojená, potom zas na 3 časti“): delená TV má počas jamky stále jedno okno na každého hráča
  slots() { return MP.on ? MP.P.map((p, i) => p ? i : -1).filter(i => i >= 0).slice(0, MAXP) : [] },
  pinfo(i) { const p = MP.P[i]; return { n: pname(i) || "Hráč " + (i + 1), c: PCOL[i], lt: (BALLS[BI[i]] || {}).lt ? 1 : 0, e: dot(i), done: !!(p && p.done), n2: p && p.done ? p.n : null, wc: !!(p && p.wc), on: online(i) } },
  next(S) {
    const g = G(); if (RNGP) return false;
    if (!MP.T0) MP.T0 = snap(S);
    if (g && PL.length === 1 && !MP.on && S.strokes === 0 && S.tee) { reTee(S, 0); clubsFor(0) }   // v419: pri každom prepare pred prvým úderom (aj po jazde) – odpalisko podľa pohlavia   // prvé prepare jamky = odpalisko (jeden hráč: jeho odpalisko podľa pohlavia)
    if (g && PL.length) { balls(); tint(g.ball, MP.on ? MP.cur : 0) }   // v413: loptička v hre má farbu hráča
    if (!g || (!MP.on && PL.length < 2)) return false;
    for (const r of ROLL) if (MP.P[r.i]) MP.P[r.i].ret = r.o0; ROLL.length = 0;   // odrazená loptička ešte dobieha → hneď späť na pôvodné miesto (v650: predtým mohol hráč na rade hrať z miesta, kam sa dokotúľala)
    for (const p of MP.P) if (p && p.ret) { const [x, y, z] = p.ret; p.ret = null; if (p.s && !p.done) { p.s.x = x; p.s.y = y; p.s.z = z; if (p.s.bp) p.s.bp.set(x, z, -y) } }
    if (!MP.on) { MP.on = true; MP.cur = 0; MP.P = [] }
    for (let i = 0; i < PL.length; i++) if (!MP.P[i]) MP.P[i] = { s: i === MP.cur && S.strokes > 0 ? snap(S) : teeSnap(i), done: false, n: 0 };   // hráč pridaný počas jamky začína z odpaliska
    const cp = MP.P[MP.cur]; if (cp && !cp.done && !MP.drop) { if (S.strokes === 0 && S.tee) reTee(S, MP.cur); cp.s = snap(S);   /* v467: hráč na rade pred prvým úderom = jeho odpalisko (predtým sa uložilo odpalisko stránky = čierne) */ if (S.mk) cp.mk = 1 } S.mk = 0; MP.drop = 0;   /* v417: marker hráča na rade prejde na jeho loptičku-ducha */   // po vypadnutí hráča na rade patrí S jemu, nie ďalšiemu
    const nx = pick(); MP.idle = nx == null; if (nx == null) { last = ""; return true }
    const ch = nx !== MP.cur; MP.cur = nx; if (MP.P[nx].mk) { MP.P[nx].mk = 0; setTimeout(() => toast(dot(nx) + " " + pname(nx) + " vrátil loptičku na miesto markera"), 2300) }   /* v416: na rade → loptička sa vráti na miesto markera */ put(S, MP.P[nx].s); clubsFor(nx); balls(); tint(g.ball, nx);
    { const w = document.getElementById("p-wch"); if (ch && w && w.className === "mini") w.style.display = "none" }   // „Zmeniť voľbu dropu“ patrí predošlému hráčovi
    ghosts(); mpHud(); last = "";   // v706 (Martin 30.12.: „2× sa zobrazuje, kto je na rade, stačí to hore“): hlásenie v strede zrušené, platí pás #tvcur
    return true;
  },
  // v396: kto potrebuje jazdu k loptičke (po odpale, loptička > 35 m od jeho vozíka) – pri 2+ jazdia všetci naraz na delenej TV
  rideList(S) {
    const g = G(); if (!MP.on || !g) return []; const L = [];
    MP.P.forEach((p, i) => { if (!p || p.done || p.wc || !online(i) || riding(i)) return; const s = i === MP.cur ? snap(S) : p.s, c = s.cart && s.cart[0];
      if (!c || s.rideDone || s.tee || !s.strokes || s.lastPutt || Math.hypot(s.x - c[0], s.y - c[1]) <= 35) return;
      L.push({ slot: i, n: pname(i), c: PCOL[i], ball: [s.x, s.y], cart: c.slice(), c0: s.cart[1] ? s.cart[1].slice() : c.slice(), gl: s.cart[2] || (s.cart[2] = []) }) });
    return L.slice(0, 4);
  },
  // v401: začiatok jamky na TV – každý (pripojený) hráč najprv dostane svoj vozík pri odpalisku
  startList(S) {
    const g = G(); if (!MP.on || !g) return []; const L = [];
    MP.P.forEach((p, i) => { if (!p || p.done || !here(i)) return; const s = i === MP.cur ? snap(S) : p.s; if (!s || s.strokes) return;
      let c = s.cart && s.cart[0] ? s.cart[0].slice() : [s.x - 3.5 - i * 2.8, s.y - 3, Math.PI / 2]; const sv = savedCart(i);
      if (L.some(r => Math.hypot(r.cart[0] - c[0], r.cart[1] - c[1]) < 2.5)) c = [c[0] - Math.sin(c[2]) * 2.8 * L.length, c[1] + Math.cos(c[2]) * 2.8 * L.length, c[2]];   // v418: spoločná poloha z odpaliska → vozíky vedľa seba, nie v sebe
      L.push({ slot: i, n: pname(i), c: PCOL[i], ball: [s.x, s.y], cart: sv || c, c0: c.slice(), gl: s.cart ? s.cart[2] || (s.cart[2] = []) : [] }) });
    return L.slice(0, 4);
  },
  rideEnd(R) {
    for (const r of R || []) { const p = MP.P[r.slot]; if (!p) continue; const cart = [r.cart ? r.cart.slice() : null, r.c0, r.gl || (p.s && p.s.cart && p.s.cart[2]) || []];   /* v408: prasknuté sklo ostáva hráčovi (v408) */
      if (r.slot === MP.cur && window.__cartMP) { window.__cartMP.set(cart); const g = G(); if (g) g.S.rideDone = 1 } else { p.s.cart = cart; p.s.rideDone = 1 } }
    carts(); last = "";
  },
  holed(n) {
    if (!MP.on) return false;
    const g = G(), p = MP.P[MP.cur]; p.done = true; p.n = n; ghosts();
    if (MP.P.some(q => q && !q.done)) {   // v449 (Martin 17.12.: „vždy počkaj na dohratie každého hráča“): ďalší hráč dohráva – aj keď má práve uzamknutý mobil (odpojený)
      document.body.classList.remove("done"); g.S.mode = "wait"; g.S.sink = 0;
      setTimeout(() => { try { g.prepare() } catch (e) { console.warn(e) } }, 50); return true;
    }
    finish(); setTimeout(patchRes, 0); return false;   // všetci dohrali → výsledok hry (+ porovnanie)
  }
};
// v650: správca odchádza z rozohranej jamky → kto nedohral, dostane dvojité bogey (par + 2), alebo o úder viac, než už mal, ak je to viac; súčty ostanú porovnateľné.
// „Hrať jamku odznova“ nezapíše nič. Kým nikto neodpálil, jamka sa len preskočí.
const unfin = () => holeBusy() ? MP.P.map((q, i) => q && !q.done ? pname(i) : "").filter(Boolean) : [];
function leaveHole() { const g = G(); if (OVP || !g || !holeBusy()) return; const L = [];
  MP.P.forEach((p, i) => { if (!p || p.done) return; const st = i === MP.cur ? g.S.strokes : ((p.s && p.s.strokes) || 0) + (p.wc ? 1 : 0); p.done = true; p.ab = 1; p.n = Math.max((g.PAR || 4) + 2, st + 1); L.push(pname(i) + " " + p.n) });
  finish(); ss("fl.tvnf", "Jamka " + (crs === "akademia" ? "A" : "") + hole + " nedohraná, zapísané: " + L.join(", ") + (MP.gw ? " · " + MP.gw : "")) }
// v694 (Martin 30.12.: „keď niekto vyhrá hru či jamku, zbierajú sa mu tokeny“): kolo = odohrané všetky jamky ihriska (v ľubovoľnom poradí, sc.g = jamky od posledného vyhodnotenia);
// vyhráva najmenší súčet spomedzi tých, čo dohrali všetky jamky. Vráti null (kolo ešte beží) alebo { w: [cid víťazov, pri remíze viac], t: údery }.
function gameWon(sc, k) {
  const g = sc.g = sc.g || {}, L = g[crs] = g[crs] || [], A = COURSES[crs].holes.map(h => crs + ":" + h); if (!L.includes(k)) L.push(k);
  if (!A.every(x => L.includes(x))) return null; g[crs] = [];
  const T = PL.map(c => [c, A.reduce((a, x) => { const v = (sc.s[c] || {})[x]; return a + (typeof v === "number" ? v : NaN) }, 0)]).filter(x => x[1] === x[1]).sort((a, b) => a[1] - b[1]);
  return T.length ? { w: T.filter(x => x[1] === T[0][1]).map(x => x[0]), t: T[0][1] } : null }
function finish() {
  const N = MP.P.map(p => p && p.done ? p.n : 99), best = Math.min(...N), W = N.map((n, i) => n === best ? i : -1).filter(i => i >= 0);
  const sum = jget("fl.tvsum", {});   // súčet úderov a vyhraté jamky podľa cid (počas celej hry na TV)
  let GW = null;
  const par = (G() || {}).PAR || 0;   // v473: aj súčet par odohraných jamiek (o[3]) → skóre voči paru
  N.forEach((n, i) => { if (n === 99) return; const c = PL[i], o = sum[c] || [0, 0, 0, 0]; o[0] += n; o[1] += W.length === 1 && W[0] === i ? 1 : 0; o[2]++; o[3] = (o[3] || 0) + par; sum[c] = o }); ss("fl.tvsum", JSON.stringify(sum));
  { const sc = jget("fl.tvsc", { h: [], s: {} }), k = crs + ":" + hole;   // v475: scorekarta skupiny – údery každého hráča po jamkách (zopakovaná jamka prepíše)
    if (!sc.h.some(x => x.k === k)) sc.h.push({ k, l: (crs === "akademia" ? "A" : "") + hole, p: par });
    N.forEach((n, i) => { const c = PL[i]; (sc.s[c] = sc.s[c] || {})[k] = n === 99 ? null : n }); GW = gameWon(sc, k); ss("fl.tvsc", JSON.stringify(sc)) }
  ss("fl.tvhon", JSON.stringify(N.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => PL[x[1]])));
  const sk = n => n + " " + (n === 1 ? "úder" : n < 5 ? "údery" : "úderov");
  MP.W = W; MP.wn = best; wheelsOff();
  MP.res = { w: W.length === 1 ? dot(W[0]) + " Jamku vyhral " + pname(W[0]) : "🤝 Remíza (" + W.map(pname).join(" a ") + ")",
    l: N.map((n, i) => dot(i) + " " + pname(i) + ": " + (n === 99 ? "nedohral" : sk(n))),
    t: PL.map((c, i) => { const o = sum[c] || [0, 0, 0]; return dot(i) + " " + o[0] + (o[2] > 1 ? " (" + o[2] + " j., vyhral " + o[1] + ")" : "") }).join(" · ") };
  if (best < 99) { const n = W.length === 1 ? TOKW : TOKT; for (const i of W) tokAdd(PL[i], n, 0); MP.res.w += "\n🎟️ " + (W.length > 1 ? "každý " : "") + "+" + tokT(n) }   // v688
  if (GW) { const one = GW.w.length === 1, n = one ? TOKW : TOKT, t = (one ? "🏆 Celé kolo vyhráva " : "🤝 Celé kolo je remíza: ") + GW.w.map(c => dot(PL.indexOf(c)) + " " + pname(PL.indexOf(c))).join(" a ") + " (" + sk(GW.t) + ") · " + (one ? "" : "každý ") + "+" + tokT(n); for (const c of GW.w) tokAdd(c, n, 0); MP.res.w += "\n" + t; MP.gw = t; setTimeout(() => toast(t), 1200) }
  last = ""; mpHud();
}
// v473 (Martin 20.12.: „zobrazuj skóre, kto dal koľko rán a kto vedie“): tabuľka všetkých hráčov – údery na tejto jamke, súčet za hru (voči paru), kto vedie
const tpar = d => d == null ? "" : d === 0 ? "E" : (d > 0 ? "+" : "−") + Math.abs(d);
function board() {
  const g = G(), sum = jget("fl.tvsum", {}), par = g && g.PAR || 0, sumd = !!MP.res;   // MP.res = jamka už pripočítaná v súčte
  const R = PL.map((c, i) => { const o = sum[c] || [0, 0, 0], p = MP.P[i], dn = !!(p && p.done), ok = dn && p.n !== 99;
    const h = p ? (dn ? p.n : i === MP.cur && g ? g.S.strokes : (p.s && p.s.strokes) || 0) : (g && !MP.on && i === 0 ? g.S.strokes : 0);
    const add = ok && !sumd, tot = o[0] + (add ? p.n : 0), ho = o[2] + (add ? 1 : 0), tp = o[2] && o[3] == null ? null : (o[3] || 0) + (add ? par : 0);
    return { i, n: pname(i), c: PCOL[i], e: dot(i), lt: (BALLS[BI[i]] || {}).lt ? 1 : 0, h: dn && !ok ? null : h, d: dn ? 1 : 0, t: tot, ho, dp: tp == null || !ho ? null : tot - tp, tk: tokOf(i), on: online(i) ? 1 : 0 } });
  const mh = Math.max(0, ...R.map(r => r.ho)), key = r => r.dp != null ? r.dp : r.t;
  if (mh > 0 && R.length > 1) { const C = R.filter(r => r.ho === mh), b = Math.min(...C.map(key)); for (const r of C) if (key(r) === b) r.ld = C.filter(q => key(q) === b).length > 1 ? 2 : 1 }   // 1 = vedie, 2 = delí sa o vedenie
  return R.sort((a, b) => b.ho - a.ho || (mh ? key(a) - key(b) : 0) || a.i - b.i);
}
function patchRes() {
  const r = $("p-res"); if (!r || !MP.res) return; const h = r.querySelector("h2"), d = h && h.nextElementSibling;
  // v499 (Martin 21.12.: „toto môžeš aj odstrániť, zobrazuje to scorekarta a modrý sumár“): textový blok výsledku (remíza/údery/Spolu) preč – riadok pod nadpisom sa odstráni
  if (d && d.tagName === "DIV") d.remove();
}
// v380 (Martin 13.12.: „súčasné hranie naraz, loptičky nech navzájom interagujú“):
// voľné poradie – hráč, ktorý nie je na TV, ťukne „Hrám ja“: ak loptička stojí a hráč na TV práve neťahá, TV hneď prepne na neho; inak bude ďalší.
function take(i) {
  const g = G(); if (!g || !MP.on || !MP.free || i === MP.cur || !MP.P[i] || MP.P[i].done) return;
  if (g.S.mode === "aim" && performance.now() - MP.busy > 3500 && !g.S.wPend) { MP.want = i; try { g.prepare() } catch (e) { console.warn(e) } }
  else { MP.want = i; toast(dot(i) + " " + pname(i) + " hrá ďalší"); last = "" }
}
// v416 (Martin 14.12.: „možnosť omarkovať si loptičku – zmizne z greenu, nahradí ju marker a následne sa objaví“):
// hráč, ktorý nie je na rade a jeho loptička leží na greene, ju na mobile označí → loptička zmizne, na jej mieste je marker (farba hráča), nedá sa trafiť;
// keď je hráč na rade (alebo ťukne „Vrátiť loptičku“), loptička je späť presne na mieste markera.
function onGreen(i) { const g = G(), p = MP.P[i]; if (!g || !p || p.done || !p.s || !p.s.strokes) return false; try { return g.surf(p.s.x, p.s.y) === g.SURF.green } catch (e) { return false } }
function mark(i) {
  { const g = G(); if (g && g.mark && (!MP.on || i === MP.cur)) { if (g.mark()) { toast(dot(MP.cur) + " " + pname(MP.cur) + (g.S.mk ? " označil loptičku markerom" : " vrátil loptičku na miesto markera")); last = "" } return } }   // v417: hráč na rade / jediný hráč – marker v hre (pri ďalšom pate sa loptička vráti)
  const p = MP.P[i]; if (!MP.on || !p || i === MP.cur || ROLL.some(r => r.i === i)) return;
  if (!p.mk && !onGreen(i)) return; p.mk = p.mk ? 0 : 1; ghosts();
  toast(dot(i) + " " + pname(i) + (p.mk ? " označil loptičku markerom" : " vrátil loptičku na miesto markera")); last = "";
}
// zrážky loptičiek: loptička hráča na TV, ktorá sa kotúľa / skáče pri zemi, narazí do stojacej loptičky iného hráča → pružný náraz (rovnaké hmotnosti),
// odrazená loptička sa kotúľa po teréne (sklon, trenie povrchu) a môže aj spadnúť do jamky
const BR = .02135, GR = 9.81, ROLL = []; if (P.has("dbg")) window.__mpS = MP;
let pX = null, pY = null;
function hitCheck() {
  const g = G(); if (!g || !MP.on) { pX = null; return } const S = g.S;
  if (S.mode !== "fly" && S.mode !== "roll") { pX = null; return }
  const ox = pX ?? S.x, oy = pY ?? S.y; pX = S.x; pY = S.y;
  if (S.z - g.R - g.gS(S.x, S.y) > .06) return;   // vo vzduchu nad loptičkou
  const dx = S.x - ox, dy = S.y - oy, L2 = dx * dx + dy * dy;
  MP.P.forEach((p, i) => {
    if (!p || p.done || p.mk || p.wc || i === MP.cur || !p.s || !online(i) || p.s.strokes === 0 || ROLL.some(r => r.i === i)) return;   // v416: označená loptička (marker) leží zdvihnutá – nedá sa trafiť   // loptičky na odpalisku (ešte neodpálené) a odpojených hráčov sa nezrážajú
    // bod dotyku: prvé t na úseku pohybu, kde je vzdialenosť stredov 2 polomery (|O + t·D − G| = 2R)
    const fx = ox - p.s.x, fy = oy - p.s.y, c0 = fx * fx + fy * fy - 4 * BR * BR; let t;
    if (c0 <= 0) t = 0; else { if (L2 <= 0) return; const b2 = fx * dx + fy * dy, disc = b2 * b2 - L2 * c0; if (disc < 0) return; t = (-b2 - Math.sqrt(disc)) / L2; if (t < 0 || t > 1) return }
    const cx = ox + dx * t, cy = oy + dy * t;
    let nx = p.s.x - cx, ny = p.s.y - cy; const nl = Math.hypot(nx, ny);
    if (nl < 1e-4) { const v = Math.hypot(S.vx, S.vy) || 1; nx = S.vx / v; ny = S.vy / v } else { nx /= nl; ny /= nl }
    const vn = S.vx * nx + S.vy * ny; if (vn <= .02) return;
    const e = .9, j = vn * (1 + e) / 2;
    S.vx -= nx * j; S.vy -= ny * j; S.x = p.s.x - nx * 2.02 * BR; S.y = p.s.y - ny * 2.02 * BR; pX = S.x; pY = S.y;   // úderová loptička sa odrazí
    const onG = (x, y) => { try { return g.surf(x, y) === g.SURF.green } catch (_) { return false } }, pk = MP.cur + ":" + hole + ":" + S.strokes + ":" + (S.prev || []).join(",");
    const pen = MP.penK !== pk;   // v417 (Martin: „ak trafím súperovi loptičku, mám +2 trestné rany“) – kdekoľvek na ihrisku, raz za úder (v416 len pat na greene)
    rollGhost(i, nx * j, ny * j);
    if (pen) { MP.penK = pk; S.strokes += 2; penMsg("⚠️ " + pname(MP.cur) + " trafil loptičku: " + pname(i) + " · +2 trestné rany"); mpHud() }
    else toast("💥 " + pname(MP.cur) + " trafil loptičku: " + pname(i));
    try { navigator.vibrate && navigator.vibrate(30) } catch (_) {}
  });
}
function rollGhost(i, vx, vy) {   // dráha odrazenej loptičky (ako pat v hre: sklon ×0,71, trenie podľa povrchu), prehráva sa v reálnom čase
  const g = G(), p = MP.P[i]; let x = p.s.x, y = p.s.y, t = 0, res = "stop"; const P = [[0, x, y]], dt = 1 / 240;
  while (t < 12) { t += dt; let sf; try { sf = g.surf(x, y) } catch (e) { sf = { f: 1 } }
    const [gx, gy] = g.grad(x, y), sp = Math.hypot(vx, vy), sl = Math.hypot(GR * gx * .71, GR * gy * .71); let ax = -GR * gx * .71, ay = -GR * gy * .71;
    if (sp > 1e-3) { ax -= (sf.f || 1) * vx / sp; ay -= (sf.f || 1) * vy / sp } const nvx = vx + ax * dt, nvy = vy + ay * dt;
    if (sp < .06 && sl < (sf.f || 1) || nvx * vx + nvy * vy < 0 && sl < (sf.f || 1)) break;
    vx = nvx; vy = nvy; x += vx * dt; y += vy * dt;
    if (Math.hypot(x - g.PIN[0], y - g.PIN[1]) < .054 && Math.hypot(vx, vy) < 1.3) { x = g.PIN[0]; y = g.PIN[1]; res = "in"; P.push([t, x, y]); break }
    try { if (g.waterL && g.waterL.length && sf === g.SURF.water) break } catch (e) {}
    if (t - P[P.length - 1][0] > 1 / 30) P.push([t, x, y]) }
  P.push([t, x, y]); ROLL.push({ i, P, t0: performance.now(), res, o0: [p.s.x, p.s.y, p.s.z] });   // v417: po dokotúľaní sa vráti na pôvodné miesto (pravidlá)
}
function rollTick() {
  const g = G(); if (!g || !ROLL.length) return; const now = performance.now();
  for (let k = ROLL.length - 1; k >= 0; k--) { const r = ROLL[k], p = MP.P[r.i], o = GH[r.i], t = (now - r.t0) / 1000;
    let j = 0; while (j < r.P.length - 1 && r.P[j + 1][0] < t) j++;
    const A = r.P[j], B = r.P[Math.min(j + 1, r.P.length - 1)], f = B[0] > A[0] ? Math.min(1, (t - A[0]) / (B[0] - A[0])) : 1;
    const x = A[1] + (B[1] - A[1]) * f, y = A[2] + (B[2] - A[2]) * f, z = g.gS(x, y) + g.R;
    p.s.x = x; p.s.y = y; p.s.z = z; if (p.s.bp) p.s.bp.set(x, z, -y);
    if (o) { const d = Math.hypot(x - (A[1]), y - (A[2])); o.m.position.copy(p.s.bp); o.sp.visible = false; o.m.rotation.x += d * 20 }
    if (t >= r.P[r.P.length - 1][0]) { ROLL.splice(k, 1); p.s.lie = undefined; p.ret = r.o0;
      // v417 (pravidlá golfu): odrazená súperova loptička sa po dokotúľaní vráti na pôvodné miesto (aj keby spadla do jamky)
      setTimeout(() => { if (p.ret !== r.o0) return; p.ret = null; const [x0, y0, z0] = r.o0; p.s.x = x0; p.s.y = y0; p.s.z = z0; if (p.s.bp) p.s.bp.set(x0, z0, -y0); ghosts(); toast("↩ " + pname(r.i) + " – loptička vrátená na pôvodné miesto") }, r.res === "in" ? 900 : 500) }
  }
}
window.__mpTick = () => { try { hitCheck(); rollTick(); ghostTick(); curPin(); holeMk() } catch (e) { console.warn(e) } };   // volá hra v každom snímku (pred krokom fyziky)

// loptičky hráčov, ktorí nie sú na rade: kópia loptičky + farebný bod nad ňou
// v419 (Martin 14.12.: „ukazuje, kde je loptička, len 1 hráča“): každý hráč má nad loptičkou špendlík vo farbe loptičky s písmenom mena
// (aj hráč na rade – keď je kamera ďalej ako ~14 m alebo sa jazdí vozíkom); sprite bez hĺbkového testu = vidno ho v oboch polovičkách delenej TV
function pinSprite(g) { const T = g.THREE, cv = document.createElement("canvas"); cv.width = 64; cv.height = 88;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthTest: false, depthWrite: false, sizeAttenuation: false, transparent: true }));
  sp.scale.set(.042, .058, 1); sp.renderOrder = 20; sp.center.set(.5, 0); return { sp, cv } }
function pinDraw(o, B, ini) { const x = o.cv.getContext("2d"), dk = B.lt ? "#1d2a44" : "#fff"; x.clearRect(0, 0, 64, 88);
  x.fillStyle = B.ui; x.strokeStyle = dk; x.lineWidth = 5; x.lineJoin = "round"; x.beginPath(); x.arc(32, 30, 25, Math.PI * .78, Math.PI * .22); x.lineTo(32, 84); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = dk; x.font = "bold 32px system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ini, 32, 32); o.sp.material.map.needsUpdate = true }
const CUR = { o: null };
function curPin() {
  const g = G(); if (!g) return; const S = g.S, on = MP.on || PL.length > 1;
  if (!on) { if (CUR.o) CUR.o.sp.visible = false; window.__mpArr = false; return }
  if (!CUR.o) { CUR.o = Object.assign(pinSprite(g), { k: "" }); g.scene.add(CUR.o.sp) }
  const o = CUR.o, i = MP.on ? MP.cur : 0, B = BALLS[BI[i]] || BALLS[0], ini = (pname(i).trim()[0] || String(i + 1)).toUpperCase(), key = B.b + ini;
  if (o.k !== key) { o.k = key; pinDraw(o, B, ini) }
  const bp = g.ball.position, cams = [g.camera, ...((window.__split && window.__split.on && window.__split.cams) || [])].filter(Boolean);
  const far = Math.min(...cams.map(c => c.position.distanceTo(bp)));
  const vis = g.ball.visible !== false && !S.mk && !/^(swing|fly|roll|drop|sink|in)$/.test(S.mode)   // v721 (Martin 30.12.): kým loptička letí alebo sa kotúľa, bez krúžku s písmenom
     && !document.body.classList.contains("done") && (S.mode === "ride" || far > 14);
  o.sp.visible = vis; if (vis) { o.sp.position.copy(bp); o.sp.position.y += .03 } window.__mpArr = true;
}
// v473 (Martin 20.12.: „pri 4 hráčoch jazdia po greene, jamku po toľkých šmykoch ani nevidno“): keď je na greene veľa stôp vozíkov (šmyky)
// alebo je vlajka zlomená, nad jamkou sa vznáša žltá šípka (stále rovnako veľká, vidno ju aj z diaľky a vo všetkých oknách delenej TV)
// a okolo jamky svieti žltý krúžok na tráve. Stopy počíta lib/cart.js (window.__cartMark) v okruhu 8 m od jamky.
let HMK = 0; const HMKN = 40, HM = {};
window.__cartMark = (e, n) => { const g = G(); if (!OVP && g && Math.hypot(e - g.PIN[0], n - g.PIN[1]) < 8) window.__greenMk = ++HMK };
function holeMk() {
  const g = G(); if (!g || OVP) return; const T = g.THREE, S = g.S;
  const need = HMK >= HMKN || !!g.PINBRK || P.has("hmk");   // ?hmk = test
  if (!HM.a && need) {
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 96; const x = cv.getContext("2d");
    x.fillStyle = "#ffd400"; x.strokeStyle = "#1d2a14"; x.lineWidth = 6; x.lineJoin = "round"; x.beginPath();
    x.moveTo(20, 6); x.lineTo(44, 6); x.lineTo(44, 46); x.lineTo(60, 46); x.lineTo(32, 90); x.lineTo(4, 46); x.lineTo(20, 46); x.closePath(); x.stroke(); x.fill();
    HM.a = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthTest: false, depthWrite: false, sizeAttenuation: false, transparent: true }));
    HM.a.scale.set(.034, .051, 1); HM.a.center.set(.5, 0); HM.a.renderOrder = 22;
    HM.r = new T.Mesh(new T.RingGeometry(.16, .24, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd400, transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    HM.r.renderOrder = 3; g.scene.add(HM.a, HM.r);
    // v474 (Martin 20.12.: „ak už je hráč blízko jamky, žltý kruh už nemusíme zobrazovať, jamku už vidíme“): krúžok aj šípka plynulo zmiznú,
    // keď je kamera bližšie ako ~25 m (úplne preč pod 15 m); počíta sa zvlášť pre každú kameru, takže v delenej TV vidí krúžok len hráč, ktorý je ďaleko
    const fade = c => Math.max(0, Math.min(1, (c.position.distanceTo(HM.r.position) - 15) / 10));
    HM.r.onBeforeRender = (r, s, c) => { HM.r.material.opacity = HM.ro * fade(c) };
    // v721 (Martin 30.12.: „keď bude veľa šmykov a pásov od vozíkov na greene, nechaj tam tú žltú šípku dlhšie“): šípka zmizne až 6 → 3 m od jamky a pri vytiahnutej alebo zlomenej vlajke je
    // nízko nad jamkou, aby ostala v zábere (výška pre každú kameru zvlášť); krúžok ostáva ako doteraz
    HM.a.frustumCulled = false;
    HM.a.onBeforeRender = (r, s, c) => { const d = c.position.distanceTo(HM.r.position); HM.a.material.opacity = Math.max(0, Math.min(1, (d - 3) / 3)); HM.a.matrixWorld.elements[13] = HM.r.position.y + (g.pin.visible && !g.PINBRK ? 2.4 : Math.max(.25, Math.min(2.4, d * .05))) + HM.bob * Math.min(1, d / 40); HM.a.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, HM.a.matrixWorld) };
  }
  window.__holeMk = false; if (!HM.a) return;
  const vis = need && S.mode !== "in" && !document.body.classList.contains("done");
  HM.a.visible = HM.r.visible = vis; if (!vis) return;
  const px = g.PIN[0], py = g.PIN[1], z = g.gS(px, py), t = performance.now() / 1000;
  HM.r.position.set(px, z + .05, -py); HM.ro = .65 + .3 * Math.sin(t * 4);
  const cams = [g.camera, ...((window.__split && window.__split.on && window.__split.cams) || [])].filter(Boolean), pv = HM.r.position;
  const far = Math.max(...cams.map(c => c.position.distanceTo(pv)));
  HM.r.visible = far > 15; HM.a.visible = window.__holeMk = far > 3; HM.bob = .25 * Math.sin(t * 3); HM.a.position.set(px, z + 2.4, -py);
}
function ghosts() {
  const g = G(); if (!g) return; const T = g.THREE; balls();
  MP.P.forEach((p, i) => {
    let o = GH[i]; const vis = !!(p && !p.done && !p.wc && i !== MP.cur && p.s && p.s.bp);
    if (!o && vis) {
      const m = g.ball.clone(); m.material = g.ball.material.clone(); Object.assign(m.material, { stencilWrite: false });
      const { sp, cv } = pinSprite(g);
      g.scene.add(m, sp); o = GH[i] = { m, sp, cv, k: "" };
    }
    if (o && !o.mk && vis) {   // v416: marker = plochá minca farby hráča na tráve
      o.mk = new T.Mesh(new T.CylinderGeometry(.012, .012, .002, 24), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4, metalness: .3 })); g.scene.add(o.mk) }
    if (!o) return; o.m.visible = o.sp.visible = vis; if (o.mk) o.mk.visible = !!(vis && p.mk); if (!vis) return; if (p.mk) o.m.visible = false;
    const B = BALLS[BI[i]] || BALLS[0], ini = (pname(i).trim()[0] || String(i + 1)).toUpperCase(), key = B.b + ini;
    if (o.k !== key) { o.k = key; o.m.material.color.set(B.b); pinDraw(o, B, ini) }   // v413: značka = farba loptičky + začiatočné písmeno mena; v419: špendlík so špičkou na loptičke
    o.m.position.copy(p.s.bp); o.sp.position.copy(p.s.bp); o.sp.position.y += .03;
    if (o.mk && p.mk) { const B2 = BALLS[BI[i]] || BALLS[0]; o.mk.material.color.set(B2.b); o.mk.position.copy(p.s.bp); o.mk.position.y = g.gS(p.s.x, p.s.y) + .002; o.sp.position.y = o.mk.position.y + .01 }
  });
}
// v647 (Martin 29.12.: „má nejakú obrovskú loptičku“): loptičky ostatných majú v každom snímku rovnakú veľkosť ako loptička v hre (ballSz: do 5 m skutočná, zďaleka max. 2,2×).
// Predtým ostala veľkosť z okamihu uloženia, alebo pri hráčovi, ktorý ešte neodohral, 22 cm. Kto ešte neodpálil, na odpalisku loptičku nemá – neležala by pod teečkom hráča na rade.
function ghostTick() {
  const g = G(); if (!g || !MP.on) return; const S = g.S, SP = window.__split, cams = [g.camera, ...(SP && SP.on && SP.cams || []).filter((c, k) => c && SP.d[k]), ...(SP && SP.on && SP.pcam ? MP.P.map((p, i) => prepOn(i) && SP.pcam(i)).filter(Boolean) : [])];
  MP.P.forEach((p, i) => { const o = GH[i]; if (!o || !p || p.done || p.wc || i === MP.cur || !p.s || !p.s.bp) return;
    const wt = p.s.tee && !p.s.strokes && S.mode !== "ride"; const pr = wt && prepOn(i); o.m.visible = (!wt || pr) && !p.mk; o.sp.visible = !wt && !ROLL.some(r => r.i === i); if (wt && !pr) return;   // v649: kto si pripravuje prvý úder, vidí svoju loptičku na odpalisku
    const m = o.m.position, k = BR / .11 * Math.min(2.2, Math.max(1, Math.min(...cams.map(c => c.position.distanceTo(p.s.bp))) / 5)), rb = .11 * k;
    o.m.scale.setScalar(k); m.set(p.s.bp.x, p.s.z - g.R + rb - (p.s.sinkF || 0) * 2 * rb, p.s.bp.z) });
}
// tabuľka hráčov na TV (vľavo dole) + oznámenie, kto je na rade
const MH = document.createElement("div"); MH.id = "tvmp"; MH.hidden = true;
const TT = document.createElement("div"); TT.id = "tvt"; TT.hidden = true;
css.textContent += `#tvmp{position:fixed;left:12px;bottom:8px;z-index:5001;font:700 17px "Arial Narrow","Roboto Condensed","Helvetica Neue",system-ui,sans-serif;font-stretch:condensed;color:#fff;pointer-events:none;line-height:1.3;box-shadow:0 4px 18px rgba(0,0,0,.5);min-width:15em}
#tvmp .on{color:#fff;background:#0f2a55;padding:.25em .7em}#tvmp i{display:inline-block;width:.6em;height:.6em;border-radius:50%;margin-right:.4em;border:1.5px solid #fff;vertical-align:.05em}
#tvmp .tt{background:#f4f2ea;color:#0f2a55;font:700 1.15em Georgia,"Times New Roman",serif;text-align:center;padding:.22em .8em;letter-spacing:.02em}
#tvmp .st{background:#0f2a55;color:#fff;text-align:center;font-size:1em;padding:.2em .8em;border-bottom:2px solid #f4f2ea}
#tvmp table{border-collapse:collapse;width:100%;background:#0f2a55}#tvmp td{padding:.14em .35em;white-space:nowrap;color:#fff;font-weight:700;border-top:1px solid #1e4380;font-size:1.05em;text-transform:uppercase;letter-spacing:.01em}
#tvmp td.p{width:1.6em;text-align:right;padding-left:.5em;font-size:.95em;color:#dfe6f3}#tvmp td.n{padding-right:1em}
#tvmp td.s{width:2.6em;text-align:center;padding:.12em .2em}#tvmp td.s b{display:block;background:#fff;color:#0f2a55;font-weight:800;padding:0 .3em;font-variant-numeric:tabular-nums}
#tvmp td.h{width:1.6em;text-align:center;font-size:.95em;color:#dfe6f3;font-variant-numeric:tabular-nums}
#tvmp td.k,#tvtk{font-variant-numeric:tabular-nums}#tvmp td.k{padding-right:.6em;font-size:.95em}
#tvtk[hidden]{display:none!important}#tvtk{position:fixed;left:12px;bottom:8px;z-index:5001;background:#0f2a55;color:#fff;font:700 17px system-ui,sans-serif;padding:.4em .8em;box-shadow:0 4px 18px rgba(0,0,0,.5);pointer-events:none;line-height:1.5}#tvtk i{display:inline-block;width:.6em;height:.6em;border-radius:50%;margin-right:.4em;border:1.5px solid #fff}#tvtk div{display:flex;align-items:center;gap:.2em}#tvtk b{margin-left:auto;padding-left:1em}
#tvmp tr.cur{background:#0a1f40}#tvmp tr.cur td.n{color:#ffc21a}#tvmp tr.cur td.s b{background:#ffc21a;color:#0f2a55}#tvmp tr.off td{opacity:.45}
#tvmp .vr{font:400 12px system-ui;opacity:.6;padding:2px 6px;background:rgba(0,0,0,.4);text-transform:none}
body.split2 #tvmp:not([hidden]){display:block!important;left:50%;bottom:auto;top:58px;transform:translateX(-50%);font-size:14px}body.split2 #tvmp .vr{display:none}
body.done #tvmp{display:none!important}#tvcur[hidden]{display:none!important}#tvcur{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:5002;font:800 24px system-ui,sans-serif;padding:7px 22px;border-radius:999px;pointer-events:none;box-shadow:0 0 0 3px rgba(255,255,255,.85),0 4px 16px rgba(0,0,0,.45);animation:tvcP 1.6s ease-in-out infinite;white-space:nowrap}
@keyframes tvcP{50%{box-shadow:0 0 0 6px rgba(255,255,255,.35),0 4px 16px rgba(0,0,0,.45)}}
#tvt{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:5002;font:700 34px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:12px 26px;border-radius:16px;pointer-events:none}`;
if (OVP) { const T = document.createElement("div"); T.id = "tvpick"; T.hidden = true; T.style.cssText = "position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:5001;font:700 22px system-ui,sans-serif;color:#fff;background:rgba(5,25,12,.82);padding:12px 26px;border-radius:16px;white-space:nowrap;pointer-events:none"; document.body.appendChild(T);
  setInterval(() => { const on = ovFree() && admI() >= 0 && online(admI()); if (T.hidden === on) T.hidden = !on; if (on) { const t = "👑 " + pname(admI()) + " vyberá na mobile, čo sa bude hrať"; if (T.textContent !== t) T.textContent = t } }, 400) }
const CB = document.createElement("div"); CB.id = "tvcur"; CB.hidden = true;
document.body.append(MH, TT, CB);
// v473 (Martin 20.12.: „označ vždy hráča, ktorý je na rade“): stály pás hore na TV vo farbe hráča na rade
// v681: počas letu, kotúľania a výberu po vode nie je hráč „na rade“ – 1 = odpálil, 2 = vyberá miesto po vode
const shotSt = () => { const g = G(); return !g || !MP.on ? 0 : g.S.wPend ? 2 : /^(fly|roll|plug|sink|drop|in|wait)$/.test(g.S.mode) ? 1 : 0 };
const turnI = () => MP.on ? (MP.idle && MP.wf != null ? MP.wf : MP.cur) : 0;
function curBan() { const g = G(), i = turnI(), p = MP.P[i];
  const on = !LOBBY && g && MP.on && PL.length > 1 && p && !p.done && !document.body.classList.contains("done");
  CB.hidden = !on; if (!on) return; const B = BALLS[BI[i]] || BALLS[0], f = MP.idle ? 0 : shotSt(), t = f === 2 ? "💧 " + pname(i) + " vyberá miesto po vode" : (f ? "🏌️ Odpálil: " : "🏌️ Na rade: ") + pname(i) + (MP.idle && MP.wf != null ? (p.wc ? " (vyberá miesto po vode)" : " (ešte jazdí)") : "") + " · úder " + (f ? g.S.strokes : (i === MP.cur && !p.wc ? g.S.strokes : p.s.strokes || 0) + (p.wc ? 2 : 1));
  if (CB.textContent !== t) CB.textContent = t; CB.style.background = B.ui; CB.style.color = B.lt ? "#1d2a44" : "#fff" }
let ttT = 0;
let PEN = null; function penMsg(t) { PEN = { t, k: Date.now() }; toast(t); last = "" }   // v417: hláška o treste aj na mobile
function toast(t) { TT.textContent = t; TT.hidden = false; clearTimeout(ttT); ttT = setTimeout(() => TT.hidden = true, 2200) }
// v697 (Martin 30.12.: „ukáž stále, koľko tokenov hráči získali“): v tabuľke jamky je stĺpec 🎟️; keď tabuľka nie je (prehľad ihriska, výsledok jamky), malý panel vľavo dole; range má stĺpec vo svojej tabuľke
const TK = document.createElement("div"); TK.id = "tvtk"; TK.hidden = true; document.body.append(TK);
function tokHud() { const L = PL.map((_, i) => i).filter(online), on = !LOBBY && !RNGP && L.length > 1 && (OVP || document.body.classList.contains("done") && !window.__cheer); TK.hidden = !on; if (!on) return;
  const H = L.map(i => `<div><i style="background:${PCOL[i]}"></i>${pname(i).replace(/</g, "&lt;")}<b>🎟️ ${tokOf(i)}</b></div>`).join(""); if (TK.__h !== H) TK.innerHTML = TK.__h = H }
function mpHud() {
  balls(); curBan(); tokHud();
  // v383: zobrazujú sa len pripojení hráči (odpojený do minúty vypadne, kým sa nevráti, nie je ani na rade)
  const ON = PL.map((_, i) => i).filter(online);
  // v659 (Martin 29.12.: „neviem, prečo sa hore zobrazila Jamka A1, ak sme ešte nič nehrali“): tabuľka jamky len pri hre na jamke – nie v lobby, v prehľade ihriska ani počas načítania
  // (v prehľade ukazovala jamku z adresy stránky a len hráčov, ktorých mobil sa po načítaní už stihol ozvať)
  if (RNGP || OVP || LOBBY || !G() || !ON.length || (ON.length < 2 && !(prof(ON[0]) && prof(ON[0]).n))) { MH.hidden = true; return }
  const g = G(); MH.hidden = false; const one = PL.length < 2, cu = turnI(), A = admI(), esc = t => String(t).replace(/</g, "&lt;");
  // v473: tabuľka skóre – poradie podľa súčtu (voči paru), 👑 = správca, 🏆 = vedie, zvýraznený riadok = hráč na rade; odpojení ostávajú (sivo)
  const B = board();
  // v479 (Martin 21.12.: „skóre daj takýmto štýlom“ – PGA TOUR tabuľka): názov ihriska, pás „Jamka N · Par P“, poradie (pri zhode len prvý),
  // MENO veľkými, biely box so skóre voči paru, vpravo údery na jamke; hráč na rade = zlaté meno + zlatý box
  const tt = `<div class="tt">${esc(COURSES[crs].n)}</div><div class="st">Jamka ${(crs === "akademia" ? "A" : "") + hole}${g && g.PAR ? " · Par " + g.PAR : ""}</div>`;
  let H;   // v482: HTML sa skladá do reťazca a do stránky ide len pri zmene (predtým 2× innerHTML každú sekundu = prekreslenie tabuľky nad 3D → zásek)
  { const mh = Math.max(0, ...B.map(r => r.ho)), key = r => r.dp != null ? r.dp : r.t; let lk = null, pos = 0;
    H = tt + `<table>` + B.map((r, k) => { const me = !one && r.i === cu && !r.d;
      let ps = ""; if (mh > 0 && r.ho === mh && B.length > 1) { const kk = key(r); if (kk !== lk) { pos = k + 1; ps = pos; lk = kk } }   // pri zhode číslo len pri prvom
      const sc = !r.ho ? "E" : r.dp != null ? tpar(r.dp) : r.t;
      return `<tr class="${me ? "cur" : ""}${r.on ? "" : " off"}"><td class="p">${ps}</td><td class="n"><i style="background:${r.c}"></i>${esc(r.n).toUpperCase()}${r.i === A && !one ? " 👑" : ""}${r.on ? "" : " 📵"}</td>` +
        `<td class="s"><b>${sc}</b></td><td class="h">${r.h == null ? "–" : (r.d ? "✓" : "") + r.h}</td>${one ? "" : `<td class="k">🎟️ ${r.tk}</td>`}</tr>` }).join("") + `</table>` }
  H += VER ? `<div class="vr">${VER}</div>` : "";
  if (MH.__h !== H) { MH.innerHTML = H; MH.__h = H }
}
setInterval(mpHud, 1000);
// v475 (Martin 20.12.: „u administrátora nevidím možnosť zobraziť pre skupinu scorekartu“): scorekarta všetkých hráčov cez celú TV – zapína/vypína správca z mobilu
let SCV = false;
const SC = document.createElement("div"); SC.id = "tvsc"; SC.hidden = true; document.body.append(SC);
css.textContent += `#tvsc[hidden]{display:none!important}#tvsc{position:fixed;inset:0;z-index:5010;background:rgba(8,20,14,.6);display:flex;align-items:center;justify-content:center;font:600 22px system-ui,sans-serif;pointer-events:none}
#tvsc .c{background:#f3f4ea;color:#14211a;border-radius:18px;padding:18px 22px;box-shadow:0 10px 40px rgba(0,0,0,.5);max-width:96vw;max-height:94vh;overflow:hidden;text-align:center}
#tvsc h2{margin:0 0 2px;font-size:32px;font-weight:800}#tvsc .sub{color:#5d6b64;font-size:17px;margin:0 0 12px}
#tvsc table{border-collapse:collapse;margin:0 auto 12px;background:#eef0e3;border:1px solid #dcdfd0;font-variant-numeric:tabular-nums}
#tvsc td,#tvsc th{padding:6px 9px;border-top:1px solid #dcdfd0;min-width:44px;text-align:center;white-space:nowrap}#tvsc th{background:#14432b;color:#fff;font-weight:700}
#tvsc td:first-child,#tvsc th:first-child{text-align:left;min-width:150px}#tvsc tr.par td{color:#5d6b64;font-size:18px}#tvsc td.t{font-weight:800;background:#fff}
#tvsc i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:8px;border:2px solid #666;vertical-align:-1px}
#tvsc b{display:inline-block;min-width:34px;line-height:32px;font-weight:800}#tvsc b.bi{border-radius:50%;box-shadow:0 0 0 2px #2f9a55;color:#1d7a40}#tvsc b.ea{border-radius:50%;box-shadow:0 0 0 2px #2f9a55,0 0 0 5px #f3f4ea,0 0 0 7px #2f9a55;color:#1d7a40}
#tvsc b.bo{box-shadow:0 0 0 2px #c77a2a;color:#9a5410}#tvsc b.db{box-shadow:0 0 0 2px #b3261e,0 0 0 5px #f3f4ea,0 0 0 7px #b3261e;color:#b3261e}#tvsc b.lv{opacity:.55;font-style:italic}#tvsc .lg{font-size:15px;color:#5d6b64}`;
function scDraw() {
  SC.hidden = !SCV || LOBBY; if (SC.hidden) return;
  const g = G(), sc = jget("fl.tvsc", { h: [], s: {} }), k0 = crs + ":" + hole, esc = t => String(t).replace(/</g, "&lt;");
  const H = sc.h.slice(), live = g && MP.on && !MP.res && !sc.h.some(x => x.k === k0);   // rozohraná jamka = údery zatiaľ (šedo)
  if (live) H.push({ k: k0, l: (crs === "akademia" ? "A" : "") + hole, p: g.PAR || 0, lv: 1 });
  const P = PL.map((c, i) => i).filter(i => online(i) || H.some(h => (sc.s[PL[i]] || {})[h.k] != null));
  const val = (i, h) => { if (!h.lv) { const v = (sc.s[PL[i]] || {})[h.k]; return v === undefined ? "" : v }
    const p = MP.P[i]; return p ? (p.done ? (p.n === 99 ? null : p.n) : i === MP.cur ? g.S.strokes : (p.s && p.s.strokes) || 0) : "" };
  const cell = (v, par, lv) => v === "" ? "" : v == null ? "–" : `<b class="${lv ? "lv" : v - par <= -2 ? "ea" : v - par === -1 ? "bi" : v - par === 1 ? "bo" : v - par >= 2 ? "db" : ""}">${v}</b>`;
  const tot = i => { let t = 0, tp = 0, n = 0; for (const h of H) { if (h.lv) continue; const v = (sc.s[PL[i]] || {})[h.k]; if (typeof v === "number") { t += v; tp += h.p; n++ } } return { t, d: t - tp, n } };
  const ch = []; for (let a = 0; a < Math.max(1, H.length); a += 9) ch.push(H.slice(a, a + 9));
  let html = `<div class="c"><h2>📋 Scorekarta</h2><p class="sub">${esc(COURSES[crs].n)} · ${sc.h.length} ${sc.h.length === 1 ? "dohraná jamka" : sc.h.length < 5 && sc.h.length ? "dohrané jamky" : "dohraných jamiek"}</p>`;
  ch.forEach((C, ci) => { const last = ci === ch.length - 1;
    html += `<table><tr><th>Jamka</th>${C.map(h => `<th>${h.l}${h.lv ? "*" : ""}</th>`).join("")}${last ? "<th>Spolu</th><th>+/−</th>" : ""}</tr>`;
    html += `<tr class="par"><td>Par</td>${C.map(h => `<td>${h.p || ""}</td>`).join("")}${last ? `<td class="t">${H.filter(h => !h.lv).reduce((a, h) => a + h.p, 0) || ""}</td><td></td>` : ""}</tr>`;
    for (const i of P) { const T = tot(i);
      html += `<tr><td><i style="background:${PCOL[i]}"></i>${esc(pname(i))}</td>${C.map(h => `<td>${cell(val(i, h), h.p, h.lv)}</td>`).join("")}${last ? `<td class="t">${T.n ? T.t : "–"}</td><td class="t">${T.n ? tpar(T.d) : "–"}</td>` : ""}</tr>` }
    html += "</table>" });
  html += `<div class="lg">◯ birdie · ◎ eagle · ▢ bogey · ⧈ double+${live ? " · * rozohraná jamka" : ""}</div></div>`;
  if (SC.innerHTML !== html) SC.innerHTML = html;
}
setInterval(scDraw, 1000);
// v386: po zmene kvality jasné oznámenie na TV (rozdiel je inak na veľkom displeji ťažko viditeľný)
if (ss("fl.tvnf")) { const t = ss("fl.tvnf"); ss("fl.tvnf", ""); setTimeout(() => toast("📋 " + t), 4000) }
if (ss("fl.tvqmsg") === "1") { ss("fl.tvqmsg", "0"); setTimeout(() => { const g = G(), r = g ? g.renderer.domElement.height : 0; toast("⚙ Kvalita TV: " + QUAL[qi].n + (r ? " · " + r + " riadkov" : "")) }, 2500) }

const lib = (src, cb) => { const s = document.createElement("script"); s.src = src; s.onload = cb; s.onerror = cb; document.head.appendChild(s) };
lib("../airconsole/lib/qrcode.js", () => lib("../airconsole/lib/peerjs.min.js", start));
setInterval(poll, 150); kc();
})();
