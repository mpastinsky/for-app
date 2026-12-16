/* v420: zvuky hry – Web Audio API, všetko syntetizované v kóde (žiadne súbory na stiahnutie).
   window.SFX = { hit, land, roll, cup, clap, pin, trunk, leaves, stone, knock, chair, water, cart, cartOff, crash, glass, snap, on, set }
   - zvuk beží vo vlastnom vlákne prehliadača; z hry sa volajú len krátke funkcie (vytvorenie pár uzlov) → bez vplyvu na fps
   - iPhone: zvuk sa odomkne až prvým ťuknutím; hrá aj v tichom režime (audioSession "playback", v421), vypína sa 🔊
   - vypínač 🔊/🔇 v hornej lište (localStorage fl.snd = "0" vypnuté)
   - TV (tvbridge): window.__sfxVib(vzor) pošle vibráciu do mobilu hráča */
(() => {
  if (window.SFX) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  const Q = new URLSearchParams(location.search), TV = Q.has("tv");
  let on = true; try { on = localStorage.getItem("fl.snd") !== "0" } catch (e) {}
  let ctx = null, out = null, NB = null;
  const gates = {};
  const gate = (k, ms) => { const n = performance.now(); if (gates[k] && n - gates[k] < ms) return false; gates[k] = n; return true };
  function init() {
    if (ctx || !AC) return ctx;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback" } catch (e) {}   // v421: "ambient" = iPhone v tichom režime stlmil všetko (Martin: „zvuky nejdú“); vypína sa 🔊
    try { ctx = new AC({ latencyHint: "interactive" }) } catch (e) { try { ctx = new AC() } catch (_) { return null } }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
    out = ctx.createGain(); out.gain.value = on ? .9 : 0; out.connect(comp); comp.connect(ctx.destination);
    const L = ctx.sampleRate | 0; NB = ctx.createBuffer(1, L, ctx.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1;
    return ctx }
  const ok = () => { if (!on || !ctx) return false; if (ctx.state !== "running") { try { ctx.resume() } catch (e) {} return false } return true };
  function unlock() {
    if (!init()) return;
    if (!DRV.st) try { loadS(DRV); loadS(IRN); loadS(CUPS); loadS(PUTT); loadS(HARD); loadS(WAT); loadS(TURF) } catch (e) {}   // nahrávku drivera načítať hneď (malý súbor), nech prvý odpal už znie z nej
    try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback" } catch (e) {}
    if (ctx.state !== "running") { try { ctx.resume() } catch (e) {} try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0) } catch (e) {} }
  }
  for (const ev of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(ev, unlock, { capture: true, passive: true });
  if (TV) try { init() } catch (e) {}   // TV: skúsiť hneď (ak prehliadač dovolí autoplay), inak po prvom stlačení klávesu / kliku
  document.addEventListener("visibilitychange", () => { if (!ctx) return; try { document.hidden ? ctx.suspend() : ctx.resume() } catch (e) {} });

  // ---------- stavebné prvky ----------
  // šum cez filter s obálkou; f2 = konečná frekvencia (sweep)
  function nz(t, dur, type, f, q, peak, att = .002, f2, dest = out) {
    const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random() * .8); s.stop(t + att + dur + .02) }
  function tone(t, type, f, f2, dur, peak, att = .002, dest = out) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + att + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + att + dur + .02) }
  const now = () => ctx.currentTime + .005, cl = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- úder ----------
  // k: "D" driver/drevo, "H" hybrid, železá "5ž".., "PW","SW", "P" patovačka; p = sila 0..1; good = v zelenej zóne; lie: "sand"/"rough"/..
  // v426: driver = Martinova nahrávka (Driver.mp3: 9 odpalov, vystrihnuté od 30 ms pred úderom, 0,5 s) – zakaždým iný odpal (nie dvakrát po sebe ten istý)
  const DRV = { url: "driver-hits.wav", offs: [0, .55, 1.1, 1.65, 2.2, 2.75, 3.3, 3.85, 4.4], len: .5, buf: null, st: 0, last: -1 };
  // v427: železá + wedge = Martinova nahrávka (irons.mp3: 10 odpalov, každý normalizovaný, 0,45 s); wedge o 5 % vyššie
  const IRN = { url: "iron-hits.wav", offs: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5], len: .45, buf: null, st: 0, last: -1 };
  // v429: pat = Martinova nahrávka (AudioKid „Golf Put Sound Effect“, cvaknutie patovačky 1,37 s, 0,3 s)
  const PUTT = { url: "putt.wav", offs: [0], len: .3, buf: null, st: 0, last: -1 };
  // v430: dopad/odraz na betóne, ceste, chodníku a kameni = Martinova nahrávka („Golf Ball On Pavement“: 7 odrazov, 0,25 s)
  const HARD = { url: "hard-bounce.wav", offs: [0, .3, .6, .9, 1.2, 1.5, 1.8], len: .25, buf: null, st: 0, last: -1 };
  // v431: pád loptičky do vody = Martinova nahrávka („Very Relaxing Golf Ball Drop Sound ASMR“ – prvý, najčistejší dopad 1,02 s, 1 s)
  const WAT = { url: "water.wav", offs: [0], len: 1, buf: null, st: 0, last: -1 };
  // v432: dopad na trávu a green = Martinova nahrávka (Sound Ideas „Pitch to Golf Green“: 2 dopady + ich odskoky, 0,3 s)
  // Martin: „na green by mal byť tlmší“ → green = nahrávka cez dolnopásmový filter 1,6 kHz a o štvrtinu tichšie; tráva (fairway, rough, odpalisko) = plná nahrávka, o kúsok nižšie
  const TURF = { url: "turf.wav", offs: [0, .35, .7, 1.05], len: .3, buf: null, st: 0, last: -1 };
  function loadS(S) { if (S.st || !ctx) return; S.st = 1; fetch(SND + S.url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => { S.buf = b }).catch(() => { S.st = 2 }) }
  function sample(S, gain, rate, lp) { let i = Math.floor(Math.random() * S.offs.length); if (i === S.last) i = (i + 1) % S.offs.length; S.last = i;
    const s = ctx.createBufferSource(); s.buffer = S.buf; s.playbackRate.value = rate; const g = ctx.createGain(); g.gain.value = gain; let n = s;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; s.connect(f); n = f } n.connect(g); g.connect(out); s.start(ctx.currentTime, S.offs[i], S.len / rate + .01) }
  function hit(k, p = .8, good = true, lie = "") {
    if (!ok()) return; const t = now(), v = cl(.35 + .65 * p, .2, 1);
    loadS(IRN); if (/ž$|^PW$|^SW$/.test(k) && IRN.buf && lie !== "sand") { const wg = k === "PW" || k === "SW"; sample(IRN, (.3 + .7 * p) * (good ? 1 : .85), (wg ? 1.05 : 1) * (good ? 1 : .96) * (1 + (Math.random() - .5) * .04), good ? 0 : 2600); if (lie === "rough") nz(t + .005, .16, "bandpass", 1500, .6, .3 * v, .01, 600); return }
    loadS(DRV); if (k === "D" && DRV.buf && lie !== "sand") { sample(DRV, (.3 + .7 * p) * (good ? 1 : .85), (good ? 1 : .96) * (1 + (Math.random() - .5) * .04), good ? 0 : 2600); if (lie === "rough") nz(t + .005, .16, "bandpass", 1500, .6, .3 * v, .01, 600); return }
    loadS(PUTT); if (k === "P" && PUTT.buf) { sample(PUTT, .2 + .8 * p, 1 + (Math.random() - .5) * .04, 0); return }
    if (k === "P") { tone(t, "sine", 1250, 1100, .045, .16 * (.4 + .6 * p)); nz(t, .02, "bandpass", 2600, 2, .25 * (.4 + .6 * p)); return }
    if (lie === "sand") { nz(t, .38, "lowpass", 1800, .7, .55 * v, .004, 350); nz(t, .05, "bandpass", 2400, 1.5, .3 * v); tone(t, "sine", 120, 70, .08, .3 * v); swish(t + .03, p * .7); return }
    const wood = k === "D" || k === "3d", hy = k === "H";
    tone(t, "sine", 130, 70, .07, .45 * v);   // náraz (telo)
    nz(t, .07, "bandpass", 1400, 1.1, .9 * v); tone(t, "triangle", 620, 480, .06, .3 * v);   // v422: „klak“ v strednom pásme – počuť aj z reproduktora iPhonu
    if (wood) {   // kovová hlava drivera: jasný „ping“
      tone(t, "sine", good ? 1850 : 1500, good ? 1700 : 1300, good ? .14 : .08, .3 * v); tone(t, "sine", 3350, 3200, .07, .12 * v); nz(t, .045, "highpass", 2800, .7, .6 * v)
    } else {   // železo / wedge: krátke ostré cvaknutie
      nz(t, .03, "bandpass", hy ? 2600 : 3200, 1.2, .8 * v); tone(t, "triangle", hy ? 1100 : 900, 800, .05, .16 * v)
    }
    if (!good) nz(t, .09, "lowpass", 700, .8, .35 * v);   // mimo stredu: tupejší zvuk
    if (lie === "rough") nz(t + .005, .16, "bandpass", 1500, .6, .3 * v, .01, 600);   // tráva okolo hlavy palice
    swish(t + .02, p) }
  function swish(t, p) { nz(t, .22, "bandpass", 500, 1.4, .12 * p, .03, 2200) }   // dokončenie švihu

  // ---------- dopad / valenie ----------
  // s: "green" | "grass" | "sand" | "hard" ; v = rýchlosť pri dopade (m/s)
  function land(s, v) {
    if (!ok() || v < .6 || !gate("land", 60)) return; const t = now(), a = cl(.15 + v / 30, .15, .8);
    if (s === "hard" && HARD.buf) { sample(HARD, Math.min(1, a * 1.25), .9 + Math.random() * .22, 0); return }
    if (s === "hard") { nz(t, .03, "bandpass", 2600, 2, a * 1.1); tone(t, "triangle", 720, 600, .05, a * .35); return }
    if (s === "green" && TURF.buf) { sample(TURF, a * .75, .95 + Math.random() * .1, 1600); return }
    if (s === "grass" && TURF.buf) { sample(TURF, Math.min(1, a * 1.1), .88 + Math.random() * .1, 0); return }
    if (s === "sand") { nz(t, .2, "lowpass", 1100, .7, a * .9, .004, 300); return }
    if (s === "green") { nz(t, .06, "lowpass", 900, .8, a * .9); tone(t, "sine", 110, 70, .06, a * .5); nz(t, .05, "bandpass", 800, 1.4, a); tone(t, "triangle", 420, 330, .05, a * .3); return }
    nz(t, .08, "lowpass", 600, .8, a); tone(t, "sine", 95, 60, .07, a * .55);
    nz(t, .06, "bandpass", 700, 1.3, a * 1.1); nz(t + .01, .12, "bandpass", 3000, .8, a * .45, .01) }   // v422: tupé „tup“ + šuchot trávy (počuť aj z mobilu)
  let RL = null, rlT = 0;   // valenie = stále zapnutý tichý šum, hlasitosť podľa rýchlosti (sám stíchne, keď sa prestane volať)
  function roll(sp, s) {
    if (!ok()) return; const n = performance.now(); if (n - rlT < 45) return; rlT = n;
    if (!RL) { const src = ctx.createBufferSource(); src.buffer = NB; src.loop = true; const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.Q.value = .9; const g = ctx.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(out); src.start(); RL = { src, f, g, t: n } }
    RL.t = n; const t = ctx.currentTime, gr = s === "green", hard = s === "hard";
    const tg = sp < .05 ? 0 : cl(sp * (hard ? .05 : gr ? .035 : .012), 0, hard ? .16 : .1);
    RL.g.gain.cancelScheduledValues(t); RL.g.gain.setTargetAtTime(tg, t, .04); RL.g.gain.setTargetAtTime(0, t + .14, .06);
    RL.f.frequency.setTargetAtTime((hard ? 900 : gr ? 380 : 260) + sp * 70, t, .05) }

  // ---------- jamka, tyčka, prekážky ----------
  // v428: pád do jamky = Martinova nahrávka (SoundKind „Golf ball in hole“, od dopadu 2,69 s, 2,3 s s rachotením); hrá raz pri prvom dopade na dno, ďalšie odskoky už nie
  const CUPS = { url: "cup.wav", offs: [0], len: 2.27, buf: null, st: 0, last: -1 };
  function cup(v = 1) { vib(25); if (!ok()) return; loadS(CUPS); if (CUPS.buf) { if (gate("cupS", 2500)) sample(CUPS, cl(.55 + v * .3, .5, 1), 1, 0); return } if (!gate("cup", 70)) return; const t = now(), a = cl(.25 + v * .35, .12, .7);
    tone(t, "sine", 640, 420, .11, a * .6); nz(t, .04, "bandpass", 1500, 2.5, a * .7); tone(t, "triangle", 1900, 1700, .05, a * .15) }
  function clap(n = 14, dur = 1.6) { if (!ok()) return; const t0 = now() + .25;   // potlesk: n tlesknutí niekoľkých ľudí
    for (let i = 0; i < n; i++) { const t = t0 + Math.pow(Math.random(), 1.4) * dur; nz(t, .025 + Math.random() * .02, "bandpass", 1000 + Math.random() * 1300, 1.3, .22 + Math.random() * .2) } }
  function pin(a = .5) { vib(20); if (!ok() || !gate("pin", 120)) return; const t = now(), k = cl(a, .15, 1);
    tone(t, "sine", 2350, 2330, .35, .2 * k); tone(t, "sine", 3910, 3900, .22, .1 * k); tone(t, "sine", 5620, 5600, .12, .06 * k); nz(t, .015, "highpass", 4000, .7, .25 * k) }
  function trunk(v = 10) { vib(30); if (!ok() || !gate("trunk", 120)) return; const t = now(), a = cl(v / 25, .2, .9);
    tone(t, "sine", 230, 150, .1, a * .7); nz(t, .05, "bandpass", 850, 3, a * .6); tone(t, "triangle", 520, 480, .04, a * .2) }
  function leaves(n = 8) { if (!ok() || !gate("leaves", 150)) return; const t = now(), a = cl(n / 26, .08, .45);
    nz(t, .3, "highpass", 2600, .6, a * .5, .02); nz(t + .05, .25, "bandpass", 4500, 1, a * .35, .03, 3000) }
  function stone(v = 8) { if (!ok() || !gate("stone", 70)) return; const t = now(), a = cl(v / 20, .15, .9);
    if (HARD.buf) { sample(HARD, a, 1.05 + Math.random() * .2, 0); return }
    nz(t, .025, "bandpass", 3400, 2.5, a); tone(t, "triangle", 1600, 1350, .035, a * .25) }
  function knock(v = 8, metal) { if (!ok() || !gate("knock", 90)) return; const t = now(), a = cl(v / 25, .15, .8);
    if (metal) { tone(t, "sine", 520, 515, .3, a * .25); tone(t, "sine", 1310, 1300, .2, a * .14); nz(t, .02, "highpass", 3000, .7, a * .5); return }
    tone(t, "sine", 300, 210, .12, a * .6); nz(t, .06, "bandpass", 1000, 2, a * .5) }
  function chair() { if (!ok() || !gate("chair", 250)) return; const t = now(); for (let i = 0; i < 4; i++) { const u = t + i * (.06 + Math.random() * .05); tone(u, "triangle", 700 + Math.random() * 600, 500, .05, .18); nz(u, .03, "bandpass", 2200, 2, .25) } }
  function water(big) { vib([40, 40, 60]); if (!ok() || !gate("water", 300)) return; const t = now(), k = big ? 1.2 : .8;
    if (WAT.buf && !big) { sample(WAT, .9, .94 + Math.random() * .12, 0); return }   // vozík vo vode (big) ostáva syntetický – väčšie čľupnutie
    nz(t, big ? .7 : .45, "bandpass", 1600, .8, .55 * k, .01, 350); nz(t, .12, "lowpass", 500, .8, .4 * k);
    tone(t + .02, "sine", 280, 900, .08, .2 * k);   // „plop“
    for (let i = 0; i < (big ? 7 : 4); i++) tone(t + .25 + Math.random() * (big ? 1.4 : .7), "sine", 450 + Math.random() * 400, 900 + Math.random() * 700, .045, .07 * k) }   // bublinky
  function snap() { if (!ok() || !gate("snap", 200)) return; const t = now(); nz(t, .05, "bandpass", 2000, 1.5, .5); tone(t, "triangle", 900, 400, .08, .2) }

  // ---------- vozík ----------
  const CARS = {};
  // v423: skutočná nahrávka elektrického vozíka od Martina (Electric Golf Cart FREE.mp3, ustálený úsek 19,8–23,8 s, bezšvíková slučka, mono 22 kHz) – viď 3d/snd/README.md
  const SND = (() => { try { return new URL("../snd/", document.currentScript.src).href } catch (e) { return "snd/" } })();
  let CB = null, CBst = 0;
  function loadCB() { if (CBst) return; CBst = 1; fetch(SND + "cart-loop.wav").then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => { CB = b }).catch(() => { CBst = 2 }) }
  // v424 (Martin: „zvuk sa má meniť podľa povrchu, nemôže ísť stále rovnako“): motor = nahrávka (živo sa mení s rýchlosťou, plynom, sklonom
  // a jemne „dýcha“ – náhodné kolísanie výšky/hlasitosti), kolesá = 2 vrstvy šumu podľa povrchu + náhodné drobné zvuky:
  // betón/cesta hladký hukot pneumatík + občas škára, tráva šuchot stebiel + hrbole, green/odpalisko tichý mäkký šum, piesok chrumkanie zŕn, voda čľapot, vo vzduchu kolesá stíchnu a motor sa vytočí.
  const SURF = {   // L1 = nízky hukot (typ, f, Q, zisk/ m/s), L2 = textúra (typ, f, Q, zisk/ m/s, rozkmit 0–1), bump = pravdepodobnosť hrbole za aktualizáciu pri 10 m/s
    hard: { l1: ["bandpass", 650, .7, .011], l2: ["highpass", 3200, .7, .0022, .1], bump: .012, load: 0 },
    grass: { l1: ["lowpass", 320, .7, .006], l2: ["bandpass", 2600, .6, .0065, .55], bump: .06, load: .1 },
    green: { l1: ["lowpass", 260, .7, .004], l2: ["bandpass", 1900, .6, .0022, .2], bump: .005, load: 0 },
    tee: { l1: ["lowpass", 280, .7, .0045], l2: ["bandpass", 2100, .6, .003, .3], bump: .01, load: 0 },
    sand: { l1: ["lowpass", 480, .7, .008], l2: ["bandpass", 1700, .8, .02, .8], bump: .03, load: .35 },
    water: { l1: ["lowpass", 550, .7, .012], l2: ["bandpass", 1100, .5, .032, .85], bump: .1, load: .3 },
    air: { l1: ["lowpass", 200, .7, 0], l2: ["bandpass", 2000, .6, 0, 0], bump: 0, load: -.2 } };
  function cart(id, v, thr, dead, sf = "grass", grade = 0) {
    if (!ok()) return; let C = CARS[id]; const t = ctx.currentTime, sp = Math.abs(v), P = SURF[sf] || SURF.grass;
    if (!C) { const mk = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0; o.connect(g); g.connect(out); o.start(); return { o, g } };
      const lay = () => { const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const f = ctx.createBiquadFilter(); const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(0, Math.random()); return { s, f, g } };
      C = CARS[id] = { m1: mk("sine", 200), m2: mk("triangle", 400), pw: mk("sine", 2400), hum: mk("triangle", 100), L1: lay(), L2: lay(), n: 0, sf: null, wob: 1, wg: 1, wT: 0 } }
    C.t = performance.now(); if (++C.n % 3) return;   // stačí každá 3. snímka
    loadCB(); if (CB && !C.rec) { const s = ctx.createBufferSource(); s.buffer = CB; s.loop = true; const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 160; hp.Q.value = .7; const g = ctx.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(g); g.connect(out); s.start(0, Math.random() * CB.duration); C.rec = { s, g } }   /* v433 (Martin: „dosť hučí“): nová nahrávka el. golf cart Free, hučanie pod 160 Hz preč */
    const r = Math.min(1, sp / 9), load = thr && !dead ? 1 : 0, up = Math.max(-.15, Math.min(.25, grade * (v >= 0 ? 1 : -1) * 2.5));   // do kopca motor viac zaberá
    // zmena povrchu: nastaviť filtre; pri rýchlosti prechod (obrubník chodníka / okraj) = ťuk
    if (C.sf !== sf) { const was = C.sf; C.sf = sf; C.L1.f.type = P.l1[0]; C.L1.f.Q.value = P.l1[2]; C.L2.f.type = P.l2[0]; C.L2.f.Q.value = P.l2[2];
      if (was && was !== "air" && sf !== "air" && sp > 2.5) bumpS(Math.min(1, sp / 10) * (sf === "hard" || was === "hard" ? .9 : .4)); if (sf === "water" && was && sp > 1) water() }
    // „dýchanie“: každých 0,3–1,1 s nový náhodný cieľ výšky a hlasitosti (na tráve/piesku/vode viac)
    if (C.C0 == null || C.t > C.wT) { const k = .3 + P.l2[4]; C.wob = 1 + (Math.random() - .5) * .05 * k; C.wg = 1 + (Math.random() - .5) * .35 * k; C.wT = C.t + 300 + Math.random() * 800; C.C0 = 1 }
    const tr = Math.min(1, sp / 3);   // pod 3 m/s sa šum kolies plynulo stráca
    C.L1.f.frequency.setTargetAtTime(P.l1[1] + sp * 25, t, .15); C.L1.g.gain.setTargetAtTime(dead && sp < .05 ? 0 : P.l1[3] * sp * tr * C.wg * (CB ? .5 : 1), t, .12);   /* v433: s nahrávkou polovičný nízky hukot kolies */
    const fl = 1 + (Math.random() - .5) * 1.6 * P.l2[4];   // textúra: rýchle náhodné kolísanie (stéblá, zrnká, voda)
    C.L2.f.frequency.setTargetAtTime(P.l2[1] * (1 + (Math.random() - .5) * .3 * P.l2[4]) + sp * 40, t, .05); C.L2.g.gain.setTargetAtTime(Math.max(0, P.l2[3] * sp * tr * fl), t, .04);
    if (sp > .8 && Math.random() < P.bump * Math.min(1.5, sp / 10)) { if (sf === "sand") grainS(); else if (sf === "water") plopS(); else bumpS(Math.min(1, sp / 12) * (sf === "hard" ? .55 : .7)) }
    const ld = load * (1 + P.load) + up, f = 160 + sp * 62;
    if (C.rec) {   // nahrávka motora
      C.rec.s.playbackRate.setTargetAtTime(Math.max(.6, (.78 + .45 * r + .05 * load + (sf === "air" && load ? .12 : 0) - up * .15) * C.wob), t, .15);
      C.rec.g.gain.setTargetAtTime(dead || (sp < .05 && !load) ? 0 : Math.max(.06, .13 + .25 * r + .07 * ld) * (.85 + .15 * C.wg), t, .12);
      for (const x of [C.m1, C.m2, C.pw, C.hum]) x.g.gain.setTargetAtTime(0, t, .1); return }   /* v433: bez umelého bzučania */
    C.m1.o.frequency.setTargetAtTime(f * C.wob, t, .12); C.m2.o.frequency.setTargetAtTime(f * 2.01 * C.wob, t, .12); C.pw.o.frequency.setTargetAtTime(2200 + sp * 90, t, .15);
    C.m1.g.gain.setTargetAtTime(sp < .05 ? 0 : Math.max(0, .02 + r * .03 + ld * .025), t, .1); C.m2.g.gain.setTargetAtTime(sp < .05 ? 0 : Math.max(0, .008 + r * .012 + ld * .012), t, .1);
    C.pw.g.gain.setTargetAtTime(load && sp > .05 ? .006 + r * .006 : 0, t, .08); C.hum.g.gain.setTargetAtTime(dead ? 0 : .012, t, .2) }
  function bumpS(a) { if (!ok()) return; const t = now(); tone(t, "sine", 120, 70, .09, .35 * a); nz(t, .05, "bandpass", 700, 1.5, .3 * a); if (Math.random() < .6) { const u = t + .03 + Math.random() * .05; tone(u, "square", 900 + Math.random() * 500, 600, .02, .035 * a); nz(u, .02, "bandpass", 2500, 3, .15 * a) } }   // hrboľ + zarachotenie karosérie/palíc
  function grainS() { if (!ok()) return; const t = now(); for (let i = 0; i < 3; i++) nz(t + Math.random() * .08, .015, "bandpass", 2500 + Math.random() * 2500, 2, .12) }
  function plopS() { if (!ok()) return; const t = now(); tone(t, "sine", 350 + Math.random() * 300, 900 + Math.random() * 500, .05, .06); nz(t, .12, "bandpass", 1300, .8, .12, .01, 600) }
  function smoke(id, d) {   // v422 (Martin: „zvuk aj keď z vozíka dymí“): syčanie spod kapoty (silnejšie pri silnom dyme) + občas prasknutie
    if (!ok()) return; const C = CARS[id]; if (!C) return; const t = ctx.currentTime;
    if (!C.hs) { const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2500; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); C.hs = { s, g } }
    const k = d >= 8.5 ? 1 : .55; C.hs.g.gain.cancelScheduledValues(t); C.hs.g.gain.setTargetAtTime(.03 * k, t, .15); C.hs.g.gain.setTargetAtTime(0, t + .4, .2);
    if (Math.random() < .06 * k) { const u = now(); nz(u, .015, "bandpass", 1800 + Math.random() * 2000, 2, .2 * k); tone(u, "square", 300 + Math.random() * 300, 200, .02, .03 * k) } }
  function cartOff(id) { const C = CARS[id]; if (!C) return; delete CARS[id]; if (!ctx) return; const t = ctx.currentTime;
    for (const x of [C.m1, C.m2, C.pw, C.hum]) { x.g.gain.setTargetAtTime(0, t, .05); try { x.o.stop(t + .4) } catch (e) {} } for (const L of [C.L1, C.L2]) { L.g.gain.setTargetAtTime(0, t, .05); try { L.s.stop(t + .4) } catch (e) {} }
    if (C.hs) { C.hs.g.gain.setTargetAtTime(0, t, .05); try { C.hs.s.stop(t + .4) } catch (e) {} }
    if (C.rec) { C.rec.g.gain.setTargetAtTime(0, t, .05); try { C.rec.s.stop(t + .4) } catch (e) {} } }
  function flipCart() {   // v422: prevrátenie – tupý náraz karosérie, praskanie plastu, cinknutie skla, dokotúľanie
    vib(80); if (!ok() || !gate("flip", 600)) return; const t = now();
    tone(t, "sine", 110, 50, .3, .7); nz(t, .35, "lowpass", 1500, .7, .55, .004, 300);
    for (let i = 0; i < 7; i++) { const u = t + .03 + Math.random() * .45; tone(u, "square", 500 + Math.random() * 700, 300, .025, .06); nz(u, .03, "bandpass", 1200 + Math.random() * 1500, 3, .35) }   // plast
    for (let i = 0; i < 6; i++) { const u = t + .08 + Math.random() * .4; nz(u, .012, "highpass", 4500, .7, .25); tone(u, "sine", 3200 + Math.random() * 2800, 0, .12, .045) }   // sklo
    nz(t + .55, .25, "lowpass", 900, .7, .25, .01, 300) }
  function crash(J = 5) { vib(J > 4 ? 70 : 30); if (!ok() || !gate("crash", 200)) return; const t = now(), a = cl(J / 10, .2, 1);
    tone(t, "sine", 90, 45, .25, a * .8); nz(t, .3, "lowpass", 1800, .7, a * .7, .003, 300); tone(t, "sine", 430, 425, .35, a * .14); tone(t, "sine", 1150, 1140, .25, a * .08) }
  function glass() { vib([20, 30, 20]); if (!ok() || !gate("glass", 300)) return; const t = now();
    for (let i = 0; i < 9; i++) { const u = t + Math.random() * .25; nz(u, .012, "highpass", 4500, .7, .35); if (i < 4) tone(u, "sine", 3000 + Math.random() * 3000, 0, .1, .05) } }

  // ---------- ambient: občas vtáky (len v hre / prehľade, pri viditeľnej stránke) ----------
  function chirp() { if (!ok() || document.hidden) return; const t = now(), b = 2600 + Math.random() * 1600, n = 2 + (Math.random() * 4 | 0), d = .07 + Math.random() * .05;
    for (let i = 0; i < n; i++) { const u = t + i * (d + .03 + Math.random() * .04); tone(u, "sine", b * (1 + Math.random() * .15), b * (1.25 + Math.random() * .2), d, .03 + Math.random() * .02, .01) } }
  // v422 (Martin): vtáky (štebot každých 6–18 s) odstránené

  // upratovanie: valenie po 3 s ticha zastaviť (nech nič zbytočne nebeží)
  setInterval(() => { const n = performance.now(); if (RL && n - RL.t > 3000) { try { RL.src.stop() } catch (e) {} RL = null } for (const k of Object.keys(CARS)) if (n - (CARS[k].t || 0) > 4000) cartOff(k) }, 1500);   // v422: vozík, ktorý sa prestal hýbať v hre (bez stop), stíchne

  // ---------- vypínač ----------
  function set(v) { on = !!v; try { localStorage.setItem("fl.snd", on ? "1" : "0") } catch (e) {} if (on) unlock(); if (out) out.gain.setTargetAtTime(on ? .9 : 0, ctx.currentTime, .03);
    if (!on) { for (const k of Object.keys(CARS)) cartOff(k) } for (const b of document.querySelectorAll(".sndb")) b.textContent = on ? "🔊" : "🔇" }
  function button() {
    const top = document.getElementById("top"); if (!top || top.querySelector(".sndb")) return;
    const b = document.createElement("a"); b.className = "sndb"; b.href = "#"; b.setAttribute("aria-label", "Zvuk zapnúť / vypnúť"); b.textContent = on ? "🔊" : "🔇"; b.style.fontSize = "1.15rem";
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); set(!on); if (on) setTimeout(() => cup(.8), 60) }; top.appendChild(b) }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", button); else button();

  // vibrácia: na TV → do mobilu hráča (tvbridge nastaví window.__sfxVib), inak priamo (len kde to telefón podporuje)
  function vib(p) { try { if (window.__sfxVib) window.__sfxVib(p) } catch (e) {} }

  window.SFX = { hit, land, roll, cup, clap, pin, trunk, leaves, stone, knock, chair, water, snap, cart, smoke, cartOff, flipCart, crash, glass, chirp, vib, set, get on() { return on }, get cars() { return Object.keys(CARS) }, get ctx() { return ctx } };
})();
