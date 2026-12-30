// v651 (Martin 29.12.: „ak som na vozíku – pridaj tlačidlo zamávať hráčovi – hráč sa usmeje a vytiahne ľavú ruku do strany“): mávanie vodiča.
// Ľavá ruka sa z volantu vystrie do strany (von z vozíka) a predlaktie máva, hlava sa otočí za rukou a tvár sa usmeje. Pravá ruka ďalej drží volant.
// Úsmev = posun vrcholov tváre (vlastná kópia polôh, spoločná geometria postavy sa nemení). Všetko v sústave postavy (čelom +z, vľavo +x).
const IN = .38, OUT = .5, SMO = .9, DUR = 2.7;   // s: vystretie ruky, návrat na volant, ako dlho ostane úsmev po mávaní, celé mávanie
// Skryté gesto (Martin 29.12.): 3 rýchle ťuknutia na 👋 (alebo 3× M) = namiesto mávania stredný prst. V hre bez nápovedy.
// VYPÍNAČ: na ukážku klubu stačí false – trojité ťuknutie potom len máva.
const HIDDEN_GESTURE = true, TAPS = 3, TAPGAP = .6;   // TAPGAP = najviac s medzi ťuknutiami
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) };

// zovretá päsť (Martin 29.12.: „aj prsty má nejako zvláštne“): sústava dlane A = K (k prstom), p (z dlane von), i (k malíčku). Každý prst sa ohýba okolo VLASTNEJ osi kĺbov a v pästi sú prsty rovnobežné;
  // cieľové smery článkov: uhol od K k p v stupňoch + sklon do strany; palec leží krížom cez zohnutý ukazovák. Vystretý prst je v predĺžení chrbta ruky, mierne dopredu.
// H(n) = pokojová poloha kosti ľavej ruky, open = číslo vystretého prsta ("" = celá päsť); vráti otočenia { "21": Quaternion … }
export function fistQ(THREE, H, open = "") {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), hk = H("finger3-1.L"), K = hk.clone().sub(H("wrist.L")), KN = K.clone().normalize(), palm = V().crossVectors(H("finger5-1.L").sub(H("finger2-1.L")), K).normalize();
  const basis = (d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) };
  const iA = V().crossVectors(KN, palm).normalize(), inA = (k, p, i) => V().addScaledVector(KN, k).addScaledVector(palm, p).addScaledVector(iA, i).normalize();
  const FLAT = [9, 12, 14], BEND = { 2: [62, 163, 243, .12], 3: [66, 168, 248, 0], 4: [64, 165, 245, -.1], 5: [74, 170, 250, -.2] }, TH = [inA(.42, .85, -.32), inA(.84, .42, .32), inA(.35, -.25, .9)], FQ = {};   // tvar podľa Martinovej fotky rukavice (29.12.): zo strany chrbta ruky vidno prvé články zohnutých prstov, palec je schovaný za nimi
  for (const f of "12345") { const j = [1, 2, 3].map(n => H(`finger${f}-${n}.L`)), d1 = j[1].clone().sub(j[0]), d2 = j[2].clone().sub(j[1]), th = f === "1", d = [d1, d2, th ? inA(.9, .38, -.21) : d2], h = f === open ? iA.clone() : V().crossVectors(d[th ? 1 : 0], d[2]).normalize(); let hT, D;
    if (th) { D = TH; hT = V().crossVectors(TH[1], TH[2]).normalize() } else { const b = f === open ? [...FLAT, f === "2" ? .05 : -.1] : BEND[f], P = palm.clone().addScaledVector(iA, b[3]).normalize(); hT = V().crossVectors(KN, P).normalize(); D = b.slice(0, 3).map(a => KN.clone().multiplyScalar(Math.cos(a * Math.PI / 180)).addScaledVector(P, Math.sin(a * Math.PI / 180))) }
    let w0 = Qn(); for (let n = 0; n < 3; n++) { const w = basis(D[n], hT).multiply(basis(d[n], h).invert()); FQ[f + (n + 1)] = w0.clone().invert().multiply(w); w0 = w } }
  return FQ }

