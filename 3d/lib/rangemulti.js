// v649 (Martin 29.12.: „v multiplayer umožni aj vyskúšať odpalisko, kedy môžu nezávislo odpaľovať, daj im vždy rozdielne farby loptičiek podľa toho, akú si predtým zvolili.
// Môžu hrať o to, kto trafí ďalej“): driving range na TV pre 1–4 hráčov. Každý má svoju podložku, postavu, palicu, smer aj loptičku a odpaľuje, kedy chce – nikto nečaká na rad.
// Fyzika je tá istá ako v hre: hra má jeden stav loptičky S, preto run(p, f) naň na chvíľu prepne stav hráča p (o.run v 3d/index.html), spraví krok a vráti ho späť.
// v654 (Martin 29.12.: „obrazovky sa rozdvoja a každému sa zobrazí dopadajúca loptička, tú obrazovku vpravo hore odstráň“): každý hráč má vlastné okno (ako pri vozíkoch, lib/splitlay.js):
// za podložkou vidno jeho postavu a nápriah, po údere kamera letí za jeho loptičkou až po dopad. Mapka dopadov je preč.
// v661 / v716: pri mierení ukazuje dopad len trojuholník vo farbe hráča a krátka šípka pri loptičke. Čiarkovaný oblúk letu je preč
// (Martin 30.12.: „zobrazila akoby dopadová línia, to daj preč – veď sme ešte nič neodrazili“). Čiara vo farbe loptičky = len skutočná stopa letu.
// v657 (Martin 29.12.): mieriť sa dá dookola a loptička sa odrazí aj od hráčov (lib/bonk.js)
// v712 (Martin 30.12.: „hra kto trafí bližšie k jamke s troma loptičkami“): druhá súťaž (ct.h) – dočasná jamka na náhodnom mieste (lib/rangepin.js, o.hole), každý BALLS_H loptičky.
// Mobil ↔ hráč rieši airconsole/tvbridge.js (window.__tvRange.list() = hráči, window.__rng = ovládanie a stav).
import { ballAt } from "./rangegame.js";
import { rects, divider, render } from "./splitlay.js";
import { strike, makeReact } from "./bonk.js";
import { makeWait } from "./impatient.js";
import { party, banner, confetti, CHEER_T } from "./cheer.js";

const BALLS_CT = 3, BALLS_H = 3, MEADOW = 1.05, SKEY = "fl.tvrng", esc = t => String(t).replace(/[<&]/g, c => c === "<" ? "&lt;" : "&amp;"), m0 = d => String(Math.round(d)), fd = d => d === 0 ? "v jamke!" : d.toFixed(d < 10 ? 2 : 1).replace(".", ",") + " m";

// pás stálej hrúbky na obrazovke (stopa letu, oblúk mierenia); body v súradniciach sveta
function ribbon(THREE, scene, color, max, px, opacity, dash) {
  const P = new Float32Array(max * 6), g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < max - 1; i += dash ? 2 : 1) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 6; m.userData.noSig = 1; scene.add(m);
  const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), s = new THREE.Vector3();
  const put = (i, cam) => { const q = L[i], h = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)]; a.subVectors(n, h); b.subVectors(q, cam.position); const w = b.length() * px; s.crossVectors(a, b); const l = s.length(); if (l > 1e-9) s.multiplyScalar(w / l); else s.set(w, 0, 0);
    P[i * 6] = q.x + s.x; P[i * 6 + 1] = q.y + s.y; P[i * 6 + 2] = q.z + s.z; P[i * 6 + 3] = q.x - s.x; P[i * 6 + 4] = q.y - s.y; P[i * 6 + 5] = q.z - s.z };
  const flush = () => { g.attributes.position.needsUpdate = true; g.setDrawRange(0, (dash ? L.length >> 1 : Math.max(0, L.length - 1)) * 6) };
  return { m, clear() { L.length = 0; flush() }, add(v, cam) { if (L.length >= max) return; L.push(v); put(L.length - 1, cam); if (L.length > 1) put(L.length - 2, cam); flush() },
    set(A, cam) { L.length = 0; for (let i = 0; i < A.length && i < max; i++) L.push(A[i]); this.redo(cam) }, redo(cam) { for (let i = 0; i < L.length; i++) put(i, cam); flush() }, free() { scene.remove(m); g.dispose(); m.material.dispose() } };
}

