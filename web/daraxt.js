// Daraxtlar: shoxlanadigan tana, po‘stloq va to‘p-to‘p barglar. Har tur bitta tekstura va bitta materialda (chap chekkasi po‘stloq, qolgani barglar),
// shuning uchun har daraxt varianti bitta chizishda chiqadi. Normallar toj markazidan tashqariga qaragan: nur yumshoq, hajmli tushadi.
import * as T from 'three';
import { V, tasodif, aralash, tekis, shaffof, rasm } from './asos.js';

export const shamol = { value: 0 };// umumiy vaqt, barglar shunga qarab tebranadi
const PO = 128, EN = 1024, BO = 512, BARG = (EN - PO) / 2 / EN;// po‘stloq eni, teksturaning o‘lchami, bitta barg to‘pining u eni

// ---------- Teksturalar ----------
const rng = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function postloq(g, t, tur) {
  const R = { chinor: ['#8d8672', '#b9b196', '#6a6450'], qayin: ['#dcd9cf', '#f1efe8', '#2a2725'], qora: ['#4a3b30', '#66533f', '#2a211b'], kul: ['#87796a', '#a4957f', '#554a40'], terak: ['#8b8a78', '#a9a892', '#4b483c'] }[tur];
  g.save(); g.beginPath(); g.rect(0, 0, PO, BO); g.clip(); g.fillStyle = R[0]; g.fillRect(0, 0, PO, BO);
  if (tur === 'chinor') for (let i = 0; i < 90; i++) { g.fillStyle = [R[1], R[2], '#a59f83', '#7b7b60'][i % 4]; g.globalAlpha = .55; const y = t(0, BO), x = t(0, PO), a = t(4, 17), b = t(7, 26), c = t(-.4, .4); for (const d of [0, BO, -BO]) { g.beginPath(); g.ellipse(x, y + d, a, b, c, 0, 6.3); g.fill() } }
  else if (tur === 'qayin') { for (let i = 0; i < 60; i++) { g.globalAlpha = .5; g.fillStyle = R[1]; g.fillRect(t(0, PO), t(0, BO), t(8, 50), t(2, 9)) } for (let i = 0; i < 46; i++) { g.globalAlpha = t(.4, .95); g.fillStyle = R[2]; const y = t(6, BO - 10); g.beginPath(); g.ellipse(t(0, PO), y, t(5, 24), t(1, 4.5), t(-.12, .12), 0, 6.3); g.fill() } }
  else for (let i = 0; i < 340; i++) { g.globalAlpha = t(.25, .7); g.strokeStyle = i % 3 ? R[2] : R[1]; g.lineWidth = t(1, 4); const x = t(0, PO), y = t(0, BO), e = t(-6, 6), l = t(14, 50); for (const d of [0, BO, -BO]) { g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + e, y + d + l); g.stroke() } }
  // Yumaloq ko‘rinsin: chetlari qoraroq.
  g.globalAlpha = 1; const q = g.createLinearGradient(0, 0, PO, 0); q.addColorStop(0, '#0005'); q.addColorStop(.3, '#0000'); q.addColorStop(.7, '#0000'); q.addColorStop(1, '#0005'); g.fillStyle = q; g.fillRect(0, 0, PO, BO); g.restore();
}
// Bitta barg shakli. l uzunligi.
const SHAKL = {
  oddiy(g, l) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .34, -l * .42, l * .06, -l); g.quadraticCurveTo(-l * .36, -l * .5, 0, 0); g.fill() },
  panja(g, l) { g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 10; i++) { const a = -2.35 + i * .47, r = l * (i % 2 ? 1 : .55) * (1 - .25 * Math.abs(i - 5) / 5); g.lineTo(Math.sin(a) * r, -l * .3 - Math.cos(a) * r * .8) } g.closePath(); g.fill() },
  yumaloq(g, l) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .75, -l * .28, 0, -l); g.quadraticCurveTo(-l * .75, -l * .28, 0, 0); g.fill() },
};
function bargTopi(g, t, k, { shakl, olcham, rang, soni, novda }) {
  const w = (EN - PO) / 2, x0 = PO + k * w; g.save(); g.beginPath(); g.rect(x0 + 3, 0, w - 6, BO); g.clip(); g.translate(x0 + w / 2, BO);
  const uch = []; const shox = (x, y, a, l, d) => { const u = x + Math.sin(a) * l, v = y - Math.cos(a) * l; g.strokeStyle = novda ?? (d > 1 ? '#54453a' : '#5d5a3c'); g.lineWidth = novda ? 1.5 + d * 1.5 : 1 + d * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); for (let i = 0; i < 5; i++) uch.push([aralash(x, u, i / 5), aralash(y, v, i / 5), a]); if (d) for (let i = 0; i < 4; i++) { const q = .3 + i * .22; shox(aralash(x, u, q), aralash(y, v, q), a + (i % 2 ? 1 : -1) * t(.45, 1.05), l * t(.42, .62), d - 1) } };
  shox(0, -4, t(-.1, .1), BO * .5, novda ? 3 : 2);
  // Orqadagi barglar to‘q, oldindagilar och: tekstura ichida ham chuqurlik bor.
  for (let i = 0; i < soni; i++) { const [x, y, a] = t.dan(uch), z = i / soni, px = x + t(-26, 26), py = y + t(-26, 20); if (Math.hypot(px / (w * .47), (py + BO * .5) / (BO * .48)) > 1) continue; g.save(); g.translate(px, py); g.rotate(a + t(-1.5, 1.5)); g.scale(t(.75, 1), 1); const [h, s, l] = rang; g.fillStyle = rng(h + t(-9, 9), s + t(-9, 7), l * (.52 + .62 * z) + t(-3, 4)); const q = olcham * t(.7, 1.2); SHAKL[shakl](g, q); g.strokeStyle = rng(h - 6, s, l * 1.35, .45); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -q * .85); g.stroke(); g.restore() }
  g.restore();
}
// Ignabargli shox: ustidan ko‘rinishi, poyasi pastda.
function ignaShox(g, t, k, rang) {
  const w = (EN - PO) / 2, x0 = PO + k * w; g.save(); g.beginPath(); g.rect(x0 + 3, 0, w - 6, BO); g.clip(); g.translate(x0 + w / 2, BO); g.lineCap = 'round';
  const igna = (x, y, a, l, z) => { const n = Math.ceil(l / 3.1); for (let i = 0; i < n; i++) { const q = i / n, px = x + Math.sin(a) * l * q, py = y - Math.cos(a) * l * q; for (const s of [-1, 1]) { const b = a + s * t(.55, 1.15), u = t(11, 19) * (1 - q * .35); g.strokeStyle = rng(rang[0] + t(-8, 10), rang[1] + t(-8, 8), rang[2] * (.5 + .65 * z) + t(-3, 5)); g.lineWidth = t(1.6, 2.9); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(b) * u, py - Math.cos(b) * u); g.stroke() } } };
  for (const z of [0, .5, 1]) { for (let i = 0; i < 15; i++) { const q = .04 + i / 15 * .88, s = i % 2 ? 1 : -1, l = (w * .5) * Math.pow(1 - q, .62) * t(.72, 1) + 16, y = -q * BO * .93, a = s * t(.72, 1.02); g.strokeStyle = '#4b3a2b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); igna(0, y, a, l, z); if (l > 70) for (const m of [.35, .6]) igna(Math.sin(a) * l * m, y - Math.cos(a) * l * m, a - s * .6, l * .34, z) } igna(0, -8, 0, BO * .9, z) }
  g.restore();
}
const TUR = {
  chinor: { postloq: 'chinor', barg: { shakl: 'panja', olcham: 40, rang: [82, 32, 28], soni: 620 }, fon: [58, 70, 38] },
  qayrag: { postloq: 'qora', barg: { shakl: 'oddiy', olcham: 38, rang: [94, 30, 24], soni: 860 }, fon: [42, 58, 32] },
  qayin: { postloq: 'qayin', barg: { shakl: 'yumaloq', olcham: 24, rang: [72, 44, 39], soni: 900 }, fon: [104, 110, 48] },
  qishQayin: { postloq: 'qayin', barg: { shakl: 'yumaloq', olcham: 22, rang: [28, 48, 40], soni: 7, novda: '#8d7d72' }, fon: [141, 125, 114] },// qishda: yalang‘och shoxlar, qurigan barg qoldiqlari
  terak: { postloq: 'terak', barg: { shakl: 'yumaloq', olcham: 29, rang: [80, 38, 33], soni: 900 }, fon: [74, 88, 40] },
  majnuntol: { postloq: 'qora', barg: { shakl: 'oddiy', olcham: 34, rang: [76, 42, 34], soni: 780 }, fon: [84, 98, 42] },// osilgan shoxlar
  archa: { postloq: 'qora', igna: [122, 24, 22], fon: [30, 50, 34] },
  saksovul: { postloq: 'kul', barg: { shakl: 'oddiy', olcham: 30, rang: [66, 22, 42], soni: 420 }, fon: [112, 114, 78] },
};
export function bargRasmi(tur) {
  const q = TUR[tur], t = tasodif(tur.length * 911 + 5); return shaffof(EN, BO, g => { postloq(g, t, q.postloq); for (const k of [0, 1]) q.igna ? ignaShox(g, t, k, q.igna) : bargTopi(g, t, k, q.barg) }, q.fon);
}
export function bargMaterial(map, { kesim = .42, orqaNur = .55, past = null } = {}) {// past: [r, g, b], kechqurun ko‘cha chiroqlari tojni pastdan yoritadi
  const m = new T.MeshLambertMaterial({ map, alphaTest: kesim, side: T.DoubleSide, vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.shamol = shamol;
    s.vertexShader = 'attribute float egil;uniform float shamol;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float faza=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;
      #else
      float faza=0.;
      #endif
      transformed.x+=egil*(.05*sin(shamol*1.1+faza)+.022*sin(shamol*3.7+position.y*1.9+position.z*2.3+faza));
      transformed.z+=egil*(.036*sin(shamol*.9+faza*1.7)+.022*sin(shamol*3.1+position.x*2.1+position.y*1.3));`);
    // Uzoqda mayda barglar yo‘qolib, toj siyraklashib qolmasin: mip darajasiga qarab shaffoflik ko‘tariladi.
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 e=vMapUv*vec2(${EN}.,${BO}.),dx=dFdx(e),dy=dFdy(e); diffuseColor.a*=1.+.2*max(0.,.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy))))); }`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      { float orqa=max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)); reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(${orqaNur.toFixed(2)}*orqa*orqa*step(${(PO / EN).toFixed(4)},vMapUv.x)); }
      #endif`);
  };
  if (past) { const eski = m.onBeforeCompile; m.onBeforeCompile = s => {
    eski(s); s.vertexShader = 'varying float boyi;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nboyi=position.y;');
    s.fragmentShader = 'varying float boyi;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(${past.map(c => c.toFixed(3))})*(1.-smoothstep(1.,9.,boyi))*mix(.35,1.,step(${(PO / EN).toFixed(4)},vMapUv.x));`);
  } }
  m.customProgramCacheKey = () => 'barg' + orqaNur + (past ?? ''); return m;
}

