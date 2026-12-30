// v711 (Martin 30.12., podľa jeho videa: „ak som na vozíku, alebo odpaľujem a trafí ma loptička môže hráč zareagovať takto“): talianske gesto „čo chceš?!“.
// Prsty zovreté špičkami dohora sa kývu pred hrudníkom, hlava je naklonená k vinníkovi. Póza sa počíta (kĺby z cheer.js) a prelína sa s tou, v ktorej hráč práve je.
import { makeCheer, base, hand, ss, lerpQ } from "./cheer.js";
const PINCH = 3, PI2 = Math.PI * 2;
// ruka v čase t: big = jedna ruka s veľkým rozmachom od pása po rameno, inak obe malým pohybom pred bruchom; m = strana (fáza)
const cosa = (t, big, m, seat) => { const s = big || seat && m > 0 ? Math.sin(t * PI2 * 1.7) : Math.sin(t * PI2 * 2.2 + (m < 0 ? .5 : 0)), a = big ? .5 + .5 * s : .5 + .22 * s;   // a: 0 dole, 1 hore
  const f = (big ? -.55 + 1.15 * a : -.42 + .75 * a) + (seat ? .25 : 0), y = -.23 + .2 * Math.sin(f), z = .1 + .2 * Math.cos(f) + (seat ? .03 : 0);   // predlaktie sa kýva v lakti
  if (seat && m > 0) return hand([.33, .02 + .12 * s, .17 - .03 * s], [.5, -1, -.3], [-.1, .45 + .3 * s, .8 - .3 * s], [-.25, 1, -.75], PINCH);   // vo vozíku ide ľavá ruka von bokom, aby ju bolo vidno aj zozadu spoza bagov
  return hand([big ? .03 : .01, y, z], [.55, -1, -.35], [-.3, .05 + .75 * a, 1 - .4 * a], [-.12, 1, -.4 - .7 * a], PINCH) };   // chrbát ruky dopredu, dlaň hore, zovreté špičky mieria dohora

// P = postava (makeGolfer), G = model. stand = stojaci hráč (celá postava sa vystrie a otočí k vinníkovi), inak sedí vo vozíku. free() = pravá ruka je voľná
export function makeCosa(THREE, G, P, o) {
  const C = makeCheer(THREE, G, P, { pinch: 1 }), B = n => P.bones.find(b => b.name === n), nk = B("neck01"), hd = B("head"), wr = B("wrist.R"), root = P.bones[0], Q0 = P.bones.map(() => new THREE.Quaternion()), r0 = new THREE.Vector3(), q = new THREE.Quaternion(), E = new THREE.Euler();
  const ARM = {}, FR = P.bones.map((b, i) => /^finger.*\.R$/.test(b.name) ? i : -1).filter(i => i >= 0); for (const s of ["L", "R"]) ARM[s] = P.bones.map((b, i) => new RegExp("^(upperarm0[12]|lowerarm0[12]|wrist|finger.*)\\." + s + "$").test(b.name) ? i : -1).filter(i => i >= 0);
  const R = new THREE.Matrix4(), M = new THREE.Matrix4(), sc = new THREE.Vector3(); let fr = null;
  return {
    // k = váha gesta, a = smer k vinníkovi (rad, + vľavo), wob = kývanie hlavy
    pose(t, dt, k, a, wob) { if (fr == null) fr = o.free() ? 1 : 0; fr += ((o.free() ? 1 : 0) - fr) * (1 - Math.exp(-dt * 7)); P.bones.forEach((b, i) => Q0[i].copy(b.quaternion)); r0.copy(root.position); const big = fr < .5, tl = .2 * ss(t / .35);
      if (o.stand) { const c = o.club && P.club[Object.keys(P.club).find(k => P.club[k].visible)]; if (c) { c.updateMatrix(); R.copy(wr.matrixWorld).invert().multiply(c.matrix) }   // palica ostáva v pravej ruke
        const p = base(), s = Math.sin(t * PI2 * 1.7); p.by = Math.max(-.45, Math.min(.45, a * .4)); p.sy = Math.max(-.4, Math.min(.4, a * .35)); p.hy = a - p.by - p.sy; p.hr = -tl + wob * .3; p.hp = .08 + .035 * s; p.sp = .08; p.b[1] -= .005 * s; p.fL = [.17, .03, 0, .35, 0]; p.fR = [.16, -.02, 0, .3, 0];
        p.L = cosa(t, big, 1); p.R = o.club ? hand([.12, -.44, .12], [.5, 0, -1], [.1, -1, .3], [-1, 0, 0], 1) : cosa(t, false, -1); C.apply(p, dt);
        if (o.club) for (const i of FR) P.bones[i].quaternion.copy(Q0[i]);
        if (k < 1) { P.bones.forEach((b, i) => { if (!/^tail/.test(b.name)) b.quaternion.copy(q.copy(Q0[i]).slerp(b.quaternion, k)) }); root.position.lerpVectors(r0, root.position.clone(), k) } root.parent.updateMatrixWorld(true);
        if (c) { M.multiplyMatrices(wr.matrixWorld, R); M.decompose(c.position, c.quaternion, sc) }
        if (o.face) C.smile(-.4 * k) }
      else { nk.quaternion.multiply(q.setFromEuler(E.set(.02 * k, a * .4 * k, -tl * .4 * k, "YXZ"))); hd.quaternion.multiply(q.setFromEuler(E.set(.05 * k, (a * .6 + wob * .5) * k, -tl * .6 * k, "YXZ"))); nk.updateMatrixWorld(true);
        for (const s of ["L", "R"]) { const w = k * (s === "L" ? 1 : fr); if (w < .001) continue; C.reach(s, cosa(t, big, s === "L" ? 1 : -1, 1)); for (const i of ARM[s]) P.bones[i].quaternion.copy(q.copy(Q0[i]).slerp(P.bones[i].quaternion, w)); B("upperarm01." + s).updateMatrixWorld(true) } }
      if (P.tail) P.tail() },
    dispose() { C.dispose() } };
}
