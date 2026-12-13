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
const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch (e) { return null } };
function go(c, h, q) {   // nová jamka / kvalita = nové načítanie stránky (rovnaký kód TV)
  try { localStorage.setItem("fl.tvq", q) } catch (e) {}
  const ps = P.get("ps"), u = "?" + (c === "apex" ? "c=apex&" : "") + "h=" + h + "&play=1&one=1&dbg=1&tv=1" + (QUAL[q].q ? "&q=" + QUAL[q].q + "&fpsmax=30" : "") + (ps ? "&ps=" + ps : "");
  window.__navLock = true; NET.bye(); location.href = u;
}

// ---------- obrazovka párovania + kód ----------
const css = document.createElement("style");
css.textContent = `#tvj[hidden],#tvw[hidden]{display:none!important}
#tvx{position:absolute;right:18px;top:14px;font:600 26px system-ui;color:#fff;background:rgba(255,255,255,.15);border:0;border-radius:50%;width:48px;height:48px;cursor:pointer}
#tvj{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;background:rgba(5,15,8,.78);z-index:5000;text-align:center;color:#fff;font-family:system-ui,sans-serif}
#tvj h1{font-size:44px;margin:0 0 10px}#tvj p{font-size:22px;opacity:.9;margin:6px}#tvqr{width:250px;height:250px;background:#fff;border-radius:12px;margin:12px}#tvqr svg{width:100%;height:100%}#tvqr:empty{display:none}
#tvk{position:fixed;right:12px;bottom:8px;z-index:5001;font:15px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:4px 10px;border-radius:9px;pointer-events:none}
#tvw{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:5001;font:600 18px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:8px 16px;border-radius:12px;pointer-events:none}
#p-hit,#p-l,#p-r,#p-cp,#p-cm,#p-z,#p-pull,#cartui .st,#cartui .pd,#cartui .kb,#cartui .ret,#cartui .home,#cartui .cam{opacity:0!important;pointer-events:none!important}`;
document.head.appendChild(css);
const J = document.createElement("div"); J.id = "tvj"; J.hidden = true; J.innerHTML = `<button id="tvx" title="Skryť">✕</button><h1>⛳ Fairway Live</h1><p>Pripoj mobil ako ovládač</p><div id="tvqr"></div><p id="tvh">Pripájam sa…</p>`;
const K = document.createElement("div"); K.id = "tvk"; const WT = document.createElement("div"); WT.id = "tvw"; WT.hidden = true;
document.body.append(J, K, WT);
const $ = id => document.getElementById(id);
$("tvx").onclick = () => { J.hidden = true; WT.textContent = "📱 Pripoj mobil: mpastinsky.github.io/for-app/m · kód " + code; WT.hidden = false };   // QR sa dá zavrieť – kód ostane malý dole
let code = "", VER = "", FPSV = "";
const kc = () => { K.textContent = [code && "kód " + code, VER, FPSV, QUAL[qi].n].filter(Boolean).join(" · ") };
try { caches.keys().then(k => { const v = k.filter(x => /^for-v/.test(x)).sort().pop(); if (v) { VER = v.slice(4); kc() } }).catch(() => {}) } catch (e) {}
const CTLURL = "https://mpastinsky.github.io/for-app/m/?k=";
function showCode() {
  try { const q = qrcode(0, "M"); q.addData(CTLURL + code); q.make(); $("tvqr").innerHTML = q.createSvgTag({ cellSize: 7, margin: 2, scalable: true }) } catch (e) {}
  $("tvh").innerHTML = "Naskenuj QR mobilom<br>alebo otvor <b>mpastinsky.github.io/for-app/m</b> a zadaj kód <b style=\"font-size:44px;letter-spacing:6px\">" + code + "</b>"; kc();
}
// po načítaní ďalšej jamky mobil čaká na pripojenie – namiesto celej obrazovky s QR len malý nápis (celá až po 25 s)
let joinT = 0;
function waiting() {
  if (master != null) return;
  if (ss("fl.tvpaired") && !joinT) { WT.textContent = "📱 Čakám na mobil… (kód " + code + ")"; WT.hidden = false; joinT = setTimeout(() => { if (master == null) { WT.hidden = true; J.hidden = false } }, 25000) }
  else if (!ss("fl.tvpaired")) J.hidden = false;
}
function joined() { J.hidden = true; WT.hidden = true; clearTimeout(joinT); joinT = 0; ss("fl.tvpaired", "1"); last = "" }

// ---------- prenos: PeerJS (mobil cez kód) + BroadcastChannel (lokálny test v druhej karte) ----------
const OUT = {}, NET = { send(to, d) { const f = OUT[to]; if (f) try { f(d) } catch (e) {} }, bye() {} };
const inMsg = (id, d) => { if (master == null || !OUT[master]) { master = id; joined() } if (id !== master) { OUT[id] && OUT[id]({ t: "watch" }); return } onCtl(d) };
const bc = new BroadcastChannel("fl-airconsole"); OUT.bc = d => bc.postMessage({ to: "ctl", d }); bc.onmessage = e => { const m = e.data; if (m.to === "screen") inMsg("bc", m.d) };
let peer = null, tries = 0;
const rnd = () => String(1000 + Math.floor(Math.random() * 9000));
function start() {
  if (!window.Peer) { $("tvh").textContent = "Nepodarilo sa načítať PeerJS"; waiting(); return }
  const own = ss("fl.tvcode"); code = own || rnd(); kc();
  peer = new Peer("fwlive-" + code, PSO());
  peer.on("open", () => { tries = 0; ss("fl.tvcode", code); showCode(); waiting() });
  peer.on("error", e => {
    if (e.type === "unavailable-id") { try { peer.destroy() } catch (_) {}   // kód ešte drží predošlá stránka – chvíľu skúšať ten istý, potom nový
      if (own && ++tries < 12) setTimeout(start, 1500); else { ss("fl.tvcode", ""); try { sessionStorage.removeItem("fl.tvpaired") } catch (_) {} setTimeout(start, 200) } }
    else { $("tvh").textContent = "Spojenie: " + e.type + " – obnov stránku"; waiting() } });
  peer.on("disconnected", () => { try { peer.reconnect() } catch (e) {} });
  peer.on("connection", c => { c.on("open", () => { OUT[c.peer] = d => c.send(d) }); c.on("data", d => inMsg(c.peer, d));
    c.on("close", () => { delete OUT[c.peer]; if (master === c.peer) { master = Object.keys(OUT).find(k => k !== "bc") || null; last = ""; if (master == null) waiting() } }) });
}
NET.bye = () => { try { peer && peer.destroy() } catch (e) {} };
addEventListener("pagehide", NET.bye);

