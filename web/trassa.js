// Trassaning o‘zi: asfalt, yo‘lak, bordyur, devor, burilish belgilari, start darvozasi va chiroqlar. Ranglari zonaning uslubidan keladi.
import * as T from 'three';
import { N, TX, TZ, K, EN, DEVOR, UZUNLIK, nuqta } from '/umumiy/yol.js';
import { V, aralash, rasm, lateral, tasma, bolak, tort, don, dog, tasodif, rgb } from './asos.js';

// Devor kesimi bo‘ylab tasma: [[d, y], ...]. Har bo‘lakning normali alohida, qirrasi aniq ko‘rinadi.
function kesim(t, Q, qadam, r) {
  const n = Math.max(1, Math.round(UZUNLIK / qadam)), P = [], U = [], C = [], I = []; let L = [0]; for (let j = 1; j < Q.length; j++) L.push(L[j - 1] + Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1])); L = L.map(l => 1 - l / L.at(-1));
  for (let j = 0; j < Q.length - 1; j++) { const b = P.length / 3; for (let i = 0; i <= N; i++) { for (const q of [j, j + 1]) { P.push(...lateral(i, t * Q[q][0], Q[q][1])); U.push(i / N * n, Q[1][1] > .9 && j === 0 ? q : L[q]); const k = Q[q][1] < .1 ? .72 : 1; C.push(r[0] * k, r[1] * k, r[2] * k) } if (i < N) { const a = b + i * 2; t > 0 ? I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const DEVORLAR = {
  // Beton bloklar.
  beton: (g, w, h) => { g.fillStyle = '#77756f'; g.fillRect(0, 0, w, h); dog(g, w, h, 24, .16); don(g, w, h, 5000, .18); for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(i * w / 2, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * w / 2 + 4, 0, 2, h) } const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(20,14,8,.45)'); g.fillStyle = q; g.fillRect(0, 0, w, h) },
  // Girih naqshli past devor.
  girih: (g, w, h) => { g.fillStyle = '#d2b98c'; g.fillRect(0, 0, w, h); don(g, w, h, 5000, .14); const n = 8, a = w / n; g.fillStyle = '#1c6f8f'; g.fillRect(0, h * .3, w, h * .42); for (let i = 0; i < n; i++) { const x = (i + .5) * a, y = h * .51; g.save(); g.translate(x, y); for (const [r, c] of [[a * .5, '#f0e6cc'], [a * .4, '#0f4f7d'], [a * .22, '#e2b04a']]) { g.fillStyle = c; for (const b of [0, Math.PI / 4]) { g.save(); g.rotate(b); g.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); g.restore() } } g.restore(); g.fillStyle = '#38b0b4'; g.save(); g.translate(x + a / 2, y); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore() } g.fillStyle = '#efe3c4'; g.fillRect(0, h * .27, w, 6); g.fillRect(0, h * .72, w, 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, 3, h) },
  // Paxsa: qatlam-qatlam loy.
  paxsa: (g, w, h) => { g.fillStyle = '#b98f5e'; g.fillRect(0, 0, w, h); dog(g, w, h, 30, .09); don(g, w, h, 9000, .16, 2); for (let j = 1; j < 4; j++) { g.strokeStyle = 'rgba(70,40,15,.4)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, j * h / 4 + 3 * Math.sin(x / w * 12.566 + j)); g.stroke() } for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(60,34,12,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < h) g.lineTo(x += Math.random() * 12 - 6, y += 12); g.stroke() } },
};
// Bir necha geometriyani (faqat joy va normal) bittaga qo‘shadi.
function yig(G) { const g = new T.BufferGeometry(), P = [], M = []; for (const q of G) { const e = q.toNonIndexed(); for (const v of e.attributes.position.array) P.push(v); for (const v of e.attributes.normal.array) M.push(v); q.dispose(); e.dispose() } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(M, 3)); return g }

// u: { asfalt: [r, g, b], iz (shina izining quyuqligi), chiziq, chet: [chap, ong], chetEni (chet rangi yo‘l yarmining qancha qismiga yoyiladi), plitka: [a, b], bordyur: [a, b], devor, devorR, led, ledUzun, belgi: [fon, strelka], yolak }
export function yolQur(s, u) {
  const qosh = (g, m) => { const o = new T.Mesh(g, m); o.receiveShadow = true; o.layers.set(1); o.renderOrder = 2; s.add(o); return o };
  const asfalt = rasm(1024, 1024, (g, w, h) => {
    g.scale(2, 2); w /= 2; h /= 2; const t = tasodif(5), [r0, g0, b0] = u.asfalt; g.fillStyle = `rgb(${r0},${g0},${b0})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const q = t(-17, 21); g.fillStyle = `rgba(${r0 + q | 0},${g0 + q | 0},${b0 + q * 1.1 | 0},.6)`; g.fillRect(t(0, w), t(0, h), t(.6, 1.9), t(.6, 1.9)) }
    // Shina yurgan ikki iz har qatorda silliqroq va to‘qroq.
    for (const x of [.1, .24, .41, .59, .76, .9]) { const q = g.createLinearGradient((x - .055) * w, 0, (x + .055) * w, 0); q.addColorStop(0, 'rgba(12,12,14,0)'); q.addColorStop(.5, `rgba(12,12,14,${u.iz ?? .3})`); q.addColorStop(1, 'rgba(12,12,14,0)'); g.fillStyle = q; g.fillRect((x - .055) * w, 0, .11 * w, h) }
    for (const side of [0, 1]) { const x = w * side, q = g.createLinearGradient(x, 0, aralash(x, w * .5, u.chetEni ?? 1), 0); q.addColorStop(0, u.chet[side]); q.addColorStop(1, u.chetEni ? u.chet[side].replace(/[\d.]+\)$/, '0)') : 'rgba(22,22,21,0)'); g.fillStyle = q; g.fillRect(side ? w / 2 : 0, 0, w / 2, h) }
    // Moy dog‘lari.
    for (let i = 0; i < (u.moy ?? 5); i++) { const x = t(.1, .9) * w, y = t(.1, .9) * h, r = t(6, 18), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(6,6,9,.3)'); q.addColorStop(1, 'rgba(6,6,9,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r) }
    g.fillStyle = u.chiziq; g.fillRect(.022 * w, 0, 7, h); g.fillRect(.978 * w - 7, 0, 7, h); g.fillRect(w / 3 - 3, h * .1, 4, h * .42); g.fillRect(w * 2 / 3 - 3, h * .1, 4, h * .42);
    g.fillStyle = `rgba(${r0},${g0},${b0},.32)`; for (let i = 0; i < 2600; i++) g.fillRect(t.dan([.022, .964, 1 / 3 - .006, 2 / 3 - .006]) * w + t(0, 6), t(0, h), t(.5, 1.6), t(.5, 1.6));// bo‘yoq yeyilgan
  }, true, 4);
  // Material nomlari zona fayliga kerak: Chimyon har sirtga qorni nomiga qarab yotqizadi.
  const ma = new T.MeshLambertMaterial({ name: 'asfalt', map: asfalt, side: T.DoubleSide }); qosh(tasma(-EN, EN, 0, 0, 13), ma);
  // Shamol yo‘lga surgan qum: chetdan boshlanib yelkanday torayadigan tillar. Uzunligi 160 m, takrori sezilmaydi. Asfaltning o‘z shaderida qo‘shiladi: alohida shaffof qatlam qimmatga tushardi.
  if (u.qum) {
    const t = tasodif(31), mk = rasm(512, 2048, (G, w, h) => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h;
      const til = (k, y, b, e, a) => { for (const d of [0, h, -h]) { const x = k ? w : 0, z = k ? -1 : 1, q = g.createLinearGradient(x, 0, x + z * e, 0); q.addColorStop(0, `rgba(${u.qum},${a})`); q.addColorStop(.45, `rgba(${u.qum},${a * .62})`); q.addColorStop(1, `rgba(${u.qum},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x, y + d - b); g.bezierCurveTo(x + z * e * .3, y + d - b * .5, x + z * e * .5, y + d + b * .3, x + z * e, y + d + b * 1.5); g.bezierCurveTo(x + z * e * .55, y + d + b * .75, x + z * e * .25, y + d + b * .6, x, y + d + b); g.fill() } };
      for (const k of [0, 1]) { for (let i = 0; i < 7; i++) { const y = t(0, h), b = t(26, 60), e = t(.16, .4) * w; for (let j = 0; j < 9; j++) til(k, y + t(-b, b), b * t(.35, .9), e * t(.4, 1), .26) } for (let i = 0; i < 150; i++) til(k, t(0, h), t(5, 22), t(.02, .1) * w, .5) } G.filter = 'blur(5px)'; G.drawImage(c, 0, 0); G.filter = 'none';// bir marta xiralashtiriladi
      for (let i = 0; i < 5000; i++) { const k = t() < .5, e = t() * t() * .4 * w; G.fillStyle = `rgba(${u.qum},${t(.08, .24)})`; G.fillRect(k ? w - e : e, t(0, h), t(1, 2.5), 1) }
    }, true, 8);
    ma.onBeforeCompile = q => { q.uniforms.qum = { value: mk }; q.uniforms.qumRang = { value: new T.Color(`rgb(${u.qum})`) }; q.fragmentShader = 'uniform sampler2D qum;uniform vec3 qumRang;\n' + q.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,qumRang,texture2D(qum,vec2(vMapUv.x,vMapUv.y*${(Math.round(UZUNLIK / 160) / Math.round(UZUNLIK / 13)).toFixed(6)})).a);`) }; ma.customProgramCacheKey = () => 'qumli'; ma.addEventListener('dispose', () => mk.dispose());// uniformdagi rasmni zona tozalagichi ko‘rmaydi
  }
  const [pa, pb] = u.plitka, plitka = rasm(256, 256, (g, w) => { g.fillStyle = pb; g.fillRect(0, 0, w, w); const n = 4, a = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? pa : pb; g.fillRect(i * a + 1, j * a + 1, a - 2, a - 2); g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .12})`; g.fillRect(i * a + 1, j * a + 1, a - 2, a - 2) } don(g, w, w, 5000, .2) }, true), mp = new T.MeshLambertMaterial({ name: 'plitka', map: plitka, side: T.DoubleSide });
  for (const t of [-1, 1]) { qosh(tasma(t * EN, t * (DEVOR + .1), -.01, .06, 2.7), mp); if (u.yolak) qosh(tasma(t * (DEVOR + .5), t * (DEVOR + 5), .1, .02, 5), new T.MeshLambertMaterial({ color: u.yolak, map: plitka, side: T.DoubleSide })) }
  // Bordyur: burilishlarda ikki rangli.
  const P = [], C = [], [oq, qiz] = u.bordyur.map(rgb); for (let i = 0; i < N; i++) if (Math.max(Math.abs(K[i]), Math.abs(K[(i + 6) % N]), Math.abs(K[(i + N - 6) % N])) > .007) for (const t of [-1, 1]) { tort(P, lateral(i, t * (EN - .25), .015), lateral(i, t * (EN + .75), .07), lateral(i + 1, t * (EN - .25), .015), lateral(i + 1, t * (EN + .75), .07)); for (let k = 0; k < 6; k++) C.push(...(i % 2 ? oq : qiz)) }
  qosh(bolak(P, null, C), new T.MeshLambertMaterial({ name: 'bordyur', vertexColors: true, side: T.DoubleSide }));
  // Devor: ichki yuzi, usti va orqasi bor.
  const D = DEVOR + .1, temir = u.devor === 'temir', ust = temir ? .22 : .95, md = new T.MeshLambertMaterial({ name: 'devor', map: rasm(512, 256, DEVORLAR[temir ? 'beton' : u.devor], true, 4), vertexColors: true, side: T.DoubleSide });
  for (const t of [-1, 1]) { const o = new T.Mesh(kesim(t, [[D, 0], [D + (temir ? 0 : .12), ust], [D + .5, ust], [D + .6, -.25]], u.devor === 'girih' ? 5 : 6, u.devorR), md); o.receiveShadow = o.castShadow = true; s.add(o) }
  if (temir) {// tog‘ yo‘li: temir to‘siq va ustunchalar, orqasi ko‘rinib turadi
    const kul = new T.MeshLambertMaterial({ name: 'tosiq', map: rasm(64, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [a, c] of [[0, '#8d9699'], [.25, '#d3d9da'], [.5, '#757e82'], [.75, '#c9d0d2'], [1, '#666f73']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(0, 0, w, h); don(g, w, h, 500, .2) }, true), vertexColors: true, side: T.DoubleSide }), o = new T.Object3D(), A = [], B = [];
    for (const t of [-1, 1]) { s.add(new T.Mesh(kesim(t, [[D + .02, .48], [D - .02, .56], [D + .04, .65], [D - .02, .74], [D + .02, .83]], 4, [1, 1, 1]), kul)); for (let i = 0; i < N - 1; i += 2) { const [x, , z] = lateral(i, t * (D + .14)), a = Math.atan2(-TZ[i], TX[i]); o.position.set(x, 0, z); o.rotation.y = a; o.updateMatrix(); A.push(o.matrix.clone()); if (i % 6 === 0) { const [q, , e] = lateral(i, t * (D - .05)); o.position.set(q, .65, e); o.rotation.y = a + (t > 0 ? 0 : Math.PI); o.updateMatrix(); B.push(o.matrix.clone()) } } }
    for (const [g, m, L] of [[new T.BoxGeometry(.13, .92, .16).translate(0, .46, 0), new T.MeshLambertMaterial({ color: 0x6b7376 }), A], [new T.PlaneGeometry(.16, .13), new T.MeshBasicMaterial({ color: 0xffa14a }), B]]) { const q = new T.InstancedMesh(g, m, L.length); L.forEach((e, i) => q.setMatrixAt(i, e)); q.frustumCulled = false; s.add(q) }
  } else if (u.led) for (const [j, t] of [-1, 1].entries()) {
    const led = u.led[j % u.led.length], uz = u.ledUzun, tm = new T.MeshBasicMaterial({ side: T.DoubleSide, map: rasm(32, 256, (g, w, h) => { g.fillStyle = '#343333'; g.fillRect(0, 0, w, h); g.fillStyle = led; g.fillRect(0, 0, w, uz ? h : 12) }, true) }); if (uz) tm.color.setScalar(uz); s.add(new T.Mesh(tasma(t * (D + .06), t * (D + .075), .7, uz ? .79 : .84, 7), tm));
    const nur = new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: uz ? .3 : .14, map: rasm(128, 16, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, led + '00'); q.addColorStop(.8, led + '50'); q.addColorStop(1, led + 'e0'); g.fillStyle = q; g.fillRect(0, 0, w, h) }, true) }); nur.forceSinglePass = true; qosh(tasma(t * EN, t * DEVOR, .015, .085, 6), nur);
  }
  // Tashqi tomonda yo‘nalish belgilari: ramkali taxta va ustunchalar.
  const Q = [], U = [], R = []; for (let i = 0; i < N; i++) if (Math.abs(K[i]) > .013) { const t = Math.sign(K[i]) * (DEVOR + .33); tort(Q, lateral(i, t, 1.02), lateral(i, t, 2.35), lateral(i + 1, t, 1.02), lateral(i + 1, t, 2.35)); U.push(0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0); if (i % 2) R.push([...lateral(i, t * 1.006), Math.atan2(-TZ[i], TX[i])]) }
  s.add(new T.Mesh(bolak(Q, U), new T.MeshBasicMaterial({ side: T.DoubleSide, map: rasm(128, 96, (g, w, h) => { g.fillStyle = u.belgi[0]; g.fillRect(0, 0, w, h); g.fillStyle = u.belgi[1]; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.beginPath(); g.moveTo(22, 12); g.lineTo(62, 12); g.lineTo(102, 48); g.lineTo(62, 84); g.lineTo(22, 84); g.lineTo(62, 48); g.fill() }, true) })));
  { const m = new T.InstancedMesh(new T.BoxGeometry(.09, 2.36, .09).translate(0, 1.18, 0), new T.MeshLambertMaterial({ color: 0x3c4044 }), R.length), o = new T.Object3D(); R.forEach(([x, , z, a], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.frustumCulled = false; s.add(m) }
  const b = nuqta(0), st = qosh(new T.PlaneGeometry(2.4, EN * 2), new T.MeshLambertMaterial({ name: 'start', map: rasm(32, 256, g => { for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? '#f4f4f0' : '#17181c'; g.fillRect(i * 16, j * 16, 16, 16) } }) })); st.rotation.x = -Math.PI / 2; st.rotation.z = b.yaw; st.position.set(b.x, .02, b.z);
}
// Start darvozasi: panjarali fermalar, lavha va svetofor. Qaytadi: svetofor chiroqlari.
export function darvoza(s, yozuv, { fon = '#101834', ustun = 0x2a3350, nur = '#ffce74' } = {}) {
  const dv = new T.Group(), b = nuqta(0), k = DEVOR + 1.5, m = new T.MeshLambertMaterial({ color: ustun }), G = [], to = (w, h, d, x, y, z, rx = 0) => G.push(new T.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z));
  for (const t of [-1, 1]) { for (const x of [-.45, .45]) for (const z of [-.45, .45]) to(.13, 8.8, .13, x, 4.4, t * k + z); for (let i = 0; i < 9; i++) for (const x of [-.45, .45]) to(.06, 1.32, .06, x, .5 + i * .95, t * k, (i % 2 ? 1 : -1) * .75); for (let i = 0; i < 6; i++) to(1, .07, .95, 0, .4 + i * 1.7, t * k); to(1.7, .5, 1.7, 0, .25, t * k) } for (const y of [6.55, 8.75]) for (const x of [-.4, .4]) to(.13, .13, k * 2, x, y, 0);
  const f = new T.Mesh(yig(G), m); f.castShadow = true; dv.add(f);
  const my = new T.MeshBasicMaterial({ map: rasm(1024, 96, (g, w, h) => { g.fillStyle = fon; g.fillRect(0, 0, w, h); for (const t of [-1, 1]) { g.fillStyle = nur; g.fillRect(w / 2 + t * w / 4 - w / 4, 0, w / 2, 6); for (let j = 0; j < 5; j++) { g.save(); g.translate(w / 2 + t * (330 + 38 * j), 0); g.transform(1, 0, -t * .32, 1, 0, 0); g.fillRect(0, 19, 22, 60); g.restore() } } g.fillStyle = '#fff'; g.font = 'italic 700 63px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yozuv, w / 2, h / 2 + 4, 590) }) }), to2 = new T.Mesh(new T.BoxGeometry(.5, 2, k * 2 - .9), [my, my, m, m, m, m]); to2.position.y = 7.65; to2.castShadow = true;
  const svet = [0, 1, 2].map(i => { const q = new T.Mesh(new T.SphereGeometry(.42, 14, 10), new T.MeshBasicMaterial({ color: 0x2a1115 })); q.position.set(-.35, 5.75, (i - 1) * 1.25); dv.add(q); return q }), qt = new T.Mesh(new T.BoxGeometry(.3, 1.15, 3.9), new T.MeshLambertMaterial({ color: 0x14161c })); qt.position.set(-.05, 5.75, 0); dv.add(to2, qt); dv.position.set(b.x + 1.5 * Math.cos(b.yaw), 0, b.z - 1.5 * Math.sin(b.yaw)); dv.rotation.y = b.yaw; s.add(dv); return svet;
}
// Yerga va devorga tushgan nur dog‘lari: hammasi bitta qo‘shiluvchi to‘r. L: [{ x, y, z, a, w, d, r (rang), yarim (uy oldidagi yarim doira, +z ga yoyiladi) } yoki { i, q, r }: i nuqtadagi devorning ichki yuzi, egriligi bo‘ylab].
export function yerNur(s, nurT, L) {
  const P = [], U = [], C = []; for (const { x, y = .13, z, a, w, d, r, yarim, i, q: yon } of L) {
    if (yon) { for (let j = -4; j < 4; j++) { const f = k => lateral(i + k, yon * (DEVOR + .06), 0), g = k => lateral(i + k, yon * (DEVOR + .18), .96); tort(P, g(j), f(j), g(j + 1), f(j + 1)); for (const [k, v] of [[j, .5], [j, .12], [j + 1, .5], [j, .12], [j + 1, .12], [j + 1, .5]]) { U.push(.5 + k / 8, v); C.push(...r) } } continue }
    const c = Math.cos(a), e = Math.sin(a), q = (u, v) => (v = yarim ? (v + 1) * d / 2 : v * d / 2, [x + u * w / 2 * c + v * e, y, z - u * w / 2 * e + v * c]), f = v => yarim ? .5 + (v + 1) * .25 : (v + 1) / 2;
    tort(P, q(-1, 1), q(-1, -1), q(1, 1), q(1, -1)); for (const [u, v] of [[-1, 1], [-1, -1], [1, 1], [-1, -1], [1, -1], [1, 1]]) { U.push((u + 1) / 2, f(v)); C.push(...r) }
  }
  const o = new T.Mesh(bolak(P, U, C), new T.MeshBasicMaterial({ map: nurT, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); o.layers.set(1); o.renderOrder = 4; s.add(o); return o;
}
// Aks kamerasi yer ostida turadi: o‘sha tasvirda lampa nuri yumaloq dog‘ emas, ho‘l yo‘ldagidek tik cho‘zilgan iz bo‘ladi.
const tikAks = m => { m.onBeforeCompile = q => {
  q.vertexShader = 'varying float oynada;\n' + q.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\noynada=step(cameraPosition.y,0.);gl_PointSize*=1.+1.3*oynada;');
  q.fragmentShader = 'varying float oynada;\n' + q.fragmentShader.replace('#include <map_particle_fragment>', 'vec2 uv=gl_PointCoord-.5;uv.x*=1.+6.5*oynada;if(abs(uv.x)>.5)discard;diffuseColor*=texture2D(map,uv+.5);diffuseColor.rgb*=1.-.45*oynada;');
}; m.customProgramCacheKey = () => 'tikAks'; return m };
// Ko‘cha chiroqlari. Qaytadi: lampalarning joyi (mashina laki uchun), kunduzi bo‘sh.
// yerga: { rang, devor } li ro‘yxat berilsa, unga ustun atrofidagi nur dog‘lari qo‘shiladi.
// yadro: chiroqning o‘z nur teksturasi (lampaNur), berilsa lampa oynasi ham yonadi va yassi oq shar o‘rniga mayda o‘zak bilan keng halo ko‘rinadi.
export const lampaNur = () => rasm(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [a, k] of [[0, 1], [.05, .8], [.1, .3], [.2, .13], [.4, .05], [.7, .012], [1, 0]]) q.addColorStop(a, `rgba(255,255,255,${k})`); g.fillStyle = q; g.fillRect(0, 0, w, w) });
export function chiroqlar(s, nurT, { yadro = null, halo = 7, oraliq = 17, rang = 0x3a3f4a, nur = [4, 2.84, 1.61], dog = 0xffc087, juft = false, yoniq = true, boy = 7.8, yerga = null } = {}) {
  const ch = []; for (let i = 4, t = 1; i < N - 6; i += oraliq, t = -t) for (const q of juft ? [t, -t] : [t]) ch.push([lateral(i, q * (DEVOR + 1.1)), Math.atan2(-TZ[i], TX[i]) + (q > 0 ? 0 : Math.PI), lateral(i, q * 4.2), lateral(i, q * (DEVOR - 1.35), boy - .06), lateral(i, q * (DEVOR + 5.8)), i, q]);
  const us = new T.InstancedMesh(yig([new T.CylinderGeometry(.07, .12, boy, 7).translate(0, boy / 2, 0), new T.CylinderGeometry(.16, .22, .9, 8).translate(0, .45, 0), new T.BoxGeometry(.1, .1, 2.2).rotateX(-.05).translate(0, boy + .02, 1.05), new T.BoxGeometry(.3, .1, .85).translate(0, boy + .06, 2.4)]), new T.MeshLambertMaterial({ color: rang }), ch.length), o = new T.Object3D(); us.castShadow = true; us.frustumCulled = false; s.add(us);
  const dg = yoniq && new T.InstancedMesh(new T.PlaneGeometry(17, 15).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: nurT, color: dog, transparent: true, opacity: .11, blending: T.AdditiveBlending, depthWrite: false, fog: false }), ch.length), Q = [];
  ch.forEach(([[x, , z], a, p, g], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.updateMatrix(); us.setMatrixAt(i, o.matrix); if (dg) { o.position.set(p[0], .035, p[2]); o.updateMatrix(); dg.setMatrixAt(i, o.matrix); Q.push(...g) } });
  if (!dg) return []; const lampaM = new T.PointsMaterial({ map: yadro ?? nurT, color: new T.Color(...nur), size: yadro ? halo : 3.2, transparent: true, blending: T.AdditiveBlending, depthWrite: false }); if (yadro) tikAks(lampaM); dg.layers.set(1); dg.frustumCulled = false; const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); s.add(dg, new T.Points(gg, lampaM));
  if (yadro) { const m = new T.InstancedMesh(new T.BoxGeometry(.24, .05, .7).translate(0, boy - .01, 2.4), new T.MeshBasicMaterial({ color: new T.Color(...nur) }), ch.length); ch.forEach(([[x, , z], a], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.frustumCulled = false; s.add(m) }
  // yerga: nur dog‘lari ro‘yxati (yerNur uchun). Ustun atrofidagi maysa va devorning ichki yuzi yoritiladi.
  if (yerga) for (const [, a, , , [x, , z], i, q] of ch) yerga.push({ x, z, a, w: 18, d: 10.4, r: yerga.rang }, { i, q, r: yerga.devor ?? yerga.rang });
  return ch.map(l => V(...l[3]));
}
// Yo‘l yonidagi reklama ekranlari: [yozuv, s, tomon, rang]. Qaytadi: egallagan joylari (oldiga daraxt tushmasin).
export function ekranlar(s, R, yoniq = 1) {
  const m = new T.MeshLambertMaterial({ color: 0x3a3f46 }), ust = yig([new T.BoxGeometry(9.4, 4.6, .3).translate(0, 6.6, 0), new T.CylinderGeometry(.2, .26, 5, 8).translate(0, 2.4, 0)]);
  return R.map(([y, q, t, r]) => { const n = nuqta(q, t * (DEVOR + 7)), g = new T.Group(), map = rasm(512, 240, (c, w, h) => { c.fillStyle = r; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(i * 90 - 40, h); c.lineTo(i * 90 + 5, h - 70); c.lineTo(i * 90 + 50, h); c.fill() } c.fillStyle = '#fff'; c.font = '700 66px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(y, w / 2, h / 2 - 8, w - 50) }), e = new T.Mesh(new T.PlaneGeometry(9, 4.2), yoniq ? new T.MeshBasicMaterial({ map }) : new T.MeshLambertMaterial({ map })), u = new T.Mesh(ust, m); if (yoniq) e.material.color.setScalar(yoniq); e.position.set(0, 6.6, .17); u.castShadow = true; g.add(e, u); g.position.set(n.x, 0, n.z); g.rotation.y = n.yaw - Math.PI / 2 + t * .45; s.add(g); const o = nuqta(q - 6, t * (DEVOR + 5.5)); return { x: o.x, z: o.z, w: 20, d: 5, a: n.yaw } });
}
