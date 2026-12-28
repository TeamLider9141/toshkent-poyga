// Botlar tahlili, brauzersiz: node sinov/bot-tahlil.mjs. Bir daqiqacha ishlaydi va natijani sinov/bot-tahlil.md ga yozadi.
import fs from 'node:fs'; import { poyga, urug } from './bot-poyga.mjs'; import { chiziq, MIYA } from '../bot.js'; import { DARAJALAR } from '../umumiy/bot.js'; import { ZONALAR } from '../umumiy/zonalar.js'; import { MASHINALAR, KLASSLAR } from '../umumiy/mashinalar.js'; import { Mashina } from '../umumiy/fizika.js';
import { YOL, N, H, K, X, Z, TX, TZ, UZUNLIK, yolTanla, nuqta, yaqin } from '../umumiy/yol.js';
const D = Object.keys(DARAJALAR), T0 = performance.now(), orta = q => q.reduce((a, b) => a + b, 0) / (q.length || 1), jami = q => Object.values(q).reduce((a, b) => a + b, 0), med = q => [...q].sort((a, b) => a - b)[q.length >> 1];
const M = KLASSLAR.map(k => Object.keys(MASHINALAR).find(m => MASHINALAR[m].klass === k)).filter(Boolean);// har klassdan bittadan

