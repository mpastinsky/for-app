// v662 (Martin 29.12.: „ak sú viacerí hráči pripojení, zabezpeč, aby sa odlišovali … iné farby oblečenia … môžeš upraviť aj tvár, jednej dať náušnicu a podobne“):
// podoby postáv. Kľúč = pohlavie + číslo ("m", "m1" … "f3"); číslo = koľký hráč toho istého pohlavia. 0 = pôvodná postava (hra jedného hráča), nič sa neprerába.
// Všetky podoby zdieľajú model z golfer.bin / golferka.bin, vlastná je len textúra, jemne iný tvar tváre a doplnky (okuliare, náušnice). NOVÁ PODOBA: pridaj riadok.
// Farby: shirt tričko, trim lem trička, leg nohavice/sukňa, cap šiltovka, txt nápis na nej, shoe bočný diel topánok, hair vlasy, skin násobok farby pleti, iris oči, lip pery (žena), bs brada (poradie z ponuky, tvary v beard.js)
// tvar: jaw, nose, chin = zmena šírky čeľuste, nosa a dĺžky brady (m na okraji); acc: shades = športové so svetlými priehľadnými sklami (Martin 29.12.: „miesto tmavých okuliarov daj svetlé“), specs = dioptrické, hoops = kruhové náušnice, studs = perly
import { EYE, FRAMES, LENSES, eyewear } from "./eyewear.js";
import { HATS, HATCOL, hat, hatSkull } from "./hats.js";
import { FACES, faceGeo, faceMat, calmNormals } from "./face.js";
import { SHIRTS, SDEF, shirtMat, softShade, standCut, sleeveFit } from "./shirts.js";
import { muscleMat } from "./muscle.js";
import { TROUSERS, TCOL, slimLegs, waistUp, trousersMat } from "./trousers.js";
import { patternMat, restAttr } from "./pattern.js";
import { belt, oldBuckle, BELTS, BCOL as BELTC } from "./belts.js";
import { shoes, cutShoes } from "./shoes.js";
import { teethPaint } from "./teeth.js";
import { HAIRS, FIGS, FIGO, muscles, lineM, skull, girth, figure, wrists, reNormal, isCap, isTail, isOldHair, isBand, scalpC, density, earM, pitNormals, pitRest } from "./hair.js";
import { hairWoman, hairMat, lineF } from "./hairf.js";
import { poloPaint, poloTrim } from "./polo.js";
import { BEARDS, paintBeard, beardHair } from "./beard.js";
import { badWord } from "./badword.js";
import { CLUBN } from "./brand.js";
const LOOKS = {
  m1: { face: FACES[1], shirt: "#b3262e", leg: "#283047", cap: "#1b1d22", txt: "#f4f4f4", shoe: "#8d1c23", hair: "#a98350", iris: "#4d86b8", skin: [1.06, 1.04, 1.02], jaw: -.004, nose: -.002, chin: .003, acc: { shades: "#e4e8ec" } },
  m2: { face: FACES[2], shirt: "#1d8456", leg: "#e4dccb", cap: "#145c3c", txt: "#f4f4f4", shoe: "#145c3c", hair: "#14100d", iris: "#4a2c17", skin: [.56, .5, .47], bs: 8, jaw: .005, nose: .004, chin: -.001 },
  m3: { face: FACES[3], shirt: "#ee8a1f", leg: "#26272b", cap: "#26345c", txt: "#ffffff", shoe: "#26345c", hair: "#9c4a1c", iris: "#5c8a4a", skin: [1.1, 1.08, 1.08], bs: 2, jaw: .002, nose: 0, chin: .006, acc: { specs: "#2a1a12" } },
  f1: { face: FACES[3], shirt: "#d8386f", trim: "#ffffff", leg: "#27304f", cap: "#d8386f", txt: "#ffffff", shoe: "#d8386f", hair: "#d2a75e", iris: "#4b86c4", skin: [1.03, 1.02, 1], lip: "#d23a5c", jaw: -.002, nose: -.0015, chin: .002, acc: { hoops: "#e0b040" } },
  f2: { face: FACES[0], shirt: "#6f3fa3", trim: "#f0d060", leg: "#1f2026", cap: "#ffffff", txt: "#6f3fa3", shoe: "#6f3fa3", hair: "#15110f", iris: "#3a2214", skin: [.62, .55, .51], lip: "#8e2f3c", jaw: .003, nose: .003, chin: -.002, acc: { studs: "#f6f2ea" } },
  f3: { face: FACES[1], shirt: "#1fa08a", trim: "#ffffff", leg: "#e9dfc8", cap: "#17695c", txt: "#ffffff", shoe: "#17695c", hair: "#a3401c", iris: "#4f8f55", skin: [1.07, 1.05, 1.05], lip: "#c8574a", freckles: 1, jaw: .001, nose: 0, chin: .004, acc: { specs: "#7a1f2c", studs: "#39b59e" } },
};
export const LOOKN = 4;

