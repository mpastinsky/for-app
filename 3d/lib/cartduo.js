// v391 (Martin 13.12.: „vozíky môžu spolu interagovať ako na skutočnom ihrisku“): zrážky dvoch (aj viacerých) golfových vozíkov.
// Každý vozík = 3 kruhy pozdĺž osi (predok, stred, zadok; polomer ≈ polovica šírky). Pri prekryve: vytlačenie od seba
// a impulz ako pri náraze dvoch rovnako ťažkých telies (vozík + hráč ≈ 500 kg) s koeficientom odrazu 0,25 (plast, nárazníky).
// Impulz pôsobí v mieste dotyku → mimo ťažiska vozík aj roztočí; bočná zložka = šmyk do strany (lib/cart.js kick), ktorý zastaví trenie pneumatík.
const R = .66, OFF = [-.8, 0, .8], RESTIT = .25, K2 = (2.6 * 2.6 + 1.25 * 1.25) / 12;   // K2 = moment zotrvačnosti / hmotnosť (kváder 2,6 × 1,25 m)

export function resolveCarts(list) {
  const S = list.map(d => d && d.state ? d.state() : null); let hits = 0;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const A = S[i], B = S[j]; if (!A || !B || A.out || B.out) continue;
    if (Math.abs(A.e - B.e) > 4 || Math.abs(A.n - B.n) > 4) continue;
    if (A.y != null && B.y != null && Math.abs(A.y - B.y) > 1.6) continue;   // jeden na moste, druhý v podchode
    // najhlbší prekryv kruhov
    let best = null;
    for (const a of OFF) for (const b of OFF) {
      const ax = A.e + Math.cos(A.th) * a, ay = A.n + Math.sin(A.th) * a, bx = B.e + Math.cos(B.th) * b, by = B.n + Math.sin(B.th) * b, dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), pen = 2 * R - d;
      if (pen > 0 && (!best || pen > best.pen)) best = { pen, nx: d > 1e-4 ? dx / d : Math.cos(A.th), ny: d > 1e-4 ? dy / d : Math.sin(A.th), px: (ax + bx) / 2, py: (ay + by) / 2 } }
    if (!best) continue; hits++;
    const { nx, ny, px, py, pen } = best;
    // rýchlosť bodu dotyku = posun + točenie × rameno
    const vel = (S0, rx, ry) => [S0.v * Math.cos(S0.th) + S0.ex - S0.w * ry, S0.v * Math.sin(S0.th) + S0.ey + S0.w * rx];
    const rAx = px - A.e, rAy = py - A.n, rBx = px - B.e, rBy = py - B.n, va = vel(A, rAx, rAy), vb = vel(B, rBx, rBy);
    const vn = (vb[0] - va[0]) * nx + (vb[1] - va[1]) * ny, sep = pen / 2 + .01;
    let jx = 0, jy = 0;
    if (vn < 0) {   // približujú sa → impulz (na jednotku hmotnosti), rovnaké hmotnosti
      const cA = rAx * ny - rAy * nx, cB = rBx * ny - rBy * nx, den = 2 + cA * cA / K2 + cB * cB / K2, J = -(1 + RESTIT) * vn / den;
      jx = J * nx; jy = J * ny }
    const crA = rAx * -jy - rAy * -jx, crB = rBx * jy - rBy * jx;   // (r × J) / K2 = zmena točenia
    // v399 (Martin): viac sa poškodí vozík, do ktorého niekto narazil; ten, kto narážal (rýchlejšie sa približoval), menej
    const apA = va[0] * nx + va[1] * ny, apB = -(vb[0] * nx + vb[1] * ny), agg = apA > apB + .3 ? 0 : apB > apA + .3 ? 1 : -1;
    list[i].kick(-jx, -jy, crA / K2, -nx * sep, -ny * sep, agg === 0 ? .3 : 1);
    list[j].kick(jx, jy, crB / K2, nx * sep, ny * sep, agg === 1 ? .3 : 1);
  }
  return hits;
}
