// Manzara uchun umumiy asboblar: chizilgan teksturalar, trassa bo‘ylab tasma va ko‘p bo‘lakni bitta to‘rga yig‘uvchi Yigma.
import * as T from 'three';
import { N, X, Z, TX, TZ, UZUNLIK, yaqin } from '/umumiy/yol.js';

export const V = (x, y, z) => new T.Vector3(x, y, z), aralash = (a, b, t) => a + (b - a) * t, tekis = T.MathUtils.smoothstep, cheg = T.MathUtils.clamp;
// Takrorlanadigan tasodif: har qurilmada bir xil manzara.
export function tasodif(urug = 7) { const f = (a = 0, b = 1) => { urug = (urug * 16807) % 2147483647; return a + (b - a) * (urug / 2147483647) }; f.dan = r => r[f(0, r.length) | 0]; return f }
export const lateral = (i, d, y = 0) => { i = ((i % N) + N) % N; return [X[i] + TZ[i] * d, y, Z[i] - TX[i] * d] };
export const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b] }, kop = (r, k) => [r[0] * k, r[1] * k, r[2] * k];
export function rasm(w, h, chiz, takror, aniz = 4) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; chiz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (takror) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniz; return t;
}
// Shaffof joylarning rangi ham barg rangida bo‘ladi, aks holda uzoqdan qora hoshiya chiqadi.
export function shaffof(w, h, chiz, fon) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); chiz(g, w, h); const s = g.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4, k = s[a + 3] / 255; for (let q = 0; q < 3; q++) d[b + q] = s[a + q] * k + fon[q] * (1 - k); d[b + 3] = s[a + 3] }
  const t = new T.DataTexture(d, w, h); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = t.needsUpdate = true; t.anisotropy = 4; return t;
}
// Trassa bo‘ylab tasma: d0..d1 (yon masofa), y0..y1 (balandlik).
export function tasma(d0, d1, y0, y1, qadam) {
  const n = Math.max(1, Math.round(UZUNLIK / qadam)), P = [], U = [], I = [];
  for (let i = 0; i <= N; i++) { P.push(...lateral(i, d0, y0), ...lateral(i, d1, y1)); const v = i / N * n; U.push(0, v, 1, v); if (i < N) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function bolak(P, U, C) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
export const tort = (P, a, b, c, d) => P.push(...a, ...b, ...c, ...b, ...d, ...c);

// Yengil shovqin: 0..1, silliq.
const sh = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) };
export function shovqin(x, z) { const i = Math.floor(x), k = Math.floor(z), u = x - i, v = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return aralash(aralash(sh(i, k), sh(i + 1, k), a), aralash(sh(i, k + 1), sh(i + 1, k + 1), a), b) }
export const fbm = (x, z, n = 4) => { let h = 0, w = .5, q = 0; for (let i = 0; i < n; i++) { h += w * shovqin(x, z); q += w; w *= .5; const t = x * 1.62 - z * 1.18; z = z * 1.62 + x * 1.18 + 7.3; x = t } return h / q };
// Kanvasga dona-dona sirt va oqma dog‘lar.
export function don(g, w, h, n, k = .06, o = 2) { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${k * Math.random()})` : `rgba(255,255,255,${k * Math.random()})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * o, 1 + Math.random() * o) } }
export function dog(g, w, h, n, k = .08) { for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h, r = w * (.03 + Math.random() * .12), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, Math.random() < .6 ? `rgba(20,16,10,${k})` : `rgba(255,250,235,${k})`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) } }