// prsty zovreté špičkami do jedného bodu (talianske gesto „čo chceš?!“, cosa.js): každý prst sa ohne presne tak, aby jeho koniec dosiahol spoločný bod pred dlaňou; palec tam príde z druhej strany
export function pinchQ(THREE, H) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), KN = H("finger3-1.L").sub(H("wrist.L")).normalize(), palm = V().crossVectors(H("finger5-1.L").sub(H("finger2-1.L")), KN).normalize(), side = V().crossVectors(KN, palm).normalize(), FQ = {};
  const basis = (d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) };
  const J = f => { const j = [1, 2, 3].map(n => H(`finger${f}-${n}.L`)), a = j[1].clone().sub(j[0]), b = j[2].clone().sub(j[1]); return { j, d: [a, b, b.clone().multiplyScalar(f === "1" ? .95 : .85)] } }, len = f => J(f).d.reduce((s, v) => s + v.length(), 0);
  const C = V(); for (const f of "2345") C.addScaledVector(J(f).j[0], .25); C.addScaledVector(KN, .02 * len("4")).addScaledVector(palm, .7 * len("4")).addScaledVector(side, -.22 * len("4"));   // spoločný bod
  const OFF = { 1: [-.1, -1.7], 2: [-.9, -.2], 3: [-.3, -.7], 4: [.35, -.6], 5: [.9, -.1] }, r = .0085;   // bruškám prstov ostane hrúbka prsta
  for (const f of "12345") { const { j, d } = J(f), l = d.map(v => v.length()), T = C.clone().addScaledVector(side, OFF[f][0] * r).addScaledVector(palm, OFF[f][1] * r).addScaledVector(KN, -OFF[f][1] * r), u = T.sub(j[0]), D = Math.min(u.length(), (l[0] + l[1] + l[2]) * .995); u.normalize();
    const fl = (f === "1" ? KN.clone().sub(palm) : palm.clone().sub(KN)), ax = V().crossVectors(u, fl).normalize(), B = f === "1" ? .8 : .7;   // fl = kam sa prst ohýba
    const chain = a => { const e = V(l[0] + l[1] * Math.cos(a) + l[2] * Math.cos(a * (1 + B)), l[1] * Math.sin(a) + l[2] * Math.sin(a * (1 + B)), 0); return [e.length(), Math.atan2(e.y, e.x)] }; let lo = 0, hi = 1.9; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; chain(m)[0] > D ? lo = m : hi = m } const [, g] = chain(lo);
    const h = V().crossVectors(d[0], d[f === "1" ? 1 : 2]).normalize(); if (f !== "1" && h.dot(V().crossVectors(KN, palm)) < .3) h.crossVectors(KN, palm); let w0 = Qn();
    [-g, lo - g, lo * (1 + B) - g].forEach((a, n) => { const w = basis(u.clone().applyAxisAngle(ax, a), ax).multiply(basis(d[n], h).invert()); FQ[f + (n + 1)] = w0.clone().invert().multiply(w); w0 = w }) }
  return FQ }

