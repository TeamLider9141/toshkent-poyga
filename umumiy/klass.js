// Klasslar: qaysi mashina qaysi klassda, klass almashganda kimga qaysi mashina beriladi va mashinaning o‘lchangan ko‘rsatkichlari.
import { MASHINALAR, KLASSLAR } from './mashinalar.js'; import { Mashina } from './fizika.js';
export const klassmi = k => typeof k === 'string' && KLASSLAR.includes(k);
export const klassMashinalari = k => Object.keys(MASHINALAR).filter(t => MASHINALAR[t].klass === k);
// Boshqa klassga o‘tganda ro‘yxatdagi o‘rni saqlanadi: xonadagilar hammasi bitta mashinaga tushib qolmaydi.
export function mosMashina(klass, tur) {
  if (MASHINALAR[tur]?.klass === klass) return tur; const r = klassMashinalari(klass), i = MASHINALAR[tur] ? klassMashinalari(MASHINALAR[tur].klass).indexOf(tur) : 0; return r[i % r.length];
}
// O‘yinchini xona klassiga o‘tkazadi. O‘sha klassda avval tanlagani bo‘lsa, o‘shanisi qaytadi. Mashinasi almashsa true.
export function klassga(o, klass) {
  if (MASHINALAR[o.mashina].klass === klass) return false; (o.tanlov ??= {})[MASHINALAR[o.mashina].klass] = { mashina: o.mashina, gt: o.gt };
  Object.assign(o, o.tanlov[klass] ?? { mashina: mosMashina(klass, o.mashina), gt: false }); return true;
}
// Ko‘rsatkichlar o‘yindagi fizikaning o‘zida o‘lchanadi: eng yuqori tezlik (km/soat), 0-100 (s) va burilishda ushlashi (g).
const ol = new Map();
export function korsatkich(tur) {
  if (ol.has(tur)) return ol.get(tur); const h = 1 / 60, m = new Mashina(tur); let yuz = 0; for (let t = 0; t < 34; t += h) { m.kadr({ gaz: 1 }, h); if (!yuz && m.tezlik > 100 / 3.6) yuz = t }
  const b = new Mashina(tur); b.boshla(100 / 3.6); let g = 0, n = 0; for (let t = 0; t < 1.6; t += h) { b.kadr({ gaz: .5, rul: 1 }, h); if (t > .9) { g += Math.abs(b.r) * b.tezlik / 9.81; n++ } } g /= n;
  const q = { tezlik: m.tezlik * 3.6, yuz, ushlash: g }; ol.set(tur, q); return q;
}
