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
  let ctx = null, out = null, NB = null, mon = null, bad = 0, resets = 0, rebuilds = 0, MSD = null, MEL = null, DIR = 0;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let ROUTE = false; try { ROUTE = (IOS || Q.has("sndms")) && !!(window.MediaStreamAudioDestinationNode && window.MediaStream) && localStorage.getItem("fl.sndm") !== "wa" } catch (e) {}
  const MB = new Float32Array(512);
  /* v437 (Martin 17.12.: „zvuk sa vypína po druhom údere“): bez kompresora (stavový uzol – jedna chybná hodnota NaN ho umlčí natrvalo);
     výstup = obyčajný zisk + monitor, ktorý každú sekundu skontroluje signál a pri NaN / nekonečne výstup postaví nanovo */
  function mkOut() { try { if (out) out.disconnect() } catch (e) {} out = ctx.createGain(); out.gain.value = on ? .85 : 0; mon = ctx.createAnalyser(); mon.fftSize = 512; out.connect(mon);
    /* v438 (Martin: „v tichom režime nejde vôbec“): na iPhone ide celý zvuk cez <audio> prvok (MediaStream) – médium Safari hrá aj pri prepínači tichého režimu, hlasitosť tlačidlami.
       Ak <audio> nejde spustiť, zvuk ide aj priamo (aspoň bez tichého režimu). Vypnúť: localStorage fl.sndm = "wa". */
    if (ROUTE) { try { MSD = ctx.createMediaStreamDestination(); out.connect(MSD); if (!MEL) { MEL = document.createElement("audio"); MEL.setAttribute("playsinline", ""); MEL.setAttribute("x-webkit-airplay", "deny"); MEL.autoplay = true } MEL.srcObject = MSD.stream; DIR = 0; return } catch (e) { MSD = null } }
    out.connect(ctx.destination); DIR = 1 }
  function reset() { resets++; try { if (RL) RL.src.stop() } catch (e) {} RL = null; for (const k of Object.keys(CARS)) { try { cartOff(k) } catch (e) {} delete CARS[k] } for (const k of Object.keys(NITS)) delete NITS[k]; mkOut() }
  /* iOS: po prerušení (iný zvuk, hovor, Siri, prepnutie aplikácie) býva kontext „running“, ale nehrá → pri najbližšom ťuknutí postaviť celý kontext nanovo (nahrávky ostanú) */
  function rebuild() { rebuilds++; const old = ctx; ctx = null; out = null; mon = null; RL = null; for (const k of Object.keys(CARS)) delete CARS[k]; for (const k of Object.keys(NITS)) delete NITS[k]; try { old.onstatechange = null; old.close() } catch (e) {} bad = 0; init() }
  const fin = (x, d = 0) => (typeof x === "number" && isFinite(x)) ? x : d;
  const gates = {}, cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const gate = (k, ms) => { const n = performance.now(); if (gates[k] && n - gates[k] < ms) return false; gates[k] = n; return true };
  function init() {
    if (ctx || !AC) return ctx;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback" } catch (e) {}   // v421: "ambient" = iPhone v tichom režime stlmil všetko (Martin: „zvuky nejdú“); vypína sa 🔊
    try { ctx = new AC({ latencyHint: "interactive" }) } catch (e) { try { ctx = new AC() } catch (_) { return null } }
    ctx.onstatechange = () => { if (ctx && ctx.state !== "running" && !document.hidden && on) bad = 1; setTimeout(wake, 50) };
    mkOut();
    const L = ctx.sampleRate | 0; NB = ctx.createBuffer(1, L, ctx.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1;
    return ctx }
  const ok = () => { if (!on || !ctx) return false; if (ctx.state !== "running") { try { ctx.resume() } catch (e) {} return false } return true };
  function unlock() {
    if (ctx && (bad || ctx.state === "interrupted" || ctx.state === "closed")) rebuild();
    if (!init()) return;
    if (!DRV.st) try { loadS(DRV); loadS(IRN); loadS(CUPS); loadS(TREE); loadS(CHBR); loadS(FLIP); loadS(WROLL); loadS(PUTT); loadS(HARD); loadS(WAT); loadS(TURF); loadS(SAND); loadS(BAGL) } catch (e) {}   // nahrávku drivera načítať hneď (malý súbor), nech prvý odpal už znie z nej
    try { if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback" } catch (e) {}
    if (ctx.state !== "running") { try { ctx.resume() } catch (e) {} try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0) } catch (e) {} }
  }
  // v436 (Martin 17.12.: „zvuk aj keď mám tichý režim“): iOS – popri Web Audio hrá v slučke tiché <audio> (HTML médium) → Safari prepne reláciu na „prehrávanie“,
  // takže zvuk ide aj pri prepínači tichého režimu, hlasitosť tlačidlami. Bez zvuku (🔇) / skrytá stránka = zastavené.
  let SIL = null;
  function silWav() { const n = 22050, b = new ArrayBuffer(44 + n * 2), d = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)) };
    w(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 22050, true); d.setUint32(28, 44100, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" })) }
  function silPlay() { if (!on || document.hidden) return;
    if (MEL && MSD) { if (MEL.paused) try { const p = MEL.play(); if (p && p.then) p.then(() => { if (DIR && out) { try { out.disconnect(ctx.destination) } catch (e) {} DIR = 0 } }, () => { if (!DIR && out && ctx) { out.connect(ctx.destination); DIR = 1 } }) } catch (e) {} return }
    if (!IOS) return; try { if (!SIL) { SIL = document.createElement("audio"); SIL.setAttribute("playsinline", ""); SIL.setAttribute("x-webkit-airplay", "deny"); SIL.loop = true; SIL.preload = "auto"; SIL.src = silWav() }
    if (SIL.paused) { const p = SIL.play(); if (p && p.catch) p.catch(() => {}) } } catch (e) {} }
  function silStop() { try { if (SIL && !SIL.paused) SIL.pause() } catch (e) {} try { if (MEL && !MEL.paused) MEL.pause() } catch (e) {} }
  for (const ev of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(ev, () => { unlock(); silPlay() }, { capture: true, passive: true });
  // v436 (Martin: „občas sa zvuk vypne, najmä po odohraní jamky“): kontext pozastavený / prerušený (iOS „interrupted“) → hneď a potom každú sekundu skúsiť obnoviť
  function wake() { if (ctx && MEL && MSD && MEL.paused && on && !document.hidden) silPlay(); if (!ctx || !on || document.hidden || ctx.state === "running" || ctx.state === "closed") return; try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}) } catch (e) {} }
  setInterval(wake, 1000); addEventListener("pageshow", () => { wake(); silPlay() }); addEventListener("focus", wake);
  if (TV) try { init() } catch (e) {}   // TV: skúsiť hneď (ak prehliadač dovolí autoplay), inak po prvom stlačení klávesu / kliku
  document.addEventListener("visibilitychange", () => { if (document.hidden) silStop(); else silPlay(); if (!ctx) return; try { document.hidden ? ctx.suspend() : ctx.resume() } catch (e) {} });

  // ---------- stavebné prvky ----------
  // šum cez filter s obálkou; f2 = konečná frekvencia (sweep)
  function nz(t, dur, type, f, q, peak, att = .002, f2, dest = out) {
    f = cl(fin(f, 1000), 20, 15000); peak = cl(fin(peak), 0, 2); dur = cl(fin(dur, .05), .005, 3); if (f2) f2 = cl(fin(f2, f), 20, 15000);
    const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random() * .8); s.stop(t + att + dur + .02) }
  function tone(t, type, f, f2, dur, peak, att = .002, dest = out) {
    f = cl(fin(f, 440), 20, 15000); peak = cl(fin(peak), 0, 2); dur = cl(fin(dur, .05), .005, 3); if (f2) f2 = cl(fin(f2, f), 20, 15000);
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + att + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + att + dur + .02) }
  const now = () => ctx.currentTime + .005;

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
  // v439: odpal z piesku = Martinova nahrávka („Sand Wedge Swing and Hit Golf Ball 1“: švih + úder + sprška piesku, 0,96 s), zakaždým mierne iná výška
  const SAND = { url: "sand-hit.wav", offs: [0], len: .96, buf: null, st: 0, last: -1 };
  const TURF = { url: "turf.wav", offs: [0, .35, .7, 1.05], len: .3, buf: null, st: 0, last: -1 };
  function loadS(S) { if (S.st || !ctx) return; S.st = 1; fetch(SND + S.url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => { S.buf = b }).catch(() => { S.st = 2 }) }
  function sample(S, gain, rate, lp) { gain = cl(fin(gain), 0, 1.5); rate = cl(fin(rate, 1), .5, 2); lp = fin(lp); let i = Math.floor(Math.random() * S.offs.length); if (i === S.last) i = (i + 1) % S.offs.length; S.last = i;
    const s = ctx.createBufferSource(); s.buffer = S.buf; s.playbackRate.value = rate; const g = ctx.createGain(); g.gain.value = gain; let n = s;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; s.connect(f); n = f } n.connect(g); g.connect(out); s.start(ctx.currentTime, S.offs[i], S.len / rate + .01) }
  function hit(k, p = .8, good = true, lie = "") {
    p = cl(fin(p, .8), 0, 1); if (!ok()) return; const t = now(), v = cl(.35 + .65 * p, .2, 1);
    loadS(IRN); if (/ž$|^PW$|^SW$/.test(k) && IRN.buf && lie !== "sand") { const wg = k === "PW" || k === "SW"; sample(IRN, (.3 + .7 * p) * (good ? 1 : .85), (wg ? 1.05 : 1) * (good ? 1 : .96) * (1 + (Math.random() - .5) * .04), good ? 0 : 2600); if (lie === "rough") nz(t + .005, .16, "bandpass", 1500, .6, .3 * v, .01, 600); return }
    loadS(DRV); if ((k === "D" || k === "3d" || k === "H") && DRV.buf && lie !== "sand") { sample(DRV, (.3 + .7 * p) * (good ? 1 : .85), (k === "H" ? 1.04 : k === "3d" ? 1.02 : 1) * (good ? 1 : .96) * (1 + (Math.random() - .5) * .04), good ? 0 : 2600); if (lie === "rough") nz(t + .005, .16, "bandpass", 1500, .6, .3 * v, .01, 600); return }
    loadS(PUTT); if (k === "P" && PUTT.buf) { sample(PUTT, .2 + .8 * p, 1 + (Math.random() - .5) * .04, 0); return }
    if (k === "P") { tone(t, "sine", 1250, 1100, .045, .16 * (.4 + .6 * p)); nz(t, .02, "bandpass", 2600, 2, .25 * (.4 + .6 * p)); return }
    loadS(SAND); if (lie === "sand" && k !== "P" && SAND.buf) { sample(SAND, .35 + .65 * p, (good ? 1 : .96) * (1 + (Math.random() - .5) * .08), good ? 0 : 3000); return }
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
  /* v533: hrabanie bunkra – jeden mäkký ťah hrablí po piesku */
  function rake() { if (!ok() || !gate("rake", 260)) return; const t = now(); nz(t, .3, "bandpass", 1500, .8, .1, .08, 900); nz(t + .02, .26, "lowpass", 700, .7, .1, .07, 400) }
  // s: "green" | "grass" | "sand" | "hard" ; v = rýchlosť pri dopade (m/s)
  function land(s, v, nb = 0) {   /* v446 (Martin: „s každým ďalším dopadom zjemniť / stíšiť“): nb = poradie odrazu v údere (0 = prvý dopad) → každý ďalší tichší a tlmenejší */
    v = fin(v); nb = cl(fin(nb), 0, 20); if (!ok() || v < .6 || !gate("land", 60)) return; const t = now(), a = cl(.15 + v / 30, .15, .8) * Math.pow(.5, nb);
    if (nb && (s === "grass" || s === "green") && TURF.buf) { sample(TURF, a * (s === "green" ? .75 : 1.1), .9 + Math.random() * .08, Math.max(500, (s === "green" ? 1600 : 3200) / (1 + nb))); return }
    /* v518: dlažba – travertín = jasnejšie, tvrdšie „tuk“ kameňa; zámková dlažba (kocky v štrku) = hlbšie a tlmenejšie */
    if ((s === "trav" || s === "beh") && HARD.buf) { const tv = s === "trav"; sample(HARD, Math.min(1, a * (tv ? 1.25 : 1.15)), (tv ? 1.1 : .78) + Math.random() * .12, tv ? 0 : 4200); return }
    if (s === "trav" || s === "beh") s = "hard";
    if (s === "hard" && HARD.buf) { sample(HARD, Math.min(1, a * 1.25), .9 + Math.random() * .22, 0); return }
    if (s === "hard") { nz(t, .03, "bandpass", 2600, 2, a * 1.1); tone(t, "triangle", 720, 600, .05, a * .35); return }
    if (s === "green" && TURF.buf) { sample(TURF, a * .75, .95 + Math.random() * .1, 1600); return }
    if (s === "grass" && TURF.buf) { sample(TURF, Math.min(1, a * 1.1), .88 + Math.random() * .1, 0); return }
    if (s === "sand") { nz(t, .2, "lowpass", 1100, .7, a * .9, .004, 300); return }
    if (s === "green") { nz(t, .06, "lowpass", 900, .8, a * .9); tone(t, "sine", 110, 70, .06, a * .5); nz(t, .05, "bandpass", 800, 1.4, a); tone(t, "triangle", 420, 330, .05, a * .3); return }
    nz(t, .08, "lowpass", 600, .8, a); tone(t, "sine", 95, 60, .07, a * .55);
    nz(t, .06, "bandpass", 700, 1.3, a * 1.1); nz(t + .01, .12, "bandpass", 3000, .8, a * .45, .01) }   // v422: tupé „tup“ + šuchot trávy (počuť aj z mobilu)
  let RL = null, rlT = 0, rlJ = 0;   // valenie = stále zapnutý tichý šum, hlasitosť podľa rýchlosti (sám stíchne, keď sa prestane volať)
  function roll(sp, s) {   // v435 (Martin: „rolovanie nie je dobrý zvuk“): bez hučania – jemný tichý šuchot v strednom pásme; green hladký, tráva kolíše, betón zrnitý s kamienkami
    sp = cl(fin(sp), 0, 40); if (!ok()) return; const n = performance.now(); if (n - rlT < 45) return; rlT = n;
    if (!RL) { const src = ctx.createBufferSource(); src.buffer = NB; src.loop = true; const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = .5; const h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 500; const g = ctx.createGain(); g.gain.value = 0;
      src.connect(h); h.connect(f); f.connect(g); g.connect(out); src.start(); RL = { src, f, g, t: n } }
    RL.t = n; const t = ctx.currentTime, gr = s === "green", pave = s === "beh" || s === "trav", hard = s === "hard" || pave;
    if (pave && sp > .15) { rlJ += sp * .05; const D = s === "beh" ? .17 : .55; if (rlJ > D) { rlJ %= D; const a = cl(.006 + sp * .004, 0, .02), q = .9 + Math.random() * .2; nz(t + .005, .008, "bandpass", (s === "beh" ? 1900 : 2600) * q, 2, a); tone(t + .005, "triangle", (s === "beh" ? 900 : 1250) * q, 0, .015, a * .4, .001) } }   /* v518: loptička ťuká cez škáry dlažby */
    const fl = gr ? 1 : 1 + (Math.random() - .5) * (hard ? .3 : .4);
    const tg = sp < .1 ? 0 : cl(sp * (hard ? .0008 : gr ? .0005 : .0004), 0, hard ? .0022 : gr ? .0013 : .0011) * fl;   /* v440 (Martin: „ešte stíš“) ďalších ~2,2× tichšie */   /* v438 (Martin 17.12.: „slabšie, jemnejšie“) ešte ~2,5× tichšie, menej kolísania */
    RL.g.gain.cancelScheduledValues(t); RL.g.gain.setTargetAtTime(tg, t, .07); RL.g.gain.setTargetAtTime(0, t + .14, .08);
    RL.f.frequency.setTargetAtTime((hard ? 1800 : gr ? 1100 : 750) + sp * 60, t, .08) }

  // ---------- jamka, tyčka, prekážky ----------
  // v428: pád do jamky = Martinova nahrávka (SoundKind „Golf ball in hole“, od dopadu 2,69 s, 2,3 s s rachotením); hrá raz pri prvom dopade na dno, ďalšie odskoky už nie
  /* v438 (Martin 17.12.: pád do jamky znie stále rovnako a nahrávka má vrtenie, ktoré loptička nerobí): zvuk jamky sa skladá z udalostí podľa toho, čo loptička v jamke naozaj robí:
     cupIn = vstup (rýchla loptička cinkne o okraj vložky / tyčku, pomalá len ticho spadne), cup = každý dopad na dno (sila podľa rýchlosti, zakaždým trochu iná výška),
     cupSwirl = loptička krúži okolo tyčky (drobné ťukanie o tyčku a šúchanie po vložke, rýchlosť podľa otáčania, doznieva) */
  const cvar = () => 1 + (Math.random() - .5) * .16;
  function cupIn(sp = 0, pinIn = false) { sp = fin(sp); if (CUPS.buf || !ok() || !gate("cupIn", 300)) return; const t = now(), b = cvar();
    if (sp > .9) { const a = cl(sp / 3, .15, .6); nz(t, .012, "bandpass", 2700 * b, 3, a * .5); tone(t, "triangle", 1450 * b, 1300 * b, .04, a * .18, .001); if (pinIn) tone(t + .005, "sine", 2350, 2330, .18, a * .12) }   // cink o okraj vložky / tyčku
    else if (sp > .35) nz(t, .02, "bandpass", 1800 * b, 2, .06) }   // tichý dotyk hrany
  /* v443 (Martin 17.12.: „zvuk keď padne loptička do jamky daj späť“): znova jeho nahrávka cup.wav (v428), raz pri jamke; syntéza v438 len ako záloha */
  const CUPS = { url: "cup.wav", offs: [0], len: 2.27, buf: null, st: 0, last: -1 };
  function cup(v = 1) { v = fin(v, 1); vib(25); if (!ok()) return; loadS(CUPS); if (CUPS.buf) { if (gate("cupS", 2500)) sample(CUPS, cl(.55 + v * .3, .5, 1), 1, 0); return } if (!gate("cup", 45)) return; const t = now(), a = cl(.12 + v * .5, .06, .75), b = cvar();
    nz(t, .018, "bandpass", 1600 * b, 2.2, a * .7); tone(t, "triangle", 760 * b, 640 * b, .05 + a * .04, a * .35, .001); tone(t, "sine", 430 * b, 380 * b, .07 + a * .05, a * .3, .001);   // dutý plastový „tok“ dna
    if (v > .9) tone(t + .003, "sine", 1900 * b, 1800 * b, .03, a * .08, .001) }
  let swT = 0;
  function cupSwirl(sp) { sp = fin(sp); if (CUPS.buf || !ok() || sp < .05) return; const n = performance.now(); if (n - swT < 1000 / cl(3 + sp * 30, 3, 26)) return; swT = n;   // ťuknutia hustejšie pri rýchlejšom krúžení
    const t = now(), a = cl(sp * .25, .015, .14), b = cvar(); nz(t, .01, "bandpass", 2300 * b, 3, a); if (Math.random() < .5) tone(t, "sine", 2350 * b, 2300 * b, .05, a * .25, .001); nz(t, .05, "bandpass", 1200, 1, a * .25, .01) }
  function clap(n = 14, dur = 1.6) { if (!ok()) return; const t0 = now() + .25;   // potlesk: n tlesknutí niekoľkých ľudí
    for (let i = 0; i < n; i++) { const t = t0 + Math.pow(Math.random(), 1.4) * dur; nz(t, .025 + Math.random() * .02, "bandpass", 1000 + Math.random() * 1300, 1.3, .22 + Math.random() * .2) } }
  function pin(a = .5) { vib(20); if (!ok() || !gate("pin", 120)) return; const t = now(), k = cl(a, .15, 1);
    tone(t, "sine", 2350, 2330, .35, .2 * k); tone(t, "sine", 3910, 3900, .22, .1 * k); tone(t, "sine", 5620, 5600, .12, .06 * k); nz(t, .015, "highpass", 4000, .7, .25 * k) }
  function trunk(v = 10) { vib(30); if (!ok() || !gate("trunk", 120)) return; const t = now(), a = cl(v / 25, .2, .9);
    tone(t, "sine", 230, 150, .1, a * .7); nz(t, .05, "bandpass", 850, 3, a * .6); tone(t, "triangle", 520, 480, .04, a * .2) }
  function leaves(n = 8) { if (!ok() || !gate("leaves", 150)) return; const t = now(), a = cl(n / 26, .08, .45);
    nz(t, .3, "highpass", 2600, .6, a * .5, .02); nz(t + .05, .25, "bandpass", 4500, 1, a * .35, .03, 3000) }
  // v626 (Martin 28.12.: „nech je tam zvuk ako keď listie šuchoce“): vozík sa trie o tuju – prekrývajúce sa mäkké šuchnutia + drobné ťuknutia vetvičiek, hustota a sila podľa rýchlosti
  function rustle(v = 3, q = .5) { v = Math.abs(fin(v, 3)); if (!ok() || !gate("rustle", cl(170 - v * 9, 70, 170))) return; const t = now(), a = cl(.07 + v * .018, .07, .26) * (.6 + .4 * cl(q, 0, 1)) * (.7 + Math.random() * .6), d = .14 + Math.random() * .16;
    nz(t, d, "bandpass", 2600 + Math.random() * 2200, .7, a, .03 + Math.random() * .03, 1800 + Math.random() * 1600); nz(t + Math.random() * .04, d * .7, "highpass", 5200, .5, a * .4, .02);
    for (let i = 0; i < 2; i++) if (Math.random() < .5) nz(t + Math.random() * .12, .012, "bandpass", 1800 + Math.random() * 1800, 2.5, a * .8, .001) }
  function stone(v = 8) { if (!ok() || !gate("stone", 70)) return; const t = now(), a = cl(v / 20, .15, .9);
    if (HARD.buf) { sample(HARD, a, 1.05 + Math.random() * .2, 0); return }
    nz(t, .025, "bandpass", 3400, 2.5, a); tone(t, "triangle", 1600, 1350, .035, a * .25) }
  function knock(v = 8, metal) { if (metal) { iron(v, "sheet"); return } if (!ok() || !gate("knock", 90)) return; const t = now(), a = cl(v / 25, .15, .8);
    tone(t, "sine", 300, 210, .12, a * .6); nz(t, .06, "bandpass", 1000, 2, a * .5) }
  /* v564 (Martin 23.12.: „celkovo ten zvuk vymaž… hrable – je to železo, musí to tak znieť“): starý spoločný „plech“ (SFX.metal, čisté tóny 410–3390 Hz) je zrušený, nevracať.
     Železo = tvrdý úder + módy ohybu tyče (pomery 1 : 2,76 : 5,4 : 8,9), každý mód ako dvojica blízkych tónov → drsný kovový zvuk namiesto čistého cinknutia, krátko doznie.
     m: "rake" hrable, "pole" rúrka (značka, zábradlie), "heavy" hrubé železo (brána, billboard), "wire" drôtené košíky, "sheet" tenký plech (kôš, skrinka, karoséria vozíka)
     [základ Hz, doznievanie s, hlasitosť, počet dohrkotaní, dĺžka hrkotu s]; cart = náraz vozíkom (nárazník + hrkot), inak loptička (jeden úder) */
  const IRON = { rake: [690, .62, .7, 5, .42], pole: [500, .45, 1.1, 2, .3], heavy: [285, .75, 1, 1, .25], wire: [1050, .13, 1.3, 11, .5] };
  function strike(t, f0, dec, g) { nz(t, .007, "bandpass", cl(f0 * 4.2, 1800, 4200), 1, g * 1.1, .001);
    for (const [r, k, d] of [[1, .2, 1], [2.76, .24, .8], [5.4, .13, .5], [8.93, .05, .3]]) { const f = f0 * r; if (f > 7500) break; tone(t, r < 2 ? "triangle" : "sine", f, f * .998, dec * d, g * k, .001); tone(t, "sine", f * 1.037, f * 1.034, dec * d * .8, g * k * .6, .001) } }
  function iron(v = 8, m = "sheet", cart = false) { v = fin(v, 8); if (!ok() || !gate("iron", 90)) return; const t = now(), a = cl(v / 20, .16, .85), b = cvar(), K = IRON[m];
    if (cart) { vib(30); nz(t, .05, "bandpass", 520 * b, 1.4, a * .6, .002, 380) }
    if (!K) { /* plech: tupé „plesk“ s prehnutím, bez zvonenia */
      for (const [d, k] of cart ? [[0, 1], [.05 + Math.random() * .03, .45], [.14 + Math.random() * .05, .2]] : [[0, .8]]) { const u = t + d; nz(u, .11, "bandpass", 1050 * b, 1.8, a * k * 1.7, .001, 700); nz(u, .045, "bandpass", 2500 * b, 1.5, a * k * .8, .001);
        for (let i = 0; i < 4; i++) { const f = (520 + i * 430 + Math.random() * 260) * b; tone(u, "triangle", f, f * .93, .09 + Math.random() * .07, a * k * .2, .001) } } return }
    const [f0, dec, g, n, D] = K; strike(t + (cart ? .004 : 0), f0 * b, dec * (.8 + a * .4), a * g);
    if (cart) for (let i = 0; i < n; i++) { const x = (i + .5 + Math.random() * .5) / n; strike(t + .05 + Math.pow(x, 1.3) * D, f0 * b * (.88 + Math.random() * .3), dec * .45, a * g * (.25 + Math.random() * .35) * (1 - x * .75)) }
    else if (m === "rake") strike(t + .035 + Math.random() * .015, f0 * b * 1.18, dec * .35, a * .22) }   /* loptička: hrable po údere jemne ťuknú o zem */
  /* v565 (Martin 23.12.: „nie je to retiazka, je to natiahnuté lano / špagát, takže bude mať iný zvuk“): hrkot reťaze (v562) zrušený.
     bump = tupý plastový nárazník (spoločný, zaznie raz); postHit = nárazník + krátke tlmené železo stĺpika;
     ropeHit = nárazník ticho + napnuté lano sa šúchne po plaste a mäkko pleskne o zem; tear = navyše krátke suché roztrhnutie vlákien. Lano nemá žiadny kovový tón. */
  function bump(t, a, b) { if (!gate("chB", 160)) return; vib(30); nz(t, .05, "bandpass", 620 * b, 1.6, a * .8, .002, 420); tone(t, "triangle", 430 * b, 300 * b, .07, a * .4); nz(t, .018, "bandpass", 1500 * b, 1.8, a * .45, .001) }
  function postHit(v = 3) { v = fin(v, 3); if (!ok() || !gate("chP", 160)) return; const t = now(), a = cl(.35 + v / 12, .4, 1), b = cvar(); bump(t, a, b);
    const u = t + .006; nz(u, .01, "bandpass", 2600, 1.5, a * .4, .001); for (const [f, g, d] of [[540, .24, .2], [1270, .2, .15], [2180, .11, .1]]) tone(u, "triangle", f * b, f * b * .985, d, a * g, .001) }
  function ropeHit(v = 3, tear = false) { v = fin(v, 3); if (!ok() || !gate("rope", 250)) return; const t = now(), a = cl(.35 + v / 12, .4, 1), b = cvar(); bump(t, a * .6, b);
    nz(t + .005, .3, "bandpass", 900 * b, 1, a * 1.1, .03, 1700 * b);   // šuchnutie napnutého lana
    if (tear) { nz(t + .05, .05, "bandpass", 1500 * b, .9, a * .8, .001, 800); for (let i = 0; i < 9; i++) nz(t + .02 + Math.random() * .07, .006 + Math.random() * .008, "bandpass", 1700 + Math.random() * 1500, 1.2, a * (.25 + Math.random() * .35), .001) }   // vlákna prasknú
    for (const [d, k] of [[.34, 1], [.43 + Math.random() * .04, .5]]) nz(t + d, .16, "bandpass", 600 * b, .9, a * .8 * k, .008, 420) }   // mäkké plesnutie na zem
  function plastic(v = 8) { if (!ok() || !gate("plastic", 90)) return; const t = now(), a = cl(v / 22, .15, .85), b = 1 + (Math.random() - .5) * .1;   // plexisklo: dutý tupý „tok“, krátke
    nz(t, .02, "bandpass", 1900 * b, 2.5, a * .7); nz(t, .07, "bandpass", 850 * b, 4, a * .55); tone(t, "triangle", 620 * b, 520 * b, .06, a * .3, .001); tone(t, "sine", 1240 * b, 1180 * b, .035, a * .1, .001) }
  function chair(v = 3) { if (!ok() || !gate("chair", 250)) return; loadS(TREE); const a = cl(v / 8, .15, .6);   /* v466 (Martin): bez starého „cinkania“ – drevený úder ako strom, tichší a vyšší */
    if (TREE.buf) { sample(TREE, .12 + a * .25, 1.15 + Math.random() * .15, 0); return } const t = now(); tone(t, "sine", 260, 170, .1, a * .4, .002); nz(t, .05, "bandpass", 900, 2.5, a * .4) }
  /* v566 (Martin 23.12.: „použi tento zvuk na rozbíjanie stoličiek“): rozbitá stolička = jeho nahrávka „Chairs Break Crash Pieces Move“ (3,445–5,0 s: rana + dopadajúce kusy).
     Prevrátená stolička ostáva pri chair(). Viac stoličiek tesne po sebe: ďalšie sú tichšie, aby sa rany nesčítali. */
  const CHBR = { url: "chair-break.wav", offs: [0], len: 1.55, buf: null, st: 0, last: -1 };
  let chbT = -1e9;
  function chairBreak(v = 4) { v = fin(v, 4); if (!ok()) return; loadS(CHBR); if (!CHBR.buf) { chair(v); return }
    const n = performance.now(); gates.chair = n;   /* vozík / loptička po náraze volá aj chair() – pri rozbití má znieť len nahrávka */
    if (n - chbT < 120) return; const near = n - chbT < 900; chbT = n; vib(40); sample(CHBR, cl(.2 + v * .025, .22, .42) * (near ? .55 : 1), .94 + Math.random() * .14, 0) }
  /* v574 (Martin 25.12.: „ten zvuk zábradlia nie je dobrý, odstráň ho, prípadne použi len niečo, čo sa hodí“): škrípavá nahrávka z v573 je zrušená, nevracať.
     Zvodidlo = tupý náraz do hrubého železa ako brána; šúchanie pozdĺž = len jeden tichý dotyk */
  function rail(v = 4, slide = false) { v = fin(v, 4); if (!ok() || !gate("rail", 850)) return; if (slide) iron(Math.min(v, 6) * .5, "heavy"); else iron(Math.min(v, 14), "heavy", true) }
  function water(big) { vib([40, 40, 60]); if (!ok() || !gate("water", 300)) return; const t = now(), k = big ? 1.2 : .8;
    if (WAT.buf && !big) { sample(WAT, .9, .94 + Math.random() * .12, 0); return }   // vozík vo vode (big) ostáva syntetický – väčšie čľupnutie
    nz(t, big ? .7 : .45, "bandpass", 1600, .8, .55 * k, .01, 350); nz(t, .12, "lowpass", 500, .8, .4 * k);
    tone(t + .02, "sine", 280, 900, .08, .2 * k);   // „plop“
    for (let i = 0; i < (big ? 7 : 4); i++) tone(t + .25 + Math.random() * (big ? 1.4 : .7), "sine", 450 + Math.random() * 400, 900 + Math.random() * 700, .045, .07 * k) }   // bublinky
  // v447 (Martin 17.12.: „skotúľa sa do vody – nemá mať ten istý zvuk ako keď do vody padne“): vkotúľanie = krátky tichý úsek jeho nahrávky „Flowing Water“ (1,0–1,75 s), bez šplechu
  const WROLL = { url: "water-roll.wav", offs: [0], len: .75, buf: null, st: 0, last: -1 };
  function waterRoll() { vib(20); if (!ok() || !gate("water", 300)) return; loadS(WROLL); if (WROLL.buf) { sample(WROLL, .3, .95 + Math.random() * .1, 0); return } const t = now(); tone(t, "sine", 300, 700, .06, .05); nz(t, .3, "bandpass", 900, .8, .06, .02, 500) }
  function snap() { if (!ok() || !gate("snap", 200)) return; const t = now(); nz(t, .05, "bandpass", 2000, 1.5, .5); tone(t, "triangle", 900, 400, .08, .2) }

  // ---------- vozík ----------
  const CARS = {};
  // v423: skutočná nahrávka elektrického vozíka od Martina (Electric Golf Cart FREE.mp3, ustálený úsek 19,8–23,8 s, bezšvíková slučka, mono 22 kHz) – viď 3d/snd/README.md
  const SND = (() => { try { return new URL("../snd/", document.currentScript.src).href } catch (e) { return "snd/" } })();
  let CB = null, CBst = 0;
  function loadCB() { if (CBst) return; CBst = 1; fetch(SND + "cart-ev.wav").then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => { CB = b }).catch(() => { CBst = 2 }) }
  // v434 (Martin 16.12.: nahrávky vozíka „vôbec nie sú dobré“, navrhni sám; dôležité: zvuk podľa povrchu):
  // elektrický golfový vozík je tichý – počuť hlavne KOLESÁ. Motor = len jemné kňučanie (pri plyne zreteľnejšie), žiadne hučanie.
  // Každý povrch má vlastný charakter a vlastné drobné udalosti viazané na prejdenú vzdialenosť / rýchlosť:
  //  betón/cesta – hladké šumenie pneumatík + „ta-dum“ cez dilatačné škáry každé 3 m (predné a zadné koleso), občas kamienok
  //  tráva – mäkký šuchot stebiel (rýchlo kolíše) + občas tupý hrboľ a cinknutie palíc v bagu
  //  green/odpalisko – takmer ticho, len jemný hladký šum
  //  piesok – chrumkanie: hustý dážď krátkych zrniek podľa rýchlosti + tlmený šum
  //  voda – čľapot a šplechy, motor viac zaberá
  //  vo vzduchu – kolesá stíchnu, motor sa vytočí
  const SURF = {   // v435: šum kolies len tichý a nízko-stredný (nie široký „vysávač“); povrch spoznať hlavne podľa udalostí (škáry, kamienky, hrbole, zrnká, čľapot)
    hard: { l1: ["lowpass", 700, .7, .0025], l2: ["bandpass", 1800, 1, .0006, .1], g: 3, b: .3, joint: 3 },
    grass: { l1: ["lowpass", 450, .7, .0012], l2: ["bandpass", 2400, 1.2, .0018, .7], g: 0, b: 1.1 },
    green: { l1: ["lowpass", 400, .7, .0006], l2: ["bandpass", 2000, 1, .0004, .2], g: 0, b: .05 },
    tee: { l1: ["lowpass", 420, .7, .0008], l2: ["bandpass", 2200, 1, .0006, .3], g: 0, b: .2 },
    sand: { l1: ["lowpass", 600, .7, .0015], l2: ["bandpass", 2200, 1.2, .002, .6], g: 90, b: .3, load: .4 },
    water: { l1: ["lowpass", 700, .7, .003], l2: ["bandpass", 1200, .8, .006, .9], g: 0, b: 2.5, load: .3, wet: 1 },
    air: { l1: ["lowpass", 400, .7, 0], l2: ["bandpass", 2000, 1, 0, 0], g: 0, b: 0, load: -.3 } };
  /* v437 (Martin 17.12.: „má byť tichší, bez šumov, ako elektrické auto“): vozík = LEN čistý tichý tón elektromotora, žiadny šum kolies ani klepot.
     Výška plynulo rastie s rýchlosťou (ako elektromobil), dve mierne rozladené sínusovky = mäkký „spev“ bez zvonenia, slabá oktáva navrch.
     Povrch / stúpanie / piesok / voda = motor viac zaberá → o kúsok hlasnejší a nižší; vo vzduchu sa vytočí; pri dobiehaní bez plynu takmer ticho. */
  /* v464 (Martin 19.12.: pri rýchlej jazde „akoby sa to opakovalo, hlasitosť pulzuje, príliš vysoký, prenikavý“ → hrubší tón):
     príčiny: dve rozladené sínusovky (×1.004) dávali zázneje 1–4 Hz = pulzovanie; tón rástol až na 900 Hz + oktáva 1800 Hz = pílenie;
     šum kolies bol 1 s slučka bieleho šumu (počuť opakovanie) + náhodné kolísanie hlasitosti každú snímku; škáry každé 3 m pri 25 m/s = rapot.
     teraz: motor = nízky hrubý tón (pílová vlna + sínus + subharmonická na tej istej frekvencii → žiadne zázneje) cez low-pass,
     výška len mierne s rýchlosťou (95 → max ~180 Hz), hlasitosť plynulá (bez náhody); kolesá = 8 s hnedý šum s prelínaným švom, pomalý drift, škáry len do 8 m/s. */
  const CNB = {};
  function cartNoise(k = .93) { if (CNB[k]) return CNB[k]; const R = ctx.sampleRate, L = R * 8, X = R | 0, b = ctx.createBuffer(1, L + X, R), d = b.getChannelData(0); let y = 0, m = 0;
    for (let i = 0; i < L + X; i++) { y = y * k + (Math.random() * 2 - 1) * .3; d[i] = y; m = Math.max(m, Math.abs(y)) }
    const o = ctx.createBuffer(1, L, R), q = o.getChannelData(0); for (let i = 0; i < L; i++) q[i] = d[i + X] / m;
    for (let i = 0; i < X; i++) { const w = i / X; q[i] = (d[i + X] * w + d[i + L] * (1 - w)) / m }   // prelínanie konca do začiatku = bez zrazu
    return CNB[k] = o }
  function cart(id, v, thr, dead, sf = "grass", grade = 0) {
    v = cl(fin(v), -40, 40); grade = cl(fin(grade), -1, 1);
    if (!ok()) return; let C = CARS[id]; const t = ctx.currentTime, sp = Math.abs(v), P = SURF[sf] || SURF.grass, pn = performance.now();
    if (!C) { const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600; lp.Q.value = .4; const mg = ctx.createGain(); mg.gain.value = 0; lp.connect(mg); mg.connect(out);
      const mk = (ty, a) => { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = 100; const g = ctx.createGain(); g.gain.value = a; o.connect(g); g.connect(lp); o.start(); return { o, g } };
      C = CARS[id] = { m1: mk("sawtooth", .45), m2: mk("sine", 1), m3: mk("sine", .7), lp, mg, n: 0, sf: null } }
    C.t = pn; if (++C.n % 3) return;   // stačí každá 3. snímka
    if (C.sf !== sf) { const was = C.sf; C.sf = sf; if (sf === "water" && was && sp > 1) water() }
    const load = thr && !dead ? 1 : 0, up = cl(grade * (v >= 0 ? 1 : -1) * 3, -.15, .3), ld = Math.max(0, load * (1 + (P.load || 0)) + up);
    const f = Math.min(180, 95 + sp * 3.4) * (1 - ld * .03) + (sf === "air" && load ? 12 : 0);
    C.m1.o.frequency.setTargetAtTime(f, t, .35); C.m2.o.frequency.setTargetAtTime(f, t, .35); C.m3.o.frequency.setTargetAtTime(f / 2, t, .35);
    C.lp.frequency.setTargetAtTime(520 + Math.min(1, sp / 25) * 280 + ld * 60, t, .4);
    const mgv = dead || sp < .05 && !load ? 0 : .002 + Math.min(1, sp / 12) * .002 + ld * .0008;
    C.mg.gain.setTargetAtTime(mgv, t, .4);
    /* v470 (Martin 19.12.: „nepočujem rozdiel na rôznych povrchoch“): kolesá = 2 vrstvy (nízka hnedá + vysoká biela, obe 8 s bez slučky),
       každý povrch iné pásmo a hlasitosť v 0,4–5 kHz (aj na iPhone reproduktore), nad hrubým motorom (~100–800 Hz):
       chodník = hladký stály hukot ~800 Hz + jemné „tuk“ škár; tráva = šuchot ~2,8 kHz, pomaly sa vlní; piesok = drsné chrumkanie (highpass + husté zrnká);
       voda = špliechanie ~1–1,5 kHz + čľupnutia; green/odpalisko = takmer ticho, jemný hladký šum. Pri prechode na iný povrch krátky signál povrchu. */
    const T = TIRE[sf] || TIRE.grass;
    if (!C.tr) { const lay = (k) => { const src = ctx.createBufferSource(); src.buffer = cartNoise(k); src.loop = true; const f = ctx.createBiquadFilter(); const g = ctx.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(out); src.start(0, Math.random() * 8); return { s: src, f, g } };
      C.tr = { lo: lay(.93), hi: lay(0), w: 1, wt: 1, jd: 0, sf: sf } }
    if (C.tr.sf !== sf) { const was = C.tr.sf; C.tr.sf = sf; if (was && sp > 1.5) surfCue(sf, Math.min(1, sp / 10) * (HARDK[sf] && HARDK[was] ? .4 : 1)) }
    if (Math.random() < .15) C.tr.wt = 1 + (Math.random() - .5) * 2 * T.dr; C.tr.w += (C.tr.wt - C.tr.w) * .12;   // pomalé nepravidelné vlnenie (nie periodické)
    const tv = Math.min(1, sp / 8), tk = dead && sp < .05 ? 0 : tv * Math.sqrt(tv), set = (L, X, m) => { L.f.type = X[0]; L.f.frequency.setTargetAtTime(X[1] * (.85 + .3 * tv), t, .25); L.f.Q.setTargetAtTime(X[2], t, .25); L.g.gain.setTargetAtTime(X[3] * tk * m, t, .2) };
    set(C.tr.lo, T.lo, 1); set(C.tr.hi, T.hi, C.tr.w);
    /* v518 (Martin 22.12.: „zvuk na tých dlažbách sa nemení“): dlažba = tretia vrstva, prejazd cez škáry (paveBuf), rýchlosť prehrávania = rýchlosť vozíka */
    if (T.pv && !C.tr.pv && sp > .3) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = "lowpass"; f.frequency.value = 3000; g.gain.value = 0; s.loop = true; s.connect(f); f.connect(g); g.connect(out); s.buffer = paveBuf(sf); s.start(0, Math.random() * 6); C.tr.pv = { s, f, g, k: sf } }
    if (C.tr.pv) { const V = C.tr.pv; if (T.pv && V.k !== sf) { V.g.gain.setTargetAtTime(0, t, .06); try { V.s.stop(t + .4) } catch (e) {} C.tr.pv = null }
      else { V.s.playbackRate.setTargetAtTime(cl(sp / 6, .4, 2.6), t, .12); V.g.gain.setTargetAtTime(T.pv ? T.pv * Math.min(1, sp / 4) * (sp > 9 ? Math.pow(9 / sp, .8) : 1) * (tk ? 1 : 0) : 0, t, .1) } }
    if (sp > .8 && sf !== "air") { const dt = .05;   // ~ 3 snímky
      if (T.joint && sp < 14) { C.tr.jd += sp * dt; if (C.tr.jd > T.joint) { C.tr.jd -= T.joint * (.9 + Math.random() * .2); softJoint(Math.min(1, sp / 10)) } }
      if (T.grain) for (let i = 0; i < 3; i++) if (Math.random() < T.grain * tv) { const u = now() + Math.random() * .05; nz(u, .006 + Math.random() * .006, "bandpass", 2500 + Math.random() * 3000, 2, (.02 + Math.random() * .02) * tv) }
      if (T.bump && Math.random() < T.bump * tv) { const u = now(); tone(u, "sine", 320, 220, .05, .03 * tv); nz(u, .04, "bandpass", 900, 1, .02 * tv) }
      if (T.wet && Math.random() < .2 * tv) plopS() } }
  const HARDK = { hard: 1, beh: 1, trav: 1 };
  const TIRE = {
    hard: { lo: ["bandpass", 800, .9, .016], hi: ["bandpass", 1700, 1.2, .003], dr: .03, joint: 3 },
    beh: { lo: ["bandpass", 560, .8, .010], hi: ["bandpass", 1400, 1, .002], dr: .04, pv: .03 },   // v518: zámková dlažba – husté drobné „drrr“ škár (každých 14 cm)
    trav: { lo: ["bandpass", 1050, .8, .010], hi: ["bandpass", 2300, .9, .003], dr: .03, pv: .022 },   // v518: travertín – hladké platne, občasné mäkké „tk-tk“ (predné + zadné koleso)
    grass: { lo: ["lowpass", 350, .6, .004], hi: ["bandpass", 2800, .9, .012], dr: .3, bump: .06 },
    green: { lo: ["lowpass", 400, .6, .002], hi: ["bandpass", 1800, .7, .0015], dr: .05 },
    tee: { lo: ["lowpass", 450, .6, .003], hi: ["bandpass", 2000, .7, .0025], dr: .08 },
    sand: { lo: ["bandpass", 550, .8, .005], hi: ["highpass", 3200, .7, .010], dr: .2, grain: .6 },
    water: { lo: ["bandpass", 950, .7, .012], hi: ["bandpass", 1500, .9, .010], dr: .45, wet: 1 },
    air: { lo: ["lowpass", 400, .6, 0], hi: ["bandpass", 2000, .7, 0], dr: 0 } };
  // v518: 6 s prejazdu cez škáry pri 6 m/s, nepravidelné rozostupy, bez počuteľného švu (ťuknutia idú cez koniec do začiatku); predná a zadná náprava 1,65 m od seba
  const PVB = {};
  function paveBuf(k) { if (PVB[k] && PVB[k].sampleRate === ctx.sampleRate) return PVB[k]; const R = ctx.sampleRate, L = R * 6 | 0, b = ctx.createBuffer(1, L, R), d = b.getChannelData(0), V = 6, beh = k === "beh";
    const tick = (m, a) => { const f = (beh ? 1300 : 850) * (.75 + Math.random() * .5), T = beh ? .0035 : .008, N = R * T * 5 | 0, i0 = m / V * R | 0; let y = 0;
      for (let i = 0; i < N; i++) { const s = i / R, e = Math.min(1, s / .0006) * Math.exp(-s / T); y = y * .7 + (Math.random() * 2 - 1) * .3; d[(i0 + i) % L] += a * e * (Math.sin(6.2832 * f * s) * .6 + y * 1.2) } };
    for (let m = 0; m < V * 6 - .05;) { const a = beh ? .5 + Math.random() * .7 : .4 + Math.random() * .8; tick(m, a); tick(m + 1.65, a * .8); m += beh ? .14 * (.88 + Math.random() * .24) : .4 + Math.random() * .5 }
    let q = 0; for (let i = 0; i < L; i++) q += d[i] * d[i]; q = .2 / Math.sqrt(q / L || 1); for (let i = 0; i < L; i++) d[i] *= q; return PVB[k] = b }
  function surfCue(sf, a) { const t = now();   // krátky „prechod“: obrubník na cestu, zachrumkanie do piesku, žuchnutie do trávy
    if (sf === "hard" || sf === "beh" || sf === "trav") { tone(t, "sine", 420, 300, .05, .05 * a); nz(t, .03, "bandpass", 1500, 1, .04 * a) }
    else if (sf === "sand") { for (let i = 0; i < 8; i++) nz(t + Math.random() * .15, .01, "bandpass", 2500 + Math.random() * 3000, 2, .05 * a) }
    else if (sf === "grass") nz(t, .18, "bandpass", 2600, .8, .04 * a, .03, 1500) }
  function softJoint(a) { if (!ok()) return; const t = now(); for (const d of [0, .07 + Math.random() * .03]) { tone(t + d, "sine", 380, 300, .04, .025 * a); nz(t + d, .02, "lowpass", 1200, .7, .02 * a) } }   // škára: predné + zadné koleso, jemne
  const RECS = { hard: { lp: 6000, r: 1, g: 1, wob: .02 }, grass: { lp: 2600, r: .98, g: .9, wob: .12 }, green: { lp: 2200, r: 1, g: .7, wob: .02 }, tee: { lp: 2400, r: 1, g: .75, wob: .04 },
    sand: { lp: 1500, r: .9, g: 1.1, wob: .2 }, water: { lp: 900, r: .85, g: 1.2, wob: .3 }, air: { lp: 5000, r: 1.15, g: .6, wob: 0 } };
  function jointS(a) { if (!ok()) return; const t = now(); for (const d of [0, .07 + Math.random() * .03]) { tone(t + d, "sine", 180, 110, .05, .12 * a); nz(t + d, .025, "bandpass", 1500, 1.5, .12 * a) } }   // dilatačná škára: predné + zadné koleso
  function pebbleS(d = 0) { if (!ok()) return; const t = now() + d; nz(t, .008, "highpass", 3500, .7, .06 + Math.random() * .06) }
  function relayS() { if (!ok()) return; const t = now(); nz(t, .01, "bandpass", 2500, 3, .12); tone(t, "square", 1200, 900, .012, .02) }
  function bumpS(a) { if (!ok()) return; const t = now(); tone(t, "sine", 120, 70, .09, .35 * a); nz(t, .05, "bandpass", 700, 1.5, .3 * a); if (Math.random() < .6) { const u = t + .03 + Math.random() * .05; tone(u, "square", 900 + Math.random() * 500, 600, .02, .035 * a); nz(u, .02, "bandpass", 2500, 3, .15 * a) } }   // hrboľ + zarachotenie karosérie/palíc
  function grainS(d = 0) { if (!ok()) return; const t = now() + d; nz(t, .01, "bandpass", 2500 + Math.random() * 3000, 2, .05 + Math.random() * .05) }
  function plopS() { if (!ok()) return; const t = now(); tone(t, "sine", 350 + Math.random() * 300, 900 + Math.random() * 500, .05, .06); nz(t, .12, "bandpass", 1300, .8, .12, .01, 600) }
  function smoke(id, d) {   // v422 (Martin: „zvuk aj keď z vozíka dymí“): syčanie spod kapoty (silnejšie pri silnom dyme) + občas prasknutie
    if (!ok()) return; const C = CARS[id]; if (!C) return; const t = ctx.currentTime;
    if (!C.hs) { const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2500; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); C.hs = { s, g } }
    const k = d >= 8.5 ? 1 : .55; C.hs.g.gain.cancelScheduledValues(t); C.hs.g.gain.setTargetAtTime(.03 * k, t, .15); C.hs.g.gain.setTargetAtTime(0, t + .4, .2);
    if (Math.random() < .06 * k) { const u = now(); nz(u, .015, "bandpass", 1800 + Math.random() * 2000, 2, .2 * k); tone(u, "square", 300 + Math.random() * 300, 200, .02, .03 * k) } }
  // v714 (Martin 30.12.: „k tomu turbu pridaj aj nejaký zvukový efekt“): nitro vo vozíku – zážih („buch“ + vzdych), kým sa drží, hukot plameňa s jemným roztáčaním turba,
  // pri pustení odfuk a pár prasknutí. Šum je 8 s bez švu (cartNoise) a kolíše nepravidelne, žiadne zázneje ani pulzovanie. Volá sa každú snímku z cart.js: on = tryská.
  const NITS = {};
  function nitro(id, act) { let N = NITS[id]; if (!act) { if (N) nitroOff(id); return } if (!ok()) return; const t = ctx.currentTime, pn = performance.now();
    if (!N) { const mk = (k, ty, f0, f1, q, T) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = cartNoise(k); s.loop = true; f.type = ty; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.setTargetAtTime(f1, t, T); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(0, Math.random() * 7); return { s, g } };
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(190, t); o.frequency.setTargetAtTime(560, t, .7); og.gain.value = 0; o.connect(og); og.connect(out); o.start();
      N = NITS[id] = { L: [mk(.93, "bandpass", 260, 620, .5, .5), mk(0, "bandpass", 900, 2100, .7, .45), { s: o, g: og }], t0: pn, w: 1, wt: 1, n: 0 };
      const u = now(), a = gate("nitro" + id, 500) ? 1 : .4; tone(u, "sine", 170, 60, .2, .5 * a); tone(u, "triangle", 340, 150, .1, .22 * a); nz(u, .05, "bandpass", 1300, 1, .4 * a, .001); nz(u + .01, .42, "bandpass", 500, .7, .3 * a, .07, 2600) }
    N.t = pn; if (N.n++ % 3) return; if (Math.random() < .25) N.wt = 1 + (Math.random() - .5) * .4; N.w += (N.wt - N.w) * .2;
    [[.34, .1], [.028, .15], [.008, .5]].forEach(([g, T], i) => { const p = N.L[i].g.gain; p.cancelScheduledValues(t); p.setTargetAtTime(g * (i < 2 ? N.w : 1), t, T); p.setTargetAtTime(0, t + .5, .08) });
    if (Math.random() < .05) nz(now(), .025, "bandpass", 700 + Math.random() * 700, 1.2, .1, .001) }
  function nitroOff(id) { const N = NITS[id]; if (!N) return; delete NITS[id]; if (!ctx) return; const t = ctx.currentTime, h = cl((performance.now() - N.t0) / 900, .25, 1);
    for (const x of N.L) { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .05); try { x.s.stop(t + .5) } catch (e) {} } if (!ok()) return;
    const u = now(); nz(u, .38 * h + .08, "bandpass", 3400, .8, .17 * h, .012, 900);
    for (const d of [.16, .27, .41]) if (Math.random() < .8 * h) { const v = u + d + Math.random() * .05; nz(v, .035, "bandpass", 850 + Math.random() * 500, 1, .26 * h, .001); tone(v, "sine", 210, 90, .05, .2 * h) } }
  function cartOff(id) { nitroOff(id); const C = CARS[id]; if (!C) return; delete CARS[id]; if (!ctx) return; const t = ctx.currentTime;
    if (C.mg) C.mg.gain.setTargetAtTime(0, t, .05); for (const x of [C.m1, C.m2, C.m3]) if (x) { x.g.gain.setTargetAtTime(0, t, .05); try { x.o.stop(t + .4) } catch (e) {} }
    if (C.hs) { C.hs.g.gain.setTargetAtTime(0, t, .05); try { C.hs.s.stop(t + .4) } catch (e) {} }
    if (C.tr) for (const L of [C.tr.lo, C.tr.hi, C.tr.pv]) if (L) { L.g.gain.setTargetAtTime(0, t, .05); try { L.s.stop(t + .4) } catch (e) {} }
    if (C.rec) { C.rec.g.gain.setTargetAtTime(0, t, .05); try { C.rec.s.stop(t + .4) } catch (e) {} } }
  // v445 (Martin 17.12.): prevrátenie = jeho nahrávka „Heavy Car Impact SFX Glass Metal“ (náraz, plech, sklo; 1,28 s); hrá raz, keď vozík dopadne na bok
  const FLIP = { url: "flip.wav", offs: [0], len: 1.28, buf: null, st: 0, last: -1 };
  function flipCart() {   // v422: prevrátenie – tupý náraz karosérie, praskanie plastu, cinknutie skla, dokotúľanie (záloha)
    vib(80); if (!ok() || !gate("flip", 600)) return; const t = now(); loadS(FLIP); if (FLIP.buf) { sample(FLIP, .18, .96 + Math.random() * .08, 0); return }
    tone(t, "sine", 110, 50, .3, .7); nz(t, .35, "lowpass", 1500, .7, .55, .004, 300);
    for (let i = 0; i < 7; i++) { const u = t + .03 + Math.random() * .45; tone(u, "square", 500 + Math.random() * 700, 300, .025, .06); nz(u, .03, "bandpass", 1200 + Math.random() * 1500, 3, .35) }   // plast
    for (let i = 0; i < 6; i++) { const u = t + .08 + Math.random() * .4; nz(u, .012, "highpass", 4500, .7, .25); tone(u, "sine", 3200 + Math.random() * 2800, 0, .12, .045) }   // sklo
    nz(t + .55, .25, "lowpass", 900, .7, .25, .01, 300) }
  /* v443 (Martin 17.12.: dopad a náraz vozíka „nemá dobrý zvuk a nemá byť rovnaký“): podľa toho, do čoho vozík narazí:
     tree = drevo (tupé „bum“ kmeňa + praskot kôry) + drnčanie plastovej karosérie; bld = tvrdý tupý náraz do steny + kovový nárazník + plast;
     cart = dva plastové vozíky (dutý „tok-tok“) + cinknutie palíc v bagoch; post = kovový stĺp / tabuľa (zvonivý tón); land = dopad z výšky: pruženie (mäkký tlmený úder,
     zavŕzganie pružín) + rozochvenie karosérie, palíc a strechy. Každý raz trochu iná výška a rozloženie. */
  // v444 (Martin 17.12.: „tá prvá sekundová stopa je jediná správna“): náraz vozíka do stromu = prvý úder zo „sound of ax hits and rotten wood splitting“ (0,68–1,53 s)
  const TREE = { url: "tree-hit.wav", offs: [0], len: .85, buf: null, st: 0, last: -1 };
  function clubs(t, a, n) { for (let i = 0; i < n; i++) { const u = t + .02 + Math.random() * .18, f = 2600 + Math.random() * 2400; tone(u, "sine", f, f * .99, .09, a * .05, .001); tone(u, "sine", f * 1.48, f * 1.47, .06, a * .025, .001) } }   // palice v bagu
  // v577 hrkanie palíc v bagoch na vozíku; v580 (Martin 25.12.: „zapínaj ich len ak vozík silnejšie dopadne, prípadne do niečoho narazí“): volá ho len cart.js
  // pri dopade / náraze nad BAG_MIN m/s, nie pohyb palíc. bag-rattle.wav = 1 zahrkanie z „clubs rattling as put down“ + 3 z „Remove Golf Club From Golf Bag“
  // v582 (Martin 26.12.: „nemeň náhodne, vytvor pravidlo“): druh udalosti → vždy ten istý úsek aj výška tónu, silou sa mení len hlasitosť
  //   "land" = dopad z výšky, prevrátenie → „clubs rattling as put down“; "hit" = náraz do stromu, budovy, skla, stĺpa, iného vozíka → „Remove Golf Club From Golf Bag“
  const BAGL = { url: "bag-rattle.wav", offs: [0], len: .75, buf: null, st: 0, last: -1 }, BAGK = { land: [0], hit: [2.37] }, BAG_MIN = 3.5;
  function bagRattle(J = 5, kind = "land") { J = fin(J, 0); if (J < BAG_MIN || !ok() || !gate("bag", 500)) return; loadS(BAGL); if (BAGL.buf) sample({ buf: BAGL.buf, offs: BAGK[kind] || BAGK.land, len: BAGL.len }, cl(.12 + J * .025, .2, .45), 1, 0) }
  function crash(J = 5, kind = "bld", sf = "grass") { J = fin(J, 5); vib(J > 4 ? 70 : 30); if (!ok() || !gate("crash", 200)) return; const t = now(), a = cl(J / 10, .2, 1), b = cvar();
    if (kind === "rail") return;   /* v573: zvodidlo znie cez rail() */
    if (kind === "bld" || kind === "cart") kind = "tree";   /* v495 (Martin 21.12.: „ten zvuk pri narazení do vozíkov je nejaký zlý“): od v487 išiel náraz do zaparkovaného vozíka cez kick() s kind "cart" = syntetické „tok-tok“ + cinkanie palíc; vrátené na zvuk spred v487 (Martinova nahrávka ako budova/strom) */   /* v466 (Martin): náraz vozíka do budovy (drevený domček Halfway a pod.) = rovnaký zvuk ako strom (bez listov); starý „bld“ zvuk a chrastenie (rattle) zrušené */
    loadS(TREE); if (kind === "tree" && TREE.buf) { sample(TREE, cl(.2 + a * .4, .2, .6), .92 + Math.random() * .16, 0); return }   /* v444: Martinova nahrávka (prvý úder sekery) */
    if (kind === "tree") { tone(t, "sine", 170 * b, 110 * b, .16, a * .55, .002); nz(t, .07, "bandpass", 650 * b, 2.5, a * .6); tone(t, "triangle", 420 * b, 310 * b, .09, a * .3, .001);
      nz(t + .005, .03, "bandpass", 2400 * b, 2, a * .25); return }
    if (kind === "cart") { for (const d of [0, .035 + Math.random() * .03]) { nz(t + d, .03, "bandpass", 1100 * b, 2.5, a * .55); tone(t + d, "triangle", 560 * b, 470 * b, .07, a * .3, .001) }
      tone(t, "sine", 130, 80, .12, a * .35); clubs(t, a, 3 + (a * 4 | 0)); return }
    if (kind === "post") { tone(t, "sine", 120, 80, .1, a * .35); for (const [f, g, d] of [[610, .2, .5], [1530, .12, .35], [2890, .07, .2]]) tone(t, "sine", f * b, f * b * .997, d, a * g, .001); nz(t, .015, "highpass", 2500, .7, a * .4); return }
    if (kind === "land") { const k = cl(J / 12, .15, 1);   /* v470 (Martin 19.12.: „bez toho cinkania, len dopad kolies na trávu“): tupý dopad 4 kolies + pruženie, žiadne palice/plast; povrch mení farbu */
      if (sf === "water") { water(true); return }
      const P = { grass: [.9, 700, .55, 1300], green: [.8, 650, .4, 1100], hard: [1.15, 1400, .7, 2600], sand: [.7, 450, .5, 0] }[sf] || [.9, 700, .55, 1300];
      for (const d of [0, .025 + Math.random() * .02]) { tone(t + d, "sine", 110 * P[0] * b, 60, .16, k * .5, .004); nz(t + d, .1, "lowpass", P[1], .7, k * P[2], .003, 250) }   /* predné + zadné kolesá */
      if (P[3]) nz(t, .14, "bandpass", P[3], .8, k * .12, .01, P[3] * .6);   /* tráva = mäkký šuch, cesta = tvrdší „plesk“ */
      if (sf === "sand") for (let i = 0; i < 10; i++) nz(t + Math.random() * .2, .01, "bandpass", 2500 + Math.random() * 3000, 2, k * .05);
      return }
  }
  /* v727 (Martin 30.12.: „pridaj aj zvuk, keď niekto pije pivo, keď sa smeje a keď sa pohár roztriešti“): skutočné nahrávky s licenciou CC0 (3d/snd/README.md).
     sip(0) = dúšok, sip(1) = spokojné „aaah“ po dopití; w = žena (hlas vyššie); laugh vráti funkciu na stíšenie (keď ho počas smiechu trafí loptička) */
  const GULP = { url: "drink.wav", offs: [0, .42, .84, 1.26], len: .41, buf: null, st: 0, last: -1 }, SHAT = { url: "glass-shatter.wav", offs: [0], len: 1.34, buf: null, st: 0, last: -1 }, LAU = [{ url: "laugh-m.mp3", buf: null, st: 0 }, { url: "laugh-f.mp3", buf: null, st: 0 }];
  function drinkLoad() { if (!ok()) return; loadS(GULP); loadS(SHAT); loadS(LAU[0]); loadS(LAU[1]) }
  function play1(S, at, len, gain, rate) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = S.buf; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(out); s.start(ctx.currentTime, at, len); return () => { try { const t = ctx.currentTime; g.gain.setValueAtTime(gain, t); g.gain.linearRampToValueAtTime(0, t + .09); s.stop(t + .1) } catch (_) { } } }
  function sip(end, w) { if (!ok()) return; loadS(GULP); if (!GULP.buf) return; if (end) play1(GULP, 1.68, .41, .45, w ? 1.3 : 1); else sample(GULP, .85, (w ? 1.1 : .95) + Math.random() * .1, 0) }
  function laugh(w) { if (!ok()) return null; const S = LAU[w ? 1 : 0]; loadS(S); return S.buf ? play1(S, 0, 4, w ? .62 : .6, .98 + Math.random() * .05) : null }
  function shatter() { if (!ok()) { vib([20, 30, 20]); return } loadS(SHAT); if (!SHAT.buf) { glass(); return } if (!gate("glass", 300)) return; vib([20, 30, 20]); sample(SHAT, .42, .95 + Math.random() * .1, 0) }
  function glass() { vib([20, 30, 20]); if (!ok() || !gate("glass", 300)) return; const t = now();
    for (let i = 0; i < 9; i++) { const u = t + Math.random() * .25; nz(u, .012, "highpass", 4500, .7, .35); if (i < 4) tone(u, "sine", 3000 + Math.random() * 3000, 0, .1, .05) } }

  // ---------- ambient: občas vtáky (len v hre / prehľade, pri viditeľnej stránke) ----------
  function chirp() { if (!ok() || document.hidden) return; const t = now(), b = 2600 + Math.random() * 1600, n = 2 + (Math.random() * 4 | 0), d = .07 + Math.random() * .05;
    for (let i = 0; i < n; i++) { const u = t + i * (d + .03 + Math.random() * .04); tone(u, "sine", b * (1 + Math.random() * .15), b * (1.25 + Math.random() * .2), d, .03 + Math.random() * .02, .01) } }
  // v422 (Martin): vtáky (štebot každých 6–18 s) odstránené

  // upratovanie: valenie po 3 s ticha zastaviť (nech nič zbytočne nebeží)
  setInterval(() => { if (ctx && mon && ctx.state === "running") { try { mon.getFloatTimeDomainData(MB); for (let i = 0; i < MB.length; i++) if (!isFinite(MB[i])) { reset(); break } } catch (e) {} } }, 1000);
  setInterval(() => { const n = performance.now(); if (RL && n - RL.t > 3000) { try { RL.src.stop() } catch (e) {} RL = null } for (const k of Object.keys(CARS)) if (n - (CARS[k].t || 0) > 4000) cartOff(k); for (const k of Object.keys(NITS)) if (n - NITS[k].t > 1000) nitroOff(k) }, 1500);   // v422: vozík, ktorý sa prestal hýbať v hre (bez stop), stíchne

  // ---------- vypínač ----------
  function set(v) { on = !!v; try { localStorage.setItem("fl.snd", on ? "1" : "0") } catch (e) {} if (on) { unlock(); silPlay() } else silStop(); if (out) out.gain.setTargetAtTime(on ? .9 : 0, ctx.currentTime, .03);
    if (!on) { for (const k of Object.keys(NITS)) nitroOff(k); for (const k of Object.keys(CARS)) cartOff(k) } for (const b of document.querySelectorAll(".sndb")) b.textContent = on ? "🔊" : "🔇" }
  function button() {
    const top = document.getElementById("top"); if (!top || top.querySelector(".sndb")) return;
    const b = document.createElement("a"); b.className = "sndb"; b.href = "#"; b.setAttribute("aria-label", "Zvuk zapnúť / vypnúť"); b.textContent = on ? "🔊" : "🔇"; b.style.fontSize = "1.15rem";
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); set(!on); if (on) setTimeout(() => cup(.8), 60) }; top.appendChild(b) }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", button); else button();

  // vibrácia: na TV → do mobilu hráča (tvbridge nastaví window.__sfxVib), inak priamo (len kde to telefón podporuje)
  function vib(p) { try { if (window.__sfxVib) window.__sfxVib(p) } catch (e) {} }

  // v527: kovová brána – vŕzganie pántov (0) a cvaknutie na konci (1)
  function gateMove(end) { if (!ok()) return; const t = now(); if (end) { tone(t, "triangle", 310, 240, .16, .09); nz(t, .05, "bandpass", 1700, 3, .16) } else { tone(t, "sawtooth", 420, 520, .5, .012, .15); tone(t + .55, "sawtooth", 500, 380, .6, .012, .2); nz(t, 1.4, "bandpass", 900, 1.5, .02, .3) } }
  window.SFX = { rake, gateMove, waterRoll, hit, land, roll, cup, cupIn, cupSwirl, clap, pin, trunk, leaves, rustle, stone, knock, chair, chairBreak, rail, water, snap, cart, nitro, smoke, cartOff, flipCart, bagRattle, crash, iron, postHit, ropeHit, plastic, glass, drinkLoad, sip, laugh, shatter, chirp, vib, set, get on() { return on }, get cars() { return Object.keys(CARS) }, get ctx() { return ctx }, get dbg() { return { resets, rebuilds, bad, out, route: ROUTE, dir: DIR, el: MEL ? (MEL.paused ? "paused" : "playing") : "-", st: ctx && ctx.state } } };
})();
