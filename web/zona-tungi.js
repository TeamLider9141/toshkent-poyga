// Toshkent City, tun: oynavand minoralar, neon lavhalar, nurli darvozalar va nam asfaltdagi akslar.
import * as T from 'three';
import { N, UZUNLIK, DEVOR, yaqin, nuqta } from '/umumiy/yol.js';
import { tasodif, lateral, rgb, kop, rasm, Yigma, yer, yerRasm, fbm, ufq } from './asos.js';
import { yolQur, darvoza, chiroqlar, ekranlar } from './trassa.js';
import { daraxtTuri, otTuri, Toda, soyaDoglar } from './daraxt.js';
import { jabha, dokonlar, tomRasm, suvoqRasm, ofisUy, Joylar, qator, BAY } from './bino.js';

const NEON = [[.1, 2.6, 3.4], [3.4, .35, 1.9], [3.2, 1.5, .25], [.5, 1.1, 3.8], [1.9, .5, 3.6], [.4, 3, 1.4]];
// Tik neon lavhalar atlasi: 8 ta so‘z.
const SOZ = ['MEHMONXONA', 'KINO', 'KARAOKE', 'TAOM', 'MUSIQA', 'BOZOR', 'KOFE', 'O‘YIN'], SR = ['#38e1ff', '#ff4fa3', '#ffd04a', '#ff6a3a', '#b98bff', '#5dff9a', '#ffb25c', '#4aa8ff'];
const lavha = () => new T.MeshBasicMaterial({ vertexColors: true, map: rasm(1024, 512, (g, w, h) => { g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); SOZ.forEach((z, i) => { const x = i * 128; g.strokeStyle = SR[i]; g.lineWidth = 5; g.shadowColor = SR[i]; g.shadowBlur = 16; g.strokeRect(x + 12, 12, 104, h - 24); g.save(); g.translate(x + 64, h / 2); g.rotate(Math.PI / 2); g.fillStyle = '#fff'; g.font = '700 74px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(z, 0, 5, h - 70); g.lineWidth = 2; g.strokeText(z, 0, 5, h - 70); g.restore() }) }, false, 4) });
// Media fasad: katta ekran, ranglar to‘lqini.
const media = () => new T.MeshBasicMaterial({ vertexColors: true, map: rasm(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); for (const [a, c] of [[0, '#0b1a6b'], [.35, '#7a1fa8'], [.6, '#ff3d7f'], [.8, '#ff9d3c'], [1, '#0fb5c9']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = .5; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#fff' : '#8ff'; g.lineWidth = 3 + i; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .5 + Math.sin(x / 70 + i * .5) * (40 + i * 18)); g.stroke() } g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < 64; i++) { g.fillRect(0, i * 8, w, 2); g.fillRect(i * 8, 0, 2, h) } }, false, 4) });
export function qur(D, S) {
  const s = D.guruh, t = tasodif(2024), y = {}, J = new Joylar(); D.probalar = [24, 780];
  yolQur(s, { asfalt: [44, 46, 54], chiziq: '#b9bfcc', chet: ['rgba(60,200,230,.16)', 'rgba(230,70,170,.14)'], plitka: ['#2c2f3a', '#3a3e4b'], bordyur: ['#e8ecf6', '#c026a0'], devor: 'beton', devorR: [.62, .66, .78], led: ['#26d9f2', '#ff3fa6'], ledUzun: 1.7, belgi: ['#0a0c1a', '#3ee6ff'], yolak: 0x7a8096 });
  D.svet = darvoza(s, 'TOSHKENT   CITY', { fon: '#0b0f26', ustun: 0x39415c, nur: '#3ee6ff' }); D.lampalar = chiroqlar(s, S.nurT, { oraliq: 26, juft: true, rang: 0x3c4256, nur: [2.5, 3, 3.9], dog: 0xa9c4ff, boy: 8.4 });
  J.q.push(...ekranlar(s, [['Tungi poyga', 60, -1, '#7a1fa8'], ['Osh markazi 24/7', 470, 1, '#c2442a'], ['Metro 3 daqiqa', 760, 1, '#1257b0'], ['Kofe tayyor', 1165, -1, '#a0541a'], ['Yaxshi yo‘l tilaymiz', 1500, 1, '#0f7f6d']], 1.25));
  yer(s, new T.MeshLambertMaterial({ vertexColors: true, map: yerRasm('tuproq') }), () => -.12, (x, z, h, q, d) => { const k = fbm(x * .04, z * .04, 3); return d < 34 ? [.17 * k + .08, .18 * k + .08, .22 * k + .09] : [.1, .11, .13] }, { mayda: 12, yirik: 40, chegara: 60, eni: 420, sozla: o => o.layers.set(1) });

  // ---------- Minoralar ----------
  const Y = new Yigma(240), R = ['#c9d4e4', '#aab6cc', '#d8d2c6', '#9fb2c8', '#c2bcd2'].map(rgb), uy = (p, bat) => {
    Y.joy(p.x, 0, p.z, p.a); const neon = t.dan(NEON), h = ofisUy(Y, { ...p, t, r: kop(t.dan(R), t(.75, 1.05)), jabha: p.tur, neon: t() < (bat ? .75 : .35) ? neon : null, ust: kop([.3, .32, .4], t(.7, 1.2)) }); if (!bat) return;
    // Old yuzdagi tik lavha, ba’zisida media ekran.
    const i = t(0, 8) | 0, x = (t() < .5 ? -1 : 1) * (p.w / 2 - 1.6), z = p.d / 2 + 1.3, y0 = 6, H = Math.min(11, h - 8), u = [[i / 8, 0], [(i + 1) / 8, 0], [(i + 1) / 8, 1], [i / 8, 1]], c = [1.5, 1.5, 1.5]; if (H > 5) { c.ao = 0; for (const k of [1, -1]) Y.tort('lavha', [x + k * .16, y0, z + k * H * .125], [x + k * .16, y0, z - k * H * .125], [x + k * .16, y0 + H, z - k * H * .125], [x + k * .16, y0 + H, z + k * H * .125], u, c); Y.quti('suvoq', x, y0 - .1, z, .28, H + .2, H * .25 + .2, { r: [.1, .11, .15] }) }
    if (t() < .3 && h > 26) { const W = p.w * .6, M = W * .8; Y.quti('suvoq', -x * .25, 9, p.d / 2 + .15, W + .5, M + .5, .3, { r: [.08, .09, .12] }); Y.tort('media', [-x * .25 - W / 2, 9.25, p.d / 2 + .34], [-x * .25 + W / 2, 9.25, p.d / 2 + .34], [-x * .25 + W / 2, 9.25 + M, p.d / 2 + .34], [-x * .25 - W / 2, 9.25 + M, p.d / 2 + .34], null, [1.15, 1.15, 1.15]) }
  };
  // Bosh minora: yuqoriga torayib, burilib chiqadi. Start to‘g‘ri yo‘lining davomida turadi.
  { const x = 330, z = -14; J.qosh({ x, z, w: 46, d: 46, a: 0 }); let yy = 0; Y.joy(x, 0, z, 0); Y.quti('dokon', 0, 0, 0, 40, 4.2, 40, { uv: [27.2, 4.2], tom: 'tom' }); yy = 4.2; for (let i = 0; i < 12; i++) { const k = 32 * (1 - .045 * i), q = QH; Y.joy(x, 0, z, i * .065); Y.quti('ofis', 0, yy, 0, k, q, k, { r: [.9, .98, 1.1], uv: [BAY * 4, 12.4], tom: 'tom', siljish: [i * .25, 0] }); Y.quti('neon', 0, yy + q, 0, k + .5, .3, k + .5, { r: i % 3 ? [.12, .9, 1.3] : [.2, 2.6, 3.4], tom: false }); yy += q + .3 } Y.quti('suvoq', 0, yy, 0, 1.4, 34, 1.4, { r: [.6, .65, .75], engash: .2 }); Y.quti('neon', 0, yy + 34, 0, .8, .8, .8, { r: [7, .5, .4] }) }
  const olcham = past => { const q = t(); return { tur: q < .62 ? 'ofis' : q < .82 ? 'panel' : 'klassik', w: BAY * (5 + (t(0, 4) | 0)), d: BAY * (4 + (t(0, 3) | 0)), qavat: past ? 5 + (t(0, 9) | 0) : 10 + Math.pow(t(), 1.6) * 24 | 0, dokon: past || t() < .9 } };
  qator(J, t, () => ({ ...olcham(t() < .4), ch: t(7, 12) }), { oraliq: 7, joyla: p => uy(p, true) });
  for (let x = -480; x < 560; x += 42) for (let z = -230; z < 450; z += 42) { const p = { x: x + t(-6, 6), z: z + t(-6, 6), a: (t(0, 2) | 0) * Math.PI / 2, ...olcham(false) }; if (t() < .1) continue; const m = Math.abs(yaqin(p.x, p.z, -1, y).d); if (m > 210 || !J.mumkin(p, DEVOR + 20)) continue; J.qosh(p); uy(p, false) }
  // Yo‘l ustidagi nurli ravoqlar.
  for (const [q, c] of [[70, 0], [130, 1], [190, 0], [250, 1], [600, 2], [770, 4], [815, 4], [935, 0], [1265, 1], [1485, 5], [1735, 0]]) { const n = nuqta(q, 0); Y.joy(n.x, 0, n.z, n.yaw); const k = DEVOR + 1.6, r = NEON[c], P = [[0, -k], [6.2, -k], [8.6, -k + 3], [8.6, k - 3], [6.2, k], [0, k]]; for (let i = 0; i < 5; i++) { const [a, b] = P[i], [e, f] = P[i + 1]; Y.tosin('suvoq', [0, a, b], [0, e, f], .5, [.16, .17, .22]); const o = [0, i === 0 ? .15 : i === 4 ? -.15 : 0]; for (const x of [-.27, .27]) Y.tosin('neon', [x, a, b + o[1]], [x, e, f + o[1]], .13, Object.assign([...r], { ao: 0 })) } }
  Y.tugat(s, { ofis: jabha('ofis', .36, { kuch: 1 }), panel: jabha('panel', .42, { kuch: 1.15 }), klassik: jabha('klassik', .45, { kuch: 1.15 }), dokon: dokonlar(true, ['KOFE', 'KINO', 'GULLAR', 'KITOBLAR', 'OSH MARKAZI', 'SOVG‘ALAR', 'MUSIQA', 'DORIXONA'], .85), suvoq: suvoqRasm(), tom: tomRasm('#3c3f48'), neon: new T.MeshBasicMaterial({ vertexColors: true }), lavha: lavha(), media: media() }, o => { if (o.name === 'tom') o.layers.set(1) });
  // Uzoq shahar silueti.
  const fog = rgb(S.zona.osmon.tuman); ufq(s, 700, a => 24 + 110 * Math.pow(fbm(Math.floor(a * 28) * 7.7, 3, 1), 2.2), fog, fog.map(c => c * .72), { n: 360 });

  const turlar = { chinor: daraxtTuri('chinor', { orqaNur: .5 }), qayrag: daraxtTuri('qayrag', { orqaNur: .5 }) }, dar = [], ot = [], dogl = [];
  for (let i = 0; i < N; i += 6) for (const q of [-1, 1]) { const [x, , z] = lateral(i + (t(0, 3) | 0), q * (DEVOR + t(3.8, 5))), e = yaqin(x, z, -1, y); if (Math.abs(e.d) < DEVOR + 3.4 || t() > .72 || e.s < 14 || e.s > UZUNLIK - 6 || J.band(x, z, .6)) continue; const k = t(.68, .92), c = t(.85, 1.1); dar.push({ tur: t() < .7 ? 'chinor' : 'qayrag', v: t(0, 2) | 0, x, y: 0, z, k, ky: k * t(.95, 1.12), a: t(0, 6.28), r: [c * 1.7, c * 1.75, c * 1.7] }); dogl.push({ x, z, r: 2.4 * k }) }
  for (let i = 0; i < 1500; i++) { const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + t(5.2, 8.5))), d = Math.abs(yaqin(n.x, n.z, -1, y).d); if (d < DEVOR + 5.1 || J.band(n.x, n.z)) continue; const c = t(.6, 1); ot.push({ tur: 'ot', v: 0, x: n.x, y: -.12, z: n.z, k: t(.7, 1.2), a: t(0, 6.3), r: [c, c, c] }) }
  D.todalar.push(new Toda(s, turlar, dar, { d1: 52, d2: 210 }), new Toda(s, { ot: otTuri([70, 92, 66], [44, 66, 50]) }, ot, { d2: 40, qatlam: 1 })); soyaDoglar(s, dogl, .5);
}
const QH = 12.4;
