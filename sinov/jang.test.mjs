// Aslahalar sinovi. Vaqt qo‘lda yuritiladi, shuning uchun hammasi bir zumda tugaydi; oxirgi sinov haqiqiy serverda.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Jang } from '../jang.js'; import { QUROL, TURLAR, BUYUMLAR, JON, MUDDAT, SUMKA, tasir, magnitYordam, NITRO, TORMOZ, devorZarari, qaytishTezligi } from '../umumiy/qurol.js';
import { aylana } from './aylana.mjs'; import { Mashina, toqnash, QADAM } from '../umumiy/fizika.js'; import { MASHINALAR } from '../umumiy/mashinalar.js'; import { YOL, K, N, H, UZUNLIK, nuqta, yaqin } from '../umumiy/yol.js'; import { yozJism, oqiJism, yoz } from '../umumiy/tarmoq.js';
import { baho, nishonTop, NISHON } from '../umumiy/nishon.js'; import { yoq, xonaOch, kut, hozir } from './mijoz.mjs'; import { haydovchi } from './avtopilot.mjs';

const DT = 1000 / 30;
// O‘yinchilar: [s, d, tezlik]. Har biri o‘z qatorida bir tekis yuradi.
function maydon(joylar, sumka = {}) {
  const M = { t: 1000, xabar: [], o: joylar.map(([s, d = 0, v = 0]) => ({ s, d, v, sak: 0 })) };
  M.j = new Jang(joylar.map((_, id) => ({ id, mashina: 'bmw' })), { hozir: M.t, yubor: (m, id) => M.xabar.push({ ...m, faqat: id }) }); for (const id in sumka) M.j.oy.get(+id).sumka = [...sumka[id]];
  M.holat = () => M.o.forEach((o, id) => { const n = nuqta(o.s, o.d); M.j.harakat(id, { t: M.t, x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * o.v, vz: -Math.sin(n.yaw) * o.v, r: 0, sakrash: o.sak }, o.s, M.t) });
  M.yur = (ms, har) => { for (let q = 0; q < ms; q += DT) { M.t += DT; for (const o of M.o) o.s += o.v * DT / 1000; har?.(M); M.holat(); M.j.qadam(M.t) } }; M.holat(); M.j.qadam(M.t);
  M.bor = (t, f = () => true) => M.xabar.filter(m => m.t === t && f(m)); M.jon = id => M.j.oy.get(id).jon; M.ot = (id, i = 0, orqa = false, nish = null) => M.j.ot(id, i, orqa, M.t, nish); return M;
}
// Buyumlar yo‘q joy: 20..110 oralig‘i va 180..260.
test('yo‘ldagi aslahalar: to‘g‘ri joyda, qatorda uch xil, hammasi chiqadi', () => {
  for (const b of BUYUMLAR) for (let q = -6; q <= 6; q += 2) assert.ok(Math.abs(K[Math.floor(((b.s + q) % UZUNLIK) / H)]) < 0.012, `s=${b.s} burilishda turibdi`);
  const son = {}; for (let k = 0; k < 60; k++) { const j = maydon([[20]]).j; for (let b = 0; b < BUYUMLAR.length; b += 3) { const q = j.buyum.slice(b, b + 3).map(x => x.tur); assert.equal(new Set(q).size, 3); q.forEach(t => { son[t] = (son[t] || 0) + 1 }) } } for (const t of TURLAR) assert.ok(son[t] > 40, `${t}: ${son[t]}`);
});
test('olish: ustidan o‘tsa oladi, uchtadan oshmaydi, joyida qayta chiqadi', () => {
  const b = BUYUMLAR.findIndex(q => q.d === 0), M = maydon([[BUYUMLAR[b].s - 30, 0, 60]]); M.yur(1000); assert.deepEqual(M.bor('oldi').map(m => m.b), [b]); assert.equal(M.j.oy.get(0).sumka.length, 1); assert.equal(M.bor('sumka')[0].faqat, 0, 'sumkani faqat egasi ko‘radi');
  M.o[0].v = 0; M.yur(MUDDAT.buyum + 200); assert.equal(M.bor('buyum').length, 1); const T = maydon([[BUYUMLAR[b].s - 30, 0, 60]], { 0: ['nitro', 'nitro', 'nitro'] }); T.yur(1000); assert.equal(T.bor('oldi').length, 0); assert.equal(T.j.oy.get(0).sumka.length, SUMKA);
});
test('Shunt oldindagini quvib yetadi, boshqa qatorda bo‘lsa ham', () => {
  const M = maydon([[20, -4, 40], [110, 4, 45], [15, 0, 40]], { 0: ['shunt'] }); M.ot(0); assert.equal(M.bor('jism')[0].yurar, true); M.yur(5000); const z = M.bor('zarba'); assert.equal(z.length, 1); assert.deepEqual([z[0].id, z[0].ega, z[0].tur], [1, 0, 'shunt']); assert.equal(M.jon(1), JON - QUROL.shunt.zarar); assert.equal(M.jon(2), JON); assert.equal(M.j.jism.size, 0);
});
test('Shunt keskin chetga qochganga tegmaydi', () => { const M = maydon([[20, 0, 40], [90, -6, 45]], { 0: ['shunt'] }); M.ot(0); M.yur(5000, m => { const j = [...m.j.jism.values()][0]; if (j && m.o[1].s - j.s < 22) m.o[1].d = Math.min(6.5, m.o[1].d + 0.75) }); assert.equal(M.bor('zarba').length, 0) });
test('orqaga otilgan Shunt to‘siq bo‘lib qoladi', () => { const M = maydon([[80, 0, 30], [30, 0, 30]], { 0: ['shunt'] }); M.ot(0, 0, true); assert.equal(M.bor('jism')[0].yurar, false); M.yur(3000); assert.equal(M.bor('zarba', m => m.id === 1).length, 1); assert.equal(M.jon(0), JON) });
test('Bolt: uchta o‘q, oldinga va orqaga', () => {
  const M = maydon([[20, 0, 40], [60, 0, 40]], { 0: ['bolt'] }); M.ot(0); M.yur(2500); assert.equal(M.bor('jism').length, 3); assert.equal(M.bor('zarba').length, 3); assert.equal(M.jon(1), JON - 3 * QUROL.bolt.zarar);
  const O = maydon([[80, 0, 40], [40, 0, 40]], { 0: ['bolt'] }); O.ot(0, 0, true); O.yur(2500); assert.equal(O.bor('zarba', m => m.id === 1).length, 3);
});
test('Bolt mina va quvlayotgan Shunt’ni yo‘q qiladi', () => {
  const M = maydon([[90, 0, 0], [30, 0, 0]], { 0: ['mine'], 1: ['bolt'] }); M.ot(0, 0, true); M.yur(300); M.ot(1); M.yur(1500); assert.equal(M.bor('ketdi', m => m.sabab === 'otildi').length, 2);
  const S = maydon([[20, 0, 40], [105, 0, 40]], { 0: ['shunt'], 1: ['bolt'] }); S.ot(0); S.yur(500); S.ot(1, 0, true); S.yur(4000); assert.equal(S.jon(1), JON, 'orqaga otilgan o‘q raketani to‘xtatadi');
});
test('Mina: orqaga tushadi, oldinga otiladi, tez mashinani ham o‘tkazib yubormaydi', () => {
  const M = maydon([[100, 0, 0], [40, 0, 80]], { 0: ['mine'] }); M.ot(0, 0, true); M.yur(2000); assert.equal(M.bor('zarba', m => m.id === 1 && m.tur === 'mine').length, 1);
  const O = maydon([[30, 0, 20], [72, 0, 0]], { 0: ['mine'] }); O.ot(0); assert.ok(O.bor('jism')[0].dan, 'uchib boradi'); O.yur(400); assert.equal(O.bor('zarba').length, 0); O.yur(400); assert.equal(O.bor('zarba', m => m.id === 1).length, 1);
});
test('Shock birinchi ketayotganning oldiga tushadi', () => { const M = maydon([[20, 0, 30], [180, 0, 40], [60, 0, 30]], { 0: ['shock'] }); M.ot(0); const q = M.bor('jism'); assert.equal(q.length, 3); for (const j of q) { const s = yaqin(j.x, j.z).s; assert.ok(s > 195 && s < 260, `s=${s}`) } M.yur(2500); assert.equal(M.bor('zarba', m => m.id === 1 && m.tur === 'shock').length, 1); assert.equal(M.jon(2), JON) });
test('Shock: birinchi otsa uzoqroqqa tushadi va to‘g‘ri haydasa o‘ziga ham tegadi', () => {
  { const M = maydon([[120, 0, 40], [90, 0, 45], [20, 0, 40]], { 0: ['shock'] }); M.ot(0); const q = M.bor('jism'); assert.equal(q.length, 3); for (const j of q) { const s = yaqin(j.x, j.z).s; assert.ok(s > 170 && s < 215, `s=${s}`) } M.yur(4000); const z = M.bor('zarba', m => m.id === 0 && m.tur === 'shock'); assert.equal(z.length, 1); assert.equal(z[0].ega, 0); assert.ok(M.jon(0) < JON) }
  const O = maydon([[120, 0, 40], [90, 0, 40]], { 1: ['shock'] }); O.ot(1); assert.equal(O.bor('jism').length, 3); for (const j of O.bor('jism')) assert.ok(yaqin(j.x, j.z).s > 135, 'orqadagi otsa ham birinchining oldida');
});
test('Shock maydoni bitta mashinani uradi: butun guruhni emas', () => { const M = maydon([[20, 0, 0], ...[0, 1, 2, 3, 4].map(i => [180 - i * 12, 0, 40])], { 0: ['shock'] }); M.ot(0); M.yur(5000); const n = M.bor('zarba', m => m.tur === 'shock').length; assert.ok(n >= 1 && n <= 3, `${n}`) });
test('Barge faqat yaqindagini itaradi va minani yo‘q qiladi', () => { const M = maydon([[60, 0], [61, 4], [90, 0]], { 0: ['barge'], 2: ['mine'] }); M.j.oy.get(2).h && M.ot(2, 0, true); M.j.jism.forEach(j => { const n = nuqta(66, 0); j.x = n.x; j.z = n.z }); M.ot(0); const z = M.bor('zarba'); assert.deepEqual(z.map(m => m.id), [1]); assert.equal(M.j.jism.size, 0); const y = yaqin(nuqta(61, 4).x, nuqta(61, 4).z); assert.ok(z[0].nx * y.nx + z[0].nz * y.nz > 0.9, 'chetga itaradi') });
test('Shield hamma narsani to‘sadi, muddati tugaydi', () => { const M = maydon([[20, 0, 40], [60, 0, 40]], { 0: ['bolt', 'bolt'], 1: ['shield'] }); M.ot(1); M.ot(0); M.yur(1500); M.j.devor(1, 30, M.t); assert.equal(M.jon(1), JON); assert.equal(M.bor('tosdi').length, 3); M.yur(MUDDAT.shield); M.o.forEach((o, i) => { o.s = 20 + i * 40; o.sak++ }); M.yur(100); M.ot(0, 0); M.yur(1500); assert.ok(M.jon(1) < JON) });
test('jon tugasa portlaydi, qaytadi, darrov yana urib bo‘lmaydi', () => {
  const M = maydon([[20, 0, 0], [60, 0, 0]], { 0: ['bolt', 'bolt'] }); M.j.oy.get(1).jon = 10; M.ot(0); M.yur(700); const p = M.bor('portladi'); assert.equal(p.length, 1); assert.deepEqual([p[0].id, p[0].ega], [1, 0]); M.yur(MUDDAT.olik); assert.equal(M.bor('tirildi').length, 1); assert.equal(M.jon(1), JON); M.ot(0); M.yur(700); assert.equal(M.jon(1), JON, 'himoya vaqti');
});
test('Repair jonni to‘ldiradi, jon to‘la bo‘lsa ham ishlaydi', () => { const M = maydon([[20]], { 0: ['repair', 'repair'] }); M.ot(0); assert.equal(M.j.oy.get(0).sumka.length, 1); assert.equal(M.bor('tuzaldi').length, 1); assert.equal(M.jon(0), JON); M.j.devor(0, 18, M.t); assert.ok(M.jon(0) < JON); M.yur(200); M.ot(0); assert.equal(M.jon(0), JON); assert.equal(M.j.oy.get(0).sumka.length, 0) });
test('devor zarari kichik: yengil tegish bepul, eng qattig‘i 5', () => { assert.equal(devorZarari(12), 0); assert.ok(devorZarari(25) < 4); assert.equal(devorZarari(60), 5); const M = maydon([[20]]); M.j.devor(0, 60, M.t); M.yur(500); M.j.devor(0, 60, M.t); assert.equal(M.jon(0), JON - 5, 'bir soniya ichida ikkinchi marta olmaydi') });
test('portlagandan keyin yurib turgan holda qaytadi va burilishda devorga uchmaydi', () => {
  assert.ok(qaytishTezligi(0, 60) >= 15 && qaytishTezligi(40, 60) > 27 && qaytishTezligi(90, 60) <= 42);
  for (const tur of ['jiguli', 'chiron']) for (let s = 0; s < UZUNLIK; s += 25) { const m = new Mashina(tur, YOL), n = nuqta(s, 0), h = haydovchi(m.p, .8); m.qoy(n.x, n.z, n.yaw, qaytishTezligi(70, s)); let eng = 0; for (let i = 0; i < 180; i++) { m.kadr(h(m), 1 / 60); eng = Math.max(eng, devorZarari(m.devorga || 0)) } assert.equal(eng, 0, `${tur} s=${s}`) }
});
test('devor jonni oladi, lekin portlatmaydi', () => { const M = maydon([[20]]); for (let i = 0; i < 40; i++) { M.yur(700); M.j.devor(0, 40, M.t) } assert.equal(M.jon(0), 15); assert.equal(M.bor('portladi').length, 0) });
test('noto‘g‘ri buyruqlar: yo‘q aslaha, marradan keyin, o‘lik paytda', () => { const M = maydon([[20], [60]], { 0: ['shunt', 'mine'] }); for (const i of [-1, 2, 7, NaN]) M.ot(0, i); assert.equal(M.j.jism.size, 0); M.ot(0); M.ot(0); assert.equal(M.j.jism.size, 1, 'bir lahzada ikkita otib bo‘lmaydi'); M.j.tugat(0); M.yur(200); M.ot(0); assert.equal(M.j.oy.get(0).sumka.length, 1); M.j.ol(1); M.yur(9000); assert.equal(M.j.jism.size, 0) });
test('paket: yozilgani o‘qiladi', () => { const q = [{ n: 65535, x: 1.5, z: -300.25, vx: 100, vz: -7.5, nish: null }, { n: 3, x: 0, z: 0, vx: 0, vz: 0, nish: 0 }]; assert.deepEqual(oqiJism(new DataView(yozJism(q, 1234.5))), q.map(j => ({ ...j, t: 1234.5 }))) });

