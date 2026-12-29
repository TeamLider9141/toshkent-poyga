// Poyga yozuvi: tahlil uchun har mashinaning har holati (sekundiga 30 marta) va hamma aslaha voqealari.
// Faqat YOZUV=papka berilganda ishlaydi, fayl shu kompyuterda qoladi. O‘yinchining ismi yozilmaydi, faqat raqami.
// Fayl: { zona, klass, daraja, aylana, ushlash, magnit (o‘sha paytdagi fizika), oy: [{ id, bot, mashina, joy }], ustun, h: { id: [qator, ...] }, v: [[t, kimga, xabar], ...], natija }. t: startdan beri ms.
import { USHLASH, SHINA } from './umumiy/mashinalar.js'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const USTUN = ['t', 's', 'd', 'bosib', 'v', 'yaw', 'r', 'rul', 'bay', 'uz', 'x', 'z', 'sakrash'], ENG_KOP = 300e3, y = (x, k) => Math.round(x * k) / k;
export class Yozuv {
  constructor(papka, X, oy) { this.papka = papka; this.start = X.start; this.n = 0; this.q = { zona: X.zona, klass: X.klass, daraja: X.daraja, aylana: X.aylana, ushlash: USHLASH, magnit: SHINA.magnit, oy: oy.map((o, joy) => ({ id: o.id, bot: !!o.bot, mashina: o.mashina, joy })), ustun: USTUN, h: Object.fromEntries(oy.map(o => [o.id, []])), v: [] } }
  holat(id, h, s, d, bosib) { if (this.n++ < ENG_KOP) this.q.h[id]?.push([y(h.t - this.start, 1), y(s, 100), y(d, 100), y(bosib, 100), y(Math.hypot(h.vx, h.vz), 100), y(h.yaw, 1000), y(h.r, 1000), y(h.rul, 1000), h.bay, h.uz, y(h.x, 100), y(h.z, 100), h.sakrash]) }
  voqea(hozir, m, id) { if (this.n++ < ENG_KOP) this.q.v.push([y(hozir - this.start, 1), id ?? null, m.q ? { ...m, q: [...m.q] } : m]) }
  tugat(natija) {
    this.q.natija = natija.map(({ id, vaqt, eng, bosib }) => ({ id, vaqt, eng, bosib })); const f = path.join(this.papka, `${new Date().toISOString().replace(/[:.]/g, '-')}-${this.q.zona}-${this.q.klass}.json.gz`);
    fs.mkdir(this.papka, { recursive: true }, e => e ? console.error('yozuv:', e.message) : zlib.gzip(JSON.stringify(this.q), (e, b) => e ? console.error('yozuv:', e.message) : fs.writeFile(f, b, e => console.log(e ? `yozuv: ${e.message}` : `yozuv saqlandi: ${f}`))));
  }
}
