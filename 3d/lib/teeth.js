// v679 (Martin 30.12.: „uprav tie zuby, má ich len hore a nejaké štrbavé“): súvislý horný aj dolný rad zubov.
// Zuby v modeli = posledných 250 vrcholov tela (pack.py): predný pás 5 × 25 bodov, za ním tmavé pozadie. Pás sa predĺži nadol a dostane novú kresbu.
const N = 250, C = 25, X0 = 512, Y0 = 1024, V0 = 1026, V1 = 1118, OCC = { m: .0124, f: .0113 }, LEN = { m: .0200, f: .0180 };   // OCC = kde sa rady stretnú, LEN = výška pásu (m od horného okraja)
export const TEETH = { N, C, V0, V1, OCC, LEN };
export function teethGeo(body, who, idx) {
  const P = body.attributes.position.array, U = body.attributes.uv.array, n = body.attributes.position.count - N, L = LEN[who];
  for (let i = 0; i < C; i++) { const a = (n + i) * 3, y = P[a + 1], z = P[a + 2]; for (let j = 0; j < 5; j++) { const p = (n + j * C + i) * 3; P[p + 1] = y - L * j / 4; P[p + 2] = z - .0008 * j / 4; U[(n + j * C + i) * 2 + 1] = Math.round((V0 + (V1 - V0) * j / 4) / 1536 * 65535) } }
  // steny za kútikmi úst sú v modeli z farby pleti a v úsmeve presvitali: odstránia sa, namiesto nich je vidieť tmavé pozadie, ktoré sa rozšíri
  const o = (n + 2 * C + 12) * 3, z0 = P[o + 2], yc = who === "f" ? 1.6912 : 1.6685, dep = q => P[q * 3 + 2] - z0 + P[q * 3] ** 2 / .042;
  for (const I of idx) for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (v[0] >= n) continue; const m = j => (P[v[0] * 3 + j] + P[v[1] * 3 + j] + P[v[2] * 3 + j]) / 3, x = Math.abs(m(0)); if (x > (who === "f" ? .0215 : .013) && x < .036 && Math.abs(m(1) - yc) < .013 && m(2) > .1 && v.reduce((s, q) => s + dep(q), 0) / 3 < (who === "f" ? .0036 : .0045)) I[t + 1] = I[t + 2] = I[t] }
  for (let i = n + 5 * C; i < n + N; i++) { U[i * 2 + 1] = Math.round(1136 / 1536 * 65535); P[i * 3] *= who === "f" ? 1.22 : 1.36 }
}
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, cum = w => w.reduce((s, v) => [...s, s[s.length - 1] + v], [0]);
const UP = cum([.225, .175, .19, .16, .15, .15]), LO = cum([.15, .16, .18, .17, .18, .2]);
export function teethPaint(who, area) {
  const L = LEN[who] * 1e3, O = OCC[who] * 1e3, DK = [58, 24, 24], IV = [238, 231, 217], GUM = [196, 112, 108];
  const at = (E, a) => { let i = 0; while (i < E.length - 2 && a > E[i + 1]) i++; const w = E[i + 1] - E[i], f = (a - E[i]) / w; return [i, f, Math.min(f, 1 - f) * w * 26.5] };   // poradie zuba, poloha v ňom, vzdialenosť od kraja v mm
  area(X0, Y0, 256, 128, (p, q, X, Y) => {
    let c; if (Y + Y0 > V1 + 4) c = DK; else {
      const a = Math.min(1, Math.abs((X + .5 - 4) / 248 * 2 - 1)), d = (Y + .5 + Y0 - V0) / (V1 - V0) * L, [i, f, e] = at(UP, a), [, g, h] = at(LO, a), r = Math.abs(2 * f - 1), s = Math.abs(2 * g - 1);
      const end = O - [0, .35, .05, .35, .5, .6][i] - .38 * r ** 5, top = O - .1 + .22 * s ** 5, gu = O - 9.3 + .9 * r ** 2, gl = O + 6.2 - .6 * s ** 2;
      const sh = (d0, e0, r0) => (1 - .20 * (1 - ss(.0, .38, e0))) * (1 - .05 * r0 ** 2) * (1 - .05 * Math.cos(d0 * .6));
      const up = 1 - ss(end - .1, end + .12, d), lo = ss(top - .1, top + .15, d), kU = sh(d, e, r), kL = sh(d, h, s) * (.80 + .13 * ss(0, 1.8, d - end)), mU = ss(gu - .3, gu + .3, d), mL = 1 - ss(gl - .3, gl + .3, d), dim = 1 - .20 * a * a - .62 * ss(.70, .98, a);
      c = [0, 1, 2].map(j => { const u = GUM[j] * (1 - mU) + IV[j] * kU * mU, l = GUM[j] * .85 * (1 - mL) + IV[j] * kL * mL, b = 128 - 24 * j; return (u * up + (1 - up) * (l * lo + b * (1 - lo))) * dim }) }
    for (let j = 0; j < 3; j++) p[q + j] = c[j] });
}