// ---------- Mashinaga ta’siri ----------
const yurgiz = (m, k, s) => { for (let t = 0; t < s; t += QADAM) m.kadr(k, QADAM) };
for (const tur of Object.keys(MASHINALAR)) {
  test(`${tur}: nitro tezlatadi, orqaga ishlatilsa to‘xtatadi`, () => { const a = new Mashina(tur), b = new Mashina(tur), c = new Mashina(tur); for (const m of [a, b, c]) m.boshla(35); b.nitro = NITRO; c.nitro = TORMOZ; yurgiz(a, { gaz: 1 }, 2); yurgiz(b, { gaz: 1 }, 2); yurgiz(c, {}, 1); assert.ok(b.tezlik - a.tezlik > 8, `+${(b.tezlik - a.tezlik).toFixed(1)}`); assert.ok(b.tezlik < 88); assert.ok(c.tezlik < 16, `${c.tezlik}`) });
  test(`${tur}: Shunt va mina mashinani teskari qaratib qo‘ymaydi, tez o‘ziga keladi`, () => { for (const z of ['shunt', 'mine']) for (const ish of [1, -1]) for (const s of [60, 330, 700, 1100, 1500]) for (const v of [15, 40, 60]) {
    const m = new Mashina(tur, YOL), n = nuqta(s, 0), old = () => { const y = yaqin(m.x, m.z); return Math.cos(m.yaw) * y.tx - Math.sin(m.yaw) * y.tz }; m.qoy(n.x, n.z, n.yaw, v); tasir(m, z, Math.cos(n.yaw), -Math.sin(n.yaw), ish); assert.ok(m.karaxt <= .5); let eng = 1;
    for (let i = 0; i < 60; i++) { m.kadr({ gaz: 1 }, 1 / 60); eng = Math.min(eng, old()) } assert.ok(eng > .7, `${z} s=${s} v=${v}: yo‘ldan ${(Math.acos(eng) * 57.3).toFixed(0)}° burildi`); assert.ok(m.u > v * .48, `${z} s=${s} v=${v}: tezlik ${m.u.toFixed(0)}`);
  } });
  test(`${tur}: zarbadan keyin mashina o‘ziga keladi`, () => { for (const z of ['shunt', 'mine', 'bolt', 'shock', 'barge']) { const m = new Mashina(tur); m.boshla(50); tasir(m, z, 0, 1, 1); assert.ok(m.tezlik < 52); yurgiz(m, { gaz: 1 }, 3); assert.ok(Math.abs(m.r) < 0.3 && Number.isFinite(m.x), `${z}: r=${m.r}`); assert.ok(m.u > 5, `${z}: u=${m.u}`) } });
  // Eng sodda haydovchi: gazni qo‘yib yubormaydi, tormoz bosmaydi. Magnit bilan butun aylanani devorga tegmay o‘tishi kerak.
  test(`${tur}: Magnit burilishni osonlashtiradi`, () => {
    const b = nuqta(-20), m = new Mashina(tur, YOL); m.qoy(b.x, b.z, b.yaw); m.magnit = 1; let t = 0, s = UZUNLIK - 20, yol = -20; const nav = [];
    while (yol < UZUNLIK && t < 100) { const y = yaqin(m.x, m.z, m._y?.i ?? -1), n = nuqta(y.s + 6 + m.tezlik * .55), f0 = Math.atan2(-(n.z - m.z), n.x - m.x) - m.yaw, f = Math.atan2(Math.sin(f0), Math.cos(f0)); nav.push({ gaz: 1, rul: f > .05 ? 1 : f < -.05 ? -1 : 0 }); m.kadr(magnitYordam(m, nav.length > 6 ? nav.shift() : { gaz: 1 }, 5), 1 / 60); t += 1 / 60; assert.ok(m.zarba < 1, `devor, s=${y.s.toFixed(0)}`); const ds = ((y.s - s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; s = y.s; yol += ds }
    const oddiy = aylana(tur, .8).ikki; assert.ok(t < oddiy * (MASHINALAR[tur].klass === 'S' ? .93 : .98), `aylana ${t.toFixed(1)} s, magnitsiz ${oddiy.toFixed(1)} s`);// kuchli mashinaga ko‘proq foyda beradi, klasslar har xil tez: har mashina o‘zining oddiy aylanasi bilan solishtiriladi
  });
  // Magnit burilishning istalgan joyida tugasa ham mashina yo‘lda qolishi kerak.
  test(`${tur}: Magnit tugaganda uchib ketmaydi`, () => { for (const s0 of [300, 440, 560, 680, 820, 960, 1100, 1260, 1400]) for (const muddat of [1.5, 2.2, 3]) { const n = nuqta(s0), m = new Mashina(tur, YOL); m.qoy(n.x, n.z, n.yaw, 38); let q = muddat; while (q > 0) { m.magnit = Math.min(1, q / 0.5); const y = m._y ?? yaqin(m.x, m.z); m.kadr(magnitYordam(m, { gaz: 1, rul: 0 }, q), 1 / 60); q -= 1 / 60; assert.ok(m.zarba < 3, `s=${y.s.toFixed(0)}, zarba ${m.zarba.toFixed(1)}`) } const y = yaqin(m.x, m.z), k = Math.abs(K[Math.floor(y.s / H) % N]); assert.ok(m.tezlik ** 2 * k < 9.81 * m.p.mu * 1.15, `s0=${s0} ${muddat}s: burilish uchun juda tez, ${m.tezlik.toFixed(0)} m/s`) } });
}
test('qalqonli mashinani turtib bo‘lmaydi', () => { const a = new Mashina('jiguli'), b = new Mashina('batmobil'); a.qoy(0, 0, 0, 20); b.qoy(-5, 0.3, 0, 45); a.qalqon = true; const f = m => ({ tur: m.tur, x: m.x, z: m.z, yaw: m.yaw, vx: m.vx, vz: m.vz, r: m.r, qalqon: m.qalqon }); let bt = 0; for (let i = 0; i < 60; i++) { a.kadr({}, QADAM); b.kadr({}, QADAM); const fa = f(a), fb = f(b); assert.equal(toqnash(a, fb), 0); bt += toqnash(b, fa) > 0 } assert.ok(bt > 0); assert.ok(b.tezlik < 30, `${b.tezlik}`) });

// ---------- Haqiqiy server ----------
test('serverda: olish, otish, tegish, uzilib qaytganda manzara', { timeout: 30000 }, async t => {
  const S = await yoq(); t.after(() => S.p.kill()); const c = await xonaOch(S.port, 2); c[1].yubor({ t: 'tayyor', v: true }); await kut(60); const q = c.map(m => m.kutish('start')), J = c.map(m => m.kutish('jang')); c[0].yubor({ t: 'boshla' }); const [x] = await Promise.all(q), [j] = await Promise.all(J); assert.equal(j.buyum.length, BUYUMLAR.length); assert.equal(j.oy.length, 2);
  const B = BUYUMLAR.find((b, i) => b.s > 100 && j.buyum[i] !== 'repair'), hol = (m, s, v) => { const n = nuqta(s, B.d);// jon to‘la, Repair sarflanmaydi: boshqasini oladi
    m.yubor(yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * v, vz: -Math.sin(n.yaw) * v, r: 0, rul: 0, ayl: 3000, iz: 0, uz: 2, orqaga: false }, { gaz: 1 }, m.soat.hozir(hozir()), 0)) };
  c[0].yubor({ t: 'ot', i: 0 }); const yur = setInterval(() => { const T = (c[0].soat.hozir(hozir()) - x.vaqt) / 1000; if (T < 0) return; c.forEach((m, i) => { if (m.ws.readyState === 1) hol(m, Math.min(B.s + 12 + i * 25, (i ? -14 : -6) + 60 * T), 60) }) }, 33); t.after(() => clearInterval(yur));
  const s = await c[0].kutish('sumka', 12000); assert.equal(s.q.length, 1); await kut(500); c[0].yubor({ t: 'ot', i: 0 }); const b = await c[0].kutish('sumka'); assert.equal(b.q.length, 0); assert.equal(c[1].kel.filter(m => m.t === 'sumka').every(m => m.q.length < 2), true);
  c[1].yubor({ t: 'urildi', v: 20 }); const z = await c[0].kutish('jon'); assert.equal(z.id, c[1].id); for (const v of [null, 'x', {}, -5, 1e9]) c[1].yubor({ t: 'ot', i: v, orqa: v }); c[1].yubor({ t: 'urildi', v: 'x' });
  const k = c[1].kutish('jang'); c[1].yubor({ t: 'chiq' }); k.catch(() => {}); await kut(100); assert.equal(c[0].xona.oy.length, 1); assert.equal(c[0].xona.holat, 'poyga', 'server tirik'); assert.doesNotMatch(S.jurnal(), /Error/); for (const m of c) m.ws.terminate();
});

