// v648 (Martin 29.12.: „v multiplayer umožni aj vyskúšať odpalisko, kedy môžu nezávislo odpaľovať, daj im vždy rozdielne farby loptičiek podľa toho, akú si predtým zvolili.
// Môžu hrať o to, kto trafí ďalej“): driving range na TV pre 1–4 hráčov. Každý má svoju podložku, postavu, palicu, smer aj loptičku a odpaľuje, kedy chce – nikto nečaká na rad.
// Fyzika je tá istá ako v hre: hra má jeden stav loptičky S, preto run(p, f) naň na chvíľu prepne stav hráča p (o.run v 3d/index.html), spraví krok a vráti ho späť.
// Mobil ↔ hráč rieši airconsole/tvbridge.js (window.__tvRange.list() = hráči, window.__rng = ovládanie a stav).
import { ballAt } from "./rangegame.js";

const BALLS_CT = 5, AIM = .85, SKEY = "fl.tvrng", esc = t => String(t).replace(/[<&]/g, c => c === "<" ? "&lt;" : "&amp;"), m0 = d => String(Math.round(d));

// pás stálej hrúbky na obrazovke (stopa letu, oblúk mierenia); body v súradniciach sveta
function ribbon(THREE, scene, color, max, px, opacity) {
  const P = new Float32Array(max * 6), g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < max - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 6; m.userData.noSig = 1; scene.add(m);
  const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), s = new THREE.Vector3();
  const put = (i, cam) => { const q = L[i], h = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)]; a.subVectors(n, h); b.subVectors(q, cam.position); const w = b.length() * px; s.crossVectors(a, b); const l = s.length(); if (l > 1e-9) s.multiplyScalar(w / l); else s.set(w, 0, 0);
    P[i * 6] = q.x + s.x; P[i * 6 + 1] = q.y + s.y; P[i * 6 + 2] = q.z + s.z; P[i * 6 + 3] = q.x - s.x; P[i * 6 + 4] = q.y - s.y; P[i * 6 + 5] = q.z - s.z };
  const flush = () => { g.attributes.position.needsUpdate = true; g.setDrawRange(0, Math.max(0, L.length - 1) * 6) };
  return { m, clear() { L.length = 0; flush() }, add(v, cam) { if (L.length >= max) return; L.push(v); put(L.length - 1, cam); if (L.length > 1) put(L.length - 2, cam); flush() },
    set(A, cam) { L.length = 0; for (let i = 0; i < A.length && i < max; i++) L.push(A[i]); this.redo(cam) }, redo(cam) { for (let i = 0; i < L.length; i++) put(i, cam); flush() }, free() { scene.remove(m); g.dispose(); m.material.dispose() } };
}

