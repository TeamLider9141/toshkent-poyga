// Kodda yasaladigan mashinalar uchun umumiy kuzov quruvchi. Har mashinaning o‘lcham va chiziqlari shakllar.js da.
// Kuzov va salon kesimlar bo‘ylab tortilgan silliq sirt. Chiroq, oyna, panjara va choklar shu sirtga tekis shakldan proyeksiya qilinadi,
// shuning uchun ular har doim kuzov yuzasida yotadi va hech qayerdan teshib chiqmaydi. x oldinga, y tepaga, z o‘ngga, metrda.
import * as T from 'three';
import { gildirak } from './gildirak.js';
const cheg = T.MathUtils.clamp, smooth = T.MathUtils.smoothstep;

// Nuqtalardan o‘tadigan silliq egri (Fritsch–Carlson): oraliqda to‘lqin bermaydi. P: [[x, y], ...], x o‘sib boradi.
export function egri(P) {
  if (typeof P === 'number') return () => P;
  const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = 1 - t; return P[i][1] * (1 + 2 * t) * u * u + P[i + 1][1] * t * t * (3 - 2 * t) + h * t * u * (m[i] * u - m[i + 1] * t);
  };
}
// Ko‘pburchak burchaklarini yumaloqlaydi. Nuqtaning uchinchi soni o‘sha burchak radiusi.
export function yumaloq(P, r = .02, n = 4) {
  const R = []; P.forEach((b, i) => {
    const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(b[2] ?? r, la * .48, lc * .48);
    if (q < .002) return R.push([b[0], b[1]]); const s = [b[0] + (a[0] - b[0]) * q / la, b[1] + (a[1] - b[1]) * q / la], e = [b[0] + (c[0] - b[0]) * q / lc, b[1] + (c[1] - b[1]) * q / lc];
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; R.push([s[0] * u * u + 2 * b[0] * t * u + e[0] * t * t, s[1] * u * u + 2 * b[1] * t * u + e[1] * t * t]) }
  }); return R;
}
export const doira = (u, v, r, s = r, n = 24) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * Math.PI * 2), v + s * Math.sin(i / n * Math.PI * 2)]);

// Sirtni bir o‘q bo‘ylab ko‘radi: (u, v) nuqtada eng tashqi yuza va uning normali. Uchburchaklar katakka bo‘lib qo‘yilgan, qidiruv tez.
class Soya {
  constructor(p, n, ind, oq, ish) {
    this.p = p; this.n = n; this.oq = oq; this.ish = ish; this.a = oq === 0 ? 2 : 0; this.b = oq === 1 ? 2 : 1; const { a, b } = this; this.h = .06; this.kat = new Map();
    for (let i = 0; i < ind.length; i += 3) {
      const A = ind[i] * 3, B = ind[i + 1] * 3, C = ind[i + 2] * 3, D = (p[B + a] - p[A + a]) * (p[C + b] - p[A + b]) - (p[C + a] - p[A + a]) * (p[B + b] - p[A + b]); if (Math.abs(D) < 1e-9 || (n[A + oq] + n[B + oq] + n[C + oq]) * ish <= 0) continue;
      const u0 = Math.floor(Math.min(p[A + a], p[B + a], p[C + a]) / this.h), u1 = Math.floor(Math.max(p[A + a], p[B + a], p[C + a]) / this.h), v0 = Math.floor(Math.min(p[A + b], p[B + b], p[C + b]) / this.h), v1 = Math.floor(Math.max(p[A + b], p[B + b], p[C + b]) / this.h);
      for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) { const k = u * 4096 + v; let q = this.kat.get(k); if (!q) this.kat.set(k, q = []); q.push(A, B, C, D) }
    }
  }
  _ol(u, v) {
    const { p, n, a, b, oq, ish } = this, q = this.kat.get(Math.floor(u / this.h) * 4096 + Math.floor(v / this.h)); if (!q) return null; let eng = -Infinity, R = null;
    for (let i = 0; i < q.length; i += 4) {
      const A = q[i], B = q[i + 1], C = q[i + 2], D = q[i + 3], t = ((u - p[A + a]) * (p[C + b] - p[A + b]) - (p[C + a] - p[A + a]) * (v - p[A + b])) / D, s = ((p[B + a] - p[A + a]) * (v - p[A + b]) - (u - p[A + a]) * (p[B + b] - p[A + b])) / D; if (t < -1e-4 || s < -1e-4 || t + s > 1.0001) continue;
      const w = p[A + oq] + t * (p[B + oq] - p[A + oq]) + s * (p[C + oq] - p[A + oq]); if (w * ish <= eng) continue; eng = w * ish; const r = 1 - t - s; R = { w, n: [0, 1, 2].map(k => n[A + k] * r + n[B + k] * t + n[C + k] * s) };
    }
    if (R) { const l = Math.hypot(...R.n) || 1; R.n = R.n.map(x => x / l) } return R;
  }
  // Sirtdan tashqariga chiqqan nuqta eng yaqin chetiga tortiladi.
  nuqta(u, v) {
    let r = this._ol(u, v), U = u, V = v; for (let d = .008; !r && d < .34; d *= 1.35) for (let i = 0; i < 12 && !r; i++) { U = u + d * Math.cos(i * Math.PI / 6); V = v + d * Math.sin(i * Math.PI / 6); r = this._ol(U, V) }
    if (!r) return null; const P = [0, 0, 0]; P[this.a] = U; P[this.b] = V; P[this.oq] = r.w; return { p: P, n: r.n };
  }
}