test('nishon: yaqin va ro‘paradagi raqib tanlanadi, qo‘shni ko‘cha, orqa va uzoqdagi emas', () => {
  const j = (id, s, d = 0) => ({ id, ...nuqta(s, d) }), men = j(0, 20);
  assert.equal(nishonTop(men, [j(1, 90), j(2, 60)], 'bolt'), 2); assert.equal(nishonTop(men, [j(1, 20 + NISHON.bolt.uzoq + 5)], 'bolt'), null); assert.equal(nishonTop(men, [j(1, 5)], 'bolt'), null, 'orqadagi emas');
  assert.equal(nishonTop(j(0, 60), [j(1, 25)], 'bolt', true), 1, 'orqaga otsa orqadagisi'); assert.equal(nishonTop(men, [j(1, 60)], 'nitro'), null);
  assert.equal(nishonTop(men, [j(1, 62), j(2, 60)], 'bolt', false, 1), 1, 'belgi arzimas farqdan sakramaydi');
  // Trassaning boshqa qismi: masofa yaqin, burun qarab turibdi, lekin yo‘l bo‘ylab uzoq yoki orada devor.
  for (let s = 0; s < UZUNLIK; s += 10) for (let q = 250; q < UZUNLIK - 250; q += 10) { const a = nuqta(s), b = nuqta(s + q), l = Math.hypot(a.x - b.x, a.z - b.z); if (l < 110) assert.equal(baho({ ...a, yaw: Math.atan2(-(b.z - a.z), b.x - a.x) }, b, 'bolt'), Infinity) }
});
test('nishonli Mina: raqib qatori va tezligiga mos tushadi, qochsa tegmaydi, noto‘g‘ri nishon hisobga olinmaydi', () => {
  for (const [d, v] of [[-5, 40], [5, 15], [0, 60]]) { const M = maydon([[20, 0, 40], [75, d, v]], { 0: ['mine'] }); M.ot(0, 0, false, 1); M.yur(900); assert.equal(M.bor('zarba', m => m.id === 1 && m.tur === 'mine').length, 1, `d=${d} v=${v}`) }
  const Q = maydon([[20, 0, 40], [75, -5, 40]], { 0: ['mine'] }); Q.ot(0, 0, false, 1); Q.yur(900, m => { m.o[1].d += .35 }); assert.equal(Q.bor('zarba').length, 0);
  for (const nish of [0, 7, 1]) { const M = maydon([[60, 0, 0], [20, 0, 0]], { 0: ['mine'] }); M.ot(0, 0, false, nish); const j = M.bor('jism')[0], n = nuqta(84, 0); assert.ok(Math.hypot(j.x - n.x, j.z - n.z) < .1, `nish=${nish}`) }
});
test('nishonli Bolt: yon qatordagi raqibga uchala o‘q tegadi, belgisiz esa keng burchakda tegmaydi', () => {
  const ur = nish => { const M = maydon([[20, 6, 0], [54, -1, 0]], { 0: ['bolt'] }); M.ot(0, 0, false, nish); M.yur(1500); return M.bor('zarba', m => m.id === 1).length }; assert.equal(ur(1), 3); assert.equal(ur(null), 0);
});

