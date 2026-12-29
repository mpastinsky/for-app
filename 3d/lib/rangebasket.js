// v633 (Martin 29.12.: „použi jeden z košíkov vedľa podávača, naplň ho loptičkami (36) a postupne nech sa míňa, ako hráč odpaľuje“):
// modrý košík pri podložke. Spolu 36 loptičiek = košík + loptička na podložke; ďalšia vždy preletí z košíka na podložku, prázdny sa znova naplní.
import { netTex } from "./rangeset.js";

export const FULL = 36;
const KEY = "for.rangek", R0 = .076, R1 = .113, H = .165, BR = .026, OX = .80, OY = .62;   // polomer dna a okraja, výška košíka, polomer loptičky, miesto (vpravo vpredu od loptičky)

// uloženie loptičiek: každá si sadne na najnižšie voľné miesto medzi stenami kužeľa a už uloženými (vždy rovnaké)
function pack() {
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), P = [], D = 2 * BR;
  for (let k = 0; k < FULL; k++) { let best = null;
    for (let t = 0; t < 260; t++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * (R1 - BR * .6), x = Math.cos(a) * r, y = Math.sin(a) * r; let z = BR + .006;
      z = Math.max(z, (r + BR * 1.05 - R0) / (R1 - R0) * H);
      for (const q of P) { const d2 = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d2 < D * D) z = Math.max(z, q[2] + Math.sqrt(D * D - d2)) }
      if (!best || z < best[2]) best = [x, y, z] }
    P.push(best) }
  return P.sort((a, b) => a[2] - b[2]);
}
// o = {THREE, scene, g(x,y), ball (loptička na podložke), sound(v)}
// v651 (Martin 29.12.: „loptičky sú len pri 1 hráčovi, daj ich aj druhému … majú byť rovnaké, ako s ktorými hráč hrá“): viac košíkov naraz –
// at = miesto odpalu hráča, color = farba loptičiek, key = kľúč počtu; sh = spoločné {OLD: ležiace košíky, st: stojace košíky}, ghost = bez vlastného stojaceho košíka (len spravuje ležiace)
export function makeBasket(o) {
  const { THREE, scene, g } = o, [MX, MY] = o.at || [0, 0], X = MX + OX, Y = MY + OY, KL = KEY + (o.id ? "." + o.id : ""), own = !o.id, SH = o.sh || { OLD: [], st: [] }, G = new THREE.Group(), z0 = g(X, Y); G.position.set(X, z0, -Y);
  const net = new THREE.MeshLambertMaterial({ color: 0x1f62b4, map: netTex(THREE, 18, 7, 9), alphaTest: .35, side: THREE.DoubleSide }), blue = new THREE.MeshLambertMaterial({ color: 0x1f62b4 }), dark = new THREE.MeshLambertMaterial({ color: 0x2b2e31 });
  const add = (geo, m, y, rx = 0) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.rotation.x = rx; q.castShadow = true; G.add(q); return q };
  add(new THREE.CylinderGeometry(R1, R0, H, 24, 1, true), net, H / 2); add(new THREE.CylinderGeometry(R0, R0, .006, 20), blue, .004);
  add(new THREE.TorusGeometry(R1 + .002, .006, 6, 28), blue, H, Math.PI / 2); add(new THREE.TorusGeometry(R1 + .006, .004, 5, 20, Math.PI), dark, H - .01, Math.PI / 2 - .12);
  const P = pack(), im = new THREE.InstancedMesh(new THREE.SphereGeometry(BR, 14, 10), new THREE.MeshStandardMaterial({ color: o.color || 0xf7f7f3, roughness: .5 }), FULL), m4 = new THREE.Matrix4(); im.castShadow = true; im.frustumCulled = false; G.add(im); scene.add(G);
  const fly = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), im.material); fly.visible = false; fly.castShadow = true; scene.add(fly);
  let left = FULL, fill = 0, ft = -1, A = null, down = o.ghost ? { v: 0, t: 1 } : null;   // left = košík + podložka; fill = čas sypania; ft = čas preletu loptičky
  try { const v = JSON.parse(sessionStorage.getItem(KL)); if (v > 0 && v <= FULL) left = v; else fill = 1e-6 } catch (e) { }
  const save = () => { try { sessionStorage.setItem(KL, left) } catch (e) { } };
  const draw = n => { for (let i = 0; i < n; i++) { const p = P[i]; let y = p[2]; if (fill) { const t = fill - i * .022; y = t < 0 ? -9 : Math.max(y, y + .35 - 4.9 * t * t) } m4.makeTranslation(p[0], y, -p[1]); im.setMatrixAt(i, m4) } im.count = n; im.instanceMatrix.needsUpdate = true };
  // v634 (Martin 29.12.: „umožni trafiť košík s loptičkami, ktorý sa po trafení rozkotúľa aj s loptičkami“): prevrhne sa na bok a kotúľa sa v smere nárazu
  const UP = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), q3 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), RM = (R0 + R1) / 2;
  // v636 (Martin 29.12.: „ak trafím košík a rozsype sa, nechaj to tak a daj nový košík – vždy zabezpeč interakciu“): prevrátené košíky ostávajú ležať (OLD, aj po návrate
  // na range), dajú sa znova trafiť, odtlačiť vozíkom a loptičky sa od nich odrážajú. D = pohyb košíka: G skupina, x,y stred, t = 0 stojí … 1 leží
  const KO = "for.rangebk." + (o.balls || ""), OLD = SH.OLD, MAXO = 12; let od = false; const me = { X, Y, up: () => !down }; SH.st.push(me); if (o.ghost) G.visible = false;
  const push = (D, dx, dy, v) => { const l = Math.hypot(dx, dy) || 1; D.q0 = D.G.quaternion.clone(); D.l = D.l || D.t >= 1; D.dx = dx / l; D.dy = dy / l; D.v = v; D.a = 0; D.t = 0 };
  const kick = (dx, dy, v) => { if (fill) { fill = 0; draw(left - 1) } end(); down = { G, x: X, y: Y, v0: v }; push(down, dx, dy, v) };
  const roll = (D, dt) => { D.t = Math.min(1, D.t + dt / .22); D.v = Math.max(0, D.v - (D.l ? 2.4 : 1.5) * dt); D.x += D.dx * D.v * dt; D.y += D.dy * D.v * dt; D.a += D.v * dt / RM;
    ax.crossVectors(UP, q3.set(D.dx, 0, -D.dy)); q1.setFromUnitVectors(UP, ax); if (D.l && q3.copy(UP).applyQuaternion(D.q0).dot(ax) < 0) q1.setFromUnitVectors(UP, q3.copy(ax).negate());   // ležiaci sa otočí kratšou stranou
    q1.premultiply(q2.setFromAxisAngle(ax, D.a)); D.G.quaternion.slerpQuaternions(D.q0, q1, D.t); seat(D) };
  const seat = D => { q3.set(0, H / 2, 0).applyQuaternion(D.G.quaternion); D.G.position.set(D.x, g(D.x, D.y) + H / 2 + (RM - H / 2) * (D.l ? 1 : D.t), -D.y).sub(q3) };
  const keepO = () => { od = false; try { localStorage.setItem(KO, JSON.stringify(OLD.map(D => [D.x, D.y, ...D.G.quaternion.toArray()].map(v => +v.toFixed(3))))) } catch (e) { } };
  const shell = () => { const n = new THREE.Group(); for (const c of G.children) if (c !== im) n.add(c.clone()); scene.add(n); return n };
  const addO = D => { D.l = true; D.t = 1; OLD.push(D); if (OLD.length > MAXO) scene.remove(OLD.shift().G) };
  // ležiaci košík nesmie zavadzať hráčovi, loptičke ani novému košíku → odsunie sa nabok
  const free = D => { for (const [cx, cy, r] of [[MX - .56, MY, 1.25], [X, Y, .36]]) { let dx = D.x - cx, dy = D.y - cy, l = Math.hypot(dx, dy); if (l >= r) continue; if (l < .01) { dx = .6; dy = .8; l = 1 } D.x = cx + dx / l * r; D.y = cy + dy / l * r } seat(D) };
  if (own) try { for (const a of JSON.parse(localStorage.getItem(KO) || "[]")) if (a.length === 6 && a.every(Number.isFinite)) { const D = { G: shell(), x: a[0], y: a[1], v: 0 }; D.G.quaternion.fromArray(a, 2).normalize(); addO(D); seat(D) } } catch (e) { }
  // najbližší bod dráhy (ox,oy)→(x,y) ku košíku
  const pass = (ox, oy, x, y, cx, cy) => { const dx = x - ox, dy = y - oy, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((cx - ox) * dx + (cy - oy) * dy) / L2)) : 0; return [ox + dx * t, oy + dy * t] };
  const RL = .105;   // polomer ležiaceho košíka
  // kotúľajúci sa košík D narazí do iného: ležiaci odtlačí, od plného stojaceho sa zastaví
  const clash = D => { for (const Q of OLD) { if (Q === D) continue; const dx = Q.x - D.x, dy = Q.y - D.y, l = Math.hypot(dx, dy) || .01; if (l >= 2 * RL) continue; const vn = D.v * (D.dx * dx + D.dy * dy) / l; D.x = Q.x - dx / l * 2 * RL; D.y = Q.y - dy / l * 2 * RL; seat(D); if (vn > .15) { push(Q, dx, dy, vn * .75); D.v *= .4; if (o.sound) o.sound(3) } }
    for (const q of SH.st) if (q.up()) { const dx = D.x - q.X, dy = D.y - q.Y, l = Math.hypot(dx, dy) || .01, r = RL + RM; if (l < r) { D.x = q.X + dx / l * r; D.y = q.Y + dy / l * r; D.v *= .15; seat(D) } } };
  const end = () => { ft = -1; fly.visible = false; if (o.ball) o.ball.visible = true };
  const grab = () => { const p = P[left - 1]; draw(left - 1); A = [X + p[0], Y + p[1], z0 + p[2]]; ft = 0; fly.visible = true; if (o.ball) o.ball.visible = false };
  if (!fill) draw(left - 1); else draw(FULL);
  return {
    get left() { return left }, get bringing() { return ft >= 0 || fill > 0 }, full: FULL, group: G,
    // úder do košíka: S = letiaca loptička, (ox, oy) = predošlá poloha. Loptička odovzdá hybnosť (košík s loptičkami ~2 kg) a sama sa odrazí
    hit(S, ox, oy, R) {
      if (own) for (const D of OLD) { const [px, py] = pass(ox, oy, S.x, S.y, D.x, D.y), v = Math.hypot(S.vx, S.vy); if (v < .3 || Math.hypot(px - D.x, py - D.y) > RL + .03 || S.z - R - g(D.x, D.y) > .2) continue;
        const w = Math.sqrt(Math.max(0, (RL + .03) ** 2 - (px - D.x) ** 2 - (py - D.y) ** 2)) / v; let nx = px - S.vx * w - D.x, ny = py - S.vy * w - D.y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;   /* miesto prvého dotyku */ const vn = S.vx * nx + S.vy * ny; if (vn >= 0) continue;   // prázdny košík ~0,3 kg: odletí, loptička sa odrazí
        push(D, S.vx - ny * vn * .3, S.vy + nx * vn * .3, Math.max(.5, Math.min(4.5, -vn * .13))); od = true; S.vx -= 1.35 * vn * nx; S.vy -= 1.35 * vn * ny; S.vx *= .6; S.vy *= .6; S.x = D.x + nx * (RL + .035); S.y = D.y + ny * (RL + .035); S.side = 0; if (S.mode === "fly") S.vz = Math.abs(S.vz || 0) * .4 + .5; if (o.sound) o.sound(7); return false }
      if (down) return false; const dx = S.x - ox, dy = S.y - oy, L2 = dx * dx + dy * dy; let t = L2 ? ((X - ox) * dx + (Y - oy) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t)); const px = ox + dx * t, py = oy + dy * t;
      if (Math.hypot(px - X, py - Y) > R1 + R + .02 || S.z - z0 > .44) return false;   // výška s rezervou: aj driver (12°) košík zachytí, wedge ho preletí
      const v = Math.hypot(S.vx, S.vy), nx = S.vx / (v || 1), ny = S.vy / (v || 1), k = (Math.random() - .5) * .5; kick(nx - ny * k, ny + nx * k, Math.max(.7, Math.min(3, .6 + v * .04)));
      const a = Math.random() * 6.28; S.x = px - nx * .03; S.y = py - ny * .03; S.vx = -S.vx * .06 + Math.cos(a) * .6; S.vy = -S.vy * .06 + Math.sin(a) * .6; S.vz = 1.2 + Math.random(); S.side = 0; if (o.sound) o.sound(9); return true },
    cart(P) { const c = Math.cos(P.th), s = Math.sin(P.th); if (Math.abs(P.v) > .2 && !(P.up > .3)) for (const D of OLD) { const rx = D.x - P.e, ry = D.y - P.n, a = rx * c + ry * s, b = ry * c - rx * s; if (Math.abs(a) > P.hL + RL || Math.abs(b) > P.hW + RL) continue;
        const d = P.v < 0 ? -1 : 1, was = D.v; if (a * d > 0) { const m = (P.hL + RL - Math.abs(a)) * d; D.x += c * m; D.y += s * m } else { const m = (P.hW + RL - Math.abs(b)) * (Math.sign(b) || 1); D.x -= s * m; D.y += c * m }
        if (was < Math.abs(P.v)) { push(D, c * d - s * b * .4, s * d + c * b * .4, Math.max(.6, Math.min(7, Math.abs(P.v) * 1.15))); od = true; if (was < .1 && o.sound) o.sound(7) } else seat(D) }
      if (down) return false; const rx = X - P.e, ry = Y - P.n; if (Math.abs(rx * c + ry * s) > P.hL + R1 || Math.abs(ry * c - rx * s) > P.hW + R1 || P.up > .3) return false;
      const d = P.v < 0 ? -1 : 1; kick(c * d, s * d, Math.max(1, Math.min(6, Math.abs(P.v) * 1.3))); if (o.sound) o.sound(9); return true },
    // vysypané loptičky: x, y, z, vx, vy, vz
    dump() { const n = im.count, L = [], D = down; im.count = 0; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, w = D.v0 * (.35 + .85 * Math.random()), e = .25 + .6 * Math.random(); L.push([X + P[i][0], Y + P[i][1], z0 + P[i][2], D.dx * w + Math.cos(a) * e, D.dy * w + Math.sin(a) * e, .4 + Math.random() * 1.2]) } return L },
    // nový plný košík na mieste prevráteného
    fix() { for (const D of OLD) { free(D); od = true } if (!down) return false; const D = { G: shell(), x: down.x, y: down.y, v: 0 }; D.G.quaternion.copy(G.quaternion); while (down.v > 0 || down.t < 1) roll(down, .05); D.x = down.x; D.y = down.y; D.G.quaternion.copy(G.quaternion); addO(D); free(D); keepO(); down = null; G.quaternion.identity(); G.position.set(X, z0, -Y); left = FULL; save(); fill = 1e-6; draw(FULL); return true },
    // pohybujúca sa voľná loptička b (polomer b.r) narazí do stojaceho alebo ležiaceho košíka
    bump(b, e) { const one = (cx, cy, r, D) => { let nx = b.x - cx, ny = b.y - cy, l = Math.hypot(nx, ny); if (l >= r + b.r || b.z - g(cx, cy) > .22) return; if (l < 1e-4) { nx = 1; ny = 0; l = 1 } nx /= l; ny /= l; b.x = cx + nx * (r + b.r); b.y = cy + ny * (r + b.r); const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (D && vn < -2) { push(D, -nx, -ny, Math.min(2, -vn * .13)); od = true } };
      if (!down) one(X, Y, (R0 + R1) / 2, null); if (own) for (const D of OLD) one(D.x, D.y, RL, D) },
    // ležiace košíky, ktoré sa práve kotúľajú (odtláčajú loptičky)
    moving(f) { if (down && down.v > .1 && down.t > .5) f(down); if (own) for (const D of OLD) if (D.v > .1) f(D) }, get old() { return OLD }, RL, at: [X, Y], get down() { return !!down },
    color(c) { im.material.color.set(c) }, get col() { return im.material.color },
    remove() { end(); if (o.ball) o.ball.visible = false; scene.remove(G, fly); SH.st.splice(SH.st.indexOf(me), 1) },
    clear() { for (const D of OLD) scene.remove(D.G); OLD.length = 0; keepO() },
    // loptička odpálená
    shot() { if (ft >= 0) end(); left--; save() },
    // hráč je späť na podložke: ďalšia loptička; vráti true, keď sa košík musel naplniť
    next() { if (left > 0) { grab(); return false } left = FULL; save(); fill = 1e-6; draw(FULL); return true },
    tick(dt, busy) {
      let mv = 0; if (own) for (const D of OLD) if (D.v > 0 || D.t < 1) { roll(D, dt); if (D.v > 0) clash(D); mv = 1 } if (own && SH.od) { SH.od = 0; od = true } if (od && !mv) { if (own) keepO(); else { od = false; SH.od = 1 } }
      if (down) { if (down.v > 0 || down.t < 1) { roll(down, dt); if (down.v > .1) clash(down) } return }
      if (fill) { const a = Math.floor(fill / .022); fill += dt; if (o.sound && Math.floor(fill / .022) > a && a < FULL && a % 3 === 0) o.sound(2.5); if (fill > FULL * .022 + .35) { fill = 0; draw(left - 1); grab() } else { if (o.ball && !busy) o.ball.visible = false; draw(FULL) } if (busy) { fill = 0; draw(left - 1); end() } }
      if (ft >= 0) { ft += dt / .5; if (ft >= 1 || busy) { if (ft >= 1 && o.sound) o.sound(1.5); end(); return }
        const e = ft, b = o.ball ? o.ball.position : { x: 0, y: g(0, 0), z: 0 }, s = o.ball ? .11 * o.ball.scale.x : BR; fly.position.set(A[0] + (b.x - A[0]) * e, A[2] + (b.y - A[2]) * e + 1.15 * e * (1 - e), -A[1] + (b.z + A[1]) * e); fly.scale.setScalar(BR + (s - BR) * e) }
    }
  };
}