// Uchburchakni normali tomonga qaratib qo‘shadi.
function tri3(p, n, ind, a, b, d) { const A = [0, 1, 2].map(k => p[a * 3 + k]), B = [0, 1, 2].map(k => p[b * 3 + k] - A[k]), C = [0, 1, 2].map(k => p[d * 3 + k] - A[k]); (B[1] * C[2] - B[2] * C[1]) * n[a * 3] + (B[2] * C[0] - B[0] * C[2]) * n[a * 3 + 1] + (B[0] * C[1] - B[1] * C[0]) * n[a * 3 + 2] > 0 ? ind.push(a, b, d) : ind.push(a, d, b) }
// Raqam belgilari: 0..1 katakdagi siniq chiziqlar.
const HARF = { 0: [[[0, .1], [0, .9], [.12, 1], [.88, 1], [1, .9], [1, .1], [.88, 0], [.12, 0], [0, .1]]], 1: [[[.2, .8], [.6, 1], [.6, 0]]], 2: [[[0, .82], [.15, 1], [.85, 1], [1, .85], [1, .62], [0, 0], [1, 0]]], 3: [[[0, 1], [1, 1], [.45, .58], [.85, .56], [1, .4], [1, .15], [.85, 0], [.1, 0], [0, .15]]], 4: [[[.7, 0], [.7, 1], [0, .3], [1, .3]]], 5: [[[.95, 1], [.08, 1], [.05, .55], [.8, .6], [1, .45], [1, .15], [.82, 0], [.1, 0], [0, .12]]], 6: [[[.95, .9], [.8, 1], [.2, 1], [0, .8], [0, .15], [.15, 0], [.85, 0], [1, .15], [1, .4], [.85, .55], [0, .5]]], 7: [[[0, 1], [1, 1], [.35, 0]]], 8: [[[.12, .54], [0, .7], [.05, .92], [.2, 1], [.8, 1], [.95, .92], [1, .7], [.88, .54], [.12, .54], [0, .35], [0, .12], [.15, 0], [.85, 0], [1, .12], [1, .35], [.88, .54]]], 9: [[[0, .1], [.2, 0], [.8, 0], [1, .2], [1, .85], [.85, 1], [.15, 1], [0, .85], [0, .6], [.15, .45], [1, .5]]],
  A: [[[0, 0], [.5, 1], [1, 0]], [[.2, .32], [.8, .32]]], B: [[[0, 0], [0, 1], [.8, 1], [.95, .85], [.95, .65], [.8, .53], [0, .53]], [[.8, .53], [1, .38], [1, .14], [.85, 0], [0, 0]]], C: [[[1, .8], [.85, 1], [.15, 1], [0, .85], [0, .15], [.15, 0], [.85, 0], [1, .2]]], D: [[[0, 0], [0, 1], [.7, 1], [1, .75], [1, .25], [.7, 0], [0, 0]]], G: [[[1, .82], [.85, 1], [.15, 1], [0, .85], [0, .15], [.15, 0], [1, 0], [1, .45], [.55, .45]]], K: [[[0, 0], [0, 1]], [[1, 1], [0, .4]], [[.3, .58], [1, 0]]], M: [[[0, 0], [0, 1], [.5, .4], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], P: [[[0, 0], [0, 1], [.85, 1], [1, .85], [1, .6], [.85, .45], [0, .45]]], R: [[[0, 0], [0, 1], [.85, 1], [1, .85], [1, .62], [.85, .48], [0, .48]], [[.5, .48], [1, 0]]], S: [[[1, .85], [.85, 1], [.15, 1], [0, .85], [0, .65], [1, .38], [1, .15], [.85, 0], [.15, 0], [0, .15]]], T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]] };