// ---------- Shakl ----------
class Shakl {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.E = []; this.I = [] }
  n(p, n, u, c, e) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push(...u); this.C.push(...c); this.E.push(e); return this.P.length / 3 - 1 }
  // Egri nay: nuqtalar bo‘ylab torayadi.
  nay(yol, r0, r1, n, egil = 0) {
    let old = null, L = 0; yol.forEach((p, j) => {
      const d = (yol[j + 1] ?? p).clone().sub(yol[j - 1] ?? p).normalize(), s = d.clone().cross(Math.abs(d.y) > .95 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), t = s.clone().cross(d); if (j) L += p.distanceTo(yol[j - 1]); const f = j / (yol.length - 1), r = aralash(r0, r1, f), qator = [];
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)); const ao = p.y < .8 ? .55 + Math.max(0, p.y) * .5 : .95; qator.push(this.n(p.clone().addScaledVector(q, r), q, [i / n * PO / EN * .98 + .001, L / 2.6], [ao, ao, ao], egil * f)) }
      if (old) for (let i = 0; i < n; i++) this.I.push(old[i], qator[i], old[i + 1], old[i + 1], qator[i], qator[i + 1]); old = qator;
    });
  }
  // Barg kartasi: pastki o‘rtasi o, u bo‘ylab w eni, v bo‘ylab h bo‘yi.
  karta(o, u, v, w, h, k, teskari, normal, rang, egil, q = 1) {
    const u0 = PO / EN + k * BARG + .004, u1 = u0 + BARG - .008, id = [];
    for (let j = 0; j <= q; j++) for (const i of [0, 1]) { const f = j / q, p = o.clone().addScaledVector(u, (i - .5) * w).addScaledVector(v, h * f); if (q > 1) p.y -= h * .22 * f * f; id.push(this.n(p, normal(p), [teskari ? aralash(u1, u0, i) : aralash(u0, u1, i), aralash(.012, .985, f)], rang(p, f), egil(p, f))) }
    for (let j = 0; j < q; j++) { const a = j * 2; this.I.push(id[a], id[a + 1], id[a + 3], id[a], id[a + 3], id[a + 2]) }
  }
  geo() { const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3], ['egil', this.E, 1]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k)); g.setIndex(this.I); return g }
}
// Bargli daraxt. toj: [radius, balandlik yarmi, markaz y], tana: [bo‘yi, radius], lob: nechta to‘p. sodda: uzoq uchun yengil nusxa.
function bargli(urug, { tana: [tb, tr], toj: [tx, ty, my], lob, lobR, karta, kam = 5, cho = 0, egri = .35 }, sodda) {
  const t = tasodif(urug), S = new Shakl(), markaz = V(t(-.3, .3), my, t(-.3, .3)), L = [], uchi = V(t(-egri, egri), tb, t(-egri, egri));
  for (let i = 0; i < lob; i++) { const f = (i + .5) / lob, a = i * 2.39996 + t(-.35, .35), h = 1 - 2 * f, r = Math.sqrt(Math.max(0, 1 - h * h)) * t(.62, .84); L.push({ p: V(markaz.x + Math.cos(a) * r * tx, my + h * ty * .78 + t(-.3, .3), markaz.z + Math.sin(a) * r * tx), r: lobR * t(.8, 1.2) }) }
  const ild = [V(0, -.6, 0), V(t(-.05, .05), tb * .3, t(-.05, .05)), V(uchi.x * .5, tb * .65, uchi.z * .5), uchi]; S.nay(ild, tr * 1.28, tr * .8, sodda ? 4 : 8); if (!sodda) S.nay([V(0, -.3, 0), V(0, .5, 0)], tr * 1.95, tr * 1.08, 8);
  const yuq = V(aralash(uchi.x, markaz.x, .6), my + ty * .35, aralash(uchi.z, markaz.z, .6)); S.nay([uchi, uchi.clone().lerp(yuq, .5).add(V(t(-.2, .2), 0, t(-.2, .2))), yuq], tr * .78, tr * .2, sodda ? 3 : 6, .3);
  if (!sodda) for (const l of L) { const b = uchi.clone().lerp(yuq, Math.max(0, Math.min(.8, (l.p.y - tb) / (yuq.y - tb) - .35))), o = b.clone().lerp(l.p, .5); o.y -= .12 * b.distanceTo(l.p); S.nay([b, o, l.p], tr * .42, tr * .1, 5, .5); for (let i = 0; i < 3; i++) { const e = l.p.clone().add(V(t(-1, 1), t(-.3, 1), t(-1, 1)).multiplyScalar(l.r * .75)); S.nay([o.clone().lerp(l.p, .6), e], tr * .14, tr * .04, 3, .8) } }
  for (const l of L) {
    const m = sodda ? kam : karta;
    for (let i = 0; i < m; i++) {
      const f = (i + .5) / m, h = 1 - 1.72 * f, a = i * 2.39996 + l.r * 9, r = Math.sqrt(Math.max(0, 1 - h * h)), d = V(Math.cos(a) * r, h, Math.sin(a) * r), w = l.r * t(1.05, 1.5) * (sodda ? 1.55 : 1);
      // Karta to‘p yuzasiga urinma tushadi, bir qismi esa tik turadi: chetidan ham bargli ko‘rinadi.
      const yon = V(t(-1, 1), t(-.4, .4), t(-1, 1)).normalize(), v = d.clone().multiplyScalar(i % 3 ? .55 : 1.1).add(V(t(-.6, .6), t(.1, .8) - cho, t(-.6, .6))).normalize(), u = v.clone().cross(yon).normalize(), o = l.p.clone().addScaledVector(d, l.r * (sodda ? .3 : .42)).addScaledVector(v, -w * .36);
      S.karta(o, u, v, w, w * 1.08, i & 1, t() < .5, p => p.clone().sub(l.p).normalize().multiplyScalar(.75).add(V((p.x - markaz.x) / tx, (p.y - my) / ty + .22, (p.z - markaz.z) / tx)).normalize(),
        p => { const e = Math.min(1, V((p.x - markaz.x) / tx, (p.y - my) / ty, (p.z - markaz.z) / tx).length()), b = tekis(p.y, my - ty, my + ty * .8), k = (.34 + .66 * e * e) * (.62 + .44 * b); return [k * 1.02, k, k * .94] }, (p, f) => .5 + f * 1.1, 1);
    }
  }
  return S.geo();
}
// Ignabargli: qavat-qavat osilgan shoxlar.
function ignali(urug, { boy, tr, keng, qavat, shox, past = .1 }, sodda) {
  const t = tasodif(urug), S = new Shakl(), oq = () => [1, 1, 1], tepa = () => V(0, 1, 0); S.nay([V(0, -.8, 0), V(t(-.1, .1), boy * .5, t(-.1, .1)), V(0, boy * .97, 0)], tr, tr * .12, sodda ? 4 : 7, .25);
  const q = sodda ? Math.ceil(qavat * .72) : qavat, m = sodda ? Math.max(5, shox - 1) : shox;
  for (let i = 0; i < q; i++) {
    const f = i / (q - 1), y = boy * (past + (.955 - past) * Math.pow(f, .92)), l = keng * Math.pow(1 - f, .82) * t(.86, 1.12) + .34;
    for (let j = 0; j < m; j++) {
      const a = j / m * 6.283 + i * 1.13 + t(-.25, .25), e = t(.86, 1.14) * l, og = aralash(-.3, .42, f) + t(-.1, .1), v = V(Math.cos(a) * Math.cos(og), Math.sin(og), Math.sin(a) * Math.cos(og)), u = V(-Math.sin(a), t(-.28, .28), Math.cos(a)).normalize();
      S.karta(V(0, y + t(-.2, .2), 0), u, v, e * (sodda ? 1.25 : .92), e, j & 1, t() < .5, p => V(p.x, .55 * Math.hypot(p.x, p.z) + .25, p.z).normalize(), (p, g) => { const k = (.36 + .7 * g) * (.7 + .34 * f); return [k, k, k] }, (p, g) => g * (.35 + f * .5), sodda ? 1 : 2);
    }
  }
  for (const [k, u] of [[0, V(1, 0, 0)], [1, V(0, 0, 1)]]) S.karta(V(0, boy * .9, 0), u, V(0, 1, 0), boy * .07, boy * .13, k, false, tepa, oq, () => .6);
  return S.geo();
}
const YASA = {
  chinor: [[11, { tana: [3.5, .29], toj: [3.9, 3.0, 7.1], lob: 10, lobR: 1.72, karta: 15 }], [23, { tana: [4, .33], toj: [4.3, 3.5, 8.2], lob: 12, lobR: 1.8, karta: 15 }], [37, { tana: [3.1, .25], toj: [3.3, 2.7, 6.2], lob: 8, lobR: 1.62, karta: 16 }]],
  qayrag: [[41, { tana: [2.8, .27], toj: [3.3, 2.7, 5.9], lob: 10, lobR: 1.5, karta: 14 }], [53, { tana: [3.1, .3], toj: [3.7, 2.4, 6], lob: 11, lobR: 1.5, karta: 14 }]],
  qayin: [[61, { tana: [3.6, .15], toj: [2, 4.0, 7.6], lob: 11, lobR: 1.12, karta: 13, cho: .55 }], [67, { tana: [3.2, .13], toj: [1.7, 3.4, 6.6], lob: 9, lobR: 1.05, karta: 13, cho: .55 }]],
  terak: [[71, { tana: [2.2, .24], toj: [1.35, 6.2, 8.4], lob: 14, lobR: 1.08, karta: 12, cho: -.5 }], [79, { tana: [2, .2], toj: [1.15, 5.2, 7.2], lob: 12, lobR: 1, karta: 12, cho: -.5 }]],
  majnuntol: [[107, { tana: [2.5, .26], toj: [3.2, 2.7, 4.9], lob: 13, lobR: 1.35, karta: 14, cho: 1.7 }]],
  archa: [[83, { boy: 13.5, tr: .24, keng: 3.5, qavat: 17, shox: 7 }], [89, { boy: 10.5, tr: .2, keng: 3.1, qavat: 14, shox: 7 }], [97, { boy: 16.5, tr: .29, keng: 3.7, qavat: 20, shox: 7, past: .16 }]],
  saksovul: [[101, { tana: [.8, .16], toj: [1.9, 1.05, 1.9], lob: 9, lobR: .72, karta: 7, egri: .5, cho: -.2 }], [103, { tana: [.6, .13], toj: [1.5, .8, 1.5], lob: 7, lobR: .66, karta: 7, egri: .4, cho: -.2 }]],
};
// Tur uchun [{ yaqin, uzoq }] geometriyalar va bitta material.
export function daraxtTuri(tur, sozlama) {
  const mat = bargMaterial(bargRasmi(tur), sozlama), f = tur === 'archa' ? ignali : bargli;
  return { mat, shakl: (YASA[tur] ?? YASA.qayin).map(([u, o]) => ({ yaqin: f(u, o, false), uzoq: f(u, o, true) })) };
}

