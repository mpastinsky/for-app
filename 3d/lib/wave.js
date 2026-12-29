// v651 (Martin 29.12.: „ak som na vozíku – pridaj tlačidlo zamávať hráčovi – hráč sa usmeje a vytiahne ľavú ruku do strany“): mávanie vodiča.
// Ľavá ruka sa z volantu vystrie do strany (von z vozíka) a predlaktie máva, hlava sa otočí za rukou a tvár sa usmeje. Pravá ruka ďalej drží volant.
// Úsmev = posun vrcholov okolo úst (vlastná kópia polôh, spoločná geometria postavy sa nemení) + pás zubov prilepený na tvár. Všetko v sústave postavy (čelom +z, vľavo +x).
const FACE = { m: { cx: .028, cy: 1.6665, my: 1.667, H: .009 }, f: { cx: .0245, cy: 1.6895, my: 1.6838, H: .0078 } };
const IN = .38, OUT = .5, SMO = .9, DUR = 2.7;   // s: vystretie ruky, návrat na volant, ako dlho ostane úsmev po mávaní, celé mávanie
// Skryté gesto (Martin 29.12.): 3 rýchle ťuknutia na 👋 (alebo 3× M) = namiesto mávania stredný prst. V hre bez nápovedy.
// VYPÍNAČ: na ukážku klubu stačí false – trojité ťuknutie potom len máva.
const HIDDEN_GESTURE = true, TAPS = 3, TAPGAP = .6;   // TAPGAP = najviac s medzi ťuknutiami
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) };

