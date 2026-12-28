// Binolar: chizilgan jabhalar (deraza, balkon, do‘kon) va ulardan yig‘iladigan uylar. Karniz, balkon, kirish, tom jihozlari haqiqiy hajm.
import * as T from 'three';
import { N, H, X, Z, TX, TZ, UZUNLIK, DEVOR, yaqin, nuqta } from '/umumiy/yol.js';
import { rasm, tasodif, don, dog, kop, rgb, aralash } from './asos.js';

export const BAY = 3.4, QAVAT = 3.1;// bitta deraza ustunining eni va qavat balandligi, m. Jabha teksturasi: 4 ustun x 4 qavat

// Deraza ortidagi xonaga nur kiritib, devor, pol va shiftning kesishish joyini topamiz. nx, ny: teksturadagi xonalar soni.
export function xonalar(mat, nx = 4, ny = 4) {
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      vec2 tile=vMapUv*vec2(${nx}.,${ny}.);
      vec2 at=fract(tile);
      vec3 dir=normalize(-vViewPosition);
      vec3 tangent=normalize(dFdx(-vViewPosition)*dFdy(tile.y)-dFdy(-vViewPosition)*dFdx(tile.y)+vec3(1e-6));
      vec3 up=cross(normal,tangent);
      vec3 ray=vec3(dot(dir,tangent),dot(dir,up),max(.01,-dot(dir,normal)));
      vec3 ro=vec3(at-.5,-.5);
      vec3 wall=(.5*sign(ray)-ro)/(ray+vec3(.00001));
      float d=min(wall.x,min(wall.y,wall.z));
      vec3 hit=ro+ray*d;
      float lamp=smoothstep(.32,.48,hit.y)*(1.-smoothstep(.03,.21,abs(hit.x)));
      float curtain=step(.34,abs(hit.x))*step(.48,hit.z);
      float furniture=step(hit.y,-.1)*step(.21,hit.x)*step(.4,hit.z);
      float level=mix(.35,1.,step(.48,hit.z))+.32*hit.y;
      totalEmissiveRadiance*=max(0.,level*(1.-curtain*.53)*(1.-furniture*.76)+lamp*1.3);
    `);
  };
  mat.customProgramCacheKey = () => `xona${nx}-${ny}`; return mat;
}

// ---------- Jabha teksturalari ----------
const juft = (w, h, chiz, kichik = 1) => { let map, c2; const e = document.createElement('canvas'); e.width = w * kichik; e.height = h * kichik; const ge = e.getContext('2d'); ge.scale(kichik, kichik); ge.fillStyle = '#000'; ge.fillRect(0, 0, w, h); map = rasm(w, h, g => chiz(g, ge, w, h), true, 8); c2 = new T.CanvasTexture(e); c2.colorSpace = T.SRGBColorSpace; c2.wrapS = c2.wrapT = T.RepeatWrapping; c2.anisotropy = 4; return { map, nur: c2 } };
const ILIQ = ['#ffc27f', '#ffdfae', '#f7a765', '#ffe9c8', '#dfe9ff'];
// Bitta deraza: chuqurlik soyasi, oyna, rom, tokcha. yoniq bo‘lsa e ga nur chiziladi.
function deraza(g, e, t, x, y, w, h, { rom = '#e6e2d8', qism = 2, foyda = .28, yoniq = false, oyna = ['#5d7183', '#20293a'], tokcha = true, ranglar = ILIQ } = {}) {
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x - 3, y - 4, w + 6, h + 5); const q = g.createLinearGradient(x, y, x + w * .4, y + h); q.addColorStop(0, oyna[0]); q.addColorStop(1, oyna[1]); g.fillStyle = q; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x + w * .15, y); g.lineTo(x + w * .5, y); g.lineTo(x + w * .15, y + h); g.lineTo(x - w * .2, y + h); g.fill();
  if (t() < .6) { g.fillStyle = `rgba(${t(170, 225) | 0},${t(165, 210) | 0},${t(150, 195) | 0},.55)`; const k = w * t(.14, .3); g.fillRect(x, y, k, h); g.fillRect(x + w - k, y, k, h) } g.restore();
  if (yoniq) { const r = t.dan(ranglar); g.fillStyle = r; g.globalAlpha = .55; g.fillRect(x, y, w, h); g.globalAlpha = 1; e.fillStyle = r; e.fillRect(x, y, w, h); if (t() < .5) { e.fillStyle = 'rgba(0,0,0,.35)'; const k = w * t(.16, .3); e.fillRect(x, y, k, h); e.fillRect(x + w - k, y, k, h) } }
  g.strokeStyle = e.strokeStyle = rom; g.lineWidth = 5; g.strokeRect(x + 1, y + 1, w - 2, h - 2); e.strokeStyle = '#000'; e.lineWidth = 6; e.strokeRect(x, y, w, h);
  for (let i = 1; i < qism; i++) for (const c of [g, e]) { c.fillStyle = c === g ? rom : '#000'; c.fillRect(x + w * i / qism - 2.5, y, 5, h) } if (foyda) for (const c of [g, e]) { c.fillStyle = c === g ? rom : '#000'; c.fillRect(x, y + h * foyda, w, 4) }
  if (tokcha) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 8, y + h + 1, w + 16, 5); g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x - 8, y + h + 6, w + 16, 6) }
}
function konditsioner(g, x, y) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 3, y + 5, 46, 32); g.fillStyle = '#d5d5cf'; g.fillRect(x, y, 46, 32); g.fillStyle = '#6d7072'; g.beginPath(); g.arc(x + 16, y + 16, 12, 0, 7); g.fill(); g.strokeStyle = '#b9bbb8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 4, y + 7 + i * 6); g.lineTo(x + 28, y + 7 + i * 6); g.stroke() } }
const JABHA = {
  // Sovet davridagi panel uy: choklar, lojiya va yoyma panjara.
  panel(g, e, t, k, yoniq) {
    g.fillStyle = '#c9c3b4'; g.fillRect(0, 0, k * 4, k * 4);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * k, y = j * k, a = t(-14, 10); g.fillStyle = a > 0 ? `rgba(255,255,255,${a / 80})` : `rgba(0,0,0,${-a / 90})`; g.fillRect(x, y, k, k);
      if (i % 4 === 1 || i % 4 === 2) {// lojiya
        g.fillStyle = '#4b4a47'; g.fillRect(x + 14, y + 22, k - 28, k - 60); const q = g.createLinearGradient(0, y + 22, 0, y + k * .6); q.addColorStop(0, 'rgba(0,0,0,.65)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + 14, y + 22, k - 28, k * .5);
        const oyn = t() < .55; deraza(g, e, t, x + 26, y + (oyn ? 32 : 46), k - 52, k * (oyn ? .5 : .45), { qism: oyn ? 4 : 3, yoniq: t() < yoniq, tokcha: false, foyda: oyn ? .3 : 0 });
        const by = y + k * .62; g.fillStyle = t.dan(['#d9d3c4', '#c8b99a', '#b7c4c2', '#cfc9bb']); g.fillRect(x + 10, by, k - 20, k * .24); g.fillStyle = 'rgba(0,0,0,.28)'; for (let q = 0; q < 9; q++) g.fillRect(x + 16 + q * (k - 32) / 9, by + 8, 5, k * .24 - 16); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 10, by, k - 20, 5); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 10, by + k * .24, k - 20, 7); e.fillStyle = '#000'; e.fillRect(x, by, k, k * .4);
      } else { deraza(g, e, t, x + 56, y + 56, k - 112, k * .5, { yoniq: t() < yoniq, qism: 3 }); if (t() < .4) konditsioner(g, x + (t() < .5 ? 6 : k - 54), y + k * .74) }
      g.fillStyle = 'rgba(40,34,26,.5)'; g.fillRect(x - 2, y, 4, k); g.fillRect(x, y - 2, k, 4); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 2, y, 2, k);
    }
  },
  // Suvoqli klassik uy: ustunchalar, qoshli derazalar.
  klassik(g, e, t, k, yoniq) {
    g.fillStyle = '#d6c6a4'; g.fillRect(0, 0, k * 4, k * 4); dog(g, k * 4, k * 4, 60, .07);
    for (let j = 0; j < 4; j++) { for (let i = 0; i < 4; i++) {
      const x = i * k, y = j * k, w = k * .4, dx = x + k * .3, dy = y + k * .2; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(dx - 15, dy - 24, w + 36, k * .66 + 12); g.fillStyle = '#efe6cf'; g.fillRect(dx - 17, dy - 16, w + 34, k * .66);
      deraza(g, e, t, dx, dy, w, k * .52, { yoniq: t() < yoniq, foyda: .3, rom: '#f3eee0' }); g.fillStyle = '#f7efd9'; if (j % 2) { g.beginPath(); g.moveTo(dx - 24, dy - 14); g.lineTo(dx + w / 2, dy - 42); g.lineTo(dx + w + 24, dy - 14); g.fill() } else g.fillRect(dx - 24, dy - 28, w + 48, 13); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(dx - 24, dy - 14, w + 48, 5);
      for (const px of [x - 13, x + k - 13]) { g.fillStyle = '#e8dcc0'; g.fillRect(px, y, 26, k); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(px + 26, y, 7, k); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px, y, 4, k) }
    } g.fillStyle = '#e9dfc4'; g.fillRect(0, j * k + k - 16, k * 4, 14); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, j * k + k - 3, k * 4, 6) }
  },
  // G‘isht uy, oq peremichka va ba’zi joyda balkon eshigi.
  gisht(g, e, t, k, yoniq) {
    g.fillStyle = '#a2705a'; g.fillRect(0, 0, k * 4, k * 4); const bh = 8, bw = 22; for (let y = 0, r = 0; y < k * 4; y += bh, r++) for (let x = -(r % 2) * bw / 2; x < k * 4; x += bw) { const q = t(-22, 20) | 0; g.fillStyle = `rgb(${164 + q},${112 + q * .8 | 0},${88 + q * .7 | 0})`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2) }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * k, y = j * k, w = k * .46; g.fillStyle = '#ddd3c0'; g.fillRect(x + k * .27 - 12, y + k * .2 - 20, w + 24, 18); deraza(g, e, t, x + k * .27, y + k * .2, w, k * .5, { yoniq: t() < yoniq, qism: i % 2 ? 2 : 3, foyda: 0 }); if (t() < .35) konditsioner(g, x + k * .8 - 20, y + k * .5) }
    for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, j * k + k - 5, k * 4, 5); g.fillStyle = 'rgba(230,215,190,.5)'; g.fillRect(0, j * k + k - 14, k * 4, 9) }
  },
  // Sharqona uy: nayzador ravoqli tokchalar, yog‘och rom va qavatlar orasida koshin belbog‘.
  sharq(g, e, t, k, yoniq) {
    g.fillStyle = '#e9d8b6'; g.fillRect(0, 0, k * 4, k * 4); dog(g, k * 4, k * 4, 60, .07);
    const ravoq = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h * .36); g.quadraticCurveTo(x + w * .06, y + h * .12, x + w / 2, y); g.quadraticCurveTo(x + w * .94, y + h * .12, x + w, y + h * .36); g.lineTo(x + w, y + h); g.closePath() };
    for (let j = 0; j < 4; j++) { for (let i = 0; i < 4; i++) {
      const x = i * k, y = j * k; g.strokeStyle = '#f7ead0'; g.lineWidth = 6; g.strokeRect(x + 26, y + 42, k - 52, k - 58); g.fillStyle = 'rgba(96,62,28,.32)'; g.fillRect(x + 29, y + 45, k - 58, 5);
      g.fillStyle = '#2b7f96'; g.fillRect(x + 32, y + 50, k - 64, 62); g.fillStyle = '#e6c46a'; for (const u of [50, k - 50]) { g.save(); g.translate(x + u, y + 66); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore() }
      ravoq(x + 52, y + 54, k - 104, k - 72); g.fillStyle = '#f4e6c8'; g.fill(); ravoq(x + 60, y + 64, k - 120, k - 82); g.fillStyle = '#b08a58'; g.fill();
      deraza(g, e, t, x + 76, y + 118, k - 152, k * .36, { yoniq: t() < yoniq, foyda: 0, rom: '#7a4a24', tokcha: false }); g.fillStyle = '#6d4120'; g.fillRect(x + 72, y + 106, k - 144, 9); for (let q = 0; q < 6; q++) g.fillRect(x + 78 + q * (k - 160) / 5, y + 84, 4, 22);
    } g.fillStyle = '#1d6483'; g.fillRect(0, j * k + 4, k * 4, 28); g.fillStyle = '#f2e4c2'; g.fillRect(0, j * k + 2, k * 4, 4); g.fillRect(0, j * k + 30, k * 4, 5); for (let i = 0; i < 32; i++) { g.save(); g.translate(i * k / 8 + 16, j * k + 18); g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#e8c25e' : '#8fd6d8'; g.fillRect(-7, -7, 14, 14); g.restore() } g.fillStyle = 'rgba(70,44,18,.35)'; g.fillRect(0, j * k + 35, k * 4, 6) }
  },
  // Oynavand ofis: qavat belbog‘i va ustunlar.
  ofis(g, e, t, k, yoniq) {
    for (let j = 0; j < 4; j++) { for (let i = 0; i < 4; i++) { const x = i * k, y = j * k; const q = g.createLinearGradient(x, y, x + k, y + k); const s = t(0, 26) | 0; q.addColorStop(0, `rgb(${92 + s},${120 + s},${142 + s})`); q.addColorStop(.5, `rgb(${46 + s},${64 + s},${84 + s})`); q.addColorStop(1, `rgb(${70 + s},${94 + s},${114 + s})`); g.fillStyle = q; g.fillRect(x, y, k, k);
      if (t() < yoniq) { const r = t.dan(['#ffe2b4', '#fff3dc', '#cfe2ff', '#ffd49a', '#e8f1ff']); e.fillStyle = r; e.globalAlpha = t(.45, 1); e.fillRect(x + 6, y + 40, k - 12, k - 48); e.globalAlpha = 1; g.globalAlpha = .4; g.fillStyle = r; g.fillRect(x + 6, y + 40, k - 12, k - 48); g.globalAlpha = 1 }
      g.fillStyle = '#c4c9cc'; e.fillStyle = '#000'; for (const px of [0, k / 2]) { g.fillRect(x + px - 4, y, 8, k); e.fillRect(x + px - 5, y, 10, k); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + px + 4, y, 5, k); g.fillStyle = '#c4c9cc' } }
      g.fillStyle = '#5b636a'; g.fillRect(0, j * k, k * 4, 34); g.fillStyle = '#aab1b5'; g.fillRect(0, j * k, k * 4, 6); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, j * k + 34, k * 4, 6); e.fillStyle = '#000'; e.fillRect(0, j * k, k * 4, 38) }
  },
  // Zamonaviy minoralar, 8x8 plitka. Har qavat o‘zicha: qorong‘i, to‘liq yongan yoki bo‘lak-bo‘lak, shuning uchun panjara takrorlanib ko‘rinmaydi.
  // tur: oynavand (keng oyna), lenta (yaxlit tasma oyna), tik (tor baland tirqishlar).
  minora(g, e, t, k, yoniq, n, tur) {
    const W = k * n, NUR = [['#ffd9a0', '#ffc47a', '#ffe6bd'], ['#dfeaff', '#c4d8ff', '#f0f5ff'], ['#ffe9cc', '#fff4e2', '#ffd49a'], ['#9fd6ff', '#b8c4ff', '#d5f1ff']], DEV = { oynavand: '#59636e', lenta: '#a9adb4', tik: '#8d8a88' }[tur]; g.fillStyle = DEV; g.fillRect(0, 0, W, W); dog(g, W, W, 40, .1);
    for (let j = 0; j < n; j++) { const y = j * k, m = t(), ul = m < .24 ? .03 : m < .4 ? 1 : yoniq * t(.6, 1.5), P = t.dan(NUR), bir = t.dan(P), kuch = t(.5, 1); let nur = null, qol = 0;
      const oyna = (x, w, y0, h) => { const q = g.createLinearGradient(x, y0, x + w, y0 + h), s = t(0, 18) | 0; q.addColorStop(0, `rgb(${62 + s},${86 + s},${112 + s})`); q.addColorStop(.5, `rgb(${24 + s},${36 + s},${54 + s})`); q.addColorStop(1, `rgb(${44 + s},${62 + s},${84 + s})`); g.fillStyle = q; g.fillRect(x, y0, w, h); if (nur) { const c = nur, b = t(0, .4) * h; e.fillStyle = c; e.globalAlpha = kuch * t(.75, 1); e.fillRect(x, y0, w, h); e.globalAlpha = 1; g.globalAlpha = .4; g.fillStyle = c; g.fillRect(x, y0, w, h); g.globalAlpha = 1; if (t() < .3) { e.fillStyle = 'rgba(0,0,0,.45)'; e.fillRect(x, y0, w, b) } } };
      for (let i = 0; i < n; i++) { const x = i * k; if (qol-- <= 0) { nur = t() < ul ? (ul === 1 ? bir : t.dan(P)) : null; qol = t(0, 3) | 0 }
        if (tur === 'oynavand') { oyna(x, k, y + 26, k - 26); for (const c of [g, e]) { c.fillStyle = c === g ? '#8f98a1' : '#000'; for (const u of j % 3 ? [0, k / 2] : [0, k / 3, k * 2 / 3]) c.fillRect(x + u - 4, y + 20, 8, k) } }
        else if (tur === 'lenta') { oyna(x, k, y + k * .36, k * .56); for (const c of [g, e]) { c.fillStyle = c === g ? '#4d545c' : '#000'; c.fillRect(x - 3, y + k * .36, 6, k * .56) } }
        else for (const u of [.12, .56]) { if (t() < .25) nur = t() < ul ? t.dan(P) : null; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + k * u - 6, y + k * .1 - 4, k * .32 + 12, k * .8 + 8); oyna(x + k * u, k * .32, y + k * .1, k * .8) } }
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, y + (tur === 'lenta' ? k * .32 : 0), W, 5); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y + (tur === 'lenta' ? k * .92 : 20), W, 7) }
  },
};
for (const q of ['oynavand', 'lenta', 'tik']) JABHA[q] = (g, e, t, k, y, n) => JABHA.minora(g, e, t, k, y, n, q);
export function jabha(tur, yoniq = 0, { xona = yoniq > 0, kuch = 1.1, o = 1024, n = 4 } = {}) {// n: plitkadagi ustun va qavatlar soni
  const t = tasodif(tur.length * 77 + 13), { map, nur } = juft(o, o, (g, e) => { const K = o / 256 / n; g.scale(K, K); e.scale(K, K); JABHA[tur](g, e, t, 256, yoniq, n); don(g, 256 * n, 256 * n, 9000, .1); const q = g.createLinearGradient(0, 0, 0, 0); void q }, .5);
  const m = new T.MeshLambertMaterial({ map, vertexColors: true }); if (yoniq) { m.emissiveMap = nur; m.emissive = new T.Color(0xffffff); m.emissiveIntensity = kuch } else nur.dispose(); return xona ? xonalar(m, n, n) : m;
}
// Birinchi qavatdagi do‘konlar: 8 ta vitrina, lavha va soyabon. Plitka 27.2 x 4.2 m.
export function dokonlar(yoniq = true, nomlar = ['NON DO‘KONI', 'DORIXONA', 'CHOYXONA', 'KITOBLAR', 'MEVALAR', 'SARTAROSH', 'OSH MARKAZI', 'GULLAR'], kuch = 1.15, ich = null) {// ich: har vitrinaning [tepa, o‘rta, past] ranglari
  const t = tasodif(321), R = ['#b8402c', '#1c7a4b', '#8a5a22', '#24508c', '#d08a1f', '#7a3550', '#a83a22', '#30785f'], { map, nur } = juft(2048, 316, (g, e, w, h) => {
    g.fillStyle = '#6f6a63'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 256; g.fillStyle = '#2a2d31'; g.fillRect(x + 12, 88, 232, 210); const q = g.createLinearGradient(0, 96, 0, 292); (ich?.[i] ?? ['#ffe7bd', '#c08a52', '#4c3626']).forEach((c, k) => q.addColorStop([0, .6, 1][k], c)); if (yoniq) { g.fillStyle = q; g.fillRect(x + 18, 94, 220, 198); e.fillStyle = q; e.fillRect(x + 18, 94, 220, 198) } else { const o = g.createLinearGradient(x, 94, x + 200, 292); o.addColorStop(0, '#6f8493'); o.addColorStop(.5, '#27323c'); o.addColorStop(1, '#40505c'); g.fillStyle = o; g.fillRect(x + 18, 94, 220, 198) }
      for (const c of [g, e]) { for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { c.fillStyle = t.dan(['#8a2f2399', '#2f5a3a99', '#d9a44199', '#33333399', '#e8e0d099']); c.fillRect(x + 24 + k * 18, 160 + r * 42, 13, 26) } c.fillStyle = c === g ? '#1f2226' : '#000'; for (const px of [70, 128, 186]) c.fillRect(x + px, 88, 6, 210) }
      g.fillStyle = R[i]; g.fillRect(x + 8, 18, 240, 58); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 8, 76, 240, 12); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 8, 18, 240, 4); for (const c of yoniq ? [g, e] : [g]) { c.fillStyle = '#fff4dc'; c.font = '700 31px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nomlar[i], x + 128, 49, 220) } } don(g, w, h, 5000, .1);
  }, .5);
  const m = new T.MeshLambertMaterial({ map, vertexColors: true }); if (yoniq) { m.emissiveMap = nur; m.emissive = new T.Color(0xffffff); m.emissiveIntensity = kuch } else nur.dispose(); return m;
}
export const tomRasm = (r = '#5a5854') => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(256, 256, (g, w, h) => { g.fillStyle = r; g.fillRect(0, 0, w, h); dog(g, w, h, 30, .16); g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, w, 2); don(g, w, h, 4000, .16) }, true) });
export const suvoqRasm = (r = '#cfc8ba', d = .12) => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(256, 256, (g, w, h) => { g.fillStyle = r; g.fillRect(0, 0, w, h); dog(g, w, h, 26, .1); don(g, w, h, 9000, d) }, true) });
// Tunuka tom: tik choklar.
export const tunukaRasm = r => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(256, 128, (g, w, h) => { g.fillStyle = r; g.fillRect(0, 0, w, h); dog(g, w, h, 16, .14); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 32, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(i * 32 + 3, 0, 3, h) } don(g, w, h, 1500, .1) }, true) });

// ---------- Uylar ----------
// a.koshin (hovliUy): eshik atrofida koshinli kichik peshtoq, girih materiali kerak bo‘ladi.
// Hammasi Y (Yigma) ning mahalliy o‘qida chiziladi: old tomoni +z. a: { w, d, qavat, r (devor rangi), jabha, t (tasodif) }.
const kulr = [.62, .61, .58], qora = [.22, .22, .23];
export function tomJihoz(Y, t, w, d, h, { bak = true } = {}) {
  for (let i = 0; i < 2 + w / 12; i++) { const q = t(1.1, 2.2); Y.quti('tom', t(-w * .4, w * .4), h, t(-d * .3, d * .3), q, t(.8, 1.5), q * .8, { r: [1.2, 1.2, 1.2] }) }
  Y.quti('suvoq', t(-w * .25, w * .25), h, -d * .12, 4.4, 2.7, 3.6, { r: kulr, uv: [4, 4], tom: 'tom' }); if (bak && t() < .6) { const x = t(-w * .35, w * .35); Y.silindr('suvoq', x, h + .9, d * .2, .95, .95, 1.8, 10, { r: [.55, .6, .64] }); Y.aylanma('suvoq', x, h + 2.7, d * .2, [[.95, 0], [0, .35]], 10, { r: [.6, .65, .68] }); for (const k of [-.6, .6]) Y.quti('suvoq', x + k, h, d * .2, .14, .9, 1.2, { r: qora }) }
  if (t() < .7) { const x = t(-w * .3, w * .3), l = t(3, 6); Y.quti('suvoq', x, h, 0, .09, l, .09, { r: qora }); for (let i = 1; i < 4; i++) Y.quti('suvoq', x, h + l * (.5 + i * .13), 0, 1.7 - i * .3, .05, .05, { r: qora }) }
}
const parapet = (Y, w, d, h, r, e = .28, b = .95) => { for (const [x, z, a, c] of [[0, d / 2 - e / 2, w, e], [0, -d / 2 + e / 2, w, e], [w / 2 - e / 2, 0, e, d - 2 * e], [-w / 2 + e / 2, 0, e, d - 2 * e]]) Y.quti('suvoq', x, h, z, a, b, c, { r, uv: [4, 4] }) };
const karniz = (Y, w, d, h, r, chiq = .45, b = .4) => Y.quti('suvoq', 0, h, 0, w + chiq * 2, b, d + chiq * 2, { r, uv: [4, 4], tag: true });
// Haqiqiy hajmli balkon: pol, old panel, yonlari.
function balkon(Y, x, y, z, w, r, panel = 'suvoq') { Y.quti('suvoq', x, y - .16, z + .62, w, .16, 1.24, { r: kulr, uv: [4, 4], tag: true }); Y.quti(panel, x, y, z + 1.17, w, 1.02, .09, { r, uv: [3, 1.02] }); for (const k of [-1, 1]) Y.quti(panel, x + k * (w / 2 - .045), y, z + .58, .09, 1.02, 1.1, { r: kop(r, .85), uv: [3, 1.02] }) }
export function kirish(Y, x, z, r = [.5, .48, .45]) { Y.quti('suvoq', x, 0, z + 1, 3.4, .18, 2.4, { r: kulr, uv: [4, 4] }); Y.quti('suvoq', x, 2.75, z + 1, 3.6, .24, 2.4, { r, uv: [4, 4], tag: true }); for (const k of [-1.55, 1.55]) Y.quti('suvoq', x + k, .18, z + 2, .2, 2.6, .2, { r }); Y.quti('suvoq', x, .18, z + .06, 1.9, 2.4, .12, { r: [.2, .17, .15] }) }
const UV = [BAY * 4, QAVAT * 4];

export function panelUy(Y, a) {
  const { w, d, qavat, r, t } = a, zam = a.dokon ? 4.2 : 1.1, h = zam + qavat * QAVAT, uv = UV, ch = -(zam / uv[1]) + 1; const nb = Math.round(w / BAY);
  if (a.dokon) { Y.quti('dokon', 0, 0, .5, w, 4.2, d + 1, { r: [1, 1, 1], uv: [27.2, 4.2], tom: 'tom', siljish: [t(0, 8) | 0, 0].map(q => q / 8) }); Y.quti('suvoq', 0, 4.2, d / 2 + 1, w + .4, .22, 2.3, { r: kop(r, .8), uv: [4, 4], tag: true }) } else Y.quti('suvoq', 0, 0, 0, w + .3, zam, d + .3, { r: kop(r, .62), uv: [4, 4] });
  const S = [0, ch];
  for (const [zz, yy] of [[d / 2, 1], [-d / 2, -1]]) { const p = (x, y) => [x * yy, y, zz]; Y.tort('panel', p(-w / 2, zam), p(w / 2, zam), p(w / 2, h), p(-w / 2, h), [[0, S[1] + zam / uv[1]], [nb / 4, S[1] + zam / uv[1]], [nb / 4, S[1] + h / uv[1]], [0, S[1] + h / uv[1]]], r) }
  // Yon devorlarda naqshli mozaika: Toshkent panel uylarining belgisi.
  for (const k of [-1, 1]) { const x = k * w / 2, f = k * d / 2; Y.tort(a.naqsh ? 'naqsh' : 'suvoq', [x, zam, f], [x, zam, -f], [x, h, -f], [x, h, f], a.naqsh ? [[0, 0], [1, 0], [1, (h - zam) / d], [0, (h - zam) / d]] : [[0, 0], [d / 4, 0], [d / 4, h / 4], [0, h / 4]], a.naqsh ? [1, 1, 1] : r) }
  Y.tort('tom', [-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2], [[0, 0], [w / 8, 0], [w / 8, d / 8], [0, d / 8]]);
  // Zinapoya chiqib turgan ustunlari va lojiya to‘siqlari.
  for (let i = 0; i < nb; i++) { const x = -w / 2 + (i + .5) * w / nb; if (i % 4 === 1 || i % 4 === 2) { if (a.batafsil) for (let q = 0; q < qavat; q++) balkon(Y, x, zam + q * QAVAT + .12, d / 2, w / nb * .94, kop(r, t(.8, 1.05))) } }
  if (a.batafsil) for (let i = 2; i < nb; i += 4) { const x = -w / 2 + (i + 1.5) * w / nb; if (x < w / 2 - 2) { Y.quti('suvoq', x, zam, d / 2 + .18, .5, h - zam, .36, { r: kop(r, .74), uv: [4, 4], tom: false }); if (!a.dokon) kirish(Y, x, d / 2 + .1, kop(r, .7)) } }
  karniz(Y, w, d, h, kop(r, .78), .35, .3); parapet(Y, w, d, h + .3, r); tomJihoz(Y, t, w, d, h + .3); return h + 1;
}
export function klassikUy(Y, a) {
  const { w, d, qavat, r, t } = a, zam = 4.4, h = zam + qavat * QAVAT, k = w / Math.round(w / BAY) / BAY, uv = [BAY * 4 * k, QAVAT * 4], s = 1 - zam / uv[1];
  if (a.dokon) Y.quti('dokon', 0, 0, 0, w + .5, 4.2, d + .5, { uv: [27.2, 4.2], siljish: [(t(0, 8) | 0) / 8, 0] }); else { Y.quti('suvoq', 0, 0, 0, w + .5, 4.2, d + .5, { r: kop(r, .72), uv: [4, 4] }); for (let i = 1; i < 7; i++) Y.quti('suvoq', 0, i * .6, 0, w + .56, .05, d + .56, { r: kop(r, .4), tom: false }) }
  Y.quti('suvoq', 0, 4.2, 0, w + 1, .3, d + 1, { r: kop(r, 1.05), uv: [4, 4], tag: true }); Y.quti(a.jabha ?? 'klassik', 0, zam, 0, w, h - zam, d, { r, uv, tom: 'tom', siljish: [0, s] });
  Y.quti('suvoq', 0, h - .15, 0, w + .7, .3, d + .7, { r: kop(r, 1.05), uv: [4, 4], tag: true }); karniz(Y, w, d, h + .3, kop(r, 1.1), .85, .34); if (a.batafsil) { const n = Math.round(w / 1.1); for (let i = 0; i < n; i++) Y.quti('suvoq', -w / 2 + (i + .5) * w / n, h + .02, d / 2 + .55, .2, .28, .5, { r: kop(r, .95) }) }
  // O‘rtadagi ravoqli kirish va uchburchak peshtoq.
  if (a.batafsil) { Y.quti('suvoq', 0, 0, d / 2 + .7, 5.4, 6.2, 1.2, { r: kop(r, .95), uv: [4, 4] }); Y.ravoq('suvoq', 0, 0, d / 2 + 1.34, 5, 5.6, 2.6, 4.2, .9, { r: kop(r, 1.02), uv: [4, 4] }); const y = 6.2, z = d / 2 + 1.5; Y.quti('suvoq', 0, y, d / 2 + .75, 6.2, .3, 1.6, { r, tag: true }); Y.uch('suvoq', [-3.1, y + .3, z], [3.1, y + .3, z], [0, y + 1.7, z], null, kop(r, .95)); Y.tort('suvoq', [-3.1, y + .3, z], [0, y + 1.7, z], [0, y + 1.7, d / 2], [-3.1, y + .3, d / 2], null, r); Y.tort('suvoq', [0, y + 1.7, z], [3.1, y + .3, z], [3.1, y + .3, d / 2], [0, y + 1.7, d / 2], null, r);
    for (const x of [-w * .36, w * .36]) for (let q = 1; q < qavat; q += 2) balkon(Y, x, zam + q * QAVAT + .3, d / 2, BAY * 1.1, kop(r, .55)) }
  // To‘rt nishabli tom.
  const y = h + .64, b = Math.min(d * .3, 4), e = w / 2 + .7, f = d / 2 + .7, g = Math.max(.5, e - f), U = (l, s) => [[0, 0], [l / 8, 0], [l / 8, s], [0, s]];
  Y.tort('tunuka', [-e, y, f], [e, y, f], [g, y + b, 0], [-g, y + b, 0], [[0, 0], [w / 8, 0], [w / 8 * .8, 1.6], [w / 8 * .2, 1.6]]); Y.tort('tunuka', [e, y, -f], [-e, y, -f], [-g, y + b, 0], [g, y + b, 0], [[0, 0], [w / 8, 0], [w / 8 * .8, 1.6], [w / 8 * .2, 1.6]]); Y.uch('tunuka', [e, y, f], [e, y, -f], [g, y + b, 0], [[0, 0], [d / 8, 0], [d / 16, 1.6]]); Y.uch('tunuka', [-e, y, -f], [-e, y, f], [-g, y + b, 0], [[0, 0], [d / 8, 0], [d / 16, 1.6]]); void U;
  for (let i = 0; i < 3; i++) Y.quti('suvoq', t(-g, g) * .8, y + b * .55, t() < .5 ? 1.2 : -1.2, .7, b * .75, .7, { r: [.6, .42, .34], uv: [4, 4] }); return y + b;
}
export function ofisUy(Y, a) {
  const { w, d, qavat, r, t } = a, n = a.plitka ?? 4, uv = [BAY * n, QAVAT * n], m = a.jabha ?? 'ofis', [su, sv] = a.siljish ?? [0, 0]; let y = 0; Y.quti(a.dokon ? 'dokon' : 'suvoq', 0, 0, 0, w + .2, 4.2, d + .2, { r: a.dokon ? [1, 1, 1] : [.3, .31, .33], uv: a.dokon ? [27.2, 4.2] : [4, 4] }); Y.quti('suvoq', 0, 4.2, 0, w + 1.6, .35, d + 1.6, { r: [.75, .76, .78], uv: [4, 4], tag: true, tom: 'tom' }); y = 4.55;
  const qism = qavat > 9 ? [[1, .58], [.8, .3], [.56, .12]] : [[1, 1]]; for (const [k, f] of qism) { const h = Math.max(1, Math.round(qavat * f)) * QAVAT, W = Math.round(w * k / BAY * 2) / 2 * BAY, G = Math.round(d * k / BAY * 2) / 2 * BAY; Y.quti(m, 0, y, 0, W, h, G, { r, uv, tom: 'tom', siljish: [su / n, 1 - (y % uv[1]) / uv[1] + sv / n] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.quti('suvoq', sx * (W / 2 - .1), y, sz * (G / 2 - .1), .7, h + .6, .7, { r: a.ust ?? [.72, .74, .77], uv: [4, 4] }); Y.quti('suvoq', 0, y + h, 0, W + .5, .5, G + .5, { r: a.ust ?? [.72, .74, .77], uv: [4, 4], tag: true, tom: 'tom' }); if (a.neon) for (const [x, z, p, q] of [[0, G / 2 + .3, W + .6, .08], [0, -G / 2 - .3, W + .6, .08], [W / 2 + .3, 0, .08, G + .6], [-W / 2 - .3, 0, .08, G + .6]]) Y.quti('neon', x, y + h + .12, z, p, .22, q, { r: a.neon, tom: false }); y += h + .5 }
  tomJihoz(Y, t, w * qism.at(-1)[0] * .8, d * qism.at(-1)[0] * .8, y, { bak: false }); if (qavat > 9) { Y.quti('suvoq', 0, y, 0, .3, 9, .3, { r: [.6, .6, .62], engash: .3 }); if (a.neon) Y.quti('neon', 0, y + 9, 0, .35, .35, .35, { r: [6, .4, .3] }) } return y;
}

// ---------- Joylashtirish ----------
// Band joylar ro‘yxati: burilgan to‘rtburchaklar bir-biriga va yo‘lga kirib qolmasin.
export class Joylar {
  constructor() { this.q = [] }
  static uch({ x, z, w, d, a }) { const c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c + j * d / 2 * s, z - i * w / 2 * s + j * d / 2 * c]) }
  kesadi(p, q) { const R = (Math.hypot(p.w, p.d) + Math.hypot(q.w, q.d)) / 2; if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 > R * R) return false; const A = Joylar.uch(p), B = Joylar.uch(q); for (const o of [p, q]) for (const b of [o.a, o.a + Math.PI / 2]) { const c = Math.cos(b), s = -Math.sin(b), P = L => { const v = L.map(e => e[0] * c + e[1] * s); return [Math.min(...v), Math.max(...v)] }, [a0, a1] = P(A), [b0, b1] = P(B); if (a1 <= b0 || b1 <= a0) return false } return true }
  // yolgacha: to‘rtburchakning har nuqtasi yo‘l o‘rtasidan shuncha uzoq bo‘lishi kerak.
  mumkin(p, yolgacha = DEVOR + 8) {
    const n = Math.max(2, Math.ceil(p.w / 7)), m = Math.max(2, Math.ceil(p.d / 7)), c = Math.cos(p.a), s = Math.sin(p.a), L = yolgacha * yolgacha;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (i && j && i < n && j < m) continue; const lx = (i / n - .5) * p.w, lz = (j / m - .5) * p.d, x = p.x + lx * c + lz * s, z = p.z - lx * s + lz * c; for (let k = 0; k < N; k += 2) if ((X[k] - x) ** 2 + (Z[k] - z) ** 2 < L) return false } return !this.q.some(q => this.kesadi(p, q));
  }
  qosh(p) { this.q.push(p); return p }
  band(x, z, r = 1) { return this.q.some(q => { const dx = x - q.x, dz = z - q.z, c = Math.cos(q.a), s = Math.sin(q.a); return Math.abs(dx * c - dz * s) < q.w / 2 + r && Math.abs(dx * s + dz * c) < q.d / 2 + r }) }
}
// Yo‘l bo‘ylab ikki tomonga qatorlab joy tanlash: tanla(s, t) -> { w, d, ch (devordan orqaga) } yoki null. Old tomoni yo‘lga qaraydi.
export function qator(J, tas, tanla, { oraliq = 5, joyla }) {
  for (const t of [1, -1]) for (let s = tas(0, 14); s < UZUNLIK - 4;) { const e = tanla(s, t); if (!e) { s += 12; continue } const o = s + e.w / 2, n = nuqta(o, t * (DEVOR + e.ch + e.d / 2)), p = { x: n.x, z: n.z, w: e.w, d: e.d, a: n.yaw + (t > 0 ? 0 : Math.PI), s: o, t, ...e }; if (J.mumkin(p, DEVOR + Math.min(e.ch, 9) - .5)) { J.qosh(p); joyla(p); s += e.w + tas(oraliq * .6, oraliq * 1.6) } else s += 4 }
}
void [aralash, rgb, H, TX, TZ, yaqin];

// ---------- Tog‘ uyi ----------
export const yogochRasm = () => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(512, 512, (g, w, h) => { g.fillStyle = '#8a5f3b'; g.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) { const y = j * h / 12, q = g.createLinearGradient(0, y, 0, y + h / 12); q.addColorStop(0, '#5f3e24'); q.addColorStop(.3, '#a5764a'); q.addColorStop(.75, '#7d5534'); q.addColorStop(1, '#2f1d10'); g.fillStyle = q; g.fillRect(0, y, w, h / 12); for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(40,22,8,${Math.random() * .3})`; g.fillRect(Math.random() * w, y + 4 + Math.random() * (h / 12 - 10), 30 + Math.random() * 150, 1.4) } } don(g, w, h, 5000, .12) }, true) });
export const toshRasm = () => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(512, 512, (g, w, h) => { g.fillStyle = '#4d4a45'; g.fillRect(0, 0, w, h); for (let j = 0; j < 9; j++) for (let i = -1; i < 7; i++) { const k = 110 + Math.random() * 60 | 0, x = i * 86 + (j % 2) * 43 + Math.random() * 10, y = j * 57; g.fillStyle = `rgb(${k},${k - 5},${k - 14})`; g.beginPath(); g.roundRect(x + 3, y + 3, 78 + Math.random() * 6, 50, 14); g.fill() } dog(g, w, h, 26, .16); don(g, w, h, 12000, .2) }, true) });
// Bitta derazali kichik panel: 1x1 plitka.
export const derazaRasm = (yoniq = true) => { const t = tasodif(17), { map, nur } = juft(256, 256, (g, e) => { g.fillStyle = '#4a2f1b'; g.fillRect(0, 0, 256, 256); deraza(g, e, t, 26, 26, 204, 204, { yoniq, rom: '#d9c6a4', tokcha: false, foyda: .5 }) }), m = new T.MeshLambertMaterial({ map, vertexColors: true }); if (yoniq) { m.emissiveMap = nur; m.emissive = new T.Color(0xffc890); m.emissiveIntensity = .75 } else nur.dispose(); return m };
export function dacha(Y, a) {
  const { w, d, t } = a, r = kop([1, .95, .88], t(.8, 1.15)), h = 5.4, b = 4.3 * d / 9, e = 1.3, y0 = .9, D = (x, y, k, W = 1.5, H = 1.5) => Y.tort('deraza', [x - W / 2, y, k], [x + W / 2, y, k], [x + W / 2, y + H, k], [x - W / 2, y + H, k]);
  Y.quti('tosh', 0, -2.5, 0, w + .5, 2.5 + y0, d + .5, { uv: [4, 4] }); Y.quti('yogoch', 0, y0, 0, w, h - y0, d, { r, uv: [4, 3], tom: false }); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) Y.quti('yogoch', x, y0, z, .4, h - y0, .4, { r: kop(r, .7), uv: [4, 3], tom: false });
  // Uchburchak old va orqa devor, keyin ikki nishabli tom.
  for (const k of [1, -1]) Y.uch('yogoch', [-k * w / 2, h, k * d / 2], [k * w / 2, h, k * d / 2], [0, h + b * 1.12, k * d / 2], [[0, 0], [w / 4, 0], [w / 8, b / 3]], r); const E = w / 2 + e, Z0 = d / 2 + e, yE = h - b * 1.12 * e / (w / 2), yT = h + b * 1.12 + .1;
  for (const k of [1, -1]) { const A = [k * E, yE, k * Z0], B = [k * E, yE, -k * Z0], C = [0, yT, -k * Z0], F = [0, yT, k * Z0], u = [[0, 0], [d / 6, 0], [d / 6, 1.4], [0, 1.4]], p = q => [q[0], q[1] - .28, q[2]]; Y.tort('tunuka', A, B, C, F, u); Y.tort('yogoch', p(B), p(A), p(F), p(C), u, kop(r, .45)); Y.tort('yogoch', p(A), A, F, p(F), null, kop(r, .5)); Y.tort('yogoch', B, p(B), p(C), C, null, kop(r, .5)); Y.tort('yogoch', p(A), p(B), B, A, null, kop(r, .5)) }
  // Ayvon: ustunlar, panjara, zina.
  const z = d / 2; Y.quti('yogoch', 0, y0 - .2, z + 1.1, w, .2, 2.2, { r: kop(r, .8), uv: [4, 3], tag: true }); Y.quti('yogoch', 0, 3.3, z + .8, w * .7, .16, 1.6, { r: kop(r, .8), uv: [4, 3], tag: true }); for (const x of [-w / 2 + .15, -w / 6, w / 6, w / 2 - .15]) Y.quti('yogoch', x, y0, z + 2, .2, Math.abs(x) > w / 4 ? 1 : 2.4, .2, { r: kop(r, .7) }); for (const [y, zz, W] of [[y0 + .9, z + 2, w], [4.25, z + 1.5, w * .7]]) { Y.quti('yogoch', 0, y, zz, W, .1, .1, { r: kop(r, .65) }); const n = Math.round(W / .5); for (let i = 0; i <= n; i++) Y.quti('yogoch', -W / 2 + i * W / n, y - .85, zz, .06, .85, .06, { r: kop(r, .6), tom: false }) }
  for (const x of [-w * .32, w * .32]) D(x, 1.6, z + .03); D(0, 3.6, z + .03, 1.6, 1.8); D(0, 6, z + .03, 1.1, 1.1); Y.quti('yogoch', 0, y0, z + .04, 1.2, 2.1, .08, { r: kop(r, .35) }); for (const k of [1, -1]) for (const q of [-d * .25, d * .25]) Y.tort('deraza', [k * (w / 2 + .03), 1.7, q + k * .7], [k * (w / 2 + .03), 1.7, q - k * .7], [k * (w / 2 + .03), 3.1, q - k * .7], [k * (w / 2 + .03), 3.1, q + k * .7]);
  Y.quti('tosh', w * .28, h, -d * .2, 1, b + 1.6, 1, { uv: [4, 4] }); Y.quti('tosh', w * .28, h + b + 1.6, -d * .2, 1.3, .2, 1.3, { r: [.7, .7, .7], tag: true });
}
// ---------- Sharq hovlisi ----------
// Ko‘p qavatli mahalliy uy: tekis tom, koshin belbog‘, peshtoqli o‘yma eshik va yuqori qavatda ustunli ayvon. a.ayvon: 1 (chapda), -1 (o‘ngda), 0 (butun eni).
export function sharqUy(Y, a) {
  const { w, d, qavat, r, t, ayvon = 0 } = a, zam = 4.2, h = zam + qavat * QAVAT, n = Math.round(w / BAY), uv = [w / n * 4, QAVAT * 4], yog = [.44, .28, .16], z = d / 2; Y.quti(a.dokon ? 'dokon' : 'suvoq', 0, 0, 0, w + .3, zam, d + .3, { r: a.dokon ? [1, 1, 1] : kop(r, .92), uv: a.dokon ? [27.2, 4.2] : [4, 4], siljish: a.dokon ? [(t(0, 8) | 0) / 8, 0] : [0, 0] }); Y.quti('suvoq', 0, zam - .1, 0, w + .7, .3, d + .7, { r: kop(r, 1.08), uv: [4, 4], tag: true });
  Y.quti('sharq', 0, zam, 0, w, h - zam, d, { r, uv, tom: 'tom', siljish: [0, 1 - zam / uv[1]] }); Y.quti('girih', 0, h, 0, w + .12, .9, d + .12, { uv: [2.2, 2.2], tom: 'tom' }); Y.quti('suvoq', 0, h + .9, 0, w + .5, .28, d + .5, { r: kop(r, 1.08), uv: [4, 4], tag: true, tom: 'tom', tomR: [.9, .78, .6] }); if (!a.batafsil) return h + 1.2;
  // Peshtoq va eshik.
  const ex = ayvon ? ayvon * w * .3 : 0; Y.quti('suvoq', ex, 0, z + .25, 5, zam + 1.6, 1, { r: kop(r, 1.06), uv: [4, 4] }); Y.ravoq('girih', ex, 0, z + .8, 4.7, zam + 1.4, 2.8, 3.8, .1, { uv: [3, 3], orqa: 'suvoq', orqaR: kop(r, .6) }); Y.tort('eshik', [ex - 1.05, .1, z + .8], [ex + 1.05, .1, z + .8], [ex + 1.05, 3, z + .8], [ex - 1.05, 3, z + .8]);
  // Ayvon: o‘yma ustunlar, panjara va to‘sinli tom.
  const W = ayvon ? w * .5 : w * .94, x0 = ayvon ? -ayvon * (w - W) / 2 : 0, y0 = zam + .2, H = h - y0 + .25, m = Math.max(3, Math.round(W / 3.2)); Y.quti('suvoq', x0, y0 - .28, z + 1, W, .28, 2.1, { r: yog, uv: [4, 4], tag: true, tom: 'tom' }); Y.quti('suvoq', x0, y0 + H, z + 1.1, W + .5, .34, 2.7, { r: yog, uv: [4, 4], tag: true, tom: 'tom' }); Y.quti('suvoq', x0, y0 + .85, z + 1.92, W, .09, .1, { r: yog }); Y.quti('suvoq', x0, y0 + .16, z + 1.92, W, .07, .08, { r: yog });
  for (let i = 0; i <= m; i++) { const x = x0 - W / 2 + .2 + i * (W - .4) / m; Y.aylanma('suvoq', x, y0, z + 1.9, [[.2, 0], [.2, .25], [.09, .45], [.15, 1], [.1, H - 1], [.28, H - .45], [.28, H]], 7, { r: yog }); if (i < m) for (let q = 1; q < 5; q++) Y.quti('suvoq', x + q * (W - .4) / m / 5, y0 + .2, z + 1.92, .07, .66, .06, { r: yog, tom: false }) } for (let i = 0; i < W / 1.4; i++) Y.quti('suvoq', x0 - W / 2 + .5 + i * 1.4, y0 + H - .16, z + 1.5, .14, .16, 2.2, { r: kop(yog, .8), tag: true });
  return h + 1.2;
}
export const eshikRasm = () => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(256, 512, (g, w, h) => { g.fillStyle = '#6b4322'; g.fillRect(0, 0, w, h); for (const x of [0, 128]) { g.fillStyle = '#4c2d14'; g.fillRect(x + 6, 6, 116, h - 12); for (let j = 0; j < 4; j++) { g.fillStyle = '#7f5430'; g.fillRect(x + 18, 22 + j * 122, 92, 104); for (const [r, c] of [[40, '#573518'], [28, '#94683d'], [14, '#4a2b12']]) for (const b of [0, Math.PI / 4]) { g.save(); g.translate(x + 64, 74 + j * 122); g.rotate(b); g.fillStyle = c; g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore() } } } don(g, w, h, 3000, .15) }) });
export function hovliUy(Y, a) {
  const { w, d, r, t, qavat = 1 } = a, h = 3.7 * qavat + .5; Y.quti('suvoq', 0, 0, 0, w, h, d, { r, uv: [4, 4], tom: 'tom', tomR: [.9, .78, .6] }); Y.quti('suvoq', 0, 0, 0, w + .2, .7, d + .2, { r: kop(r, .7), uv: [4, 4] }); for (const [x, z, p, q] of [[0, d / 2 - .15, w, .3], [0, -d / 2 + .15, w, .3], [w / 2 - .15, 0, .3, d - .6], [-w / 2 + .15, 0, .3, d - .6]]) Y.quti('suvoq', x, h, z, p, .5, q, { r: kop(r, 1.04), uv: [4, 4] });
  // Yon va orqa derazalar.
  const D = (x, y, z, ux, uz) => { Y.tort('deraza', [x - ux * .5, y, z - uz * .5], [x + ux * .5, y, z + uz * .5], [x + ux * .5, y + 1.4, z + uz * .5], [x - ux * .5, y + 1.4, z - uz * .5]); Y.quti('suvoq', x, y + 1.4, z, .22 + Math.abs(ux) * 1.2, .15, .22 + Math.abs(uz) * 1.2, { r: [.4, .26, .15], tag: true }) }; for (let q = 0; q < qavat; q++) { const y = 1.4 + q * 3.7; for (const v of [-d * .25, d * .22]) { D(w / 2 + .03, y, v, 0, -1); D(-w / 2 - .03, y, v, 0, 1) } for (let x = -w / 2 + 2.4; x < w / 2 - 1.5; x += 4.4) D(x, y, -d / 2 - .03, -1, 0) }
  // To‘sin uchlari va tarnov.
  for (let i = 0; i < w / 1.3; i++) Y.quti('suvoq', -w / 2 + .7 + i * 1.3, h - .5, d / 2 + .2, .16, .16, .5, { r: [.36, .23, .13], tag: true });
  const E = a.ayvon ? w * .22 : 0, ex = a.ayvon ? -w * .3 : 0; if (a.koshin && qavat === 1) { Y.quti('suvoq', ex, 0, d / 2 - .1, 4.2, h + 1.2, .9, { r: kop(r, 1.05), uv: [4, 4] }); Y.ravoq('girih', ex, 0, d / 2 + .42, 3.9, h + 1, 2.4, 3.5, .06, { uv: [4, 4], orqa: 'suvoq', orqaR: kop(r, .6) }) } else Y.quti('suvoq', ex, 0, d / 2 + .15, 2.8, 3.3, .5, { r: kop(r, 1.08), uv: [4, 4] }); Y.tort('eshik', [ex - .95, .1, d / 2 + .42], [ex + .95, .1, d / 2 + .42], [ex + .95, 2.8, d / 2 + .42], [ex - .95, 2.8, d / 2 + .42]);
  for (let q = 0; q < qavat; q++) for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3.1) { if (a.ayvon && x > E - w * .3 || (!q && Math.abs(x - ex) < 2.2)) continue; const y = 1.3 + q * 3.7, z = d / 2 + .03; Y.tort('deraza', [x - .55, y, z], [x + .55, y, z], [x + .55, y + 1.5, z], [x - .55, y + 1.5, z]); Y.quti('suvoq', x, y + 1.5, d / 2 + .06, 1.5, .16, .2, { r: [.4, .26, .15], tag: true }); Y.quti('suvoq', x, y - .14, d / 2 + .08, 1.4, .12, .24, { r: kop(r, 1.1) }) }
  // Ayvon: o‘yma ustunlar ustidagi to‘sinli tom.
  if (a.ayvon) { const W = w * .52, x0 = w / 2 - W / 2 - .2, z = d / 2; Y.quti('suvoq', x0, 0, z + 1.6, W, .45, 3.2, { r: kop(r, .85), uv: [4, 4] }); Y.quti('suvoq', x0, h - .35, z + 1.7, W + .6, .35, 3.8, { r: [.42, .28, .16], uv: [4, 4], tag: true, tom: 'tom' }); for (let i = 0; i < 4; i++) { const x = x0 - W / 2 + .3 + i * (W - .6) / 3; Y.aylanma('suvoq', x, .45, z + 3, [[.24, 0], [.24, .3], [.1, .5], [.17, 1.1], [.11, h - 1.6], [.3, h - 1], [.3, h - .8]], 8, { r: [.42, .27, .15] }) } Y.tort('suvoq', [x0 - W / 2, .45, z + .02], [x0 + W / 2, .45, z + .02], [x0 + W / 2, h - .35, z + .02], [x0 - W / 2, h - .35, z + .02], null, kop(r, .55)); for (const k of [-W * .25, W * .25]) Y.tort('eshik', [x0 + k - .7, .45, z + .06], [x0 + k + .7, .45, z + .06], [x0 + k + .7, 2.7, z + .06], [x0 + k - .7, 2.7, z + .06]) }
  if (t() < .4) Y.aylanma('suvoq', t(-w * .3, w * .3), h, -d * .15, [[1.1, 0], [1.05, .5], [.7, 1], [0, 1.25]], 12, { r: kop(r, 1.05) }); return h;
}