// ---------- To‘da ----------
// Ko‘p nusxa: yaqindagilari to‘liq, uzoqdagilari sodda shaklda, undan narisi chizilmaydi. Taqsimot faqat kamera siljiganda yangilanadi.
// narsa: { tur, v, x, y, z, k (o‘lcham), a (burilish), q (to‘liq burilish, a o‘rniga), r (rang), ky (bo‘yi, ixtiyoriy) }
export class Toda {
  constructor(guruh, turlar, narsalar, { d1 = 62, d2 = 260, soya = true, qatlam = 0 } = {}) {
    this.d1 = d1 * d1; this.d2 = d2 * d2; this.bor = new Map(); const o = new T.Object3D(); this.ox = null;
    for (const n of narsalar) {
      const kalit = n.tur + n.v; let b = this.bor.get(kalit); if (!b) this.bor.set(kalit, b = { n: [], tur: turlar[n.tur], sh: turlar[n.tur].shakl[n.v] });
      o.position.set(n.x, n.y ?? 0, n.z); o.rotation.set(n.og ?? 0, n.a ?? 0, 0); if (n.q) o.quaternion.copy(n.q); o.scale.set(n.k, n.ky ?? n.k, n.k); o.updateMatrix(); b.n.push({ x: n.x, z: n.z, m: o.matrix.toArray(), c: n.r ?? [1, 1, 1] });
    }
    for (const b of this.bor.values()) for (const k of ['yaqin', 'uzoq']) {
      if (!b.sh[k]) continue; const m = b[k] = new T.InstancedMesh(b.sh[k], b.tur.mat, b.n.length); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.n.length * 3), 3); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.castShadow = soya && k === 'uzoq'; m.layers.set(qatlam); guruh.add(m);
    }
  }
  // hamma: soya bir marta chizilayotganda daraxtlarning hammasi (sodda shaklda) qo‘yiladi.
  yangila(x, z, hamma = false, past = false) {
    const d1 = past ? this.d1 * .3 : this.d1, d2 = past ? this.d2 * .55 : this.d2;
    if (!hamma && this.ox !== null && (x - this.ox) ** 2 + (z - this.oz) ** 2 < 25) return; this.ox = hamma ? null : x; this.oz = z;
    for (const b of this.bor.values()) {
      let i = 0, j = 0; const Y = b.yaqin, U = b.uzoq;
      for (const n of b.n) { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (!hamma && d > d2) continue; if (!hamma && (d < d1 || !U) && Y) { Y.instanceMatrix.array.set(n.m, i * 16); Y.instanceColor.array.set(n.c, i++ * 3) } else if (U) { U.instanceMatrix.array.set(n.m, j * 16); U.instanceColor.array.set(n.c, j++ * 3) } }
      for (const [m, k] of [[Y, i], [U, j]]) if (m) { m.count = k; m.visible = k > 0; for (const [a, s] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * s); a.needsUpdate = true } }
    }
  }
}

