// Aslahalar: sonlari, yo‘ldagi joylari va mashinaga ta’siri. Server, brauzer va sinovlar shu bitta faylni ishlatadi.
// Kim nimani oldi, nima kimga tegdi, qancha jon qoldi: buni server hal qiladi (jang.js). Bu yerda faqat qoidalar.
import { N, H, K, UZUNLIK, nuqta, yaqin, yolKuzat } from './yol.js'; import { SHINA } from './mashinalar.js';

export const SUMKA = 3, JON = 100;// bir vaqtda nechta aslaha saqlanadi, to‘la jon
// zarar: tegganda ketadigan jon. vazn: yo‘lda qanchalik tez-tez chiqadi.
export const QUROL = {
  shunt: { nom: 'Shunt', izoh: 'Oldindagi raqibni o‘zi topib uradi. Orqaga: yo‘lda to‘siq bo‘ladi', rang: '#ff2d8a', zarar: 35, vazn: 1 },
  bolt: { nom: 'Bolt', izoh: 'Ketma-ket 3 ta tez o‘q. Mina va Shunt’ni ham yo‘q qiladi', rang: '#b65cff', zarar: 9, vazn: 1.2 },
  shock: { nom: 'Shock', izoh: 'Birinchi ketayotganning oldiga chaqmoq tashlaydi. O‘zingizga ham tegadi', rang: '#45d3ff', zarar: 16, vazn: 0.6 },
  barge: { nom: 'Barge', izoh: 'Yoningizdagilarni to‘lqin bilan itarib yuboradi', rang: '#3f7dff', zarar: 12, vazn: 0.9 },
  mine: { nom: 'Mine', izoh: 'Orqangizga mina qo‘yadi. Oldinga ham otsa bo‘ladi', rang: '#ff4133', zarar: 30, vazn: 1 },
  shield: { nom: 'Shield', izoh: 'Bir necha soniya hech narsa tegmaydi', rang: '#f1f4ff', zarar: 0, vazn: 1 },
  nitro: { nom: 'Nitro', izoh: 'Keskin tezlanish. Orqaga: keskin tormoz', rang: '#3ede72', zarar: 0, vazn: 1.3 },
  repair: { nom: 'Repair', izoh: 'Jonni to‘liq tiklaydi', rang: '#ffe03a', zarar: 0, vazn: 0.7 },
  magnit: { nom: 'Magnit', izoh: 'Burilishda yo‘lga yopishadi va o‘zi sekinlaydi. Rul sizda qoladi', rang: '#ff962b', zarar: 0, vazn: 1.1 },
};
export const TURLAR = Object.keys(QUROL);
// Hammasi ms. himoya: portlab qaytgandan keyin tegmaslik vaqti, dam: kuchli zarbadan keyingi nafas.
export const MUDDAT = { shield: 5000, nitro: 2400, tormoz: 1100, magnit: 7000, olik: 2600, himoya: 2200, dam: 1100, buyum: 6000 };

// Yo‘ldagi qatorlar: hammasi to‘g‘ri joyda, har qatorda uchta. Haydovchi qaysi biriga yurishni tanlaydi.
// Har zonada 12 qator: brauzer belgilarni bir marta yaratib, zona almashganda faqat ko‘chiradi.
const QATOR = {
  shahar: [130, 270, 420, 540, 655, 790, 940, 1070, 1225, 1370, 1525, 1790],
  chimyon: [105, 215, 330, 565, 790, 1035, 1110, 1225, 1445, 1590, 1730, 1858],
  samarqand: [110, 220, 320, 425, 550, 660, 802, 940, 1082, 1205, 1373, 1520],
  qizilqum: [90, 185, 310, 473, 625, 795, 955, 1125, 1375, 1505, 1780, 1860],
  tungi: [120, 235, 387, 485, 602, 740, 940, 1064, 1163, 1265, 1483, 1609],
}, YON = [4.3, 0, -4.3];
// Oldida o‘tkir burilish bor qatorlarda Magnit ko‘proq chiqadi.
const otkir = s => { let k = 0; for (let q = 20; q < 150; q += H) k = Math.max(k, Math.abs(K[Math.floor(((s + q) % UZUNLIK) / H) % N])); return k > 0.025 };
export let BUYUMLAR; const buyumlar = {};
yolKuzat(id => { BUYUMLAR = buyumlar[id] ??= QATOR[id].flatMap((s, q) => YON.map(d => ({ ...nuqta(s, d), s, d, q, burilish: otkir(s) }))) });
export function turTanla(b, tas, band = []) {
  const v = TURLAR.map(t => band.includes(t) ? 0 : QUROL[t].vazn * (t === 'magnit' && b.burilish ? 2.5 : 1)); let r = tas() * v.reduce((a, c) => a + c, 0);
  for (let i = 0; i < v.length; i++) if (v[i] && (r -= v[i]) <= 0) return TURLAR[i]; return 'nitro';
}

