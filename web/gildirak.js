// Kodda yasaladigan g‘ildirak: shina, disk, kegaylar, tormoz diski va supporti. O‘qi z bo‘ylab, tashqi tomoni t (1 o‘ng, -1 chap).
import * as T from 'three';
// q: { r radius, w en, disk: { tur, n kegay soni, rang, d disk radiusi ulushi }, support: rangi }
export function gildirak(q, t, muhit, uzoq) {
  const { r, w } = q, D = { tur: 'kop', n: 10, rang: 0xb9bec6, d: .72, ...q.disk, ...(uzoq && q.disk?.tur !== 'temir' && q.disk?.tur !== 'qalin' ? { tur: 'kop', n: 8 } : {}) }, R = r * D.d, S = uzoq ? 14 : 36, h = w / 2, bor = { shina: yangi(), disk: yangi() };
  const aylan = (P, k, c) => qosh(bor[k], new T.LatheGeometry(P.map(a => new T.Vector2(...a)), S).rotateX(Math.PI / 2), c);
  // Shina kesimi: yon devori bo‘rtgan, yelkasi yumaloq.
  aylan(uzoq ? [[R, h * .82], [r * .95, h], [r, h * .74], [r, -h * .74], [r * .95, -h], [R, -h * .82]] : [[R * .985, h * .8], [R * 1.02, h * .9], [R + (r - R) * .35, h * 1.01], [R + (r - R) * .62, h * 1.0], [r * .972, h * .93], [r * .993, h * .83], [r, h * .7], [r, -h * .8], [r * .9, -h], [R, -h * .85]], 'shina', 0x111214);
  // Disk gardishi va ichki bochkasi.
  const y = h * .8; aylan([[R * 1.012, y], [R * .985, y + .008], [R * .955, y + .002], [R * .925, y - .035]], 'disk', D.rang); aylan([[R * .925, y - .035], [R * .9, y - .07]], 'shina', 0x3a3d42); aylan([[R * .9, y - .07], [R * .885, -h * .6]], 'shina', 0x101114); aylan([[R * .92, -h * .3], [0, -h * .32]], 'shina', 0x050506);
  const kegay = (a, w0, w1, c, r0 = .1 * R, r1 = R * .955, z0 = y - .045, z1 = y - .012, egr = 0) => {// markazdan gardishgacha torayib boruvchi, qirrasi silliqlangan nur
    const n = uzoq ? 2 : 4, K = [[-1.06, -.052], [-.94, -.008], [-.62, 0], [.62, 0], [.94, -.008], [1.06, -.052]], p = [], ind = []; for (let i = 0; i <= n; i++) { const u = i / n, ro = r0 + (r1 - r0) * u, ww = (w0 + (w1 - w0) * u) / 2, z = z0 + (z1 - z0) * u - .012 * Math.sin(u * Math.PI), b = a + egr * u; for (const [k, d] of K) p.push(ro * Math.cos(b) - k * ww * Math.sin(b), ro * Math.sin(b) + k * ww * Math.cos(b), z + d) }
    for (let i = 1; i <= n; i++) for (let j = 1; j < 6; j++) { const k = i * 6 + j; ind.push(k - 7, k - 1, k, k - 7, k, k - 6) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ind); g.computeVertexNormals(); const N = g.attributes.normal; if (N.getZ(2) < 0) { g.setIndex(ind.map((_, i) => ind[i - i % 3 + [0, 2, 1][i % 3]])); g.computeVertexNormals() } qosh(bor.disk, g, c);
  };
  const A = Math.PI * 2 / D.n;
  if (D.tur === 'temir') {// po‘lat disk: qalpoq va uning atrofidagi teshiklar
    aylan([[R * .95, y - .012], [R * .8, y - .02], [R * .62, y - .006], [R * .36, y - .004], [R * .3, y + .012], [0, y + .016]], 'disk', D.rang); if (D.qalpoq) aylan([[R * .44, y - .002], [R * .42, y + .012], [R * .34, y + .024], [R * .2, y + .032], [R * .17, y + .028], [0, y + .03]], 'disk', D.qalpoq); if (!uzoq) for (let i = 0; i < D.n; i++) qosh(bor.shina, new T.CircleGeometry(R * .075, 10).scale(1.5, .8, 1).rotateZ(Math.PI / 2).translate(R * .76, 0, y - .009).rotateZ(i * A), 0x060708);
  } else {
    for (let i = 0; i < D.n; i++) { const a = i * A; if (D.tur === 'qosh') for (const s of [-1, 1]) kegay(a + s * A * .1, .03, .026, D.rang, R * .12, R * .955, y - .045, y - .012, s * A * .13); else if (D.tur === 'y') { kegay(a, .05, .036, D.rang, R * .1, R * .62, y - .045, y - .024); for (const s of [-1, 1]) kegay(a + s * .02, .03, .024, D.rang, R * .55, R * .955, y - .026, y - .01, s * A * .23) } else if (D.tur === 'qalin') kegay(a, R * .3, R * .22, D.rang); else kegay(a, .036, .022, D.rang) }
    aylan([[R * .25, y - .09], [R * .235, y - .045], [R * .2, y - .034], [R * .13, y - .034], [R * .12, y - .022], [R * .1, y - .018], [0, y - .016]], 'disk', D.rang); if (!uzoq) for (let i = 0; i < 5; i++) qosh(bor.shina, new T.CylinderGeometry(R * .024, R * .024, .014, 6).rotateX(Math.PI / 2).translate(R * .17, 0, y - .033).rotateZ((i + .5) * Math.PI * .4), 0x2b2e33);
    if (!uzoq) aylan([[R * .8, -h * .1], [R * .79, -h * .02], [R * .4, -h * .02], [R * .36, h * .02], [0, h * .02]], 'disk', 0x4c4f54);
  }
  const chiq = [], ag = e => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(e.p.map((v, i) => i % 3 === 2 ? v * t : v), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(e.n.map((v, i) => i % 3 === 2 ? v * t : v), 3)); g.setAttribute('color', new T.Float32BufferAttribute(e.c, 3)); g.setIndex(t > 0 ? e.ind : e.ind.map((_, i, a) => a[i - i % 3 + [0, 2, 1][i % 3]])); return g };
  // Uzoqdagi disk yaqindagidek to‘q: model almashganda g‘ildirak oqarib ketmasin.
  if (uzoq) { const e = bor.shina, b = e.p.length / 3; bor.disk.c = bor.disk.c.map(k => k * .5); for (const k of ['p', 'n', 'c']) e[k].push(...bor.disk[k]); e.ind.push(...bor.disk.ind.map(i => i + b)); return [new T.Mesh(ag(e), mat('uzoq', muhit))] }
  chiq.push(new T.Mesh(ag(bor.shina), mat('shina', muhit)), new T.Mesh(ag(bor.disk), mat('disk', muhit)));
  if (q.support && D.tur !== 'temir') { const e = yangi(), g = new T.TorusGeometry(R * .66, R * .14, 8, 10, .95).scale(1, 1, .42 * .03 / .03).rotateZ(2.65).translate(0, 0, h * .02); qosh(e, g, q.support); chiq.push(new T.Mesh(ag(e), mat('support', muhit))) }
  return chiq;
}
const yangi = () => ({ p: [], n: [], c: [], ind: [] }), rg = new T.Color();
function qosh(e, g, c) { rg.set(c); const b = e.p.length / 3, p = g.attributes.position; e.p.push(...p.array); e.n.push(...g.attributes.normal.array); for (let i = 0; i < p.count; i++) e.c.push(rg.r, rg.g, rg.b); for (const i of g.index.array) e.ind.push(b + i); g.dispose() }
const M = new Map();
function mat(k, envMap) {
  const e = M.get(k); if (e && e.envMap === envMap) return e; const q = new T.MeshStandardMaterial({ name: k === 'support' ? k : 'gild', vertexColors: true, envMap, side: T.DoubleSide, ...{ shina: { metalness: 0, roughness: .82, envMapIntensity: .6 }, disk: { metalness: .72, roughness: .27, envMapIntensity: 2 }, support: { metalness: .3, roughness: .35 }, uzoq: { metalness: .4, roughness: .45, envMapIntensity: 1.3 } }[k] }); M.set(k, q); return q;
}
