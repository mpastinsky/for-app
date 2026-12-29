import { CLUBN } from "./brand.js";
// v414 (Martin 14.12.: „pri jazde vozíkom sa vlajky nezobrazujú tie pekné kvalitné, aké by boli pri hraní jamky“):
// rovnaká vlajka a tyčka ako na hranej jamke (3d/index.html) pre všetky ostatné greeny – prehľad ihrisko.html aj ostatné jamky v okne hry.
// 18-ka: červená zástava s veľkým číslom jamky a názvom klubu, čierno-biela pruhovaná tyčka; akadémia: Golden Golf Tour (tmavomodrá,
// zozadu zlatý monogram), biela tyčka s gombíkom. Zástava vlaje (vlny po látke) – len keď je blízko kamery.
const texCache = {};
function mkTex(THREE, cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function ggMark(x, cx, cy, s, col) {   // dva prepletené krúžky „GG“
  const r = s * .36, lw = s * .17, o = s * .3; x.save(); x.translate(cx, cy); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = "butt";
  x.beginPath(); x.arc(-o, 0, r, .05, Math.PI * 2 - 1.25); x.stroke();
  x.beginPath(); x.arc(o, 0, r, Math.PI + .05, Math.PI * 3 - 1.25); x.stroke();
  x.beginPath(); x.moveTo(-o + r * .15, 0); x.lineTo(-o + r + lw * .5, 0); x.stroke();
  x.beginPath(); x.moveTo(o - r * .15, 0); x.lineTo(o - r - lw * .5, 0); x.stroke();
  x.restore();
}
export function ggFlagCanvas(back) {
  const W = 640, H = 420, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  x.fillStyle = "#3b3866"; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(0,0,0,.08)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sl = W * .1;
  if (!back) { const cx = W * .6, cy = H * .5, fw = H * .62, fh = H * .82, rr = H * .12;
    x.strokeStyle = "#dbe9ec"; x.lineWidth = H * .022; x.beginPath(); if (x.roundRect) x.roundRect(cx - fw / 2, cy - fh / 2, fw, fh, rr); else x.rect(cx - fw / 2, cy - fh / 2, fw, fh); x.stroke();
    ggMark(x, cx, cy - fh * .2, fh * .36, "#dbe9ec");
    x.fillStyle = "#dbe9ec"; x.textBaseline = "alphabetic"; x.textAlign = "left"; const f = fh * .135; x.font = `600 ${f}px "Avenir Next","Montserrat","Poppins",system-ui,sans-serif`;
    const tx = cx - fw * .37; x.fillText("Golden", tx, cy + fh * .15); x.fillText("Golf", tx, cy + fh * .32);
    const gw = x.measureText("Golf ").width; x.font = `600 ${f * .72}px "Avenir Next","Montserrat","Poppins",system-ui,sans-serif`; x.fillText("Tour", tx + gw, cy + fh * .32) }
  else { const s = H * .09, dx = W * .2, dy = H * .155;
    for (let j = 0; j * dy < H + dy; j++) for (let i = 0; i * dx < W + dx; i++) { const px = sl + dx * .5 + i * dx + (j & 1 ? dx * .5 : 0), py = dy * .5 + j * dy; if (px > W - s * .4) continue; ggMark(x, px, py, s, "#c99a3a") } }
  x.fillStyle = "rgba(255,255,255,.1)"; x.fillRect(0, 0, sl, H); x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(sl - 2, 0, 2, H);
  x.strokeStyle = "rgba(200,200,220,.35)"; x.lineWidth = 1.5; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(sl + 5, H - 7); x.lineTo(W, H - 7); x.moveTo(sl + 5, 7); x.lineTo(W, 7); x.stroke(); x.setLineDash([]);
  return cv;
}
export function apexFlagCanvas(num, club) {   // ako hraná jamka 18-ky: červená, veľké číslo, menší názov klubu
  const W = 384, H = 256, sl = W * .1, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  x.fillStyle = "#d8262a"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(0, 0, sl, H);
  const cx = sl + (W - sl) / 2; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = "900 168px system-ui,sans-serif"; x.save(); x.translate(cx, H * .68); x.scale(Math.min(1, (W - sl) * .86 / x.measureText(String(num)).width), 1); x.fillText(String(num), 0, 0); x.restore();
  x.font = "800 40px system-ui,sans-serif"; x.save(); x.translate(cx, H * .9); x.scale(Math.min(1, (W - sl) * .7 / x.measureText(club).width), 1); x.fillText(club, 0, 0); x.restore();
  return cv;
}
// materiál zástavy: každá strana vlastná potlač (zozadu zrkadlovo, aby sa čítala správne)
export function flagMaterial(THREE, { ak, num, club = CLUBN }) {
  const k = ak ? "ak" : "18:" + num + ":" + club; if (texCache[k]) return texCache[k];
  const tf = ak ? (texCache.akF || (texCache.akF = mkTex(THREE, ggFlagCanvas(0)))) : mkTex(THREE, apexFlagCanvas(num, club)), tb = ak ? (texCache.akB || (texCache.akB = mkTex(THREE, ggFlagCanvas(1)))) : tf;
  const m = new THREE.MeshStandardMaterial({ map: tf, side: THREE.DoubleSide, roughness: .7 });
  m.onBeforeCompile = sh => { sh.uniforms.mapB = { value: tb }; sh.fragmentShader = "uniform sampler2D mapB;\n" + sh.fragmentShader.replace("#include <map_fragment>", "diffuseColor*=gl_FrontFacing?texture2D(map,vMapUv):texture2D(mapB,vec2(1.-vMapUv.x,vMapUv.y));") };
  return (texCache[k] = m);
}
// tyčka: 18-ka čierno-biele pásy (7), akadémia biela
export function pinMaterial(THREE, ak) {
  const k = ak ? "pinA" : "pin18"; if (texCache[k]) return texCache[k];
  let map = null; if (!ak) { const c = document.createElement("canvas"); c.width = 4; c.height = 14; const x = c.getContext("2d"); for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? "#151515" : "#ffffff"; x.fillRect(0, i * 2, 4, 2) }
    map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter }
  return (texCache[k] = new THREE.MeshStandardMaterial({ roughness: .35, map, color: ak ? 0xf2f0ea : 0xffffff }));
}
export const PIN_L = 2.138;   // dĺžka tyčky ako v hre (vrátane časti v jamke)
// vlajka na greene: { group (tyčka + zástava), pin, flag, wave(t, cam) }; base = výška povrchu greenu (svet y), x/z = svet
export function makeFlag(THREE, { x, z, base, ak, num, club, inCup = .1 }) {
  const bot = base - inCup, pin = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .0095, PIN_L, 10).translate(0, PIN_L / 2, 0), pinMaterial(THREE, ak));
  pin.position.set(x, bot, z);
  if (ak) { const kn = new THREE.Mesh(new THREE.SphereGeometry(.016, 14, 8), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: .4 })); kn.position.y = PIN_L - .01; kn.name = "knob"; pin.add(kn) }
  const geo = new THREE.PlaneGeometry(.75, .5, 16, 5).translate(.375, 0, 0), B = Float32Array.from(geo.attributes.position.array);
  const flag = new THREE.Mesh(geo, flagMaterial(THREE, { ak, num, club })); flag.position.set(x, bot + PIN_L - .06 - .25, z);
  const ph = Math.random() * 20, r0 = Math.random() * 6; flag.rotation.y = r0;
  let lastW = -1;
  function wave(t, cam) {   // vlny po látke len do ~120 m od kamery (inak stojí – nevidno ich)
    if (flag.userData.down) return;   // zlomená tyčka: zástava leží (lib/stickbreak.js)
    if (cam && cam.position.distanceToSquared(flag.position) > 14400) return; if (t - lastW < .033) return; lastW = t; t += ph;
    const p = geo.attributes.position, gust = .75 + .25 * Math.sin(t * .37) * Math.sin(t * .23 + 1);
    for (let i = 0; i < p.count; i++) { const xx = B[i * 3], y = B[i * 3 + 1], k = xx / .75;
      p.setZ(i, (Math.sin(xx * 6.5 - t * 3.4 + y * 1.4) * .1 + Math.sin(xx * 11 - t * 5.1) * .025) * k * gust); p.setY(i, y - k * k * .05 * (1.3 - gust) + Math.sin(xx * 5 - t * 2.6) * .015 * k); p.setX(i, xx * (1 - .05 * k * gust)) }
    p.needsUpdate = true; geo.computeVertexNormals(); flag.rotation.y = r0 + Math.sin(t * .45) * .28 + Math.sin(t * 1.3) * .06;
  }
  // z diaľky tyčka opticky hrubšia, aby nezmizla (ako pinVis v hre)
  function vis(cam) { const d = cam.position.distanceTo(pin.position), k = Math.max(1, Math.min(6, d / 14)); if (Math.abs(pin.scale.x - k) > .01) { pin.scale.set(k, 1, k); const kn = pin.getObjectByName("knob"); if (kn) kn.scale.set(1, k, 1) } }
  return { pin, flag, bot, top: bot + PIN_L, wave, vis };
}
