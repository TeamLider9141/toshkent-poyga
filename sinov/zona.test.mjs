// Zonalar: har trassaning shakli, aslaha qatorlari, zona tanlash qoidasi va bir serverda turli zonadagi xonalar.
import { describe, test } from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto';
import * as Y from '../umumiy/yol.js'; import * as Q from '../umumiy/qurol.js'; import { ZONALAR, ASOSIY_ZONA } from '../umumiy/zonalar.js'; import { MASHINALAR } from '../umumiy/mashinalar.js';
import { yoz } from '../umumiy/tarmoq.js'; import { yoq, Mijoz, xonaOch, kut, hozir } from './mijoz.mjs'; import { aylana } from './aylana.mjs';
const SHAHAR = { uzunlik: 1882.5296916691927, iz: '1766b0047f47' };
const IDLAR = Object.keys(ZONALAR), egrilik = s => Math.abs(Y.K[Math.floor(((s % Y.UZUNLIK + Y.UZUNLIK) % Y.UZUNLIK) / Y.H) % Y.N]);

describe('trassalar', () => {
  test('shahar trassasi avvalgidek qolgan', () => {
    Y.yolTanla('shahar'); assert.equal(Y.N, 941); assert.ok(Math.abs(Y.UZUNLIK - SHAHAR.uzunlik) < 1e-6); assert.equal(iz(), SHAHAR.iz);
  });
  for (const id of IDLAR) test(`${id}: yopiq, silliq, kesishmaydi`, () => {
    Y.yolTanla(id); assert.equal(Y.yolId, id); const { N, H, X, Z, UZUNLIK } = Y; assert.ok(UZUNLIK > 1400 && UZUNLIK < 2400, `uzunligi ${UZUNLIK}`);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, l = Math.hypot(X[j] - X[i], Z[j] - Z[i]); assert.ok(l > H * .9 && l < H * 1.02, `${i}-nuqta orasi ${l}`) }
    const eng = Math.max(...Y.K.map(Math.abs)); assert.ok(1 / eng > Y.DEVOR + 4, `eng tik burilish radiusi ${1 / eng}`);
    // Alohida bo‘laklar bir-biridan uzoq: devorlar va manzara ustma-ust tushmaydi.
    for (let i = 0; i < N; i += 2) for (let j = i + 1; j < N; j += 2) if (Math.min(j - i, N - j + i) * H > 120) { const d = Math.hypot(X[i] - X[j], Z[i] - Z[j]); assert.ok(d > 45, `${i * H | 0} va ${j * H | 0} m orasi ${d.toFixed(1)} m`) }
    for (let s = -70; s < 100; s += 2) assert.ok(egrilik(s) < .004, `start to‘g‘ri yo‘lda: ${s} m`);
  });
  test('aslaha qatorlari: 12 tadan, to‘g‘ri joyda, yo‘l ustida', () => {
    for (const id of IDLAR) {
      Y.yolTanla(id); const B = Q.BUYUMLAR; assert.equal(B.length, 36, id); let old = 0;
      for (let q = 0; q < 12; q++) { const r = B.filter(b => b.q === q); assert.equal(r.length, 3); assert.ok(r[0].s - old > 60, `${id}: ${r[0].s} m qatori oldingisiga yaqin`); old = r[0].s; for (let d = -6; d <= 6; d += 2) assert.ok(egrilik(r[0].s + d) < .006, `${id}: ${r[0].s} m qatori burilishda`) }
      for (const b of B) { const y = Y.yaqin(b.x, b.z); assert.ok(Math.abs(y.d) < Y.EN - 1 && Math.abs(y.d - b.d) < .1, `${id}: ${b.s} m yo‘ldan tashqarida`) }
      assert.ok(old < Y.UZUNLIK - 40);
    }
  });
  test('almashish: qiymatlar birga almashadi, noma’lum id asosiyga tushadi', () => {
    Y.yolTanla('chimyon'); const n = Y.N, b = Q.BUYUMLAR; Y.yolTanla('tungi'); assert.notEqual(Y.N, n); assert.notEqual(Q.BUYUMLAR, b); assert.equal(Y.X.length, Y.N);
    Y.yolTanla('chimyon'); assert.equal(Y.N, n); assert.equal(Q.BUYUMLAR, b, 'saqlangani qaytadi'); Y.yolTanla('__proto__'); assert.equal(Y.yolId, ASOSIY_ZONA);
  });
  test('avtopilot har zonada devorga tegmay aylanadi', () => {
    for (const id of IDLAR) { Y.yolTanla(id); for (const t of Object.keys(MASHINALAR)) { const r = aylana(t, .7); assert.ok(r.ikki > 25 && r.ikki < 110, `${id} ${t}: ${r.ikki} s`); assert.equal(r.urildi, 0, `${id} ${t} devorga tegdi`) } } Y.yolTanla(ASOSIY_ZONA);
  });
});

