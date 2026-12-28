// Toshkent, oqshom: panel va klassik uylar, chinorlar, Chorsu gumbazi, teleminora, vodiy qoyalari.
import * as T from 'three';
import { N, UZUNLIK, DEVOR, yaqin, nuqta } from '/umumiy/yol.js';
import { rasm, tasodif, lateral, rgb, kop, don, dog, Yigma, yer, yerRasm, fbm } from './asos.js';
import { yolQur, darvoza, chiroqlar, ekranlar } from './trassa.js';
import { daraxtTuri, otTuri, Toda, soyaDoglar } from './daraxt.js';
import { jabha, dokonlar, tomRasm, suvoqRasm, tunukaRasm, panelUy, klassikUy, ofisUy, Joylar, qator, BAY } from './bino.js';
import { vodiy, tog } from './vodiy.js';
import { qatnov } from './qatnov.js';

// Panel uylar yonidagi naqshli mozaika: 1x1 plitka uy eniga cho‘ziladi.
export const naqsh = () => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(512, 512, (g, w, h) => {
  g.fillStyle = '#b7ad97'; g.fillRect(0, 0, w, h); dog(g, w, h, 30, .1); don(g, w, h, 6000, .12); g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i <= 4; i++) { g.fillRect(0, i * 128 - 2, w, 4); g.fillRect(i * 128 - 2, 0, 4, h) }
  // O‘rtada tik naqsh yo‘li, chetlari oddiy beton.
  g.fillStyle = '#a4977d'; g.fillRect(156, 0, 200, h); for (let j = 0; j < 2; j++) { g.save(); g.translate(256, j * 256 + 128); for (const [r, c] of [[92, '#3e6672'], [76, '#bfb08c'], [60, '#8e5140'], [42, '#c0a25e'], [24, '#33545f']]) { g.fillStyle = c; for (const b of [0, Math.PI / 4]) { g.save(); g.rotate(b); g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore() } } g.restore(); for (const x of [170, 342]) { g.fillStyle = '#3e6672'; g.save(); g.translate(x, j * 256); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore() } } don(g, w, h, 4000, .12);
}, true) });
export function qur(D, S) {
  const s = D.guruh, t = tasodif(4242), y = {};
  yolQur(s, { asfalt: [38, 39, 41], chiziq: '#a7a393', chet: ['rgba(255,205,153,.2)', 'rgba(176,156,113,.28)'], plitka: ['#32322f', '#42423c'], bordyur: ['#f6f5f3', '#e65a65'], devor: 'beton', devorR: [.72, .71, .7], led: ['#fed398'], belgi: ['#262525', '#ffd28d'], yolak: 0x8a8578 });
  D.svet = darvoza(s, 'TOSHKENT   POYGA'); D.lampalar = chiroqlar(s, S.nurT); D.dara = tog; D.probalar = [24, 712]; D.transport = qatnov(s);
  yer(s, new T.MeshLambertMaterial({ vertexColors: true, map: yerRasm('maysa') }), () => -.12, (x, z, h, q, d) => { const k = fbm(x * .03, z * .03), r = [.17 + .1 * k, .2 + .08 * k, .1 + .05 * k]; return d < 30 ? r : kop(r, .8) }, { mayda: 12, yirik: 40, chegara: 60, eni: 420, sozla: o => o.layers.set(1) });
  const A = {}; vodiy(s, A);

  // ---------- Binolar ----------
  const J = new Joylar(), Y = new Yigma(230); for (const q of [[-38, 190, 104, 104], [610, 4, 60, 60], [25, 21, 430, 9], [25, -21, 430, 9]]) J.qosh({ x: q[0], z: q[1], w: q[2], d: q[3], a: 0 }); J.q.push(...ekranlar(s, [['Somsa issiq', 150, 1, '#d8432b'], ['Choy damlandi', 520, 1, '#0f7f5d'], ['Metro 5 daqiqa', 905, -1, '#1257b0'], ['Non tandirdan', 1290, 1, '#b5661a'], ['Tez, lekin ehtiyot', 1640, 1, '#6a2f8f']]));
  const R = ['#d9cdb8', '#c9b79c', '#e2d8c4', '#b9bcc0', '#c79c80', '#a9b7ba', '#d8c08e'].map(rgb), uy = (p, batafsil) => {
    Y.joy(p.x, 0, p.z, p.a); const a = { ...p, t, r: kop(t.dan(R), t(.85, 1.08)), batafsil, naqsh: t() < .6 }; if (p.tur === 'panel') panelUy(Y, a); else if (p.tur === 'ofis') ofisUy(Y, a); else klassikUy(Y, { ...a, jabha: p.tur });
  };
  const olcham = uzoq => { const q = t(); if (q < .42) return { tur: 'panel', w: BAY * (8 + 4 * (t(0, 3) | 0)), d: 12.5, qavat: uzoq ? 9 : t() < .3 ? 5 : 9, dokon: t() < .55 }; if (q < .72) return { tur: t() < .55 ? 'klassik' : 'gisht', w: BAY * (6 + (t(0, 4) | 0)), d: BAY * 4, qavat: 3 + (t(0, 3) | 0), dokon: t() < .5 }; return { tur: 'ofis', w: BAY * (5 + (t(0, 3) | 0)), d: BAY * (4 + (t(0, 2) | 0)), qavat: 7 + (t(0, uzoq ? 11 : 7) | 0), dokon: t() < .4 } };
  qator(J, t, (q, k) => tog(q) > .08 || tog((q + 40) % UZUNLIK) > .08 ? null : { ...olcham(false), ch: t(12.5, 17) + (q < 330 || q > UZUNLIK - 190 ? 6 : 0) }, { oraliq: 9, joyla: p => uy(p, true) });
  // Orqa qatorlar: soddaroq, tuman ortida siluet beradi.
  for (let x = -520; x < 560; x += 40) for (let z = -210; z < 460; z += 40) { const e = olcham(true), p = { x: x + t(-7, 7), z: z + t(-7, 7), a: (t(0, 2) | 0) * Math.PI / 2, ...e }; if (t() < .1) continue; const n = yaqin(p.x, p.z, -1, y), m = Math.abs(n.d); if (m > 230 || (tog(n.s) > .12 && m < 95) || (p.x > 330 && Math.abs(p.z) < 40) || !J.mumkin(p, DEVOR + 22)) continue; J.qosh(p); uy(p, false) }
  Y.tugat(s, { panel: jabha('panel', .3), klassik: jabha('klassik', .34), gisht: jabha('gisht', .32), ofis: jabha('ofis', .42), dokon: dokonlar(true, undefined, .85), suvoq: suvoqRasm(), tom: tomRasm(), tunuka: tunukaRasm('#8c5140'), naqsh: naqsh() }, o => { if (o.name === 'tom') o.layers.set(1) });

  // ---------- Daraxtlar ----------
  const turlar = { chinor: daraxtTuri('chinor'), qayrag: daraxtTuri('qayrag'), archa: daraxtTuri('archa') }, dar = [], ot = [], dogl = [], qosh = (tur, x, z, k, yy = 0) => { const e = t(.86, 1.12), n = t(-.07, .07); dar.push({ tur, v: t(0, turlar[tur].shakl.length) | 0, x, y: yy, z, k, ky: k * t(.92, 1.12), a: t(0, 6.28), r: [e + n, e, e - n] }); if (!yy) dogl.push({ x, z, r: 2.6 * k }) };
  for (let i = 0; i < N; i += 5) for (const q of [-1, 1]) { const [x, , z] = lateral(i + (t(0, 4) | 0), q * (DEVOR + t(4.4, 6.4))), n = yaqin(x, z, -1, y); if (tog(n.s) < .4 && Math.abs(n.d) > DEVOR + 3.6 && t() < .88 && !(n.s < 14 || n.s > UZUNLIK - 6) && !J.band(x, z, .5)) qosh(t() < .78 ? 'chinor' : 'qayrag', x, z, t(.78, 1.08)) }
  for (let i = 0; i < 260; i++) { const x = t(-420, 480), z = t(-90, 340), n = yaqin(x, z, -1, y), d = Math.abs(n.d); if (d < DEVOR + 12 || d > 75 || J.band(x, z, 4.5) || tog(n.s) > .05) continue; qosh(t() < .5 ? 'chinor' : 'qayrag', x, z, t(.7, 1.1)) }
  for (const [x, z, h, k] of A.joy) qosh('archa', x, z, k, h);
  for (let i = 0; i < 2600; i++) { const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + t(5.2, 13))), e = yaqin(n.x, n.z, -1, y); if (Math.abs(e.d) < DEVOR + 5 || tog(e.s) > .1 || J.band(n.x, n.z)) continue; const k = t(.7, 1.15); ot.push({ tur: 'ot', v: 0, x: n.x, y: -.12, z: n.z, k: t(.7, 1.5), a: t(0, 6.3), r: [k, k, k * .9] }) }
  D.todalar.push(new Toda(s, turlar, dar, { d1: 40, d2: 210 }), new Toda(s, { ot: otTuri([92, 104, 52], [58, 74, 34]) }, ot, { d2: 48, soya: false, qatlam: 1 })); soyaDoglar(s, dogl, .5);
  belgi(s, S);
}
// Teleminora va Chorsu.
function belgi(s, S) {
  const tm = new T.Group(), kul = new T.MeshLambertMaterial({ color: 0x8c90a6, fog: false, emissive: 0x3a3558, emissiveIntensity: .6 }), sil = (a, b, h, y) => { const q = new T.Mesh(new T.CylinderGeometry(a, b, h, 14), kul); q.position.y = y; tm.add(q) };
  sil(3.4, 5.4, 110, 55); sil(9, 6, 7, 66); sil(7, 9, 4, 71.5); sil(1.6, 3, 60, 140); sil(5, 4, 4, 116); sil(.4, 1.2, 60, 200); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, q = new T.Mesh(new T.CylinderGeometry(1.5, 2.4, 78, 8), kul); q.position.set(Math.cos(a) * 14, 35, Math.sin(a) * 14); q.rotation.set(Math.sin(a) * -.37, 0, Math.cos(a) * .37); tm.add(q) }
  const qz = new T.BufferGeometry(); qz.setAttribute('position', new T.Float32BufferAttribute([0, 231, 0, 5, 118, 0, -5, 118, 0, 0, 118, 5, 9, 74, 0, -9, 74, 0, 0, 74, 9, 0, 74, -9], 3)); tm.add(new T.Points(qz, new T.PointsMaterial({ map: S.nurT, color: 0xff4a4a, size: 9, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })));
  for (const y of [65, 69, 73, 117]) { const h = new T.Mesh(new T.CylinderGeometry(y > 100 ? 5.3 : 9.1, y > 100 ? 5.3 : 9.1, 1.4, 16, 1, true), new T.MeshBasicMaterial({ color: y > 68 ? 0xffdfad : 0xff4f22, fog: false })); h.position.y = y; tm.add(h) } tm.position.set(610, 0, 4); s.add(tm);
  // Chorsu gumbazi: trassa uni aylanib o‘tadi. Qovurg‘ali, koshinli, tagida ravoqlar va yon gumbazchalar.
  const koshin = rasm(1024, 512, (g, w, h) => { g.fillStyle = '#1fa3a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#178b95' : '#27b3b0'; g.fillRect(i * 64, 0, 64, h); g.fillStyle = '#f3ead2'; g.fillRect(i * 64, 0, 5, h); for (let j = 0; j < 8; j++) { g.save(); g.translate(i * 64 + 34, j * 64 + 32); for (const [r, c] of [[19, '#0c5d86'], [12, j % 2 ? '#f0c05a' : '#f3ead2']]) for (const b of [0, Math.PI / 4]) { g.save(); g.rotate(b); g.fillStyle = c; g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore() } g.restore() } } }, true, 8); koshin.repeat.set(2, 1);
  const Y = new Yigma(1e4).joy(-38, 0, 190), kes = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 1.5; return [37 * Math.cos(a), 11 + 23 * Math.sin(a)] }); kes.push([0, 34.2]);
  Y.aylanma('koshin', 0, 0, 0, kes, 96, { qovurga: [32, .035] }); Y.aylanma('asos', 0, 0, 0, [[38.4, 0], [37.6, 10.4]], 48, { uv: [3, 10.4] }); Y.aylanma('oq', 0, 0, 0, [[37.6, 10.2], [39.4, 10.5], [39.4, 11.3], [36.6, 11.5]], 48); Y.aylanma('tilla', 0, 34, 0, [[1.5, 0], [.9, 1.2], [1.5, 2.2], [.3, 3.4], [.7, 4.3], [0, 6.5]], 12);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39, x = Math.cos(a) * 43, z = Math.sin(a) * 43; Y.aylanma('asos', x, 0, z, [[6.6, 0], [6.5, 6.4]], 20, { uv: [.6, 6.4] }); Y.aylanma('oq', x, 6.2, z, [[6.5, 0], [7, .2], [7, .7], [6, .8]], 20); Y.aylanma('koshin', x, 6.8, z, [[6, 0], [5.6, 1.7], [4.3, 3.3], [2.2, 4.4], [0, 4.9]], 32, { qovurga: [16, .05] }) }
  const asos = rasm(1024, 256, (g, w, h) => { g.fillStyle = '#d8c7a4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 128, A = (g, k) => { g.beginPath(); g.moveTo(x + 24 - k, h); g.lineTo(x + 24 - k, 124); g.quadraticCurveTo(x + 28, 66 - k, x + 64, 42 - k); g.quadraticCurveTo(x + 100, 66 - k, x + 104 + k, 124); g.lineTo(x + 104 + k, h); g.fill() }; g.fillStyle = '#1f7f92'; A(g, 9); const q = g.createLinearGradient(0, 40, 0, h); q.addColorStop(0, '#6b4a26'); q.addColorStop(1, '#ffd99a'); g.fillStyle = q; A(g, 0); g.fillStyle = '#1c6d86'; g.fillRect(x, 10, 128, 16) } }, true, 8);
  Y.tugat(s, { koshin: new T.MeshLambertMaterial({ map: koshin, emissive: 0x0d4a50, emissiveIntensity: .7, vertexColors: true }), asos: new T.MeshLambertMaterial({ map: asos, emissiveMap: asos, emissive: 0xffc070, emissiveIntensity: .4, vertexColors: true }), oq: new T.MeshLambertMaterial({ color: 0xd9ccb0, vertexColors: true }), tilla: new T.MeshLambertMaterial({ color: 0xe8b64c, emissive: 0xe8b64c, emissiveIntensity: .35, vertexColors: true }) });
}