// g = makeGolfer(...) za volantom; vráti { go(), on, tick() → true, kým treba prekresľovať pózu, dispose() }
export function makeWave(THREE, G, g) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), B = n => g.bones.find(b => b.name === n), H = n => V().fromArray(G.bones.find(b => b[0] === n)[2]), Qn = () => new THREE.Quaternion();
  const basis = (d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) };
  const a1 = B("upperarm01.L"), a2 = B("upperarm02.L"), f1 = B("lowerarm01.L"), f2 = B("lowerarm02.L"), wr = B("wrist.L"), nk = B("neck01"), hd = B("head"), fing = g.bones.filter(b => /^finger.*\.L$/.test(b.name));
  // pokojové smery ruky (kosti modelu) → cieľ: rameno do strany, lakeť mierne pokrčený nahor, dlaň dopredu
  const hs = H("upperarm01.L"), he = H("lowerarm01.L"), hw = H("wrist.L"), hk = H("finger3-1.L"), U = he.clone().sub(hs), L = hw.clone().sub(he), K = hk.clone().sub(hw), palm = V().crossVectors(H("finger5-1.L").sub(H("finger2-1.L")), K).normalize();
  const uB = basis(U, V().crossVectors(U, L)).invert(), lB = basis(L, V().crossVectors(U, L)).invert(), kB = basis(K, palm).invert(), UP = V(.97, -.1, .2).normalize(), FW = V(0, 0, 1);
  // v658 (Martin 29.12.: „ten prostredník je nejako zvláštne otočený a tá ruka je priveľká“): lakeť je nižšie a vpredu, takže predlaktie aj zápästie sú pri geste v prirodzenej polohe
  // (predtým ruka do strany a zápästie pretočené o pol otáčky); HS = veľkosť zdvihnutej ruky: golfista má v modeli ruku 21 cm → 17,7 cm.
  const HS = G.who === "f" ? 1 : .84, KN = K.clone().normalize(), UF = V(.76, -.62, .2).normalize(), ud = V(), GD = V(.36, .92, .16).normalize();
  const BACK = V(-.8, .1, -.6).normalize(), FQ = fistQ(THREE, H, "3");
  const fist = fing.map(b => { const [, f, j] = b.name.match(/finger(\d)-(\d)/); return FQ[f + j] });
  const qP = Qn(), qW = Qn(), qT = Qn(), qS = Qn(), YX = V(0, 1, 0), dl = V(), I = Qn();
  const to = (b, q, k) => { b.parent.getWorldQuaternion(qP); b.getWorldQuaternion(qW); qW.slerp(q, k); b.quaternion.copy(qP.invert()).multiply(qW); b.updateMatrixWorld(true) };
  let t0 = -1, t = 0, end = 0, k0 = 0, own = null, sk = 0, taps = 0, tapT = -9, fT = -1;
  // v666: úsmev = posuny vrcholov z golfer.bin / golferka.bin (G.smile, zmerané z Martinových obrázkov); zuby sú súčasť modelu, pri zavretých ústach ich kryjú pery
  function smile(k) { const S = G.smile; if (k !== sk && g.beardSmile) g.beardSmile(k); if (!own) { if (!k) return; own = new THREE.BufferGeometry(); for (const n in G.lo.attributes) own.setAttribute(n, G.lo.attributes[n]); own.setAttribute("position", new THREE.BufferAttribute(G.lo.attributes.position.array.slice(), 3)); own.setIndex(G.lo.index); own.boundingSphere = G.lo.boundingSphere; g.face(own) }
    if (k !== sk) { sk = k; const A = own.attributes.position, P = A.array, P0 = G.lo.attributes.position.array, I = S.id, D = S.dv, n = I.length; for (let q = 0; q < n; q++) for (let j = 0, i = I[q] * 3; j < 3; j++) P[i + j] = P0[i + j] + D[q * 3 + j] * 1e-6 * k; A.clearUpdateRanges(); A.addUpdateRange(I[0] * 3, (I[n - 1] - I[0] + 1) * 3); A.needsUpdate = true } }
  return {
    get on() { return t0 < 0 ? 0 : fT < 0 ? 1 : 2 },
    go(at) { const now = performance.now() / 1000, tp = at > 0 ? at / 1000 : now; taps = tp - tapT < TAPGAP ? taps + 1 : 1; tapT = tp;   // at = čas samotného ťuknutia (ms), aby sekanie obrazu nepokazilo počítanie
     
      if (HIDDEN_GESTURE && taps >= TAPS && fT < 0) { fT = now; if (t0 < 0 || now - t0 > end) t0 = now - IN * k0; end = now - t0 + 2.2; return }
      if (t0 >= 0 && now - t0 < end) { if (now - t0 > IN) end = Math.max(end, now - t0 + DUR - IN); return }   // opakované ťuknutie = máva dlhšie
      t0 = now - (t0 >= 0 && k0 > 0 ? IN * k0 : 0); end = DUR },
    // volá sa po základnej póze (ruky na volante)
    tick() { if (t0 < 0) return false; t = performance.now() / 1000 - t0; const k = k0 = Math.min(ss(t / IN), 1 - ss((t - end) / OUT)), sm = Math.min(ss((t - .08) / .3), 1 - ss((t - end - OUT - SMO + .3) / .3));
      const osc = Math.sin(Math.max(0, t - IN * .7) * 2 * Math.PI * 1.75) * ss((t - IN * .7) / .2), fk = fT < 0 ? 0 : ss((performance.now() / 1000 - fT) / .28), an = (.8 + .36 * osc) * (1 - fk) + 1.2 * fk;   // uhol predlaktia nad vodorovnou
      ud.copy(UP).lerp(UF, fk).normalize(); const n = V().crossVectors(ud, dl.set(Math.cos(an), Math.sin(an), .1).normalize().lerp(GD, fk).normalize()), uQ = basis(ud, n).multiply(uB), lQ = basis(dl, n).multiply(lB), a3 = an + (.22 * osc + .12) * (1 - fk) + .2 * fk, kd = V(Math.cos(a3), Math.sin(a3), 0).lerp(V(.26, .96, .1), fk).normalize(), kQ = basis(kd, FW).multiply(kB); if (fk) kQ.slerp(basis(kd, BACK).multiply(kB), fk);
      const c = .45 * ss(k * 1.15); qT.setFromAxisAngle(YX, c * .4); qS.setFromAxisAngle(YX, c);
      nk.getWorldQuaternion(qW); to(nk, qT.multiply(qW), 1); hd.getWorldQuaternion(qW); to(hd, qS.setFromAxisAngle(YX, c * .6).multiply(qW), 1);
      if (k <= 0) wr.scale.setScalar(1); else { wr.scale.setScalar(1 - (1 - HS) * k); qS.setFromUnitVectors(dl.copy(U).normalize(), ud); to(a1, qS.slerp(uQ, .5), k); to(a2, uQ, k); to(f1, lQ, k); to(f2, qS.copy(lQ).slerp(kQ, .6 + .3 * fk), k); to(wr, kQ, k); fing.forEach((b, i) => { b.quaternion.slerp(fk ? qT.copy(I).slerp(fist[i], fk) : I, k * (.85 + .15 * fk)) }); wr.updateMatrixWorld(true) }
      smile(sm); if (t > end + OUT + SMO) { smile(0); wr.scale.setScalar(1); t0 = fT = -1; return false } return true },
    // spoločné polia (textúra, kosti, trojuholníky) patria postave – maže sa len vlastná kópia polôh
    dispose() { if (own) { g.face(null); for (const n in own.attributes) if (n !== "position") delete own.attributes[n]; own.index = null; own.dispose(); own = null } t0 = fT = -1; sk = 0 } };
}
