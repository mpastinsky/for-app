// v447 (Martin 17.12.: „chceme možnosť ovládať 4 vozíky naraz – v 4 obrazovkách“): rozloženie delenej TV pre 1–4 pohľady.
// Obdĺžniky [x, y, š, v] v zlomkoch obrazovky, y zhora (CSS). 2 = ľavá/pravá polovica, 3 = dve hore + jeden široký dole, 4 = mriežka 2×2.
export const rects = n => n <= 1 ? [[0, 0, 1, 1]] : n === 2 ? [[0, 0, .5, 1], [.5, 0, .5, 1]]
  : n === 3 ? [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, 1, .5]] : [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]];
// CSS pre UI vozíka (#cartui) v jeho okne
export const box = r => ({ left: r[0] * 100 + "%", top: r[1] * 100 + "%", width: r[2] * 100 + "%", height: r[3] * 100 + "%", right: "auto", bottom: "auto" });
// biele deliace čiary (prvok #splitdiv); n ≤ 1 = skryté
export function divider(n) {
  let dv = document.getElementById("splitdiv");
  if (!dv) { dv = document.createElement("div"); dv.id = "splitdiv"; dv.style.cssText = "position:fixed;inset:0;z-index:29;pointer-events:none"; document.body.appendChild(dv) }
  if (dv.dataset.n === String(n)) return dv; dv.dataset.n = n; dv.style.display = n > 1 ? "" : "none";
  const L = "position:absolute;background:#fff;box-shadow:0 0 8px rgba(0,0,0,.4);";
  const v = top => `<i style="${L}left:50%;top:${top};bottom:${n === 3 ? "50%" : "0"};width:4px;margin-left:-2px"></i>`, h = `<i style="${L}top:50%;left:0;right:0;height:4px;margin-top:-2px"></i>`;
  dv.innerHTML = n === 2 ? v("0") : n >= 3 ? v("0") + h : "";
  document.body.classList.toggle("split4", n >= 3);
  return dv;
}
// vykreslí zoznam [{cam, r}] jednou scénou (scissor); aspekt kamery nastaví podľa okna (keep = vráti pôvodný aspekt po vykreslení)
export function render(renderer, scene, V) {
  const w = innerWidth, h = innerHeight;
  if (V.length === 1 && V[0].r[2] === 1 && V[0].r[3] === 1) { const { cam } = V[0], a = w / h; if (Math.abs(cam.aspect - a) > 1e-3) { cam.aspect = a; cam.updateProjectionMatrix() } renderer.render(scene, cam); return }
  renderer.setScissorTest(true);
  for (const { cam, r, keep } of V) {
    const x = r[0] * w, y = (1 - r[1] - r[3]) * h, vw = r[2] * w, vh = r[3] * h, a0 = cam.aspect, a = vw / vh;
    if (Math.abs(cam.aspect - a) > 1e-3) { cam.aspect = a; cam.updateProjectionMatrix() }
    renderer.setViewport(x, y, vw, vh); renderer.setScissor(x, y, vw, vh); renderer.render(scene, cam);
    if (keep && Math.abs(a0 - cam.aspect) > 1e-3) { cam.aspect = a0; cam.updateProjectionMatrix() }
  }
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
}
