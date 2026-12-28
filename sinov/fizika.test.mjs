// Fizika chegaralari: keyingi sozlashlar boshqaruvni buzmasin. Sonlar sinov/olchov.mjs bilan o‘lchangan.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Mashina, toqnash, QADAM } from '../umumiy/fizika.js'; import { MASHINALAR } from '../umumiy/mashinalar.js'; import { YOL, DEVOR, nuqta, yaqin, teskariVaqt, TESKARI } from '../umumiy/yol.js'; import * as O from './olchov.mjs'; import { aylana } from './aylana.mjs';
for (const tur of Object.keys(MASHINALAR)) test(tur, () => {
  const y = () => new Mashina(tur), or = (x, a, b, n) => assert.ok(x >= a && x <= b, `${n}: ${x.toFixed(2)}, kerak ${a}..${b}`);
  const t = O.tormoz(y, 100); or(t.yol, 26, 38, 'tormoz 100-0, m'); or(t.slip * 100, 5, 20, 'tormozda sirpanish, %');
  for (const v of [80, 140, 180]) { const b = O.burilish(y, v); or(b.yonG, 0.95, 1.5, 'yon kuch'); or(b.beta, 0, 12, 'β'); or(b.af, 3, 11, 'old sirpanish'); or(O.silkinish(y, v).qoldiq, 0, 35, 'FMVSS 126 qoldiq'); or(O.silkinish(y, v).beta, 0, 12, 'silkinish β'); or(O.tormozBurilishda(y, v).beta, 0, 15, 'burilishda tormoz β') }
  const s = O.sirpanish(y); or(s.beta, 15, 75, 'qo‘l tormozi β'); or(s.oxir, 0, 5, 'sirpanishdan qaytish'); or(O.kadrFarqi(y), 0, 0.05, 'kadr tezligi farqi, m'); or(O.joyida(y), 3.5, 7, 'eng kichik radius');
});
test('aylana vaqtlari teng', () => { const v = Object.keys(MASHINALAR).map(t => aylana(t, 0.8)); for (const r of v) assert.equal(r.urildi, 0); const q = v.map(r => r.ikki); assert.ok(Math.max(...q) / Math.min(...q) < 1.02, q.map(x => x.toFixed(2)).join(' ')) });
test('devordan o‘tib ketmaydi', () => { for (const a of [0.2, 0.7, 1.57]) for (const v of [20, 50, 80]) { const m = new Mashina('bmw', YOL), n = nuqta(200, 0); m.qoy(n.x, n.z, n.yaw + a, v); for (let i = 0; i < 480; i++) { m.kadr({ gaz: 1 }, QADAM); assert.ok(Math.abs(yaqin(m.x, m.z).d) < DEVOR + 0.5 && Number.isFinite(m.x + m.u + m.r)) } } });
// Ikki qurilma bitta to‘qnashuvni alohida hisoblaydi: ikkalasi ajralishi va energiya qo‘shilmasligi kerak.
test('ikki mashina to‘qnashuvi', () => { for (const [dx, dz, v1, v2] of [[7, 0.5, 40, 20], [0, 2.4, 40, 40], [9, 0, 30, -30]]) { const a = new Mashina('bmw'), b = new Mashina('jiguli'); a.qoy(0, 0, dz > 2 ? -0.1 : 0, v1); b.qoy(dx, dz, 0, Math.abs(v2)); if (v2 < 0) b.yaw = Math.PI; const E0 = a.p.massa * v1 * v1 + b.p.massa * v2 * v2; let tegdi = 0;
  for (let i = 0; i < 300; i++) { a.kadr({}, QADAM); b.kadr({}, QADAM); const f = m => ({ tur: m.tur, x: m.x, z: m.z, yaw: m.yaw, vx: m.vx, vz: m.vz, r: m.r }), fa = f(a), fb = f(b); tegdi += toqnash(a, fb) > 0; toqnash(b, fa) } assert.ok(tegdi > 0, 'tegishi kerak'); const E = m => m.p.massa * m.tezlik ** 2; assert.ok(E(a) + E(b) <= E0 * 1.02, 'energiya oshmaydi'); for (const m of [a, b]) assert.ok(Math.abs(m.r) < 4 && Number.isFinite(m.x)) } });
// Teskari ketgan mashina o‘zi oldinga qaratiladi, lekin orqaga yurish, burilib ketish va to‘g‘ri yurish bunga sabab bo‘lmasin.
test('teskari yurish aniqlanadi', () => {
  const yur = (burchak, v, k, sek) => { const m = new Mashina('bmw', YOL), n = nuqta(60, 0); m.qoy(n.x, n.z, n.yaw + burchak, v); let t = 0, eng = 0; for (let i = 0; i < sek * 60; i++) { m.kadr(k, 1 / 60); t = teskariVaqt(m, yaqin(m.x, m.z), k.gaz, t, 1 / 60); eng = Math.max(eng, t) } return eng };
  assert.ok(yur(Math.PI, 20, { gaz: 1 }, 2) > TESKARI, 'teskari haydash'); assert.ok(yur(Math.PI, 0, { gaz: 1 }, 2) > TESKARI, 'teskari turib gaz bosish'); assert.equal(yur(Math.PI, 0, {}, 2), 0, 'teskari turibdi, gaz yo‘q');
  assert.equal(yur(0, 20, { gaz: 1 }, 2), 0, 'to‘g‘ri yurish'); assert.equal(yur(0, 0, { tormoz: 1 }, 2), 0, 'orqaga yurish'); assert.equal(yur(Math.PI, 0, { tormoz: 1 }, 2), 0, 'teskari turib orqaga yurish'); assert.equal(yur(Math.PI, -20, { gaz: 1 }, .5), 0, 'aylanib ketib, hali oldinga sirpanyapti');
});