// Yo‘l chetidagi o‘tlar: bir to‘pi ikkita kesishgan karta.
export function otTuri(r1, r2) {
  const t = tasodif(77), map = shaffof(256, 128, (g, w, h) => { for (let i = 0; i < 230; i++) { const x = t(14, w - 14), b = t(30, h - 8) * (1 - .55 * Math.abs(x / w - .5)), e = t(-26, 26), k = t(); g.strokeStyle = `rgb(${r1.map((c, q) => aralash(c, r2[q], k) * (.6 + .5 * i / 230) | 0)})`; g.lineWidth = t(1.5, 3.6); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h - b * .6, x + e, h - b); g.stroke() } }, r1.map((c, i) => (c + r2[i]) / 2 * .75));
  const P = [], U = [], Nn = [], C = [], E = [], I = []; for (let k = 0; k < 2; k++) { const a = k * 1.57 + .3, c = Math.cos(a) * .6, s = Math.sin(a) * .6, i = k * 4; P.push(-c, -.04, -s, c, -.04, s, -c, .55, -s, c, .55, s); U.push(0, .01, 1, .01, 0, 1, 1, 1); for (let q = 0; q < 4; q++) { Nn.push(0, 1, 0); const v = q < 2 ? .55 : 1.05; C.push(v, v, v); E.push(q < 2 ? 0 : 1.2) } I.push(i, i + 1, i + 3, i, i + 3, i + 2) }
  const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', Nn, 3], ['uv', U, 2], ['color', C, 3], ['egil', E, 1]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k)); g.setIndex(I);
  map.wrapT = T.ClampToEdgeWrapping; return { mat: bargMaterial(map, { kesim: .35, orqaNur: .3 }), shakl: [{ yaqin: g }] };
}
// Narsa tagidagi yumshoq soya dog‘lari (haqiqiy soya yo‘q zonalar uchun).
export function soyaDoglar(guruh, joylar, kuch = .5) {
  const map = rasm(64, 64, (g, w) => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.45, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w) }), m = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map, transparent: true, opacity: kuch, depthWrite: false }), joylar.length), o = new T.Object3D();
  joylar.forEach((j, i) => { o.position.set(j.x, (j.y ?? 0) + .09, j.z); o.scale.setScalar(j.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.layers.set(1); m.frustumCulled = false; guruh.add(m);
}
