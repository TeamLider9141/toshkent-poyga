// Klasslar: tezlik tartibi, klass ichidagi tenglik, xona qoidasi va har mashinaning ma’lumotlari to‘liqligi.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import * as T from 'three';
import { MASHINALAR, KLASSLAR, RANGLAR } from '../umumiy/mashinalar.js'; import { klassMashinalari, mosMashina, korsatkich, klassga } from '../umumiy/klass.js';
import { SHAKLLAR } from '../web/shakllar.js'; import { kuzov } from '../web/kuzov.js'; import { MANBA } from '../ovozlar/manba.js'; import { DVIGATEL } from '../ovozlar/royxat.js'; import { aylana } from './aylana.mjs'; import { Mijoz, yoq, kut } from './mijoz.mjs';
// Turi noto‘g‘ri qiymatlar: massiv va obyekt kalitga aylanib, tekshiruvdan o‘tib ketmasin.
const BUZUQ = [['jiguli'], [['p1']], ['S'], { a: 1 }, {}, 5, -1, null, true, '', '__proto__', 'constructor', 'toString'];
test('klasslar tezligi aniq ajralgan, klass ichida mashinalar teng', () => {
  for (const j of [.7, .8, .88]) {
    const v = KLASSLAR.map(k => klassMashinalari(k).map(t => { const r = aylana(t, j); assert.equal(r.urildi, 0, t); return r.ikki }));
    v.forEach((q, i) => { assert.ok(q.length >= 4, `${KLASSLAR[i]}: ${q.length} mashina`); assert.ok(Math.max(...q) / Math.min(...q) < 1.015, `${KLASSLAR[i]} ichida: ${q.map(x => x.toFixed(2))}`); if (i) assert.ok(Math.min(...q) / Math.max(...v[i - 1]) > 1.02, `${KLASSLAR[i - 1]} ${KLASSLAR[i]} dan yetarli tez emas`) });
  }
});
test('har mashinaning hamma ma’lumoti bor', () => {
  const son = ['massa', 'inersiya', 'a', 'b', 'iz', 'cg', 'gildirak', 'uzun', 'en', 'mu', 'kuch', 'bosh', 'aylMax', 'aylKuch', 'cda', 'cla'];
  for (const [t, p] of Object.entries(MASHINALAR)) {
    assert.ok(KLASSLAR.includes(p.klass) && p.nom && p.izoh, t); for (const n of son) assert.ok(p[n] > 0 && Number.isFinite(p[n]), `${t}.${n}`); assert.ok(Number.isFinite(p.mx) && p.uzatma.length >= 4, t); if (p.rang) assert.ok(RANGLAR.includes(p.rang), t); assert.ok(MANBA[t]?.[0] in DVIGATEL, `${t}: ovoz`);
    if (!(t in SHAKLLAR)) for (const f of [t, t + '-uzoq']) assert.ok(fs.existsSync(new URL(`../modellar/${f}.glb`, import.meta.url)), f);
    const q = korsatkich(t); assert.ok(q.tezlik > 150 && q.yuz > 2 && q.yuz < 8 && q.ushlash > .8, `${t}: ${JSON.stringify(q)}`);
  }
  assert.equal(new Set(Object.values(MASHINALAR).map(p => p.nom)).size, Object.keys(MASHINALAR).length);
});
for (const t in SHAKLLAR) test(`${t}: kodda yasalgan kuzov butun, o‘lchami fizikaga mos`, () => {
  const p = MASHINALAR[t]; for (const uzoq of [false, true]) {
    const g = kuzov(SHAKLLAR[t], null, uzoq); let n = 0; const nom = new Set(); g.updateMatrixWorld(true);
    g.traverse(o => { if (!o.isMesh) return; nom.add(o.material.name); n += o.geometry.index.count / 3; for (const a of [o.geometry.attributes.position, o.geometry.attributes.normal]) assert.ok(a.array.every(Number.isFinite), `${t} ${o.material.name}`); for (const i of o.geometry.index.array) assert.ok(i < o.geometry.attributes.position.count) });
    for (const m of ['boyoq', 'oyna', 'stop', 'led']) assert.ok(nom.has(m), `${t}: ${m}`); assert.deepEqual(g.children.map(o => o.name).filter(x => x.startsWith('gild')).sort(), ['gildFL', 'gildFR', 'gildRL', 'gildRR']); assert.ok(n < (uzoq ? 13000 : 48000), `${t}: ${n} uchburchak`);
    const q = new T.Box3().setFromObject(g); assert.ok(Math.abs(q.max.x - q.min.x - p.uzun) < .16, `${t} uzunligi ${(q.max.x - q.min.x).toFixed(2)}`); assert.ok(q.min.y > -.01 && q.min.y < .02, `${t}: g‘ildirak yerda, ${q.min.y}`);
  }
});
test('klass almashganda o‘yinchiga o‘sha klassdan mashina beriladi, avvalgi tanlovi eslab qolinadi', () => {
  for (const t in MASHINALAR) for (const k of KLASSLAR) assert.equal(MASHINALAR[mosMashina(k, t)].klass, k); for (const x of BUZUQ) { assert.equal(MASHINALAR[mosMashina('B', x)]?.klass, 'B'); assert.ok(typeof mosMashina(x, 'jiguli') === 'string' && MASHINALAR[mosMashina(x, x)]) }
  const o = { mashina: 'aventador', gt: true }; assert.ok(klassga(o, 'C')); assert.equal(o.gt, false); assert.equal(klassga(o, 'C'), false); klassga(o, 'S'); assert.deepEqual([o.mashina, o.gt], ['aventador', true]);
});
test('server: xona klassi', { timeout: 20000 }, async t => {
  const s = await yoq(); t.after(() => s.p.kill()); const kir = async m => { const c = new Mijoz(s.port); await c.ochiq; const q = c.kutish('kirdi'); c.yubor(m); await q; await kut(60); return c };
  const a = await kir({ t: 'yarat', ism: 'A', mashina: 'supra' }), klass = c => a.xona.oy.find(o => o.id === c.id).mashina, bor = () => a.xona.oy.every(o => MASHINALAR[o.mashina].klass === a.xona.klass); assert.equal(a.xona.klass, 'B', 'egasining mashinasi klassi');
  const b = await kir({ t: 'kir', kod: a.kod, ism: 'B', mashina: 'chiron' }), c = await kir({ t: 'kir', kod: a.kod, ism: 'C', mashina: 'skyline' }); assert.ok(bor()); assert.equal(klass(c), 'skyline', 'klassi mos bo‘lsa mashinasi qoladi');
  const eski = klass(b); b.yubor({ t: 'tanla', mashina: 'p1' }); b.yubor({ t: 'sozla', klass: 'S' }); await kut(80); assert.equal(klass(b), eski, 'boshqa klass mashinasi berilmaydi'); assert.equal(a.xona.klass, 'B', 'klassni faqat xona egasi almashtiradi');
  b.yubor({ t: 'tanla', mashina: 'impreza' }); await kut(80); assert.equal(klass(b), 'impreza'); b.yubor({ t: 'tayyor', v: true }); a.yubor({ t: 'sozla', klass: 'A' }); await kut(80); assert.equal(a.xona.klass, 'A'); assert.ok(bor()); assert.equal(a.xona.oy.find(o => o.id === b.id).tayyor, false, 'mashinasi almashgan qayta tayyor bo‘ladi');
  for (const k of ['Z', '__proto__', 5, null, ['S']]) a.yubor({ t: 'sozla', klass: k }); await kut(80); assert.equal(a.xona.klass, 'A'); a.yubor({ t: 'sozla', klass: 'B' }); await kut(80); assert.equal(klass(b), 'impreza', 'avvalgi tanlov qaytadi');
  for (const m of [b, c]) m.yubor({ t: 'tayyor', v: true }); await kut(60); const q = a.kutish('start'); a.yubor({ t: 'boshla' }); await q; a.yubor({ t: 'sozla', klass: 'S' }); await kut(80); assert.equal(a.xona.klass, 'B', 'poyga paytida almashmaydi'); for (const m of [a, b, c]) m.ws.terminate();
});
test('server: buzuq mashina va klass qiymatlari serverni to‘xtatmaydi', { timeout: 30000 }, async t => {
  const s = await yoq(); let olik = false; s.p.on('exit', () => olik = true); t.after(() => s.p.kill()); const kir = async m => { const c = new Mijoz(s.port); await c.ochiq; const q = c.kutish('kirdi'); c.yubor(m); await q; await kut(40); return c };
  const butun = c => c.xona.oy.every(o => typeof o.mashina === 'string' && MASHINALAR[o.mashina]?.klass === c.xona.klass);
  for (const x of BUZUQ) { const a = await kir({ t: 'yarat', ism: 'A', mashina: x, gt: x }), b = await kir({ t: 'kir', kod: a.kod, ism: 'B', mashina: x }); assert.equal(a.xona.klass, 'C'); assert.ok(a.xona.oy.length === 2 && butun(a), JSON.stringify(x)); for (const m of [a, b]) m.ws.terminate() }
  const a = await kir({ t: 'yarat', ism: 'A', mashina: 'supra' }), b = await kir({ t: 'kir', kod: a.kod, ism: 'B', mashina: ['jiguli'] });
  for (const x of BUZUQ) { a.yubor({ t: 'sozla', klass: x }); for (const m of [a, b]) m.yubor({ t: 'tanla', mashina: x, gt: true }) } await kut(150); assert.equal(a.xona.klass, 'B'); assert.equal(a.xona.oy[0].mashina, 'supra'); assert.ok(butun(a));
  a.yubor({ t: 'sozla', klass: 'S' }); await kut(80); assert.equal(a.xona.klass, 'S'); assert.ok(butun(a)); b.yubor({ t: 'tayyor', v: true }); await kut(60); const q = [a, b].map(m => m.kutish('start')); a.yubor({ t: 'boshla' }); const [x] = await Promise.all(q); assert.equal(x.joy.length, 2);
  await kut(5000); assert.equal(olik, false, 'server ishlab turibdi'); assert.equal((await fetch(`http://localhost:${s.port}/holat`)).status, 200); assert.equal(a.xona.holat, 'poyga'); for (const m of [a, b]) m.ws.terminate();
});