test('Shunt belgilangan raqibga ketadi: burilish ortidagi eng yaqin oldindagiga', () => {
  const j = (id, s, d = 0) => ({ id, ...nuqta(s, d) }), men = j(0, 20); assert.equal(nishonTop(men, [j(1, 250), j(2, 130), j(3, 10)], 'shunt'), 2); assert.equal(nishonTop(men, [j(1, 300)], 'shunt'), null);
  const M = maydon([[20, 0, 40], [60, 5, 45], [90, 0, 45]], { 0: ['shunt'] }); M.ot(0, 0, false, 2); assert.equal([...M.j.jism.values()][0].nish, 2);
});

for (const tur of Object.keys(MASHINALAR)) test(`${tur}: Magnit to‘g‘ri yo‘lda rulga aralashmaydi`, () => {
  const yur = magnit => { const n = nuqta(150, 0), m = new Mashina(tur, YOL); m.qoy(n.x, n.z, n.yaw, 40); m.magnit = magnit; for (let t = 0; t < .7; t += 1 / 60) { const k = { gaz: 1, rul: t < .35 ? 1 : 0 }; m.kadr(magnit ? magnitYordam(m, k, 5) : k, 1 / 60) } return Math.abs(yaqin(m.x, m.z).d) };
  const oddiy = yur(0), bilan = yur(1); assert.ok(bilan > 2.5 && bilan >= oddiy * .9, `oddiy ${oddiy.toFixed(1)} m, magnit bilan ${bilan.toFixed(1)} m`);
});
test('Magnit burilishda ham o‘yinchining teskari rulini bosib qo‘ymaydi', () => {
  let eng = 0; for (let s = 0; s < UZUNLIK; s += H) if (Math.abs(K[Math.floor(s / H) % N]) > Math.abs(K[Math.floor(eng / H) % N])) eng = s; const n = nuqta(eng), m = new Mashina('bmw', YOL); m.qoy(n.x, n.z, n.yaw, 15); m.magnit = 1;
  assert.ok(Math.abs(magnitYordam(m, { gaz: 1, rul: 0 }, 5).rul) > .1); for (const rul of [1, -1]) assert.equal(magnitYordam(m, { gaz: 1, rul }, 5).rul, rul);
});
test('↓ orqaga otilmaydigan aslahani tashlaydi, orqaga otiladiganini otadi', () => {
  const M = maydon([[20, 0, 40]], { 0: ['shield', 'mine'] }); M.ot(0, 0, true); const o = M.j.oy.get(0); assert.deepEqual(o.sumka, ['mine']); assert.equal(o.shield, 0); M.yur?.(200);
});

test('qalqon to‘sgan zarba ham kimniki ekani bilan keladi', () => {
  const M = maydon([[20, 0, 40], [60, 0, 40]], { 0: ['shunt'] }); M.j.oy.get(1).shield = M.t + 9000; M.ot(0, 0, false, 1); M.yur(4000); const q = M.bor('tosdi'); assert.equal(q.length, 1); assert.deepEqual([q[0].id, q[0].ega, q[0].tur], [1, 0, 'shunt']);
});
