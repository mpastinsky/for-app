// v751 (Martin 2. 1. 2027: „vlastný nápis daj aspoň 4 druhy písma plus farbu“): písma nápisu na tričku a šiltovke. Súbory 3d/fonts/*-l (latinka) a *-x (diakritika), licencia OFL.
// [názov v ponuke, rodina, súbor, hrúbka, veľkosť (aby mali veľké písmená rovnakú výšku), šikmé, posun hore (podiel výšky)]; nové pridávaj len na KONIEC
const REST = "Arial, 'Helvetica Neue', 'PingFang SC', 'Noto Sans CJK SC', 'Malgun Gothic', sans-serif";
export const TFONT = [["Pôvodné", "", "", 800, 1, 1, 0], ["Úzke", "FL Uzke", "oswald", 700, .98, 0, 0], ["Pätkové", "FL Patkove", "playfair", 800, 1.01, 0, 0], ["Ozdobné", "FL Ozdobne", "pacifico", 400, .92, 0, .07], ["Hrubé", "FL Hrube", "alfaslab", 400, .92, 0, 0], ["Oblé", "FL Oble", "baloo", 800, 1.14, 0, 0]];
export const fam = i => (TFONT[i] && TFONT[i][1] ? `"${TFONT[i][1]}", ` : "") + REST;
// písmo pre canvas: h = veľkosť pôvodného písma v px, flat = rovný šilt (pôvodné písmo je tam kolmé)
export const fontCss = (i, h, flat) => { const F = TFONT[i] || TFONT[0]; return F[1] ? `${F[3]} ${h * F[4]}px ${fam(i)}` : `${flat ? "900" : "italic 800"} ${h}px ${REST}` };
export const rise = i => (TFONT[i] || TFONT[0])[6];
const LOAD = [], X = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F", L = "U+0000-00FF,U+0131,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212";
// písmo musí byť stiahnuté skôr, než sa nápis nakreslí; bez siete sa najviac po 4 s použije pôvodné
export function needFont(i) {
  const F = TFONT[i]; if (!F || !F[1] || typeof FontFace === "undefined") return Promise.resolve(); if (LOAD[i]) return LOAD[i];
  const all = Promise.all([["l", L], ["x", X]].map(([e, r]) => { const f = new FontFace(F[1], `url(${new URL(`../fonts/${F[2]}-${e}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(F[3]), unicodeRange: r }); return f.load().then(f => document.fonts.add(f)) })).catch(e => { LOAD[i] = null; console.warn("font", e) });
  return LOAD[i] = Promise.race([all, new Promise(r => setTimeout(r, 4000))]) }
