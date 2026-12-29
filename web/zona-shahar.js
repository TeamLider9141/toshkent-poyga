// Toshkent, oqshom: panel va klassik uylar, chinorlar, Chorsu bozori, teleminora, “O‘zbekiston” mehmonxonasi, Temur muzeyi va Minor masjidi.
import * as T from 'three';
import { N, UZUNLIK, DEVOR, yaqin, nuqta } from '/umumiy/yol.js';
import { rasm, tasodif, lateral, rgb, kop, don, dog, Yigma, yer, yerRasm, fbm, ufq } from './asos.js';
import { yolQur, darvoza, chiroqlar, ekranlar, lampaNur, yerNur } from './trassa.js';
import { daraxtTuri, otTuri, Toda, soyaDoglar } from './daraxt.js';
import { jabha, dokonlar, tomRasm, suvoqRasm, tunukaRasm, panelUy, klassikUy, ofisUy, Joylar, qator, BAY } from './bino.js';
import { obidaMat, chorsu, rasta, mehmonxona, muzey, minorMasjid, teleminora, odamTuri, odamlar, maydon } from './obidalar.js';
import { qatnov } from './qatnov.js';

// Panel uylar yonidagi naqshli mozaika: 1x1 plitka uy eniga cho‘ziladi.
export const naqsh = () => new T.MeshLambertMaterial({ vertexColors: true, map: rasm(512, 512, (g, w, h) => {
  g.fillStyle = '#b7ad97'; g.fillRect(0, 0, w, h); dog(g, w, h, 30, .1); don(g, w, h, 6000, .12); g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i <= 4; i++) { g.fillRect(0, i * 128 - 2, w, 4); g.fillRect(i * 128 - 2, 0, 4, h) }
  // O‘rtada tik naqsh yo‘li, chetlari oddiy beton.
  g.fillStyle = '#a4977d'; g.fillRect(156, 0, 200, h); for (let j = 0; j < 2; j++) { g.save(); g.translate(256, j * 256 + 128); for (const [r, c] of [[92, '#3e6672'], [76, '#bfb08c'], [60, '#8e5140'], [42, '#c0a25e'], [24, '#33545f']]) { g.fillStyle = c; for (const b of [0, Math.PI / 4]) { g.save(); g.rotate(b); g.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore() } } g.restore(); for (const x of [170, 342]) { g.fillStyle = '#3e6672'; g.save(); g.translate(x, j * 256); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore() } } don(g, w, h, 4000, .12);
}, true) });
export function qur(D, S) {
  const s = D.guruh, t = tasodif(4242), y = {};
  yolQur(s, { asfalt: [38, 39, 41], chiziq: '#a7a393', chet: ['rgba(255,205,153,.2)', 'rgba(176,156,113,.28)'], plitka: ['#32322f', '#42423c'], bordyur: ['#f6f5f3', '#e65a65'], devor: 'beton', devorR: [1.6, 1.54, 1.45], led: ['#fed398'], belgi: ['#262525', '#ffd28d'], yolak: 0x8a8578 });
  D.svet = darvoza(s, 'TOSHKENT   POYGA'); const YN = Object.assign([], { rang: [.34, .25, .1], devor: [.42, .28, .14] }); D.lampalar = chiroqlar(s, S.nurT, { yadro: lampaNur(), nur: [6, 4.1, 2.2], yerga: YN }); D.probalar = [24, 1010]; D.transport = qatnov(s);
  yer(s, new T.MeshLambertMaterial({ vertexColors: true, map: yerRasm('maysa') }), () => -.12, (x, z, h, q, d) => { const k = fbm(x * .03, z * .03), r = [.25 + .13 * k, .27 + .1 * k, .13 + .06 * k]; return d < 30 ? r : kop(r, .8) }, { mayda: 12, yirik: 40, chegara: 60, eni: 420, sozla: o => o.layers.set(1) });
  const fog = rgb(S.zona.osmon.tuman); ufq(s, 720, a => 16 + 62 * Math.pow(fbm(Math.floor(a * 30) * 5.3, 7, 1), 2.4), fog, fog.map(c => c * .74), { n: 360 });

  // ---------- Binolar ----------
  // Obidalar har uzun yo‘lning oxirida, haydovchi qarshisida turadi: [chizuvchi, x, z, burilish, eni, chuqurligi].
  const J = new Joylar(), Y = new Yigma(230), OB = [[chorsu, -38, 190, 0, 128, 166], [mehmonxona, 326, 236, Math.PI, 104, 44], [muzey, -368, 224, 1.4, 60, 60], [minorMasjid, -334, -14, .2, 78, 56]]; for (const [f, x, z, a, w, d] of OB) { J.qosh({ x, z, w, d, a }); Y.joy(x, 0, z, a); f(Y) }
  for (const q of [[326, 196, 70, 44], [-330, 214, 40, 50], [-330, 38, 54, 54], [610, 4, 90, 90], [440, 4, 250, 56], [25, 21, 430, 9], [25, -21, 430, 9]]) J.qosh({ x: q[0], z: q[1], w: q[2], d: q[3], a: 0 }); J.q.push(...ekranlar(s, [['Somsa issiq', 150, 1, '#d8432b'], ['Choy damlandi', 520, 1, '#0f7f5d'], ['Metro 5 daqiqa', 905, -1, '#1257b0'], ['Non tandirdan', 1290, 1, '#b5661a'], ['Tez, lekin ehtiyot', 1640, 1, '#6a2f8f']]));
  const R = ['#d9cdb8', '#c9b79c', '#e2d8c4', '#b9bcc0', '#c79c80', '#a9b7ba', '#d8c08e'].map(rgb), uy = (p, batafsil) => {
    if (p.dokon && batafsil) { const c = Math.sin(p.a), e = Math.cos(p.a), f = p.d / 2 + 1; YN.push({ x: p.x + c * f, z: p.z + e * f, a: p.a, w: p.w + 5, d: 12, r: [.55, .37, .17], yarim: true }) }
    Y.joy(p.x, 0, p.z, p.a); const a = { ...p, t, r: kop(t.dan(R), t(.85, 1.08)), batafsil, naqsh: t() < .6 }; if (p.tur === 'panel') panelUy(Y, a); else if (p.tur === 'ofis') ofisUy(Y, a); else klassikUy(Y, { ...a, jabha: p.tur });
  };
  const olcham = uzoq => { const q = t(); if (q < .42) return { tur: 'panel', w: BAY * (8 + 4 * (t(0, 3) | 0)), d: 12.5, qavat: uzoq ? 9 : t() < .3 ? 5 : 9, dokon: t() < .75 }; if (q < .72) return { tur: t() < .55 ? 'klassik' : 'gisht', w: BAY * (6 + (t(0, 4) | 0)), d: BAY * 4, qavat: 3 + (t(0, 3) | 0), dokon: t() < .75 }; return { tur: 'ofis', w: BAY * (5 + (t(0, 3) | 0)), d: BAY * (4 + (t(0, 2) | 0)), qavat: 7 + (t(0, uzoq ? 11 : 7) | 0), dokon: t() < .7 } };
  qator(J, t, q => ({ ...olcham(false), ch: t(12.5, 17) + (q < 330 || q > UZUNLIK - 190 ? 6 : 0) }), { oraliq: 9, joyla: p => uy(p, true) });
  // Orqa qatorlar: soddaroq, tuman ortida siluet beradi.
  for (let x = -520; x < 560; x += 40) for (let z = -210; z < 460; z += 40) { const e = olcham(true), p = { x: x + t(-7, 7), z: z + t(-7, 7), a: (t(0, 2) | 0) * Math.PI / 2, ...e }; if (t() < .1) continue; const n = yaqin(p.x, p.z, -1, y), m = Math.abs(n.d); if (m > 210 || (p.x > 330 && Math.abs(p.z) < 40) || !J.mumkin(p, DEVOR + 22)) continue; J.qosh(p); uy(p, false) }
  // Chorsu bozori: gumbaz atrofida ikki halqa rastalar, xaridorlar va yo‘l chetidagi tomoshabinlar.
  maydon(s, -38, 190, 74); maydon(s, -368, 224, 34); maydon(s, 326, 204, 30); const odam = []; for (const [R, n] of [[56.5, 22], [66, 24]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + (R > 60 ? .1 : 0), x = -38 + Math.cos(a) * R, z = 190 + Math.sin(a) * R, yaw = Math.PI / 2 - a, p = { x, z, w: 6.6, d: 3.4, a: yaw }; if (Math.abs(yaqin(x, z, -1, y).d) < DEVOR + 6 || t() < .08) continue; J.qosh(p); Y.joy(x, 0, z, yaw); rasta(Y, 6.2, t); odam.push(...odamlar(t, x + Math.cos(a) * 3.4, z + Math.sin(a) * 3.4, 1 + t(0, 3) | 0, yaw + Math.PI, 2.6, 1)) }
  const tomosha = (q, k, n, yoy) => { const e = nuqta(q, k * (DEVOR + 1.5)); odam.push(...odamlar(t, e.x, e.z, n, e.yaw + (k > 0 ? 0 : Math.PI), yoy, 1.6)) }; for (const k of [-1, 1]) for (let q = -40; q < 130; q += 17) tomosha(q, k, 7, 7); for (const [q, k] of [[318, 1], [340, 1], [362, 1], [470, 1], [492, 1], [640, -1], [850, 1], [905, -1], [925, -1], [945, -1], [1060, 1], [1080, 1], [1170, 1], [1190, 1], [1290, -1], [1430, 1], [1450, 1], [1620, 1], [1700, 1]]) tomosha(q, k, 9, 8);

  // Maysadagi past bog‘ chiroqlari: ko‘cha ustunlari orasidagi qorong‘i joylarni to‘ldiradi.
  const bog = []; for (let q = 9; q < UZUNLIK; q += 17) for (const k of [-1, 1]) { const n = nuqta(q + (k > 0 ? 0 : 8), k * (DEVOR + 5.9)); if (Math.abs(yaqin(n.x, n.z, -1, y).d) < DEVOR + 5.4 || J.band(n.x, n.z, .6)) continue; bog.push(n.x, 1.02, n.z); Y.joy(n.x, 0, n.z, 0); Y.quti('suvoq', 0, -.1, 0, .13, 1, .13, { r: [.16, .16, .17], tom: false }); YN.push({ x: n.x, z: n.z, a: 0, w: 9, d: 9, r: [.42, .29, .11] }) }
  Y.tugat(s, { ...obidaMat(), panel: jabha('panel', .3), klassik: jabha('klassik', .34), gisht: jabha('gisht', .32), ofis: jabha('ofis', .42), dokon: dokonlar(true, undefined, .85), suvoq: suvoqRasm(), tom: tomRasm(), tunuka: tunukaRasm('#8c5140'), naqsh: naqsh() }, o => { if (o.name === 'tom') o.layers.set(1) });
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(bog, 3)); const o = new T.Points(g, new T.PointsMaterial({ map: lampaNur(), color: new T.Color(4, 2.7, 1.4), size: 2.4, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); o.layers.set(1); s.add(o) } yerNur(s, S.nurT, YN);

  // ---------- Daraxtlar ----------
  const turlar = { chinor: daraxtTuri('chinor', { past: [1.9, 1.3, .6] }), qayrag: daraxtTuri('qayrag', { past: [1.9, 1.3, .6] }) }, dar = [], ot = [], dogl = [], qosh = (tur, x, z, k, yy = 0) => { const e = t(.86, 1.12), n = t(-.07, .07); dar.push({ tur, v: t(0, turlar[tur].shakl.length) | 0, x, y: yy, z, k, ky: k * t(.92, 1.12), a: t(0, 6.28), r: [e + n, e, e - n] }); if (!yy) dogl.push({ x, z, r: 2.6 * k }) };
  for (let i = 0; i < N; i += 5) for (const q of [-1, 1]) { const [x, , z] = lateral(i + (t(0, 4) | 0), q * (DEVOR + t(4.4, 6.4))), n = yaqin(x, z, -1, y); if (Math.abs(n.d) > DEVOR + 3.6 && t() < .88 && !(n.s < 14 || n.s > UZUNLIK - 6) && !J.band(x, z, .5)) qosh(t() < .78 ? 'chinor' : 'qayrag', x, z, t(.78, 1.08)) }
  for (let i = 0; i < 420; i++) { const x = t(-420, 480), z = t(-90, 340), n = yaqin(x, z, -1, y), d = Math.abs(n.d); if (d < DEVOR + 12 || d > 75 || J.band(x, z, 4.5)) continue; qosh(t() < .5 ? 'chinor' : 'qayrag', x, z, t(.7, 1.1)) }
  for (let i = 0; i < 3000; i++) { const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + t(5.2, 13))), e = yaqin(n.x, n.z, -1, y); if (Math.abs(e.d) < DEVOR + 5 || J.band(n.x, n.z)) continue; const k = t(1, 1.6); ot.push({ tur: 'ot', v: 0, x: n.x, y: -.12, z: n.z, k: t(.7, 1.5), a: t(0, 6.3), r: [k, k, k * .9] }) }
  D.todalar.push(new Toda(s, turlar, dar, { d1: 40, d2: 210 }), new Toda(s, { ot: otTuri([92, 104, 52], [58, 74, 34]) }, ot, { d2: 48, soya: false, qatlam: 1 }), new Toda(s, { odam: odamTuri() }, odam.filter(o => Math.abs(yaqin(o.x, o.z, -1, y).d) > DEVOR + 1), { d2: 105, soya: false, qatlam: 1 })); soyaDoglar(s, dogl, .5);
  const tm = teleminora(S.nurT); tm.position.set(610, 0, 4); s.add(tm);
}