// ---------- ovládač → hra ----------
const G = () => { const g = window.__g; return g && g.S ? g : null };
function key(code, down) { window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code, bubbles: true, cancelable: true })) }
function OPTS() { return [...document.querySelectorAll("#p-wch:not(.mini) button,#cartui .drn button")].filter(b => b.offsetParent !== null && b.getClientRects().length) }
function onCtl(m) {
  const g = G();
  switch (m.t) {
    case "hello": last = ""; break;
    case "turn": if (g && g.S.mode === "aim") g.turnSet(m.v); break;
    case "club": if (g && g.S.mode === "aim") { const b = $(m.v > 0 ? "p-cp" : "p-cm"); b && b.click() } break;
    case "zoom": { const b = g && $("p-z"); b && b.click() } break;
    case "shot": if (g && g.S.mode === "aim") { const cl = g.CLUBS[g.S.club]; const p = Math.max(.03, Math.min(1.1, m.p)); if (!cl.a) g.S.pRes = g.puttLine(p); g.shoot(p, Math.max(-1, Math.min(1, m.u))) } break;
    case "key": try { key(m.code, m.down) } catch (e) {} break;
    case "opt": { const b = OPTS()[m.i]; if (b && b.textContent.trim() === m.l) b.click(); last = ""; break }
    case "exit": if (g && g.S.mode === "ride") { const rb = document.querySelector("#cartui .ret"); if (rb) rb.click(); else { key("Escape", 1); key("Escape", 0) } } break;
    case "hole": { const H = COURSES[crs].holes; go(crs, H[(H.indexOf(hole) + m.v + H.length) % H.length], qi); break }
    case "again": go(crs, hole, qi); break;
    case "quality": go(crs, hole, (qi + 1) % QUAL.length); break;
    case "course": go(crs === "akademia" ? "apex" : "akademia", 1, qi); break;
  }
}

// ---------- hra → ovládač (len pri zmene) ----------
function poll() {
  const g = G(); let s;
  if (!g) s = { t: "state", mode: "load", crs: COURSES[crs].n, hole, ql: QUAL[qi].n };
  else {
    const S = g.S, cl = g.CLUBS[S.club], res = $("p-res"), done = res && !res.hidden;
    const lie = S.lie === g.SURF.sand ? "sand" : S.lie === g.SURF.rough ? "rough" : "fair";
    let q = 1; if (S.mode === "aim" && !done) { try { q = cl.a ? g.tgtL() / (cl.c * S.lie.m) : Math.max(.04, Math.min(1, S.pN / S.pV || q)) } catch (e) {} }
    s = { t: "state", mode: done ? "done" : S.mode, crs: COURSES[crs].n, hole, club: cl.n, full: !!cl.a, carry: Math.round(cl.c * S.lie.m),
      pin: Math.round(Math.hypot(g.PIN[0] - S.x, g.PIN[1] - S.y) * (cl.a ? 1 : 10)) / (cl.a ? 1 : 10), strokes: S.strokes, lie, q: Math.round(q * 1000) / 1000,
      msg: ($("p-msg") || {}).textContent || "", ql: QUAL[qi].n };
    const O = OPTS(); if (O.length) { s.opts = O.map(b => b.textContent.trim()); const pn = O[0].closest("#p-wch,.drn");
      s.ot = pn && pn.firstChild && pn.firstChild.nodeType === 3 ? pn.firstChild.textContent.trim() : (pn && pn.firstElementChild && pn.firstElementChild.tagName === "DIV" ? pn.firstElementChild.textContent.trim() : "") }
    if (S.mode === "ride") { const u = $("cartui"); if (u) { const hd = u.querySelector(".hud"), rb = u.querySelector(".ret"); s.hud = hd ? hd.textContent : ""; s.hot = !!(rb && rb.classList.contains("hot")) } }
  }
  const k = JSON.stringify(s); if (k === last || master == null) return; last = k; NET.send(master, s);
}
// počítadlo snímok (vpravo dole)
{ let f0 = -1, t0 = 0; setInterval(() => { const g = G(); if (!g) return; const f = g.renderer.info.render.frame, t = performance.now();
  if (f0 >= 0) { FPSV = Math.round((f - f0) * 1000 / (t - t0)) + " fps"; kc() } f0 = f; t0 = t }, 2000) }

const lib = (src, cb) => { const s = document.createElement("script"); s.src = src; s.onload = cb; s.onerror = cb; document.head.appendChild(s) };
lib("../airconsole/lib/qrcode.js", () => lib("../airconsole/lib/peerjs.min.js", start));
setInterval(poll, 150); kc();
})();
