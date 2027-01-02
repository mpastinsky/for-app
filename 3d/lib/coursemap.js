// v390 (Martin 13.12.2026): minimapa celého areálu vpravo hore – kde je vozík, loptičky hráčov a jamka.
// Podklad (rovnaký ako mapa areálu v menu: plochy, cesty, fairwaye, greeny, bunkre, voda, stromy, akadémia, clubhouse)
// sa raz poskladá ako SVG obrázok v ENU 18-ky; každých 150 ms sa len posunie pod výrez a dokreslia sa značky.
// v569: SVG namiesto plátna (canvas) – na iPhone popri 3D ostávalo plátno prázdne (len šípka na zelenej ploche bez ihriska).
// o = { crs: "apex"|"akademia" (súradnice, ktoré dáva get), get: () => ({ f:[e,n], m:[{e,n,c,t:"cart"|"ball"|"pin",th}] }) | null, size, top, right }
const j = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
export async function courseMap(o) {
  const own = o.crs === "borsa";   // Hrubá Borša: vlastné dáta, bez akadémie
  const [D, K] = await Promise.all([j(own ? "borsa.json" : "apex.json"), own ? { gc: [], greens: [], bunkers: [], trees: [] } : j("akademia.json")]);
  if (!D || !K) return null;
  const MLON = 111320 * Math.cos(D.origin[0] * Math.PI / 180), AK = [(17.368905 - D.origin[1]) * MLON, (48.0007065 - D.origin[0]) * 111200], ak = p => [p[0] + AK[0], p[1] + AK[1]];
  const off = o.crs === "akademia" ? AK : [0, 0];
  const AR = D.area || {}, ext = [...(AR.south || []), ...(AR.north || []), ...(AR.akad || []), ...D.gc, ...K.gc.map(ak)];
  const e0 = Math.min(...ext.map(p => p[0])) - 150, e1 = Math.max(...ext.map(p => p[0])) + 150, n0 = Math.min(...ext.map(p => p[1])) - 150, n1 = Math.max(...ext.map(p => p[1])) + 150;
  const WM = e1 - e0, HM = n1 - n0, X = e => +(e - e0).toFixed(1), Y = n => +(n1 - n).toFixed(1), out = [];   // jednotka SVG = 1 m
  const pd = (pts, close) => "M" + pts.map(p => X(p[0]) + " " + Y(p[1])).join("L") + (close ? "Z" : "");
  const poly = (pts, fill, stroke, lw) => { if (pts && pts.length > 2) out.push(`<path d="${pd(pts, 1)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${lw || 1}"` : ""}/>`) };
  const line = (pts, col, w) => { if (pts && pts.length > 1) out.push(`<path d="${pd(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`) };
  const dots = (T, col) => { if (T.length) out.push(`<path d="${T.map(t => { const q = +Math.max(2.5, t[2] || 2.5).toFixed(1); return `M${+(X(t[0]) - q).toFixed(1)} ${Y(t[1])}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0` }).join("")}" fill="${col}" fill-opacity=".85"/>`) };
  for (const k of ["south", "north", "akad"]) if (AR[k]) poly(AR[k], "#a9c77a", "#8fae62", 2);
  for (const r of (AR.roads || []).filter(r => r.t !== "ramp")) { line(r.p, "#fff", r.w + 3); line(r.p, r.t === "main" ? "#8d9096" : "#b8ad97", r.w) }
  for (const r of D.paths || []) line(r.p, "#e4d9bf", Math.max(2.5, r.w));
  for (const q of D.paved || []) poly(q.p, "#c9c4b8");
  for (const h in D.mow || {}) for (const m of D.mow[h]) poly(m, "#86c257");
  for (const t of D.teeboxes || []) poly(t.p, "#86c257");
  for (const gr of (D.practice && D.practice.greens) || []) poly(gr, "#b9e98a", "#6fa84a");
  for (const gr of D.greens) poly(gr, "#b9e98a", "#6fa84a");
  for (const b of D.bunkers) poly(b, "#f3e6bd");
  for (const w of D.water) poly(w, "#4f9fd1", "#3b84b3", 1.5);
  dots(D.trees, "#3e6b2e");
  for (const w of (K.woods||[]).map((P,i)=>(((K.woodsThin||[])[i]||{}).area)||P)) poly(w.map(ak), "rgba(76,122,56,.9)");
  for (const m of K.fairways || []) poly(m.map(ak), "#86c257");
  for (const gr of K.greens) poly(gr.map(ak), "#b9e98a", "#6fa84a");
  for (const b of K.bunkers) poly(b.map(ak), "#f3e6bd");
  dots([...K.trees, ...(K.row || []).map(p => [p[0], p[1], 2.5])].map(t => { const [x, y] = ak(t); return [x, y, t[2]] }), "#3e6b2e");
  const C = D.clubhouse;
  for (const h of D.houses || []) poly(h.p, "#b9b2a6");
  if (C && C.kind === "blocks") poly(C.p, "#d9692f", "#8a3d16");
  else if (C) { const v = C.v, u = [v[1], -v[0]], at = (a, b) => [C.o[0] + u[0] * a + v[0] * b, C.o[1] + u[1] * a + v[1] * b], rect = (a0, a1, b0, b1) => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
    for (const r of [rect(0, C.wM, 0, C.L), rect(C.wM, C.wing, C.L - C.wN, C.L), rect(C.wM, C.wing, 0, C.wS)]) poly(r, "#d9692f", "#8a3d16");
    for (const S of C.sheds || []) { const cs = Math.cos(S.a), sn = Math.sin(S.a), c = (x, y) => [S.c[0] + x * cs - y * sn, S.c[1] + x * sn + y * cs]; poly([c(-S.L / 2, -S.W / 2), c(S.L / 2, -S.W / 2), c(S.L / 2, S.W / 2), c(-S.L / 2, S.W / 2)], "#7a5a45") } }
  // čísla jamiek (pri greene)
  const num = (p, t) => out.push(`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="13.4" fill="#fff" stroke="#0f3d2b" stroke-width="1.5"/><text x="${X(p[0])}" y="${Y(p[1])}" dy=".355em" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="15.5" fill="#0f3d2b">${t}</text>`);
  D.gc.forEach((p, i) => num(p, String(i + 1))); K.gc.forEach((p, i) => num(ak(p), "A" + (i + 1)));

  // ---------- zobrazenie ----------
  // v609 (Martin 28.12.): počas jazdy malá mapka, ťuknutím sa zväčší a ďalším ťuknutím zmenší (na TV ostáva jedna veľkosť)
  const tv = !!o.tv, SM = o.size || (tv ? 250 : 84), big = () => Math.round(Math.min(420, innerWidth * .8, innerHeight * .62)), VS = o.view || (tv ? 520 : 360), VB = 760;
  let SZ = SM, VW = VS, open = false; const K0 = tv ? SZ / VW : 420 / VB;   // VW = šírka okna v m, K0 = px podkladu na meter
  const cv = document.createElement("div"); cv.id = "cmap";
  cv.style.cssText = `position:fixed;box-sizing:content-box;overflow:hidden;background:#c9d7a6;left:auto;bottom:auto;margin:0;right:${o.right ?? 12}px;top:calc(env(safe-area-inset-top,0px) + ${o.top ?? 12}px);width:${SZ}px;height:${SZ}px;border-radius:${tv ? 18 : 14}px;box-shadow:0 3px 12px rgba(0,0,0,.4);border:2px solid rgba(255,255,255,.85);pointer-events:none;z-index:${tv ? 5000 : 31};display:none`;
  const W0 = Math.round(WM * K0), H0 = Math.round(HM * K0), bg = new Image(); bg.alt = "";
  bg.src = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${W0}" height="${H0}" viewBox="0 0 ${WM} ${HM}" preserveAspectRatio="none">${out.join("")}</svg>`], { type: "image/svg+xml" }));
  bg.style.cssText = `position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;max-width:none;margin:0;transform-origin:0 0;will-change:transform`;
  const mk = document.createElementNS("http://www.w3.org/2000/svg", "svg"); mk.setAttribute("viewBox", `0 0 ${SZ} ${SZ}`); mk.style.cssText = `position:absolute;left:0;top:0;width:${SZ}px;height:${SZ}px`;
  cv.append(bg, mk); document.body.appendChild(cv);
  // na úzkom mobile je panel s rýchlosťou hore vedľa mapky a dlhší text sa zalomí, nezájde pod ňu
  const st = document.createElement("style"); st.textContent = `body.cartmode #cartui .cam{top:calc(env(safe-area-inset-top,0px) + ${SM + 24}px)!important}body.cartmode #cartui .home.menu{top:calc(env(safe-area-inset-top,0px) + ${SM + 78}px)!important}@media(max-height:520px){body.cartmode #cartui .cam,body.cartmode #cartui .home.menu{top:calc(env(safe-area-inset-top,0px) + 12px)!important;right:${SM + 28}px}body.cartmode #cartui .home.menu{top:calc(env(safe-area-inset-top,0px) + 66px)!important}}
body.cartmode #cartui .hud,body.cartmode #cartui .tst,body.cartmode #cartui .lean{left:12px!important;transform:none!important;box-sizing:border-box;max-width:calc(100% - ${SM + 40}px);overflow:hidden;text-overflow:ellipsis}
@media(max-width:600px){body.cartmode #cartui .hud{top:calc(env(safe-area-inset-top,0px) + 12px);white-space:normal;line-height:1.3}body.cartmode #cartui .tst{top:calc(env(safe-area-inset-top,0px) + 78px);white-space:normal}body.cartmode #cartui .lean{top:calc(env(safe-area-inset-top,0px) + 120px)}}`; if (!tv) document.head.appendChild(st);
  let fx = null, fy = null, vw = VW, last = "";
  const setOpen = v => { open = v; SZ = v ? big() : SM; vw = VW = v ? VB : VS; cv.style.width = cv.style.height = mk.style.width = mk.style.height = SZ + "px"; mk.setAttribute("viewBox", `0 0 ${SZ} ${SZ}`); cv.style.zIndex = v ? 60 : 31; cv.style.right = (v && innerHeight < 520 ? 100 : o.right ?? 12) + "px";   /* mobil naležato: veľká mapka nezakryje skok a plyn */ draw() };
  const f1 = v => +v.toFixed(1), esc = t => String(t).replace(/[&<>"]/g, ch => "&#" + ch.charCodeAt(0) + ";");
  const draw = () => {
    let s = null; try { s = o.get() } catch (e) {}
    if (!s || !s.f) { cv.style.display = "none"; if (open) { open = false; setOpen(false) } return }
    cv.style.display = "";
    const tx = s.f[0] + off[0], ty = s.f[1] + off[1];
    if (fx == null || Math.hypot(tx - fx, ty - fy) > 300) { fx = tx; fy = ty } else { fx += (tx - fx) * .35; fy += (ty - fy) * .35 }
    // v471: s.v = šírka okna v m (viac hráčov ďaleko od seba → mapa sa oddiali, aby boli vidieť všetci)
    vw += ((s.v || VW) - vw) * .25;
    const k = SZ / vw, r = tv ? 1.5 : 1, mx = e => (e + off[0] - fx) * k + SZ / 2, my = n => (fy - n - off[1]) * k + SZ / 2;
    bg.style.transform = `translate(${(SZ / 2 - (fx - e0) * k).toFixed(2)}px,${(SZ / 2 - (n1 - fy) * k).toFixed(2)}px) scale(${(k / K0).toFixed(4)})`;
    let h = "";
    const disc = (x, y, q, fill, stroke, w) => { h += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="${fill}" stroke="${stroke}" stroke-width="${f1(w)}"/>` };
    // v471: písmeno hráča (loptička = v krúžku, vozík = odznak vedľa)
    const lab = (x, y, q, m) => { h += `<text x="${f1(x)}" y="${f1(y)}" dy=".355em" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${f1(q * 1.25)}" fill="${m.lt ? "#1d2a44" : "#fff"}">${esc(m.l)}</text>` };
    for (const m of (s.m || []).slice().sort((a, b) => (a.t === "cart") - (b.t === "cart"))) {
      const x = mx(m.e), y = my(m.n);
      if (m.t === "pin") h += `<path d="M${f1(x)} ${f1(y)}v${-12 * r}" stroke="#fff" stroke-width="${1.5 * r}"/><path d="M${f1(x)} ${f1(y - 12 * r)}h${7 * r}v${4.5 * r}h${-7 * r}z" fill="#e0312b"/>`;
      else if (m.t === "cart") { const th = m.th || 0, d = [Math.cos(th), -Math.sin(th)], q = [-d[1], d[0]], L = 9 * r, W = 6 * r, P = (a, b) => f1(x + d[0] * a + q[0] * b) + " " + f1(y + d[1] * a + q[1] * b);
        h += `<path d="M${P(L, 0)}L${P(-L * .7, W)}L${P(-L * .35, 0)}L${P(-L * .7, -W)}Z" fill="${m.c || "#1d6fd6"}" stroke="${m.c ? "#14211a" : "#fff"}" stroke-width="${f1(1.6 * r)}" stroke-linejoin="round"/>`;
        if (m.l) { const a = -Math.PI / 4 + (m.k || 0) * Math.PI / 2, bx = x + Math.cos(a) * 12 * r, by = y + Math.sin(a) * 12 * r;   /* odznak každého hráča na inej strane – vozíky pri sebe sa neprekryjú */ disc(bx, by, 5.5 * r, m.c || "#fff", "#14211a", 1.4 * r); lab(bx, by, 5.5 * r, m) } }
      else if (m.l) { const q = (m.cur ? 7 : 6) * r; disc(x, y, q, m.c || "#fff", m.cur ? "#fff" : "#14211a", (m.cur ? 2.6 : 1.6) * r); lab(x, y, q, m) }
      else disc(x, y, 4 * r, m.c || "#fff", m.c && m.c !== "#fff" ? "#fff" : "#1d6fd6", 1.6 * r) }
    h += `<text x="${6 * r}" y="${15 * r}" font-family="system-ui,sans-serif" font-weight="700" font-size="${11 * r}" fill="#000" fill-opacity=".5">S ↑</text>`;
    if (h !== last) { mk.innerHTML = h; last = h }
  };
  const iv = setInterval(draw, 150); draw();
  if (!tv) { cv.style.pointerEvents = "auto"; cv.style.touchAction = "none"; cv.style.cursor = "pointer"; cv.setAttribute("role", "button"); cv.setAttribute("aria-label", "Mapka ihriska – zväčšiť alebo zmenšiť");
    // pointerdown: druhý prst na iPhone nedostane click, kým prvý drží plyn
    cv.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); setOpen(!open) });
    for (const t of ["touchstart", "mousedown", "click"]) cv.addEventListener(t, ev => ev.stopPropagation()) }
  return { el: cv, draw, stop() { clearInterval(iv); cv.remove(); st.remove() } };
}