const AO = 5;// yerdan shu balandlikkacha devor biroz qorayadi: bino yerga “o‘tirgandek” ko‘rinadi
// Ko‘p bo‘lakdan yig‘ilgan to‘r. joy() mahalliy o‘qni qo‘yadi, keyin quti, silindr, gumbaz va hokazo shu o‘qda chiziladi.
// Har material va har 220 metrlik katak alohida to‘r bo‘ladi: ekrandan tashqaridagisi chizilmaydi.
export class Yigma {
  constructor(katak = 220) { this.katak = katak; this.b = new Map(); this.joy(0, 0, 0, 0) }
  joy(x, y, z, yaw = 0) { this.o = [x, y, z]; this.c = Math.cos(yaw); this.s = Math.sin(yaw); this.k = Math.round(x / this.katak) + '_' + Math.round(z / this.katak); return this }
  _b(m) { const k = m + '|' + this.k; let b = this.b.get(k); if (!b) this.b.set(k, b = { m, P: [], N: [], U: [], C: [] }); return b }
  _n(b, p, n, u, r) {
    const { o, c, s } = this, q = p[1] < AO && r.ao !== 0 ? .62 + .38 * Math.sqrt(Math.max(0, p[1]) / AO) : 1;
    b.P.push(o[0] + p[0] * c + p[2] * s, o[1] + p[1], o[2] - p[0] * s + p[2] * c); b.N.push(n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c); b.U.push(u[0], u[1]); b.C.push(r[0] * q, r[1] * q, r[2] * q);
  }
  // To‘rtburchak: a, b, c, d tashqaridan qaraganda soat miliga teskari.
  tort(m, a, b, c, d, U, r = OQ) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; let n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; const l = Math.hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    const B = this._b(m); U ??= [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) this._n(B, [a, b, c, d][i], n, U[i], r);
  }
  uch(m, a, b, c, U, r = OQ) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); const B = this._b(m); [a, b, c].forEach((p, i) => this._n(B, p, n, U?.[i] ?? [0, 0], r)) }
  // Quti: markazi x, z, tagi y. uv: bitta tekstura plitkasi necha metr [eni, bo‘yi], siljish [u, v]. tom: ustki yuzning materiali, false bo‘lsa yuz yo‘q. engash: tepasi torayadi.
  quti(m, x, y, z, w, h, d, { r = OQ, uv = [w, h], siljish = [0, 0], tom = m, tomR = r, tag = false, yuz = 'orqchap', engash = 1 } = {}) {
    const a = w / 2, b = d / 2, e = a * engash, f = b * engash, Y = y + h, [su, sv] = uv, [ou, ov] = siljish, U = L => [[ou, ov + y / sv], [ou + L / su, ov + y / sv], [ou + L / su, ov + Y / sv], [ou, ov + Y / sv]];
    this.tort(m, [x - a, y, z + b], [x + a, y, z + b], [x + e, Y, z + f], [x - e, Y, z + f], U(w), r); this.tort(m, [x + a, y, z + b], [x + a, y, z - b], [x + e, Y, z - f], [x + e, Y, z + f], U(d), r);
    if (yuz) { this.tort(m, [x + a, y, z - b], [x - a, y, z - b], [x - e, Y, z - f], [x + e, Y, z - f], U(w), r); this.tort(m, [x - a, y, z - b], [x - a, y, z + b], [x - e, Y, z + f], [x - e, Y, z - f], U(d), r) }
    if (tom) this.tort(tom, [x - e, Y, z + f], [x + e, Y, z + f], [x + e, Y, z - f], [x - e, Y, z - f], [[0, 0], [w / su, 0], [w / su, d / su], [0, d / su]], tomR);
    if (tag) this.tort(m, [x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], null, kop(r, .6));
  }
  // Aylanma jism: kesim [[radius, balandlik], ...] pastdan tepaga. qovurga: [soni, chuqurligi] gumbaz qirralari.
  aylanma(m, x, y, z, kesim, n = 12, { r = OQ, uv = null, qovurga = null, yoy = Math.PI * 2, bosh = 0, ranglar = null } = {}) {
    const B = this._b(m), nuq = (j, i) => {
      const a = bosh + yoy * i / n, [R, h] = kesim[j], [Ro, ho] = kesim[Math.max(0, j - 1)], [Rk, hk] = kesim[Math.min(kesim.length - 1, j + 1)], k = qovurga ? Math.abs(Math.sin(a * qovurga[0] / 2)) : 0, q = qovurga ? 1 - qovurga[1] * (1 - Math.sqrt(k)) : 1;
      let nr = hk - ho, ny = Ro - Rk; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; let t = 0; if (qovurga) t = -Math.cos(a * qovurga[0] / 2) * Math.sign(Math.sin(a * qovurga[0] / 2)) * .75;
      const c = Math.cos(a), s = Math.sin(a), nx = c * nr - s * t * Math.abs(nr), nz = s * nr + c * t * Math.abs(nr), L = Math.hypot(nx, ny, nz) || 1, k2 = qovurga ? .7 + .3 * Math.sqrt(k) : 1;
      return [[x + c * R * q, y + h, z + s * R * q], [nx / L, ny / L, nz / L], uv ? [i / n * uv[0], (h - kesim[0][1]) / uv[1]] : [i / n, j / (kesim.length - 1)], kop(ranglar?.[j] ?? r, k2)];
    };
    for (let j = 0; j < kesim.length - 1; j++) for (let i = 0; i < n; i++) { const a = nuq(j, i), b = nuq(j, i + 1), c = nuq(j + 1, i + 1), d = nuq(j + 1, i); for (const q of kesim[j + 1][0] < .001 ? [a, c, b] : [a, c, b, a, d, c]) this._n(B, ...q) }
  }
  silindr(m, x, y, z, r0, r1, h, n = 8, o) { this.aylanma(m, x, y, z, [[r0, 0], [r1, h]], n, o) }
  // Ikki nuqta orasidagi to‘sin (kesimi kvadrat).
  tosin(m, a, b, q, r = OQ) {
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); d.divideScalar(l); const u = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), s = d.clone().cross(u).normalize(), t = s.clone().cross(d), P = (p, i, j) => [p[0] + (s.x * i + t.x * j) * q / 2, p[1] + (s.y * i + t.y * j) * q / 2, p[2] + (s.z * i + t.z * j) * q / 2], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const e = K[i], f = K[(i + 1) % 4]; this.tort(m, P(a, ...f), P(a, ...e), P(b, ...e), P(b, ...f), null, r) }
  }
  // Ravoqli peshtoq: w x h devor, ichida aw x ah o‘tkir ravoq, chuq metr chuqurlik. Old yuzi z da, tashqariga qaragan (+z).
  ravoq(m, x, y, z, w, h, aw, ah, chuq, { ich = m, orqa = m, r = OQ, ichR = kop(r, .62), orqaR = kop(r, .5), uv = [w, h], qad = 7 } = {}) {
    const U = p => [(p[0] - x + w / 2) / uv[0], (p[1] - y) / uv[1]], I4 = p => [(p[2] - z) / uv[0], (p[1] - y + Math.abs(p[0] - x)) / uv[1]], T4 = (a, b, c, d, q = m, k = r, u = U) => this.tort(q, a, b, c, d, [u(a), u(b), u(c), u(d)], k), a = aw / 2, prujina = ah * .58, egri = [];
    for (let i = 0; i <= qad; i++) { const t = i / qad; egri.push([a * (1 - Math.pow(t, 1.75)), prujina + (ah - prujina) * Math.pow(t, .78)]) }
    for (const t of [-1, 1]) {
      const P = (px, py, pz = z) => [x + t * px, y + py, pz], F = (a, b, c, d, q, k, u) => t > 0 ? T4(a, b, c, d, q, k, u) : T4(b, a, d, c, q, k, u);
      F(P(a, 0), P(w / 2, 0), P(w / 2, prujina), P(a, prujina)); F(P(a, prujina), P(w / 2, prujina), P(w / 2, h), P(a, h)); F(P(a, 0, z - chuq), P(a, 0), P(a, prujina), P(a, prujina, z - chuq), ich, ichR, I4);
      for (let i = 0; i < qad; i++) { const [x0, y0] = egri[i], [x1, y1] = egri[i + 1]; F(P(x1, y1), P(x0, y0), P(x0, h), P(x1, h)); F(P(x0, y0, z - chuq), P(x0, y0), P(x1, y1), P(x1, y1, z - chuq), ich, ichR, I4); F(P(x1, 0, z - chuq), P(x0, 0, z - chuq), P(x0, y0, z - chuq), P(x1, y1, z - chuq), orqa, orqaR) }
    }
  }
  // Tayyor to‘rlar. mat: { nom: material }, sozla(mesh, nom): qatlam va soya uchun.
  tugat(guruh, mat, sozla) {
    for (const b of this.b.values()) {
      const g = new T.BufferGeometry(); for (const [n, q, k] of [['position', b.P, 3], ['normal', b.N, 3], ['uv', b.U, 2], ['color', b.C, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(q, k));
      if (!mat[b.m]) throw Error('material yo‘q: ' + b.m); const o = new T.Mesh(g, mat[b.m]); o.name = b.m; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; sozla?.(o, b.m); guruh.add(o);
    }
    this.b.clear();
  }
}
const OQ = [1, 1, 1];

// ---------- Yer ----------
// Balandligi f(x, z, d) bo‘lgan yer, d: yo‘lgacha masofa. Yo‘l yonida mayda, uzoqda yirik to‘r. rangi(x, z, h, tik, d) -> [r, g, b].
// Qaytadi: (x, z) -> yo‘l yonidagi to‘rning chizilgan balandligi. To‘r yirik, shuning uchun u f dan farq qiladi: tik yonbag‘irdagi narsa shunga qarab qo‘yiladi.
export function yer(guruh, mat, f, rangi, { mayda = 5, yirik = 20, chegara = 78, eni = 300, sozla } = {}) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < N; i++) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); z0 = Math.min(z0, Z[i]); z1 = Math.max(z1, Z[i]) } x0 -= eni; x1 += eni; z0 -= eni; z1 += eni;
  const y = {}, KAT = 160; let sirt;
  for (const [q, ichki] of [[mayda, true], [yirik, false]]) {
    const nx = Math.ceil((x1 - x0) / q), nz = Math.ceil((z1 - z0) / q), D = new Float32Array((nx + 1) * (nz + 1)), HH = new Float32Array(D.length), B = new Map();
    for (let k = 0; k <= nz; k++) { let t = -1; for (let i = 0; i <= nx; i++) { const x = x0 + i * q, z = z0 + k * q, j = k * (nx + 1) + i; let b = Infinity; for (let e = 0; e < N; e += 3) { const w = (x - X[e]) ** 2 + (z - Z[e]) ** 2; if (w < b) { b = w; t = e } } yaqin(x, z, t, y); D[j] = Math.sqrt(b) < 60 ? Math.min(Math.abs(y.d), Math.sqrt(b)) : Math.sqrt(b); HH[j] = f(x, z, D[j]) - (ichki ? 0 : 1.6) } }
    const bal = (i, k) => HH[cheg(k, 0, nz) * (nx + 1) + cheg(i, 0, nx)];
    if (ichki) sirt = (x, z) => {
      const u = (x - x0) / q, v = (z - z0) / q, i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, A = bal(i, k), B = bal(i + 1, k), C = bal(i, k + 1), E = bal(i + 1, k + 1);
      if ((i + k) % 2) return a + b < 1 ? A + a * (B - A) + b * (C - A) : E + (1 - a) * (C - E) + (1 - b) * (B - E);
      return b > a ? A + b * (C - A) + a * (E - C) : A + a * (B - A) + b * (E - B);
    };
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const J = [k * (nx + 1) + i, k * (nx + 1) + i + 1, (k + 1) * (nx + 1) + i, (k + 1) * (nx + 1) + i + 1], m = Math.min(...J.map(j => D[j])), M = Math.max(...J.map(j => D[j])); if (ichki ? m > chegara : M < chegara - 2 || m < mayda) continue;
      const kk = Math.floor(i * q / KAT / (ichki ? 1 : 2)) + '_' + Math.floor(k * q / KAT / (ichki ? 1 : 2)); let b = B.get(kk); if (!b) B.set(kk, b = { P: [], N: [], C: [], U: [], I: [], j: new Map() });
      const nuq = j => { let v = b.j.get(j); if (v !== undefined) return v; v = b.P.length / 3; b.j.set(j, v); const a = j % (nx + 1), c = (j - a) / (nx + 1), x = x0 + a * q, z = z0 + c * q, h = HH[j], n = V((bal(a - 1, c) - bal(a + 1, c)) / (2 * q), 1, (bal(a, c - 1) - bal(a, c + 1)) / (2 * q)).normalize(); b.P.push(x, h, z); b.N.push(n.x, n.y, n.z); b.C.push(...rangi(x, z, h, 1 - n.y, D[j])); b.U.push(x / 9 + h * .05, z / 9 + h * .09); return v };
      const [a, c, d, e] = J.map(nuq); if ((i + k) % 2) b.I.push(a, d, c, c, d, e); else b.I.push(a, d, e, a, e, c);
    }
    for (const b of B.values()) { const g = new T.BufferGeometry(); for (const [n, w, s] of [['position', b.P, 3], ['normal', b.N, 3], ['color', b.C, 3], ['uv', b.U, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(w, s)); g.setIndex(b.I); const o = new T.Mesh(g, mat); o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = 3; sozla?.(o, ichki); guruh.add(o) }
  }
  return sirt;
}
// Yer uchun takrorlanadigan kulrang sirt: rang uchlardagi ranglardan keladi.
export const yerRasm = (tur = 'tuproq') => rasm(512, 512, (g, w, h) => {
  g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, h); const o = (x, y, f) => { for (const a of [0, w]) for (const b of [0, h]) f(x - a, y - b) };
  for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 70, k = Math.random() < .5; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); q.addColorStop(0, k ? 'rgba(70,70,70,.22)' : 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x + a - r, y + b - r, 2 * r, 2 * r) } }
  if (tur === 'maysa') for (let i = 0; i < 15000; i++) { const x = Math.random() * w, y = Math.random() * h, q = 120 + Math.random() * 135 | 0; g.strokeStyle = `rgba(${q},${q},${q},.5)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 6 - 3, y - 3 - Math.random() * 8); g.stroke() }
  if (tur === 'qum') for (let k = 0; k < 64; k++) { const y0 = k * 8; for (let q = 0; q < 2; q++) { g.strokeStyle = q ? 'rgba(255,255,255,.17)' : 'rgba(60,60,60,.16)'; g.lineWidth = 2.4; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + q * 3 + 7 * Math.sin(x / w * 6.283 * 2 + k * .3) + 3 * Math.sin(x / w * 6.283 * 5 + k * .8)); g.stroke() } }
  if (tur === 'tosh') for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h; o(x, y, (x, y) => { g.strokeStyle = `rgba(30,30,30,${.12 + (i % 5) * .05})`; g.lineWidth = 1 + i % 3; g.beginPath(); g.moveTo(x, y); let a = i; let px = x, py = y; for (let q = 0; q < 5; q++) { a += Math.sin(i * 3.1 + q * 7.7) * .8; px += Math.cos(a) * 18; py += Math.sin(a) * 9; g.lineTo(px, py) } g.stroke() }) }
  don(g, w, h, 26000, tur === 'tosh' ? .3 : .22);
}, true, 2);

// Uzoqdagi manzara halqasi: f(burchak) -> balandlik, tuman rangiga singib turadi.
export function ufq(guruh, R, f, pastR, tepaR, { y0 = -12, markaz = [0, 130], n = 420, qor = null } = {}) {
  const P = [], C = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, h = f(a), c = Math.cos(a), s = Math.sin(a); for (const [j, t] of [0, .3, .5, .65, .78, .9, 1].entries()) { const y = y0 + (h - y0) * t; P.push(markaz[0] + c * R, y, markaz[1] + s * R); let r = pastR.map((k, q) => aralash(k, tepaR[q], t)); const so = 1 - .2 * t * tekis(f(a + .012) - h, -9, 9); r = r.map(k => k * so); if (qor) { const k = .8 * tekis(y + 110 * (fbm(c * 26 + 9, s * 26 + y * .02 + 9, 3) - .5), qor.bal, qor.bal + 75); r = r.map((e, q) => aralash(e, qor.rang[q], k)) } C.push(...r); if (i < n && j < 6) { const e = i * 7 + j; I.push(e, e + 7, e + 1, e + 1, e + 7, e + 8) } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); const o = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide, toneMapped: true })); o.renderOrder = 8; o.frustumCulled = false; guruh.add(o); return o;
}
