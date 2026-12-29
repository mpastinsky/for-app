// v655: nastavenie objektov podľa kamery, ktorá sa práve kreslí (delená TV, zrkadlová kamera skla). fn(camera) sa zavolá pred každým kreslením scény;
// po vnorenom kreslení (odraz sa kreslí uprostred hlavného) sa vráti stav pre vonkajšiu kameru. Vráti funkciu na odhlásenie.
const REG = new WeakMap();
export function perCamera(scene, fn) {
  let S = REG.get(scene);
  if (!S) { REG.set(scene, S = { F: new Set(), st: [] }); const b = scene.onBeforeRender, a = scene.onAfterRender, run = c => { for (const f of S.F) f(c) };
    scene.onBeforeRender = function (r, s, cam) { S.st.push(cam); run(cam); b.apply(this, arguments) };
    scene.onAfterRender = function () { a.apply(this, arguments); S.st.pop(); const c = S.st[S.st.length - 1]; if (c) run(c) } }
  S.F.add(fn); return () => S.F.delete(fn);
}