// Bu haqiqiy odam emas, sodda model. Yozuvlarda haqiqiy o‘yinchi undan ancha tez yurgan, shuning uchun daraja sozlashda bunga tayanib bo‘lmaydi.
// Asosi sinov/klaviatura.mjs dagi haydovchi (rulni faqat to‘liq bosadi yoki qo‘yib yuboradi, qarori kechikadi), lekin yo‘l o‘rtasidan emas, chiziq bo‘ylab yuradi.
function odam(tur, ulush, ch, kechik = .15) {
  const kuch = ulush * 9.81 * MASHINALAR[tur].mu;
  const L = chiziq().map(d => d * ch), mod = i => ((i % N) + N) % N, LX = L.map((d, i) => X[i] + TZ[i] * d), LZ = L.map((d, i) => Z[i] - TX[i] * d);
  const E = L.map((_, i) => { const a = mod(i - 3), c = mod(i + 3), ux = LX[i] - LX[a], uz = LZ[i] - LZ[a], wx = LX[c] - LX[i], wz = LZ[c] - LZ[i]; return Math.abs(Math.atan2(ux * wz - uz * wx, ux * wx + uz * wz)) * 2 / (Math.hypot(ux, uz) + Math.hypot(wx, wz)) });
  const b = nuqta(-20), m = new Mashina(tur, YOL), nav = [], l = []; m.qoy(b.x, b.z, b.yaw); let t = 0, yol = -20, s = UZUNLIK - 20;
  while (l.length < 3 && t < 330) {
    const v = m.tezlik, y = yaqin(m.x, m.z, m._y?.i ?? -1), k = mod(Math.round((y.s + 6 + v * .42) / H)); let f = Math.atan2(-(LZ[k] - m.z), LX[k] - m.x) - m.yaw, c = 90; f = Math.atan2(Math.sin(f), Math.cos(f));
    for (let q = 0; q < 150; q += 4) c = Math.min(c, Math.sqrt(kuch / Math.max(E[mod(Math.floor((y.s + q) / H))], 1e-4) + 1.7 * kuch * Math.max(0, q - 6)));
    nav.push({ rul: f > .05 ? 1 : f < -.05 ? -1 : 0, gaz: v < c - .5 ? 1 : 0, tormoz: v > c + 1.5 ? 1 : 0 }); m.kadr(nav.length > kechik * 60 ? nav.shift() : {}, 1 / 60); t += 1 / 60; const ds = ((y.s - s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; s = y.s; yol += ds; if (yol >= UZUNLIK * l.length) l.push(t);
  }
  return l[2] - l[1];
}
const HUJUM = ['shunt', 'bolt', 'mine', 'shock', 'barge'], sat = [], qur = {}, yon = [], aral = [], cpu = [];
for (const zona in ZONALAR) {
  yolTanla(zona); yon.push(`| ${ZONALAR[zona].nom ?? zona} | ${[[.6, .3], [.75, .6], [.87, .9]].map(([k, c]) => orta(M.map(m => odam(m, k, c))).toFixed(1)).join(' | ')} | ${D.map(d => { const o = M.map(m => poyga({ zona, oy: [{ mashina: m, daraja: d }], aylana: 3, aslaha: false, tas: urug(9) }).O[0]); return orta(o.flatMap(q => q.aylanalar.slice(1))).toFixed(1) }).join(' | ')} |`);
  for (const d of D) {
    const O = []; for (const [u, m] of M.entries()) { const p = poyga({ zona, aylana: 2, tas: urug(u * 17 + 3), oy: Array.from({ length: 8 }, () => ({ mashina: m, daraja: d })) }); O.push(...p.O); cpu.push(...p.cpu) }
    const a = O.flatMap(o => o.aylanalar.slice(1)), n = O.length * 2, h = k => O.reduce((s, o) => s + o.hisob[k], 0), Q = qur[d] ??= {}; for (const o of O) { for (const t in o.hisob.otdi) (Q[t] ??= [0, 0])[0] += o.hisob.otdi[t]; for (const t in o.tegdi) (Q[t] ??= [0, 0])[1] += o.tegdi[t] }
    const ot = O.reduce((s, o) => s + HUJUM.reduce((x, t) => x + (o.hisob.otdi[t] || 0), 0), 0), teg = O.reduce((s, o) => s + jami(o.tegdi), 0);
    sat.push(`| ${ZONALAR[zona].nom ?? zona} | ${DARAJALAR[d]} | ${Math.min(...a).toFixed(1)} / ${med(a).toFixed(1)} / ${Math.max(...a).toFixed(1)} | ${O.filter(o => o.vaqt).length}/${O.length} | ${(h('devor') / n).toFixed(2)} | ${(h('qayt') / n).toFixed(2)} | ${(h('turt') / n).toFixed(1)} | ${(O.reduce((s, o) => s + jami(o.hisob.otdi), 0) / n).toFixed(1)} | ${(teg / ot).toFixed(2)} | ${(O.reduce((s, o) => s + o.portladi, 0) / n).toFixed(2)} | ${(O.reduce((s, o) => s + o.quvib, 0) / n).toFixed(1)} |`);
  }
  const j = {}; for (let u = 0; u < 8; u++) { const p = poyga({ zona, aylana: 2, tas: urug(u * 13 + 1), oy: Array.from({ length: 8 }, (_, i) => ({ mashina: M[u % M.length], daraja: D[(i + u) % 4] })) }); [...p.O].sort((a, b) => (a.vaqt ?? 1e9) - (b.vaqt ?? 1e9)).forEach((o, i) => (j[o.daraja] ??= []).push(i + 1)) }
  aral.push(`| ${ZONALAR[zona].nom ?? zona} | ${D.map(d => `${orta(j[d]).toFixed(1)} (${j[d].filter(o => o === 1).length} g‘alaba)`).join(' | ')} |`);
}
cpu.sort((a, b) => a - b); const nom = D.map(d => DARAJALAR[d]).join(' | '), chz = '|---'.repeat(D.length);
const md = `# Botlar tahlili

Buyruq: \`node sinov/bot-tahlil.mjs\`. Hamma son shu buyruqda qayta hisoblanadi. Mashinalar: ${M.map(m => MASHINALAR[m].nom).join(', ')} (har klassdan bittadan).

Botlar odam bilan bir xil fizikada yuradi: kuchi, ushlashi va tezligi oshirilmagan. Orqada qolgan o‘yinchini kutmaydi, oldinda ketganini sekinlatmaydi. Darajalar farqi: burilishda shinaning qancha qismini ishlatishi, qanchalik barvaqt tormozlashi, yo‘l chizig‘i, payqash vaqti, xatolari va aslaha ishlatishi.

| | ${nom} |
|---${chz}|
| burilishda ishlatadigan ushlash | ${D.map(d => Math.round(MIYA[d].jas * 100) + '%').join(' | ')} |
| payqash vaqti, s | ${D.map(d => MIYA[d].reak).join(' | ')} |
| burilishga ortiqcha tez kirish ehtimoli | ${D.map(d => +(MIYA[d].xato * 100).toFixed(1) + '%').join(' | ')} |
| aslaha haqida necha soniyada o‘ylaydi | ${D.map(d => MIYA[d].fikr).join(' | ')} |

## Yakka aylana va sodda klaviatura modeli, s

**Diqqat: “model” ustunlari haqiqiy odam emas.** Bu oddiy dastur: rul yo to‘liq bosiladi, yo qo‘yiladi, qaror 0,15 s kechikadi, Nitro va Magnit yo‘q. Haqiqiy yaxshi o‘yinchi undan tez. Yangi: ushlashning 60% i, deyarli yo‘l o‘rtasidan. O‘rtacha: 75%. Tez: 87%, eng tez chiziqqa yaqin. Bu jadvalda hamma yakka va aslahasiz yuradi.

| Zona | model: yangi | model: o‘rtacha | model: tez | ${D.map(d => 'bot: ' + DARAJALAR[d]).join(' | ')} |
|---|---|---|---${chz}|
${yon.join('\n')}

## Haqiqiy o‘yinchi yozuvlari (eski fizika, 28-dekabr)

Bu yozuvlar ushlash oshirilishidan va devor ishqalanishi tuzatilishidan oldin olingan, shuning uchun yuqoridagi va pastdagi sonlar bilan to‘g‘ridan-to‘g‘ri solishtirilmaydi. Tahlil: \`node sinov/yozuv-tahlil.mjs fayl.json.gz\`.

| Trassa | O‘yinchi aylanalari, s | Eng tez botning eng yaxshi aylanasi, s | O‘yinchi devorda, s |
|---|---|---|---|
| Qizilqum, A | 66.6, 54.4, 51.8 | 55.8 | 11 |
| Toshkent City, A | 68.7, 57.8, 52.8 | 65.5 | 12 |
| Chimyon, S | 49.5, 54.6, 53.9 | 65.6 | 24 |
| Toshkent, S | 66.9, 50.0, 56.6, 52.6, 50.5 | 58.2 | 26 |

O‘sha paytda devorga suyanib burilish toza haydashdan tez edi. Endi unday emas (sinov/fizika.test.mjs).

## Sakkizta bot birga

Vaqtlar: eng tez / o‘rtacha (mediana) / eng sekin aylana, birinchisi hisobga olinmagan. Devor, qaytish, to‘qnashuv, aslaha, portlash va o‘rin almashishi: bitta mashinaning bitta aylanasiga. To‘qnashuv fizika qadamlarida sanaladi, bitta turtishuv bir nechta bo‘lib chiqishi mumkin. Zarba/otish: hujum aslahasining bir otishiga to‘g‘ri kelgan zarbalar (Bolt 3 ta o‘q, Shock 3 ta maydon, shuning uchun 1 dan oshishi mumkin).

| Zona | Daraja | Aylana, s | Marraga yetdi | Devor | Trassaga qaytish | To‘qnashuv | Aslaha | Zarba/otish | Portlash | O‘rin almashishi |
|---|---|---|---|---|---|---|---|---|---|---|
${sat.join('\n')}

## Aslahalar: ishlatilgani va bir otishga zarba

| Aslaha | ${nom} |
|---${chz}|
${Object.keys({ ...qur.usta, ...qur.oson }).map(t => `| ${t} | ${D.map(d => { const [o, z] = qur[d][t] ?? [0, 0]; return HUJUM.includes(t) ? `${o} ta, ${(z / (o || 1)).toFixed(2)}` : `${o} ta` }).join(' | ')} |`).join('\n')}

## Aralash poyga: har darajadan 2 ta bot, 8 poyga, o‘rtacha o‘rin

Bir poygada hamma mashina bir xil, startdagi o‘rinlar almashib turadi.

| Zona | ${nom} |
|---${chz}|
${aral.join('\n')}

## Serverga yuki

8 bot, sekundiga 30 tik: o‘rtacha ${orta(cpu).toFixed(2)} ms, 99% i ${cpu[Math.floor(cpu.length * .99)].toFixed(2)} ms dan kam, eng ko‘pi ${cpu.at(-1).toFixed(1)} ms. Bitta tikka 33 ms bor. Aslahalar hakami ham shu ichida, tarmoqqa yuborish kirmaydi.
`;
fs.writeFileSync(new URL('bot-tahlil.md', import.meta.url), md); console.log(md); console.log(`${((performance.now() - T0) / 1000).toFixed(0)} s ishladi`);
