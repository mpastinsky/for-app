// Názov strediska na loptičke, vlajkách, putteri, bagoch, šiltovke a tričku (Martin 29.12.: „ak budeme robiť nové ihrisko, nezabudni nahradiť Apex novým golf. strediskom“).
// NOVÉ IHRISKO: pridaj sem riadok (kľúč = ?c= v adrese). Neznáme ihrisko ukáže svoj kľúč, nikdy nie APEX.
const NAMES = { apex: "APEX", akademia: "APEX", borsa: "BORŠA" };
const C = new URLSearchParams(location.search).get("c") || "apex";
export const CLUBN = NAMES[C] || C.toUpperCase().slice(0, 8);

// písmená z rovných ťahov (0–1 doprava, 0–1 hore) pre vyfrézovaný nápis na putteri; mäkčeň a dĺžeň sa kreslia nad písmeno
const T = { A: "00 .51 10|.2.4 .8.4", B: "00 01 .8.9 .8.5 .1.5 .9.5 .90 00", C: ".91 01 00 .90", D: "00 01 .7.9 1.7 1.3 .70 00", E: ".91 01 00 .90|0.5 .8.5", F: ".91 01 00|0.5 .8.5", G: ".91 01 00 .90 .9.5 .5.5", H: "00 01|10 11|0.5 1.5", I: ".50 .51", J: ".81 .80 .10 .1.3", K: "00 01|.91 0.5 10", L: "01 00 .90", M: "00 01 .5.4 11 10", N: "00 01 10 11", O: "00 01 11 10 00", P: "00 01 .91 .9.5 0.5", Q: "00 01 11 10 00|.6.3 1-.1", R: "00 01 .91 .9.5 0.5|.4.5 .90", S: ".91 01 0.5 .9.5 .90 00", T: "01 11|.50 .51", U: "01 00 10 11", V: "01 .50 11", W: "01 .20 .5.6 .80 11", X: "00 11|01 10", Y: "01 .5.5 11|.5.5 .50", Z: "01 11 00 10" };
const num = s => s.match(/-?(?:\.\d|\d)/g).map(Number);
export function strokes(ch) { const d = ch.normalize("NFD"), o = []; for (const l of (T[d[0]] || "").split("|")) { const p = l ? l.split(" ").map(num) : []; for (let i = 1; i < p.length; i++) o.push([...p[i - 1], ...p[i]]) }
  if (d[1] === "\u030c") o.push([.25, 1.42, .5, 1.2], [.5, 1.2, .75, 1.42]); else if (d[1] === "\u0301") o.push([.45, 1.2, .7, 1.42]); return o }

// prepíše APEX v textúre postavy: r = [x, y, šírka, výška] nápisu v obrázku veľkosti S, fg = farba písma, clear = priehľadný podklad (inak sa podklad skopíruje spred nápisu)
export async function rebrand(blob, r, S, fg, clear) {
  if (CLUBN === "APEX") return blob; const u = URL.createObjectURL(blob), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u);
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }), [X, Y, W, H] = r.map((v, i) => v * (i % 2 ? c.height / S[1] : c.width / S[0])); x.drawImage(im, 0, 0);
  if (clear) x.clearRect(X - 4, Y - 4, W + 8, H + 8); else x.drawImage(im, X - 6, Y - H - 8, W + 12, H + 6, X - 6, Y - 3, W + 12, H + 6);
  x.fillStyle = fg; x.font = `italic 800 ${H * 1.3}px Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.translate(X + W / 2, Y + H * .97); x.scale(Math.min(1, W / x.measureText(CLUBN).width), 1); x.fillText(CLUBN, 0, 0);
  return new Promise(ok => c.toBlob(b => ok(b || blob), blob.type, .92));
}
