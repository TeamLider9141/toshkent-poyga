// Brauzersiz va kutmasdan poyga: serverdagi hisob (holat, aylana, marra) shu yerda sun’iy vaqtda takrorlanadi. bot.test.mjs va bot-tahlil.mjs ishlatadi.
import { Jang } from '../jang.js'; import { Botlar } from '../bot.js'; import { UZUNLIK, yolTanla, yaqin, startJoy } from '../umumiy/yol.js'; import { oqi, HZ } from '../umumiy/tarmoq.js';
export const urug = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };// takrorlanadigan tasodif
// oy: [{ mashina, daraja }] startdagi tartibda. Natija: har bot uchun vaqt, aylanalar, o‘rinlar va aslaha hisobi, cpu: har tikdagi vaqt, ms.
export function poyga({ zona, oy, aylana = 2, tas = urug(1), eng = 400, aslaha = true }) {
  yolTanla(zona); let t = 0; const B = [], cpu = [], start = 1000;
  const O = oy.map((o, id) => { const s = startJoy(id).s; return { id, ...o, s: (s + UZUNLIK) % UZUNLIK, i: -1, bosib: s, n: 0, oxT: start, vaqt: null, aylanalar: [], tegdi: {}, yedi: {}, oldi: 0, portladi: 0, quvib: 0, orin: id } });
  const jang = new Jang(O, { hozir: 0, tas, yubor: (m, id) => { if (id != null) return; B[0]?.xabar(m); if (m.t === 'zarba' || m.t === 'portladi') { O[m.id].yedi[m.tur] = (O[m.id].yedi[m.tur] || 0) + 1; if (m.ega !== m.id) O[m.ega].tegdi[m.tur] = (O[m.ega].tegdi[m.tur] || 0) + 1; if (m.t === 'portladi') O[m.id].portladi++ } if (m.t === 'oldi') O[m.id].oldi++ } });
  B[0] = new Botlar(jang, O.map((o, joy) => ({ id: o.id, mashina: o.mashina, joy, daraja: o.daraja })), { start, tas });
  if (!aslaha) for (const b of jang.buyum) { b.tur = null; b.qayt = Infinity }
  const miya = new Map(B[0].b);
  while (t < eng * 1000 && O.some(o => o.vaqt == null)) {
    t += 1000 / HZ; const c = performance.now();
    B[0].yur(t, [], (id, b) => {
      const o = O[id], h = oqi(new DataView(b), 1), y = yaqin(h.x, h.z, o.i), ds = ((y.s - o.s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; o.s = y.s; o.i = y.i; o.bosib += ds; o.d = y.d; o.h = h; if (o.vaqt != null) return;
      jang.harakat(id, h, o.bosib, t); if (o.bosib >= UZUNLIK * (o.n + 1)) { o.n++; o.aylanalar.push((h.t - o.oxT) / 1000); o.oxT = h.t; if (o.n >= aylana) { o.vaqt = (h.t - start) / 1000; jang.tugat(id) } }
    });
    jang.qadam(t); cpu.push(performance.now() - c);
    if (cpu.length % HZ === 0) { const q = [...O].sort((a, b) => (a.vaqt ?? 1e9) - (b.vaqt ?? 1e9) || b.bosib - a.bosib); q.forEach((o, i) => { if (t > start + 5000 && o.vaqt == null && o.orin !== i) o.quvib += Math.abs(o.orin - i); o.orin = i }) }
  }
  for (const o of O) o.hisob = miya.get(o.id).hisob; return { O, cpu, T: t / 1000, B: B[0], miya };
}
