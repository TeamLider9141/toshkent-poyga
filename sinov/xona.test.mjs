// Xona va poyga hayoti, haqiqiy serverda. Tez yurish uchun sinov haydovchisi trassa o‘rtasidan 90 m/s da o‘tadi.
import { describe, test } from 'node:test'; import assert from 'node:assert/strict';
import { yoq, Mijoz, xonaOch, kut, hozir } from './mijoz.mjs'; import { nuqta, startJoy, UZUNLIK } from '../umumiy/yol.js'; import { yoz } from '../umumiy/tarmoq.js'; import { MASHINALAR } from '../umumiy/mashinalar.js';
const bosh = async (c, aylana = 1) => { c[0].yubor({ t: 'sozla', aylana }); for (const m of c.slice(1)) m.yubor({ t: 'tayyor', v: true }); await kut(60); const q = c.map(m => m.kutish('start')); c[0].yubor({ t: 'boshla' }); const [x] = await Promise.all(q); x.joy.forEach((id, i) => { const m = c.find(m => m.id === id); if (m) m.s0 = startJoy(i).s }); return x };
// Trassa bo‘ylab v tezlikda yuradi; tekis vaqt = masofa / tezlik, shuning uchun marra vaqti oldindan ma’lum.
function yur(m, x, v, toxta = Infinity) {
  m.yurish = setInterval(() => { const t = m.soat.hozir(hozir()), T = (t - x.vaqt) / 1000; if (T < 0 || m.ws.readyState !== 1) return; const s = Math.min(m.s0 + v * T, toxta), n = nuqta(s, 0), tez = s === toxta ? 0 : v; m.s = s; m.yubor(yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * tez, vz: -Math.sin(n.yaw) * tez, r: 0, rul: 0, ayl: 5000, iz: 0, uz: 3, orqaga: false }, { gaz: 1 }, t, 0)) }, 30);
}
const toxtat = c => c.forEach(m => clearInterval(m.yurish));

describe('xona', { concurrency: true }, () => {
test('sahifa va xona bir xil versiyani aytadi, tanlangan daraja yangi xonada saqlanadi', async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const html = await (await fetch(`http://localhost:${s.port}/`)).text(), v = html.match(/name="versiya" content="(\w{12})"/)?.[1]; assert.ok(v, 'sahifada versiya bor');
  const och = async m => { const c = new Mijoz(s.port); await c.ochiq; const q = c.kutish('kirdi'), x = c.kutish('xona'); c.yubor(m); const k = await q; await x; return [c, k] };
  const [a, k] = await och({ t: 'yarat', ism: 'A', mashina: 'p1', botlar: 3, daraja: 'usta' }); assert.equal(k.versiya, v); await kut(80); assert.equal(a.xona.daraja, 'usta'); assert.equal(a.xona.oy.length, 4);
  const [b] = await och({ t: 'yarat', ism: 'B', mashina: 'p1', daraja: 'qiyin' }); await kut(80); assert.equal(b.xona.daraja, 'qiyin'); assert.equal(b.xona.oy.length, 1);
  const [d] = await och({ t: 'yarat', ism: 'D', mashina: 'p1', daraja: null }); await kut(80); assert.equal(d.xona.daraja, 'orta'); for (const m of [a, b, d]) m.ws.terminate();
});
test('xona, ro‘yxat, ranglar, xatolar', async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const c = await xonaOch(s.port, 8); const x = c[7].xona;
  assert.match(c[0].kod, /^\d{3}$/); assert.equal(x.oy.length, 8); assert.equal(new Set(x.oy.map(o => o.rang)).size, 8, 'ranglar takrorlanmaydi'); assert.equal(x.klass, 'C'); assert.ok(x.oy.every(o => MASHINALAR[o.mashina].klass === 'C'), 'boshqa klass bilan kirganlar xona klassiga o‘tadi');
  const d = new Mijoz(s.port); await d.ochiq; let q = d.kutish('xato'); d.yubor({ t: 'kir', kod: c[0].kod, ism: 'X' }); assert.match((await q).m, /to‘la/); q = d.kutish('xato'); d.yubor({ t: 'kir', kod: '99999x', ism: 'X' }); assert.match((await q).m, /yo‘q/);
  q = c[1].kutish(m => m.t === 'xona' && m.oy[1].mashina === 'damas'); c[1].yubor({ t: 'tanla', mashina: 'damas', rang: x.oy[1].rang }); await q;
  const eski = c[2].xona.oy[2].rang; c[2].yubor({ t: 'tanla', mashina: 'bmw', rang: x.oy[0].rang }); await kut(60); assert.equal(c[2].xona.oy[2].rang, eski, 'band rang berilmaydi');
  q = c[0].kutish('xato'); c[0].yubor({ t: 'boshla' }); assert.match((await q).m, /tayyor emas/); c[3].yubor({ t: 'boshla' }); c[3].yubor({ t: 'sozla', aylana: 5 }); await kut(60); assert.equal(c[0].xona.holat, 'lobbi'); assert.equal(c[0].xona.aylana, 3, 'faqat bosh o‘yinchi sozlaydi');
  c[7].yubor({ t: 'chiq' }); await kut(50); q = d.kutish('kirdi'); d.yubor({ t: 'kir', kod: c[0].kod, ism: '  Bot1\u0000\u202e ', mashina: '__proto__', rang: 'qizil' }); await q; await kut(50); const o = d.xona.oy.at(-1); assert.equal(o.ism, 'Bot1 2'); assert.equal(o.mashina, 'jiguli');
  c[0].yubor({ t: 'chiq' }); await kut(50); assert.equal(c[1].xona.bosh, c[1].id, 'bosh o‘yinchi almashadi'); for (const m of [...c, d]) m.ws.terminate();
});

