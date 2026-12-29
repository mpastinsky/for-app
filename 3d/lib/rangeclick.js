// v633 (Martin 29.12.: „možnosť skúšať driving range, ak niekto ide okolo, tým že kliknem na podávač loptičiek“):
// klik na podávač loptičiek (prehľad, jazda vozíkom, hra jamky) otvorí tréning; návrat vedie tam, odkiaľ hráč prišiel (sessionStorage for.rngb).
const KEY = "for.rngb";
export const RANGE_NEAR = 18;   // m od línie podložiek, odkedy je pri jazde vozíkom tlačidlo „Driving range“
export function lineDist(L, x, y) {
  let b = 1e9;
  for (let i = 0; i + 1 < L.length; i++) { const [a, c] = L[i], vx = L[i + 1][0] - a, vy = L[i + 1][1] - c, k = Math.max(0, Math.min(1, ((x - a) * vx + (y - c) * vy) / (vx * vx + vy * vy || 1))); b = Math.min(b, Math.hypot(x - a - vx * k, y - c - vy * k)) }
  return b;
}
export function rangeUrl(cid, t, back) {
  try { sessionStorage.removeItem("for.rangek"); if (back) { sessionStorage.setItem(KEY, back); sessionStorage.removeItem("for.rngcart") } else sessionStorage.removeItem(KEY) } catch (_) { }
  // nový príchod na range = plný košík (lib/rangebasket.js)
  return "./?c=" + cid + "&range=1&t=" + t;
}
// hut() = podávač, max() = najväčšia vzdialenosť od kamery (0 = klik vypnutý), go() = spustenie
export function machineClick({ THREE, dom, camera, hut, max, go }) {
  const rc = new THREE.Raycaster(), m = new THREE.Vector2(), c = new THREE.Vector3(), q = new THREE.Vector3(); let dn = null;
  const at = ev => {
    const H = hut(), M = H && max(); if (!M) return false;
    const r = dom.getBoundingClientRect(); H.updateWorldMatrix(true, false); c.set(...(H.userData.spout || [0, .8, 0])); H.localToWorld(c); c.y += .4;
    const d = camera.position.distanceTo(c); if (d > M) return false;
    m.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); rc.setFromCamera(m, camera);
    if (q.copy(c).sub(camera.position).dot(rc.ray.direction) <= 0) return false;
    // aspoň 22 bodov na obrazovke, aby sa dal trafiť prstom aj z diaľky
    return rc.ray.distanceToPoint(c) < Math.min(3, Math.max(1, 22 * 2 * d * Math.tan(camera.fov * Math.PI / 360) / r.height));
  };
  dom.addEventListener("pointerdown", e => { dn = { id: e.pointerId, x: e.clientX, y: e.clientY } });
  dom.addEventListener("pointerup", e => { const D = dn; dn = null; if (D && D.id === e.pointerId && Math.hypot(e.clientX - D.x, e.clientY - D.y) <= 8 && at(e)) go() });
  let on = false; dom.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || e.buttons) return; const h = at(e); if (h !== on) { on = h; dom.style.cursor = h ? "pointer" : ""; dom.title = h ? "Vyskúšať driving range" : "" } });
}