// o = {THREE, scene, camera, S, CLUBS, ball, bShadow, R, BR (skutočný polomer / polomer siete), lie, mats [[x,y]…], g, run, shot, step, arc, golfer(who), peg(), pegH, RGG, fx(dt), hide(), busyBasket}
export function makeMulti(o) {
  const { THREE, scene, camera, g } = o, V = (x, y, z) => new THREE.Vector3(x, z, -y), PS = [], N = o.CLUBS.filter(c => c.a).length, POOL = {}, pool = k => POOL[k] || (POOL[k] = []);
  const base = { ...o.S }; let ct = null, ctN = 0, win = null, best = 0, ST = {}; try { ST = JSON.parse(sessionStorage.getItem(SKEY) || "null") || {} } catch (e) { }
  const keep = () => { for (const p of PS) ST[p.cid] = { b: p.b, k: p.k, l: p.l, n: p.n }; try { sessionStorage.setItem(SKEY, JSON.stringify(ST)) } catch (e) { } };

  // ---------- obrazovka ----------
  const css = document.createElement("style"); css.textContent = `body.rmp #top,body.rmp #tees,body.rmp #p-map,body.rmp #p-msg,body.rmp #p-club,body.rmp #p-tgt,body.rmp #p-shot,body.rmp #p-hit,body.rmp #p-carr,body.rmp #p-rs,body.rmp #p-v,body.rmp #cmap,body.rmp [id^="p-"]{display:none!important}
#rmp{position:fixed;inset:0;z-index:30;pointer-events:none;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:clamp(11px,1.35vw,24px);color:#fff}
#rmp .tg{position:absolute;transform:translateX(-50%);white-space:nowrap;border-radius:.6em;padding:.25em .8em;font-weight:800;font-size:1.15em;text-align:center;line-height:1.25;box-shadow:0 2px 8px rgba(0,0,0,.4)}#rmp .tg small{display:block;font-weight:600;font-size:.78em;opacity:.9}
#rmp .dt{position:absolute;transform:translateX(-50%);white-space:nowrap;font-weight:800;font-size:2.1em;text-shadow:0 0 6px #000,0 0 3px #000;text-align:center}#rmp .rg{position:absolute;left:0;top:0;width:1.1em;height:1.1em;margin:-.55em;border-radius:50%;border:2px solid;box-sizing:border-box;opacity:.75}#rmp .mk{position:absolute;left:0;top:0;width:1.3em;height:1.05em;margin:-1.35em 0 0 -.65em;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 1px 2px #000)}#rmp .mk::before{content:"";position:absolute;inset:0;background:currentColor;clip-path:polygon(0 0,100% 0,50% 100%)}#rmp .dt small{display:block;font-size:.5em;font-weight:700}
#rmp .fl{position:absolute;left:0;top:0;white-space:nowrap}#rmp .fl b{position:absolute;transform:translate(-50%,-190%);background:rgba(10,30,20,.82);border-radius:.5em;padding:.15em .55em;font-size:1.05em;font-weight:800}
#rmp .bd{position:absolute;left:1em;top:1em;min-width:19em;background:#0f2a55;box-shadow:0 4px 18px rgba(0,0,0,.5);font-size:1.05em}#rmp .bd .t{background:#f4f2ea;color:#0f2a55;font:700 1.2em Georgia,"Times New Roman",serif;text-align:center;padding:.25em .8em}
#rmp .bd .s{text-align:center;font-weight:700;padding:.25em .8em;border-bottom:2px solid #f4f2ea}#rmp table{border-collapse:collapse;width:100%}#rmp td,#rmp th{padding:.22em .5em;border-top:1px solid #1e4380;white-space:nowrap;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}
#rmp th{font-size:.72em;font-weight:600;color:#b9c6df;border:0}#rmp td.n,#rmp th.n{text-align:left}#rmp td.n i{display:inline-block;width:.75em;height:.75em;border-radius:50%;border:.12em solid #fff;margin-right:.45em;vertical-align:-.05em;box-sizing:border-box}#rmp td.b b{display:inline-block;background:#fff;color:#0f2a55;padding:0 .4em;min-width:3em;text-align:center}
#rmp tr.l td.n{color:#ffc21a}#rmp tr.l td.b b{background:#ffc21a}#rmp td.p{letter-spacing:.12em}
#rmp.n2 .bd{left:50%;top:auto;bottom:1em;transform:translateX(-50%);font-size:.95em}#rmp.n3 .bd{left:75%;top:75%;transform:translate(-50%,-50%)}#rmp.n4 .bd{left:50%;top:50%;transform:translate(-50%,-50%);font-size:.8em}
#rmp .w{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(10,30,20,.92);border-radius:1em;padding:1em 2.2em;text-align:center;font-size:1.5em;font-weight:600}#rmp .w b{display:block;font-size:1.7em;font-weight:800;margin:.1em 0}#rmp .w small{display:block;margin-top:.7em;font-size:.75em;opacity:.85}#rmp .w[hidden]{display:none}#rmp.ch>*{display:none!important}`;
  document.head.appendChild(css); document.body.classList.add("rmp");
  const D = document.createElement("div"); D.id = "rmp"; D.innerHTML = `<div class="bd"></div><div class="w" hidden></div>`; document.body.appendChild(D);
  const BD = D.querySelector(".bd"), WN = D.querySelector(".w"), el = (c, p) => { const e = document.createElement("div"); e.className = c; if (p) { e.style.background = p.c; e.style.color = p.lt ? "#14211a" : "#fff" } D.insertBefore(e, BD); return e };

  // ---------- hráči ----------
  const fresh = p => { const [dx, dy] = ballAt(p.aim), x = p.mat[0] + dx, y = p.mat[1] + dy; return { ...base, x, y, z: g(x, y) + o.R, vx: 0, vy: 0, vz: 0, mode: "aim", tee: true, strokes: 0, prev: [x, y], club: p.club, aim: p.aim, tl: p.tl, lie: o.lie, man: 1, carry: 0, sink: 0, sinkF: 0, trk: 0, knk: 0 } };
  const carry = p => p.C[p.club], tgt = p => p.tl ? Math.min(p.tl, carry(p)) : carry(p);
  function add(q, mi) {
    const p = { cid: q.cid, mi, mat: o.mats[mi], aim: 0, tl: 0, club: 0, turn: 0, dist: 0, tT: 0, b: 0, k: "", l: null, n: 0, cb: 0, cn: 0, msg: "", wait: 0, dirty: 1, aT: 0 }; Object.assign(p, ST[q.cid] || {});
    p.ball = o.ball.clone(); p.ball.material = o.ball.material.clone(); Object.assign(p.ball.material, { stencilWrite: false }); p.sh = o.bShadow.clone(); p.sh.material = o.bShadow.material.clone(); scene.add(p.ball, p.sh); p.peg = o.peg(); p.cam = camera.clone(); p.cP = V(0, 0, 0); p.cT = V(0, 0, 0); p.cO = p.cL = null; p.cS = 1;
    p.bk = o.RGG.basketFor({ at: p.mat, ball: p.ball, color: q.b, id: q.cid }); best = Math.max(best, p.b); look(p, q); p.st = fresh(p); PS.push(p);  return p }
  function look(p, q) {   // farba loptičky, meno, postava – z profilu v mobile, môžu sa zmeniť aj počas hry
    const w = q.g === "f" ? "f" : "m", lk = q.w || w, key = [q.c, q.n, lk].join("|"); if (p.key === key) return; p.key = key; p.n0 = q.n; p.c = q.c; p.lt = q.lt; p.g = w; p.w = lk; p.C = o.CLUBS.map(c => c.a ? Math.round((c.c0 ?? c.c) * (w === "f" ? .9 : 1)) : c.c);
    p.ball.material.color.set(q.b); p.bk.color(q.b); for (const e of [p.tg, p.dt, p.rg, p.mk, p.fl]) if (e) e.remove(); p.fl = el("fl"); p.fl.style.display = "none"; p.fx = ""; p.mk = el("mk"); p.mk.style.color = q.b; p.tg = el("tg", p); p.dt = el("dt"); p.rg = el("rg"); p.rg.style.borderColor = q.b; p.tx = p.dx = p.bx = "";
    if (p.tr) p.tr.free(); p.tr = ribbon(THREE, scene, q.b, 420, .003, .95); if (p.ring) scene.remove(p.ring, p.arw);
    p.ring = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: q.b, transparent: true, opacity: .9, depthWrite: false, depthTest: false, fog: false })); p.ring.renderOrder = 9; p.ring.userData.noSig = 1; scene.add(p.ring); p.dirty = 1;
    { const s = new THREE.Shape([[0, .3], [-.13, 0], [0, .07], [.13, 0]].map(v => new THREE.Vector2(...v))); p.arw = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: q.b, transparent: true, opacity: .85, depthWrite: false, fog: false, side: THREE.DoubleSide })); p.arw.renderOrder = 8; p.arw.userData.noSig = 1; scene.add(p.arw) }
    if (p.glf && p.glf.key !== lk && !p.glf.busy) park(p); if (!p.glf) figure(p) }
  const park = p => { calm(p); unwait(p); p.glf.hide(); pool(p.glf.key).push(p.glf); p.glf = null };
  function figure(p) { const w = p.w; if (pool(w).length) { p.glf = pool(w).pop(); return } if (p.gl) return; p.gl = 1; o.golfer(w).then(f => { p.gl = 0; if (PS.includes(p) && p.w === w && !p.glf) p.glf = f; else { f.hide(); pool(w).push(f) } if (PS.includes(p) && !p.glf) figure(p) }).catch(e => { console.warn(e); setTimeout(() => { p.gl = 0; if (PS.includes(p) && !p.glf) figure(p) }, 3000) }) }
  function drop(p) { keep(); PS.splice(PS.indexOf(p), 1); if (p.glf) park(p); p.bk.remove(); scene.remove(p.ball, p.sh, p.ring, p.arw); calm(p); p.tr.free(); p.peg.up.visible = false; for (const e of [p.tg, p.dt, p.rg, p.mk, p.fl]) e.remove() }
    function sync() { const T = window.__tvRange, L = T ? T.list() : []; for (const p of [...PS]) if (!L.some(q => q.cid === p.cid)) drop(p);
    for (const q of L) { const p = PS.find(x => x.cid === q.cid); if (p) { look(p, q); p.on = q.on; p.o = L.indexOf(q) } else { const mi = o.order.find(i => i < o.mats.length && !PS.some(x => x.mi === i)); if (mi != null) { const n = add(q, mi); n.on = q.on; n.o = L.indexOf(q); if (H() && !ct.w) toHole(n) } } }
    PS.sort((a, b) => a.o - b.o);
    if (ct && !ct.w) ctCheck() }

  // v695: kto v súťaži minul všetky loptičky a súper ešte hrá, netrpezlivo čaká (lib/impatient.js) – natočený k najbližšiemu súperovi, vo vlastnom okne ho vidno spredu
  const unwait = p => { if (p.wt) { calm(p); p.wt.dispose(); p.wt = null; p.cS = 1; p.glf.hide() } };
  function waiting(p, dt) { const s = p.st; if (!ctOut(p) || ct.w && !p.wt || s.mode !== "aim" || !p.glf || p.glf.busy || p.glf.key !== p.w) { unwait(p); return false }
    // v708: stále sleduje najbližšieho súpera, ktorý ešte hrá (telom aj hlavou)
    const f = p.glf.P.obj.position, dist = q => Math.abs(q.mat[0] - p.mat[0]), q = PS.filter(q => q !== p && q.on !== false && !q.wt).sort((a, b) => dist(a) - dist(b))[0] || PS.find(q => q !== p), e = q && q.glf ? q.glf.P.obj.position : null, near = q, dir = e ? [e.x - f.x, f.z - e.z] : q ? [q.mat[0] - p.mat[0], 0] : [1, 0]; const S = dir[0] < 0 ? -1 : 1;
    if (p.wt && near && near.cn !== p.wn) p.wt.calm(); p.wn = near ? near.cn : 0;   // súper práve odpálil → znova len sleduje
    if (!p.wt) { calm(p); p.wS = S; p.wt = makeWait(THREE, p.glf.G, p.glf.P, { at: [f.x, -f.z], dir, g, gv: o.gv, sun: o.sun(), i: PS.indexOf(p) }) } else { p.wt.look(...dir); p.wS += (S - p.wS) * (1 - Math.exp(-dt * 3)) }
    if (p.re) p.re.undo(); p.wt.tick(dt); if (p.re) p.re.pose(dt, true); p.glf.P.obj.visible = p.vis = true; p.wt.shadow(); if (p.re && !p.re.marks()) calm(p); return true }

  // ---------- úder ----------
  const by = cid => PS.find(p => p.cid === cid);
  const ctOut = p => ct && (ct.w ? !!(CH || win && win.d) : p.cn >= ct.n), H = () => ct && ct.h;
  function hit(p, pw, u) { if (p.st.mode !== "aim" || p.glf && p.glf.busy || ctOut(p) || ct && ct.pre) return; p.st.mode = "swing"; if (p.vw) { p.vw = 0; p.cS = 1 } p.ct = ct && !ct.w ? ct.id : 0; if (p.ct) p.cn++; p.turn = p.dist = 0;
    const go = () => { if (p.st.mode !== "swing") return; p.msg = ""; o.run(p, S => { S.mode = "aim"; o.shot(pw, u) }); p.bk.shot(); p.tr.clear(); p.tr.add(p.ball.position.clone(), p.cam); p.fT = 0; p.vic = null; p.hold = 0 }; if (p.glf) p.glf.hit(pw, go, 0); else go() }
  // koniec úderu (volá hra z run): d = dĺžka v m, alebo null + text (voda, mimo range, košík)
  function done(p, S, d, t, hd) { S.mode = "wait"; S.wPend = 0; S.wDrop = null; S.vx = S.vy = S.vz = 0; p.wait = t && S.knk ? 3.2 : 2.6; let s = t || "";
    if (d != null) { p.l = d; p.n++; const top = best, rec = d > p.b; if (rec) { p.b = d; p.k = o.CLUBS[S.club].n } if (d > best) best = d; if (p.ct && ct && ct.id === p.ct && d > p.cb) { p.cb = d; p.ck = o.CLUBS[S.club].n }
      s = (top && d > top ? "🏆 " : rec && p.n > 1 ? "⭐ " : "") + m0(d) + " m"; if (hd != null) { const b = p.cd == null || hd < p.cd; if (b) p.cd = hd; s = hd === 0 ? "🎉 V jamke!" : (b && p.cn > 1 ? "⭐ " : "") + fd(hd) } keep() }
    if (!p.inC && (d != null || S.knk || p.lay)) o.RGG.leave(S.x, S.y, p.ball.material.color); p.msg = hd != null ? hd === 0 ? "🎉 V jamke!" : fd(hd) + " od jamky" : d != null ? s + " · dolet " + m0(S.carry || d) + " m" : s; p.big = s; p.sm = hd ? "<small>od jamky</small>" : ""; p.knk = S.knk; if (ct && !ct.w) ctCheck() }
  const cur = () => o.ctx(), calm = p => { if (p.re) { p.re.dispose(); p.re = null } };
  // loptička hráča p letí okolo postáv: odraz a reakcia trafeného. Vlastná postava sa ráta až po chvíli (loptička odrazená späť)
  function bodies(p, S, ox, oy, oz) { if (S.mode !== "fly" && S.mode !== "roll") return; for (const q of PS) { if (!q.glf || !q.vis || q === p && p.fT < .4) continue; const h = strike(THREE, q.glf.P, S, ox, oy, oz, .03); if (!h) continue;
      if (h.v < 1.2) return; const me = q === p; if (window.SFX) try { SFX.knock(Math.min(12, h.v * .5)) } catch (e) { }
      if (!p.vic) { p.vic = q; p.hold = 1.5 } if (!q.re) { q.re = makeReact(THREE, scene, q.glf.P, h.z, p.mat, me, { G: q.glf.G, laid: !!q.wt }); if (!me) q.msg2 = ["💥 Zásah od: " + p.n0, performance.now() + 4000]; const T = window.__tvRange; if (T && T.vib) T.vib(q.cid, [90, 60, 90]) } return } }
  const api = {
    stop() { const p = cur(), S = o.S, X = S.x - S.prev[0], Y = S.y - S.prev[1], t = S.knk ? "Zásah do košíka 🧺💥" : p.vic ? (p.vic === p ? "Zásah do seba 😅" : "🎯 " + p.vic.n0 + "!") : Math.hypot(X, Y) > 3 && Math.abs(Math.atan2(X, Y)) > MEADOW ? "Mimo lúky – neráta sa" : ""; const h = H(); p.lay = 1; done(p, S, t ? null : Math.hypot(X, Y), t, h && !ct.w && p.ct === ct.id ? Math.max(.01, Math.hypot(S.x - h.x, S.y - h.y)) : null); p.lay = 0 },
    holed() { const p = cur(), S = o.S, h = H(); p.inC = 1; const z = S.z; done(p, S, Math.hypot(S.x - S.prev[0], S.y - S.prev[1]), "", h && !ct.w && p.ct === ct.id ? 0 : null); S.z = z; p.wait = 4 },
    end(t) { done(cur(), o.S, null, String(t || "").replace(" – neráta sa", "")) },
    update, players: PS, get contest() { return ct }
  };

  // ---------- súťaž: každý BALLS_CT loptičky, vyhráva najdlhší úder ----------
  // on = 2: kto bližšie k jamke – jamka vznikne na náhodnom mieste, každému sa vyberie palica a smer k nej, po súťaži zmizne a vrátia sa pôvodné palice
  // v733 (Martin 31.12.: „upozornenie na súťaž nechaj dlhšie, nechaj to na administrátora, nech odštartuje hru“): ct.pre = na TV svietia pravidlá a neodpaľuje sa, kým správca neťukne na ▶ Štart súťaže
  const begin = () => { if (ct && ct.pre) ct.pre = 0 };
  function contest(on) { const was = H(); ct = null; win = null; if (was) { o.hole(0); for (const p of PS) if (p.c0) { [p.club, p.aim] = p.c0; p.c0 = null; p.tl = 0; if (p.st.mode === "aim") p.st = fresh(p); p.dirty = 1 } } if (!on) return;
    const h = +on === 2 || Array.isArray(on) ? o.hole(on === 2 ? 1 : on) : null; if (+on === 2 && !h) return; ct = { id: ++ctN, t: 0, w: null, n: h ? BALLS_H : BALLS_CT, h, pre: 1 }; for (const p of PS) { p.cb = 0; p.cn = 0; p.ck = ""; p.cd = null; if (h) toHole(p) } }
  const hDist = p => Math.hypot(ct.h.x - p.mat[0], ct.h.y - p.mat[1]);
  function toHole(p) { p.c0 = [p.club, p.aim]; const d = hDist(p); let k = -1; for (let i = 0; i < N; i++) if (p.C[i] >= d && (k < 0 || p.C[i] < p.C[k])) k = i; p.club = Math.max(0, k); p.aim = Math.atan2(ct.h.x - p.mat[0], ct.h.y - p.mat[1]); p.tl = d; if (p.st.mode === "aim") p.st = fresh(p); p.dirty = 1 }
  function ctCheck() { if (ct.pre) return; const A = PS.filter(p => p.on !== false || p.cn); if (!A.some(p => p.cn)) return; if (A.some(p => p.on !== false && p.cn < ct.n) || PS.some(p => p.ct === ct.id && /^(swing|fly|roll|sink|plug|drop)$/.test(p.st.mode))) return;
    const cm = p => p.cd == null ? 1e9 : Math.round(p.cd * 100), b = ct.h ? Math.min(...A.map(cm)) : Math.max(...A.map(p => p.cb)), W = ct.h ? b < 1e9 ? A.filter(p => cm(p) === b) : [] : b > 0 ? A.filter(p => Math.round(p.cb) === Math.round(b)) : []; ct.w = W.map(p => p.cid); ct.t = W.length ? 30 : 9; win = { t: !W.length ? ct.h ? "Žiadny platný úder" : "Nikto netrafil range" : W.length > 1 ? "Remíza: " + W.map(p => p.n0).join(" a ") : W[0].n0, d: b, ds: !W.length ? "" : ct.h ? fd(W[0].cd) : m0(b) + " m", k: W.length === 1 && !ct.h ? W[0].ck : "", tok: 0 }; if (W.length && A.length > 1 && window.__tvRange && window.__tvRange.won) win.tok = window.__tvRange.won(ct.w);   // v694: tokeny aj za súťaž (sám proti sebe nie), v697: víťaz 2, remíza každý 1
    if (W.length) cheer(W) }
  // v676 (Martin 30.12.: „rovnako aj na driving range pri súťaži 5 loptičiek“): víťaz oslavuje na lúke pred podložkami (tvárou k nim, slnko mu svieti do tváre), na celej TV; potom sa vrátia okná hráčov
  const CN = () => ct && ct.h ? "Súťaž kto bližšie k jamke" : "Súťaž o najdlhší úder"; let CH = null;
  function cheer(W) { const me = ct, m = W[0].mat, w = { ...win }; setTimeout(() => { if (ct !== me) return; party(THREE, { scene, looks: W.map(p => p.w), at: [m[0], m[1] + 4.6], dir: [0, -1], g, gv: o.gv, sun: o.sun(), lo: o.lo }).then(P => { if (ct !== me) { P.dispose(); return }
      CH = { me, P, cam: camera.clone(), t: CHEER_T + .6, b: banner((W.length > 1 ? "🤝 " : "🏆 ") + CN() + (W.length > 1 ? " · remíza" : " vyhráva"), W.map(p => p.n0).join(" a "), w.ds + (w.k ? " · " + w.k : "") + (w.tok ? " · 🎟️ " + (w.tok > 1 ? "+2 tokeny" : "každý +1 token") : ""), W[0].c, W.length > 1) }; D.classList.add("ch"); divider(1); if (!o.lo) confetti(6); if (window.__g) window.__ch = CH }).catch(e => { console.warn(e); if (ct === me) ct.t = 6 }) }, 1700) }
  function cheerTick(dt) { CH.P.tick(dt); for (const q of PS) { q.ring.visible = q.arw.visible = q.tr.m.visible = false; if (q.glf) q.glf.P.obj.visible = !(ct && ct.w && ct.w.includes(q.cid)) && q.vis } if ((CH.t -= dt) <= 0 || ct !== CH.me) { const me = CH.me; CH.P.dispose(); CH.b.remove(); CH = null; D.classList.remove("ch"); rK = ""; if (ct === me) contest(false) } }

  // ---------- pre mobily ----------
  window.__rng = {
    pull(c, v) { const p = by(c); if (p) p.pl = v == null ? [.9, performance.now() + 6000] : v >= 0 && !ctOut(p) ? [Math.min(1.1, +v), performance.now()] : null },   // postava naprahuje spolu s prstom na mobile; bez sily = mobil so staršou stránkou (pred v647), pošle len začiatok ťahu
    turn(c, v) { const p = by(c); if (p) p.turn = +v || 0 }, dist(c, v) { const p = by(c); if (p) p.dist = +v || 0 },
    zoom(c) { const p = by(c); if (p && p.st.mode === "aim" && !ctOut(p)) p.vw = ((p.vw || 0) + 1) % 3 },   // v717: 0 za hráčom, 1 na jamku / dopad, 2 zhora
    club(c, v) { const p = by(c); if (!p || p.st.mode !== "aim") return; p.club = (p.club + (v > 0 ? 1 : -1) + N) % N; p.tl = 0; p.st = fresh(p); p.dirty = 1 },
    shot(c, pw, u) { const p = by(c); if (p) hit(p, Math.max(.03, Math.min(1.1, +pw || 0)), Math.max(-1, Math.min(1, +u || 0))) }, contest, begin,
    get ct() { return ct ? { n: ct.n, h: ct.h ? 1 : 0, pre: ct.pre ? 1 : 0, w: ct.w ? win : null } : null },
    st(c) { const p = by(c); if (!p) return null; const m = p.st.mode, out = ctOut(p); return { mode: CH ? "chw" : m === "aim" && ct && ct.pre ? "ctp" : m === "aim" && out ? "ctw" : m, club: o.CLUBS[p.club].n, full: true, carry: carry(p), q: Math.round(tgt(p) / carry(p) * 1000) / 1000, msg: p.msg2 && performance.now() < p.msg2[1] ? p.msg2[0] : p.msg, b: Math.round(p.b), k: p.k, l: p.l == null ? null : Math.round(p.l), cl: ct ? Math.max(0, ct.n - p.cn) : null, hd: H() ? Math.round(hDist(p)) : null } },
    rows: () => rows().map(p => ({ c: p.c, n: p.n0, cid: p.cid, b: H() ? p.cd == null ? 0 : 1 : Math.round(ct ? p.cb : p.b), bs: H() && p.cd != null ? fd(p.cd) : "", l: p.l == null ? null : Math.round(p.l), s: ct ? p.cn + "/" + ct.n : p.n }))
  };
  const rows = () => [...PS].sort((a, b) => H() ? (a.cd ?? 1e9) - (b.cd ?? 1e9) : ct ? b.cb - a.cb : b.b - a.b);
  let bdH = "";
  function board() { const R = rows(), tk = R.length > 1 && window.__tvRange && window.__tvRange.tok, v = p => ct ? ct.h ? p.cd != null : p.cb : p.b, HT = `<div class="t">Driving range</div><div class="s">${ct ? ct.h ? "🎯 Kto bližšie k jamke" : "🏆 Súťaž o najdlhší úder" : "Najdlhší úder"}</div><table><tr><th class="n"></th><th>${H() ? "najbližšie" : "najdlhší"}</th><th>${ct ? "loptičky" : "posledný"}</th>${tk ? "<th>🎟️</th>" : ""}</tr>` +
      R.map((p, i) => `<tr class="${!i && v(p) && R.length > 1 ? "l" : ""}"><td class="n"><i style="background:${p.c}"></i>${esc(p.n0)}</td><td class="b"><b>${v(p) ? H() ? fd(p.cd) : m0(v(p)) + " m" : "–"}</b></td><td${ct ? ' class="p"' : ""}>${ct ? "●".repeat(Math.max(0, ct.n - p.cn)) + "○".repeat(p.cn) : p.l == null ? "–" : m0(p.l) + " m"}</td>${tk ? "<td>" + tk(p.cid) + "</td>" : ""}</tr>`).join("") + "</table>"; if (HT !== bdH) BD.innerHTML = bdH = HT;
    const adm = window.__tvRange && window.__tvRange.adm ? window.__tvRange.adm() : "", w = ct && ct.pre ? `${ct.h ? "🎯" : "🏆"} Súťaž<b>${ct.h ? "Kto trafí bližšie k jamke" : "Kto trafí najďalej"}</b>Každý má ${ct.n} loptičky, ráta sa najlepšia.<small>Začneme, keď ${adm ? "správca " + esc(adm) : "správca"} ťukne na ▶ Štart</small>` : win && ct && ct.w ? `${ct.h ? "🎯" : "🏆"} ${CN()}<b>${esc(win.t)}</b>${win.ds ? win.ds + (win.k ? " · " + win.k : "") : ""}` : ""; WN.hidden = !w; if (w && WN._h !== w) WN.innerHTML = WN._h = w }

  // ---------- kamera hráča: za podložkou (nápriah), po údere ~0,45 s stojí (došvih) a potom letí za loptičkou až po dopad – ako pri hre jedného hráča ----------
  const cv = new THREE.Vector3(), B = new THREE.Vector3();
  function cam(p, dt) { const s = p.st, dx = Math.sin(p.aim), dy = Math.cos(p.aim), c = p.cam; let nr = .5, fv = 55;
    if (p.wt) { const f = p.glf.P.obj.position, x = f.x + p.wS * 1.5, y = -f.z + 3.2; p.cO = null; p.cP.copy(V(x, y, Math.max(f.y + 1.5, g(x, y) + .8))); p.cT.copy(f); p.cT.x += p.wS * .1; p.cT.y += 1.02; fv = 42; nr = .3; p.cS = 1 } else
    // v717 (Martin 30.12.: „nefunguje tam zoom, resp. prepínanie kamery, to tam pridaj“): pohľad na cieľ (pri súťaži k jamke vidno dopad aj jamku) a zhora
    if (p.vw && s.mode === "aim") { p.cO = null; const h = H(), k = p.cS ? 1 : 1 - Math.exp(-dt * 5), R = p.ring.position; p.cS = 0; let x = R.x, y = -R.z, w = 0; if (h) { const e = Math.hypot(h.x - x, h.y - y), q = e < 60 ? .5 : 0; x += (h.x - x) * q; y += (h.y - y) * q; w = e * q * 2 }
      if (p.vw === 1) { const b = 13 + w * .75, X = x - dx * b, Y = y - dy * b, z = g(x, y); p.cP.lerp(cv.copy(V(X, Y, Math.max(z + 5 + w * .35, g(X, Y) + 2.5))), k); p.cT.lerp(cv.copy(V(x, y, z + .8)), k) }
      else { const tx = h && Math.hypot(h.x - p.mat[0], h.y - p.mat[1]) > tgt(p) ? [h.x, h.y] : [R.x, -R.z], mx = (tx[0] + p.mat[0]) / 2, my = (tx[1] + p.mat[1]) / 2, L = Math.hypot(tx[0] - p.mat[0], tx[1] - p.mat[1]) + 14, z = L * 1.3, zz = g(mx, my); p.cP.lerp(cv.copy(V(mx - dx * z * .16, my - dy * z * .16, zz + z)), k); p.cT.lerp(cv.copy(V(mx, my, zz)), k); nr = 1 } } else
    if (s.mode === "aim" || s.mode === "swing") { p.cO = null; const [ax, ay] = ballAt(p.aim), x = p.mat[0] + ax, y = p.mat[1] + ay, z = g(x, y), k = p.cS ? 1 : 1 - Math.exp(-dt * 6); p.cS = 0;
      const bx = x - dx * 6.4 - dy * .25, by = y - dy * 6.4 + dx * .25; p.cP.lerp(cv.copy(V(bx, by, Math.max(z + 2.3, g(bx, by) + 1.2))), k); p.cT.lerp(cv.copy(V(x + dx * 14 - dy * .25, y + dy * 14 + dx * .25, z + 1.9)), k) }
    else if (p.hold > 0 && p.vic && p.vic.glf) { p.hold -= dt; p.cO = null; cv.copy(p.vic.glf.P.obj.position); cv.y += 1.1; p.cT.lerp(cv, 1 - Math.exp(-dt * 5)) }   // zásah hráča: kamera sa pozrie naňho
    else if (s.mode !== "wait" && s.mode !== "sink") { B.copy(V(s.x, s.y, s.z));
      if (s.mode === "fly" && p.fT < .45) p.cT.lerp(cv.copy(p.cT).setY(Math.max(p.cT.y, Math.min(B.y, p.cT.y + 6))), 1 - Math.exp(-dt * 2));
      else { if (!p.cO) { p.cO = p.cP.clone().sub(B); p.cL = p.cT.clone().sub(B) } const fl = s.mode === "fly", h = H(), hx = h ? h.x - s.x : 0, hy = h ? h.y - s.y : 0, hd = Math.hypot(hx, hy), nh = h && hd < 45 && (!fl || s.nb || s.z - g(s.x, s.y) < 14) ? 1 - Math.max(0, hd - 30) / 15 : 0, cup = s.mode === "drop", past = nh && !cup ? Math.max(0, Math.min(1, -(hx * dx + hy * dy) / 4)) * nh : 0, bk = cup ? 1.7 : (fl ? 11 : 9) - nh * Math.max(0, 6 - hd * .4) + nh * hd * .35;
        p.cO.lerp(cv.set(-dx * bk * (1 - past * .5) - dy * bk * past * .9, cup ? 1.3 : (fl ? 3.4 : 2.8) - (nh && hd < 10 ? (10 - hd) * .1 : 0), dy * bk * (1 - past * .5) - dx * bk * past * .9), 1 - Math.exp(-dt * (p.cO.lengthSq() > 400 ? 3.2 : 1.4))); p.cL.lerp(cv.set(hx * .5 * nh, nh && !cup ? .5 : 0, -hy * .5 * nh), 1 - Math.exp(-dt * 3)); p.cP.copy(B).add(p.cO); p.cP.y = Math.max(p.cP.y, g(p.cP.x, -p.cP.z) + (cup ? .9 : 1.2)); p.cT.copy(B).add(p.cL); nr = 1 } }
    c.position.copy(p.cP); c.up.set(0, 1, 0); c.lookAt(p.cT); if (c.fov !== fv || c.near !== nr) { c.fov = fv; c.near = nr; c.updateProjectionMatrix() } c.updateMatrixWorld() }
  // okná: poradie hráčov = poradie v zozname (rovnako ako pri vozíkoch); oblúk, cieľ a stopa letu sú len v okne ich hráča
  let RC = [], rK = ""; const PS_T = new THREE.Vector3();
  const only = p => { if (H()) o.pinVis(p.cam); for (const q of PS) { const m = q === p; q.ring.visible = q.arw.visible = m && !!q.vA; q.tr.m.visible = m;
    // postava, ktorá v tomto okne stojí pred kamerou (susedná podložka pri mierení do strany), sa skryje
    if (q.glf && q.vis) { const c = p.cam.position, f = q.glf.P.obj.position, t = PS_T.set(p.ball.position.x - c.x, 0, p.ball.position.z - c.z), l = t.length() || 1, X = f.x - c.x, Z = f.z - c.z, u = (X * t.x + Z * t.z) / l, side = Math.abs(X * t.z - Z * t.x) / l, aiming = p.st.mode === "aim" || p.st.mode === "swing"; q.glf.P.obj.visible = !(Math.hypot(X, Z) < .9 && c.y < f.y + 2.3 || !m && aiming && u > -.6 && u < l - .9 && side < 1.1) } } };
  function layout() { const n = PS.length, k = n + "|" + PS.map(p => p.cid + p.key).join(); RC = rects(n); if (k === rK) return; rK = k; divider(CH ? 1 : n); D.className = "n" + n + (CH ? " ch" : "");
    PS.forEach((p, i) => { const r = RC[i], x = (r[0] + r[2] / 2) * 100 + "%"; p.tg.style.left = p.dt.style.left = x; p.tg.style.top = `calc(${r[1] * 100}% + .6em)`; p.dt.style.top = `calc(${r[1] * 100}% + 1.9em)` }) }
  window.__rngV = () => CH ? [CH.cam] : PS.length ? PS.map(p => p.cam) : null;   // orezávanie stromov podľa všetkých okien (vCams v 3d/index.html)
  window.__splitR = () => { if (CH) { CH.P.cam(CH.cam); render(o.renderer, scene, [{ cam: CH.cam, r: [0, 0, 1, 1] }]); return true } if (!PS.length || RC.length !== PS.length) return false; render(o.renderer, scene, PS.map((p, i) => ({ cam: p.cam, r: RC[i], pre: () => only(p) }))); return true };

  // ---------- snímok ----------
  let sT = 0, uT = 0, fr = 0; const gs = {};
  function update(dt) {
    if ((sT -= dt) <= 0) { sT = .4; sync() } fr++; o.hide(); o.fx(dt); if (ct && ct.w && (ct.t -= dt) <= 0) contest(false);
    layout();
    PS.forEach((p, i) => { let s = p.st;
      if (s.mode === "aim") {
        if (p.turn) { p.tT += dt; p.aim += p.turn * dt * Math.min(1.7, .12 + p.tT * .5 + Math.max(0, p.tT - 1) * .5); p.aim = Math.atan2(Math.sin(p.aim), Math.cos(p.aim)); s.aim = p.aim; p.dirty = 1 } else p.tT = 0;
        if (p.dist) { const L = tgt(p), n = Math.max(10, Math.min(carry(p), L + p.dist * Math.max(6, L * .15) * dt)); p.tl = n >= carry(p) - .5 ? 0 : n; s.tl = p.tl; p.dirty = 1 }
        if (p.dirty && ((fr + i) % 3 === 0 || !p.turn && !p.dist)) { p.dirty = 0; const [dx, dy] = ballAt(p.aim); s.x = p.mat[0] + dx; s.y = p.mat[1] + dy; s.z = g(s.x, s.y) + o.R; s.prev = [s.x, s.y]; o.run(p, () => { const A = o.arc(tgt(p)); p.arcA = A.map(q => V(q[0], q[1], q[2])); const e = A[A.length - 1]; p.ring.position.copy(V(e[0], e[1], g(e[0], e[1]) + .1)) }) }
        o.RGG.room(s.x, s.y) }
      else if (/^(fly|roll|sink|plug|drop)$/.test(s.mode)) { p.fT += dt; o.run(p, S => { for (let k = 0; k < 4 && S.mode !== "wait"; k++) { const ox = S.x, oy = S.y, oz = S.z; o.step(dt / 4); bodies(p, S, ox, oy, oz) } if (S.mode !== "wait" && (p.fT > 30 || S.mode === "drop" && !H())) { if (S.mode === "fly") S.z = g(S.x, S.y) + o.R; done(p, S, Math.hypot(S.x - S.prev[0], S.y - S.prev[1])) } }); s = p.st;
        if (s.mode === "fly" || s.mode === "roll") p.tr.add(V(s.x, s.y, s.z), p.cam) }
      else if (s.mode === "wait" && (p.wait -= dt) <= 0) { p.cS = 1; p.tr.clear(); p.knk = 0; p.inC = 0; if (!p.bk.down) p.bk.next(); p.st = s = fresh(p); p.dirty = 1; p.msg = "" }
      cam(p, dt); if (s.mode !== "aim") p.tr.redo(p.cam);
      const aim = s.mode === "aim" && !ctOut(p), pg = s.mode === "aim" || s.mode === "swing" ? o.pegH(p.club) : 0, d = p.cam.position.distanceTo(p.ball.position), sc = o.BR * Math.min(2.2, Math.max(1, d / 5)), rb = .11 * sc;
      { const sub = !!(H() || p.inC) && (s.mode === "drop" || p.inC) ? true : false, m = p.ball.material; if (m.stencilWrite !== sub) Object.assign(m, { stencilWrite: sub, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp }) }
      p.ball.visible = p.sh.visible = !(s.mode === "aim" && ctOut(p)) && (s.mode !== "sink" || !(s.sink > .3));
      // košík hráča: ďalšia loptička z neho preletí na podložku; zasiahnutý ostane ležať a po chvíli pribudne nový plný
      if (p.bk.down) { if ((p.bkT = (p.bkT || 0) + dt) > 3.2) { p.bkT = 0; o.RGG.fix(p.bk) } } else p.bkT = 0; p.ball.scale.setScalar(sc); p.ball.position.set(s.x, s.z - o.R + rb + pg - (s.sink || 0) - (s.sinkF || 0) * 2 * rb, -s.y); { const gz = g(s.x, s.y), h = Math.max(0, p.ball.position.y - rb - gz); p.sh.position.set(s.x, gz + .004, -s.y); const q = rb * (2.9 + h * .25); p.sh.scale.set(q, 1, q); p.sh.material.opacity = Math.max(0, 1 - h / 12); if (s.mode === "drop" || p.inC) p.sh.visible = false }
      p.peg.set(s.x, s.y, pg, sc / o.BR); p.peg.tick(dt); p.bk.tick(dt, s.mode !== "aim"); if (p.bk.bringing && s.mode === "aim") p.ball.visible = p.sh.visible = false; p.vA = aim; { const dx = Math.sin(p.aim), dy = Math.cos(p.aim), X = s.x + dx * .95, Y = s.y + dy * .95; p.arw.position.set(X, g(X, Y) + .03, -Y); p.arw.rotation.y = -p.aim } p.ring.scale.setScalar(Math.max(.6, p.cam.position.distanceTo(p.ring.position) / 70)); p.tr.m.material.opacity = s.mode === "fly" || s.mode === "roll" || s.mode === "sink" ? .95 : .6;
      if (!waiting(p, dt) && p.glf) { gs.x = p.mat[0] + ballAt(p.aim)[0]; gs.y = p.mat[1] + ballAt(p.aim)[1]; gs.aim = p.aim; gs.mode = s.mode; gs.clip = "svih"; gs.club = o.CLUBS[p.club].k; gs.peg = pg; gs.pull = s.mode === "aim" && p.pl && performance.now() - p.pl[1] < 1500 ? p.pl[0] : null; gs.fp = 0; if (p.re) p.re.undo(); gs.post = p.re ? (P, free) => p.re.pose(dt, free) : null; p.glf.tick(dt, gs); p.vis = p.glf.P.obj.visible; if (p.re && !p.re.marks()) calm(p); if (p.glf.key !== p.w && s.mode === "aim" && !p.glf.busy) { park(p); figure(p) } }
      // menovka hore v okne hráča, pod ňou vzdialenosť letiacej loptičky a výsledok úderu
      const tx = `${esc(p.n0)}<small>${ctOut(p) ? ct.w ? "odpálené ✓" : "čaká na súpera" : o.CLUBS[p.club].n + " · " + m0(tgt(p)) + " m"}</small>`; if (p.tx !== tx) p.tg.innerHTML = p.tx = tx;
      const dx = s.mode === "fly" || s.mode === "roll" ? m0(Math.hypot(s.x - s.prev[0], s.y - s.prev[1])) + " m" : s.mode === "wait" ? esc(p.big || "") + (p.sm || "") : ""; if (p.dx !== dx) p.dt.innerHTML = p.dx = dx;
      { const q = RC[i], h = H(); let v = false; if (q && h && !ct.w && (aim || s.mode === "swing")) { cv.set(h.x, h.top + 2.25, -h.y).project(p.cam); v = cv.z < 1 && Math.abs(cv.x) < .93 && Math.abs(cv.y) < .95; if (v) p.fl.style.transform = `translate(${((q[0] + (cv.x + 1) / 2 * q[2]) * innerWidth).toFixed(1)}px,${((q[1] + (1 - cv.y) / 2 * q[3]) * innerHeight).toFixed(1)}px)`; const t = "<b>⛳ " + m0(hDist(p)) + " m</b>"; if (p.fx !== t) p.fl.innerHTML = p.fx = t } v = v ? "" : "none"; if (p.fl.style.display !== v) p.fl.style.display = v }
      // dopadnutá loptička je v okne malá → krúžok v jej farbe; v721 (Martin 30.12.): počas letu a kotúľania bez krúžku
      { const q = RC[i], on = q && s.mode === "wait"; if (on) { cv.copy(p.ball.position).project(p.cam); p.rg.style.transform = `translate(${((q[0] + (cv.x + 1) / 2 * q[2]) * innerWidth).toFixed(1)}px,${((q[1] + (1 - cv.y) / 2 * q[3]) * innerHeight).toFixed(1)}px)` } const v = on && cv.z < 1 && Math.abs(cv.x) < .97 && Math.abs(cv.y) < .95 ? "" : "none"; if (p.rg.style.display !== v) p.rg.style.display = v }
      { const q = RC[i]; if (q && aim) { cv.copy(p.ring.position).project(p.cam); p.mk.style.transform = `translate(${((q[0] + (cv.x + 1) / 2 * q[2]) * innerWidth).toFixed(1)}px,${((q[1] + (1 - cv.y) / 2 * q[3]) * innerHeight).toFixed(1)}px)` } const v = q && aim && p.arcA && cv.z < 1 && Math.abs(cv.x) < .97 && Math.abs(cv.y) < .95 ? "" : "none"; if (p.mk.style.display !== v) p.mk.style.display = v } });
    if (PS.length) { const c = PS[0].cam; camera.position.copy(c.position); camera.quaternion.copy(c.quaternion); camera.updateMatrixWorld() }
    if (CH) cheerTick(dt); if ((uT -= dt) <= 0) { uT = .15; board() } }
  sync(); return api;
}