const OQ = { old: [0, 1], orqa: [0, -1], yon: [2, 1], ust: [1, 1] };
export function kuzov(q, muhit, uzoq = false) {
  const g = new T.Group(), qism = new Map(), sirt = {}, aniq = uzoq ? .5 : 1;
  const joy = m => { let e = qism.get(m); if (!e) qism.set(m, e = { p: [], n: [], c: [], ind: [] }); return e }, rang = new T.Color();
  // Qismni qo‘shadi. m: 'boyoq', 'oyna', 'stop', 'led', 'qora' yoki 'krom'; rangi faqat oxirgi ikkitasida ishlatiladi. kozgu: chap tomoniga nusxasi.
  function qosh(m, p, n, ind, c = 0x101215, kozgu = false) {
    // c: bitta rang yoki har uch uchun alohida (r, g, b). Bo‘yoqda bu soya ko‘paytmasi: 1 to‘liq yorug‘.
    const C = Array.isArray(c) ? c : null; if (!C) { rang.set(m === 'boyoq' ? 0xffffff : c); if (m === 'led') rang.multiplyScalar(uzoq ? 1.1 : 1.25); c = rang } const e = joy(m), b = e.p.length / 3, N = p.length / 3;
    for (const t of kozgu ? [1, -1] : [1]) { const s = e.p.length / 3; for (let i = 0; i < N; i++) { e.p.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2] * t); e.n.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2] * t); C ? e.c.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]) : e.c.push(c.r, c.g, c.b) } for (let i = 0; i < ind.length; i += 3) t > 0 ? e.ind.push(s + ind[i], s + ind[i + 1], s + ind[i + 2]) : e.ind.push(s + ind[i], s + ind[i + 2], s + ind[i + 1]) }
    return b;
  }
  const geo = (m, G, c, kozgu) => { const i = G.index ? [...G.index.array] : Array.from({ length: G.attributes.position.count }, (_, k) => k); qosh(m, G.attributes.position.array, G.attributes.normal.array, i, c, kozgu); G.dispose() };
  // Qatorlar bo‘yicha to‘r. tomon: tashqi tomoni qaysi ekanini bildiradi.
  function tor(m, qator, c, teskari, kozgu, ort) {
    const w = qator[0].length, p = qator.flat(2), ind = []; for (let i = 1; i < qator.length; i++) for (let j = 1; j < w; j++) { const k = i * w + j, a = k - w - 1, b = k - w, d = k - 1; teskari ? ind.push(a, b, k, a, k, d) : ind.push(a, k, b, a, d, k) }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setIndex(ind); G.computeVertexNormals(); const N = G.attributes.normal.array;
    if (ort) for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 2]) < 1e-6) { const l = Math.hypot(N[i], N[i + 1]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] = 0 }
    qosh(m, p, N, ind, c, kozgu); return { p, n: [...N], ind, c: Array.isArray(c) ? c : undefined };
  }

  // ---------- Pastki kuzov ----------
  const xo = q.L / 2, ust = egri(q.ust), en = egri(q.en), yonK = egri(q.yon), past = egri(q.past), R = q.g.r + (q.arka?.bosh ?? .05), oqlar = q.oq, chiz = q.chiz && { ...q.chiz, y: egri(q.chiz.y) };
  const oy = egri(q.old.y), by = egri(q.orqa.y), ichki = (I, y, z) => { let s = 0; for (const [z0, y0, rz, ry, d] of I || []) s += d * Math.exp(-(((Math.abs(z) - z0) / rz) ** 4) - ((y - y0) / ry) ** 4); return s };
  // Old va orqa yuzaning yon ko‘rinishi va tepadan ko‘rinishi: tekis uch shu egriga bukiladi.
  const buk = ([x, y, z]) => {
    const a = q.old.a, b = q.orqa.a, W = q.W; if (x > a) { const t = (x - a) / (xo - a); return [x - t ** 1.5 * (oy(y) + q.old.b * (Math.abs(z) / W) ** (q.old.p ?? 3)) - t ** 4 * ichki(q.old.ich, y, z), y, z] }
    if (x < b) { const t = (b - x) / (b + xo); return [x + t ** 1.5 * (by(y) + q.orqa.b * (Math.abs(z) / W) ** (q.orqa.p ?? 3)) + t ** 4 * ichki(q.orqa.ich, y, z), y, z] } return [x, y, z];
  };
  const arkaY = x => { let y = past(x); oqlar.forEach((o, i) => { const Ri = R + (i ? q.arka?.orqa ?? 0 : 0), d = Math.abs(x - o); if (d < Ri) y = Math.max(y, (q.g.ro && i ? q.g.ro : q.g.r) + Math.sqrt(Ri * Ri - d * d)) }); return y };
  const ZX = (x, y) => {
    let z = en(x) * yonK(y); oqlar.forEach((o, i) => { z += (q.arka?.f?.[i] ?? .02) * Math.exp(-(((x - o) / (q.arka?.k ?? .46)) ** 4)) * smooth(y, .1, .4) * (1 - .55 * smooth(y, q.g.r + .34, q.g.r + .62)) });
    if (chiz) { const d = chiz.y(x) - y, k = chiz.d * smooth(x, chiz.x[0], chiz.x[0] + .35) * (1 - smooth(x, chiz.x[1] - .35, chiz.x[1])); if (d > 0) z -= k * (1 - Math.exp(-d / .035)) * Math.exp(-d / .22) }
    for (const [x0, y0, rx, ry, d] of q.dom || []) z += d * Math.exp(-(((x - x0) / rx) ** 2) - ((y - y0) / ry) ** 2); return z;
  };
  const J1 = uzoq ? 4 : 7, J2 = uzoq ? 6 : 9, J3 = uzoq ? 8 : 18, n0 = q.n ?? 5, nf = typeof n0 === 'number' ? () => n0 : egri(n0), rb = typeof q.rb === 'number' ? () => q.rb : egri(q.rb);
  const [yo, yb] = q.yum ?? [.1, .1], chet = 1e-3;
  function kesim(x) {// yarim kesim: ostonadan tom o‘rtasigacha
    const lo = arkaY(x), top = ust(x), y1 = Math.max(lo + .015, top - rb(x)), yc = chiz ? cheg(chiz.y(x), lo, y1) : (lo + y1) / 2, Q = [], n = nf(x);
    const e = x > 0 ? Math.max(0, (x - xo + yo) / yo) : Math.max(0, (-x - xo + yb) / yb), ich = (x > 0 ? yo : yb) * (1 - Math.sqrt(Math.max(0, 1 - e * e))), H = top - y1;
    for (let j = 0; j <= J1; j++) { const y = lo + (yc - lo) * j / J1; Q.push([x, y, ZX(x, y)]) } for (let j = 1; j <= J2; j++) { const y = yc + (y1 - yc) * j / J2; Q.push([x, y, ZX(x, y)]) }
    const zs = ZX(x, y1); for (let j = 1; j <= J3; j++) { const a = j / J3 * Math.PI / 2, r = (Math.cos(a) ** n + Math.sin(a) ** n) ** (-1 / n), z = j === J3 ? 0 : zs * r * Math.cos(a); let y = y1 + H * r * Math.sin(a); for (const [x0, z0, rx, rz, d] of q.bomb || []) y += d * Math.exp(-(((x - x0) / rx) ** 2) - ((z - z0) / rz) ** 2); Q.push([x, y, z]) }
    return ich ? Q.map(([a, y, z]) => [a, y - ich * smooth(y, lo + .1, top) + ich * .22 * (1 - smooth(y, lo, lo + .18)), z - ich * Math.min(1, z * 1.6 / q.W)]) : Q;
  }
  const xs = new Set(), NX = uzoq ? 34 : 70; for (let i = 0; i <= NX; i++) xs.add(-xo + q.L * i / NX);
  oqlar.forEach((o, i) => { const Ri = R + (i ? q.arka?.orqa ?? 0 : 0), k = uzoq ? 8 : 18; for (const x of [...xs]) if (Math.abs(x - o) < Ri + .02) xs.delete(x); for (let j = 0; j <= k; j++) xs.add(o + (Ri - chet) * Math.cos(j / k * Math.PI)); xs.add(o - Ri - chet); xs.add(o + Ri + chet) });
  for (const [u, r] of [[1, yo], [-1, yb]]) { const k = uzoq ? 3 : 7; for (const x of [...xs]) if (x * u > xo - r) xs.delete(x); for (let j = 0; j <= k; j++) xs.add(u * (xo - r + r * Math.sin(j / k * Math.PI / 2))) }
  const X = [...xs].sort((a, b) => a - b), kes = X.map(kesim), qat = kes.map(k => k.map(buk));
  // Uchlari: oxirgi kesim o‘rtaga yig‘iladi, keyin bukiladi.
  const qop = k => { const h = [[k[0][0], k[0][1], 0], [k[0][0], k[0][1], k[0][2] * .5], ...k], cy = (k[0][1] + k.at(-1)[1]) / 2, S = uzoq ? 5 : 12; return Array.from({ length: S + 1 }, (_, i) => { const s = 1 - i / S; return h.map(([x, y, z]) => buk([x, cy + (y - cy) * s, z * s])) }) };
  // Tirqishlar soyasi: g‘ildirak arkasi, ostona va salon tagi qorayadi, shunda qismlar bir-biriga o‘tirgandek ko‘rinadi.
  const kabE = q.kab && egri(q.kab.en), soyaK = (x, y, z) => { z = Math.abs(z); let a = 1 - .34 * (1 - smooth(y, past(x), past(x) + .15)); oqlar.forEach((o, i) => { const d = Math.hypot(x - o, y - (i && q.g.ro || q.g.r)) - R - (i ? q.arka?.orqa ?? 0 : 0); a *= 1 - .5 * Math.exp(-Math.max(0, d) / .035) * smooth(z, q.W * .5, q.W * .8) }); if (kabE && x > q.kab.tom[0][0] && x < q.kab.tom.at(-1)[0] && y > ust(x) - .12) a *= 1 - .42 * Math.exp(-Math.max(0, z - kabE(x)) / .04); return a };
  const tusla = (p, asl) => { const c = []; for (let i = 0; i < p.length; i += 3) { const a = soyaK(asl[i], asl[i + 1], asl[i + 2]); c.push(a, a, a) } return c };
  sirt.t = [tor('boyoq', qat, tusla(kes.flat(2), kes.flat(2)), false, false, true), tor('boyoq', qop(kes.at(-1)), 0, false, false, false), tor('boyoq', qop(kes[0]).reverse(), 0, false, false, false)];
  for (const s of sirt.t) qosh('boyoq', s.p.map((v, i) => i % 3 === 2 ? -v : v), s.n.map((v, i) => i % 3 === 2 ? -v : v), s.ind.map((_, i, a) => a[i - i % 3 + [0, 2, 1][i % 3]]), s.c ?? 0);
  // Tag va g‘ildirak ustidagi qora bo‘shliq bitta tasma.
  const zi = q.W - q.g.w - .2; tor('qora', kes.map(k => { const [x, y, z] = k[0], s = past(x) + .02; return [[x, y, z], [x, y, Math.min(z, zi)], [x, Math.min(y, s), Math.min(z, zi)], [x, Math.min(y, s), 0]].map(buk) }), 0x08090b, true, true);

  // ---------- Salon ----------
  const s = q.kab; if (s) {
    const tom = egri(s.tom), se = egri(s.en), a0 = s.tom[0][0], a1 = s.tom.at(-1)[0], bel = egri(s.bel), sn = s.n ?? 4, K = uzoq ? 26 : 56, lean = s.og ?? .32;
    const sb = ([x, y, z]) => { const w = (Math.abs(z) / se(x)) ** 2, t = smooth(x, s.yoy?.[0] ?? a1 - .9, a1), u = 1 - smooth(x, a0, s.yoy?.[1] ?? a0 + .9); return [x - t * (s.old ?? .16) * w + u * (s.orqa ?? .12) * w + u * (s.tik ? s.tik * (y - bel(x)) : 0), y, z] };
    const row = x => { const h = tom(x), lo = bel(x) - .12, rc = Math.min(s.rc ?? .13, Math.max(.01, (h - lo) * .6)), y1 = h - rc, Z = y => se(x) - lean * Math.max(0, y - bel(x)) - .1 * Math.max(0, y - bel(x)) ** 2, Q = []; for (let j = 0; j <= J1; j++) { const y = lo + (y1 - lo) * j / J1; Q.push([x, y, Z(y)]) } const zs = Z(y1); for (let j = 1; j <= J3; j++) { const a = j / J3 * Math.PI / 2, r = (Math.cos(a) ** sn + Math.sin(a) ** sn) ** (-1 / sn); Q.push([x, y1 + rc * r * Math.sin(a), j === J3 ? 0 : zs * r * Math.cos(a)]) } return Q };
    const xk = Array.from({ length: K + 1 }, (_, i) => a0 + (a1 - a0) * i / K); let ks = xk.map(row);
    if (s.tik != null) { const r = s.yum ?? .07, k = 6, bosh = []; for (let j = 0; j <= k; j++) { const e = 1 - j / k, d = r * (1 - Math.sqrt(1 - e * e)); bosh.push(row(a0 + r * (1 - e) ** 1).map(([x, y, z]) => [a0 + r * (1 - e), y - d * smooth(y, bel(a0), tom(a0)), z - d * Math.min(1, z * 2)])) } ks = [...bosh, ...ks.filter(k => k[0][0] > a0 + r + .005)]; const cy = bel(a0), f = bosh[0]; ks = [...Array.from({ length: 11 }, (_, i) => f.map(([x, y, z]) => [x, cy + (y - cy) * i / 11, z * i / 11])), ...ks] }
    sirt.k = [tor('boyoq', ks.map(k => k.map(sb)), 0, false, true, true)];
  }

  // ---------- Sirtga yopishadigan qismlar ----------
  // Old va orqa bezaklar faqat bamperga tushadi: eshikdagi botiqqa sachramasin.
  const soyalar = {}, soya = (tom, yuz) => soyalar[tom + yuz] ??= (() => { const [oq, ish] = OQ[tom], S = (yuz === 'h' ? [...sirt.t, ...sirt.k] : sirt[yuz]), p = [], n = [], ind = []; for (const e of S) for (const t of oq === 2 ? [1] : [1, -1]) { const b = p.length / 3; for (let i = 0; i < e.p.length; i++) { p.push(i % 3 === 2 ? e.p[i] * t : e.p[i]); n.push(i % 3 === 2 ? e.n[i] * t : e.n[i]) } for (let i = 0; i < e.ind.length; i += 3) if (oq || yuz !== 't' || e.p[e.ind[i] * 3] * ish > q.oq[ish > 0 ? 0 : 1] * ish * .7) ind.push(b + e.ind[i], b + e.ind[i + 1], b + e.ind[i + 2]) } return new Soya(p, n, ind, oq, ish) })();
  const nuqta = (tom, yuz, u, v, off) => { const r = soya(tom, yuz).nuqta(u, v); if (!r) return null; return { p: r.p.map((a, i) => a + r.n[i] * off), n: r.n } };
  const K = {
    uzoq, geo, tor, nuqta, raqam: q.raqam ?? '01 A777AA',
    // Yopiq shaklni sirtga yopishtiradi. qalin: chetidan ko‘tarilgan yostiq. yuz: 't' kuzov, 'k' salon, 'h' ikkalasi.
    yama(tom, m, P, { rang: c, off = .003, qalin = 0, yuz = 't', kozgu = true, kat = tom === 'yon' || tom === 'ust' ? .06 : .034 } = {}) {
      if (uzoq) { kat *= 2.2; off += .006 } const u0 = Math.min(...P.map(a => a[0])), u1 = Math.max(...P.map(a => a[0])), v0 = Math.min(...P.map(a => a[1])), v1 = Math.max(...P.map(a => a[1])), nu = Math.max(1, Math.ceil((u1 - u0) / kat)), nv = Math.max(1, Math.ceil((v1 - v0) / kat)), p = [], n = [], ind = [], bor = new Map(), O = off + qalin;
      const id = (a, o = O) => { const k = a[0].toFixed(5) + ',' + a[1].toFixed(5) + ',' + o; let i = bor.get(k); if (i === undefined) { const r = nuqta(tom, yuz, a[0], a[1], o); i = r ? p.length / 3 : -1; if (r) { p.push(...r.p); n.push(...r.n) } bor.set(k, i) } return i };
      const tri = (a, b, d) => { if (a < 0 || b < 0 || d < 0 || a === b || b === d || a === d) return; const A = [0, 1, 2].map(k => p[a * 3 + k]), B = [0, 1, 2].map(k => p[b * 3 + k] - A[k]), C = [0, 1, 2].map(k => p[d * 3 + k] - A[k]), N = [B[1] * C[2] - B[2] * C[1], B[2] * C[0] - B[0] * C[2], B[0] * C[1] - B[1] * C[0]]; N[0] * n[a * 3] + N[1] * n[a * 3 + 1] + N[2] * n[a * 3 + 2] > 0 ? ind.push(a, b, d) : ind.push(a, d, b) };
      const kes1 = (S, k, c0, katta) => { const R = []; S.forEach((b, i) => { const a = S[(i + S.length - 1) % S.length], ia = katta ? a[k] >= c0 : a[k] <= c0, ib = katta ? b[k] >= c0 : b[k] <= c0; if (ia !== ib) { const t = (c0 - a[k]) / (b[k] - a[k]); const o = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o[k] = c0; R.push(o) } if (ib) R.push(b) }); return R };
      for (let i = 0; i < nu; i++) { const a = u0 + (u1 - u0) * i / nu, b = u0 + (u1 - u0) * (i + 1) / nu; const S = kes1(kes1(P, 0, a, true), 0, b, false); if (S.length < 3) continue; for (let j = 0; j < nv; j++) { const c0 = v0 + (v1 - v0) * j / nv, d = v0 + (v1 - v0) * (j + 1) / nv; let Q = kes1(kes1(S, 1, c0, true), 1, d, false); Q = Q.filter((a, i) => { const b = Q[(i + 1) % Q.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6 }); if (Q.length < 3) continue; const I = Q.map(a => id(a)); if (Q.length === 3) tri(...I); else for (const [x, y, z] of T.ShapeUtils.triangulateShape(Q.map(a => new T.Vector2(...a)), [])) tri(I[x], I[y], I[z]) } }
      if (qalin) {// yostiq cheti: sirtdan yuqoriga egilib chiqadi
        const N = P.length, cu = P.reduce((s, a) => s + a[0], 0) / N, cv = P.reduce((s, a) => s + a[1], 0) / N; let old = null; const F = [], nn = [];
        for (let i = 0; i <= N; i++) { const a = P[i % N], b = P[(i + 1) % N], c1 = P[(i + N - 1) % N]; let e = [b[1] - c1[1], c1[0] - b[0]]; if (e[0] * (a[0] - cu) + e[1] * (a[1] - cv) < 0) e = [-e[0], -e[1]]; const l = Math.hypot(...e) || 1, qq = Math.min(qalin * .9, .03), r0 = nuqta(tom, yuz, a[0], a[1], O), r2 = nuqta(tom, yuz, a[0] + e[0] / l * qq * .75, a[1] + e[1] / l * qq * .75, O - qalin * .4), r1 = nuqta(tom, yuz, a[0] + e[0] / l * qq, a[1] + e[1] / l * qq, -.004); if (!r0 || !r1 || !r2) { old = null; continue } const b0 = p.length / 3, w = [0, 1, 2].map(k => r1.p[k] - r0.p[k] + r0.n[k] * qalin), lw = Math.hypot(...w) || 1; for (const [r, k] of [[r0, 0], [r2, .7], [r1, 1]]) { p.push(...r.p); const v = [0, 1, 2].map(j => r0.n[j] * (1 - k) + w[j] / lw * k), lv = Math.hypot(...v) || 1; n.push(...v.map(x => x / lv)) } if (old != null) for (const [x, y, z] of [[old, old + 1, b0 + 1], [old, b0 + 1, b0], [old + 1, old + 2, b0 + 2], [old + 1, b0 + 2, b0 + 1]]) tri(x, y, z); old = b0 }
      }
      qosh(m, p, n, ind, c, kozgu);
    },
    // Ingichka tasma: chok, hoshiya, chiroq chizig‘i. en: kengligi. yopiq: oxiri boshiga ulanadi.
    chiziq(tom, m, P, w = .006, { rang: c = 0x07080a, off = .004, yuz = 't', kozgu = true, yopiq = false, qad = tom === 'yon' ? .05 : .07 } = {}) {
      if (uzoq) { if (w < .012) return; off += .006; qad *= 2.5 } const S = [], Q = yopiq ? [...P, P[0]] : P; for (let i = 0; i < Q.length - 1; i++) { const l = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]), k = Math.max(1, Math.ceil(l / qad)); for (let j = 0; j < k; j++) S.push([Q[i][0] + (Q[i + 1][0] - Q[i][0]) * j / k, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * j / k]) } S.push(Q.at(-1));
      const R = S.map(a => nuqta(tom, yuz, a[0], a[1], off)).filter(Boolean), p = [], n = [], ind = []; if (R.length < 2) return; R.forEach((r, i) => { const a = R[i ? i - 1 : yopiq ? R.length - 2 : 0].p, b = R[i < R.length - 1 ? i + 1 : yopiq ? 1 : i].p, t = [0, 1, 2].map(k => b[k] - a[k]), [x, y, z] = r.n, e = [y * t[2] - z * t[1], z * t[0] - x * t[2], x * t[1] - y * t[0]], l = Math.hypot(...e) || 1; for (const u of [-1, 1]) { p.push(...r.p.map((v, k) => v + e[k] / l * u * w / 2)); n.push(...r.n) } if (i) { const k = i * 2; ind.push(k - 2, k + 1, k - 1, k - 2, k, k + 1) } }); qosh(m, p, n, ind, c, kozgu);
    },
    // Dumaloq chiroq: qora hoshiya, ichkariga botgandek xrom kosa va o‘rtasida bo‘rtgan linza. yad: linza radiusi ulushi.
    chiroq(tom, u, v, r, { s = r, m = 'led', rang: c = 0xe8f1ff, yad = .5, kosa = 0xc3cad3, hosh = 0x0a0b0d, off = .008, yuz = 't', aylanma = 0, kozgu = true } = {}) {
      const S = uzoq ? 8 : 18, halqa = (m, ks, c) => { const p = [], n = [], ind = [], cc = []; ks.forEach(([k, o, e, w], i) => { for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), q = nuqta(tom, yuz, u + x * r * k, v + y * s * k, off + o + (uzoq ? .006 : 0)); if (!q) return; const N = [...q.n]; N[OQ[tom][0] === 0 ? 2 : 0] += x * e; N[OQ[tom][0] === 1 ? 2 : 1] += y * e; const l = Math.hypot(...N); p.push(...q.p); n.push(...N.map(t => t / l)); rang.set(c).multiplyScalar(w); cc.push(rang.r, rang.g, rang.b) } }); for (let i = S; i < ks.length * S; i++) { const j = i % S, A = i - S, B = A - j + (j + 1) % S; tri3(p, n, ind, A, B, B + S); tri3(p, n, ind, A, B + S, i) } qosh(m, p, n, ind, m === 'stop' ? 0 : cc, kozgu) };
      halqa('qora', [[1.14, -.003, .5, 1], [1, .001, -.3, 1]], hosh); halqa('krom', uzoq ? [[1, .001, -.6, .7], [yad, 0, -.2, 1]] : [[1, .001, -1.1, .42], [.86, 0, -.8, .85], [yad * .98, -.001, -.25, .55]], kosa); halqa(m, uzoq ? [[yad, .003, .5, .9], [.02, .005, 0, 1.1]] : [[yad, .001, .9, .62], [yad * .72, .005, .5, 1], [.02, .008, 0, 1.12]], c);
    },
    // Davlat raqami va shunga o‘xshash yozuv: har belgi bir necha ingichka chiziqdan iborat.
    matn(tom, yozuv, y, h, { off = .021, rang: c = 0x030304, w = h * .5, x0 = null, qal = h * .15 } = {}) {
      if (uzoq) return; const t = tom === 'old' ? -1 : 1, L = [...yozuv], en = L.reduce((s, a) => s + (a === ' ' ? .55 : 1.38), 0) * w; let x = x0 ?? -en / 2 + w * .19; const p = [], n = [], ind = [];
      for (const a of L) { for (const S of HARF[a] ?? []) for (let i = 0; i < S.length - 1; i++) { const [ax, ay] = S[i], [bx, by] = S[i + 1], A = [x + ax * w, y + (ay - .5) * h], B = [x + bx * w, y + (by - .5) * h], l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l * qal / 2, dy = (B[1] - A[1]) / l * qal / 2, b = p.length / 3; for (const [q, u, v] of [[A, -1, 1], [A, -1, -1], [B, 1, -1], [B, 1, 1]]) { const r = nuqta(tom, 't', (q[0] + u * dx - v * dy) * t, q[1] + u * dy + v * dx, off); if (!r) return; p.push(...r.p); n.push(...r.n) } tri3(p, n, ind, b, b + 1, b + 2); tri3(p, n, ind, b, b + 2, b + 3) } x += (a === ' ' ? .55 : 1.38) * w }
      qosh('qora', p, n, ind, c);
    },
    // Labcha: kuzovning pastki cheti bo‘ylab old yoki orqa bamperni aylanib o‘tadigan yupqa taxta. x0: yonda qayerdan boshlanadi, chiq: qancha turtib chiqqan.
    lab(tom, { x0 = (tom === 'old' ? q.oq[0] + R + .03 : -q.oq[1] + R + .03), chiq = .035, h = .028, dy = 0, rang: c = 0x101215, m = 'qora' } = {}) {
      const o = tom === 'old' ? 1 : -1, yon1 = kes.filter(k => k[0][0] * o > x0).map(k => k[0]); if (o < 0) yon1.reverse(); const u = yon1.at(-1); for (let i = 1; i <= 8; i++) yon1.push([u[0], u[1], u[2] * (1 - i / 8)]); const P = yon1.map(buk), qator = P.map((a, i) => { const b = P[Math.max(0, i - 1)], d = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(d[0] - b[0], d[2] - b[2]) || 1; let nx = -(d[2] - b[2]) / l, nz = (d[0] - b[0]) / l; if (nx * o < 0 && Math.abs(nx) > .02 || nz < -.02) { nx = -nx; nz = -nz } if (i === P.length - 1) { nx = o; nz = 0 } const k = chiq * smooth(i, 0, 3), y = a[1] + dy + .004; return [[-.05, h / 2], [k * .8, h / 2], [k, h * .2], [k, -h * .3], [k * .8, -h / 2], [-.05, -h / 2]].map(([e, v]) => [a[0] + nx * e, y + v, Math.max(0, a[2] + nz * e)]) }); tor(m, qator, c, o > 0, true, true);
    },
    // Yumaloq burchakli quti: ko‘zgu, tirgak va mayda qismlar.
    quti(m, x, y, z, l, h, w, { rang: c, kozgu = true, rx = 0, ry = 0, rz = 0, r = 4 } = {}) { const G = new T.SphereGeometry(1, uzoq ? 6 : m === 'qora' ? 10 : 16, uzoq ? 4 : m === 'qora' ? 6 : 10), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const v = [a.getX(i), a.getY(i), a.getZ(i)], k = (Math.abs(v[0]) ** r + Math.abs(v[1]) ** r + Math.abs(v[2]) ** r) ** (-1 / r); a.setXYZ(i, v[0] * k * l / 2, v[1] * k * h / 2, v[2] * k * w / 2) } G.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); G.computeVertexNormals(); geo(m, G, c, kozgu) },
    quvur(x, y, z, r, { kozgu = true, rang: c = 0xc9ccd1, sy = 1, uz = .14 } = {}) { const S = uzoq ? 10 : 22; geo('krom', new T.CylinderGeometry(r, r, uz, S, 1, true).rotateZ(Math.PI / 2).scale(1, sy, 1).translate(x + uz / 2, y, z), c, kozgu); geo('krom', new T.TorusGeometry(r * .95, r * .1, 6, S).rotateY(Math.PI / 2).scale(1, sy, 1).translate(x, y, z), c, kozgu); geo('qora', new T.CircleGeometry(r * .93, S).rotateY(-Math.PI / 2).scale(1, sy, 1).translate(x + .02, y, z), 0x040405, kozgu) },
    // Qanot: samolyot qanotidek kesim. eg: chetlari qancha egilgan.
    // Qanot oyog‘i: pastdan (x0, y0) tepaga (x1, y1) torayib boradigan yupqa plastina. l0, l1: pastki va tepa eni, w: qalinligi, z1: tepasi ichkariga og‘gan joyi.
    tirgak(m, x0, y0, x1, y1, z, l0, l1, { rang: c, w = .022, z1 = z, egik = 0 } = {}) { const S = uzoq ? 2 : 7, Q = Array.from({ length: S + 1 }, (_, i) => { const u = i / S, x = x0 + (x1 - x0) * u + egik * Math.sin(u * Math.PI), y = y0 + (y1 - y0) * u, Z = z + (z1 - z) * u, l = (l0 + (l1 - l0) * u) / 2; return [[l, 0], [l * .7, w / 2], [-l * .7, w / 2], [-l, 0], [-l * .7, -w / 2], [l * .7, -w / 2], [l, 0]].map(([a, b]) => [x + a, y, Z + b]) }); tor(m, Q, c, false, true) },
    qanot(m, x, y, W, c0, { rang: c, qal = .13, eg = 0, orqaga = 0, og = .1 } = {}) { const A = uzoq ? 10 : 20, B = uzoq ? 8 : 24; tor(m, Array.from({ length: B + 1 }, (_, i) => { const z = W * (2 * i / B - 1), t = Math.abs(z / W), k = c0 * (1 - .25 * t ** 6); return Array.from({ length: A + 1 }, (_, j) => { const a = j / A * Math.PI * 2, u = .5 + .5 * Math.cos(a), v = Math.sin(a) * qal * Math.sqrt(u + .02) * (1.2 - u) * k; return [x + (u - .5) * k - orqaga * t * t, y + v + eg * t * t - og * (u - .5) * k, z] }) }), c, false, false) },
  };
  q.detal(K);

  // ---------- Material va yig‘ish ----------
  const kuz = new T.Group(); kuz.name = 'kuzov'; g.add(kuz);
  for (const [m, e] of qism) { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(e.p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(e.n, 3)); if (m !== 'oyna' && m !== 'stop') G.setAttribute('color', new T.Float32BufferAttribute(e.c, 3)); G.setIndex(e.ind); let M = material(m, muhit); if (m === 'oyna' && !uzoq && q.kab) { M = M.clone(); const k = q.kab, tom = Math.max(...k.tom.map(a => a[1])); M.userData.salon = [q.oriz ?? k.tom.find(a => a[1] === tom)[0] - .12, egri(k.bel)(0), tom, egri(k.en)(0) * (q.ikki ? -1 : 1)] } kuz.add(new T.Mesh(G, M)) }
  oqlar.forEach((o, i) => { for (const t of [-1, 1]) { const r = i && q.g.ro || q.g.r, w = i && q.g.wo || q.g.w, e = new T.Group(); e.name = `gild${i ? 'R' : 'F'}${t < 0 ? 'L' : 'R'}`; e.add(...gildirak({ ...q.g, r, w }, t, muhit, uzoq)); e.position.set(o, r, t * (ZX(o, r) - (q.g.ich ?? .03) - w / 2)); g.add(e) } });
  return g;
}

