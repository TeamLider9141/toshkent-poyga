// Dvigatel ovozlari: har mashinaga fayl bor, halqalar butun va choksiz, server ularni beradi.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DVIGATEL, CHASTOTA } from '../ovozlar/royxat.js'; import { MASHINALAR } from '../umumiy/mashinalar.js'; import { MANBA } from '../ovozlar/manba.js'; import { yoq } from './mijoz.mjs'; import { Mashina } from '../umumiy/fizika.js'; import { YOL, nuqta, yangiTegish } from '../umumiy/yol.js';
const oqi = tur => fs.readFileSync(new URL(`../ovozlar/${tur}.wav`, import.meta.url));
test('har mashinaning o‘z ovozi bor, butun aylanish oralig‘ini qoplaydi', () => {
  // Yozuvi yo‘q mashina boshqasinikini chaladi, lekin har birining dvigateli, balandligi yoki tiniqligi boshqacha.
  const xil = Object.keys(MASHINALAR).map(t => { const m = MANBA[t]; assert.ok(m && m[0] in DVIGATEL && m[3], t); const a = DVIGATEL[m[0]].map(h => h[0]); assert.ok(MASHINALAR[t].aylMax * m[1] < Math.max(...a) * 1.45, `${t}: juda baland`); return m.join() }); assert.equal(new Set(xil).size, xil.length);
  for (const tur in DVIGATEL) for (const gaz of [1, 0]) {
    const a = DVIGATEL[tur].filter(h => h[1] === gaz).map(h => h[0]); assert.deepEqual(a, [...a].sort((x, y) => x - y), `${tur}: aylanish tartibi`);
    assert.ok(a.length >= 5 && a[0] < 1100 && a.at(-1) > MASHINALAR[tur].aylMax * .9, `${tur}: ${a[0]}..${a.at(-1)}`);
  }
});
test('halqalar faylga aniq sig‘adi, to‘liq sikl va choksiz', () => {
  for (const tur in DVIGATEL) {
    const f = oqi(tur); assert.equal(f.toString('latin1', 0, 4) + f.toString('latin1', 8, 12), 'RIFFWAVE'); assert.equal(f.readUInt32LE(24), CHASTOTA); assert.equal(f.readUInt16LE(22), 1);
    const x = new Int16Array(f.buffer.slice(f.byteOffset + 44, f.byteOffset + f.length)); let oxir = 0;
    for (const [ayl, , bosh, n, kuch] of DVIGATEL[tur]) {
      assert.equal(bosh, oxir); oxir += n; assert.ok(kuch > 0 && kuch < 1.5); const sikl = n / CHASTOTA * ayl / 120; assert.ok(Math.abs(sikl - Math.round(sikl)) < .01, `${tur} ${ayl}: ${sikl} sikl`);
      let eng = 0; for (let i = bosh + 1; i < bosh + n; i++) eng = Math.max(eng, Math.abs(x[i] - x[i - 1])); assert.ok(eng > 100, 'jim emas'); assert.ok(Math.abs(x[bosh] - x[bosh + n - 1]) <= eng, `${tur} ${ayl}: chokda sakrash`);
    }
    assert.equal(oxir, x.length);
  }
});
test('server ovozlarni beradi', async t => {
  const s = await yoq(); t.after(() => s.p.kill());
  for (const tur in DVIGATEL) { const r = await fetch(`http://localhost:${s.port}/ovozlar/${tur}.wav`); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'audio/wav'); assert.equal((await r.arrayBuffer()).byteLength, oqi(tur).length) }
  assert.equal((await fetch(`http://localhost:${s.port}/ovozlar/royxat.js`)).status, 200); assert.equal((await fetch(`http://localhost:${s.port}/ovozlar/yoz.cpp`)).status, 404);
});
test('devorga suyanib ketganda bitta tiq, taqirlamaydi', () => {
  // Haydovchi gazni qo‘yib yubormay, rulni devorga burib turadi. Doim burilgan va bosib-qo‘yib yurgan holat.
  for (const tur in DVIGATEL) for (const rul of [() => 1, t => t % .5 < .25 ? 1 : 0]) {
    const a = nuqta(30, 5), m = new Mashina(tur, YOL); m.x = a.x; m.z = a.z; m.yaw = a.yaw; m.u = 28; let tiq = 0, tegib = 0;
    for (let i = 0; i < 720; i++) { m.kadr({ gaz: 1, rul: rul(i / 60) }, 1 / 60); const d = m.devorga || 0; m.devorga = 0; if (m.devorTomon) tegib++; if (yangiTegish(m, d, i * 1000 / 60)) tiq++ }
    assert.ok(tegib > 400, `${tur}: devorga suyanmadi`); assert.equal(tiq, 1, `${tur}: ${tiq} marta`);
  }
  const m = { devorTomon: 1 }; assert.equal(yangiTegish(m, 5, 0), 5); assert.equal(yangiTegish(m, 9, 50), 0); m.devorTomon = 0; assert.equal(yangiTegish(m, 0, 400), 0); m.devorTomon = -1; assert.equal(yangiTegish(m, 6, 1500), 6, 'yangi tegish yana eshitiladi');
});
