// Chimyon: qishki tog‘ dovoni. Yupqa qor bosgan yonbag‘irlar, qalin archazor, yalang‘och qayinlar, yog‘och uylar va osma yo‘l.
import * as T from 'three';
import { UZUNLIK, DEVOR, yaqin, nuqta } from '/umumiy/yol.js';
import { tasodif, rgb, aralash, tekis, fbm, shovqin, Yigma, yer, yerRasm, ufq, V } from './asos.js';
import { yolQur, darvoza, chiroqlar, ekranlar } from './trassa.js';
import { daraxtTuri, otTuri, Toda } from './daraxt.js';
import { yogochRasm, toshRasm, derazaRasm, tunukaRasm, dacha, Joylar } from './bino.js';
import { tosh } from './vodiy.js';
import { qorla, USTI } from './qor.js';

// Yo‘l sirtlaridagi qor. Asfalt ochiq: qor faqat chetida, oq chiziqdan tashqarida qalin, ichkarida siyrak chang. null: qor yotmaydi.
const YOLDA = {
  asfalt: '(1.-smoothstep(-.1,.08,min(vMapUv.x,1.-vMapUv.x)*15.-.62*(qn-.22)))*.85+.2*smoothstep(.5,.75,qn)*(1.-smoothstep(.5,2.4,min(vMapUv.x,1.-vMapUv.x)*15.))',
  plitka: 'smoothstep(.5,.72,qn*.62+vMapUv.x*.5)*.92',
  bordyur: 'smoothstep(.55,.8,qn)*.4',
  devor: 'smoothstep(.15,.21,qP.y)*smoothstep(.25,.4,qn)',
  tosiq: 'smoothstep(.76,.8,qP.y)*smoothstep(.28,.42,qn)',
  start: null,
};