// Tayyor modellarning saloni: [o‘rindiq x, bel, tom, yarim kenglik], metrda. Oyna ortini lak.js shu o‘lchamda chizadi.
export const SALONLAR = { jiguli: [-.02, .95, 1.4, .66], bmw: [-.08, .95, 1.36, .7], chiron: [.02, .82, 1.19, -.68], aventador: [.12, .78, 1.11, -.66], italia: [.02, .82, 1.18, -.66] };
// Tayyor modelning yassi oq chirog‘i ustiga kosali linzalar. N: chiroq yuzasi qaragan tomon, R: [x, y, z, radius], chiziq: linzalar ustidagi ingichka nur.
const KOSA = [[1.16, .004, .02], [1.08, .012, .16], [1, .012, .5], [.95, .004, .1], [.8, -.006, .3], [.62, -.01, .75], [.56, .004, .05], [.5, .012, .9], [.3, .022, 1.5], [0, .026, 2.2]];
const yorug = new T.MeshBasicMaterial({ name: 'led', vertexColors: true, side: T.DoubleSide });
function linza(o, N, R, chiziq) {
  const q = [], c = [], ind = [], S = 20, n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3();
  const halqa = (x, y, z, r, L, uz = 1) => { const k0 = q.length / 3; for (const [k, d, y0] of L) for (let j = 0; j < S; j++) { const w = j / S * Math.PI * 2; v.set(x, y, z).addScaledVector(a, Math.cos(w) * k * r * uz).addScaledVector(b, Math.sin(w) * k * r).addScaledVector(n, d + .012); o.worldToLocal(v); q.push(v.x, v.y, v.z); c.push(y0, y0 * .97, y0 * .88) } for (let i = 1; i < L.length; i++) for (let j = 0; j < S; j++) { const A = k0 + (i - 1) * S, j1 = (j + 1) % S; ind.push(A + j, A + S + j, A + S + j1, A + j, A + S + j1, A + j1) } };
  for (const t of [-1, 1]) {
    n.set(N[0], N[1], N[2] * t).normalize(); a.set(-N[2] * t, 0, N[0]).normalize(); b.crossVectors(n, a).normalize();
    for (const [x, y, z, r] of R) halqa(x, y, z * t, r, KOSA); if (chiziq) halqa(chiziq[0], chiziq[1], chiziq[2] * t, chiziq[3], [[1, .004, 1.1], [0, .008, 1.5]], chiziq[4]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ind); o.add(new T.Mesh(g, yorug));
}
export const jiguliFara = g => { g.updateMatrixWorld(true); linza(g.getObjectByName('qattiq'), [1, 0, 0], [[1.886, .796, .603, .07], [1.896, .796, .413, .07]]) };
// Batmobil modelida orqa chiroqlar old faralar bilan bitta oq to‘rda, g‘ildirak qalpoqlari ham oppoq. Orqasi alohida qizil stopga ajratiladi, qalpoqlar po‘lat rangga keltiriladi.
export function batmobil(g, muhit) {
  g.updateMatrixWorld(true); const hamma = []; g.traverse(o => hamma.push(o)); hamma.forEach(o => {
    const e = o.geometry; if (!e) return; if (o.name.startsWith('gild')) { const c = e.attributes.color, p = e.attributes.position; for (let i = 0; i < c.count; i++) { const y = c.getX(i), r = Math.hypot(p.getX(i), p.getY(i)), k = y < .1 ? 1 : r > .5 ? .5 : r > .36 ? .1 : .3; c.setXYZ(i, y * k, y * k, y * k * 1.08) } return }
    if (o.name !== 'chiroq' || !e.index) return; if (o.userData.linza) return; o.userData.linza = true; const old = [], orqa = [], p = e.attributes.position, a = e.index.array; for (let i = 0; i < a.length; i += 3) (p.getX(a[i]) < 0 ? orqa : old).push(a[i], a[i + 1], a[i + 2]);
    const G = e.clone(); G.deleteAttribute('color'); G.setIndex(orqa); e.setIndex(old); o.add(new T.Mesh(G, new T.MeshStandardMaterial({ name: 'stop', color: 0x8c0a08, roughness: .2, emissive: 0xff0a06, emissiveIntensity: .9, userData: { kuch: .5 } })));
    // Old chiroq oq taxtacha edi: endi u qoramtir shisha, ichida uchtadan chuqur kosali linza va ingichka nur chizig‘i.
    o.material = new T.MeshStandardMaterial({ name: 'chiroq', color: 0x0c0f14, metalness: .6, roughness: .16, envMap: muhit, envMapIntensity: 1.1 }); e.deleteAttribute('color');
    linza(o, [.86, -.33, .39], [[2.648, .27, .452, .046], [2.608, .27, .583, .046], [2.557, .27, .7, .043]], [2.642, .327, .575, .0065, 24]);
  });
}
// Tayyor modelning g‘ildiragi o‘rniga kodda yasalgani qo‘yiladi: joyi, bo‘yi va eni eskisidan olinadi.
export function gildirakQoy(g, q, muhit, uzoq) {
  g.updateMatrixWorld(true); const qora = []; for (const o of [...g.children]) {
    if (!o.name.startsWith('gild')) continue; const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), e = new T.Group(); e.name = o.name; e.position.copy(c); e.add(...gildirak({ ...q, r: (b.max.x - b.min.x) / 2, w: b.max.z - b.min.z }, c.z > 0 ? 1 : -1, muhit, uzoq)); g.remove(o); g.add(e);
    const r = (b.max.x - b.min.x) / 2; qora.push(new T.CircleGeometry(r * 1.16, 20, .3, Math.PI - .6).translate(c.x, c.y, c.z - Math.sign(c.z) * (b.max.z - b.min.z) * .55));
    // Oldingi arka ochiq bo‘lsa, shina ustidagi tirqishda osma qismlari ko‘rinadi: tirqish qora halqa bilan yopiladi.
    if (q.arka && c.x > 0) qora.push(new T.RingGeometry(r * .76, r * q.arka, 24, 1, .62, Math.PI - .74).scale(1, 1.17, 1).translate(c.x, c.y, c.z + Math.sign(c.z) * (b.max.z - b.min.z) * .2));
  }
  // Arka ichi qora: g‘ildirak ustidan mashinaning narigi tomoni ko‘rinib turmasin.
  const p = [], ind = []; for (const e of qora) { const b = p.length / 3; p.push(...e.attributes.position.array); for (const i of e.index.array) ind.push(b + i); e.dispose() }
  const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('color', new T.Float32BufferAttribute(p.map(() => .002), 3)); e.setIndex(ind); const m = new T.Mesh(e, yorug); m.name = 'arka'; g.add(m);
}
export const GILDIRAKLAR = {
  jiguli: { disk: { tur: 'temir', n: 12, rang: 0x8f959c, qalpoq: 0xe4e8ec, d: .7 }, arka: 1.3 },
  bmw: { disk: { tur: 'y', n: 7, rang: 0x9aa1aa, d: .82 }, support: 0xc21d18 },
};
// Uzoqdagi tayyor modelda oyna alohida material emas, qora bo‘yalgan uchlar. Bel chizig‘idan yuqoridagi qora uchlar osmon rangini oladi,
// Jiguli tomida bo‘yoq qatlami tushib qolgan: tomga qaragan yuzlar bo‘yoqqa qaytadi. [bel, orqa chegara, bo‘yaladigan yuzlar]
const UZOQ_OYNA = { jiguli: [.93, -1.6, (m, n) => m.y > 1.33 && Math.abs(n.y) > .5], bmw: [9, 0], chiron: [.86, -.9], aventador: [.8, -.7], italia: [.84, -.8] };
// Soddalashganda ochilib qolgan joylar: BMW kapoti va Jiguli old eshigi. Yamoq balandliklari yaqin modeldan o‘lchangan: [x lar, ikkinchi o‘q, qiymatlar].
const YAMOQ = {
  bmw: [[.95, 1.2, 1.4, 1.6, 1.8, 2, 2.12], [0, .25, .5, .7, .8, .89], [[.955, .96, .955, .935, .885, .78], [.962, .956, .944, .915, .87, .78], [.947, .94, .924, .894, .855, .77], [.928, .92, .899, .865, .831, .75], [.894, .885, .861, .823, .79, .69], [.836, .826, .792, .744, .7, .6], [.785, .78, .73, .66, .6, .5]]],
  jiguli: [[-.2, .1, .5, .97], [.33, .5, .65, .8, .92], [[.798, .834, .831, .816, .8], [.8, .834, .838, .822, .806], [.79, .828, .837, .822, .808], [.777, .82, .829, .818, .806]]],
};
function yamoq(f) {
  const [X, B, V] = YAMOQ[f], p = [], ind = [], n = B.length; for (const t of [-1, 1]) { const b = p.length / 3; X.forEach((x, i) => B.forEach((k, j) => p.push(...(f === 'bmw' ? [x, V[i][j] + .002, k * t] : [x, k, (V[i][j] + .002) * t])))); for (let i = 1; i < X.length; i++) for (let j = 1; j < n; j++) { const a = b + i * n + j; ind.push(...(t * (f === 'bmw' ? 1 : -1) > 0 ? [a - n - 1, a - n, a, a - n - 1, a, a - 1] : [a - n - 1, a, a - n, a - n - 1, a - 1, a])) } }
  const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setIndex(ind); e.computeVertexNormals(); return e;
}
export function uzoqRang(g, f) {
  const K = UZOQ_OYNA[f]; if (!K) return; g.updateMatrixWorld(true); const v = new T.Vector3(), n = new T.Vector3(), U = new T.Triangle(), hamma = []; let boyoq = null; g.traverse(o => { if (o.isMesh) hamma.push(o); if (o.material?.name === 'boyoq') boyoq = o.material });
  if (YAMOQ[f]) { const m = new T.Mesh(yamoq(f), boyoq); m.name = 'yamoq'; g.add(m) }
  for (const o of hamma) {
    const e = o.geometry, c = e.attributes.color, p = e.attributes.position; if (!c || !e.index || o.material === boyoq || o.name.startsWith('gild') || o.parent.name.startsWith('gild')) continue;
    const W = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); W.push(v.clone()); if (v.y > K[0] && v.x > K[1] && c.getX(i) + c.getY(i) + c.getZ(i) < .15) c.setXYZ(i, .045, .078, .125); if (f === 'bmw' && v.y > 1.2) c.setXYZ(i, .008, .009, .011) }
    const t = [], q = [], a = e.index.array; for (let i = 0; i < a.length; i += 3) (K[2]?.(U.set(W[a[i]], W[a[i + 1]], W[a[i + 2]]).getMidpoint(v), U.getNormal(n)) ? t : q).push(a[i], a[i + 1], a[i + 2]);
    if (t.length) { const G = e.clone(); G.deleteAttribute('color'); G.setIndex(t); e.setIndex(q); const m = new T.Mesh(G, boyoq); m.name = 'tom'; o.add(m) }
  }
}
// Uzoqdagi modelning oynasi qora teshik emas: osmon rangini ushlab turadi.
export const uzoqOyna = m => { m.color.set(0x3a5068); m.metalness = .15; m.roughness = .16; m.envMapIntensity = 1.7; return m };