// o = {THREE, scene, camera, S, CLUBS, ball, bShadow, R, BR (skutočný polomer / polomer siete), lie, mats [[x,y]…], g, run, shot, step, arc, golfer(who), peg(), pegH, RGG, fx(dt), hide(), busyBasket}
export function makeMulti(o) {
  const { THREE, scene, camera, g } = o, V = (x, y, z) => new THREE.Vector3(x, z, -y), PS = [], N = o.CLUBS.filter(c => c.a).length, POOL = { m: [], f: [] };
  const base = { ...o.S }; let ct = null, ctN = 0, win = null, best = 0, ST = {}; try { ST = JSON.parse(sessionStorage.getItem(SKEY) || "null") || {} } catch (e) { }
  const keep = () => { for (const p of PS) ST[p.cid] = { b: p.b, k: p.k, l: p.l, n: p.n }; try { sessionStorage.setItem(SKEY, JSON.stringify(ST)) } catch (e) { } };

  // ---------- obrazovka ----------
  const css = document.createElement("style"); css.textContent = `body.rmp #top,body.rmp #tees,body.rmp #p-map,body.rmp #p-msg,body.rmp #p-club,body.rmp #p-tgt,body.rmp #p-shot,body.rmp #p-hit,body.rmp #p-carr,body.rmp #p-rs,body.rmp #p-v,body.rmp #cmap,body.rmp [id^="p-"]{display:none!important}
#rmp{position:fixed;inset:0;z-index:20;pointer-events:none;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:clamp(11px,1.35vw,24px);color:#fff}
#rmp .tg,#rmp .dt,#rmp .ch{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform}
#rmp .tg{border-radius:.6em;padding:.2em .6em;font-weight:800;font-size:1.05em;text-align:center;line-height:1.2;box-shadow:0 2px 8px rgba(0,0,0,.4)}#rmp .tg small{display:block;font-weight:600;font-size:.8em;opacity:.9}
#rmp .dt i{position:absolute;left:-.4em;top:-.4em;width:.8em;height:.8em;border-radius:50%;border:.14em solid #14211a;box-sizing:border-box}#rmp .dt b{position:absolute;left:.8em;top:-.75em;font-size:1em;text-shadow:0 0 4px #000,0 0 2px #000}
#rmp .ch{border-radius:.5em;padding:.15em .55em;font-weight:800;font-size:1.15em;box-shadow:0 2px 8px rgba(0,0,0,.45)}#rmp .ch::after{content:"";position:absolute;left:50%;top:100%;width:.14em;margin-left:-.07em;height:var(--h);background:inherit}
#rmp .bd{position:absolute;left:1em;top:1em;min-width:19em;background:#0f2a55;box-shadow:0 4px 18px rgba(0,0,0,.5);font-size:1.05em}#rmp .bd .t{background:#f4f2ea;color:#0f2a55;font:700 1.2em Georgia,"Times New Roman",serif;text-align:center;padding:.25em .8em}
#rmp .bd .s{text-align:center;font-weight:700;padding:.25em .8em;border-bottom:2px solid #f4f2ea}#rmp table{border-collapse:collapse;width:100%}#rmp td,#rmp th{padding:.22em .5em;border-top:1px solid #1e4380;white-space:nowrap;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}
#rmp th{font-size:.72em;font-weight:600;color:#b9c6df;border:0}#rmp td.n,#rmp th.n{text-align:left}#rmp td.n i{display:inline-block;width:.75em;height:.75em;border-radius:50%;border:.12em solid #fff;margin-right:.45em;vertical-align:-.05em;box-sizing:border-box}#rmp td.b b{display:inline-block;background:#fff;color:#0f2a55;padding:0 .4em;min-width:3em;text-align:center}
#rmp tr.l td.n{color:#ffc21a}#rmp tr.l td.b b{background:#ffc21a}#rmp td.p{letter-spacing:.12em}
#rmp canvas{position:absolute!important;left:auto!important;right:1em!important;top:1em!important;width:11em!important;height:23em!important;border-radius:.7em;box-shadow:0 3px 12px rgba(0,0,0,.4)}
#rmp .w{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(10,30,20,.92);border-radius:1em;padding:1em 2.2em;text-align:center;font-size:1.5em;font-weight:600}#rmp .w b{display:block;font-size:1.7em;font-weight:800;margin:.1em 0}#rmp .w[hidden]{display:none}`;
  document.head.appendChild(css); document.body.classList.add("rmp");
  const D = document.createElement("div"); D.id = "rmp"; D.innerHTML = `<div class="bd"></div><canvas></canvas><div class="w" hidden></div>`; document.body.appendChild(D);
  const BD = D.querySelector(".bd"), MC = D.querySelector("canvas"), WN = D.querySelector(".w"), el = (c, p) => { const e = document.createElement("div"); e.className = c; e.style.display = "none"; if (p) { e.style.background = p.c; e.style.color = p.lt ? "#14211a" : "#fff" } D.insertBefore(e, BD); return e };
  const pv = new THREE.Vector3(), at = (e, v, dx, dy, ok = true) => { pv.copy(v).project(camera); const s = ok && pv.z < 1 && Math.abs(pv.x) < 1.05 && Math.abs(pv.y) < 1.1; const d = s ? "" : "none"; if (e.style.display !== d) e.style.display = d; if (s) e.style.transform = `translate(${((pv.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - pv.y) / 2 * innerHeight).toFixed(1)}px) translate(${dx},${dy})` };

  // ---------- hráči ----------
  const fresh = p => { const [dx, dy] = ballAt(p.aim), x = p.mat[0] + dx, y = p.mat[1] + dy; return { ...base, x, y, z: g(x, y) + o.R, vx: 0, vy: 0, vz: 0, mode: "aim", tee: true, strokes: 0, prev: [x, y], club: p.club, aim: p.aim, tl: p.tl, lie: o.lie, man: 1, carry: 0, sink: 0, sinkF: 0, trk: 0, knk: 0 } };
  const carry = p => p.C[p.club], tgt = p => p.tl ? Math.min(p.tl, carry(p)) : carry(p);
  function add(q, mi) {
    const p = { cid: q.cid, mi, mat: o.mats[mi], aim: 0, tl: 0, club: 0, turn: 0, dist: 0, tT: 0, b: 0, k: "", l: null, n: 0, cb: 0, cn: 0, msg: "", hits: [], wait: 0, dirty: 1, aT: 0 }; Object.assign(p, ST[q.cid] || {});
    p.ball = o.ball.clone(); p.ball.material = o.ball.material.clone(); Object.assign(p.ball.material, { stencilWrite: false }); p.sh = o.bShadow.clone(); p.sh.material = o.bShadow.material.clone(); scene.add(p.ball, p.sh); p.peg = o.peg();
    best = Math.max(best, p.b); look(p, q); p.st = fresh(p); PS.push(p); PS.sort((a, b) => a.mi - b.mi); return p }
  function look(p, q) {   // farba loptičky, meno, postava – z profilu v mobile, môžu sa zmeniť aj počas hry
    const w = q.g === "f" ? "f" : "m", key = [q.c, q.n, w].join("|"); if (p.key === key) return; p.key = key; p.n0 = q.n; p.c = q.c; p.lt = q.lt; p.g = w; p.C = o.CLUBS.map(c => c.a ? Math.round((c.c0 ?? c.c) * (w === "f" ? .9 : 1)) : c.c);
    p.ball.material.color.set(q.b); for (const e of [p.tg, p.dt, p.ch]) if (e) e.remove(); p.tg = el("tg", p); p.dt = el("dt"); p.dt.innerHTML = `<i style="background:${p.c}"></i><b></b>`; p.ch = el("ch", p); p.chT = 0;
    for (const r of [p.tr, p.arc]) if (r) r.free(); p.tr = ribbon(THREE, scene, q.b, 420, .0021, .95); p.arc = ribbon(THREE, scene, q.b, 70, .0011, .6); if (p.ring) scene.remove(p.ring);
    p.ring = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: q.b, transparent: true, opacity: .9, depthWrite: false, depthTest: false, fog: false })); p.ring.renderOrder = 9; p.ring.userData.noSig = 1; scene.add(p.ring); p.dirty = 1;
    if (p.glf && p.glf.who !== w && !p.glf.busy) park(p); if (!p.glf) figure(p) }
  const park = p => { p.glf.hide(); POOL[p.glf.who].push(p.glf); p.glf = null };
  function figure(p) { const w = p.g; if (POOL[w].length) { p.glf = POOL[w].pop(); return } if (p.gl) return; p.gl = 1; o.golfer(w).then(f => { p.gl = 0; if (PS.includes(p) && p.g === w && !p.glf) p.glf = f; else { f.hide(); POOL[w].push(f) } if (PS.includes(p) && !p.glf) figure(p) }).catch(e => { console.warn(e); setTimeout(() => { p.gl = 0; if (PS.includes(p) && !p.glf) figure(p) }, 3000) }) }
  function drop(p) { keep(); PS.splice(PS.indexOf(p), 1); if (p.glf) park(p); scene.remove(p.ball, p.sh, p.ring); p.tr.free(); p.arc.free(); p.peg.up.visible = false; for (const e of [p.tg, p.dt, p.ch]) e.remove() }
  let camK = "";
  function sync() { const T = window.__tvRange, L = T ? T.list() : []; for (const p of [...PS]) if (!L.some(q => q.cid === p.cid)) drop(p);
    for (const q of L) { const p = PS.find(x => x.cid === q.cid); if (p) { look(p, q); p.on = q.on } else { const mi = o.order.find(i => i < o.mats.length && !PS.some(x => x.mi === i)); if (mi != null) add(q, mi).on = q.on } }
    if (ct && !ct.w) ctCheck() }

  // ---------- úder ----------
  const by = cid => PS.find(p => p.cid === cid);
  const ctOut = p => ct && !ct.w && p.cn >= BALLS_CT;
  function hit(p, pw, u) { if (p.st.mode !== "aim" || p.glf && p.glf.busy || ctOut(p)) return; p.st.mode = "swing"; p.ct = ct && !ct.w ? ct.id : 0; if (p.ct) p.cn++; p.turn = p.dist = 0;
    const go = () => { if (p.st.mode !== "swing") return; p.msg = ""; o.run(p, S => { S.mode = "aim"; o.shot(pw, u) }); p.tr.clear(); p.tr.add(p.ball.position.clone(), camera); p.chT = 0; p.fT = 0 }; if (p.glf) p.glf.hit(pw, go, 0); else go() }
  // koniec úderu (volá hra z run): d = dĺžka v m, alebo null + text (voda, mimo range, košík)
  function done(p, S, d, t) { S.mode = "wait"; S.wPend = 0; S.wDrop = null; S.vx = S.vy = S.vz = 0; p.wait = t && S.knk ? 3.2 : 1.9; let s = t || "";
    if (d != null) { p.l = d; p.n++; const top = best, rec = d > p.b; if (rec) { p.b = d; p.k = o.CLUBS[S.club].n } if (d > best) best = d; if (p.ct && ct && ct.id === p.ct && d > p.cb) { p.cb = d; p.ck = o.CLUBS[S.club].n }
      s = (top && d > top ? "🏆 " : rec && p.n > 1 ? "⭐ " : "") + m0(d) + " m"; p.hits.push([S.x, S.y]); if (p.hits.length > 12) p.hits.shift(); keep() }
    if (d != null || S.knk) o.RGG.leave(S.x, S.y, p.ball.material.color); p.msg = d != null ? s + " · dolet " + m0(S.carry || d) + " m" : s; p.ch.textContent = p.n0 + " · " + s; p.chP = V(S.x, S.y, g(S.x, S.y)); p.chT = 6; p.knk = S.knk; if (ct && !ct.w) ctCheck() }
  const cur = () => o.ctx();
  const api = {
    stop() { const p = cur(), S = o.S; done(p, S, S.knk ? null : Math.hypot(S.x - S.prev[0], S.y - S.prev[1]), S.knk ? "Trafil košík! 🧺💥" : "") },
    end(t) { done(cur(), o.S, null, String(t || "").replace(" – neráta sa", "")) },
    update, players: PS, get contest() { return ct }
  };

  // ---------- súťaž: každý BALLS_CT loptičiek, vyhráva najdlhší úder ----------
  function contest(on) { if (!on) { ct = null; win = null; return } ct = { id: ++ctN, t: 0, w: null }; win = null; for (const p of PS) { p.cb = 0; p.cn = 0; p.ck = "" } }
  function ctCheck() { const A = PS.filter(p => p.on !== false || p.cn); if (!A.some(p => p.cn)) return; if (A.some(p => p.on !== false && p.cn < BALLS_CT) || PS.some(p => p.ct === ct.id && /^(swing|fly|roll|sink|plug)$/.test(p.st.mode))) return;
    const b = Math.max(...A.map(p => p.cb)), W = b > 0 ? A.filter(p => Math.round(p.cb) === Math.round(b)) : []; ct.w = W.map(p => p.cid); ct.t = 9; win = { t: !W.length ? "Nikto netrafil range" : W.length > 1 ? "Remíza: " + W.map(p => p.n0).join(" a ") : W[0].n0, d: b, k: W.length === 1 ? W[0].ck : "" } }

  // ---------- pre mobily ----------
  window.__rng = {
    pull(c, v) { const p = by(c); if (p) p.pl = v >= 0 && !ctOut(p) ? [Math.min(1.1, +v), performance.now()] : null },   // postava naprahuje spolu s prstom na mobile
    turn(c, v) { const p = by(c); if (p) p.turn = +v || 0 }, dist(c, v) { const p = by(c); if (p) p.dist = +v || 0 },
    club(c, v) { const p = by(c); if (!p || p.st.mode !== "aim") return; p.club = (p.club + (v > 0 ? 1 : -1) + N) % N; p.tl = 0; p.st = fresh(p); p.dirty = 1 },
    shot(c, pw, u) { const p = by(c); if (p) hit(p, Math.max(.03, Math.min(1.1, +pw || 0)), Math.max(-1, Math.min(1, +u || 0))) }, contest,
    get ct() { return ct ? { n: BALLS_CT, w: ct.w ? win : null } : null },
    st(c) { const p = by(c); if (!p) return null; const m = p.st.mode, out = ctOut(p); return { mode: m === "aim" && out ? "ctw" : m, club: o.CLUBS[p.club].n, full: true, carry: carry(p), q: Math.round(tgt(p) / carry(p) * 1000) / 1000, msg: p.msg, b: Math.round(p.b), k: p.k, l: p.l == null ? null : Math.round(p.l), cl: ct ? Math.max(0, BALLS_CT - p.cn) : null } },
    rows: () => rows().map(p => ({ c: p.c, n: p.n0, cid: p.cid, b: Math.round(ct ? p.cb : p.b), l: p.l == null ? null : Math.round(p.l), s: ct ? p.cn + "/" + BALLS_CT : p.n }))
  };
  const rows = () => [...PS].sort((a, b) => ct ? b.cb - a.cb : b.b - a.b);
  let bdH = "";
  function board() { const R = rows(), v = p => ct ? p.cb : p.b, H = `<div class="t">Driving range</div><div class="s">${ct ? "🏆 Súťaž o najdlhší úder" : "Najdlhší úder"}</div><table><tr><th class="n"></th><th>najdlhší</th><th>${ct ? "loptičky" : "posledný"}</th></tr>` +
      R.map((p, i) => `<tr class="${!i && v(p) && R.length > 1 ? "l" : ""}"><td class="n"><i style="background:${p.c}"></i>${esc(p.n0)}</td><td class="b"><b>${v(p) ? m0(v(p)) + " m" : "–"}</b></td><td${ct ? ' class="p"' : ""}>${ct ? "●".repeat(BALLS_CT - p.cn) + "○".repeat(p.cn) : p.l == null ? "–" : m0(p.l) + " m"}</td></tr>`).join("") + "</table>"; if (H !== bdH) BD.innerHTML = bdH = H;
    const w = win && ct && ct.w ? `🏆 Súťaž o najdlhší úder<b>${esc(win.t)}</b>${win.d ? m0(win.d) + " m" + (win.k ? " · " + win.k : "") : ""}` : ""; WN.hidden = !w; if (w && WN._h !== w) WN.innerHTML = WN._h = w }
  // pohľad zhora: kam dopadli loptičky (čiary po 50 m)
  function map() { const w = MC.clientWidth, h = MC.clientHeight; if (!w) return; const k = Math.min(2, devicePixelRatio || 1); if (MC.width !== Math.round(w * k)) { MC.width = Math.round(w * k); MC.height = Math.round(h * k) } const x = MC.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = "#3f7d3a"; x.fillRect(0, 0, w, h);
    let mx = 250; for (const p of PS) for (const q of p.hits) mx = Math.max(mx, q[1] + 15); const s = (h - 22) / mx, X = v => w / 2 + (v - cx) * s, Y = v => h - 12 - v * s; x.font = "600 " + Math.round(h * .032) + "px system-ui"; x.textAlign = "left"; x.lineWidth = 1;
    for (let d = 50; d < mx; d += 50) { x.strokeStyle = "rgba(255,255,255,.45)"; x.beginPath(); x.arc(X(cx), Y(0), d * s, -Math.PI * .85, -Math.PI * .15); x.stroke(); x.fillStyle = "rgba(255,255,255,.9)"; x.fillText(d, 5, Y(d) + 12) }
    const dot = (p, a, b, r, e) => { x.fillStyle = p.c; x.strokeStyle = "#14211a"; x.globalAlpha = e; x.beginPath(); x.arc(X(a), Y(b), r, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1 }, r = Math.max(3, h * .011);
    for (const p of PS) { p.hits.forEach((q, i) => dot(p, q[0], q[1], r, i === p.hits.length - 1 ? 1 : .55)); if (/fly|roll/.test(p.st.mode)) dot(p, p.st.x, p.st.y, r * 1.3, 1); else dot(p, p.mat[0], p.mat[1], r * .8, 1) } }

  // ---------- kamera: za podložkami, v zábere sú všetci hráči ----------
  let cx = 0; const cP = new THREE.Vector3(), cT = new THREE.Vector3(), gP = new THREE.Vector3(), gT = new THREE.Vector3(); let camT = 0;
  function cam(dt) { const L = PS.length ? PS.map(p => p.mat) : [o.mats[0]], xs = L.map(m => m[0]), a = Math.min(...xs), b = Math.max(...xs), ym = L.reduce((s, m) => s + m[1], 0) / L.length, key = [a, b, camera.aspect.toFixed(3)].join(), first = !camK; let mv = false;
    if (key !== camK) { camK = key; cx = (a + b) / 2; const hf = Math.tan(27.5 * Math.PI / 180) * camera.aspect, bk = Math.max(7, ((b - a) / 2 + 2) / hf + 1.5), y0 = Math.min(...L.map(m => m[1])) - bk, z = g(cx, ym) + 3.1; gP.copy(V(cx - .5, y0, Math.max(z, g(cx, y0) + 2))); gT.copy(V(cx - .5, ym + 30, g(cx, ym) + 2.6)); camT = first ? 0 : 1.6; if (first) { cP.copy(gP); cT.copy(gT) } mv = true }
    if (camT > 0) { camT -= dt; const k = camT <= 0 ? 1 : 1 - Math.exp(-dt * 4); cP.lerp(gP, k); cT.lerp(gT, k); mv = true }
    camera.position.copy(cP); camera.up.set(0, 1, 0); camera.lookAt(cT); if (camera.fov !== 55 || camera.near !== .5) { camera.fov = 55; camera.near = .5; camera.updateProjectionMatrix() } camera.updateMatrixWorld(); return mv }

  // ---------- snímok ----------
  let sT = 0, uT = 0, fr = 0; const gs = {};
  function update(dt) {
    if ((sT -= dt) <= 0) { sT = .4; sync() } fr++; o.hide(); o.fx(dt); if (ct && ct.w && (ct.t -= dt) <= 0) contest(false);
    const mv = cam(dt);
    PS.forEach((p, i) => { let s = p.st;
      if (s.mode === "aim") {
        if (p.turn) { p.tT += dt; p.aim = Math.max(-AIM, Math.min(AIM, p.aim + p.turn * dt * Math.min(.8, .12 + p.tT * .5))); s.aim = p.aim; p.dirty = 1 } else p.tT = 0;
        if (p.dist) { const L = tgt(p), n = Math.max(10, Math.min(carry(p), L + p.dist * Math.max(6, L * .15) * dt)); p.tl = n >= carry(p) - .5 ? 0 : n; s.tl = p.tl; p.dirty = 1 }
        if (p.dirty && ((fr + i) % 3 === 0 || !p.turn && !p.dist)) { p.dirty = 0; const [dx, dy] = ballAt(p.aim); s.x = p.mat[0] + dx; s.y = p.mat[1] + dy; s.z = g(s.x, s.y) + o.R; s.prev = [s.x, s.y]; o.run(p, () => { const A = o.arc(tgt(p)); p.arc.set(A.map(q => V(q[0], q[1], q[2])), camera); const e = A[A.length - 1]; p.ring.position.copy(V(e[0], e[1], g(e[0], e[1]) + .1)) }) }
        o.RGG.room(s.x, s.y) }
      else if (/^(fly|roll|sink|plug|drop)$/.test(s.mode)) { p.fT += dt; o.run(p, S => { for (let k = 0; k < 4 && S.mode !== "wait"; k++) o.step(dt / 4); if (S.mode !== "wait" && (p.fT > 30 || S.mode === "drop" || S.mode === "in")) { if (S.mode === "fly") S.z = g(S.x, S.y) + o.R; done(p, S, Math.hypot(S.x - S.prev[0], S.y - S.prev[1])) } }); s = p.st;
        if (s.mode === "fly" || s.mode === "roll") p.tr.add(V(s.x, s.y, s.z), camera) }
      else if (s.mode === "wait" && (p.wait -= dt) <= 0) { if (p.knk) { p.knk = 0; o.RGG.fix() } p.st = s = fresh(p); p.dirty = 1; p.msg = "" }
      if (mv) { p.tr.redo(camera); p.arc.redo(camera) }
      const aim = s.mode === "aim" && !ctOut(p), pg = s.mode === "aim" || s.mode === "swing" ? o.pegH(p.club) : 0, d = camera.position.distanceTo(p.ball.position), sc = o.BR * Math.min(2.2, Math.max(1, d / 5)), rb = .11 * sc;
      p.ball.visible = p.sh.visible = s.mode !== "wait"; p.ball.scale.setScalar(sc); p.ball.position.set(s.x, s.z - o.R + rb + pg - (s.sink || 0) - (s.sinkF || 0) * 2 * rb, -s.y); { const gz = g(s.x, s.y), h = Math.max(0, p.ball.position.y - rb - gz); p.sh.position.set(s.x, gz + .004, -s.y); const q = rb * (2.9 + h * .25); p.sh.scale.set(q, 1, q); p.sh.material.opacity = Math.max(0, 1 - h / 12) }
      p.peg.set(s.x, s.y, pg, sc / o.BR); p.peg.tick(dt); p.arc.m.visible = p.ring.visible = aim; p.ring.scale.setScalar(Math.max(.6, camera.position.distanceTo(p.ring.position) / 70)); p.tr.m.material.opacity = s.mode === "fly" || s.mode === "roll" || s.mode === "sink" ? .95 : Math.max(0, Math.min(.95, p.chT / 5));
      if (p.glf) { gs.x = p.mat[0] + ballAt(p.aim)[0]; gs.y = p.mat[1] + ballAt(p.aim)[1]; gs.aim = p.aim; gs.mode = s.mode; gs.clip = "svih"; gs.club = o.CLUBS[p.club].k; gs.peg = pg; gs.pull = s.mode === "aim" && p.pl && performance.now() - p.pl[1] < 1500 ? p.pl[0] : null; gs.fp = 0; p.glf.tick(dt, gs); if (p.glf.who !== p.g && s.mode === "aim" && !p.glf.busy) { park(p); figure(p) } }
      // menovka nad hráčom, bod na letiacej loptičke, dĺžka v mieste dopadu
      const tx = `${esc(p.n0)}<small>${ctOut(p) ? "odpálené ✓" : o.CLUBS[p.club].n + " · " + m0(tgt(p)) + " m"}</small>`; if (p.tx !== tx || !p.tg.innerHTML) p.tg.innerHTML = p.tx = tx; at(p.tg, V(p.mat[0] - .55, p.mat[1], g(p.mat[0], p.mat[1]) + 2.05), "-50%", "-100%");
      const fl = s.mode === "fly" || s.mode === "roll"; if (fl) p.dt.lastChild.textContent = m0(Math.hypot(s.x - s.prev[0], s.y - s.prev[1])) + " m"; at(p.dt, p.ball.position, "0", "0", fl);
      if (p.chT > 0) p.chT -= dt; p.ch.style.setProperty("--h", (.5 + i * 1.6) + "em"); if (p.chP) at(p.ch, p.chP, "-50%", `calc(-100% - ${.5 + i * 1.6}em)`, p.chT > 0) });
    if ((uT -= dt) <= 0) { uT = .15; board(); map() } }
  sync(); return api;
}
