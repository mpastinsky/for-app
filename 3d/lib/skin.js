/* v664 (Martin 29.12.: „Dajme 2“, „zmení sa len vizuál?“): vzhľad č. 2 – tmavé sklo, biele hlavné tlačidlo, písmo Figtree a jednoduché ikony.
   LEN VZHĽAD: žiadne nové gestá ani funkcie, všetky tlačidlá ostávajú a robia to isté. Spoločné pre úvod, prehľad, hru jamky aj mobilný ovládač.
   Ikony: emoji v tlačidle ostáva v texte (porovnávanie textov, voľby posielané na mobil), len sa zobrazí ako ikona. Nové tlačidlo s emoji z tabuľky E dostane ikonu samo, ak je v zozname SEL.
   Na TV (?tv=1) sa nepoužíva – tam ostáva doterajší vzhľad. */
(() => {
  if (/[?&]tv=/.test(location.search)) return;
  const me = document.currentScript, BASE = me ? new URL("../", me.src).href : "3d/", R = document.documentElement; R.classList.add("sk");
  const I = {
    flag: "M6 21V4l11 4-11 4", golf: "M17 2.500 10.500 17c-.7 1.600-2 2.500-4 2.500H3.500v-3h6.500M18 16.500a2 2 0 1 0 .1 0",
    cart: "M4 17v-5h9l3 1 4 1v3M9 17h6M7 15.200a1.900 1.900 0 1 0 .1 0M17.500 15.200a1.900 1.900 0 1 0 .1 0M6 12V5M15 12l-1.500-7M4 5h12",
    map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14", menu: "M4 7h16M4 12h16M4 17h16", pin: "M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21zM12 7.500a2 2 0 1 0 .1 0",
    card: "M5 3h14v18H5zM5 8h14M10 8v13M14.500 8v13", gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 .1 0M9 15a2 2 0 1 0 .1 0", user: "M12 4a4 4 0 1 0 .1 0M4 21c1-5 4-7 8-7s7 2 8 7",
    crown: "M4 18h16l1-10-5 4-4-7-4 7-5-4z", cup: "M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 15v5M8 20h8", x: "M6 6l12 12M18 6 6 18", zoom: "M10.500 4a6.500 6.500 0 1 0 .1 0M15.500 15.500 21 21",
    cam: "M3 7h12v10H3zM15 11l6-3v8l-6-3", eye: "M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 .1 0", undo: "M5 9h9a5 5 0 0 1 0 10H9M5 9l4-4M5 9l4 4", redo: "M19 12a7 7 0 1 1-2.500-5.300M19 3v5h-5",
    wave: "M7 13V6.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V5.500a1.500 1.500 0 0 1 3 0V12V8.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6c-4 0-5-2-9-7.500a1.500 1.500 0 0 1 2.500-1.500z",
    shirt: "M8.500 4 3 7l2 4.500L7.500 10v10h9V10l2.500 1.500L21 7l-5.500-3a3.500 3.500 0 0 1-7 0z",
    rake: "M12 3v11M5 14h14M5 14v5M8.500 14v5M12 14v5M15.500 14v5M19 14v5", coin: "M12 4a8 8 0 1 0 .1 0M12 8.500a3.500 3.500 0 1 0 .1 0", clock: "M12 4a8 8 0 1 0 .1 0M12 8v4l3 2", play: "M7 4l13 8-13 8z",
    walk: "M13 2.500a1.700 1.700 0 1 0 .1 0M12.500 8 10 14l4 3 1 5M10 14l-1 4-3 4M12.500 8 8.500 10 7 13M12.500 8l2.500 3 3 1", l: "M15 5l-7 7 7 7", r: "M9 5l7 7-7 7", u: "M5 15l7-7 7 7", d: "M5 9l7 7 7-7", snd: "M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11", mute: "M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"
  };
  const E = { "👕": "shirt", "🏌️": "golf", "🏌": "golf", "🚗": "cart", "🧹": "rake", "🪙": "coin", "☰": "menu", "🗺️": "map", "🗺": "map", "⚙️": "gear", "⚙": "gear", "📋": "card", "👤": "user", "🚶": "walk", "👑": "crown", "🏆": "cup", "⛳": "flag", "✕": "x", "🔍": "zoom", "🎥": "cam", "👋": "wave", "⏳": "clock", "👁️": "eye", "👁": "eye", "↺": "redo", "↩️": "undo", "↩": "undo", "📍": "pin", "🔊": "snd", "🔇": "mute", "▶": "play", "◀": "l", "▲": "u", "▼": "d", "‹": "l", "›": "r" };
  const RX = new RegExp(Object.keys(E).sort((a, b) => b.length - a.length).join("|"), "gu");
  // #fab3 sem nepatrí (kód mení priamo jeho text), tabuľky skóre tiež nie
  const SEL = "#me,.v button,.v h2,#turn,#top a,#bar button,#p-row button,#p-rk,#cartui button,#cartui .st i,#me3b,#me4b,#rec18,#hipback,#p-res .go,#start .back";
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(${BASE}fonts/figtree-latin-ext-wght-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F}
@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(${BASE}fonts/figtree-latin-wght-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212}
.ic{display:inline-block;position:relative;width:1.25em;height:1.25em;vertical-align:-.25em;overflow:hidden;-webkit-text-fill-color:transparent;text-indent:9em;white-space:nowrap;pointer-events:none;line-height:1}
.ic::before{content:"";position:absolute;inset:0;background:currentColor}
` + Object.entries(I).map(([k, p]) => { const u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`)}") center/contain no-repeat`; return `.ic-${k}::before{-webkit-mask:${u};mask:${u}}` }).join("\n") + `
html.sk{--font:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--ink:#0d1a26;--gl:rgba(13,26,38,.66);--gl2:rgba(255,255,255,.16);--ok:#43e08a;--am:#ffb52e}
/* prehľad ihriska a hra jamky */
html.sk #top{background:linear-gradient(rgba(10,21,32,.72),rgba(10,21,32,0))}
html.sk #top a,html.sk #bar button,html.sk #p-row>button,html.sk #me3b,html.sk #me4b,html.sk #rec18,html.sk #cartui .home,html.sk #cartui .cam{background:var(--gl);color:#fff;box-shadow:none}
html.sk #top a{border-radius:14px}html.sk #top #holes a.on{background:#fff;color:var(--ink)}html.sk #top b{font-weight:800}
html.sk #bar button{min-height:58px;border-radius:20px;font-weight:700;font-size:1.05rem}html.sk #bar button.go,html.sk #bar button.on{background:#fff;color:var(--ink)}
html.sk #tees a{background:var(--gl);color:#fff}html.sk #tees a.on{background:#fff;color:var(--ink)}html.sk #tees i{border-color:rgba(255,255,255,.55)}html.sk #tees a.on i{border-color:rgba(0,0,0,.4)}
html.sk .hole:not(.ak){background:var(--ink)}
html.sk #fab18,html.sk #fab3{background:var(--am)}html.sk #me3b.on{background:#1a7cff}
html.sk #hipback{background:#fff;color:var(--ink)}
html.sk #p-row>button{border-radius:18px;min-height:54px}html.sk #p-club{background:var(--gl);border-radius:18px;box-shadow:none}html.sk #p-club button,html.sk #p-cn{color:#fff}html.sk #p-cn{white-space:normal;line-height:1.12}
html.sk #p-msg,html.sk #p-hit #p-ht,html.sk #p-pv{background:var(--gl)}html.sk #p-rk{background:#fff;color:var(--ink);border:0;padding:10px 16px}
html.sk #p-res{background:var(--ink);color:#fff;border-radius:28px}html.sk #p-res td,html.sk #p-res th{border-color:rgba(255,255,255,.18)}
html.sk #p-res .go{background:#fff;color:var(--ink);border-radius:18px}html.sk #p-res .go.alt{background:var(--gl2);color:#fff}html.sk #p-res .lnk{color:#c9d6e2}
html.sk #p-tgt{background:rgba(13,26,38,.82)}html.sk #rec3b{background:var(--gl);box-shadow:none}
html.sk body.cartmode #p-shot{bottom:calc(env(safe-area-inset-bottom,0px) + 224px)}   /* údaje o údere sa kryli s „Vystúpiť a hrať“ */
/* jazda vozíkom v appke */
html.sk #cartui{font-family:var(--font)}html.sk #cartui button,html.sk #cartui .hud,html.sk #cartui .tst,html.sk #cartui .drn,html.sk #cartui .lean{font-family:var(--font)}
html.sk #cartui .ret{background:var(--gl);color:#fff;border-radius:18px;padding:13px 16px;box-shadow:none}html.sk #cartui .act,html.sk #cartui .ret.hot{background:#fff;color:var(--ink);border-radius:20px}
html.sk #cartui .hud{background:var(--gl)}html.sk #cartui .st{background:rgba(13,26,38,.42);border-width:2px;box-shadow:none}
html.sk #cartui .pd button{border-radius:24px;box-shadow:none}html.sk #cartui .gas{background:rgba(31,150,86,.92)}html.sk #cartui .brk{background:rgba(205,62,46,.92)}
html.sk #cartui .drn{background:var(--ink);border-radius:28px}html.sk #cartui .drn .fb button{border-radius:18px;background:var(--gl2);color:#fff}html.sk #cartui .drn .fb button.pr{background:#fff;color:var(--ink)}
/* úvodná obrazovka */
html.sk #start{background:linear-gradient(rgba(10,21,32,.35),rgba(10,21,32,.15) 24%,rgba(10,21,32,.8) 60%,rgba(10,21,32,.96)),url(${BASE}menu-bg.jpg) center/cover;font-family:var(--font)}
html.sk #start button,html.sk #start input,html.sk #start select{font-family:var(--font)}
html.sk #start .logo b{font-weight:800}html.sk #start .logo b i{color:inherit}html.sk #st-1 .club{margin-top:auto;padding-top:22vh;font-size:1.6rem;font-weight:800;line-height:1.2;opacity:1}html.sk #st-date{display:inline-block;font-size:1rem;font-weight:600;opacity:.85}
html.sk #start .crs,html.sk #start .lay,html.sk #start .live{background:rgba(255,255,255,.17);border-color:transparent;border-radius:24px}html.sk #start .crs{min-height:72px;padding:12px 18px}html.sk #start .crs b{font-size:1.1rem}
html.sk #start .crs.on,html.sk #start .lay.cur{background:#fff;color:var(--ink)}html.sk #start .crs.on .tag{background:var(--ink)}html.sk #st-search{border-radius:20px;padding:15px 18px}html.sk #start .q button{border-radius:22px}html.sk #start .yes{color:var(--ink)}
/* mobilný ovládač pri hre na TV */
html.sk body.ctl #top{background:none}
html.sk body.ctl{background:#101e2b linear-gradient(#28476a,#1d3a4a 45%,#143527) fixed;font-family:var(--font)}
html.sk .v button{background:var(--gl2);border-radius:22px}html.sk .v button:active,html.sk .v button.on{background:rgba(255,255,255,.36)}html.sk .v .big{padding:20px;font-size:22px;border-radius:24px}
html.sk .v button.pri,html.sk .v #lgo,html.sk .v #take,html.sk .v #ra,html.sk .v #mback,html.sk #dv [data-h],html.sk .v #ornb{background:#fff!important;color:var(--ink)}html.sk .v button.pri:active,html.sk .v #lgo:active,html.sk #dv [data-h]:active,html.sk .v #mback:active{background:#d5dfe8!important}
html.sk .v h2{font-weight:800;font-size:30px;letter-spacing:-.01em}html.sk .v input{font-family:var(--font)}
html.sk #me{background:none!important;color:#fff!important;font-weight:600;opacity:.92}
html.sk #turn{left:50%;right:auto;transform:translateX(-50%);max-width:92vw;height:32px;line-height:32px;border-radius:16px;padding:0 18px;font-weight:800}html.sk #turn.mine{background:var(--ok);color:#06220f;animation:sktn 1.2s ease-in-out infinite}@keyframes sktn{50%{background:#9af5c2}}
html.sk #club{font-size:32px;font-weight:800;line-height:1.05}html.sk #club small{font-size:16px;font-weight:600;margin-top:3px;opacity:.9}html.sk #top button{background:var(--gl2);border-radius:20px}html.sk #info{font-weight:600}
html.sk #pull{border-radius:30px;background:radial-gradient(ellipse at 50% 35%,#4fb368,#2f8a4a 55%,#1f6a38)}
html.sk #rv .pad button{border-radius:28px}html.sk #rv .pad .gas{background:#1f9656;font-weight:800}html.sk #rv .pad .brk{background:#c83e2e;font-weight:800}html.sk #rv .pad .gas.on{background:#2fbd70}html.sk #rv .pad .brk.on{background:#e2594a}
html.sk #joy{background:rgba(255,255,255,.13);border:2px solid rgba(255,255,255,.5)}html.sk #rx{background:var(--gl2)}html.sk #rx.hot{background:#fff;color:var(--ink);box-shadow:none}
html.sk .v #drv{background:var(--gl2)!important}html.sk .rkb{background:var(--am)!important;color:#231600}html.sk .hg button{border-radius:16px}
html.sk .sb td{padding:8px 6px}html.sk .sb table{font-size:18px}
`;
  (document.head || R).appendChild(css);
  function wrap(el) {
    const T = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest(".ic,svg,style") ? 2 : 1 }); while (w.nextNode()) T.push(w.currentNode);
    const all = el.textContent.trim();
    for (const n of T) { const s = n.nodeValue; RX.lastIndex = 0; if (!RX.test(s)) continue; RX.lastIndex = 0;
      const f = document.createDocumentFragment(); let p = 0, m;
      while (m = RX.exec(s)) { if (m.index > p) f.append(s.slice(p, m.index)); const i = document.createElement("span"); i.className = "ic ic-" + (m[0] === "▶" && (all === "▶" || all === "◀▶") ? "r" : E[m[0]]); i.textContent = m[0]; f.append(i); p = m.index + m[0].length }
      if (p < s.length) f.append(s.slice(p)); n.replaceWith(f) } }
  const go = () => {
    document.querySelectorAll(SEL).forEach(wrap);
    new MutationObserver(L => { const S = new Set(); for (const r of L) { const t = r.target; if (t.nodeType === 1) { const c = t.closest(SEL); if (c) S.add(c) }
      for (const n of r.addedNodes) if (n.nodeType === 1 && !n.classList.contains("ic")) { if (n.matches(SEL)) S.add(n); n.querySelectorAll(SEL).forEach(x => S.add(x)) } } S.forEach(wrap) }).observe(document.body, { childList: true, subtree: true }) };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
})();