// úsmev: posuny vrcholov tváre a pás zubov (raz na postavu)
function smileOf(THREE, G) {
  if (G.smile) return G.smile; const F = FACE[G.who] || FACE.m, P = G.lo.attributes.position.array, id = [], dv = [], g2 = (a, b, r) => Math.exp(-(a * a + b * b) / (r * r));
  const J = G.lo.attributes.skinIndex.array, W = G.lo.attributes.skinWeight.array, hb = G.bones.findIndex(b => b[0] === "head"), slit = x => { const u = Math.min(1, Math.abs(x) / F.cx); return F.my + (F.cy - F.my) * u * u };
  for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z < .085 || Math.abs(x) > .075 || y < F.my - .05 || y > F.my + .06) continue; let h = 0; for (let j = 0; j < 4; j++) if (J[i * 4 + j] === hb) h += W[i * 4 + j]; if (h < 60) continue;
    const s = Math.sign(x), a = Math.abs(x), c = g2(a - F.cx, y - F.cy, .0145), k = g2(a - .04, y - F.my - .03, .017), u = Math.max(0, 1 - Math.pow(a / (F.cx * 1.15), 2)), d = y - slit(x), low = d < 0 ? u * Math.exp(-Math.pow(d / .022, 2)) : 0, up = d >= 0 ? u * Math.exp(-Math.pow(d / .01, 2)) : 0;
    const X = s * (.0075 * c + .002 * k), Y = .0085 * c + .0035 * k - F.H * .8 * low + .0012 * up, Z = -.0035 * c + .0035 * k; if (Math.abs(X) + Math.abs(Y) + Math.abs(Z) < 2e-4) continue; id.push(i); dv.push(X, Y, Z) }
  // zuby: polmesiac medzi kútikmi, hĺbka podľa usmiatej tváre
  const Q = P.slice(); id.forEach((i, k) => { for (let j = 0; j < 3; j++) Q[i * 3 + j] += dv[k * 3 + j] });
  const I = G.lo.index.array, T = []; for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (v.every(i => Q[i * 3 + 2] > .11 && Math.abs(Q[i * 3]) < .06 && Math.abs(Q[i * 3 + 1] - F.my) < .04)) T.push(v.flatMap(i => [Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]])) }
  const zAt = (x, y) => { let m = -1; for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of T) { const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-12) continue; const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d; if (u >= -.01 && v >= -.01 && u + v <= 1.01) m = Math.max(m, u * az + v * bz + (1 - u - v) * cz) } return m };
  const cw = F.cx + .0045, ch = F.cy + .0065, N = 28, R = [0, .14, .15, .5, .85, .86, 1], pos = [], col = [], idx = [], zs = [];
  for (let r = 0; r < R.length; r++) for (let q = 0; q <= N; q++) { const u = q / N * 2 - 1, x = u * cw, t = F.my + .0012 + (ch - F.my - .0012) * Math.pow(Math.abs(u), 1.9), y = t - F.H * Math.pow(1 - u * u, .7) * R[r] + .0026 * Math.pow(1 - u * u, .5) * (1 - R[r]); pos.push(x, y, 0);
    const e = R[r] < .145 || R[r] > .855 || Math.abs(u) > .86, w = 1 - .3 * u * u; col.push(...e ? [.16, .04, .035] : [w, w * .97, w * .9]); zs.push(zAt(x, y)) }
  for (let r = 0; r < R.length; r++) { const o = r * (N + 1); for (let q = 0; q <= N; q++) if (zs[o + q] < 0) zs[o + q] = q <= N / 2 ? zs.slice(o + q, o + N + 1).find(z => z > 0) || .15 : zs[o + q - 1]; for (let q = 0; q <= N; q++) pos[(o + q) * 3 + 2] = Math.max(zs[o + q], (zs[o + Math.max(0, q - 1)] + zs[o + Math.min(N, q + 1)]) / 2) + .0008 }
  for (let r = 0; r < R.length - 1; r++) for (let q = 0; q < N; q++) { const a = r * (N + 1) + q, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return G.smile = { id, dv, hb, my: F.my, geo, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }) };
}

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
  // zovretá päsť (Martin 29.12.: „aj prsty má nejako zvláštne“): sústava dlane A = K (k prstom), p (z dlane von), i (k malíčku). Každý prst sa ohýba okolo VLASTNEJ osi kĺbov a v pästi sú prsty rovnobežné;
  // cieľové smery článkov: uhol od K k p v stupňoch + sklon do strany; palec leží krížom cez zohnutý ukazovák. Vystretý prst je v predĺžení chrbta ruky, mierne dopredu.
  const BACK = V(-.8, .1, -.6).normalize(), iA = V().crossVectors(KN, palm).normalize(), inA = (k, p, i) => V().addScaledVector(KN, k).addScaledVector(palm, p).addScaledVector(iA, i).normalize();
  const BEND = { 2: [62, 163, 243, .12], 3: [9, 12, 14, -.1], 4: [64, 165, 245, -.1], 5: [74, 170, 250, -.2] }, TH = [inA(.42, .85, -.32), inA(.84, .42, .32), inA(.35, -.25, .9)], FQ = {};   // tvar podľa Martinovej fotky rukavice (29.12.): zo strany chrbta ruky vidno prvé články zohnutých prstov, palec je schovaný za nimi
  for (const f of "12345") { const j = [1, 2, 3].map(n => H(`finger${f}-${n}.L`)), d1 = j[1].clone().sub(j[0]), d2 = j[2].clone().sub(j[1]), th = f === "1", d = [d1, d2, th ? inA(.9, .38, -.21) : d2], h = f === "3" ? iA.clone() : V().crossVectors(d[th ? 1 : 0], d[2]).normalize(); let hT, D;
    if (th) { D = TH; hT = V().crossVectors(TH[1], TH[2]).normalize() } else { const b = BEND[f], P = palm.clone().addScaledVector(iA, b[3]).normalize(); hT = V().crossVectors(KN, P).normalize(); D = b.slice(0, 3).map(a => KN.clone().multiplyScalar(Math.cos(a * Math.PI / 180)).addScaledVector(P, Math.sin(a * Math.PI / 180))) }
    let w0 = Qn(); for (let n = 0; n < 3; n++) { const w = basis(D[n], hT).multiply(basis(d[n], h).invert()); FQ[f + (n + 1)] = w0.clone().invert().multiply(w); w0 = w } }
  const fist = fing.map(b => { const [, f, j] = b.name.match(/finger(\d)-(\d)/); return FQ[f + j] });
  const qP = Qn(), qW = Qn(), qT = Qn(), qS = Qn(), YX = V(0, 1, 0), dl = V(), I = Qn();
  const to = (b, q, k) => { b.parent.getWorldQuaternion(qP); b.getWorldQuaternion(qW); qW.slerp(q, k); b.quaternion.copy(qP.invert()).multiply(qW); b.updateMatrixWorld(true) };
  let t0 = -1, t = 0, end = 0, k0 = 0, own = null, teeth = null, sk = 0, show = false, taps = 0, tapT = -9, fT = -1;
  function smile(k) { const S = smileOf(THREE, G); if (!own) { if (!k) return; own = new THREE.BufferGeometry(); for (const n in G.lo.attributes) own.setAttribute(n, G.lo.attributes[n]); own.setAttribute("position", new THREE.BufferAttribute(G.lo.attributes.position.array.slice(), 3)); own.setIndex(G.lo.index); own.boundingSphere = G.lo.boundingSphere; g.face(own);
      teeth = new THREE.Mesh(S.geo, S.mat); teeth.matrixAutoUpdate = false; teeth.userData.noSig = teeth.userData.noColl = 1; g.obj.add(teeth) }
    if (k !== sk) { sk = k; const A = own.attributes.position, P = A.array, P0 = G.lo.attributes.position.array; S.id.forEach((i, q) => { for (let j = 0; j < 3; j++) P[i * 3 + j] = P0[i * 3 + j] + S.dv[q * 3 + j] * k }); A.clearUpdateRanges(); A.addUpdateRange(S.id[0] * 3, (S.id[S.id.length - 1] - S.id[0] + 1) * 3); A.needsUpdate = true }
    show = k > .35; teeth.visible = show && !g.isHeadless(); if (show) { const h = G.bones[S.hb][2], y = Math.min(1, k); teeth.matrix.copy(g.bones[S.hb].matrixWorld).multiply(M.makeTranslation(-h[0], -h[1] + S.my * (1 - y), -h[2])).multiply(M2.makeScale(.8 + .2 * y, y, 1)); teeth.matrixWorldNeedsUpdate = true } }
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  g.onHead = h => { if (teeth) teeth.visible = show && !h };   // v656: v oknách ostatných hráčov má vodič hlavu (percam.js), zuby idú s ňou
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
    dispose() { if (own) { g.face(null); for (const n in own.attributes) if (n !== "position") delete own.attributes[n]; own.index = null; own.dispose(); own = null } if (teeth) { g.obj.remove(teeth); teeth = null } t0 = fT = -1; sk = 0 } };
}
