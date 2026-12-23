// v390 (Martin 13.12.2026): minimapa celého areálu vpravo hore – kde je vozík, loptičky hráčov a jamka.
// Podklad (rovnaký ako mapa areálu v menu: plochy, cesty, fairwaye, greeny, bunkre, voda, stromy, akadémia, clubhouse)
// sa nakreslí raz do skrytého plátna v ENU 18-ky; každých 150 ms sa z neho vyreže okolie a dokreslia sa značky.
// o = { crs: "apex"|"akademia" (súradnice, ktoré dáva get), get: () => ({ f:[e,n], m:[{e,n,c,t:"cart"|"ball"|"pin",th}] }) | null, size, top, right }
const j = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
export async function courseMap(o) {
  const [D, K] = await Promise.all([j("apex.json"), j("akademia.json")]);
  if (!D || !K) return null;
  const MLON = 111320 * Math.cos(D.origin[0] * Math.PI / 180), AK = [(17.368905 - D.origin[1]) * MLON, (48.0007065 - D.origin[0]) * 111200], ak = p => [p[0] + AK[0], p[1] + AK[1]];
  const off = o.crs === "akademia" ? AK : [0, 0];
  const AR = D.area || {}, ext = [...(AR.south || []), ...(AR.north || []), ...(AR.akad || []), ...D.gc, ...K.gc.map(ak)];
  const e0 = Math.min(...ext.map(p => p[0])) - 150, e1 = Math.max(...ext.map(p => p[0])) + 150, n0 = Math.min(...ext.map(p => p[1])) - 150, n1 = Math.max(...ext.map(p => p[1])) + 150;
  const PX = Math.min(1.4, 2600 / Math.max(e1 - e0, n1 - n0));   // px na meter podkladu
  const bg = document.createElement("canvas"); bg.width = Math.ceil((e1 - e0) * PX); bg.height = Math.ceil((n1 - n0) * PX);
  const g = bg.getContext("2d"), X = e => (e - e0) * PX, Y = n => (n1 - n) * PX;
  const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (close) g.closePath() };
  const poly = (pts, fill, stroke, lw) => { if (!pts || pts.length < 3) return; path(pts, 1); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = (lw || 1) * PX; g.stroke() } };
  const line = (pts, col, w) => { if (!pts || pts.length < 2) return; path(pts); g.strokeStyle = col; g.lineWidth = w * PX; g.lineCap = g.lineJoin = "round"; g.stroke() };
  const dots = (T, col) => { g.fillStyle = col; for (const t of T) { g.beginPath(); g.arc(X(t[0]), Y(t[1]), Math.max(2.5, t[2] || 2.5) * PX, 0, 7); g.fill() } };
  g.fillStyle = "#c9d7a6"; g.fillRect(0, 0, bg.width, bg.height);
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
  g.globalAlpha = .85; dots(D.trees, "#3e6b2e"); g.globalAlpha = 1;
  for (const w of K.woods || []) poly(w.map(ak), "rgba(76,122,56,.9)");
  for (const m of K.fairways || []) poly(m.map(ak), "#86c257");
  for (const gr of K.greens) poly(gr.map(ak), "#b9e98a", "#6fa84a");
  for (const b of K.bunkers) poly(b.map(ak), "#f3e6bd");
  g.globalAlpha = .85; dots([...K.trees, ...(K.row || []).map(p => [p[0], p[1], 2.5])].map(t => { const [x, y] = ak(t); return [x, y, t[2]] }), "#3e6b2e"); g.globalAlpha = 1;
  const C = D.clubhouse;
  if (C) { const v = C.v, u = [v[1], -v[0]], at = (a, b) => [C.o[0] + u[0] * a + v[0] * b, C.o[1] + u[1] * a + v[1] * b], rect = (a0, a1, b0, b1) => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
    for (const r of [rect(0, C.wM, 0, C.L), rect(C.wM, C.wing, C.L - C.wN, C.L), rect(C.wM, C.wing, 0, C.wS)]) poly(r, "#d9692f", "#8a3d16");
    for (const S of C.sheds || []) { const cs = Math.cos(S.a), sn = Math.sin(S.a), c = (x, y) => [S.c[0] + x * cs - y * sn, S.c[1] + x * sn + y * cs]; poly([c(-S.L / 2, -S.W / 2), c(S.L / 2, -S.W / 2), c(S.L / 2, S.W / 2), c(-S.L / 2, S.W / 2)], "#7a5a45") } }
  // čísla jamiek (pri greene)
  const num = (p, t) => { const x = X(p[0]), y = Y(p[1]), r = 9 * PX + 6; g.fillStyle = "#fff"; g.strokeStyle = "#0f3d2b"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#0f3d2b"; g.font = `800 ${Math.round(r * 1.15)}px system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y + 1) };
  D.gc.forEach((p, i) => num(p, String(i + 1))); K.gc.forEach((p, i) => num(ak(p), "A" + (i + 1)));

  // ---------- zobrazenie ----------
  const tv = !!o.tv, SZ = o.size || (tv ? 250 : 150), dpr = Math.min(2, devicePixelRatio || 1), VW = o.view || 520;   // okno ~520 m
  const cv = document.createElement("canvas"); cv.id = "cmap"; cv.width = cv.height = SZ * dpr;
  cv.style.cssText = `position:fixed;left:auto;bottom:auto;margin:0;right:${o.right ?? 12}px;top:calc(env(safe-area-inset-top,0px) + ${o.top ?? 12}px);width:${SZ}px;height:${SZ}px;border-radius:${tv ? 18 : 14}px;box-shadow:0 3px 12px rgba(0,0,0,.4);border:2px solid rgba(255,255,255,.85);pointer-events:none;z-index:${tv ? 5000 : 31};display:none`;
  document.body.appendChild(cv);
  const st = document.createElement("style"); st.textContent = `body.cartmode #cartui .cam{top:calc(env(safe-area-inset-top,0px) + ${SZ + 24}px)!important}body.cartmode #cartui .home{top:calc(env(safe-area-inset-top,0px) + ${SZ + 78}px)!important}body.cartmode #cartui .home.menu{right:66px}
body.cartmode #cartui .hud,body.cartmode #cartui .tst,body.cartmode #cartui .lean{left:12px!important;transform:none!important;max-width:calc(100% - ${SZ + 40}px);overflow:hidden;text-overflow:ellipsis}`; if (!tv) document.head.appendChild(st);
  const c = cv.getContext("2d"); let fx = null, fy = null, vw = VW;
  const draw = () => {
    let s = null; try { s = o.get() } catch (e) {}
    if (!s || !s.f) { cv.style.display = "none"; return }
    cv.style.display = "";
    const tx = s.f[0] + off[0], ty = s.f[1] + off[1];
    if (fx == null || Math.hypot(tx - fx, ty - fy) > 300) { fx = tx; fy = ty } else { fx += (tx - fx) * .35; fy += (ty - fy) * .35 }
    // v471: s.v = šírka okna v m (viac hráčov ďaleko od seba → mapa sa oddiali, aby boli vidieť všetci)
    vw += ((s.v || VW) - vw) * .25;
    const k = SZ * dpr / vw, sx = X(fx) - vw / 2 * PX, sy = Y(fy) - vw / 2 * PX;
    c.fillStyle = "#c9d7a6"; c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(bg, sx, sy, vw * PX, vw * PX, 0, 0, cv.width, cv.height);
    // v471: písmeno hráča (loptička = v krúžku, vozík = odznak vedľa)
    const lab = (x, y, rr, m) => { c.fillStyle = m.lt ? "#1d2a44" : "#fff"; c.font = `800 ${Math.round(rr * 1.25)}px system-ui,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(m.l, x, y + rr * .08) };
    const mx = e => (e + off[0] - fx) * k + cv.width / 2, my = n => (fy - n - off[1]) * k + cv.height / 2, r = dpr * (tv ? 1.5 : 1);
    for (const m of (s.m || []).slice().sort((a, b) => (a.t === "cart") - (b.t === "cart"))) {
      const x = mx(m.e), y = my(m.n);
      if (m.t === "pin") { c.strokeStyle = "#fff"; c.lineWidth = 1.5 * r; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 12 * r); c.stroke(); c.fillStyle = "#e0312b"; c.fillRect(x, y - 12 * r, 7 * r, 4.5 * r) }
      else if (m.t === "cart") { const th = m.th || 0, d = [Math.cos(th), -Math.sin(th)], q = [-d[1], d[0]], L = 9 * r, W = 6 * r;
        c.fillStyle = m.c || "#fff"; c.strokeStyle = "#14211a"; c.lineWidth = 1.6 * r; c.beginPath();
        c.moveTo(x + d[0] * L, y + d[1] * L); c.lineTo(x - d[0] * L * .7 + q[0] * W, y - d[1] * L * .7 + q[1] * W); c.lineTo(x - d[0] * L * .35, y - d[1] * L * .35); c.lineTo(x - d[0] * L * .7 - q[0] * W, y - d[1] * L * .7 - q[1] * W); c.closePath(); c.fill(); c.stroke();
        if (m.l) { const a = -Math.PI / 4 + (m.k || 0) * Math.PI / 2, bx = x + Math.cos(a) * 12 * r, by = y + Math.sin(a) * 12 * r, br = 5.5 * r;   /* odznak každého hráča na inej strane – vozíky pri sebe sa neprekryjú */ c.fillStyle = m.c || "#fff"; c.strokeStyle = "#14211a"; c.lineWidth = 1.4 * r; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill(); c.stroke(); lab(bx, by, br, m) } }
      else if (m.l) { const br = (m.cur ? 7 : 6) * r; c.fillStyle = m.c || "#fff"; c.strokeStyle = m.cur ? "#fff" : "#14211a"; c.lineWidth = (m.cur ? 2.6 : 1.6) * r; c.beginPath(); c.arc(x, y, br, 0, 7); c.fill(); c.stroke(); lab(x, y, br, m) }
      else { c.fillStyle = m.c || "#fff"; c.strokeStyle = m.c && m.c !== "#fff" ? "#fff" : "#1d6fd6"; c.lineWidth = 1.6 * r; c.beginPath(); c.arc(x, y, 4 * r, 0, 7); c.fill(); c.stroke() } }
    c.fillStyle = "rgba(0,0,0,.45)"; c.font = `700 ${11 * r}px system-ui,sans-serif`; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("S ↑", 6 * r, 5 * r);
  };
  const iv = setInterval(draw, 150); draw();
  return { el: cv, draw, stop() { clearInterval(iv); cv.remove(); st.remove() } };
}
