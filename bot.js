// Bot miyasi. Server har botni odamniki bilan bitta fizikada (Mashina, YOL, toqnash) yuritadi va holatini odatdagi paket qilib beradi.
// Botga qo‘shimcha kuch, ushlash yoki tezlik berilmaydi, orqada qolganini kutmaydi ham: darajalar faqat haydash mahorati bilan farq qiladi.
// Vaqt va tasodif tashqaridan beriladi: sinovlar uni kutmasdan yurita oladi. Chaqirishdan oldin yolTanla(zona) qilingan bo‘lishi shart.
import { Mashina, toqnash, QADAM } from './umumiy/fizika.js'; import { MASHINALAR, SHINA } from './umumiy/mashinalar.js'; import { N, H, K, X, Z, TX, TZ, UZUNLIK, EN, YOL, yolId, yaqin, nuqta, startJoy, teskariVaqt, TESKARI } from './umumiy/yol.js';
import { BUYUMLAR, SUMKA, NITRO, TORMOZ, tasir, devorZarari, qaytishTezligi, magnitYordam } from './umumiy/qurol.js'; import { nishonTop } from './umumiy/nishon.js'; import { yoz, Uzoq } from './umumiy/tarmoq.js';

// jas: burilishda shina ushlashining qancha qismini ishlatadi. tor: tormozlash zaxirasi. chiz: 0 yo‘l o‘rtasi, 1 eng tez chiziq. reak: payqash vaqti, s.
// xato: burilishga ortiqcha tez kirish ehtimoli. silk: chiziqdan og‘ish, m. fikr: aslaha haqida necha soniyada bir o‘ylaydi. ong: aslahani o‘rinli ishlatish ehtimoli.
// tanla: yo‘ldagi aslahalardan Nitro va Magnitni ajratib olishi, 0..1. nitro, magnit: kamida necha metr yutuq bersa ishlatadi. Darajani tezlashtirish yoki sekinlatish uchun jas va tor yetadi.
export const MIYA = {
  oson: { jas: .58, tor: .63, chiz: .4, reak: .70, xato: .14, silk: 1, fikr: 2.2, ong: .35, uzoq: 60, buyum: .5, tanla: 0, nitro: 22, magnit: 26 },
  orta: { jas: .71, tor: .73, chiz: .65, reak: .45, xato: .08, silk: .6, fikr: 1.3, ong: .6, uzoq: 90, buyum: .8, tanla: .3, nitro: 18, magnit: 20 },
  qiyin: { jas: .85, tor: .85, chiz: .75, reak: .28, xato: .04, silk: .25, fikr: 1.1, ong: .72, uzoq: 130, buyum: 1, tanla: .5, nitro: 14, magnit: 15 },
  usta: { jas: 1.02, tor: .95, chiz: 1, reak: .16, xato: .015, silk: .1, fikr: .4, ong: .97, uzoq: 170, buyum: 1, tanla: 1, nitro: 10, magnit: 10 },
};
const QIMMAT = { nitro: 1.5, magnit: 2 };// tezlik beradigan aslahalar: tajribali haydovchi yo‘ldagi belgiga qarab shularni tanlaydi
const G = 9.81, YOP = 1 + SHINA.magnit, MAG = YOP * .8, DOIRA = .8, CHET = 6.2, cheg = (x, a, b) => x < a ? a : x > b ? b : x, bur = a => Math.atan2(Math.sin(a), Math.cos(a)), mod = i => ((i % N) + N) % N;
const oldinda = (a, b) => ((a - b + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2;

// Eng tez chiziq: yo‘l ichida egriligi eng kam yo‘l. Avval siyrak, keyin zich nuqtalarda hisoblanadi, har zonaga bir marta.
const chiziqlar = {};
export const chiziq = () => chiziqlar[yolId] ??= (() => {
  let d = Float64Array.from({ length: N }, (_, i) => cheg(-K[i] * 260, -CHET, CHET));
  for (const [q, takror] of [[5, 1500], [2, 500]]) {
    const n = Math.floor(N / q), J = Array.from({ length: n }, (_, i) => Math.round(i * N / n)), e = J.map(j => d[j]), P = i => { const k = (i + n) % n, j = J[k]; return [X[j] + TZ[j] * e[k], Z[j] - TX[j] * e[k]] };
    for (let t = 0; t < takror; t++) for (let i = 0; i < n; i++) { const a = P(i - 2), b = P(i - 1), c = P(i + 1), g = P(i + 2), j = J[i]; e[i] = cheg(((4 * (b[0] + c[0]) - a[0] - g[0]) / 6 - X[j]) * TZ[j] - ((4 * (b[1] + c[1]) - a[1] - g[1]) / 6 - Z[j]) * TX[j], -CHET, CHET) }
    for (let i = 0; i < n; i++) { const a = J[i], b = i + 1 < n ? J[i + 1] : N, u = e[(i + 1) % n]; for (let j = a; j < b; j++) d[j] = e[i] + (u - e[i]) * (j - a) / (b - a) }
  }
  for (let t = 0; t < 12; t++) d = d.map((v, i) => (d[mod(i - 1)] + 2 * v + d[mod(i + 1)]) / 4);
  return d;
})();
// Hisob zona, mashina va daraja bo‘yicha saqlanadi. Hajmi cheklangan: to‘lsa, eng eskisi tushib qoladi.
const xotira = new Map(), SIGIM = 160;
function tezlikOl(mashina, D) {
  const k = [yolId, mashina, D.jas, D.tor, D.chiz].join(); let q = xotira.get(k); if (q) return q;
  const p = MASHINALAR[mashina], L = chiziq().map(d => d * D.chiz); q = { L, chiz: tezliklar(L, p, D.jas, D.tor), ort: tezliklar(new Float64Array(N), p, D.jas, D.tor).V, mag: tezliklar(L, p, D.jas * MAG, D.tor * MAG * .9).V, tez: tezlanish(mashina) }; if (xotira.size >= SIGIM) xotira.delete(xotira.keys().next().value); xotira.set(k, q); return q;
}
// Chiziqning har nuqtasidagi ruxsat etilgan tezlik: burilishga sig‘adigan va undan oldin tormozlab ulgurish mumkin bo‘lgani.
function tezliklar(D, p, jas, tor) {
  const LX = D.map((d, i) => X[i] + TZ[i] * d), LZ = D.map((d, i) => Z[i] - TX[i] * d), A = .5 * 1.225 * p.cla / p.massa, l = D.map((_, i) => Math.hypot(LX[mod(i + 1)] - LX[i], LZ[mod(i + 1)] - LZ[i]));
  const E = D.map((_, i) => { const a = mod(i - 3), c = mod(i + 3), ux = LX[i] - LX[a], uz = LZ[i] - LZ[a], wx = LX[c] - LX[i], wz = LZ[c] - LZ[i], f = Math.atan2(ux * wz - uz * wx, ux * wx + uz * wz); return Math.abs(f) * 2 / (Math.hypot(ux, uz) + Math.hypot(wx, wz)) });
  const V = E.map(k => Math.min(92, Math.sqrt(p.mu * jas * G / Math.max(k - p.mu * jas * A, 1e-4))));
  // Shina kuchi bitta: burilayotganda tormozga kamroq qoladi (ishqalanish doirasi), shuning uchun burilishga kirib borgan sari tormoz bo‘shatiladi.
  for (let t = 0; t < 2; t++) for (let i = N - 1; i >= 0; i--) { const j = mod(i + 1), v = V[j], M = p.mu * (G + A * v * v), yon = Math.min(1, v * v * E[j] / M); V[i] = Math.min(V[i], Math.sqrt(v * v + 2 * tor * M * Math.sqrt(1 - DOIRA * yon * yon) * l[i])) }
  return { V, E };
}

// To‘la gazda tezlanish, m/s²: har 1 m/s tezlik uchun fizikaning o‘zidan o‘lchab olinadi.
const tezlar = {};
const tezlanish = tur => tezlar[tur] ??= (() => {
  const m = new Mashina(tur), v = [0], q = new Float64Array(96); while (v.length < 40 / QADAM) { m.qadam({ gaz: 1 }); v.push(m.u) }
  for (let i = 0; i < 96; i++) { const a = v.findIndex(x => x >= i - 3), b = v.findIndex(x => x >= i + 3); if (b > 0) q[i] = (v[b] - v[a]) / (b - a) / QADAM } return q;
})();

class Bot {
  constructor({ id, mashina, joy }, D, tas, start) {
    const j = startJoy(joy), n = nuqta(j.s, j.d); this.fel = Math.sqrt(1 + (tas() - .5) * .04);// har botning o‘z fe’li: hammasi bir xil ketmaydi
    Object.assign(this, { id, mashina, D, tas }); this.m = new Mashina(mashina, YOL); this.m.qoy(n.x, n.z, n.yaw); Object.assign(this, tezlikOl(mashina, D));
    this.k = {}; this.off = this.offT = j.d - this.L[mod(Math.round(j.s / H))]; this.sak = Math.floor(tas() * 65535); this.ket = start + (D.reak * .6 + tas() * D.reak * .6) * 1000;
    this.oyT = start + tas() * 200; this.qurT = start + 2000 + tas() * 2000; this.xk = 1; this.qotdi = this.teskari = this.oldTez = 0; this.faz = tas() * 6; this.toxta = 0;
    this.hisob = { devor: 0, qayt: 0, otdi: {}, orqaga: 0, xato: 0, turt: 0 };
  }
  // O‘ng-chapdan bo‘sh joy tanlash: raqib, mina va chaqmoqdan qochadi, foydali aslahaga yo‘l oladi. b.off: eng tez chiziqdan necha metr chetda.
  yolTop(t, R, jang, seen) {
    const { m, D, L } = this, s = m._y.s, v = m.tezlik, i0 = m._y.i, dL = q => L[mod(Math.round((s + q) / H))], o = jang.oy.get(this.id), en = m.p.en / 2, joy = [], himoya = o.shield > t + 800 || o.himoya > t + 800;
    for (const r of R) {
      if (r.id === this.id || r.olik) continue; const g = oldinda(r.s, s); if (g < -9 || g > 70) continue; const yaq = v - r.v, W = en + MASHINALAR[r.tur].en / 2 + .55, yon = Math.abs(g) < 6.5;
      if (yon) joy.push({ q: 0, d: r.d, W, og: 45, tomon: Math.sign(m._y.d - r.d) }); else if (g > 0 && (yaq > .5 || g < 10)) { const T = (g - 5) / Math.max(yaq, 1); if (T < 3.2) { const q = cheg(g + r.v * T, 0, 120); joy.push({ q, d: cheg(L[mod(Math.round((s + q) / H))] + r.d - L[mod(Math.round(r.s / H))], -CHET - 1, CHET + 1), W, og: 14 + 16 * (1 - T / 3.2) }) } }
    }
    if (!himoya) for (const j of jang.jism.values()) {
      if (j.yurar || t - (seen.get(j.n) ?? t) < D.reak * 1000) continue; const y = j._bot ??= yaqin(j.x, j.z), g = oldinda(y.s, s); if (g < 1 || g > Math.min(D.uzoq, 12 + v * 2.2)) continue;
      joy.push({ q: g, d: y.d, W: en + (j.tur === 'shock' ? 2.1 : 1) + .7, og: 70 });
    }
    if (o.sumka.length < SUMKA) for (let b = 0; b < BUYUMLAR.length; b++) { const B = BUYUMLAR[b]; if (!jang.buyum[b].tur) continue; const g = oldinda(B.s, s); if (g < 8 || g > 25 + v * 1.4) continue; joy.push({ q: g, d: B.d, W: 1.5, og: -(o.sumka.length ? 3.2 : 5.5) * D.buyum * (1 + D.tanla * ((QIMMAT[jang.buyum[b].tur] ?? .5) - 1)) }) }
    let eng = Infinity, y = this.offT; const egri = this.chiz.E[mod(i0 + Math.round(v * .5 / H))] > .012 ? 1.5 : .7;
    for (let c = -8; c <= 8; c++) {
      const off = c * 1.5; let b = Math.abs(off) * egri + Math.abs(off - this.offT) * .5; if (Math.abs(dL(v * .6) + off) > CHET + 1) continue;
      for (const j of joy) { const d = cheg(dL(j.q) + off, -CHET, CHET), f = Math.abs(d - j.d); if (j.og < 0) { if (f < j.W) b += j.og } else { if (f < j.W) b += j.og * (1.3 - f / j.W * .6); if (j.tomon && Math.sign(d - j.d) !== j.tomon) b += 25 } }
      if (b < eng) { eng = b; y = off }
    }
    this.offT = y;
  }
  // Boshqaruv: odamniki kabi faqat gaz, tormoz va rul.
  boshqar(t, dt, R) {
    const { m, D, L } = this, y = m._y, v = m.tezlik, k = this.k; k.qol = 0; if (t < this.ket) { k.gaz = k.tormoz = k.rul = 0; return k }
    // Yangi burilishga yaqinlashganda: gohida ortiqcha tez kiradi, odatda ozgina ehtiyotkor.
    const E = this.chiz.E, old = mod(y.i + Math.round((10 + v * 1.2) / H)); if (E[old] > .012) { if (!this.bur) { this.bur = true; const x = this.tas() < D.xato; this.xk = x ? 1.08 + this.tas() * .14 : 1 - this.tas() * .05 * (1.1 - D.jas); if (x) this.hisob.xato++ } } else if (E[y.i] < .012) { this.bur = false; this.xk = 1 }
    const tez = cheg(v * .13, 1, 5.5) * dt; this.off += cheg(this.offT - this.off, -tez, tez);
    const uz = 4.5 + v * .34, j = mod(y.i + Math.round(uz / H)), n = nuqta(y.s + uz, cheg(L[j] + this.off + Math.sin(t / 900 + this.faz) * D.silk, -CHET - .4, CHET + .4)), f = bur(Math.atan2(-(n.z - m.z), n.x - m.x) - m.yaw);
    k.rul = cheg(f * 4.6 - (Math.abs(m.r) > .9 ? m.r * .12 : 0), -1, 1);
    // Chiziqdan chetda burilish tikroq: yo‘l o‘rtasiga mos tezlikka yaqinlashadi.
    const mag = m.magnit > .5 && this.magQol > 1.2, W = mag ? this.mag : this.chiz.V, i = mod(y.i + 1 + Math.round(v * .05 / H)), chet = cheg((Math.abs(this.off) - 1) / 4, 0, 1), V = W[i]; let nish = (V + (Math.min(V, this.ort[i] * (mag ? Math.sqrt(MAG) : 1)) - V) * chet) * this.xk * this.fel;
    if (Math.abs(y.d) > EN + .3) nish *= .93;
    // Oldi to‘silgan bo‘lsa, urilmaslik uchun orqasidan yuradi.
    for (const r of R) { if (r.id === this.id || r.olik) continue; const g = oldinda(r.s, y.s); if (g > 2 && g < 40 && Math.abs(r.d - y.d) < m.p.en / 2 + MASHINALAR[r.tur].en / 2 + .1) nish = Math.min(nish, Math.max(r.v, 4) + Math.max(-4, (g - 6.5) * (.5 + D.jas))) }
    const farq = nish - v; k.gaz = farq > 0 ? Math.min(1, farq * .7 + .15) : 0; k.tormoz = farq < -.7 ? Math.min(1, -farq * .32) : 0; if (m.nitro > 0 && this.nitQol > .1 && this.nitroTor(this.nitQol, W)) { k.gaz = 0; k.tormoz = 1 }
    if (Math.abs(f) > 1.2 && v < 9) k.gaz = Math.min(k.gaz, .55); return k;
  }
  qayt(tez = 0) { const m = this.m, y = yaqin(m.x, m.z), n = nuqta(y.s, 0); m.qoy(n.x, n.z, n.yaw, tez); YOL.joy(m); this.sak = (this.sak + 1) & 65535; this.off = this.offT = -this.L[y.i]; this.qotdi = this.teskari = 0 }
  // Shu joyda tormozga qancha kuch qoladi, m/s²: burilishga ketgani ayriladi.
  torKuch(v, i, yop = 1) { const p = this.m.p, M = p.mu * yop * (G + .6125 * p.cla / p.massa * v * v), yon = Math.min(1, v * v * this.chiz.E[i] / M); return M * this.D.tor * Math.sqrt(1 - .95 * yon * yon) }
  // Aslaha qancha yo‘l yutadi, m: keyingi T soniyani xayolda ikki marta yuradi, aslaha bilan va usiz. Burilishga sig‘maydigan bo‘lsa, manfiy.
  yutuq(tur, T = tur === 'magnit' ? 7 : 4.5) {
    const m = this.m, { V } = this.chiz, dt = .12, yur = (nit, W, yop) => {
      let d = 0, v = m.tezlik; for (let t = 0; t < T; t += dt) {
        const n = t < nit ? NITRO * 1.6 * Math.max(0, 1 - v / 88) : 0, i = mod(m._y.i + Math.round((d + v * dt) / H)), c = W[i];
        if (v + n * dt > c || (n && this.nitroTor(nit - t, W, v, d))) v = Math.max(c, v - (this.torKuch(v, i, yop) - n) * dt); else v = Math.min(c, v + (this.tez[Math.min(95, Math.round(v))] + n) * dt); if (nit && v > c * 1.04) return -1e3; d += v * dt;
      } return d };
    return tur === 'magnit' ? yur(0, this.mag, YOP) - yur(0, V, 1) : yur(2.4, V, 1) - yur(0, V, 1);
  }
  // Nitro tormozlash paytida ham itaradi: tormoz hozir bosilmasa, oldindagi burilishga sig‘maydimi?
  nitroTor(q, V, v = this.m.tezlik, d0 = 0) {
    for (let t = 0, d = d0 + v * .12, yop = V === this.mag ? YOP : 1; t < q + .5; t += .12) { const i = mod(this.m._y.i + Math.round(d / H)); v -= (this.torKuch(v, i, yop) - (t < q ? NITRO * 1.6 * Math.max(0, 1 - v / 88) : 0)) * .12; d += v * .12; if (v > V[mod(this.m._y.i + Math.round(d / H))] + .3) return true } return false;
  }
  // Qaysi aslaha hozir foydali. Qaytaradi: [sumkadagi o‘rni, orqaga, nishon].
  qurol(t, R, jang) {
    const { m, D } = this, o = jang.oy.get(this.id), s = m._y.s; if (!o?.sumka.length || o.olik) return null;
    const raqib = R.filter(r => r.id !== this.id && !r.olik && !r.tugadi), masofa = raqib.map(r => ({ r, g: oldinda(r.s, s), l: Math.hypot(r.x - m.x, r.z - m.z) })), orqada = masofa.filter(q => q.g < -7 && q.g > -45).sort((a, b) => b.g - a.g)[0], birinchi = !raqib.some(r => r.bosib > o.bosib), quv = [...jang.jism.values()].some(j => j.yurar && j.nish === this.id && Math.hypot(j.x - m.x, j.z - m.z) < 70);
    const tola = o.sumka.length === SUMKA; for (let i = 0; i < o.sumka.length; i++) {
      const tur = o.sumka[i], nish = q => { const id = nishonTop(m, raqib, tur, q), M = id == null ? null : masofa.find(z => z.r.id === id); return M && M.l < D.uzoq ? id : null }; let n;
      if (tur === 'shield' && quv && t >= o.shield) return [i, false, null];
      if (tur === 'barge' && (quv || masofa.some(q => q.l < 9.5))) return [i, false, null];
      if (tur === 'repair' && o.jon <= 50) return [i, false, null];
      if (tur === 'nitro' && t >= o.nitro && this.yutuq(tur) > (tola ? 7 : D.nitro)) return [i, false, null];
      if (tur === 'magnit' && t >= o.magnit && this.yutuq(tur) > (tola ? 8 : D.magnit)) return [i, false, null];
      if (tur === 'shunt') { if ((n = nish(false)) != null) return [i, false, n]; if (birinchi && orqada && orqada.g > -25) return [i, true, null] }
      if (tur === 'bolt') { if ((n = nish(false)) != null && masofa.find(z => z.r.id === n).l < D.uzoq * .7) return [i, false, n]; if (orqada && orqada.g > -30 && (n = nish(true)) != null) return [i, true, n] }
      if (tur === 'mine') { if (orqada && Math.abs(orqada.r.d - m._y.d) < 3) return [i, true, null]; if ((n = nish(false)) != null) return [i, false, n] }
      if (tur === 'shock' && !birinchi) return [i, false, null];// birinchi bo‘lsa otmaydi: chaqmoq o‘zining oldiga tushadi
    }
    // Sumka to‘lib qolib, hech biri kerak bo‘lmasa: odam kabi bittasini bo‘shatadi.
    if (o.sumka.length === SUMKA && t - (this.tolaT ??= t) > 9000) { this.tolaT = undefined; const i = o.sumka.findIndex(q => q !== 'repair' && q !== 'shield'); return [Math.max(0, i), ['mine', 'shock'].includes(o.sumka[Math.max(0, i)]), null] } if (o.sumka.length < SUMKA) this.tolaT = undefined; return null;
  }
}

export class Botlar {
  // botlar: [{ id, mashina, joy }], joy: startdagi o‘rni.
  constructor(jang, botlar, { start, daraja = 'orta', tas = Math.random }) {
    this.bor = botlar.length > 0; this.jang = jang; this.tas = tas; this.T = start; this.uzoq = new Map(); this.korgan = new Map(); this.b = new Map(botlar.map(b => [b.id, new Bot(b, MIYA[b.daraja ?? daraja], tas, start)]));
  }
  ol(id) { this.b.delete(id) }
  // Jang xabari: odamning brauzeri mashinasiga nima qilsa (web/jang.js), botnikiga ham shu.
  xabar(x) {
    if (x.t === 'jism') return this.korgan.set(x.n, this.T); if (x.t === 'ketdi') return this.korgan.delete(x.n);
    const b = this.b.get(x.id); if (!b) return; const m = b.m;
    if (x.t === 'zarba') tasir(m, x.tur, x.nx, x.nz, this.tas() < .5 ? -1 : 1);
    else if (x.t === 'portladi') { b.oldTez = m.tezlik; m.qoy(m.x, m.z, m.yaw); m.karaxt = 0 }
    else if (x.t === 'tirildi') b.qayt(qaytishTezligi(b.oldTez, yaqin(m.x, m.z).s));
  }
  // hozir gacha yuritadi. oy: xonadagi o‘yinchilar (odamlarning oxirgi holati uchun), ber(id, paket): botning yangi holati.
  yur(hozir, oy, ber) {
    const { jang, T: t0 } = this; if (!this.b.size || hozir < t0) return; if (hozir - this.T > 1000) this.T = hozir - 1000;
    const n = Math.floor((hozir - this.T) / 1000 / QADAM + 1e-6); if (n < 1) return; const t = this.T, dt = n * QADAM, R = [];
    // Hamma mashina shu lahzada: botlarniki aniq, odamlarniki oxirgi paketdan bashorat (odam ham raqibni shunday ko‘radi).
    for (const [id, o] of jang.oy) {
      const b = this.b.get(id), m = b?.m; let r;
      if (m) { const y = YOL.joy(m); r = { id, tur: b.mashina, m, x: m.x, z: m.z, yaw: m.yaw, vx: m.vx, vz: m.vz, r: m.r, s: y.s, d: y.d, v: m.vx * y.tx + m.vz * y.tz } }
      else {
        const q = oy.find(p => p.id === id), h = q?.oxir; let u = this.uzoq.get(id); if (!u) this.uzoq.set(id, u = new Uzoq()); if (h && u.s !== h) u.qabul(h, t); if (!u.s) continue;
        const k = u.korinish(t), y = u.y = yaqin(k.x, k.z, u.y?.i ?? -1, u.y); r = { id, tur: o.mashina, x: k.x, z: k.z, yaw: k.yaw, vx: k.vx, vz: k.vz, r: u.s.r, s: y.s, d: y.d, v: k.vx * y.tx + k.vz * y.tz };
      }
      r.olik = !!o.olik; r.tugadi = o.tugadi; r.bosib = o.bosib; r.qalqon = t < o.shield; R.push(r);
    }
    const yur = [];
    for (const b of this.b.values()) {
      const o = jang.oy.get(b.id), m = b.m; if (!o) continue; if (o.olik) { m.ayl = 900; b.k = {}; continue } yur.push(b);
      const q = b.magQol = (o.magnit - t) / 1000; b.nitQol = (o.nitro - t) / 1000; m.nitro = t < o.nitro ? (o.orqa ? TORMOZ : NITRO) : 0; m.qalqon = t < o.shield; m.magnit = q > 0 ? Math.min(1, m.magnit + dt * 4, q / .5) : 0;
      if (o.tugadi) { b.toxta ||= t + 7000; const n = nuqta(m._y.s + 9 + m.tezlik * .5, m._y.d < 0 ? -8.6 : 8.6); Object.assign(b.k, { gaz: 0, tormoz: m.tezlik > 9 ? .8 : .4, rul: cheg(bur(Math.atan2(-(n.z - m.z), n.x - m.x) - m.yaw) * 3, -1, 1) }); continue }// marradan keyin yo‘l chetiga chiqib to‘xtaydi
      if (t >= b.oyT) { b.oyT = t + 90 + b.D.reak * 120; b.yolTop(t, R, jang, this.korgan) }
      b.boshqar(t, dt, R); if (q > 0) b.k = magnitYordam(m, b.k, q);
    }
    // Hamma bot bir qadamdan birga yuradi, aks holda biri oldinga o‘tib ketib, yolg‘on to‘qnashuv chiqardi.
    for (let q = 0; q < n; q++) {
      for (const r of R) if (r.m) { r.x = r.m.x; r.z = r.m.z; r.yaw = r.m.yaw; r.vx = r.m.vx; r.vz = r.m.vz; r.r = r.m.r } else { r.x += r.vx * QADAM; r.z += r.vz * QADAM; r.yaw += (Math.abs(r.r) < 3 ? r.r : 0) * QADAM }
      for (const b of yur) { const m = b.m; m.qadam(b.k); for (const r of R) if (r.id !== b.id && !(Math.abs(r.x - m.x) > 8 || Math.abs(r.z - m.z) > 8) && toqnash(m, r) > 1) b.hisob.turt++ }
    }
    this.T += n * QADAM * 1000;
    for (const b of [...this.b.values()]) {
      const o = jang.oy.get(b.id), m = b.m; if (!o) continue; const y = YOL.joy(m);
      if (!o.olik && !o.tugadi) {
        const d = m.devorga || 0; if (d > 3 && this.T - (b.devT ?? -1e9) > 700) b.hisob.devor++; if (m.devorTomon) b.devT = this.T; if (devorZarari(d)) jang.devor(b.id, d, hozir);
        b.teskari = teskariVaqt(m, y, b.k.gaz, b.teskari, dt); b.qotdi = m.tezlik < 1.5 && b.k.gaz ? b.qotdi + dt : 0; if (b.teskari > TESKARI || b.qotdi > 1.4 + b.D.reak) { b.hisob.qayt++; b.qayt() }
        if (this.T >= b.qurT) { b.qurT = this.T + b.D.fikr * (.6 + this.tas() * .8) * 1000; const q = this.tas() < b.D.ong ? b.qurol(this.T, R, jang) : null; if (q) { const tur = o.sumka[q[0]]; b.hisob.otdi[tur] = (b.hisob.otdi[tur] || 0) + 1; if (q[1]) b.hisob.orqaga++; jang.ot(b.id, q[0], q[1], hozir, q[2]) } }
      }
      m.devorga = 0; if (b.toxta && (m.tezlik < .3 || this.T > b.toxta)) { m.qoy(m.x, m.z, m.yaw); this.b.delete(b.id) }// to‘xtadi: endi hisoblanmaydi, boshqalar uni joyida turgan mashina deb ko‘radi
      if (ber(b.id, yoz(m, b.k.gaz == null ? { gaz: 0 } : b.k, this.T, b.sak)) === false) return;
    }
  }
}