// ===== v665 (Martin 30.12.: „aby si hráč mohol modifikovať svoju postavu … nohavice, tričká, okuliare, tvár, topánky, hodinky, niečo ako v Simse“): vlastná podoba =
// kľúč "m~kód" / "f~kód". Kód = jeden znak (0–9 a–z) na každú položku z ITEMS v tomto poradí, nuly na konci sa vynechajú; 0 = pôvodný vzhľad, prázdny kód = pôvodná postava.
// Nové položky pridávaj len na KONIEC zoznamu (a nové možnosti na koniec možností), inak sa hráčom zmenia uložené postavy. Farba trička musí ostať prvá (tvbridge.js lookKey).
export const ITEMS = ["shirt", "pattern", "shirt2", "legs", "legc", "cap", "shoe", "shoeb", "glass", "frame", "watch", "glove", "skin", "face", "iris", "hair", "beard", "ear", "lip", "hat", "hairs", "fig", "bcol", "shoet", "lens", "shtype", "belt", "beltc"];
const COL = ["", "#f4f5f6", "#1e2025", "#85898f", "#26345c", "#3a68c0", "#7fb2e6", "#b3262e", "#1d8456", "#f0c832", "#ee8a1f", "#d8386f", "#6f3fa3", "#d9caa8", "#1fa08a", "#6b4a33"];
export const CNAME = ["Pôvodná", "Biela", "Čierna", "Sivá", "Tmavomodrá", "Modrá", "Svetlomodrá", "Červená", "Zelená", "Žltá", "Oranžová", "Ružová", "Fialová", "Béžová", "Tyrkysová", "Hnedá"];
const ORIG = { m: { shirt: "#3b4f73", cap: "#f1f1f1", legc: "#8b8b90", shoe: "#141c33" }, f: { shirt: "#5a8ad0", cap: "#f1f1f1", legc: "#f1f1f3", shoe: "#a9b2c6" } };
// v677 (Martin 30.12.: „pleť daj možnosť aj belšiu (často hrajú aziati)“): 6–8 = svetlejšie odtiene, násobok je pre muža a ženu iný (majú rôznu pôvodnú pleť)
// v679 (Martin 30.12.: „tá svetlosť nie je bledá, ale skôr ružovo farebno biela“): svetlé odtiene majú cieľovú farbu, SKB = priemerná pleť v textúre; škvrny sa predtým vyrovnajú (evenSkin)
const PALE = [[246, 218, 203], [242, 208, 187], [237, 199, 169]], SKB = { m: [215, 143, 110], f: [233, 178, 153] };
const SKIN = [null, [1.09, 1.08, 1.09], [.88, .82, .78], [.73, .65, .61], [.56, .5, .47], [.42, .36, .34], ...PALE.map(c => ({ c, m: c.map((v, j) => v / SKB.m[j]), f: c.map((v, j) => v / SKB.f[j]) }))], SKO = [6, 7, 8, 1, 0, 2, 3, 4, 5], skinOf = (i, w) => { const q = SKIN[i]; return q ? q[w] || q : null }, IRIS = ["", "#4a2c17", "#4d86b8", "#5c8a4a", "#7d8a94", "#a8742c"], HAIR = ["", "#14100d", "#5a3a22", "#a98350", "#dcc07c", "#9c4a1c", "#8d8f92", "#e4e4e2"];
const HAIRN = ["Pôvodná", "Čierna", "Hnedá", "Tmavý blond", "Blond", "Ryšavá", "Sivá", "Biela"];
// v686: uložené čísla tváre: 0 Športová, 6 Klasická, 7 Drsná, 8 Mladistvá; pôvodné 1–5 sa zmenili na 0
const FACEV = [0, 6, 7, 8];
// v685: staré typy okuliarov 1–6 sa pri načítaní zmenia na najbližší nový (7 športové, 8 pilotky, 9 klasické, 10 číre), OLDG = [typ, sklá]
const OLDG = [0, [10, 0], [10, 0], [7, 0], [8, 0], [7, 4], [7, 5]];
const WATCH = { m: ["Oceľové", "Žiadne", "Zlaté", "Čierne", "Kožený remienok", "Smart hodinky"], f: ["Žiadne", "Oceľové", "Zlaté", "Čierne", "Kožený remienok", "Smart hodinky"] }, WK = { m: ["", "none", "gold", "black", "leather", "smart"], f: ["", "steel", "gold", "black", "leather", "smart"] };
const LEGS = { m: ["Rovné", "Károvaná látka", "S pásikom", "Jednofarebné", "Kárované", ...TROUSERS], f: ["Jednofarebná", "Károvaná", "Jednofarebné", "Priliehavé", "S legínami", ...TROUSERS] };
const PAT = ["Jednofarebné", "Prúžky", "Široký pruh", "Farebné rukávy", "Tmavší vrch", "Kosoštvorce", "Bodky", "Bočné pásy"], PATO = [0, 1, 5, 6];   // v677 (Martin 30.12.): široký pruh, farebné rukávy, tmavší vrch a bočné pásy sú preč; čísla ostali, aby sa uložené postavy nezmenili (staré vzory = jednofarebné tričko)
const EAR = ["Žiadne", "Zlaté kruhy", "Strieborné kruhy", "Perly", "Modré", "Červené"], LIP = ["", "#b8323f", "#d23a5c", "#c8705a", "#8e2f3c"];
const CORD = [0, 1, 3, 2, 13, 15, 7, 11, 10, 9, 8, 14, 6, 5, 4, 12];   // v684: poradie farieb v ponuke podľa odtieňa (uložené čísla sú pôvodné)
const sw = (a, o) => CORD.map(v => ({ c: a[v] || o, n: CNAME[v], v })), tx = a => a.map(n => ({ n })), sk0 = { m: "#d99a70", f: "#eebf9f" };
// ponuka pre výber postavy (lib/wardrobe.js): skupiny → riadky { k: položka, n: názov, o: možnosti { n: text } alebo { c: farba }, on(v): kedy má riadok zmysel }
// o[].v = uložené číslo možnosti, keď sa líši od poradia v ponuke; riadok { k: "txt" } = textové pole
export function menu(w) {
  const O = ORIG[w], f = w === "f", mul = (h, m) => m ? "#" + rgb(h).map((v, i) => Math.min(255, Math.round(v * m[i])).toString(16).padStart(2, "0")).join("") : h, nm = (a, N) => a.map((o, i) => ({ ...o, n: N[i] })), ord = (a, O) => O.map(v => ({ ...a[v], v }));
  const pick = (N, ...a) => a.map(v => ({ n: N[v], v })), BRD = ["Strnisko", "Hladko oholený", "Bradka", "Plná brada", "Fúzy", "Vikingská brada", "Jemné strnisko", "Vikingské fúzy"], LG = LEGS[w];
  // v684 (Martin 30.12.: „je v tom trocha chaos, skús to rozumne rozkategorizovať a usporiadať“): tri skupiny → časti → riadky; jedna položka môže byť v dvoch riadkoch (napr. dlhé nohavice a šortky)
  return [
    { n: "Postava", tabs: [
      { id: "body", n: "Figúra", rows: [{ k: "fig", n: "Typ postavy", o: FIGO.map(v => ({ n: FIGS[w][v], v })) }, { k: "skin", n: "Pleť", o: ord(nm(SKIN.map((m, i) => ({ c: m && m.c ? "#" + m.c.map(v => v.toString(16)).join("") : mul(sk0[w], skinOf(i, w)) })), ["Pôvodná", "Svetlá", "Opálená", "Snedá", "Tmavá", "Veľmi tmavá", "Porcelánová", "Veľmi svetlá", "Svetlá béžová"]), SKO) }] },
      { id: "face", n: "Tvár", rows: [{ k: "face", n: "Typ tváre", o: FACES.map((a, i) => ({ n: a.n, v: FACEV[i], set: f ? 0 : { beard: a.beard, iris: 3 } })) }, { k: "iris", n: "Oči", o: nm(IRIS.map(c => ({ c: c || "#5a2a1e" })), ["Pôvodné", "Hnedé", "Modré", "Zelené", "Sivé", "Jantárové"]) }, ...(f ? [{ k: "lip", n: "Pery", o: nm(LIP.map(c => ({ c: c || "#cf6673" })), ["Pôvodné", "Červené", "Ružové", "Prirodzené", "Tmavé"]) }, { k: "beard", n: "Pehy", o: tx(["Bez pieh", "S pehami"]) }] : [])] },
      { id: "hair", n: "Vlasy", rows: [{ k: "hairs", n: "Účes", o: tx(HAIRS[w]) }, { k: "hair", n: "Farba vlasov", o: nm(HAIR.map(c => ({ c: c || (f ? "#4a2e1e" : "#2e261c") })), HAIRN) }] },
      ...(f ? [] : [{ id: "beard", n: "Fúzy a brada", rows: [{ k: "beard", n: "Oholenie", o: pick(BRD, 1, 6, 0) }, { k: "beard", n: "Fúzy a brada", o: pick(BRD, 4, 7, 2, 3, 5) }, { k: "bcol", n: "Farba brady", o: nm(HAIR.map(c => ({ c })), ["Podľa vlasov", ...HAIRN.slice(1)]).map((o, i) => i ? o : { n: o.n }), on: v => v.beard !== 1 }] }])] },
    { n: "Oblečenie", tabs: [
      { id: "shirt", n: "Tričko", rows: [{ k: "shtype", n: "Štýl trička", o: tx(SHIRTS) }, { k: "shirt", n: "Farba trička", o: sw(COL, O.shirt).map((o, i) => i ? o : { n: "Pôvodná" }) }, { k: "pattern", n: "Vzor", o: ord(tx(PAT), PATO), on: v => v.shtype !== 4 }, { k: "shirt2", n: "Druhá farba", o: sw(COL, "#f4f5f6").map((o, i) => i ? o : { n: "Pôvodná" }), on: v => v.pattern > 0 || v.shtype > 0 }] },
      { id: "legs", n: f ? "Sukňa a nohavice" : "Nohavice", rows: [...(f ? [{ k: "legs", n: "Sukňa", o: pick(LG, 0, 1, 4) }] : []), { k: "legs", n: "Dlhé nohavice", o: f ? pick(LG, 5, 6, 7, 8, 3) : pick(LG, 5, 6, 7, 8, 0, 1, 2) }, { k: "legs", n: "Šortky", o: f ? pick(LG, 2) : pick(LG, 3, 4) }, { k: "legc", n: "Farba", o: sw(COL, O.legc).map((o, i) => i ? o : { n: "Pôvodná" }) }] },
      { id: "belt", n: "Opasok", rows: [{ k: "belt", n: "Typ opaska", o: [...(f ? [{ n: "Bez opaska", v: 0 }] : []), ...BELTS.map((n, i) => ({ n, v: !f && !i ? 0 : i + 1 }))] }, { k: "beltc", n: "Farba opaska", o: sw(COL, "#1f2023").map((o, i) => i ? o : { n: "Pôvodná" }), on: v => !f || v.belt > 0 }] },
      { id: "shoe", n: "Topánky", rows: [{ k: "shoet", n: "Typ topánok", o: tx(["Klasické", "Kožené", "Športové"]) }, { k: "shoeb", n: "Farba celej topánky", o: sw(COL, "#f1f1f3") }, { k: "shoe", n: "Farba spodného pásu", o: sw(COL, "#6d4a3e").map((o, i) => i ? o : { n: "Pôvodná" }) }] },
      { id: "logo", n: "Nápis", rows: [{ k: "txt", n: "Vlastný nápis namiesto " + CLUBN, max: TXTN }] }] },
    { n: "Doplnky", tabs: [
      { id: "cap", n: "Šiltovka", rows: [{ k: "hat", n: "Typ", o: [...(f ? [2, 0, 3, 4] : [0, 2, 3, 4]).map((v, i) => ({ n: HATS[i], v })), { n: "Bez pokrývky", v: 1 }] }, { k: "cap", n: "Farba", o: sw(COL, O.cap).map((o, i) => i ? o : { n: "Pôvodná" }), on: v => v.hat !== 1 }] },
      { id: "glass", n: "Okuliare", rows: [{ k: "glass", n: "Typ", o: [{ n: "Žiadne", v: 0 }, ...EYE.map((n, i) => ({ n, v: 7 + i }))] }, { k: "frame", n: "Farba rámu", o: FRAMES.map(([c, n], i) => i ? { c: c === "tort" ? "radial-gradient(circle at 30% 35%,#8a4d20 0 22%,#0000 40%),radial-gradient(circle at 70% 65%,#7a4119 0 20%,#0000 42%),#2a160d" : c, n } : { n }), on: v => v.glass > 0 }, { k: "lens", n: "Farba skiel", o: LENSES.map(([c, n], i) => i ? { c, n } : { n }), on: v => v.glass > 0 }] },
      { id: "watch", n: "Hodinky", rows: [{ k: "watch", n: "Typ hodiniek", o: w === "m" ? pick(WATCH.m, 1, 0, 2, 3, 4, 5) : tx(WATCH.f) }] },
      { id: "glove", n: "Rukavica", rows: [{ k: "glove", n: "Farba golfovej rukavice", o: sw(COL, "#ecebe6") }] },
      ...(f ? [{ id: "ear", n: "Náušnice", rows: [{ k: "ear", n: "Typ náušníc", o: tx(EAR) }] }] : [])] } ];
}
// v677 (Martin 30.12.: „pridaj možnosť vlastného textu miesto loga Apex“): nápis je za kódom po pomlčke, každý znak = 4 znaky (číslo Unicode v sústave 36) – kľúč postavy tak ostane z [0-9a-z-]
// v690: CODE_RE = najviac 32 položiek v ITEMS; TV (addProf v airconsole/tvbridge.js) pustí 64
export const TXTN = 12, CODE_RE = /^[0-9a-z]{0,32}(-([0-9a-z]{4}){1,12})?$/;
export const cleanTxt = (s, end) => { s = String(s || "").normalize("NFC").replace(/[^\p{L}\p{N} .&'’!?+\-#/]/gu, "").replace(/[^\u0020-\uffff]/g, "").replace(/ +/g, " ").replace(/^ /, "").slice(0, TXTN); return end ? s.trim() : s };
export const badTxt = s => badWord(s);
const enc = s => [...s].map(c => c.charCodeAt(0).toString(36).padStart(4, "0")).join(""), dec = s => (s.match(/.{4}/g) || []).map(q => String.fromCharCode(parseInt(q, 36))).join("");
export const okCode = c => { if (typeof c !== "string" || !CODE_RE.test(c)) return ""; const [a, t] = c.split("-"), m = a.replace(/0+$/, ""); return t ? (m || "0") + "-" + t : m };
export const unpack = c => { const v = {}, [a, t] = okCode(c).split("-"); ITEMS.forEach((k, i) => v[k] = parseInt(a[i] || "0", 36)); if (!PATO.includes(v.pattern)) v.pattern = 0; if (v.fig === 3) v.fig = 4; if (!FACEV.includes(v.face)) v.face = 0; if (OLDG[v.glass]) { const g = OLDG[v.glass]; v.glass = g[0]; v.lens = v.lens || g[1] } const s = t ? cleanTxt(dec(t), 1) : ""; v.txt = s && !badTxt(s) ? s : ""; return v };
export const pack = v => { const m = ITEMS.map(k => (v[k] || 0).toString(36)).join("").replace(/0+$/, ""), s = cleanTxt(v.txt, 1); return s && !badTxt(s) ? (m || "0") + "-" + enc(s) : m };
// kód → podoba pre dress(); položka 0 sa vynechá = ostane pôvodná textúra
function custom(who, code) {
  const v = unpack(code), f = who === "f", L = { free: 1 }, c = k => COL[v[k]] || "", o = c("shirt") || ORIG[who].shirt, dk = h => rgb(h).reduce((s, q, i) => s + q * [.3, .59, .11][i], 0) < 150;
  L.shirt = c("shirt"); L.pat = v.pattern < PAT.length ? v.pattern : 0; if (L.pat) L.shirt2 = c("shirt2") || (dk(o) ? "#f4f5f6" : "#26345c");
  // v687: štýl trička; farby z obrázka, kým si hráč nevyberie vlastné
  L.belt = v.belt > 0 && v.belt <= BELTS.length ? v.belt - 1 : f ? -1 : 0; L.beltc = c("beltc");   // v687: opasok; muž má vždy, žena na želanie
  L.st = v.shtype < SHIRTS.length ? v.shtype : 0; if (L.st) { const d = SDEF[L.st]; L.shirt = L.shirt || d[0]; L.s2 = c("shirt2") || d[1]; if (L.st === 4) L.pat = 0; if (L.pat) L.shirt2 = c("shirt2") || (dk(L.shirt) ? "#f4f5f6" : "#26345c") }
  if (L.st) L.trim = L.shirt; else if (f && L.shirt) L.trim = L.shirt === "#f4f5f6" ? "#c9ced6" : "#ffffff";
  L.tr = v.legs > 4 && v.legs < 9 ? v.legs - 4 : 0; L.legs = v.legs < 5 ? v.legs : L.tr && f ? 3 : 0; L.leg = c("legc") || TCOL[L.tr] || (f ? L.legs === 3 ? "#26345c" : "" : ""); L.legO = ORIG[who].legc;
  L.cap = c("cap"); if (L.cap) L.txt = dk(L.cap) ? "#f4f4f4" : "#0f1931"; L.shoe = c("shoe"); L.shoeb = c("shoeb"); L.shoet = v.shoet < 3 ? v.shoet : 0; L.skin = skinOf(v.skin, who); L.pale = v.skin > 5; L.txt2 = v.txt; L.logo = rgb(L.shirt || o).reduce((s, q, i) => s + q * [.3, .59, .11][i], 0) > 185 ? "#1b2a4a" : "#eef0f2"; L.iris = IRIS[v.iris] || ""; L.hair = HAIR[v.hair] || "";
  L.face = FACES[Math.max(0, FACEV.indexOf(v.face))];
  if (f) { L.freckles = v.beard; L.lip = LIP[v.lip] || "" } else { L.bs = v.beard < BEARDS.length ? v.beard : 0; L.bcol = HAIR[v.bcol] || "" }
  L.nocap = v.hat === 1; L.hat = [f ? 1 : 0, -1, f ? 0 : 1, 2, 3][v.hat] ?? (f ? 1 : 0); L.capc = L.cap || HATCOL[Math.max(0, L.hat)]; L.hs = v.hairs < HAIRS[who].length ? v.hairs : 0; L.fig = v.fig < FIGS[who].length ? v.fig : 0;
  L.watch = WK[who][v.watch] || (f ? "none" : ""); L.glove = c("glove");
  const A = {}; if (v.glass > 6 && v.glass < 11) { A.eye = { type: v.glass - 7, frame: (FRAMES[v.frame] || FRAMES[0])[0], lens: (LENSES[v.lens] || LENSES[0])[0] } } if (f && v.ear) { if (v.ear < 3) A.hoops = v.ear === 1 ? "#e0b040" : "#d5d9de"; else A.studs = ["#f6f2ea", "#3f74d6", "#c22a38"][v.ear - 3] }
  if (A.eye || A.hoops || A.studs) L.acc = A; return L;
}
const lookFor = key => LOOKS[key] || (key[1] === "~" && okCode(key.slice(2)) ? custom(key[0], key.slice(2)) : custom(key[0], ""));   // v670: tvár muža je v modeli hladká, strnisko dostane aj pôvodná podoba
const E = { m: { ey: 1.7415, ex: .03, my: 1.6695 }, f: { ey: 1.7521, ex: .0338, my: 1.687 } };   // stred očí a úst v modeli
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };

function paint(G, L) {
  const f = G.who === "f", im = G.mat.map.image, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const k = c.width / 1024; PH = .5 - .5 / k;
  const area = (X, Y, W, H, fn) => { X *= k; Y *= k; W *= k; H *= k; const d = x.getImageData(X, Y, W, H), a = d.data; for (let i = 0, p = 0; i < a.length; i += 4, p++) fn(a, i, (p % W) / k, (p / W | 0) / k); x.putImageData(d, X, Y) }, lum = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
  const dye = (a, i, col, ref, m = 1) => { const q = lum(a, i) / ref; for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + Math.min(255, col[j] * q) * m };
  const S = L.shirt && rgb(L.shirt), LG = L.leg && rgb(L.leg), CP = L.cap && rgb(L.cap), TX = L.cap && rgb(L.txt), SH = L.shoe && rgb(L.shoe), HR = L.hair && rgb(L.hair), TR = L.trim && rgb(L.trim), SK = L.skin || [1, 1, 1], sft = v => v > 226 ? 226 + (v - 226) * 26 / (26 + v - 226) : v, skm = SK[1] > 1.1 || SK[2] > 1.2 ? (q, j) => sft(q * SK[j]) : (q, j) => Math.min(255, q * SK[j]);   // skm: svetlá pleť bez prepálených miest
 
  const hk = HR ? 1 - .5 * ss(60, 170, HR[0] * .3 + HR[1] * .59 + HR[2] * .11) : 1, hdye = (a, i, ref) => { const q = 1 + (lum(a, i) / ref - 1) * hk; for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, HR[j] * q) };   // svetlé vlasy majú jemnejšie pramene
  poloPaint(G, area, lum, posMap(G, 512, 0, 512, 408));
  // tričko: látka podľa jasu, biele gombíky a lem ostanú (lem sa dá prefarbiť)
  if (S) area(512, 0, 512, 408, (a, i, X, Y) => { const l = lum(a, i), w = f ? ss(150, 215, l) : ss(120, 190, l);
    const o = [a[i], a[i + 1], a[i + 2]]; dye(a, i, S, f ? 124 : 69); if (w) for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - w) + (TR ? TR[j] * l / 240 : o[j]) * w });
  if (LG) { if (f) area(0, 512, 512, 256, (a, i) => dye(a, i, LG, 232)); else area(0, 512, 512, 512, (a, i) => dye(a, i, LG, 140)) }
  if (CP) area(512, 512, 512, 256, (a, i) => { const l = lum(a, i), t = ss(f ? 125 : 40, 225, l); for (let j = 0; j < 3; j++) a[i + j] = TX[j] * (1 - t) + CP[j] * Math.min(1.05, l / 238) * t });
  // topánky maľuje shoes.js; tu len spodok ženinej ponožky, ktorý bol ružový
  if (f) area(704, 1018, 64, 6, (a, i) => { a[i] = 236; a[i + 1] = 238; a[i + 2] = 240 });
  // pásiky jednofarebných častí: muž 0–2 opasok, 4 vlasy; žena 0 pás a šortky pod sukňou, 1 gumička vo vlasoch
  const strip = (n, col) => { x.fillStyle = col; x.fillRect((616 + n * 32) * k, 411 * k, 32 * k, 98 * k) }; if (f) { if (L.leg) strip(0, L.leg); if (L.shirt) strip(1, L.shirt) } else { if (L.leg) strip(1, L.leg); x.drawImage(x.canvas, 650 * k, 415 * k, 20 * k, 90 * k, 616 * k, 411 * k, 32 * k, 98 * k); if (HR) area(512, 1156, 508, 370, (a, i) => hdye(a, i, 44)) }   // v684: pútka opaska majú farbu nohavíc; v666: vlasy muža majú vlastné pramene v textúre
  if (L.iris) area(512, 411, 98, 98, (a, i) => { if (a[i] - a[i + 2] > 26 && lum(a, i) < 150) { const I = rgb(L.iris), q = Math.min(1.3, lum(a, i) / 52); for (let j = 0; j < 3; j++) a[i + j] = (I[j] * .85 + 14) * q } });
  if (HR && f) area(514, 1156, 504, 368, (a, i) => hdye(a, i, 52)); if (!f && L.skin) area(768, 1024, 248, 126, (a, i) => { for (let j = 0; j < 3; j++) a[i + j] = skm(a[i + j], j) });   // v667: vlasy účesov ženy, pleť vyholenej hlavy
  teethPaint(G.who, area); if (L.pale || !f) evenSkin(G, L, area, lum);
  if (!f || L.nocap || L.hs) hairPaint(G, L, area, SK);
  // v688: mužské obočie je hrubšie ako na obrázku – chĺpky sa rozšíria o pár milimetrov nahor aj nadol
  if (!f) { const M = posMap(G, 0, 1024, 512, 512), e = E.m; let S = null, w = 0, h = 0; const src = x.getImageData(0, 1024 * k, 512 * k, 512 * k); S = src.data; w = src.width; h = src.height; const lm = (X, Y) => { const i = (Math.max(0, Math.min(h - 1, Y)) * w + X) * 4; return S[i] * .3 + S[i + 1] * .59 + S[i + 2] * .11 };
    const at = (X, Y, j) => { X = Math.max(0, Math.min(w - 1.01, X)); Y = Math.max(0, Math.min(h - 1.01, Y)); const a = X | 0, b = Y | 0, u = X - a, v = Y - b, q = (b * w + a) * 4 + j; return (S[q] * (1 - u) + S[q + 4] * u) * (1 - v) + (S[q + w * 4] * (1 - u) + S[q + w * 4 + 4] * u) * v }, lb = (X, Y) => at(X, Y, 0) * .3 + at(X, Y, 1) * .59 + at(X, Y, 2) * .11;
    area(0, 1024, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y), ax = Math.abs(Q[0]), d = Q[1] - e.ey; if (!(ax > .006 && ax < .062 && d > .006 && d < .038 && Q[2] > .09)) return; const px = (i / 4) % w, py = (i / 4 / w) | 0, l0 = lm(px, py), hr = Math.sin(px * 12.9898 / k + Math.floor(py / k / 3) * 4.1) * .5 + .5, R = 5.2 * k * (1 - .75 * ss(.034, .058, ax)) * (.45 + .55 * ss(.010, .022, ax)) * (.82 + .18 * hr); let bl = l0, bx = px, by = py; for (let o = -R; o <= R * .55; o += .5) { const X2 = px + o * (Q[0] > 0 ? -.35 : .35), Y2 = py - o, l = lb(X2, Y2) + Math.abs(o) * 1.6 / k; if (l < bl) { bl = l; bx = X2; by = Y2 } }
      const m = ss(10, 46, l0 - bl) * ss(124, 85, bl) * .92 * ss(.006, .0105, d) * ss(.007, .016 + .004 * hr, ax), dk = 1 - .22 * ss(110, 80, bl) * ss(.008, .012, d) * ss(.009, .018, ax); for (let j = 0; j < 3; j++) a[i + j] = (a[i + j] * (1 - m) + at(bx, by, j) * m) * dk }) }
  if (HR) brows(G, HR, SK, area, lum);
  // pleť a vlasy: pleť sa násobí, tmavé vlasy pri okraji tváre sa prefarbia
  const TNC = HR ? hairTone(HR).c : 0, skin = (a, i, h) => { const o = lum(a, i); for (let j = 0; j < 3; j++) { const s = skm(a[i + j], j); a[i + j] = s * (1 - h) + (HR ? Math.min(255, HR[j] * TNC[j] * (.4 + o / 130)) : a[i + j]) * h } };
  area(0, 0, 512, 512, (a, i, X, Y) => skin(a, i, f && X > 372 && X < 450 && Y > 90 && Y < 435 ? 1 - ss(70, 150, lum(a, i)) : 0));
  if (!f) area(0, 1024, 512, 512, (a, i) => skin(a, i, 0));
  if (f) { womanScalp(G, HR || [84, 52, 34], SK, area); if (HR && !L.nocap) area(0, 768, 256, 256, (a, i) => hdye(a, i, 52));
    area(0, 1024, 512, 512, (a, i, X, Y) => { const l = lum(a, i), y = Math.abs(Y - 262), h = X < 118 || X < 205 && y > 120 ? 1 - ss(70, 160, l) : 0, r = Math.hypot((X - 343) / 38, (Y - 262) / 40), lp = r < 1.05 ? ss(1.36, 1.54, a[i] / (a[i + 1] + 1)) : 0; if (!lp) return skin(a, i, h); const P = L.lip && rgb(L.lip), q = l / 145;   // lp = koľko je bod pera (červenosť)
      for (let j = 0; j < 3; j++) { const o = a[i + j]; a[i + j] = skm(o, j) * (1 - lp) + (P ? Math.min(255, P[j] * q) * .5 + o * SK[j] * .5 : o * (.4 + .6 * SK[j])) * lp } });
    if (L.freckles) { let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 170; n++) { const X = 205 + rn() * 75, Y = 150 + rn() * 224; if (Math.hypot(X - 275, Y - 262) < 14) continue; x.fillStyle = `rgba(150,82,48,${.16 + rn() * .26})`; x.beginPath(); x.ellipse(X * k, (1024 + Y) * k, (1 + rn() * 1.5) * k, (1 + rn() * 1.5) * k, 0, 0, 7); x.fill() } } }
  const BC = L.bcol ? Object.assign(rgb(L.bcol), { own: 1 }) : HR; if (!f) paintBeard(G, L.bs || 0, BC, SK, x, k, fn => { for (const Y0 of [0, 1024]) { const M = posMap(G, 0, Y0, 512, 512); area(0, Y0, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y); if (Q[1] > 1.59 && Q[1] < 1.77) fn(a, i, Q) }) } });
  if (L.legs) legsPaint(G, L, area, lum, SK);
  return c;
}
// vlastný nápis: na šiltovke v textúre (pôvodné písmená sa prekryjú látkou spod nich), na tričku samostatná plôška s nápisom prispôsobená hrudi
const FONT = "Arial, 'Helvetica Neue', 'PingFang SC', 'Noto Sans CJK SC', 'Malgun Gothic', sans-serif", fitTxt = (x, t, X, Y, W, H, sx = 1) => { x.save(); x.font = `italic 800 ${H}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "alphabetic"; const w = x.measureText(t).width * sx + H * .12, s = Math.min(1, W / w); x.translate(X, Y - (1 - s) * H * .36); x.scale(s * sx, s); x.fillText(t, 0, 0); x.restore() };
function capText(G, L, x, k) {
  const f = G.who === "f", [X, Y, W, H] = (f ? [741, 656, 55, 20] : [726, 610, 85, 34]).map(v => v * k), d = 8 * k; x.drawImage(x.canvas, X - 3 * k, Y - H - d - 3 * k, W + 6 * k, H + d, X - 3 * k, Y - 4 * k, W + 6 * k, H + d);
  x.fillStyle = L.cap ? L.txt : f ? "#4c72bd" : "#0f1931"; fitTxt(x, L.txt2, X + W / 2, Y + H * .98, f ? 92 * k : 150 * k, H * 1.36) }
const LW = .1, LH = .025;   // plôška s vlastným nápisom na hrudi (m)
function chestPatch(THREE, G) {   // pôvodná plôška (mriežka 13 × 3) sa roztiahne na LW × LH a priľne k hrudi
  const A = G.alpha.attributes, U = A.uv, P = A.position.array.slice(), v = []; for (let i = 0; i < U.count; i++) if (U.getY(i) * 512 > 265 && U.getY(i) * 512 < 330 && P[i * 3 + 1] < 1.6) v.push(i);
  const b = (j, F) => F(...v.map(i => P[i * 3 + j])); let cx = (b(0, Math.min) + b(0, Math.max)) / 2; const cy = (b(1, Math.min) + b(1, Math.max)) / 2, u1 = Math.max(...v.map(i => U.getX(i))), v0 = Math.min(...v.map(i => U.getY(i))), v1 = Math.max(...v.map(i => U.getY(i))), I = G.body.index.array, B = G.body.attributes.position.array, T = [];
  for (let t = 0; t < I.length; t += 3) { const q = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; if (q.every(o => B[o + 2] > .05 && Math.abs(B[o + 1] - cy) < .06 && Math.abs(B[o] - cx) < .11)) T.push(q) }
  const zAt = (x, y) => { let z = -1; for (const [a, c, e] of T) { const D = (B[c] - B[a]) * (B[e + 1] - B[a + 1]) - (B[e] - B[a]) * (B[c + 1] - B[a + 1]); if (Math.abs(D) < 1e-12) continue; const p = ((x - B[a]) * (B[e + 1] - B[a + 1]) - (B[e] - B[a]) * (y - B[a + 1])) / D, r = ((B[c] - B[a]) * (y - B[a + 1]) - (x - B[a]) * (B[c + 1] - B[a + 1])) / D; if (p < -.001 || r < -.001 || p + r > 1.001) continue; z = Math.max(z, B[a + 2] + p * (B[c + 2] - B[a + 2]) + r * (B[e + 2] - B[a + 2])) } return z };
  if (G.who === "m") cx += Math.sign(cx) * .011;   // dlhý nápis nech sa nedotýka légy
  const mir = P[v.reduce((m, i) => U.getX(i) < U.getX(m) ? i : m) * 3] > cx ? -1 : 1; for (const i of v) { const x = cx + mir * (U.getX(i) / u1 - .5) * LW, y = cy - ((U.getY(i) - v0) / (v1 - v0) - .5) * LH, z = zAt(x, y); P[i * 3] = x; P[i * 3 + 1] = y; if (z > 0) P[i * 3 + 2] = z + .0018 } return new THREE.BufferAttribute(P, 3) }
function logoTex(G, L) {   // obočie a mihalnice ostávajú, prekreslí sa len nápis
  const im = G.amat.map.image, k = 2, c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; const x = c.getContext("2d"), s = c.width / 512; x.drawImage(im, 0, 0, c.width, c.height);
  if (L.txt2) { x.clearRect(0, 268 * s, 262 * s, 60 * s); x.fillStyle = L.logo; const px = 256 / LW, py = 41.5 / LH; fitTxt(x, L.txt2, 128 * s, (277 + 41.5 * .77) * s, 250 * s, .0185 * py * s, px / py) }
  else { x.globalCompositeOperation = "source-atop"; x.fillStyle = L.logo; x.fillRect(0, 268 * s, 262 * s, 60 * s) } return c }
// v668: pramene vlasov, spodná vrstva a koža hlavy (strih do stratena) pre účesy z lib/hair.js
// odtieň podľa farby: blond je teplejší (bez zelenej), sivá a biela ostanú neutrálne
const hairTone = C => { const lt = (C[0] * .3 + C[1] * .59 + C[2] * .11) / 255, mx = Math.max(...C), k = Math.min(1, (mx - Math.min(...C)) / (mx || 1) * 2.4); return { m: [1 - .2 * k, 1, 1 + .12 * k], c: [1, 1 - .15 * lt * k, 1 + .12 * lt * k] } };
function hairPaint(G, L, area, SK) {
  const f = G.who === "f", C = (L.hair ? rgb(L.hair) : f ? [84, 52, 34] : [58, 44, 32]).map((v, j, c) => v + [15, 16, 19][j] * Math.max(0, 1 - (c[0] + c[1] + c[2]) / 110)); let s = 5; const rn = () => (s = s * 16807 % 2147483647) / 2147483647;
  const tn = hairTone(C), WM = tn.m, WC = tn.c;
  if (f) { if (L.hair && !L.hs) { const S = []; area(0, 768, 256, 256, (a, i) => { S.push(a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) }); S.sort((a, b) => a - b); const m = S[S.length * .75 | 0]; area(0, 768, 256, 256, (a, i) => { const q = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / m, o = C.map((v, j) => v * Math.pow(Math.min(1.05, .5 + q * .42), WM[j]) * WC[j]), z = Math.min(1, 246 / Math.max(...o)); for (let j = 0; j < 3; j++) a[i + j] = o[j] * z }) } return }
  // koža hlavy muža: vyhladená pleť a na nej vlasy vo svojej farbe, ku krajom do stratena (v674)
  const c = [0, 0, 0], hs = L.hs || 0, bz = hs === 1, D = C.map((v, j) => v * (bz || !L.nocap ? .62 : .50) * (1 + [.06, 0, -.06][j] * (1 - WM[0]) / .2) + 3); let n = 0; area(780, 1034, 220, 100, (a, i) => { for (let j = 0; j < 3; j++) c[j] += L.pale ? SKB.m[j] : a[i + j]; n++ });
  for (const Q0 of [0, 1024]) { const M = posMap(G, 0, Q0, 512, 512); area(0, Q0, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y); if (Q0 && Y < 46 && Q[1] !== Q[1]) { Q[0] = 0; Q[1] = 1.846; Q[2] = .08 } if (Q[1] !== Q[1]) for (const [u, v] of ED) { const x = X + u, z = Y + v; if (x < 0 || z < 0 || x > 511 || z > 511) continue; const o = ((z | 0) * 512 + (x | 0)) * 3; if (M[o + 1] > 1.7) { Q[0] = M[o]; Q[1] = M[o + 1]; Q[2] = M[o + 2]; break } } const y = Q[1]; if (!(y > 1.61) || Math.abs(Q[0]) > .09 || earM(Q[0], y, Q[2])) return; const t = Math.atan2(Q[0], Q[2] - scalpC[2]), g = rn(), e = lineM(t), w = .8 * ss(e - .012, e + .012, y) * (Q0 ? Math.max(ss(1.79, 1.815, y), ss(.76, 1.0, Math.abs(t))) : 1), wt = Math.max(w, .9 * ss(.82, 1.08, Math.abs(t)) * (1 - ss(1.22, 1.45, Math.abs(t))) * ss(1.61, 1.65, y)), d = density(hs, t, y, !L.nocap), sk = d ? strands(Q[0], y, Q[2]) : 1, m = Math.min(.95, d * (bz ? .92 : .95) * (1 + (g - .5) * .5 * (1 - d)));
    for (let j = 0; j < 3; j++) { const b = a[i + j] * (1 - wt) + c[j] / n * wt; a[i + j] = b * (1 - m) + D[j] / SK[j] * (.93 + .14 * g) * sk * m } }) }
}
// svetlá pleť: ružové a žlté škvrny pôvodnej textúry sa vyrovnajú na jeden odtieň, ostane len jemné tieňovanie; pery, obočie a tmavé miesta sa nemenia
function evenSkin(G, L, area, lum) {
  const f = G.who === "f", B = SKB[G.who], lb = B[0] * .3 + B[1] * .59 + B[2] * .11, e = E[G.who], ev = (a, i, z) => { const q = lum(a, i) / lb, sat = a[i] - a[i + 2], m = z * Math.max(ss(.42, .66, q), .85 * ss(1.7, 2.3, a[i] / (a[i + 2] + 1))) * ss(14, 34, sat), t = q < 1 ? Math.pow(q, L.pale ? .42 : .62) : Math.pow(q, L.pale ? .08 : .45); if (m > 0) for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + Math.min(255, B[j] * t) * m };
  for (const Y0 of [0, 1024]) { const M = posMap(G, 0, Y0, 512, 512); area(0, Y0, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y), y = Q[1] - e.my, r = Q[1] === Q[1] && Q[2] > .1 ? Math.hypot(Q[0] / .031, (y + .001) / .0125) : 9; if (!L.pale) { if (Q[1] === Q[1]) ev(a, i, (L.face || FACES[0]).sm * ss(.034, .05, Math.abs(Q[0])) * (L.bs === 1 ? 1 : ss(.004, .024, y)) * (1 - ss(1.80, 1.83, Q[1]))); return }   /* v683: tmavé tieňovanie líc a spánkov robilo z tváre masku */ ev(a, i, .86 * ss(.85, 1.25, r));
    const rl = Math.hypot(Q[0] / .0265, (y + .0005 + Math.abs(Q[0]) * .02) / .0098); if (!f && r < 1.2 && rl < 1.1) { const m = .62 * (1 - ss(.72, 1.1, rl)), q = Math.pow(lum(a, i) / 140, .8); for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + Math.min(255, [210, 156, 141][j] / L.skin[j] * q) * m } }) }
  if (!f) area(768, 1024, 248, 126, (a, i) => ev(a, i, .86));
}
// obočie sa mierne prispôsobí farbe vlasov
function brows(G, HR, SK, area, lum) {
  const e = E[G.who], M = posMap(G, 0, 1024, 512, 512), T = HR.map((v, j) => Math.min(200, (v * [.62, .51, .44][j] + 12) / SK[j]));
  area(0, 1024, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y), x = Math.abs(Q[0]), d = Q[1] - e.ey; if (!(x > .009 && x < .058 && d > (G.who === "f" ? .014 : .0065) && d < (G.who === "f" ? .036 : .03) && Q[2] > .1)) return; const l = lum(a, i), m = (1 - ss(75, 130, l)) * .75; if (m > 0) mixTo(a, i, T, .6 + .4 * l / 60, m) });
}

// poloha na tele (v pokojovom postoji) pre každý bod časti textúry – vzory a hranice látok sa riadia telom, nie švami textúry. Mriežka 512 bodov na časť, raz na model.
const PM = new WeakMap();
function posMap(G, X0, Y0, W, H) {
  let C = PM.get(G.body); if (!C) PM.set(G.body, C = {}); const id = X0 + "," + Y0; if (C[id]) return C[id];
  const M = new Float32Array(W * H * 3).fill(NaN), P = G.body.attributes.position.array, U = G.body.attributes.uv, I = G.body.index.array, TH = 1536;
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]], u = v.map(i => [U.getX(i) * 1024 - X0, U.getY(i) * TH - Y0]); if (u.some(q => q[0] < 0 || q[1] < 0 || q[0] > W || q[1] > H)) continue;
    const [a, b, c] = u, D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-9) continue; const e = .75 / Math.sqrt(Math.abs(D)) + .02;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - 1)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]) + 1)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - 1)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]) + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5 - a[0], py = y + .5 - a[1], q = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / D, r = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / D, s = 1 - q - r; const m = Math.min(q, r, s); if (m < -e) continue; const o = (y * W + x) * 3; if (m < -.001 && M[o] === M[o]) continue; if (Y0 && !X0 && Y0 > 1000 && M[o] === M[o] && Math.hypot(M[o], M[o + 2] - .03) > Math.hypot(P[v[0] * 3], P[v[0] * 3 + 2] - .03)) continue;
      for (let j = 0; j < 3; j++) M[o + j] = P[v[0] * 3 + j] * s + P[v[1] * 3 + j] * q + P[v[2] * 3 + j] * r } }
  return C[id] = M;
}
// hodnota medzi bodmi mriežky (na okraji časti najbližší bod) – hladké hrany vzorov
const PV = [0, 0, 0]; let PH = 0;   // PH = posun stredu bodu pri textúre s väčším rozlíšením
function posAt(M, W, H, X, Y) { const n = ((Y | 0) * W + (X | 0)) * 3; X = Math.max(0, X - PH); Y = Math.max(0, Y - PH); const x = Math.min(W - 2, X | 0), y = Math.min(H - 2, Y | 0), u = X - x, v = Y - y, i = (y * W + x) * 3, k = i + W * 3;
  for (let j = 0; j < 3; j++) { const q = (M[i + j] * (1 - u) + M[i + 3 + j] * u) * (1 - v) + (M[k + j] * (1 - u) + M[k + 3 + j] * u) * v; PV[j] = q === q && Math.abs(q - M[n + j]) < .012 ? q : M[n + j] } return PV }
const mixTo = (a, i, c, l, m) => { for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + Math.min(255, c[j] * l) * m };
const HEM = -.1;   // spodok šortiek: podiel dĺžky koleno → členok (záporné = nad kolenom)
const legAx = G => ["L", "R"].map(s => { const B = n => G.bones.find(b => b[0] === n + s)[2], a = B("lowerleg01."), b = B("foot."), d = b.map((v, j) => v - a[j]), l = Math.hypot(...d); return { a, d: d.map(v => v / l), l } });
const legT = (A, x, y, z) => { const q = A[x > 0 ? 0 : 1]; return ((x - q.a[0]) * q.d[0] + (y - q.a[1]) * q.d[1] + (z - q.a[2]) * q.d[2]) / q.l };
const PLAID = { k: 26, lines: (u, v) => { const b = t => { t = (t % 1 + 1) % 1; return t < .34 ? .5 : 0 }, n = t => { t = (t % 1 + 1) % 1; return Math.abs(t - .67) < .035 ? .55 : 0 }; return [b(u) + b(v), Math.max(n(u), n(v))] } };
function legsPaint(G, L, area, lum, SK) {
  const f = G.who === "f", col = rgb(L.leg || L.legO), dark = col[0] * .3 + col[1] * .59 + col[2] * .11 < 110, ln = dark ? [235, 235, 238] : [38, 52, 92];
  const plaid = (H, X, Y, a, i) => { const [b, n] = PLAID.lines(X / 34, Y / 34); if (b) for (let j = 0; j < 3; j++) a[i + j] = dark ? Math.min(255, a[i + j] + 26 * b * 2) : a[i + j] * (1 - .16 * b * 2); if (n) mixTo(a, i, ln, 1, n) };
  if (f) {
    if (L.legs === 1) area(0, 512, 512, 256, (a, i, X, Y) => plaid(256, X, Y, a, i));
    if (L.legs >= 3) { const M = posMap(G, 0, 0, 512, 512), c = L.legs === 3 ? col : rgb(dark ? "#e9e9ec" : "#22252c"), A = legAx(G);   // nohavice/legíny = zafarbené nohy až po členok
      area(0, 0, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y), y = Q[1]; if (!(y < .95)) return; const t = legT(A, Q[0], y, Q[2]), l = lum(a, i); if (t < .9) mixTo(a, i, c, 1.01 + (l / 200 - 1) * .08 - (Math.abs(t - .87) < .006 ? .2 : 0), 1) }) }
    return }
  if (L.legs === 1 || L.legs === 4) area(0, 512, 512, 512, (a, i, X, Y) => plaid(512, X, Y, a, i));
  if (L.legs < 2) return; const M = posMap(G, 0, 512, 512, 512), A = legAx(G), skin = (L.pale ? SKB.m : [214, 152, 112]).map((v, j) => Math.min(252, v * SK[j])); let r = 9;
  area(0, 512, 512, 512, (a, i, X, Y) => { const [x, y, z] = posAt(M, 512, 512, X, Y); if (!(y > 0)) return;
    if (L.legs === 2) { const q = A[x > 0 ? 0 : 1], t = legT(A, x, y, z), cz = q.a[2] + q.d[2] * t * q.l, cx = q.a[0] + q.d[0] * t * q.l; const m = 1 - ss(.0085, .0125, Math.abs(z - (cz + (.012 - cz) * ss(.5, .8, y)))); if (m > 0 && y < 1.05 && (x > 0 ? x > cx : x < cx)) mixTo(a, i, dark ? [240, 240, 242] : [38, 52, 92], 1, m); return }
    const t = legT(A, x, y, z); if (t < HEM + .02) { if (t > HEM - .035 && t < HEM - .03) for (let j = 0; j < 3; j++) a[i + j] *= .75; return }
    r = r * 16807 % 2147483647; const n = .97 + r / 2147483647 * .05; if (t > .82) mixTo(a, i, [238, 239, 241], n - (Math.sin(t * 420) > .3 ? .04 : 0), 1); else mixTo(a, i, skin, n * (t < HEM + .05 ? L.pale ? .9 : .78 : 1) * (1 + .05 * Math.sin(t * 9)), 1) });
}
// lýtko (polomer v mm okolo osi koleno → členok; 15 výšok od −0,2 po 0,92 × 16 uhlov), zmerané z nôh golfistky; ľavá noha, uhol od vonkajšej strany dopredu
const CALF = [[49,48,54,63,70,75,78,77,77,81,80,73,68,63,58,53],[48,46,48,55,66,72,71,71,72,76,74,66,60,56,52,50],[49,46,46,53,64,67,63,64,66,71,71,62,57,55,52,51],[52,48,47,51,55,57,53,53,57,66,67,64,61,61,60,57],[56,51,46,42,40,38,40,41,48,59,63,71,72,71,69,64],[60,53,46,40,36,34,34,37,43,55,63,75,80,79,76,69],[61,53,46,39,35,33,33,36,43,55,63,76,84,84,81,72],[60,51,44,38,34,31,31,35,41,53,61,73,82,84,80,72],[58,51,43,36,31,28,28,31,37,47,56,68,76,79,75,67],[54,47,39,31,27,24,23,26,31,40,47,59,72,78,71,64],[48,42,35,29,24,22,21,22,26,33,37,50,61,68,63,56],[44,40,33,28,24,22,20,21,24,28,34,43,52,57,54,49],[41,37,31,26,23,21,20,20,21,25,31,41,50,55,53,46],[37,35,32,29,26,24,21,19,21,22,28,37,44,47,45,40],[35,33,32,31,29,27,23,21,20,21,26,34,41,42,40,37]];
const calf = (t, th) => { const y = Math.max(0, Math.min(13.999, (t + .2) / .08)), x = (th / (Math.PI / 8) % 16 + 16) % 16, i = y | 0, j = x | 0, u = y - i, v = x - j, k = (j + 1) % 16; return ((CALF[i][j] * (1 - v) + CALF[i][k] * v) * (1 - u) + (CALF[i + 1][j] * (1 - v) + CALF[i + 1][k] * v) * u) / 1000 };
// šortky: nohavice pod kolenom sa stiahnu na tvar lýtka (textúra tam je pleť a ponožka)
function shorts(G, P, N) {
  const U = G.body.attributes.uv, A = legAx(G); N = N.slice();
  for (let i = 0; i < P.length / 3; i++) { const u = U.getX(i) * 1024, v = U.getY(i) * 1536; if (u > 705 && u < 768 && v > 1000 && v < 1024 && P[i * 3 + 1] > .1) { const q = A[P[i * 3] > 0 ? 0 : 1], t = legT(A, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); for (const j of [0, 2]) { const c = q.a[j] + q.d[j] * t * q.l; P[i * 3 + j] = c + (P[i * 3 + j] - c) * .5 } } }   // vnútorná ponožka nesmie trčať cez namaľovanú
  const HB = 16, tube = [0, 1].map(() => Array.from({ length: HB }, () => [0, 0])), bin = th => ((th / (2 * Math.PI) % 1 + 1) % 1) * HB, loc = i => { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], n = x > 0 ? 0 : 1, q = A[n], t = legT(A, x, y, z), ox = x - q.a[0] - q.d[0] * t * q.l, oz = z - q.a[2] - q.d[2] * t * q.l; return [n, t, Math.hypot(ox, oz), Math.atan2(oz, ox * (n ? -1 : 1))] };   // v686: spodok šortiek je hladká rúrka bez záhybov dlhých nohavíc
  for (let i = 0; i < P.length / 3; i++) { if (U.getX(i) >= .5 || U.getY(i) < 1 / 3 || P[i * 3 + 1] < .5) continue; const [n, t, r, th] = loc(i); if (t < -.52 || t > -.30) continue; const b = bin(th) | 0; tube[n][b][0] += r; tube[n][b][1]++ }
  for (const T of tube) { const V = T.map(q => q[1] ? q[0] / q[1] : 0), M = V.map((v, k) => v || V[(k + 1) % HB] || V[(k + HB - 1) % HB] || .085); T.r = M.map((v, k) => (M[(k + 1) % HB] + 2 * v + M[(k + HB - 1) % HB]) / 4) }
  const rT = (n, th) => { const u = bin(th) - .5, k = Math.floor(u), f = u - k, R = tube[n].r; return R[(k + HB) % HB] * (1 - f) + R[(k + 1 + HB) % HB] * f };
  for (let i = 0; i < P.length / 3; i++) { if (U.getX(i) >= .5 || U.getY(i) < 1 / 3) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = A[x > 0 ? 0 : 1], t = legT(A, x, y, z); if (t < -.6) continue; const s = x > 0 ? 1 : -1, c = q.a.map((v, j) => v + q.d[j] * t * q.l), ox = x - c[0], oz = z - c[2], r = Math.hypot(ox, oz) || 1e-6, th = Math.atan2(oz, ox * s);
    if (t < HEM) { const w = ss(-.48, -.30, t), k = (r * (1 - w) + rT(x > 0 ? 0 : 1, th) * (1 - .10 * ss(-.45, HEM, t)) * w) / r; P[i * 3] = c[0] + ox * k; P[i * 3 + 2] = c[2] + oz * k; continue }
    const lin = i >= 15284 && i <= 15391,   /* v golfer.bin: vnútro založeného lemu nohavíc, v šortkách sa schová do topánky */
      w = ss(HEM, HEM + .03, t), R = calf(t, th) * (lin ? .6 : t > .8 ? 1.12 : 1.04), k = (rT(x > 0 ? 0 : 1, th) * .9 * (1 - w) + R * w) / r; P[i * 3] = c[0] + ox * k; P[i * 3 + 2] = c[2] + oz * k; if (lin) P[i * 3 + 1] -= .045; const e = .12, d1 = calf(t, th + e) - calf(t, th - e), g = -(d1 / (2 * e)) / R, nx = Math.cos(th) - g * -Math.sin(th) * -1, nz = Math.sin(th) + g * Math.cos(th), nl = Math.hypot(nx, nz), sl = -(calf(t + .04, th) - calf(t - .04, th)) / (.08 * q.l), m = Math.hypot(1, sl);
    N[i * 3] = Math.round(127 * s * nx / nl / m); N[i * 3 + 1] = Math.round(-127 * sl / m); N[i * 3 + 2] = Math.round(127 * nz / nl / m) }
  return N;
}

// hodinky a rukavica: vlastná textúra ruky 1024×592 (rukavica vľavo, ciferník hore vpravo, náramok a oceľ dole vpravo)
export const isWatch = (U, i) => U.getX(i) > .75 && (U.getY(i) < 261 / 592 || U.getY(i) > 446 / 592);
export function handGeo(THREE, g, watch) { if (watch) return g; const o = new THREE.BufferGeometry(), I = g.index.array, U = g.attributes.uv, out = []; for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); for (let i = 0; i < I.length; i += 3) if (!isWatch(U, I[i])) out.push(I[i], I[i + 1], I[i + 2]); o.setIndex(out); o.boundingSphere = g.boundingSphere; return o }
function paintHand(G, L) {
  const im = G.hmat.map.image, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const k = c.width / 1024, lum = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
  const area = (X, Y, W, H, fn) => { X = Math.round(X * k); Y = Math.round(Y * k); W = Math.round(W * k); H = Math.round(H * k); const d = x.getImageData(X, Y, W, H), a = d.data; for (let i = 0, p = 0; i < a.length; i += 4, p++) fn(a, i, (p % W) / k, (p / W | 0) / k); x.putImageData(d, X, Y) };
  if (L.glove) { const C = rgb(L.glove), g = (a, i) => { const l = lum(a, i), q = l / 228, D = C[0] + C[1] + C[2] < 160 ? 1.25 : 1; for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, C[j] * q * D + (l < 60 ? 8 : 0)) }; area(0, 0, 768, 592, g) }
  const w = L.watch; if (w && w !== "none" && w !== "steel") {
    const metal = { gold: [1.12, .88, .5], black: [.24, .245, .26], leather: [1, 1, 1], smart: [.26, .265, .28] }[w], tint = (a, i) => { for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, a[i + j] * metal[j]) }, R = 124 * 17 / 21.9;
    area(768, 548, 256, 44, tint); area(768, 0, 256, 260, (a, i, X, Y) => { if (Math.hypot(X - 127, Y - 130) > R) tint(a, i); else if (w === "gold" || w === "leather") { const l = lum(a, i), B = a[i + 2] - a[i]; if (l < 70 && a[i] < 90) { const t = w === "gold" ? [246, 242, 230] : [236, 232, 222]; for (let j = 0; j < 3; j++) a[i + j] = t[j] } else if (l > 215 && B < 40) for (let j = 0; j < 3; j++) a[i + j] = w === "gold" ? [150, 112, 40][j] : [58, 44, 34][j] } });
    if (w === "gold") area(768, 446, 256, 100, tint);
    if (w === "black" || w === "smart" || w === "leather") { const C = w === "leather" ? [126, 74, 40] : [31, 32, 36]; area(768, 446, 256, 100, (a, i, X, Y) => { const v = (Y - 2) / 96, st = w === "leather" && (Math.abs(v - .12) < .016 || Math.abs(v - .88) < .016) && X % 11 < 7, g = w !== "leather" && (X % 32 < 4) && v > .2 && v < .8, e = .8 + .28 * Math.sin(Math.max(0, Math.min(1, v)) * Math.PI), n = .97 + ((X * 7 + Y * 13) % 5) * .012; for (let j = 0; j < 3; j++) a[i + j] = st ? [226, 200, 160][j] : C[j] * e * n * (g ? .55 : 1) }) }
    if (w === "smart") { x.save(); x.scale(k, k); x.translate(768 + 128, 130); x.beginPath(); x.arc(0, 0, R + 2, 0, 7); x.fillStyle = "#070a0e"; x.fill(); x.lineWidth = 6; x.lineCap = "round"; const arc = (r, a, b, c) => { x.strokeStyle = c; x.beginPath(); x.arc(0, 0, r, a, b); x.stroke() }; arc(R - 7, -1.4, 2.2, "#43e08a"); arc(R - 7, 2.5, 4.5, "#2b3a44"); arc(R - 17, -1.4, .9, "#ffb52e");
      x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "800 50px system-ui,Arial,sans-serif"; x.fillText("10:09", 0, 8); x.fillStyle = "#43e08a"; x.font = "700 20px system-ui,Arial,sans-serif"; x.fillText("142 m", 0, 38); x.fillStyle = "#9fb2c0"; x.font = "600 15px system-ui,Arial,sans-serif"; x.fillText("HCP 18", 0, -40); x.restore() } }
  return c;
}

// v722: remienok hodiniek dolieha na zápästie – po smeroch okolo ruky sa posunie o medzeru medzi ním a kožou (ciferník ako celok)
function strap(G, o, A, S) {
  const P = A.array, U = o.attributes.uv, I = o.index.array, W = new Set(); for (const i of I) if (isWatch(U, i)) W.add(i); if (!W.size) return A;
  const B = n => G.bones.find(b => b[0] === n)[2], w = B("wrist.L"), e = B("lowerarm01.L"), l = Math.hypot(...e.map((v, j) => v - w[j])), d = e.map((v, j) => (v - w[j]) / l), e1 = [0, 0, 1].map((v, j) => v - d[j] * d[2]), n1 = Math.hypot(...e1); e1.forEach((v, j) => e1[j] = v / n1); const e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
  const NB = 48, loc = (X, i) => { const q = [0, 1, 2].map(j => X[i * 3 + j] - w[j]), t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], r = q.map((v, j) => v - d[j] * t), a = r[0] * e1[0] + r[1] * e1[1] + r[2] * e1[2], b = r[0] * e2[0] + r[1] * e2[1] + r[2] * e2[2]; return { t, a, b } };
  // stred ruky pod remienkom
  let t0 = 1, t1 = -1; const wl = new Map(); for (const i of W) { const q = loc(P, i); wl.set(i, q); t0 = Math.min(t0, q.t); t1 = Math.max(t1, q.t) } const tm = (t0 + t1) / 2;
  const BU = G.body.attributes.uv, BI = G.body.index.array, X = S.array, sk = [], cut = tm; for (let k = 0; k < BI.length; k += 3) { const T = [BI[k], BI[k + 1], BI[k + 2]]; if (T.some(i => X[i * 3] < .2 || BU.getX(i) > .5)) continue; const q = T.map(i => loc(X, i)); if (q.some(v => Math.hypot(v.a, v.b) > .06)) continue; for (const c of [cut - .004, cut, cut + .004]) { const h = []; for (let j = 0; j < 3; j++) { const u = q[j], v = q[(j + 1) % 3]; if ((u.t - c) * (v.t - c) < 0) { const k = (c - u.t) / (v.t - u.t); h.push([u.a + (v.a - u.a) * k, u.b + (v.b - u.b) * k]) } } if (h.length === 2) for (let m = 0; m <= 4; m++) sk.push([h[0][0] + (h[1][0] - h[0][0]) * m / 4, h[0][1] + (h[1][1] - h[0][1]) * m / 4]) } }
  if (sk.length < 20) return A; const xs = sk.map(q => q[0]), ys = sk.map(q => q[1]), ca = (Math.min(...xs) + Math.max(...xs)) / 2, cb = (Math.min(...ys) + Math.max(...ys)) / 2, bin = (a, b) => (Math.atan2(b - cb, a - ca) / (2 * Math.PI) + 1) % 1 * NB;
  const so = new Float32Array(NB), si = new Float32Array(NB).fill(9), fill = F => { for (let z = 0; z < NB; z++) for (let b = 0; b < NB; b++) if (!(F[b] > 0 && F[b] < 9)) { const v = F[(b + 1) % NB], u = F[(b + NB - 1) % NB]; if (v > 0 && v < 9) F[b] = v; else if (u > 0 && u < 9) F[b] = u } };
  for (const [a, b] of sk) { const k = bin(a, b) | 0; so[k] = Math.max(so[k], Math.hypot(a - ca, b - cb)) } for (const q of wl.values()) if (Math.abs(q.t - tm) < .008) { const k = bin(q.a, q.b) | 0; si[k] = Math.min(si[k], Math.hypot(q.a - ca, q.b - cb)) } fill(so); fill(si);
  let D = so.map((v, k) => v + .0006 - si[k]); for (let z = 0; z < 5; z++) D = D.map((v, k) => (v * 2 + D[(k + 1) % NB] + D[(k + NB - 1) % NB]) / 4);
  for (const [i, q] of wl) { const x = bin(q.a, q.b), k = x | 0, m = Math.hypot(q.a - ca, q.b - cb) || 1, h = D[k] + (D[(k + 1) % NB] - D[k]) * (x - k); for (let j = 0; j < 3; j++) P[i * 3 + j] += (e1[j] * (q.a - ca) + e2[j] * (q.b - cb)) / m * h }
  return A }
// zápästie v rukavici sa stiahne, aby koža nepretŕčala cez jej horný lem (v670, Martin 30.12.: „vrch rukavíc má akoby potrhaný“)
function cuff(G, A) { const P = A.array, B = n => G.bones.find(b => b[0] === n)[2], w = B("wrist.L"), e = B("lowerarm01.L"), l = Math.hypot(e[0] - w[0], e[1] - w[1], e[2] - w[2]), d = e.map((v, j) => (v - w[j]) / l); for (let i = 0; i < P.length; i += 3) { const q = [P[i] - w[0], P[i + 1] - w[1], P[i + 2] - w[2]], t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (t > .055 || t < -.06) continue; const r = [0, 1, 2].map(j => q[j] - d[j] * t), R = Math.hypot(...r); if (R > .045) continue; const k = 1 - .24 * (1 - ss(-.008, .022, t)); for (let j = 0; j < 3; j++) P[i + j] = w[j] + d[j] * t + r[j] * k } return A }
// jemne iný tvar tváre: rovnaká funkcia pre telo aj obočie; ústa sa nehýbu (úsmev vo wave.js počíta s ich polohou)
function shape(THREE, G, L, play) {
  const e = E[G.who], man = G.who === "m", fn = A => { const P = A.array.slice(); faceGeo(P, L.face || FACES[0], e, !man, A.count === G.body.attributes.position.count ? G : null); return new THREE.BufferAttribute(P, 3) };
  const like = (g, p) => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setAttribute("position", p); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; return o };
  const p = wrists(G, cuff(G, fn(G.body.attributes.position)), L.fig || 0), O = { body: like(G.body, p), lo: like(G.lo, p), nohead: like(G.nohead, p), alpha: like(G.alpha, fn(G.alpha.attributes.position)) };
  if (G.who === "m" && L.legs > 2) { const n = new THREE.BufferAttribute(shorts(G, p.array, G.body.attributes.normal.array), 3, true); for (const g of [O.body, O.lo, O.nohead]) g.setAttribute("normal", n) }
  if (G.who === "f" && (L.legs === 2 || L.legs === 3)) { const U = G.body.attributes.uv, sk = i => U.getX(i) < .5 && U.getY(i) > 1 / 3 && U.getY(i) < .5 && !(U.getY(i) < 558 / 1536);   /* pás sukne ostane ako pás nohavíc */ for (const g of [O.body, O.lo, O.nohead]) { const I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (!sk(I[i]) && !sk(I[i + 1]) && !sk(I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); g.setIndex(out) } }
  if (G.who === "f" && (L.legs === 2 || L.legs === 3)) { const U = G.body.attributes.uv, P = p.array; for (let i = 0; i < P.length / 3; i++) { const v = U.getY(i) * 1536; if (U.getX(i) >= .5 || v < 524 || v > 560) continue; const x = P[i * 3], z = P[i * 3 + 2] - .02, r = Math.hypot(x, z) || 1; const d = .016 * ss(530, 545, v) + .046 * ss(538, 558, v); P[i * 3] -= x / r * d; P[i * 3 + 2] -= z / r * d } }   // spodok pásu priľne k telu
  // dlhé nohavice golfistky: nohy sa pod okrajom šortiek plynule rozšíria, aby nebolo vidno schod
  if (G.who === "f" && L.legs === 3) { const U = G.body.attributes.uv, P = p.array, N = G.body.attributes.normal; for (let i = 0; i < P.length / 3; i++) { const y = P[i * 3 + 1]; if (U.getX(i) >= .5 || U.getY(i) >= 1 / 3 || y > .82 || y < .45 || Math.abs(P[i * 3]) > .3) continue; const k = .0085 * ss(.45, .77, y); P[i * 3] += N.getX(i) * k; P[i * 3 + 2] += N.getZ(i) * k } }
  if (G.who === "f") { const U = G.body.attributes.uv, P = p.array; for (let i = 0; i < P.length / 3; i++) { const u = U.getX(i) * 1024, y = P[i * 3 + 1]; if (u < 705 || u > 768 || U.getY(i) * 1536 < 1008 || y > .122) continue; const k = 1 - .3 * (1 - ss(.1, .122, y)), a = P[i * 3] > 0 ? .183 : -.183; P[i * 3] = a + (P[i * 3] - a) * k; P[i * 3 + 2] = .018 + (P[i * 3 + 2] - .018) * k } }   // spodok ponožky sa zmestí do topánky
  const wr = L.tr && G.who === "f" ? waistUp(G, p.array) : 0;
  if (L.tr && G.who === "m") slimLegs(G, p.array);
  if (!L.fig) { const Q = G.body.attributes.position.array, H = Q.slice(); for (let i = 0; i < H.length; i += 3) if (Q[i + 1] > 1.58 && Math.abs(Q[i]) < .11) for (let j = 0; j < 3; j++) H[i + j] = p.array[i + j]; const n = new THREE.BufferAttribute(reNormal(G.body, Q, H, (O.body.attributes.normal || G.body.attributes.normal).array), 3, true); for (const g of [O.body, O.lo, O.nohead]) g.setAttribute("normal", n) }   // v688: svetlo na novom tvare tváre
  if (L.fig) { const P0 = p.array, P = figure(G, G.body, P0, L.fig, play), a = new THREE.BufferAttribute(P, 3), n = new THREE.BufferAttribute(reNormal(G.body, G.body.attributes.position.array, P, (O.body.attributes.normal || G.body.attributes.normal).array), 3, true); for (const g of [O.body, O.lo, O.nohead]) { g.setAttribute("position", a); g.setAttribute("normal", n) } O.alpha.setAttribute("position", new THREE.BufferAttribute(figure(G, G.alpha, O.alpha.attributes.position.array, L.fig, play), 3)) }
  calmNormals(G, O.body.attributes.normal.array, !man); pitNormals(G.body, O.body.attributes.normal.array);
  if (L.st === 2 || L.st === 3) { const cut = L.st === 2 ? standCut(G).drop : sleeveFit(THREE, G, O.body, L); for (const g of [O.body, O.lo, O.nohead]) { const I = g.index.array, o = []; for (let i = 0; i < I.length; i += 3) if (!cut(I[i], I[i + 1], I[i + 2])) o.push(I[i], I[i + 1], I[i + 2]); g.setIndex(o) } }   // v687: stojačik, dlhý rukáv
  if (G.who === "m") { const ob = oldBuckle(G); for (const g of [O.body, O.lo, O.nohead]) { const I = g.index.array, o = []; for (let i = 0; i < I.length; i += 3) if (!ob(I[i])) o.push(I[i], I[i + 1], I[i + 2]); g.setIndex(o) } }   // v687: opasky majú vlastnú pracku
  for (const g of [O.body, O.lo, O.nohead]) g.setIndex(new THREE.BufferAttribute(new Uint16Array(cutShoes(G, g)), 1));
  hairdo(THREE, G, L, O); restAttr(THREE, G, [O.body, O.lo, O.nohead]); pitRest(G.body, O.body.attributes.rest.array); if (wr) { const A = O.body.attributes.rest.array; for (const [i, q] of wr) A.set(q, i * 3) }
  return O;
}
// v667: účes a hlava bez šiltovky – nepotrebné trojuholníky (šiltovka, cop) vypadnú, nové vlasy sa pripoja na koniec siete
function hairdo(THREE, G, L, O) {
  const man = G.who === "m", A = O.body.attributes, off = i => isCap(G, i) || man && isOldHair(G, i) || isTail(G, i) || isBand(G, i);
  for (const g of [O.body, O.lo]) { const I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (!off(I[i])) out.push(I[i], I[i + 1], I[i + 2]); if (g !== O.body) for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)) }
  if (man && (L.nocap || L.hat === 1)) { O.hdBone = G.bones.findIndex(b => b[0] === "head"); roundHead(THREE, O, 1.752); delete O.hdBone }
}

const ED = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3]];
// drobná štruktúra ostrihaných vlasov (jas) podľa miesta na hlave, bunky asi 1,2 mm
const RH = Float32Array.from({ length: 4096 }, (_, i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s) });
function strands(x, y, z) { const X = x * 900 + 500, Y = y * 420, Z = z * 900 + 500, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), u = X - i, v = Y - j, w = Z - k, H = (a, b, c) => RH[((i + a) * 37 + (j + b) * 911 + (k + c) * 2503) & 4095], L = (c) => (H(0, 0, c) * (1 - u) + H(1, 0, c) * u) * (1 - v) + (H(0, 1, c) * (1 - u) + H(1, 1, c) * u) * v; return .80 + .40 * (L(0) * (1 - w) + L(1) * w) }
// v674: hladšia hlava bez šiltovky – trojuholníky nad obočím sa dvakrát rozdelia a zaoblia podľa normál (predtým hranatý obrys)
function roundHead(THREE, O, y0) {
  for (let lv = 0; lv < 2; lv++) { const g = O.body, A = g.attributes, I = g.index.array, P = A.position.array, N = A.normal, n0 = A.position.count, key = i => Math.round(P[i * 3] * 2e4) + "," + Math.round(P[i * 3 + 1] * 2e4) + "," + Math.round(P[i * 3 + 2] * 2e4), KS = new Map(), kk = i => { let k = KS.get(i); if (!k) KS.set(i, k = key(i)); return k }, ek = (a, b) => { const p = kk(a), q = kk(b); return p < q ? p + "|" + q : q + "|" + p };
    const J = A.skinIndex.array, W = A.skinWeight.array, hd = O.hdBone, ok = i => P[i * 3 + 1] > y0 && J[i * 4] === hd && W[i * 4] > 250, sel = [], rest = [], cnt = new Map(); for (let t = 0; t < I.length; t += 3) (ok(I[t]) && ok(I[t + 1]) && ok(I[t + 2]) ? sel : rest).push(I[t], I[t + 1], I[t + 2]);
    for (let t = 0; t < sel.length; t += 3) for (let k = 0; k < 3; k++) { const e = ek(sel[t + k], sel[t + (k + 1) % 3]); cnt.set(e, (cnt.get(e) || 0) + 1) }
    const M = new Map(), add = [], out = rest, mid = (a, b) => { const id = a < b ? a * 1e5 + b : b * 1e5 + a; let m = M.get(id); if (m === undefined) { m = n0 + add.length; const p = [0, 1, 2].map(j => (P[a * 3 + j] + P[b * 3 + j]) / 2), na = [N.getX(a), N.getY(a), N.getZ(a)], nb = [N.getX(b), N.getY(b), N.getZ(b)]; if (cnt.get(ek(a, b)) > 1) { const da = na.reduce((s, v, j) => s + v * (p[j] - P[a * 3 + j]), 0), db = nb.reduce((s, v, j) => s + v * (p[j] - P[b * 3 + j]), 0); for (let j = 0; j < 3; j++) p[j] -= .25 * (da * na[j] + db * nb[j]) } const l = Math.hypot(...na.map((v, j) => v + nb[j])) || 1; add.push({ a, b, p, n: na.map((v, j) => (v + nb[j]) / l) }); M.set(id, m) } return m };
    for (let t = 0; t < sel.length; t += 3) { const [a, b, c] = [sel[t], sel[t + 1], sel[t + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z) }
    if (n0 + add.length > 65535) return; const gr = (at, k, fn) => { const T = at.array.constructor, o = new T((n0 + add.length) * k); o.set(at.array); add.forEach((m, i) => fn(o, (n0 + i) * k, m)); return new THREE.BufferAttribute(o, k, at.normalized) }, B = {
      position: gr(A.position, 3, (o, i, m) => o.set(m.p, i)), normal: gr(A.normal, 3, (o, i, m) => { for (let j = 0; j < 3; j++) o[i + j] = o instanceof Float32Array ? m.n[j] : Math.round(m.n[j] * 127) }), uv: gr(A.uv, 2, (o, i, m) => { for (let j = 0; j < 2; j++) o[i + j] = (A.uv.array[m.a * 2 + j] + A.uv.array[m.b * 2 + j]) / 2 }),
      skinIndex: gr(A.skinIndex, 4, (o, i, m) => { for (let j = 0; j < 4; j++) o[i + j] = J[m.a * 4 + j] }), skinWeight: gr(A.skinWeight, 4, (o, i, m) => { for (let j = 0; j < 4; j++) o[i + j] = W[m.a * 4 + j] }) };
    for (const h of [O.body, O.lo]) for (const k in B) h.setAttribute(k, B[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)) }
}

// koža pod vlasmi golfistky: farba korienkov s mäkkým okrajom, aby vlasy vyrastali z hlavy
function womanScalp(G, H, SK, area) { let s = 3; const D = H.map((v, j) => (v * .42 + 8) / SK[j]); for (const Y0 of [0, 1024]) { const M = posMap(G, 0, Y0, 512, 512); area(0, Y0, 512, 512, (a, i, X, Y) => { const Q = posAt(M, 512, 512, X, Y); if (!(Q[1] > 1.64) || Math.abs(Q[0]) > (Q[1] > 1.792 ? .09 : .0762)) return; const an = Math.atan2(Q[0], Q[2] - .035), l = lineF(an) + .014 * ss(2.1, 2.6, Math.abs(an)), m = ss(l + .001, l + .010, Q[1]); if (!m) return; s = s * 16807 % 2147483647; const z = m * (.62 + .3 * s / 2147483647); for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - z) + D[j] * z }) } }
// v670: vlasy golfistky ako samostatná sieť (hairf.js); váhy na hlavu a na reťaze voľných vlasov
function womanHair(THREE, G, L, R) {
  const hc = L.hair && rgb(L.hair), lt0 = hc ? ss(60, 190, hc[1]) * Math.min(1, (Math.max(...hc) - Math.min(...hc)) / Math.max(...hc) * 3) : 0, lin = (v, j) => Math.pow(v / 255 * [1.02, 1 - .085 * lt0, .99][j], 2.2), S = L.hair ? rgb(L.hair) : G.who === "m" ? [58, 44, 32] : [84, 52, 34], C0 = S.map((v, j) => v + [15, 16, 19][j] * Math.max(0, 1 - (S[0] + S[1] + S[2]) / 110)), lt = (C0[0] * .3 + C0[1] * .59 + C0[2] * .11) / 255, wave = L.hs === 7 && !L.hair && G.who === "f", C = C0.map((v, j) => lin(v, j) * mix2(3.0, 3.1, ss(.15, .6, lt))), T = (wave ? [156, 108, 70] : C0.map((v, j) => Math.min(255, v * [1.16, 1.13, 1.08][j] + 8))).map((v, j) => lin(v, j) * mix2(3.0, 3.1, ss(.15, .6, lt)));
  const man = G.who === "m", h = hairWoman(G, L.hs + (man ? 10 : 0), L.nocap ? false : L.hat === 3 ? 2 : man && L.hat === 1 ? 3 : 1,   /* 2 klobúk, 3 šilt s odkrytým temenom */ L.nocap ? skull(G) : hatSkull(G, L.hat), C, T, man && { line: lineM, dens: (a, y) => density(L.hs, a, y, !L.nocap) }), N = h.pos.length / 3, J = new Uint8Array(N * 4), W = new Uint8Array(N * 4), nk = G.bones.findIndex(b => b[0] === "neck01"), off = []; let nb = G.bones.length; for (const c of h.ch) { off.push(nb); nb += c.p.length - 1 }
  for (let i = 0; i < N; i++) { const Q = h.hang[i]; if (!Q) { const q = Math.round(255 * Math.max(0, Math.min(.5, (1.66 - h.pos[i * 3 + 1]) * 4))); J[i * 4] = h.hd; J[i * 4 + 1] = nk; W[i * 4] = 255 - q; W[i * 4 + 1] = q; continue }
    const m = new Map(); for (let k = 0; k < Q.length; k += 3) { const j = Q[k + 1] < 0 ? h.hd : off[Q[k]] + Q[k + 1]; m.set(j, (m.get(j) || 0) + Q[k + 2]) } const V = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), t = V.reduce((a, b) => a + b[1], 0); let left = 255; V.forEach((q, k) => { J[i * 4 + k] = q[0]; left -= W[i * 4 + k] = Math.round(q[1] / t * 255) }); W[i * 4] += left }
  const mk = I => { const g = new THREE.BufferGeometry(); for (const k in B) g.setAttribute(k, B[k]); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g }, i8 = a => Int8Array.from(a, v => Math.round(v * 127)), B = { position: new THREE.Float32BufferAttribute(h.pos, 3), normal: new THREE.BufferAttribute(i8(h.nor), 3, true), tang: new THREE.BufferAttribute(i8(h.tan), 3, true), uv: new THREE.Float32BufferAttribute(h.uv, 2), color: new THREE.BufferAttribute(Uint16Array.from(h.col, v => Math.min(65535, Math.round(v * 16384))), 3, true), skinIndex: new THREE.BufferAttribute(J, 4), skinWeight: new THREE.BufferAttribute(W, 4, true) };
  R.hair = mk(h.idx); R.hairlo = mk(h.lo); R.hairmat = hairMat(THREE, mix2(1.5, 1.15, ss(.05, .5, lt))); R.hairmat.color.setScalar(4); if (h.ch.length) R.hang = h.ch;
}
const mix2 = (a, b, t) => a + (b - a) * t;
// okuliare a náušnice: jedna sieť pevne na kosti hlavy
function extras(THREE, G, A) {
  const e = E[G.who], pos = [], nor = [], col = [], v = new THREE.Vector3(), n = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), hb = G.bones.findIndex(b => b[0] === "head"), C = new THREE.Color();
  const add = (g, m, c, al = 1) => { g = g.index ? g.toNonIndexed() : g; C.set(c); const nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(C.r, C.g, C.b, al) } g.dispose() };
  const T = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => M.clone().compose(new THREE.Vector3(x, y, z), Q.clone().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz)), bar = (a, b, r, c) => { a = new THREE.Vector3(...a); b = new THREE.Vector3(...b); const d = b.clone().sub(a), L = d.length(); add(new THREE.CylinderGeometry(r, r, L, 6), M.clone().compose(a.add(b).multiplyScalar(.5), Q.clone().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c) };
  const fr = A.shades || A.specs; if (fr) { const y = e.ey - .003, z = .1665, X = e.ex + .001; for (const s of [-1, 1]) { const f = G.who === "f", rx = A.shades ? .0295 : f ? .029 : .0275, ry = A.shades ? .0215 : f ? .0262 : .021, t = s * .24;
      add(new THREE.TorusGeometry(1, A.shades ? .042 : f ? .062 : .055, 6, 36), T(s * X, y - (ry - .02), z, t, rx, ry, .022), fr); if (A.shades) { const g = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); add(g, T(s * X, y, z - .001, t, rx, ry, .005), "#d3e8f4", .3) }
      const o = s * (X + rx * .97); bar([o, y + .006, z - .0065], [s * .0745, y + .006, .138], A.shades ? .0011 : .0015, fr); bar([s * .0745, y + .006, .138], [s * .083, y + .004, .045], A.shades ? .0011 : .0015, fr) } bar([-.0065, y + .004, z + .005], [.0065, y + .004, z + .005], A.shades ? .0011 : .0015, fr) }
  if (A.eye) eyewear(THREE, { ey: e.ey, ex: e.ex, f: G.who === "f", ...A.eye }, (p, m, c) => { pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); col.push(...c) });
  for (const s of [-1, 1]) { const Y = e.ey - .0435, Z = .052; let X = 0; if (A.hoops || A.studs) { const P = G.body.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - Y) < .005 && Math.abs(P.getZ(i) - Z) < .008 && P.getX(i) * s > .05 && P.getX(i) * s < .1) X = Math.max(X, P.getX(i) * s); X = s * ((X || .08) + .0005) }   // v669: na ušnom lalôčiku
     if (A.hoops) add(new THREE.TorusGeometry(.0125, .0013, 6, 24), T(X, Y - .0115, Z, Math.PI / 2 - s * .75), A.hoops); if (A.studs) add(new THREE.SphereGeometry(.0042, 10, 8), T(X, Y + .002, Z + .002), A.studs) }
  const g = new THREE.BufferGeometry(), N = pos.length / 3, J = new Uint8Array(N * 4), W = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { J[i * 4] = hb; W[i * 4] = 255 }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setAttribute("skinIndex", new THREE.BufferAttribute(J, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(W, 4, true));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); return g;
}

const polo = (THREE, G, L, R) => { const q = poloTrim(THREE, G, R.body || G.body, L); R.trim = q.hi; R.trimlo = q.lo; const s = shoes(THREE, G, R.body || G.body, { type: L.shoet, up: L.shoeb, sole: L.shoe, loop: G.who === "f" || L.legs > 2 }); R.shoes = s; R.belt = L.belt >= 0 ? belt(THREE, G, R.body || G.body, { type: L.belt, col: L.beltc }) : null; return R };   // golier, léga, gombíky
// G = pôvodná postava z loadGolfer → tá istá postava v podobe key
export function dress(THREE, G, key) {
  const L = lookFor(key); if (!L) return G; if (L.hat === undefined) { L.hat = G.who === "f" ? 1 : 0; L.capc = L.cap || HATCOL[0] } if (L.txt2) G = { ...G, alpha: Object.assign(G.alpha.clone(), { boundingSphere: G.alpha.boundingSphere }) }, G.alpha.setAttribute("position", chestPatch(THREE, G)); const o = G.mat.map, tex = c => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = o.colorSpace; t.anisotropy = o.anisotropy; return t }, t = tex(paint(G, L)), W = L.watch, hp = L.glove || W && W !== "none" && W !== "steel";
  const mat = G.mat.clone(); mat.map = t; const A = L.acc, SH = shape(THREE, G, L), R = { ...G, ...SH, key, mat, girth: girth(G.who, L.fig || 0), acc: A ? extras(THREE, { ...G, body: SH.body || G.body }, A) : null, accmat: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: !!(A && (A.shades || A.eye)), roughness: .28, metalness: .25, side: THREE.DoubleSide }) };
  if (G.who === "f" || L.hs !== 1 && L.hs !== 8) womanHair(THREE, G, L, R);
  if (G.who === "m") { const nb = G.bones.length + (R.hang || []).reduce((a, c) => a + c.p.length - 1, 0), h = lo => beardHair(THREE, G, SH.body, L.bs || 0, L.bcol ? Object.assign(rgb(L.bcol), { own: 1 }) : L.hair && rgb(L.hair), lo, nb); R.beard = h(0); if (R.beard) { if (R.beard.userData.hang) R.hang = [...(R.hang || []), ...R.beard.userData.hang]; let q = null; Object.defineProperty(R, "beardlo", { enumerable: true, get: () => q || (q = h(1)) }); R.beardmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0, side: THREE.DoubleSide }) } }
  if (L.pat) { const c = rgb(L.shirt || ORIG[G.who].shirt); mat.userData.undyed = !L.shirt; patternMat(THREE, G, mat, L.pat, L.shirt2, L.shirt ? (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255 : (G.who === "f" ? 124 : 69) / 255, L.txt2 ? L.txt2.length : 4) }   // vzor trička počíta grafika (pattern.js)
  if (L.st) { const c = rgb(L.shirt); shirtMat(THREE, G, mat, L.st, L.s2, (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, SH) }
  { const n = L.tr || (G.who === "m" ? [0, 7, 0, 6, 5][L.legs] || 0 : 0), mu = muscles(G.who, L.fig || 0) * (G.who === "f" ? .5 : 1); if (n) trousersMat(THREE, G, mat, n, L.leg || L.legO); if (mu) muscleMat(THREE, G, mat, mu); faceMat(THREE, G, mat, L.face || FACES[0], E[G.who]); softShade(mat) }   // v686: aj šortky a káro sú ostré
  polo(THREE, G, L, R); R.trimmat = [softShade(Object.assign(mat.clone(), { vertexColors: true, transparent: true }), 1), new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .3, metalness: .02 }), new THREE.MeshBasicMaterial({ color: 0, vertexColors: true, transparent: true, depthWrite: false })];
  if (L.hat >= 0) { const q = rgb(L.capc), dk = q[0] * .3 + q[1] * .59 + q[2] * .11 < 140; R.hat = hat(THREE, G, { type: L.hat, col: L.capc, txt: L.txt2 || CLUBN, tcol: L.txt && L.cap ? L.txt : dk ? "#f4f4f4" : G.who === "f" && L.hat < 2 ? "#4c72bd" : L.hat === 3 ? "#4a4c50" : "#1a2340" }) }   // v685: pokrývky hlavy majú vlastnú sieť (hats.js)
  let lt = null; if (L.txt2 || L.logo && L.logo !== "#eef0f2") { lt = tex(logoTex(G, L)); R.amat = G.amat.clone(); R.amat.map = lt }
  let h = null; if (hp) { h = tex(paintHand(G, L)); R.hmat = G.hmat.clone(); R.hmat.map = h } { const g = W ? handGeo(THREE, G.handAll || G.hand, W !== "none") : G.hand, o = R.hand = new THREE.BufferGeometry(), a = g.attributes.position; for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; const q = new THREE.BufferAttribute(new Float32Array(a.count * 3), 3); for (let i = 0; i < a.count; i++) q.setXYZ(i, a.getX(i), a.getY(i), a.getZ(i)); o.setAttribute("position", strap(G, o, wrists(G, q, L.fig || 0), R.body.attributes.position)) }
  let pl = null; if (L.fig === 4) { Object.defineProperty(R, "play", { enumerable: false, get: () => pl || (pl = polo(THREE, G, L, { ...R, ...shape(THREE, G, L, 1), hang: R.hang })) }) }   // tučná a obézna figúra pri údere (golfer.js makePlayer)
  R.free = () => { t.dispose(); if (R.hat) R.hat.free(); R.hand.dispose(); R.trimmat.forEach(m => m.dispose()); for (const q of [R, pl]) if (q) { q.trim.dispose(); q.trimlo.dispose(); q.shoes.free(); if (q.belt) q.belt.free() } if (lt) { lt.dispose(); R.amat.dispose() } if (h) h.dispose(); if (R.beard) { R.beard.dispose(); R.beardmat.dispose() } if (R.hair) { R.hair.dispose(); R.hairlo.dispose(); R.hairmat.dispose() } };   // siete zdieľajú polia s pôvodnou postavou, tie patria jej
  return R;
}