describe('zona tanlash', { concurrency: true }, () => {
  test('faqat xona egasi, faqat ro‘yxatdagi zona, poyga paytida almashmaydi, uzilib qaytganda tiklanadi', async t => {
    const s = await yoq(); t.after(() => s.p.kill()); const [a, b] = await xonaOch(s.port, 2), ber = async (m, x) => { m.yubor({ t: 'sozla', ...x }); await kut(80); return [b.xona.zona, b.xona.aylana] };
    assert.deepEqual([b.xona.zona, b.xona.aylana], [ASOSIY_ZONA, 3]);
    assert.deepEqual(await ber(a, { zona: 'chimyon' }), ['chimyon', 3]); assert.deepEqual(await ber(a, { aylana: 5 }), ['chimyon', 5]); assert.deepEqual(await ber(a, { aylana: 2, zona: 'tungi' }), ['tungi', 2]);
    assert.deepEqual(await ber(b, { zona: 'shahar', aylana: 1 }), ['tungi', 2], 'mehmon o‘zgartira olmaydi');
    for (const z of ['__proto__', 'toString', 'oy', 7, null, ['shahar'], {}]) assert.deepEqual(await ber(a, { zona: z }), ['tungi', 2]);
    b.yubor({ t: 'tayyor', v: true }); await kut(60); const q = b.kutish('start'); a.yubor({ t: 'boshla' }); assert.equal((await q).zona, 'tungi');
    assert.deepEqual(await ber(a, { zona: 'shahar' }), ['tungi', 2], 'poyga paytida almashmaydi');
    b.ws.terminate(); await kut(100); const c = new Mijoz(s.port); await c.ochiq; const st = c.kutish('start'); c.yubor({ t: 'qayt', kod: b.kod, kalit: b.kalit }); assert.equal((await st).zona, 'tungi'); assert.equal(c.xona.zona, 'tungi'); a.ws.terminate(); c.ws.terminate();
  });
  // Besh xona bir vaqtda besh xil trassada: har birida aylana o‘z uzunligi bo‘yicha sanaladi, aslahalar o‘z trassasidan olinadi.
  test('turli zonadagi xonalar bir-biriga ta’sir qilmaydi', { timeout: 60000 }, async t => {
    const s = await yoq(); t.after(() => s.p.kill()); const zon = ['shahar', 'chimyon', 'samarqand', 'qizilqum', 'tungi'];
    const X = await Promise.all(zon.map(async z => { const c = await xonaOch(s.port, 2); c[0].yubor({ t: 'sozla', aylana: 1, zona: z }); c[1].yubor({ t: 'tayyor', v: true }); await kut(80); return { z, c } }));
    await Promise.all(X.map(async x => { const q = x.c.map(m => m.kutish('start')); x.c[0].yubor({ t: 'boshla' }); [x.st] = await Promise.all(q); assert.equal(x.st.zona, x.z) }));
    const v = [92, 87], soat = X.flatMap(x => x.c.map((m, i) => setInterval(() => {
      const t = m.soat.hozir(hozir()), T = (t - x.st.vaqt) / 1000; if (T < 0 || m.ws.readyState !== 1) return; Y.yolTanla(x.z); const n = Y.nuqta(Y.startJoy(i).s + v[i] * T, i ? 4.3 : 0);
      m.yubor(yoz({ ...n, vx: Math.cos(n.yaw) * v[i], vz: -Math.sin(n.yaw) * v[i], r: 0, rul: 0, ayl: 5000, iz: 0, uz: 3, orqaga: false }, { gaz: 1 }, t, 0));
    }, 30))); t.after(() => soat.forEach(clearInterval));
    await Promise.all(X.map(async x => {
      const n = await x.c[0].kutish('natija', 40000); Y.yolTanla(x.z); const L = Y.UZUNLIK, B = Q.BUYUMLAR;
      n.j.forEach(p => { const i = x.c.findIndex(m => m.id === p.id), kerak = (L - Y.startJoy(i).s) / v[i] * 1000; assert.ok(Math.abs(p.vaqt - kerak) < 60, `${x.z}: ${p.vaqt} ≈ ${kerak}`) }); assert.deepEqual(n.j.map(p => p.id), [x.c[0].id, x.c[1].id]);
      const oldi = x.c[0].kel.filter(m => m.t === 'oldi'); assert.ok(oldi.length >= 6, `${x.z}: ${oldi.length} ta aslaha olindi`); for (const o of oldi) assert.equal(B[o.b].d, o.id === x.c[0].id ? 0 : 4.3, `${x.z}: boshqa yo‘lakdagi aslaha`);
    }));
    Y.yolTanla(ASOSIY_ZONA); for (const x of X) for (const m of x.c) m.ws.terminate();
  });
});
// Shahar shakli o‘zgarmasin: nuqtalarning santimetrgacha yaxlitlangan izi.
function iz() { const h = createHash('sha1'); for (let i = 0; i < Y.N; i++) h.update(`${Math.round(Y.X[i] * 100)},${Math.round(Y.Z[i] * 100)};`); return h.digest('hex').slice(0, 12) }
