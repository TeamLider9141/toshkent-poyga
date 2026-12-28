// Botlar: haydashi (brauzersiz, sun’iy vaqtda) va xonadagi hayoti (haqiqiy serverda).
import { describe, test } from 'node:test'; import assert from 'node:assert/strict';
import { poyga, urug } from './bot-poyga.mjs'; import { yoq, Mijoz, kut, hozir } from './mijoz.mjs'; import { nuqta, startJoy, yaqin, yolTanla, UZUNLIK } from '../umumiy/yol.js'; import { ZONALAR } from '../umumiy/zonalar.js'; import { MASHINALAR } from '../umumiy/mashinalar.js'; import { DARAJALAR, rangFarq } from '../umumiy/bot.js'; import { yoz } from '../umumiy/tarmoq.js';
const D = Object.keys(DARAJALAR), M = Object.keys(MASHINALAR), orta = q => q.reduce((a, b) => a + b, 0) / q.length;

const cpu = [], orin = {};
for (const [z, zona] of Object.keys(ZONALAR).entries()) test(`${zona}: 8 bot marraga yetadi, daraja oshsa tezroq`, () => {
  const v = {}; let devor = 0; const yig = (p, f) => { for (const o of p.O) { assert.ok(o.vaqt, `${o.daraja} ${o.mashina} marraga yetmadi`); devor += o.hisob.devor; f(o) } cpu.push(...p.cpu) };
  // Vaqt: sakkizta bir xil darajali bot. O‘rin: aralash poyga, bunda aslaha tasodifi katta, shuning uchun pastda hamma zona birga qaraladi.
  for (const daraja of D) for (const u of [1, 2]) yig(poyga({ zona, aylana: 2, tas: urug(u), oy: Array.from({ length: 8 }, () => ({ mashina: M[(z + u) % M.length], daraja })) }), o => (v[daraja] ??= []).push(o.vaqt));
  for (let u = 0; u < 4; u++) { const p = poyga({ zona, aylana: 2, tas: urug(u * 31 + 5), oy: Array.from({ length: 8 }, (_, i) => ({ mashina: M[(z + u) % M.length], daraja: D[(i + u) % 4] })) }); yig(p, () => { }); [...p.O].sort((a, b) => a.vaqt - b.vaqt).forEach((o, i) => (orin[o.daraja] ??= []).push(i + 1)) }
  for (let i = 1; i < 4; i++) assert.ok(orta(v[D[i]]) < orta(v[D[i - 1]]) * .985, `${D[i]} ${orta(v[D[i]]).toFixed(1)} s, ${D[i - 1]} ${orta(v[D[i - 1]]).toFixed(1)} s`);
  assert.ok(devor < 96 * .6, `96 mashina devorga ${devor} marta tegdi`);
});
test('aralash poygalarda o‘rtacha o‘rin darajaga mos, server yuki kichik', () => {
  const j = D.map(d => orta(orin[d])); for (let i = 1; i < 4; i++) assert.ok(j[i] < j[i - 1] - .3, 'o‘rinlar: ' + j.map(q => q.toFixed(2))); assert.ok(orta(cpu) < 2, `bir tikda ${orta(cpu).toFixed(2)} ms`);
});

// Tezlik chegaralari o‘yinchi yozuvlaridan keyin qo‘yilgan: botlar yana sekinlashib qolmasin.
test('hamma klass va zonada Usta tez va toza yuradi', () => {
  const KM = { S: 118, A: 110, B: 106, C: 103 }; let devor = 0, qayt = 0, n = 0;
  for (const zona in ZONALAR) for (const k in KM) {
    const C = M.filter(m => MASHINALAR[m].klass === k), p = poyga({ zona, aylana: 3, tas: urug(7), oy: Array.from({ length: 8 }, (_, i) => ({ mashina: C[i % C.length], daraja: 'usta' })) }), q = p.O.flatMap(o => o.aylanalar.slice(1)).sort((a, b) => a - b), v = UZUNLIK / q[q.length >> 1] * 3.6;
    for (const o of p.O) { assert.ok(o.vaqt, `${zona} ${k} ${o.mashina} marraga yetmadi`); devor += o.hisob.devor; qayt += o.hisob.qayt; n += 3 } assert.ok(v > KM[k], `${zona} ${k}: ${v.toFixed(0)} km/soat`);
  }
  assert.ok(devor < n * .25 && qayt < n * .04, `${n} aylanada devorga ${devor}, trassaga qaytish ${qayt}`);
});
test('birinchi ketayotgan bot Shock otib o‘zini urmaydi', () => {
  const p = poyga({ zona: 'shahar', aylana: 1, tas: urug(3), oy: Array.from({ length: 2 }, () => ({ mashina: 'p1', daraja: 'usta' })) }), bot = [...p.miya.values()][0], R = [0, 1].map(id => ({ id, tur: 'p1', x: id ? -900 : 0, z: 0, s: 0, bosib: id ? 0 : 500, v: 40, d: 0 }));
  const o = { sumka: ['shock'], bosib: 500, nitro: 0, magnit: 0, shield: 0, jon: 100 }, jang = { oy: new Map([[bot.id, o]]), jism: new Map() }; bot.m._y = { ...yaqin(bot.m.x, bot.m.z), en: 7.5 };
  assert.equal(bot.qurol(1e6, R, jang), null); o.bosib = 0; R[1].bosib = 500; assert.deepEqual(bot.qurol(1e6, R, jang), [0, false, null]);
});
test('marradan o‘tgan bot yo‘l chetida to‘xtaydi va boshqa hisoblanmaydi', () => {
  const p = poyga({ zona: 'shahar', aylana: 1, oy: Array.from({ length: 4 }, () => ({ mashina: M[0], daraja: 'usta' })) }), oxir = new Map(); for (let t = p.T * 1000; p.B.b.size && t < p.T * 1000 + 10e3; t += 33) p.B.yur(t, [], (id, b) => { oxir.set(id, new DataView(b)) });
  assert.equal(p.B.b.size, 0); for (const d of oxir.values()) assert.equal(d.getInt16(18, true), 0, 'oxirgi paketda tezlik nol');
});

