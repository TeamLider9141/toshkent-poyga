// Aslahalar hakami. Bitta poyga uchun bitta Jang: kim nimani oldi, nima qayerda uchyapti, kimga tegdi, jon qancha qoldi.
// Vaqt va tasodif tashqaridan beriladi, shuning uchun sinovlar uni serversiz va kutmasdan yurita oladi.
// yubor(xabar, id): id berilsa faqat o‘sha o‘yinchiga, berilmasa hammaga.
import { QUROL, BUYUMLAR, SUMKA, JON, MUDDAT, ORQALI, turTanla, devorZarari } from './umumiy/qurol.js';
import { baho, MINA_UCHISH } from './umumiy/nishon.js'; import { MASHINALAR } from './umumiy/mashinalar.js'; import { DEVOR, UZUNLIK, nuqta, yaqin } from './umumiy/yol.js'; import { yozJism } from './umumiy/tarmoq.js';

const cheg = (x, a, b) => x < a ? a : x > b ? b : x, UZOQ = Math.hypot;
const oldinda = (a, b) => ((a - b + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2;// a nuqta b dan necha metr oldinda
const RADIUS = { shunt: 1, bolt: 0.7, mine: 1, shock: 2.1 }, BARGE = 13;

// Snaryad shu qadamda p dan q ga o‘tdi. Mashina ham siljigan, shuning uchun yo‘l mashinaga nisbatan bo‘laklab tekshiriladi.
function tegdi(o, p, q, r) {
  const m = MASHINALAR[o.mashina], c = Math.cos(o.j.yaw), s = Math.sin(o.j.yaw), x0 = p.x - o.j0.x, z0 = p.z - o.j0.z, x1 = q.x - o.j.x, z1 = q.z - o.j.z, n = Math.max(1, Math.ceil(UZOQ(x1 - x0, z1 - z0) / 0.8));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (Math.abs(x * c - z * s - m.mx) < m.uzun / 2 + r && Math.abs(-x * s - z * c) < m.en / 2 + r) return true }
  return false;
}
function kesma(p, q, x, z) { const dx = q.x - p.x, dz = q.z - p.z, l = dx * dx + dz * dz, t = l ? cheg(((x - p.x) * dx + (z - p.z) * dz) / l, 0, 1) : 0; return UZOQ(p.x + dx * t - x, p.z + dz * t - z) }

export class Jang {
  constructor(oyinchilar, { yubor, hozir, tas = Math.random }) {
    this.yubor = yubor; this.tas = tas; this.oxir = hozir; this.n = 0; this.jism = new Map(); this.navbat = [];
    this.oy = new Map(oyinchilar.map(o => [o.id, { id: o.id, mashina: o.mashina, h: null, bosib: 0, jon: JON, sumka: [], shield: 0, nitro: 0, magnit: 0, orqa: false, himoya: 0, dam: 0, olik: 0, oxOt: 0, oxDevor: 0, tugadi: false }]));
    this.buyum = BUYUMLAR.map(() => ({ tur: null, qayt: 0 })); BUYUMLAR.forEach((_, b) => { this.buyum[b].tur = this._tur(b) });
  }
  // Bir qatordagi uchta aslaha har xil bo‘ladi: tanlash ma’noli bo‘lsin.
  _tur(b) { return turTanla(BUYUMLAR[b], this.tas, BUYUMLAR.flatMap((q, i) => i !== b && q.q === BUYUMLAR[b].q && this.buyum[i].tur ? [this.buyum[i].tur] : [])) }

  // Poyga boshida va aloqasi tiklangan o‘yinchiga: hozirgi manzara.
  manzara(id) {
    return { t: 'jang', buyum: this.buyum.map(b => b.tur), jism: [...this.jism.values()].map(j => this._korinish(j)), sumka: this.oy.get(id)?.sumka ?? [],
      oy: [...this.oy.values()].map(({ id, jon, shield, nitro, orqa, magnit, himoya, olik }) => ({ id, jon, shield, nitro, orqa, magnit, himoya, olik })) };
  }
  _korinish(j) { return { n: j.n, tur: j.tur, ega: j.ega, x: j.x, z: j.z, vx: j.vx, vz: j.vz, yurar: j.yurar, dan: j.dan, tayyor: j.tayyor } }

  // O‘yinchidan yangi holat keldi: joyini eslab qoladi va yo‘lida aslaha bo‘lsa oladi.
  harakat(id, h, bosib, hozir) {
    const o = this.oy.get(id); if (!o || o.tugadi) return; const e = o.h && o.h.sakrash === h.sakrash ? o.h : h; o.h = h; o.bosib = bosib; o.y = yaqin(h.x, h.z, o.y?.i ?? -1, o.y);
    if (o.olik) return;
    for (let b = 0; b < BUYUMLAR.length && o.sumka.length < SUMKA; b++) {
      const q = this.buyum[b], B = BUYUMLAR[b]; if (!q.tur || kesma(e, h, B.x, B.z) > 1.9) continue;
      o.sumka.push(q.tur); q.tur = null; q.qayt = hozir + MUDDAT.buyum; this.yubor({ t: 'oldi', id, b }); this.yubor({ t: 'sumka', q: o.sumka, yangi: true }, id);
    }
  }
  tugat(id) { const o = this.oy.get(id); if (o) o.tugadi = true }
  ol(id) { this.oy.delete(id); this.navbat = this.navbat.filter(q => q.id !== id); for (const j of this.jism.values()) if (j.nish === id) j.nish = null }
  _tirik(o) { return o && o.h && !o.olik && !o.tugadi }

  // Mashinaning hozirgi joyi: oxirgi paketdan beri tezligi va burilishi bilan davom ettiriladi.
  // 0,7 s gacha, brauzer raqibni ko‘rsatgani kabi (Uzoq): Wi-Fi bir zum to‘xtasa ham zarba ekrandagi mashinaga tegadi.
  _joy(o, hozir) {
    const h = o.h, T = cheg((hozir - h.t) / 1000, 0, 0.7), b = Math.abs(h.r) < 1.5 ? h.r * T / 2 : 0, c = Math.cos(b) * T, q = Math.sin(b) * T, x = h.x + h.vx * c + h.vz * q, z = h.z + h.vz * c - h.vx * q; o.y = yaqin(x, z, o.y?.i ?? -1, o.y);
    return { x, z, yaw: h.yaw + cheg(h.r, -3, 3) * T, vx: h.vx, vz: h.vz, v: UZOQ(h.vx, h.vz), s: o.y.s, d: o.y.d };
  }

  // ---------- Otish ----------
  // nish: o‘yinchi ekranida belgilangan raqib. Shart serverda qayta tekshiriladi, to‘g‘ri kelmasa oddiy otiladi.
  ot(id, i, orqa, hozir, nish = null) {
    const o = this.oy.get(id); if (!this._tirik(o) || hozir - o.oxOt < 150) return; const tur = o.sumka[i]; if (!tur) return;
    o.oxOt = hozir; o.sumka.splice(i, 1); if (orqa && !ORQALI.has(tur)) return this.yubor({ t: 'sumka', q: o.sumka, tashlandi: tur }, id); o.j = this._joy(o, hozir); o.j0 ??= o.j; this.yubor({ t: 'sumka', q: o.sumka }, id); this['_' + tur](o, !!orqa, hozir, this._nishon(o, nish, tur, !!orqa, hozir, 1.25)?.id ?? null);
  }
  _nishon(o, nish, tur, orqa, hozir, keng) { const q = nish === o.id ? null : this.oy.get(nish); if (!this._tirik(q)) return null; const j = this._joy(q, hozir); return baho(o.j, j, tur, orqa, keng) < Infinity ? { id: q.id, j } : null }
  _qoy(j) { j.n = this.n = (this.n + 1) & 65535; this.jism.set(j.n, j); this.yubor({ t: 'jism', ...this._korinish(j) }); return j }
  _yoq(j, sabab) { if (this.jism.delete(j.n)) this.yubor({ t: 'ketdi', n: j.n, sabab, x: j.x, z: j.z }) }
  _kuch(o, tur, ms, hozir, orqa = false) { o[tur] = hozir + ms; o.orqa = tur === 'nitro' ? orqa : o.orqa; this.yubor({ t: 'kuch', id: o.id, tur, gacha: o[tur], orqa }) }
  _shield(o, _, hozir) { this._kuch(o, 'shield', MUDDAT.shield, hozir) }
  _nitro(o, orqa, hozir) { this._kuch(o, 'nitro', orqa ? MUDDAT.tormoz : MUDDAT.nitro, hozir, orqa) }
  _magnit(o, _, hozir) { this._kuch(o, 'magnit', MUDDAT.magnit, hozir) }
  _repair(o) { o.jon = JON; this.yubor({ t: 'tuzaldi', id: o.id }) }
  _bolt(o, orqa, hozir, nish) { for (let k = 0; k < 3; k++) this.navbat.push({ id: o.id, orqa, nish, vaqt: hozir + k * 170 }) }
  _shunt(o, orqa, hozir, nish) {
    const d = cheg(o.j.d, -DEVOR + 1.2, DEVOR - 1.2);
    if (orqa) { const n = nuqta(o.j.s - 6, d); this._qoy({ tur: 'shunt', ega: o.id, x: n.x, z: n.z, yurar: false, tayyor: hozir + 200, ozi: hozir + 1500, tugash: hozir + 15e3 }) }
    else { const s = o.j.s + 4.5, n = nuqta(s, d), v = Math.max(o.j.v + 32, 62); this._qoy({ tur: 'shunt', ega: o.id, x: n.x, z: n.z, s, d, v, vx: Math.cos(n.yaw) * v, vz: -Math.sin(n.yaw) * v, yurar: true, nish: nish ?? this._oldingi(o.id, s, 260)?.id ?? null, tugash: hozir + 8000 }) }
  }
  _mine(o, orqa, hozir, nish) {// oddiy holatda orqaga tushadi, oldinga otilsa havodan 0,5 s da yetib boradi
    // Nishon bo‘lsa mina uning yetib boradigan joyiga tushadi: tezligini yoki qatorini o‘zgartirsa qochib qoladi.
    let s = o.j.s + (orqa ? -5.5 : 24 + o.j.v * 0.9), d = o.j.d; const N = this._nishon(o, nish, 'mine', orqa, hozir, 1.25);
    if (N) { const j = N.j, y = this.oy.get(nish).y, T = MINA_UCHISH / 1000; s = j.s + (j.vx * y.tx + j.vz * y.tz) * T; d = j.d + (j.vx * y.nx + j.vz * y.nz) * T }
    const n = nuqta(s, cheg(d, -DEVOR + 1.2, DEVOR - 1.2)), men = [...this.jism.values()].filter(j => j.tur === 'mine' && j.ega === o.id); if (men.length >= 6) this._yoq(men[0], 'muddat');
    this._qoy({ tur: 'mine', ega: o.id, x: n.x, z: n.z, yurar: false, dan: orqa ? undefined : { x: o.j.x, z: o.j.z }, tayyor: hozir + (orqa ? 200 : MINA_UCHISH), ozi: hozir + 1500, tugash: hozir + 60e3 });
  }
  _shock(o, _, hozir) {
    // Birinchi ketayotganning oldiga uchta maydon. Otgan odamning o‘zi birinchi bo‘lsa ham oldiga tushadi va o‘ziga ham tegadi (ozi), faqat uzoqroqqa: aylanib o‘tishga vaqti bo‘ladi.
    const b = [...this.oy.values()].filter(q => this._tirik(q)).sort((p, q) => q.bosib - p.bosib)[0], j = this._joy(b, hozir), yon = [4.2, 0, -4.2].sort(() => this.tas() - 0.5);
    yon.forEach((d, k) => { const n = nuqta(j.s + Math.max(22, j.v * (b === o ? 1.4 : 0.85)) + k * 15, d); this._qoy({ tur: 'shock', ega: o.id, x: n.x, z: n.z, yurar: false, tayyor: hozir + 350, ozi: hozir, tugash: hozir + 6000 }) });// har maydon bitta mashinani uradi va yo‘qoladi
  }
  _barge(o, _, hozir) {
    this.yubor({ t: 'barge', id: o.id }); for (const j of [...this.jism.values()]) if (j.ega !== o.id && j.tur !== 'shock' && UZOQ(j.x - o.j.x, j.z - o.j.z) < BARGE) this._yoq(j, 'otildi');
    for (const q of this.oy.values()) { if (q === o || !this._tirik(q)) continue; const j = this._joy(q, hozir), dx = j.x - o.j.x, dz = j.z - o.j.z, l = UZOQ(dx, dz) || 1; if (l < BARGE) this._zarba(q, 'barge', o.id, hozir, dx / l, dz / l) }
  }
  // Trassa bo‘ylab s nuqtadan oldindagi eng yaqin raqib.
  _oldingi(ega, s, m) { let y = null, yd = m; for (const q of this.oy.values()) { if (q.id === ega || !this._tirik(q)) continue; const d = oldinda(q.y.s, s); if (d > 2 && d < yd) { yd = d; y = q } } return y }
  _otBolt({ id, orqa, nish }, hozir) {
    const o = this.oy.get(id); if (!this._tirik(o)) return; o.j = this._joy(o, hozir); const { x, z, yaw, v } = o.j, yo = yaw + (orqa ? Math.PI : 0), tez = orqa ? 65 : v + 95; let a = yo, eng = 0.13;
    // Ozgina mo‘ljallash: o‘q yo‘nalishiga yaqin raqib yoki snaryad bo‘lsa, uchrashadigan joyiga qarab otiladi.
    const N = this._nishon(o, nish, 'bolt', orqa, hozir, 1.6); if (N) eng = 0.9;// belgilangan raqib bo‘lsa, faqat unga
    const nishon = N ? [N.j] : [...[...this.oy.values()].filter(q => q !== o && this._tirik(q)).map(q => this._joy(q, hozir)), ...[...this.jism.values()].filter(j => j.tur !== 'bolt' && j.tur !== 'shock' && (j.ega !== id || !j.yurar))];
    for (const q of nishon) { const l = UZOQ(q.x - x, q.z - z); if (l > 120 || l < 3) continue; const T = l / Math.max(20, tez - ((q.vx || 0) * (q.x - x) + (q.vz || 0) * (q.z - z)) / l), b = Math.atan2(-(q.z + (q.vz || 0) * T - z), q.x + (q.vx || 0) * T - x), f = Math.abs(Math.atan2(Math.sin(b - yo), Math.cos(b - yo))); if (f < eng) { eng = f; a = b } }
    const c = Math.cos(a), s = -Math.sin(a); this._qoy({ tur: 'bolt', ega: id, x: x + c * 3, z: z + s * 3, vx: c * tez, vz: s * tez, yurar: true, tugash: hozir + 1600 });
  }

  // ---------- Zarba va jon ----------
  _zarba(o, tur, ega, hozir, nx = 0, nz = 0) {
    if (hozir < o.shield || hozir < o.himoya) return this.yubor({ t: 'tosdi', id: o.id, ega, tur });
    if (tur === 'shunt' || tur === 'mine') o.dam = hozir + MUDDAT.dam; o.jon = Math.max(0, o.jon - QUROL[tur].zarar);
    if (o.jon > 0) return this.yubor({ t: 'zarba', id: o.id, ega, tur, jon: o.jon, nx, nz });
    o.olik = hozir + MUDDAT.olik; o.nitro = o.magnit = 0; this.navbat = this.navbat.filter(q => q.id !== o.id); this.yubor({ t: 'portladi', id: o.id, ega, tur, gacha: o.olik });
  }
  // Devorga qattiq urilish ham jonni oladi, lekin o‘zi hech qachon portlatmaydi.
  devor(id, v, hozir) {
    const o = this.oy.get(id); if (!this._tirik(o) || !devorZarari(v) || hozir - o.oxDevor < 1000 || hozir < o.shield || hozir < o.himoya || hozir < o.dam) return;
    o.oxDevor = hozir; const j = Math.max(Math.min(o.jon, 15), o.jon - devorZarari(v)); if (j < o.jon) { o.jon = Math.round(j); this.yubor({ t: 'jon', id, jon: o.jon }) }
  }

  // ---------- Vaqt ----------
  qadam(hozir) {
    const dt = cheg((hozir - this.oxir) / 1000, 0, 0.1); this.oxir = hozir;
    this.buyum.forEach((q, b) => { if (!q.tur && hozir >= q.qayt) { q.tur = this._tur(b); this.yubor({ t: 'buyum', b, tur: q.tur }) } });
    for (const o of this.oy.values()) {
      if (o.olik && hozir >= o.olik) { o.olik = 0; o.jon = JON; o.himoya = hozir + MUDDAT.himoya; o.j = null; this.yubor({ t: 'tirildi', id: o.id, himoya: o.himoya }) }
      if (!o.h) continue; const j = this._joy(o, hozir); o.j0 = o.j && o.sj === o.h.sakrash ? o.j : j; o.j = j; o.sj = o.h.sakrash;
    }
    const otiladi = this.navbat.filter(q => q.vaqt <= hozir); this.navbat = this.navbat.filter(q => q.vaqt > hozir); for (const q of otiladi) this._otBolt(q, hozir);
    for (const j of [...this.jism.values()]) if (this.jism.has(j.n)) { if (hozir >= j.tugash) this._yoq(j, 'muddat'); else this._yurit(j, dt, hozir) }
  }
  _yurit(j, dt, hozir) {
    const p = { x: j.x, z: j.z };
    if (j.yurar && j.tur === 'shunt') {
      let q = j.nish == null ? null : this.oy.get(j.nish); if (!this._tirik(q)) q = j.otdi ? null : this._oldingi(j.ega, j.s, 150); j.nish = q?.id ?? null;
      // Nishon tomonga yonga siljishi cheklangan: oxirgi paytda keskin burilib qochsa bo‘ladi.
      if (q) { const f = oldinda(q.j.s, j.s); if (f < -4) { j.nish = null; j.otdi = true; j.tugash = Math.min(j.tugash, hozir + 900) } else { if (f < 90) j.d += cheg(q.j.d - j.d, -10 * dt, 10 * dt); j.v = Math.min(105, Math.max(j.v, Math.min(j.v + 25 * dt, q.j.v + 26))) } }
      j.s += j.v * dt; const n = nuqta(j.s, j.d); if (dt > 0) { j.vx = (n.x - p.x) / dt; j.vz = (n.z - p.z) / dt } j.x = n.x; j.z = n.z;
    } else if (j.yurar) { j.x += j.vx * dt; j.z += j.vz * dt; if (Math.abs(yaqin(j.x, j.z).d) > DEVOR + 0.4) return this._yoq(j, 'devor') }
    if (hozir < j.tayyor) return;
    // Snaryad snaryadga: o‘q mina va Shunt’ni, Shunt esa minani va to‘siqni yo‘q qiladi.
    if (j.yurar) for (const q of [...this.jism.values()]) if (q !== j && q.ega !== j.ega && q.tur !== 'bolt' && q.tur !== 'shock' && kesma(p, j, q.x, q.z) < 2.3) { this._yoq(q, 'otildi'); return this._yoq(j, 'otildi') }
    for (const o of this.oy.values()) {
      if (!this._tirik(o) || hozir < o.dam || (o.id === j.ega && !(hozir > j.ozi)) || !tegdi(o, p, j, RADIUS[j.tur])) continue;
      const v = UZOQ(j.vx || 0, j.vz || 0); this._yoq(j, 'tegdi'); return this._zarba(o, j.tur, j.ega, hozir, v ? j.vx / v : 0, v ? j.vz / v : 0);
    }
  }
  paket(hozir) { const q = [...this.jism.values()].filter(j => j.yurar); return q.length ? yozJism(q, hozir) : null }
}