// Zarba mashinaga nima qiladi. tez: tezlikning qolgan qismi, itar: turtki m/s, bur: aylanib ketish rad/s, karaxt: boshqaruvsiz vaqt, s.
export const TASIR = {
  shunt: { tez: 0.65, itar: 2, bur: 1.6, karaxt: 0.4 },
  mine: { tez: 0.65, itar: 2, bur: 1.6, karaxt: 0.4 },
  bolt: { tez: 0.86, itar: 0, bur: 0.5, karaxt: 0 },
  shock: { tez: 0.5, itar: 0, bur: 1.2, karaxt: 0.25 },
  barge: { tez: 0.96, itar: 9, bur: 0.8, karaxt: 0.15 },
};
// nx, nz: zarba yo‘nalishi (dunyo o‘qlarida), ish: qaysi tomonga aylanadi (1 yoki -1).
export function tasir(m, tur, nx = 0, nz = 0, ish = 1) {
  const T = TASIR[tur]; if (!T) return;
  for (let g = 0; g < 4; g++) m.w[g] *= T.tez;
  m.dunyoTezlik(m.vx * T.tez + nx * T.itar, m.vz * T.tez + nz * T.itar); m.r += ish * T.bur; m.karaxt = Math.max(m.karaxt, T.karaxt);
}
// Devorga urilish qancha jon oladi. v: devorga tik yo‘nalgan tezlik, m/s. Yengil tegish bepul, eng qattig‘i ham 5 dan oshmaydi.
export const devorZarari = v => v > 14 ? Math.min(5, (v - 14) * 0.3) : 0;
// Portlagandan keyin qaysi tezlikda qaytadi, m/s. Qoida hammaga bitta: oldingi tezligining 70%, 54 dan 150 km/soatgacha.
// Oldinda burilish bo‘lsa, unga sig‘adigan tezlik beriladi, aks holda qaytgan zahoti devorga uchardi. s: yo‘ldagi joyi.
export function qaytishTezligi(oldingi, s) {
  let v = Math.max(15, Math.min(42, oldingi * 0.7)); for (let q = 0; q < 90; q += H) v = Math.min(v, Math.sqrt(8 / Math.max(Math.abs(K[Math.floor(((s + q) % UZUNLIK) / H) % N]), 1e-4) + 2 * 7 * q)); return v;
}

// Nitro kuchi, m/s². Orqaga ishlatilsa manfiy: havo tormozi.
export const NITRO = 10, TORMOZ = -20;

// Magnit yordami: ushlashni fizika oshiradi (Mashina.magnit), bu yerda esa haydovchiga yordam. Faqat burilishda ishlaydi:
// tezlik oshsa sekinlatadi, rul qo‘yib yuborilsa mashinani o‘z qatorida olib o‘tadi. To‘g‘ri yo‘lda rulga umuman tegmaydi,
// burilishda ham o‘yinchining ruli ustun: teskari tomonga bursa, yordam butunlay chekinadi.
// qolgan: Magnit tugashigacha soniya. Oxirida oddiy shinaga mos tezlikkacha tushiradi, aks holda burilish o‘rtasida uchib ketardi.
const egri = s => Math.abs(K[Math.floor(((s + UZUNLIK) % UZUNLIK) / H) % N]);
export function magnitYordam(m, k, qolgan) {
  const y = m._y ?? yaqin(m.x, m.z), v = m.tezlik; if (m.orqaga || m.u < 5 || Math.cos(m.yaw) * y.tx - Math.sin(m.yaw) * y.tz < 0.3) return k;
  const yop = 1 + SHINA.magnit * Math.min(1, Math.max(0, (qolgan - 0.4) / 0.8)), g = 9.81 * m.p.mu * yop * 0.86; let eng = 95, e = 0;
  for (let q = 0; q < 24 + v * v / 26; q += H) { const c = egri(y.s + q); eng = Math.min(eng, Math.sqrt(g / Math.max(c, 1e-4) + 2 * 11 * Math.max(0, q - 3))); if (q < 4 + v * 0.45) e = Math.max(e, c) }
  const ort = v - eng, kuch = Math.min(1, m.magnit * 1.5) * Math.min(1, Math.max(0, (e - 0.004) / 0.006)), oz = k.rul || 0; let rul = oz;
  if (kuch) {
    const n = nuqta(y.s + 5 + v * 0.42, Math.max(-6, Math.min(6, y.d))); let f = Math.atan2(-(n.z - m.z), n.x - m.x) - m.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); const yo = Math.max(-1, Math.min(1, f * 4.5));
    rul = oz * yo < 0 ? oz : Math.max(-1, Math.min(1, oz + yo * kuch * (1 - Math.abs(oz) * 0.6)));
  }
  return { ...k, rul, gaz: ort > 0 ? 0 : k.gaz, tormoz: Math.max(k.tormoz || 0, ort > 0.8 ? Math.min(1, ort * 0.3) : 0) };
}
// Orqaga ham ishlaydigan aslahalar. Qolganlarida ↓ aslahani tashlab yuboradi: sumkada joy bo‘shaydi.
export const ORQALI = new Set(['shunt', 'bolt', 'mine', 'nitro']);