// Yer materiali: tekisda maysa, tikda qatlamli tosh. ikkinchi tekstura uchdagi qiyalikka qarab aralashadi.
export function yerMaterial(map, qoya, [a, b] = [.16, .36]) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, map }); m.qoya = qoya;
  m.onBeforeCompile = s => { s.uniforms.qoya = { value: qoya }; s.vertexShader = 'varying vec3 vJ;varying float vT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvJ=position;vT=1.-normal.y;'); s.fragmentShader = 'uniform sampler2D qoya;varying vec3 vJ;varying float vT;\n' + s.fragmentShader.replace('#include <map_fragment>', `
    vec3 q1=texture2D(map,vMapUv).rgb*1.7; float q2=texture2D(qoya,vec2((vJ.x+vJ.z)*.034,vJ.y*.052+vJ.x*.006)).r*texture2D(qoya,vec2((vJ.x-vJ.z)*.011,vJ.y*.017)).r;
    diffuseColor.rgb*=mix(q1,vec3(pow(q2*1.75,1.25)*1.5),smoothstep(${a},${b},vT+(q1.r-.8)*.12));`) }; m.customProgramCacheKey = () => 'yer' + a; return m;
}
export function qur(D, S) {
  const s = D.guruh, t = tasodif(1968), y = {}, J = new Joylar(), uylar = [];
  yolQur(s, { asfalt: [116, 118, 121], chiziq: '#f3f1e8', chet: ['rgba(70,78,70,.3)', 'rgba(70,78,70,.3)'], plitka: ['#6a6a64', '#62625d'], bordyur: ['#f1f1ee', '#d2232f'], devor: 'temir', devorR: [.8, .82, .82], belgi: ['#c41f2b', '#ffffff'] });
  D.svet = darvoza(s, 'CHIMYON   DOVONI', { fon: '#1d3a33', ustun: 0x4a4f4d, nur: '#f2b13c' }); chiroqlar(s, S.nurT, { yoniq: false, oraliq: 44, rang: 0x4a4f50, boy: 7 }); D.dara = s => tekis(s, 420, 540) * (1 - tekis(s, 1560, 1700)); D.probalar = [24, 830]; D.soya = { markaz: [-5, 105], en: 460, bo: 330 };
  const lavha = ekranlar(s, [['Chimyon 1600 m', 60, -1, '#1257b0'], ['Tosh tushishi mumkin', 520, 1, '#a8641a'], ['Osma yo‘l →', 985, 1, '#1257b0'], ['Issiq choy, somsa', 1560, 1, '#7a3a22']], 0); J.q.push(...lavha);
  // Uylar yo‘l yonidagi tekis maydonchalarda turadi.
  for (const [q, k] of [[40, 1], [82, 1], [600, -1], [1010, 1], [1052, 1], [1100, 1], [1425, -1], [1590, 1], [1625, 1], [1985, 1]]) { const d = t(8.4, 10), n = nuqta(q, k * (DEVOR + 8.5 + d / 2)), p = { x: n.x, z: n.z, w: t(10, 13), d, a: n.yaw + (k > 0 ? 0 : Math.PI) + t(-.12, .12) }; if (J.mumkin({ ...p, w: p.w + 5 }, DEVOR + 5)) { J.qosh(p); uylar.push(p) } }
  // Lavhalar atrofi ham ochiq: yonbag‘ir yozuvni to‘smaydi, ustuni yerda turadi.
  const maydon = (x, z) => { let m = 0; for (const u of uylar) m = Math.max(m, 1 - tekis(Math.hypot(x - u.x, z - u.z), 11, 21)); for (const u of lavha) m = Math.max(m, 1 - tekis(Math.hypot(x - u.x, z - u.z), 15, 32)); return m };
  const bal = (x, z, d) => {
    if (d < 13.5) return -.12; const tik = tekis(fbm(x * .011 + 3, z * .011, 3), .42, .6), n = fbm(x * .045, z * .045, 4), k = 1 - Math.abs(2 * fbm(x * .008, z * .008 + 9, 4) - 1);
    let h = -.12 + tekis(d, 13.5, aralash(44, 23, tik)) * (2 + n * aralash(5, 17, tik)) + tekis(d, 24, 200) * (14 + 96 * k * k) + tekis(d, 14, 40) * (n - .5) * 5; const m = maydon(x, z); return m ? aralash(h, -.1, m) : h;
  };
  const maysa = rgb('#77704f'), quruq = rgb('#877e69'), qoya = rgb('#8d959f'), qor = [.92, .95, 1];
  // Tik qoyada qor faqat tokchalarda: yotiq cho‘zilgan yo‘llar.
  const sirt = yer(s, qorla(yerMaterial(yerRasm('maysa'), tosh()), 'max(smoothstep(.36,.52,qn+.16*(q1.r-1.2)+.0016*qP.y)*(1.-smoothstep(.24,.44,vT+.3*(.5-qn))),smoothstep(.5,.68,texture2D(qorNaqsh,vec2((qP.x-qP.z)*.021,qP.y*.13+qP.x*.008)).r+.25*(qn-.5))*smoothstep(.12,.2,vT)*(1.-smoothstep(.5,.75,vT))*.85)'), bal, (x, z, h, q, d) => { const k = shovqin(x * .06, z * .06), f = tekis(q, .16, .36); let r = maysa.map((c, i) => aralash(aralash(c, quruq[i], k * .7) * (d < 15 ? .8 : 1), qoya[i] * (.7 + .5 * k), f)); const w = tekis(h + 16 * k, 78, 100) * (1 - tekis(q, .3, .55)); return r.map((c, i) => aralash(c, qor[i], w)) }, { mayda: 4, yirik: 18, chegara: 74, eni: 330 });
  const fog = rgb(S.zona.osmon.tuman); ufq(s, 690, a => 110 + 150 * Math.pow(1 - Math.abs(2 * fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 5) - 1), 1.4), fog, [.3, .37, .46].map((c, i) => aralash(fog[i], c, .7)), { qor: { bal: 88, rang: [.74, .81, .89] } });
  // Xarsang yonbag‘ir normali bo‘ylab yotadi va yarmigacha botadi. Juda tik yoki egri joyda null: u yerda tosh turmaydi.
  const yotqiz = (x, z, k, ky, a) => {
    const e = k * .8, h = sirt(x, z), gx = (sirt(x + e, z) - sirt(x - e, z)) / (2 * e), gz = (sirt(x, z + e) - sirt(x, z - e)) / (2 * e); if (Math.hypot(gx, gz) > .95) return null;
    let past = 0; for (let i = 0; i < 8; i++) { const u = e * Math.cos(i * .785), v = e * Math.sin(i * .785); past = Math.min(past, sirt(x + u, z + v) - h - gx * u - gz * v) } if (past < -.35 * k) return null;
    return { y: h + past + ky * .12, q: new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-gx, 1, -gz).normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a)) };
  };
  const yerda = (x, z) => { yaqin(x, z, -1, y); const d = Math.abs(y.d); return d < 66 ? sirt(x, z) : bal(x, z, d) };// uzoqda yirik to‘r boshlanadi

  // Qiyalikda narsaning pastki cheti ham yerga tegishi uchun iz ostidagi eng past nuqta.
  const tag = (x, z, r) => { let m = 1e9; for (let i = 0; i < 6; i++) m = Math.min(m, yerda(x + r * Math.cos(i * 1.047), z + r * Math.sin(i * 1.047))); return m };

  const Y = new Yigma(260); for (const u of uylar) { Y.joy(u.x, -.1, u.z, u.a); dacha(Y, { ...u, t }) }
  // Osma yo‘l: ustunlar, arqon va kabinalar yo‘l ustidan toqqa ko‘tariladi.
  { const A = nuqta(1030, DEVOR + 40), B = nuqta(1030, -190), n = 7, U = []; Y.joy(0, 0, 0, 0); for (let i = 0; i < n; i++) { const f = i / (n - 1), x = aralash(A.x, B.x, f), z = aralash(A.z, B.z, f), g = yerda(x, z); if (Math.abs(y.d) < DEVOR + 3) continue; U.push([x, g + 15 + (i === 0 ? -4 : 0), z, g]) }
    const dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz), nx = -dz / l * 2.2, nz = dx / l * 2.2; for (const [x, h, z, g] of U) { Y.silindr('temir', x, g - 1, z, .5, .34, h - g + 1, 10, { r: [.62, .65, .66] }); Y.tosin('temir', [x - nx * 1.15, h, z - nz * 1.15], [x + nx * 1.15, h, z + nz * 1.15], .34, [.62, .65, .66]) }
    for (let i = 0; i < U.length - 1; i++) for (const q of [1, -1]) { const P = f => { const a = U[i], b = U[i + 1]; return [aralash(a[0], b[0], f) + nx * q, aralash(a[1], b[1], f) - 2.2 * 4 * f * (1 - f) + .1, aralash(a[2], b[2], f) + nz * q] }; for (let j = 0; j < 6; j++) Y.tosin('temir', P(j / 6), P((j + 1) / 6), .07, [.12, .12, .13]); const [cx, cy, cz] = P(q > 0 ? .3 : .7); Y.tosin('temir', [cx, cy, cz], [cx, cy - 1.6, cz], .08, [.2, .2, .2]); Y.joy(cx, cy - 3.8, cz, Math.atan2(-dz, dx)); Y.quti('temir', 0, 0, 0, 2, .9, 1.7, { r: q > 0 ? [.75, .12, .1] : [.9, .6, .1], tag: true }); Y.quti('temir', 0, .9, 0, 1.9, .95, 1.6, { r: [.12, .16, .2] }); Y.quti('temir', 0, 1.85, 0, 2.1, .35, 1.8, { r: [.85, .86, .86], engash: .75 }); Y.joy(0, 0, 0, 0) } }
  Y.tugat(s, { yogoch: yogochRasm(), tosh: toshRasm(), deraza: derazaRasm(false), tunuka: tunukaRasm('#5f6f63'), temir: new T.MeshLambertMaterial({ vertexColors: true }) });

  // ---------- O‘rmon, xarsanglar, o‘t ----------
  const turlar = { archa: daraxtTuri('archa'), qayin: daraxtTuri('qishQayin', { kesim: .36 }) }, otlar = { ot: otTuri([168, 146, 98], [116, 98, 62]) }, dar = [], ot = [], tosh1 = [];
  for (let i = 0; i < 5200 && dar.length < 1500; i++) {
    const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + 4.5 + 100 * Math.pow(t(), 1.55))), e = yaqin(n.x, n.z, -1, y), d = Math.abs(e.d); if (d < DEVOR + 4.4 || J.band(n.x, n.z, 5.5)) continue; const zich = fbm(n.x * .02 + 40, n.z * .02, 3); if (d > 22 && zich < .4) continue;
    const h = bal(n.x, n.z, d), q = bal(n.x + 1.5, n.z, d + .01), w = bal(n.x, n.z + 1.5, d + .01); if (Math.hypot(q - h, w - h) > 2.1) continue; const qay = d < 34 && t() < .2, k = qay ? t(.75, 1.1) : t(.6, 1.15), c = t(.8, 1.15), f = t(-.06, .06); if (d < 17 && !qay && k > .9) continue;
    dar.push({ tur: qay ? 'qayin' : 'archa', v: t(0, turlar[qay ? 'qayin' : 'archa'].shakl.length) | 0, x: n.x, y: Math.min(yerda(n.x, n.z), tag(n.x, n.z, .35)) - .12, z: n.z, k, ky: k * t(.9, 1.2), a: t(0, 6.28), r: [c + f, c, c - f] });
  }
  for (let i = 0; i < 3000; i++) { const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + t(.9, 9))), e = yaqin(n.x, n.z, -1, y), d = Math.abs(e.d); if (d < DEVOR + .8 || J.band(n.x, n.z)) continue; const g = bal(n.x, n.z, d), q = nuqta(e.s, Math.sign(e.d) * (d + 1)); if (Math.abs(bal(q.x, q.z, d + 1) - g) > .55) continue; const k = t(.7, 1.15); ot.push({ tur: 'ot', v: 0, x: n.x, y: sirt(n.x, n.z), z: n.z, k: t(.8, 1.9), a: t(0, 6.3), r: [k, k, k] }) }
  // Xarsang: notekis sharsimon tosh.
  const xg = xarsang(5), xm = new T.MeshLambertMaterial({ color: 0x868b91 }); for (let i = 0; i < 420; i++) { const n = nuqta(t(0, UZUNLIK), (t() < .5 ? 1 : -1) * (DEVOR + t(2.6, 16))), e = yaqin(n.x, n.z, -1, y), d = Math.abs(e.d); if (d < DEVOR + 2.4 || J.band(n.x, n.z, 1)) continue; const c = t(.6, 1), k = .3 + 1.3 * Math.pow(t(), 3) * (d > 14 ? 1.5 : .7); if (d - k * 1.3 < DEVOR + .7) continue; const ky = k * t(.55, .95), j = yotqiz(n.x, n.z, k, ky, t(0, 6.3)); if (!j) continue; tosh1.push({ tur: 'xarsang', v: t(0, 2) | 0, x: n.x, z: n.z, k, ky, ...j, r: [c, c * .98, c * .94] }) }
  D.todalar.push(new Toda(s, turlar, dar, { d1: 42, d2: 190 }), new Toda(s, otlar, ot, { d2: 46, qatlam: 1 }), new Toda(s, { xarsang: { mat: xm, shakl: [{ yaqin: xg }, { yaqin: xarsang(9) }] } }, tosh1, { d2: 130 }));
  // Archada qor shoxlarning ustida va uchida, qayinda deyarli yo‘q. Qolgan hamma narsaning tepasiga yupqa qatlam tushadi.
  qorla(turlar.archa.mat, 'smoothstep(.5,.72,texture2D(qorNaqsh,qP.xz*.23+qP.y*.31).r*.55+qn*.15+qN.y*.2+vColor.g*.16)*step(.125,vMapUv.x)*.9', 'vec3(.80,.86,.94)*(.4+.6*min(1.,vColor.g))'); qorla(otlar.ot.mat, 'smoothstep(.35,.7,qn)*smoothstep(.3,1.,vMapUv.y)*.6'); turlar.qayin.mat.qorli = true;
  s.traverse(({ material: m }) => { if (m?.isMeshLambertMaterial && !m.qorli && YOLDA[m.name] !== null) qorla(m, YOLDA[m.name] ?? USTI) });
}
export function xarsang(urug) {
  const t = tasodif(urug * 131), g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, K = Array.from({ length: 9 }, () => [V(t(-1, 1), t(-1, 1), t(-1, 1)).normalize(), t(.62, .92)]), v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of K) { const k = v.dot(n); if (k > d) v.addScaledVector(n, d - k) } p.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals(); return g;
}