// Uch xonali kod atigi 1000 ta, shuning uchun takror chiqishi oddiy hol: server to‘lguncha ham kodlar har xil bo‘lishi kerak.
test('server to‘lguncha kodlar takrorlanmaydi', { timeout: 30000 }, async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const c = []; t.after(() => c.forEach(m => m.ws.terminate())); const och = async () => { const m = new Mijoz(s.port); c.push(m); await m.ochiq; return m };
  for (let i = 0; i < 300; i++) { const m = await och(), q = m.kutish('kirdi'); m.yubor({ t: 'yarat', ism: 'B' + i }); await q }
  assert.equal(new Set(c.map(m => m.kod)).size, 300); assert.ok(c.every(m => /^\d{3}$/.test(m.kod)));
  const m = await och(), q = m.kutish('xato'); m.yubor({ t: 'yarat', ism: 'Ortiqcha' }); assert.match((await q).m, /to‘la/);
});

test('poyga: tartib, vaqt, uzilib qaytish, keyin ikkinchi poyga', { timeout: 90000 }, async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const c = await xonaOch(s.port, 3, { ping: 20, tebr: 5 });
  let x = await bosh(c); const tez = [90, 86, 88]; c.forEach((m, i) => yur(m, x, tez[i])); await kut(9000);
  // Uchinchi o‘yinchi 2 s uziladi va kaliti bilan qaytadi.
  const eski = c[2]; clearInterval(eski.yurish); eski.ws.terminate(); await kut(2000); const y = new Mijoz(s.port, { ping: 20 }); await y.ochiq; const q = y.kutish('kirdi'); y.yubor({ t: 'qayt', kod: eski.kod, kalit: eski.kalit }); assert.equal((await q).id, eski.id); await y.vaqt(); y.s0 = eski.s0; c[2] = y; yur(y, x, 88);
  const [n] = await Promise.all(c.map(m => m.kutish('natija', 40000))); toxtat(c); assert.deepEqual(n.j.map(p => p.id), [c[0].id, c[2].id, c[1].id], 'marra tartibi');
  n.j.forEach(p => { const m = c.find(m => m.id === p.id), kerak = (UZUNLIK - m.s0) / tez[c.indexOf(m)] * 1000; assert.ok(Math.abs(p.vaqt - kerak) < 40, `vaqt ${p.vaqt.toFixed(0)} ≈ ${kerak.toFixed(0)}`) });
  c[0].yubor({ t: 'lobbi' }); await kut(100); assert.equal(c[1].xona.holat, 'lobbi'); assert.ok(c[0].xona.oy.every(o => !o.tayyor && !o.poygada));
  x = await bosh(c.slice(0, 3)); c.forEach((m, i) => yur(m, x, 90 - i)); await kut(7500); toxtat(c); await kut(150);
  // Ikkinchi poyga toza boshlanishi kerak: eski aylana va marra qolmasin.
  for (const m of c) { assert.ok(Math.abs(c[0].bosib.get(m.id) - m.s) < 12, `masofa ${c[0].bosib.get(m.id)} ≈ ${m.s}`); assert.equal(m.xona.holat, 'poyga') } for (const m of c) m.ws.terminate();
});