// Bir xil material hamma mashinaga bitta: shader bir marta tuziladi. Bo‘yoq va oynani sahna.js lak bilan qoplaydi, stop esa har nusxaga ko‘chiriladi.
const mat = new Map();
function material(m, envMap) {
  const e = mat.get(m); if (e && e.envMap === (m === 'led' ? null : envMap)) return e;
  const q = m === 'boyoq' ? new T.MeshStandardMaterial({ name: m, vertexColors: true, metalness: .5, roughness: .3, envMap, envMapIntensity: 1.28 })
    : m === 'oyna' ? new T.MeshStandardMaterial({ name: m, color: 0x0b1017, metalness: .5, roughness: .1, envMap, envMapIntensity: 1.28 })
    : m === 'stop' ? new T.MeshStandardMaterial({ name: m, color: 0x8c0a08, metalness: .1, roughness: .16, emissive: 0xff0a06, emissiveIntensity: .3, envMap, userData: { kuch: .22 } })
    : m === 'led' ? new T.MeshBasicMaterial({ name: m, vertexColors: true })
    : new T.MeshStandardMaterial({ name: m === 'krom' ? m : 'detal', vertexColors: true, metalness: m === 'krom' ? .9 : .25, roughness: m === 'krom' ? .2 : .46, envMap, envMapIntensity: m === 'krom' ? 1.5 : 1 });
  // Eng qora joylar havo yo‘li va choklar: ular ichkariga botgan, osmonni aks ettirmaydi.
  if (q.name === 'detal') q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=mix(.22,1.,smoothstep(.0032,.022,diffuseColor.g));\n#include <opaque_fragment>') };
  mat.set(m, q); return q;
}