const muhit = async (e, t) => { Object.assign(process.env, e); const s = await yoq(); for (const k in e) delete process.env[k]; t.after(() => s.p.kill()); return s };
const kir = async (s, m) => { const c = new Mijoz(s.port); await c.ochiq; const q = c.kutish('kirdi'); c.yubor(m); await q; await c.vaqt(); return c }, botli = (s, n = 7, q = {}) => kir(s, { t: 'yarat', ism: 'Aziz', mashina: 'aventador', rang: '#ff6500', botlar: n, daraja: 'oson', ...q });
const boshla = async c => { c.yubor({ t: 'sozla', aylana: 1 }); const q = c.kutish('start'); c.yubor({ t: 'boshla' }); return q }, holat = s => fetch(`http://127.0.0.1:${s.port}/holat`).then(r => r.text());
const yur = (c, x, v) => { const s0 = startJoy(x.joy.indexOf(c.id)).s; c.yurish = setInterval(() => { const t = c.soat.hozir(hozir()), T = (t - x.vaqt) / 1000; if (T < 0 || c.ws.readyState !== 1) return; yolTanla(x.zona); const n = nuqta(s0 + v * T, 0); c.yubor(yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * v, vz: -Math.sin(n.yaw) * v, r: 0, rul: 0, ayl: 5000, iz: 0, uz: 3, orqaga: false }, { gaz: 1 }, t, 0)) }, 30) };

