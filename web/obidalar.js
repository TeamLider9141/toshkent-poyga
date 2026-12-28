// Toshkentning taniqli binolari, bozor rastalari va odamlar. Bino Yigma ning mahalliy o‘qida chiziladi, old tomoni +z.
import * as T from 'three';
import { rasm, tasodif, don, dog, kop, aralash, shaffof } from './asos.js';
import { bargMaterial, otTuri } from './daraxt.js';

const lam = (map, o = {}) => new T.MeshLambertMaterial({ map, vertexColors: true, ...o });
const yulduz = (g, r, c) => { g.fillStyle = c; for (const b of [0, Math.PI / 4]) { g.save(); g.rotate(b); g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore() } };
// Pastdan yoritilgan devor: nur yerdan tepaga so‘nadi.
const pastNur = (a = '#ffd9a0', b = '#6b4a2c') => rasm(4, 128, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, a); q.addColorStop(.45, b); q.addColorStop(1, '#2a1e16'); g.fillStyle = q; g.fillRect(0, 0, w, h) });
// Oqshomgi obidalar materiallari: { koshin, asos, oq, tilla, panjara, yozuv, moviy, mato, meva }.
export function obidaMat() {
  const koshin = rasm(1024, 512, (g, w, h) => {// bitta plitka: 8 qovurg‘a orasi, har birida pastdan tepaga maydalashadigan yulduzlar
    for (let i = 0; i < 8; i++) {
      const x = i * 128; const q = g.createLinearGradient(x, 0, x + 128, 0); q.addColorStop(0, '#0f6f88'); q.addColorStop(.5, '#23b3b6'); q.addColorStop(1, '#0f6f88'); g.fillStyle = q; g.fillRect(x, 0, 128, h);
      for (let j = 0; j < 9; j++) { const y = h - 30 - j * 57, r = 25; g.save(); g.translate(x + 64, y); yulduz(g, r, '#f1ead6'); yulduz(g, r * .8, '#12558f'); yulduz(g, r * .5, '#f1ead6'); yulduz(g, r * .34, j % 2 ? '#e8b64c' : '#1b9fa6'); g.restore(); for (const k of [24, 108]) for (const [e, c] of [[13, '#0d4f7c'], [9, '#e9e2cd'], [5, '#1b9fa6']]) { g.save(); g.translate(x + k, y - 28); g.rotate(Math.PI / 4); g.fillStyle = c; g.fillRect(-e, -e, e * 2, e * 2); g.restore() } }
      g.fillStyle = '#eee5cc'; g.fillRect(x, 0, 7, h); g.fillStyle = 'rgba(0,20,30,.35)'; g.fillRect(x + 7, 0, 5, h);
    } don(g, w, h, 9000, .16);
  }, true, 8);
  const asos = rasm(1024, 256, (g, w, h) => { g.fillStyle = '#d8c7a4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 128, A = (g, k) => { g.beginPath(); g.moveTo(x + 24 - k, h); g.lineTo(x + 24 - k, 124); g.quadraticCurveTo(x + 28, 66 - k, x + 64, 42 - k); g.quadraticCurveTo(x + 100, 66 - k, x + 104 + k, 124); g.lineTo(x + 104 + k, h); g.fill() }; g.fillStyle = '#1f7f92'; A(g, 9); const q = g.createLinearGradient(0, 40, 0, h); q.addColorStop(0, '#6b4a26'); q.addColorStop(1, '#ffd99a'); g.fillStyle = q; A(g, 0); g.fillStyle = '#1c6d86'; g.fillRect(x, 10, 128, 16) } }, true, 8);
  // “O‘zbekiston” mehmonxonasining panjarali jabhasi: har xonada chuqur katak, ba’zisida chiroq.
  const t = tasodif(91), nur = document.createElement('canvas'); nur.width = nur.height = 512; const e = nur.getContext('2d'); e.fillStyle = '#1c140c'; e.fillRect(0, 0, 512, 512);
  const panjara = rasm(512, 512, (g, w) => { g.fillStyle = '#cfc4ad'; g.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 64, y = j * 64; g.fillStyle = '#3a3733'; g.beginPath(); g.moveTo(x + 32, y + 3); g.lineTo(x + 59, y + 18); g.lineTo(x + 59, y + 50); g.lineTo(x + 32, y + 61); g.lineTo(x + 5, y + 50); g.lineTo(x + 5, y + 18); g.fill(); g.fillStyle = '#51595f'; g.fillRect(x + 14, y + 19, 36, 28); if (t() < .5) { const r = t.dan(['#ffcf8c', '#ffe3b5', '#f6ad62']); g.fillStyle = e.fillStyle = r; g.fillRect(x + 14, y + 19, 36, 28); e.fillRect(x + 14, y + 19, 36, 28) } for (const c of [g, e]) { c.fillStyle = c === g ? '#cfc4ad' : '#1c140c'; c.fillRect(x + 30, y, 4, 64) } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 60, 64, 4) } dog(g, w, w, 12, .1) }, true, 8);
  const pn = new T.CanvasTexture(nur); pn.colorSpace = T.SRGBColorSpace; pn.wrapS = pn.wrapT = T.RepeatWrapping; pn.anisotropy = 8;
  const oqNur = pastNur(), moviyNur = pastNur('#58d6d8', '#14606c');
  return {
    koshin: lam(koshin, { emissiveMap: koshin, emissive: 0xffffff, emissiveIntensity: .42 }), asos: lam(asos, { emissiveMap: asos, emissive: 0xffb866, emissiveIntensity: .5 }),
    oq: lam(null, { color: 0xe4dac6, emissiveMap: oqNur, emissive: 0xffffff, emissiveIntensity: .62 }), moviy: lam(null, { color: 0x1f8fa8, emissiveMap: moviyNur, emissive: 0xffffff, emissiveIntensity: .5 }), tilla: lam(null, { color: 0xe8b64c, emissive: 0xe8b64c, emissiveIntensity: .5 }),
    panjara: lam(panjara, { emissiveMap: pn, emissive: 0xffffff, emissiveIntensity: .95 }),
    yozuv: new T.MeshBasicMaterial({ vertexColors: true, map: rasm(1024, 96, (g, w, h) => { g.fillStyle = '#0c0f14'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2a8'; g.font = '700 80px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '26px'; g.fillText('O‘ZBEKISTON', w / 2, h / 2 + 5) }) }),
    mato: lam(rasm(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f3ecdc' : '#b9b9b9'; g.fillRect(i * 32, 0, 32, h) } const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,.05)'); q.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }, true), { emissive: 0x2a1c10, side: T.DoubleSide }),
    meva: mevaRasm(true),
  };
}
// Rasta ustidagi meva va sabzavotlar to‘dasi.
export const mevaRasm = yoniq => { const t = tasodif(58), m = rasm(256, 64, (g, w, h) => { g.fillStyle = '#4a3420'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const c = [['#c93a22', '#e8583a'], ['#e08a1e', '#f6b23e'], ['#6f9a2c', '#9cc24a'], ['#7a2340', '#a33a5c'], ['#e4c33a', '#f7e070'], ['#c94a2a', '#ef7a4a'], ['#4f7f2f', '#7fae4a'], ['#d9a066', '#efc48c']][i]; for (let k = 0; k < 60; k++) { g.fillStyle = c[k % 2]; g.beginPath(); g.arc(i * 32 + t(4, 28), t(4, h - 4), t(3, 5), 0, 7); g.fill() } } }, true); return lam(m, yoniq ? { emissiveMap: m, emissive: 0xffd9a8, emissiveIntensity: .5 } : {}) };

// ---------- Chorsu ----------
// Katta qovurg‘ali gumbaz, tagida ravoqli halqa va sakkizta yon gumbazcha.
export function chorsu(Y) {
  const kes = Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 1.5; return [38 * Math.pow(Math.cos(a), .92), 11 + 25 * Math.sin(a)] }); kes.push([0, 36.2]);
  Y.aylanma('koshin', 0, 0, 0, kes, 128, { uv: [4, 25], qovurga: [32, .05] }); Y.aylanma('asos', 0, 0, 0, [[39.4, 0], [38.6, 10.4]], 48, { uv: [3, 10.4] }); Y.aylanma('oq', 0, 10.2, 0, [[38.6, 0], [40.6, .4], [40.6, 1.3], [37.4, 1.5]], 48); Y.aylanma('oq', 0, 34.6, 0, [[7.4, 0], [6.4, 1.2], [4.6, 1.5]], 24); Y.aylanma('tilla', 0, 36, 0, [[1.9, 0], [1.1, 1.4], [1.9, 2.6], [.4, 4], [.9, 5], [0, 7.6]], 12);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39, x = Math.cos(a) * 44, z = Math.sin(a) * 44; Y.aylanma('asos', x, 0, z, [[6.6, 0], [6.5, 6.4]], 20, { uv: [.6, 6.4] }); Y.aylanma('oq', x, 6.2, z, [[6.5, 0], [7, .2], [7, .7], [6, .8]], 20); Y.aylanma('koshin', x, 6.8, z, [[6, 0], [5.6, 1.7], [4.3, 3.3], [2.2, 4.4], [0, 4.9]], 32, { uv: [2, 6], qovurga: [16, .06] }); Y.aylanma('tilla', x, 11.6, z, [[.4, 0], [.2, .7], [.4, 1.2], [0, 2.2]], 8) }
}
// Bozor rastasi: yog‘och ustunlar, yo‘l-yo‘l soyabon, meva-sabzavot tokchasi. w: bo‘yi.
export function rasta(Y, w, t) {
  const c = t.dan([[1, .42, .32], [.36, .62, .9], [.45, .85, .5], [1, .76, .3], [.86, .45, .75]]), y = 2.75;
  for (const x of [-w / 2 + .1, 0, w / 2 - .1]) { Y.quti('suvoq', x, 0, 1.25, .1, y - .35, .1, { r: [.34, .22, .13], tom: false }); Y.quti('suvoq', x, 0, -1.1, .1, y, .1, { r: [.34, .22, .13], tom: false }) }
  Y.tort('mato', [-w / 2 - .2, y - .45, 1.75], [w / 2 + .2, y - .45, 1.75], [w / 2 + .2, y + .15, -1.3], [-w / 2 - .2, y + .15, -1.3], [[0, 0], [w / 4, 0], [w / 4, 1], [0, 1]], c); Y.tort('mato', [-w / 2 - .2, y - .85, 1.77], [w / 2 + .2, y - .85, 1.77], [w / 2 + .2, y - .45, 1.75], [-w / 2 - .2, y - .45, 1.75], [[0, 0], [w / 4, 0], [w / 4, .4], [0, .4]], kop(c, .9));
  Y.quti('suvoq', 0, 0, .35, w - .2, .75, 1.3, { r: [.42, .29, .18], tom: false }); const s = (t(0, 8) | 0) / 8; Y.tort('meva', [-w / 2 + .1, .75, 1.02], [w / 2 - .1, .75, 1.02], [w / 2 - .1, 1.3, -.3], [-w / 2 + .1, 1.3, -.3], [[s, 0], [s + w / 8, 0], [s + w / 8, 1], [s, 1]]);
}
// ---------- “O‘zbekiston” mehmonxonasi ----------
// Ochiq kitobdek ikki qanotli panjarali bino.
export function mehmonxona(Y, { w = 92, h = 62 } = {}) {
  const n = 12, d = 13, R = w * 1.05, P = (i, q, y) => { const a = (i / n - .5) * w / R; return [Math.sin(a) * (R + q), y, R - Math.cos(a) * (R + q) - 8] };// q: old yuzdan orqaga
  for (let i = 0; i < n; i++) {
    const U = [[i / n * 4.2, 0], [(i + 1) / n * 4.2, 0], [(i + 1) / n * 4.2, 2.6], [i / n * 4.2, 2.6]]; Y.tort('panjara', P(i, 0, 8), P(i + 1, 0, 8), P(i + 1, 0, h), P(i, 0, h), U); Y.tort('panjara', P(i + 1, d, 8), P(i, d, 8), P(i, d, h), P(i + 1, d, h), U);
    Y.tort('oq', P(i, -.5, h), P(i + 1, -.5, h), P(i + 1, -.5, h + 1.8), P(i, -.5, h + 1.8)); Y.tort('oq', P(i + 1, d + .5, h), P(i, d + .5, h), P(i, d + .5, h + 1.8), P(i + 1, d + .5, h + 1.8)); Y.tort('tom', P(i, -.5, h + 1.8), P(i + 1, -.5, h + 1.8), P(i + 1, d + .5, h + 1.8), P(i, d + .5, h + 1.8));
  }
  Y.tort('oq', P(n, -.5, 0), P(n, d + .5, 0), P(n, d + .5, h + 1.8), P(n, -.5, h + 1.8)); Y.tort('oq', P(0, d + .5, 0), P(0, -.5, 0), P(0, -.5, h + 1.8), P(0, d + .5, h + 1.8));
  Y.quti('dokon', 0, 0, 2, w * .96, 4.2, 22, { uv: [27.2, 4.2], tom: 'tom' }); Y.quti('oq', 0, 4.2, 2, w * .98, 3.8, 23, { r: [.8, .8, .8], tom: 'tom' }); Y.quti('suvoq', 0, h + 1.8, -9, w * .62, 6, .5, { r: [.2, .2, .2] }); Y.tort('yozuv', [-w * .3, h + 2.4, -8.7], [w * .3, h + 2.4, -8.7], [w * .3, h + 7.4, -8.7], [-w * .3, h + 7.4, -8.7], null, [1.7, 1.7, 1.7]);
}
// ---------- Amir Temur muzeyi ----------
// Yumaloq ustunli bino, chetlari kungurali, ustida moviy qovurg‘ali gumbaz.
export function muzey(Y, r = 21) {
  Y.aylanma('oq', 0, 0, 0, [[r + 3, 0], [r + 3, .5], [r + 2, .5], [r + 2, 1], [r, 1]], 40, { r: [.8, .8, .8] }); Y.aylanma('asos', 0, 1, 0, [[r * .84, 0], [r * .84, 9]], 40, { uv: [2.5, 9], r: [.85, .85, .85] }); Y.aylanma('oq', 0, 10, 0, [[r * .84, 0], [r + .4, 0], [r + .7, .6], [r + .7, 2.2], [r + 1.1, 2.4], [r + 1.1, 2.9], [0, 3]], 40);
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; Y.aylanma('oq', Math.cos(a) * r, 1, Math.sin(a) * r, [[.62, 0], [.44, .5], [.4, 7.6], [.75, 8.6], [.75, 9]], 8); const b = a + .112; Y.quti('oq', Math.cos(b) * (r + .6), 12.9, Math.sin(b) * (r + .6), .9, 1.2, .9, { engash: .3 }) }
  Y.aylanma('asos', 0, 12.9, 0, [[r * .56, 0], [r * .56, 4]], 32, { uv: [2, 4] }); Y.aylanma('oq', 0, 16.8, 0, [[r * .58, 0], [r * .62, .4], [r * .62, .9]], 32); const K = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; K.push([r * .6 * (1 + .05 * Math.sin(a * 2)) * Math.pow(Math.cos(a), .82), r * .78 * Math.sin(a)]) } K.at(-1)[0] = 0; Y.aylanma('moviy', 0, 17.6, 0, K, 96, { qovurga: [48, .07] }); Y.aylanma('tilla', 0, 17.5 + r * .78, 0, [[.6, 0], [.25, 1], [.7, 1.8], [.2, 2.8], [0, 5]], 10);
}
// ---------- Minor masjidi ----------
// Oq marmar masjid: ravoqli ayvon, feruza gumbaz va ikki baland minora.
export function minorMasjid(Y) {
  const w = 58, d = 34; Y.quti('oq', 0, 0, 0, w + 6, .8, d + 8, { r: [.75, .75, .75] }); Y.quti('oq', 0, .8, -2, w, 10, d - 4, { uv: [w, 10.5], tom: 'tom' }); const n = 9, a = w / n; for (let i = 0; i < n; i++) if (Math.abs(i - 4) > 1) Y.ravoq('oq', (i - 4) * a, .8, d / 2 - 1, a, 10, a * .7, 7.6, 2.6, { uv: [a, 10], orqa: 'asos', orqaR: [1, 1, 1] });
  Y.quti('oq', 0, .8, d / 2 - 3.4, a * 3, 17, 2, { uv: [a * 3, 17] }); Y.ravoq('oq', 0, .8, d / 2 + .6, a * 3, 17, a * 1.7, 13, 3, { uv: [a * 3, 17], orqa: 'moviy' }); for (const k of [-1, 1]) Y.quti('oq', k * a * 1.5, .8, d / 2 - 1, .8, 17.6, 3.6);
  Y.aylanma('asos', 0, 10.8, -4, [[11.6, 0], [11.4, 7]], 32, { uv: [2, 7] }); Y.aylanma('oq', 0, 17.6, -4, [[11.6, 0], [12.4, .4], [12.4, 1.2]], 32); const K = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * Math.PI / 2; K.push([12 * (1 + .05 * Math.sin(q * 2)) * Math.pow(Math.cos(q), .84), 14 * Math.sin(q)]) } K.at(-1)[0] = 0; Y.aylanma('moviy', 0, 18.6, -4, K, 80, { qovurga: [40, .06] }); Y.aylanma('tilla', 0, 32.4, -4, [[.7, 0], [.3, 1.2], [.8, 2.2], [.2, 3.2], [0, 6]], 10);
  for (const k of [-1, 1]) { const x = k * (w / 2 + 6); Y.aylanma('oq', x, 0, d / 2 - 5, [[2.6, 0], [2.4, 1.4], [1.7, 2], [1.45, 34], [2.3, 35.4], [2.5, 35.6], [2.5, 36.8], [1.25, 36.8], [1.15, 44], [1.5, 44.6]], 16); Y.aylanma('moviy', x, 44.6, d / 2 - 5, [[1.45, 0], [1.5, .9], [.9, 2.3], [0, 3.2]], 16); Y.aylanma('tilla', x, 47.6, d / 2 - 5, [[.2, 0], [.3, .7], [0, 2.4]], 6) }
}
// ---------- Teleminora ----------
// Uch oyoqli panjarali minora. Tuman uni yutmaydi, shuning uchun nuri uchlarga yozilgan rang bilan beriladi. Balandligi 250 m.
export function teleminora(nurT) {
  const G = new T.Group(), P = [], C = [], tilla = [2.2, 1.4, .7], kul = [.2, .2, .27], qizil = [.6, .12, .1], oq = [.42, .4, .45];
  // Yorug‘lik: g‘arb tomoni iliq, tepaga qarab xiralashadi.
  const nuq = (x, y, z, nx, nz, r) => { const k = (.62 + .38 * Math.max(0, -nx * .8 + nz * .3)) * (1.12 - .35 * Math.min(1, y / 250)); P.push(x, y, z); C.push(r[0] * k, r[1] * k, r[2] * k) };
  const kon = (x0, y0, z0, r0, x1, y1, z1, r1, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, q = (e, t) => t ? [x1 + Math.cos(e) * r1, y1, z1 + Math.sin(e) * r1, Math.cos(e), Math.sin(e), r] : [x0 + Math.cos(e) * r0, y0, z0 + Math.sin(e) * r0, Math.cos(e), Math.sin(e), r]; for (const v of [q(a, 0), q(a, 1), q(b, 0), q(b, 0), q(a, 1), q(b, 1)]) nuq(...v) } };
  // Tana: belbog‘li panjara. Halqalar orasidagi qiya to‘sinlar siluetda ham ko‘rinadi.
  const kor = (y, h, r0, r1, r, n = 24) => kon(0, y, 0, r0, 0, y + h, 0, r1, n, r), R = y => aralash(6.4, 3, y / 180);
  kor(0, 180, 5.6, 2.4, kul, 12); for (let y = 0; y < 180; y += 9) { for (let i = 0; i < 6; i++) { const p = i / 6 * 6.2832, q = (i + (y / 9 % 2 ? 1 : -1)) / 6 * 6.2832, a = R(y), b = R(y + 9); kon(Math.cos(p) * a, y, Math.sin(p) * a, .5, Math.cos(p) * b, y + 9, Math.sin(p) * b, .5, 3, oq); kon(Math.cos(p) * a, y, Math.sin(p) * a, .28, Math.cos(q) * b, y + 9, Math.sin(q) * b, .28, 3, oq) } if (y % 27 === 0) kor(y, 1, R(y) + .5, R(y) + .5, tilla, 12) }
  // Uch qiya oyoq, tanaga 88 m da tutashadi.
  for (let i = 0; i < 3; i++) { const a = i * 2.0944 + .52, c = Math.cos(a), e = Math.sin(a), Q = y => { const r = aralash(36, 5, y / 90); return [c * r, y, e * r] }; for (let y = 0; y < 90; y += 10) kon(...Q(y), aralash(3.2, 2, y / 90), ...Q(y + 10), aralash(3.2, 2, (y + 10) / 90), 8, y % 20 ? kul : oq); for (let y = 15; y < 90; y += 25) { const [x0, , z0] = Q(y); kon(x0, y, z0, .7, 0, y, 0, .7, 5, kul) } }
  // Kuzatuv maydoni va restoran: uch qavatli “savat”.
  kor(90, 7, 5, 13, oq); kor(97, 3.4, 13.4, 13.8, [2.1, 1.45, .8]); kor(100.4, 1, 14.6, 14.6, oq); kor(101.4, 3, 12.4, 12.2, [2.1, 1.45, .8]); kor(104.4, 1.2, 13, 9, oq); kor(105.6, 6, 8, 6, kul); kor(111.6, 1.2, 8, 7, qizil); kor(150, 2.4, 4.6, 4.6, oq); kor(152.4, 1.2, 4.6, 2, qizil);
  for (let i = 0; i < 8; i++) kor(180 + i * 9, 9, 2 - i * .19, 1.81 - i * .19, i % 2 ? oq : qizil, 8);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })));
  const qz = new T.BufferGeometry(); qz.setAttribute('position', new T.Float32BufferAttribute([0, 253, 0, 5, 152, 0, -5, 152, 0, 0, 152, 5, 12, 100, 0, -12, 100, 0, 0, 100, 12, 0, 100, -12], 3)); G.add(new T.Points(qz, new T.PointsMaterial({ map: nurT, color: 0xff4a4a, size: 8, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); return G;
}

// ---------- Toshkent City minoralari ----------
// Burilib toraygan oynavand minoralar, qovurg‘alarida LED. R: { x, z, h, r, tor, bur, past, tepa, kuch, a }. Tuman yutmaydi, uzoqdan mo‘ljal bo‘lib turadi.
export function minoralar(R, nurT) {
  const G = new T.Group(), P = [], C = [], U = [], LP = [], LC = [], QN = 40, OQ = [], t = tasodif(91);
  for (const { x, z, h, r, tor = .62, bur = .9, past, tepa, kuch = 1, a = 0, qov = 5 } of R) {
    const M = Math.round(h / 5), nuq = (i, j, k = 1) => { const f = j / M, e = i / QN * 6.2832, c = Math.cos(e), s = Math.sin(e), b = Math.pow(Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4, -1 / 3.4) * r * k * aralash(1, tor, f * f) * (1 + .05 * Math.sin(f * 3.14)), g = e + a + bur * f; return [x + Math.cos(g) * b, h * f * (1 + .075 * Math.cos(e - .8) * f), z + Math.sin(g) * b, .85 + .3 * Math.max(0, Math.cos(g - 2.6))] };
    for (let j = 0; j < M; j++) for (let i = 0; i < QN; i++) { const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]; for (const [e, f] of q) { const [X, Y, Z, n] = nuq(e, f), c = kuch * n * (.75 + .5 * f / M); P.push(X, Y, Z); C.push(c, c, c); U.push(e / 8, f / 8) } if (i % qov === 0) for (const [e, f] of [[i, j], [i, j + 1], [i + .9, j], [i + .9, j], [i, j + 1], [i + .9, j + 1]]) { const [X, Y, Z] = nuq(e, f, 1.022), w = f / M, c = [0, 1, 2].map(k => aralash(past[k], tepa[k], w) * kuch); LP.push(X, Y, Z); LC.push(...c) } }
    for (let i = 0; i < QN; i++) for (const [e, f, k] of [[i, M, 1.03], [i, M + .5, 1.03], [i + 1, M, 1.03], [i + 1, M, 1.03], [i, M + .5, 1.03], [i + 1, M + .5, 1.03]]) { const [X, Y, Z] = nuq(e, f, k); LP.push(X, Y, Z); LC.push(...tepa.map(c => c * 1.4 * kuch)) } OQ.push(x, h * 1.09, z);
  }
  const mesh = (p, c, u, map) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); if (u) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); G.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide, ...(map && { map }) }))) };
  // Bitta plitka: 8 ustun x 16 qavat, oynalarning bir qismi yoniq.
  mesh(P, C, U, rasm(512, 512, (g, w) => { g.fillStyle = '#1b2a45'; g.fillRect(0, 0, w, w); for (let j = 0; j < 16; j++) { for (let i = 0; i < 16; i++) { const q = t(); g.fillStyle = q < .16 ? t.dan(['#e6c08a', '#f0d6ae', '#dba868']) : q < .4 ? t.dan(['#5d7da6', '#7593b8', '#4c6a92']) : `hsl(216,42%,${t(21, 30)}%)`; g.fillRect(i * 32 + 2, j * 32 + 5, 28, 23) } g.fillStyle = '#3d5478'; g.fillRect(0, j * 32, w, 4) } }, true, 8)); mesh(LP, LC);
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(OQ, 3)); G.add(new T.Points(q, new T.PointsMaterial({ map: nurT, color: 0xff5050, size: 9, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); return G;
}
// Musiqali favvora: hovuz atrofida rangli suv ustunlari. Bitta to‘r, qo‘shiluvchi nur.
export function favvora(x, z, r) {
  const P = [], C = [], U = [], RG = [[.2, 1.5, 2.2], [2, .35, 1.3], [.6, .6, 2.4], [2.1, 1.2, .4]], ustun = (X, Z, h, w, c) => { for (const a of [0, 1.05, 2.09]) { const e = Math.cos(a) * w, f = Math.sin(a) * w; for (const [k, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(X + e * k, v * h, Z + f * k); U.push((k + 1) / 2, v); C.push(...c) } } };
  ustun(0, 0, r * 1.5, 2.6, [1.6, 1.9, 2.3]); for (const [n, R, h, w] of [[10, .42, .85, 1.5], [20, .85, .5, 1.1]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832; ustun(Math.cos(a) * r * R, Math.sin(a) * r * R, r * h * (i % 2 ? .8 : 1), w, RG[(i + (n === 10 ? 1 : 0)) % 4]) }
  const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k));
  const map = rasm(64, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) { const f = 1 - y / h, e = (3 + 13 * f * f + 9 * Math.max(0, f - .8) * 5) * 1.6, q = c.createLinearGradient(32 - e, 0, 32 + e, 0), k = (.75 - .5 * f) * Math.min(1, (1 - f) * 7); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, `rgba(255,255,255,${k})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, y, w, 1) } don(c, w, h, 1500, .3) });
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); o.position.set(x, .3, z); return o;
}

// ---------- Gulzor ----------
// Yam-yashil tup ustida mayda gullar: o‘t kartasining o‘zi, teksturasi boshqa. ranglar: gul ranglari.
export function gulTuri(ranglar) {
  const t = tasodif(63), map = shaffof(256, 128, (g, w, h) => {
    for (let i = 0; i < 320; i++) { const x = t(10, w - 10), b = t(20, h - 26) * (1 - .5 * Math.abs(x / w - .5)); g.strokeStyle = `hsl(${t(86, 116)},${t(30, 44)}%,${t(16, 34)}%)`; g.lineWidth = t(2, 5); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h - b * .6, x + t(-18, 18), h - b); g.stroke() }
    for (let i = 0; i < 74; i++) { const x = t(14, w - 14), y = h - t(34, h - 14) * (1 - .45 * Math.abs(x / w - .5)), r = t(3.5, 7); g.fillStyle = t.dan(ranglar); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * r * .55, y + Math.sin(k * 1.257) * r * .55, r * .55, 0, 7); g.fill() } g.fillStyle = 'rgba(255,240,190,.8)'; g.beginPath(); g.arc(x, y, r * .28, 0, 7); g.fill() }
  }, [62, 84, 38]); map.wrapT = T.ClampToEdgeWrapping; const o = otTuri([90, 120, 50], [60, 90, 40]); o.mat.map.dispose(); o.mat.dispose(); return { mat: bargMaterial(map, { kesim: .35, orqaNur: .3 }), shakl: o.shakl };
}
// ---------- Odamlar ----------
// Yo‘l chetidagi tomoshabinlar: olti xil kiyim, har biri bitta to‘r. Toda ularni yaqindagina chizadi.
export function odamTuri() {
  const KIY = [[0x2b3a55, 0x1d2026, 0], [0xb23a30, 0x2c3038, 0], [0xe7dcc4, 0x3b3f46, 1], [0x2f7d6b, 0x2f7d6b, 2], [0xd0922e, 0x8c2f22, 2], [0x5a6b78, 0x20242c, 1]], teri = 0xc58f68;
  const shakl = KIY.map(([ust, ost, tur], j) => {
    const P = [], N = [], C = [], qosh = (g, c) => { const e = g.index ? g.toNonIndexed() : g, r = new T.Color(c); P.push(...e.attributes.position.array); N.push(...e.attributes.normal.array); for (let i = 0; i < e.attributes.position.count; i++) { const k = .6 + .4 * Math.min(1, e.attributes.position.getY(i) / .9); C.push(r.r * k, r.g * k, r.b * k) } };
    if (tur === 2) qosh(new T.CylinderGeometry(.17, .3, .95, 7).translate(0, .5, 0), ost); else for (const k of [-1, 1]) qosh(new T.CylinderGeometry(.085, .07, .85, 5).rotateX(k * .06).translate(k * .1, .43, 0), ost);
    qosh(new T.CylinderGeometry(.2, .16, .62, 7).scale(1, 1, .66).translate(0, 1.14, 0), ust); const kot = j % 3 === 1; for (const k of [-1, 1]) { qosh(new T.CylinderGeometry(.05, .045, .6, 5).rotateZ(kot ? k * -2.88 : k * .16).translate(k * (kot ? .28 : .27), kot ? 1.66 : 1.13, 0), ust); if (kot) qosh(new T.SphereGeometry(.055, 5, 4).translate(k * .36, 1.96, 0), teri) }
    qosh(new T.CylinderGeometry(.05, .06, .12, 5).translate(0, 1.49, 0), teri); qosh(new T.SphereGeometry(.115, 8, 6).scale(.9, 1.12, 1).translate(0, 1.63, 0), teri); if (tur === 1) qosh(new T.CylinderGeometry(.09, .115, .08, 8).translate(0, 1.745, 0), 0x15171b); else qosh(new T.SphereGeometry(.127, 8, 5, 0, 6.3, 0, tur === 2 ? 1.9 : 1.35).translate(0, 1.645, -.012), tur === 2 ? 0xc94a5a : 0x1a1410);
    const g = new T.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(n, new T.Float32BufferAttribute(a, 3)); return { yaqin: g };
  });
  return { mat: new T.MeshLambertMaterial({ vertexColors: true }), shakl };
}
// ---------- Tuya ----------
// Ikki o‘rkachli tuya, ustida gilam va yuk. Boshi +z tomonda. v: 0 yukli, 1 yuksiz.
export function tuyaTuri() {
  const shakl = [1, 0].map(yuk => {
    const P = [], N = [], C = [], q = (g, c) => { const e = g.index ? g.toNonIndexed() : g, r = new T.Color(c); P.push(...e.attributes.position.array); N.push(...e.attributes.normal.array); for (let i = 0; i < e.attributes.position.count; i++) { const k = .55 + .45 * Math.min(1, e.attributes.position.getY(i) / 1.5); C.push(r.r * k, r.g * k, r.b * k) } };
    const jun = 0xa8845c, toq = 0x6e5136, shar = (x, y, z, a, b, c, r, n = 10) => q(new T.SphereGeometry(1, n, 7).scale(a, b, c).translate(x, y, z), r), tayoq = (A, B, r0, r1, r) => { const v = new T.Vector3(...B).sub(new T.Vector3(...A)), g = new T.CylinderGeometry(r1, r0, v.length(), 7).translate(0, v.length() / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); q(g.translate(...A), r) };
    shar(0, 1.52, 0, .42, .46, 1.02, jun, 12); for (const z of [-.42, .4]) q(new T.ConeGeometry(.27, .62, 8).translate(0, 2.12, z), toq);
    for (const [x, z, e] of [[-.22, .68, .14], [.22, .74, -.12], [-.22, -.7, -.14], [.22, -.66, .16]]) { tayoq([x, .72, z + e], [x, 1.42, z], .085, .15, jun); tayoq([x, .02, z + e * .4], [x, .74, z + e], .075, .08, jun); shar(x, .05, z + e * .4 + .04, .11, .06, .15, toq, 6) }
    tayoq([0, 1.45, .85], [0, 1.42, 1.38], .25, .17, jun); tayoq([0, 1.38, 1.32], [0, 2.18, 1.72], .18, .12, toq); shar(0, 2.27, 1.9, .125, .14, .3, jun, 8); shar(0, 2.2, 2.12, .09, .09, .12, toq, 6); for (const k of [-1, 1]) shar(k * .1, 2.42, 1.7, .03, .08, .04, toq, 5); tayoq([0, 1.7, -1], [0, 1.05, -1.12], .05, .03, toq);
    if (yuk) { q(new T.CylinderGeometry(.475, .475, .62, 12, 1, true, -1.9, 3.8).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 1.06, 1).translate(0, 1.56, 0), 0xa8322a); for (const k of [-1, 1]) { q(new T.BoxGeometry(.3, .5, .72).translate(k * .56, 1.42, 0), k > 0 ? 0x2f6d86 : 0xc98a2e); q(new T.BoxGeometry(.31, .09, .73).translate(k * .56, 1.42, 0), 0xefe0bd) } }
    const g = new T.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(n, new T.Float32BufferAttribute(a, 3)); return { yaqin: g };
  });
  return { mat: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), shakl };
}
// Bir to‘p odam: markaz atrofida, yuzi berilgan tomonga. Odam +z ga qaragan.
export function odamlar(t, x, z, n, a, yoy = 3, chuq = 1.4) { const L = [], c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 * yoy - yoy + t(-.25, .25), v = t(-chuq, 0), k = t(.9, 1.06), e = t(.75, 1.25); L.push({ tur: 'odam', v: t(0, 6) | 0, x: x + u * c + v * s, y: .02, z: z - u * s + v * c, k, a: a + t(-.5, .5), r: [e, e, e] }) } return L }
// Toshlangan maydon: markazi x, z, radiusi r.
export function maydon(guruh, x, z, r, [a, b] = ['#77716a', '#5f5a54']) {
  const g = new T.CircleGeometry(r, 64).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r / 4, u.getY(i) * r / 4);
  const o = new T.Mesh(g, lam(rasm(512, 512, (c, w) => { c.fillStyle = b; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60) } dog(c, w, w, 20, .14); don(c, w, w, 9000, .18) }, true, 8), { vertexColors: false })); o.position.set(x, -.04, z); o.layers.set(1); o.renderOrder = 2; o.receiveShadow = true; guruh.add(o); return o;
}
