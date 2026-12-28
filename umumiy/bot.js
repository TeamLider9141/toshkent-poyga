// Botlar haqida brauzer ham, server ham biladigan narsalar: darajalar, ismlar, rang va mashina tanlash. Miyasi: bot.js.
import { MASHINALAR, RANGLAR } from './mashinalar.js';

export const DARAJALAR = { oson: 'Oson', orta: 'O‘rta', qiyin: 'Qiyin', usta: 'Usta' }, ASOSIY_DARAJA = 'orta';
export const ISMLAR = ['Temur', 'Jasur', 'Malika', 'Sardor', 'Bobur', 'Nodira', 'Otabek', 'Dilshod', 'Kamola', 'Shohruh', 'Zafar', 'Lola', 'Ulug‘bek', 'Rustam', 'Sevara', 'Farhod'];

const aralash = (q, tas) => { q = [...q]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(tas() * (i + 1)); [q[i], q[j]] = [q[j], q[i]] } return q };
const rgb = r => [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16));
export const rangFarq = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(...p.map((v, i) => v - q[i])) };
// Ro‘yxatda bir-biriga o‘xshash ranglar ham bor. Bot band ranglardan eng uzog‘ini oladi: xaritada adashtirilmaydi.
// To‘q ko‘k oyna rangi ham band hisoblanadi: qora rang ro‘yxat va xaritada ko‘rinmay qolardi.
const OYNA = '#101c32';
export const botRangi = band => RANGLAR.filter(r => !band.includes(r)).map(r => [r, Math.min(...[OYNA, ...band].map(b => rangFarq(r, b)))]).sort((a, b) => b[1] - a[1])[0][0];

// Xonadagi botlarni hozirgi holatga moslaydi: ismi va rangi odamnikidan farqli (odam tanlasa, bot bo‘shatadi), mashinasi xona klassidan (u yo‘q bo‘lsa, xona egasining klassidan).
export function botMosla(X, tas = Math.random) {
  const botlar = X.oy.filter(o => o.bot); if (!botlar.length) return;
  const klass = X.klass && Object.values(MASHINALAR).some(p => p.klass === X.klass) ? X.klass : MASHINALAR[X.oy.find(o => o.id === X.bosh)?.mashina]?.klass, mos = Object.keys(MASHINALAR).filter(k => MASHINALAR[k].klass === klass), odam = new Set(X.oy.filter(o => !o.bot).map(o => o.ism));
  for (const b of botlar) {
    if (!b.rang || X.oy.some(o => o !== b && o.rang === b.rang)) { b.rang = null; b.rang = botRangi(X.oy.map(o => o.rang).filter(Boolean)) }
    if (!b.ism || odam.has(b.ism)) b.ism = aralash(ISMLAR, tas).find(i => !X.oy.some(o => o.ism === i));
    if (mos.length && !mos.includes(b.mashina)) { const soni = k => botlar.filter(q => q.mashina === k).length; b.mashina = aralash(mos, tas).sort((p, q) => soni(p) - soni(q))[0] }// bir xil mashina iloji boricha kam takrorlansin
  }
}