describe('xonada', { concurrency: true }, () => {
  test('sozlash, klass, rang, to‘la xonaga odam kirishi, bo‘sh xona yopilishi', async t => {
    const s = await muhit({}, t), a = await botli(s); await kut(50); let x = a.xona; const bot = () => a.xona.oy.filter(o => o.bot), klass = o => MASHINALAR[o.mashina].klass;
    assert.equal(x.oy.length, 8); assert.equal(bot().length, 7); assert.equal(x.bosh, a.id); assert.ok(bot().every(o => klass(o) === 'S' && o.aloqa && o.tayyor)); assert.equal(new Set(x.oy.map(o => o.ism)).size, 8);
    for (const p of x.oy) for (const q of x.oy) if (p !== q) assert.ok(rangFarq(p.rang, q.rang) > 60, `${p.rang} va ${q.rang} o‘xshash`);
    a.yubor({ t: 'sozla', klass: 'C' }); a.yubor({ t: 'tanla', mashina: 'jiguli', rang: bot()[0].rang }); await kut(60); assert.ok(bot().every(o => klass(o) === 'C'), 'klass egasiga ergashadi'); assert.equal(a.xona.oy[0].rang, x.oy.find(o => o.bot).rang, 'rangni bot bo‘shatadi'); assert.equal(new Set(a.xona.oy.map(o => o.rang)).size, 8);
    const b = await kir(s, { t: 'kir', kod: a.kod, ism: bot()[0].ism, mashina: 'bmw' }); await kut(60); assert.equal(a.xona.oy.length, 8); assert.equal(bot().length, 6); assert.equal(a.xona.oy[1].id, b.id); assert.ok(!/2$/.test(a.xona.oy[1].ism), 'ismni bot bo‘shatadi'); assert.equal(new Set(a.xona.oy.map(o => o.ism)).size, 8);
    b.yubor({ t: 'sozla', botlar: 0, daraja: 'usta' }); await kut(50); assert.equal(bot().length, 6, 'faqat egasi sozlaydi'); a.yubor({ t: 'sozla', botlar: 99, daraja: '__proto__' }); await kut(50); assert.equal(bot().length, 6); assert.equal(a.xona.daraja, 'oson'); a.yubor({ t: 'sozla', botlar: 2, daraja: 'usta' }); await kut(50); assert.equal(bot().length, 2); assert.equal(a.xona.daraja, 'usta');
    a.yubor({ t: 'chiq' }); await kut(60); assert.equal(b.xona.bosh, b.id, 'egalik odamga o‘tadi, botga emas'); b.yubor({ t: 'chiq' }); await kut(60); assert.match(await holat(s), /^ok, 0 xona/);
  });
  test('poyga: botlar yuradi, odam tugatgach yakunlanadi, qayta boshlash', { timeout: 60000 }, async t => {
    const s = await muhit({}, t), a = await botli(s), x = await boshla(a); yur(a, x, 88); await kut(x.vaqt - a.soat.hozir(hozir()) + 6000); for (const [id, m] of a.bosib) if (id !== a.id) assert.ok(m > 20, `bot ${id} ${m} m`); assert.equal(a.uzoq.size, 7);
    // Poyga ketayotganda kirgan odamga ham joy bo‘shaydi, poyga esa buzilmaydi.
    const b = await kir(s, { t: 'kir', kod: a.kod, ism: 'Kech' }); await kut(60); assert.equal(b.xona.holat, 'poyga'); assert.equal(b.xona.oy.length, 8);
    await a.kutish(m => m.t === 'marra' && m.id === a.id, 40000); const m0 = hozir(), n = await a.kutish('natija', 12000); clearInterval(a.yurish); assert.ok(hozir() - m0 < 9000, 'botlar uzoq kutilmaydi'); assert.equal(n.j[0].id, a.id); assert.equal(n.j.length, 8); assert.equal(n.j.filter(q => q.bot).length, 7);
    a.yubor({ t: 'lobbi' }); await kut(60); assert.ok(a.xona.oy.filter(o => o.bot).every(o => o.tayyor && !o.poygada)); a.ws.terminate(); b.ws.terminate();
  });
  test('egasi poyga o‘rtasida ketsa, faqat botlar qolgan xona yopiladi', async t => { const s = await muhit({}, t), a = await botli(s); await boshla(a); a.yubor({ t: 'chiq' }); await kut(100); assert.match(await holat(s), /^ok, 0 xona.* 0 poyga/) });
  test('serverda botlar soni cheklangan', async t => {
    const s = await muhit({ BOT_JAMI: '9' }, t), a = await botli(s), b = await botli(s, 3); await boshla(a); let q = b.kutish('xato'); b.yubor({ t: 'boshla' }); assert.match((await q).m, /botlar ko‘payib/); assert.equal(b.xona.holat, 'lobbi');
    b.yubor({ t: 'sozla', botlar: 2 }); await boshla(b); await kut(50); assert.equal(b.xona.holat, 'poyga'); a.yubor({ t: 'chiq' }); b.yubor({ t: 'chiq' });
  });
  test('poyga davomi cheklangan: to‘xtab turgan o‘yinchi holat yuborib tursa ham', { timeout: 20000 }, async t => {
    const s = await muhit({ AYLANA_ENG: '3000', JIM: '1000' }, t), a = await botli(s, 2), x = await boshla(a); yur(a, x, 0); await a.kutish('natija', 9500); const T = a.soat.hozir(hozir()) - x.vaqt; clearInterval(a.yurish); assert.ok(T > 2900 && T < 3400, `${T} ms`);
    const q = a.kutish('start'); a.yubor({ t: 'boshla' }); await q; const e = a.kutish('natija', 9000); await e;
  });
  test('ulangan, lekin jim o‘yinchi: poyga tugaydi, sanoq paytida emas', { timeout: 20000 }, async t => {
    const s = await muhit({ JIM: '1000' }, t), a = await botli(s, 2), x = await boshla(a); await a.kutish('natija', 7000); const T = a.soat.hozir(hozir()) - x.vaqt; assert.ok(T > 950 && T < 1400, `${T} ms`);
  });
  test('bir xonada poygani ketma-ket tez boshlab bo‘lmaydi', async t => {
    const s = await muhit({}, t), a = await botli(s, 1), b = await kir(s, { t: 'kir', kod: a.kod, ism: 'Bek' }); let q = a.kutish('start'); a.yubor({ t: 'boshla', majbur: true }); await q; a.yubor({ t: 'chiq' }); await kut(80);// poyga tugadi, egalik qolgan odamga o‘tdi
    q = b.kutish('xato'); b.yubor({ t: 'boshla' }); assert.match((await q).m, /hozirgina/); await kut(5000); await boshla(b); b.ws.terminate();
  });
});