test('aldash: sakrab o‘tish, orqaga yurib marra, startdan oldin yurish', { timeout: 60000 }, async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const c = await xonaOch(s.port, 2), x = await bosh(c); await kut(x.vaqt - c[0].soat.hozir(hozir()) - 300);
  const [a, b] = c, yub = (m, sq) => { const n = nuqta(sq, 0); m.yubor(yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: 0, vz: 0, r: 0, rul: 0, ayl: 900, iz: 0, uz: 1 }, {}, m.soat.hozir(hozir()), 0)) };
  yub(a, 300); await kut(600); yub(a, a.s0); await kut(60); for (const q of [400, 900, 1400, 1880, 5]) { yub(a, q); await kut(60) } yub(b, b.s0); await kut(60); for (let q = b.s0; q > -60; q -= 2) { yub(b, q); await kut(33) } await kut(100);
  assert.ok(!a.kel.some(m => m.t === 'aylana' || m.t === 'marra'), 'aylana sanalmasligi kerak'); assert.ok(Math.abs(b.bosib.get(a.id) - a.s0) < 20, 'sakrash qabul qilinmaydi: ' + b.bosib.get(a.id)); assert.ok(a.bosib.get(b.id) < -50, 'orqaga yurish masofani kamaytiradi');
  // Bosh o‘yinchi poyga o‘rtasida chiqib ketsa, ikkinchisi yolg‘iz davom etadi.
  a.yubor({ t: 'chiq' }); await kut(80); assert.equal(b.xona.bosh, b.id); assert.equal(b.xona.holat, 'poyga'); b.ws.terminate();
});

test('Bo‘ron GT kuzovi hammaga ko‘rinadi, faqat Aventador bilan', async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const [a, b] = await xonaOch(s.port, 2), holat = () => { const o = b.xona.oy[0]; return [o.mashina, o.gt] };
  const tanla = async m => { a.yubor({ t: 'tanla', ...m }); await kut(80); return holat() };
  assert.deepEqual(holat(), ['jiguli', false]); a.yubor({ t: 'sozla', klass: 'S' }); assert.deepEqual(await tanla({ mashina: 'aventador', gt: true }), ['aventador', true]);
  const eski = b.xona.oy[0].rang; assert.deepEqual(await tanla({ rang: eski === '#2ee6ff' ? '#ffffff' : '#2ee6ff' }), ['aventador', true], 'rang almashsa kuzov qoladi'); assert.notEqual(b.xona.oy[0].rang, eski);
  assert.deepEqual(await tanla({ mashina: 'chiron', gt: true }), ['chiron', false]); assert.deepEqual(await tanla({ mashina: 'aventador' }), ['aventador', false]);
  const c = new Mijoz(s.port); await c.ochiq; const q = c.kutish('kirdi'); c.yubor({ t: 'kir', kod: a.kod, ism: 'GT', mashina: 'aventador', gt: true }); await q; await kut(80); assert.equal(b.xona.oy.at(-1).gt, true); for (const m of [a, b, c]) m.ws.terminate();
});
});
