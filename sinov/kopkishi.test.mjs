// Bir necha haqiqiy odam: uzilish, sahifani yangilash, egasi ketishi, tayyor bo‘lmagan mehmon, kutish vaqti va buzuq xabarlar.
import { describe, test } from 'node:test'; import assert from 'node:assert/strict'; import WebSocket from 'ws'; import net from 'node:net'; import { once } from 'node:events';
import { yoq, Mijoz, kut, hozir } from './mijoz.mjs'; import { YOL, nuqta, startJoy, UZUNLIK } from '../umumiy/yol.js'; import { BUYUMLAR } from '../umumiy/qurol.js'; import { yoz, oqi, Uzoq, Soat } from '../umumiy/tarmoq.js'; import { Mashina } from '../umumiy/fizika.js'; import { haydovchi } from './avtopilot.mjs'; import { Jang } from '../jang.js'; import { urug } from './bot-poyga.mjs';

const muhit = async (t, e = {}) => { const s = await yoq(e); s.mij = []; t.after(() => { for (const m of s.mij) { clearInterval(m.yurish); m.ws.terminate() } s.p.kill() }); return s };
const kir = async (s, m, k) => { const c = new Mijoz(s.port, k); s.mij.push(c); await c.ochiq; const q = c.kutish(x => x.t === 'kirdi' || x.t === 'yopiq' || x.t === 'xato'); c.yubor(m); c.javob = await q; await c.vaqt(4); return c };
const xona = async (s, n, q = {}) => { const c = [await kir(s, { t: 'yarat', ism: 'Bosh', mashina: 'jiguli', ...q })]; while (c.length < n) c.push(await kir(s, { t: 'kir', kod: c[0].kod, ism: 'Mehmon' + c.length, mashina: 'jiguli' })); return c };
const qayt = (s, c) => kir(s, { t: 'qayt', kod: c.kod, kalit: c.kalit }), uz = async c => { clearInterval(c.yurish); c.ws.terminate(); await kut(60) };
const boshla = async (c, aylana = 1) => { c[0].yubor({ t: 'sozla', aylana }); for (const m of c.slice(1)) m.yubor({ t: 'tayyor', v: true }); await kut(60); const q = c.map(m => m.kutish('start')); c[0].yubor({ t: 'boshla' }); const [x] = await Promise.all(q); for (const m of c) m.s0 = startJoy(x.joy.indexOf(m.id)).s; return x };
const holat = (m, x, s, v = 0, t = m.soat.hozir(hozir()), d = 0, sak = 0) => { const n = nuqta(s, d); return yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * v, vz: -Math.sin(n.yaw) * v, r: 0, rul: 0, ayl: 5000, iz: 0, uz: 3, orqaga: false }, { gaz: 1 }, t, sak) };
// v tezlikda yuradi, toxta metrda to‘xtab qoladi (lekin holat yuborib turadi).
const yur = (m, x, v, toxta = Infinity) => { clearInterval(m.yurish); m.yurish = setInterval(() => { const T = (m.soat.hozir(hozir()) - x.vaqt) / 1000; if (T >= 0 && m.ws.readyState === 1) m.yubor(holat(m, x, m.s = Math.min(m.s0 + v * T, toxta), m.s === toxta ? 0 : v)) }, 33) };
const startgacha = (m, x, q = 0) => kut(Math.max(0, x.vaqt - m.soat.hozir(hozir()) + q));

describe('ko‘p kishi', { concurrency: true }, () => {
test('yolg‘iz o‘yinchi sahifani yangilasa, poyga davom etadi', { timeout: 30000 }, async t => {
  const s = await muhit(t), [a] = await xona(s, 1), x = await boshla([a]); yur(a, x, 80); await startgacha(a, x, 3000); const m = a.bosib.get(a.id); await uz(a); await kut(2500);
  const b = await qayt(s, a), st = b.kel.find(k => k.t === 'start'); assert.equal(b.xona.holat, 'poyga'); assert.ok(st, 'start qayta keladi'); assert.ok(Math.abs(st.davom.bosib - m) < 15, `${st.davom.bosib} ≈ ${m}`);
});
test('uzilganda tugagan poyga: qaytganga natija va marraga yetganlar keladi', { timeout: 60000 }, async t => {
  const s = await muhit(t, { JOY: '3000' }), c = await xona(s, 3), x = await boshla(c), [a, b, d] = c; yur(a, x, 90); yur(b, x, 88); yur(d, x, 60); await startgacha(a, x, 2000); await uz(d);
  await a.kutish(m => m.t === 'marra' && m.id === a.id, 40000); await uz(a); const a2 = await qayt(s, a); assert.deepEqual(a2.kel.find(k => k.t === 'start')?.davom.marralar?.map(m => m.id), [a.id], 'marra xabari qayta keladi');
  if (!b.kel.some(m => m.t === 'natija')) await b.kutish('natija', 9000); const d2 = await qayt(s, d); assert.equal(d2.javob.t, 'kirdi', 'xonadagi joyi saqlanadi'); assert.ok(d2.kel.some(k => k.t === 'natija'), 'natija keladi');
});
test('to‘planib qolgan paketlar o‘yinchini chiqarib yubormaydi, to‘xtovsiz oqim esa uziladi', { timeout: 30000 }, async t => {
  const s = await muhit(t), c = await xona(s, 2), x = await boshla(c), [a, b] = c; await startgacha(a, x, 5000); const t0 = x.vaqt + 100;
  for (let i = 0; i < 145; i++) a.yubor(holat(a, x, a.s0 + i * 33 / 1000 * 40, 40, t0 + i * 33)); await kut(400);// 5 s lik Wi-Fi to‘xtashidan keyin hammasi birdan keladi
  assert.equal(a.ws.readyState, 1, 'ulanish saqlanadi'); assert.ok(b.bosib.get(a.id) > 150, `${b.bosib.get(a.id)} m`);
  const q = setInterval(() => { for (let i = 0; i < 60; i++) b.yubor({ t: 'yo‘q' }) }, 50); for (let i = 0; i < 80 && b.ws.readyState === 1; i++) await kut(100); clearInterval(q); assert.notEqual(b.ws.readyState, 1, 'oqim uziladi');
});
test('bitta joy ikki oynada: eskisi xabar oladi, talashish yo‘q', async t => {
  const s = await muhit(t), [a] = await xona(s, 1), b = await qayt(s, a); await kut(150); assert.ok(a.kel.some(k => k.t === 'yopiq'), 'eski oynaga xabar'); assert.equal(b.ws.readyState, 1); assert.equal(b.xona.oy.length, 1); assert.ok(a.ws.readyState >= 2);
});
test('egasi lobbida uzilsa: egalik o‘tadi, joyi esa saqlanadi', { timeout: 40000 }, async t => {
  const s = await muhit(t, { EGA: '1000' }), [a, b, d] = await xona(s, 3); await uz(a); const q = await b.kutish(m => m.t === 'xona' && m.bosh === b.id, 6000); assert.equal(q.oy.length, 3); await kut(11000);
  const a2 = await qayt(s, a); assert.equal(a2.javob.t, 'kirdi', 'telefon qulfi ochilganda joyi turibdi'); assert.equal(a2.id, a.id); assert.equal(a2.xona.bosh, b.id);
});
test('jim o‘tirgan ega: hamma tayyor bo‘lsa, ogohlantiriladi, keyin egalik tayyor odamga o‘tadi', { timeout: 30000 }, async t => {
  const s = await muhit(t, { EGA_JIM: '4000' }), [a, b, d] = await xona(s, 3); b.yubor({ t: 'tayyor', v: true }); await kut(5500); assert.equal(b.xona.bosh, a.id, 'bitta odam tayyor emas: ega aybdor emas');
  const t0 = hozir(); d.yubor({ t: 'tayyor', v: true }); await b.kutish(m => m.t === 'xona' && m.bosh === b.id, 11000); const k = hozir() - t0; assert.ok(k > 3900 && k < 8500, `oxirgi odam tayyor bo‘lgandan ${k} ms keyin`); await kut(60);
  const e = m => m.kel.filter(q => q.t === 'eslat').map(q => q.m); assert.equal(e(a).length, 2, 'egasi avval ogohlantiriladi'); for (const m of [b, d]) { assert.equal(e(m).length, 1); assert.match(e(m)[0], /Mehmon1/) }
  await kut(6500); assert.equal(a.xona.bosh, b.id, 'egalik sakrab yurmaydi'); assert.equal(a.xona.oy.length, 3); const q = Promise.all([b.kutish('start'), d.kutish('start')]); b.yubor({ t: 'boshla', majbur: true }); await q;
});
test('band yoki yolg‘iz ega almashtirilmaydi', { timeout: 30000 }, async t => {
  const s = await muhit(t, { EGA_JIM: '3000' }), c = await xona(s, 2), y = await xona(s, 1, { botlar: 3 }), f = await xona(s, 2); c[1].yubor({ t: 'tayyor', v: true }); f[1].yubor({ t: 'tayyor', v: true });
  const q = setInterval(() => { c[0].yubor({ t: 'sozla', aylana: c[0].xona.aylana === 1 ? 2 : 1 }); f[0].yubor({ t: 'faol' }) }, 1000); await kut(9000); clearInterval(q);
  assert.equal(c[1].xona.bosh, c[0].id, 'sozlayotgan ega'); assert.equal(f[1].xona.bosh, f[0].id, 'ekranga tegib turgan ega'); assert.equal(y[0].xona.bosh, y[0].id, 'botlar bilan yolg‘iz ega'); for (const m of [...c, ...y, ...f]) assert.ok(!m.kel.some(k => k.t === 'eslat'));
});
test('to‘la xonada uzilib qolganning joyi yangi odamga beriladi', { timeout: 20000 }, async t => {
  const s = await muhit(t, { EGA: '500' }), c = await xona(s, 8); await uz(c[3]); await kut(700); const y = await kir(s, { t: 'kir', kod: c[0].kod, ism: 'Yangi' }); assert.equal(y.javob.t, 'kirdi'); assert.equal(y.xona.oy.length, 8); assert.ok(!y.xona.oy.some(o => o.ism === 'Mehmon3'));
});
test('brauzer yopilib, kod bilan qayta kirilsa eski joyiga qaytadi', { timeout: 20000 }, async t => {
  const s = await muhit(t), c = await xona(s, 2), x = await boshla(c); await uz(c[1]); const b = await kir(s, { t: 'kir', kod: c[0].kod, ism: 'Mehmon1', mashina: 'jiguli', kalit: c[1].kalit }); assert.equal(b.id, c[1].id); assert.equal(b.xona.oy.length, 2); assert.ok(b.kel.some(k => k.t === 'start' && k.vaqt === x.vaqt));
  const d = await kir(s, { t: 'kir', kod: c[0].kod, ism: 'Mehmon1', kalit: c[1].kalit }); assert.notEqual(d.id, b.id, 'joyida o‘tirganning o‘rni olinmaydi'); assert.equal(b.ws.readyState, 1);
});
test('aloqa jimgina o‘lgan bo‘lsa ham, kalit bilan qayta kirgan odam ikkinchi joy olmaydi', { timeout: 30000 }, async t => {
  const s = await muhit(t), a = (await xona(s, 1))[0], S = [], p = net.createServer(c => { const u = net.connect(s.port, '127.0.0.1'); for (const q of [c, u]) q.on('error', () => { }); c.pipe(u); u.pipe(c); S.push([c, u]) }).listen(0); await once(p, 'listening'); t.after(() => { p.close(); for (const q of S.flat()) q.destroy() });
  const b = await kir({ port: p.address().port, mij: s.mij }, { t: 'kir', kod: a.kod, ism: 'Vali', mashina: 'jiguli' }); for (const [c, u] of S) { c.unpipe(u); u.unpipe(c); c.pause(); u.pause() }
  await kut(5000); const q = await kir(s, { t: 'kir', kod: a.kod, ism: 'Vali', mashina: 'jiguli', kalit: b.kalit }); assert.equal(q.id, b.id); assert.equal(q.xona.oy.length, 2);
});
test('uzilishda yarim aylanadan ko‘p yurgan o‘yinchi aylanasini yo‘qotmaydi', { timeout: 60000 }, async t => {
  const s = await muhit(t), c = await xona(s, 2), x = await boshla(c), v = 80, joy = m => -6 + v * (m.soat.hozir(hozir()) - x.vaqt) / 1000, yurgiz = m => { m.yurish = setInterval(() => { const p = joy(m); if (p > -6 && m.ws.readyState === 1) m.yubor(holat(m, x, p, v)) }, 33) };
  yurgiz(c[1]); await startgacha(c[1], x, 2000); await uz(c[1]); await kut(14000); const q = await qayt(s, c[1]); assert.equal(q.id, c[1].id); assert.ok(v * 14 > UZUNLIK / 2); yurgiz(q); await kut(700);
  const b = c[0].bosib.get(q.id), h = joy(c[0]); assert.ok(Math.abs(b - h) < 40, `server ${b?.toFixed(0)} m, haqiqiy ${h.toFixed(0)} m`);
});
test('tayyor bo‘lmagan mehmon hammani ushlab turmaydi', { timeout: 20000 }, async t => {
  const s = await muhit(t), [a, b, d] = await xona(s, 3); b.yubor({ t: 'tayyor', v: true }); await kut(60); let q = a.kutish('xato'); a.yubor({ t: 'boshla' }); assert.match((await q).m, /tayyor emas: Mehmon2/);
  q = Promise.all([a.kutish('start'), b.kutish('start')]); a.yubor({ t: 'boshla', majbur: true }); const [x] = await q; assert.deepEqual(x.joy, [a.id, b.id]); await kut(60); assert.ok(!d.kel.some(k => k.t === 'start'), 'mehmon lobbida qoladi'); assert.equal(d.xona.oy[2].poygada, false);
});
test('natijada egasi qaytmasa, xona o‘zi lobbiga o‘tadi', { timeout: 60000 }, async t => {
  const s = await muhit(t, { NATIJA: '1500' }), c = await xona(s, 2), x = await boshla(c); yur(c[0], x, 90); yur(c[1], x, 89); await c[1].kutish('natija', 40000); await c[1].kutish(m => m.t === 'xona' && m.holat === 'lobbi', 5000);
});
test('marraga yetmaganlar: masofa va taxminiy vaqt, sekin o‘yinchi cheklangan vaqt kutiladi', { timeout: 90000 }, async t => {
  const s = await muhit(t, { TURIB: '3000' }), c = await xona(s, 4), x = await boshla(c); yur(c[0], x, 90); yur(c[1], x, 70); yur(c[2], x, 30); yur(c[3], x, 50, 400);
  await c[0].kutish(m => m.t === 'marra' && m.id === c[0].id, 40000); const m0 = hozir(), n = await c[0].kutish('natija', 50000), T = hozir() - m0, j = id => n.j.find(q => q.id === id); assert.deepEqual(n.j.map(q => q.id), c.map(m => m.id).toSpliced(2, 2, ...n.j.slice(2).map(q => q.id)));
  assert.ok(T < 46000, `${T} ms`); assert.ok(j(c[1].id).vaqt); const k = j(c[2].id), kerak = (UZUNLIK - c[2].s0) / 30 * 1000; if (k.vaqt == null) assert.ok(Math.abs(k.taxmin - kerak) < 1500, `${k.taxmin} ≈ ${kerak}`); const q = j(c[3].id); assert.equal(q.vaqt, null); assert.equal(q.taxmin, null, 'to‘xtab qolganga vaqt taxmin qilinmaydi'); assert.ok(Math.abs(q.qoldi - (UZUNLIK - 400)) < 5, `${q.qoldi} m`);
});
test('hamma qolganlar to‘xtab qolsa, kutish erta tugaydi', { timeout: 60000 }, async t => {
  const s = await muhit(t, { TURIB: '3000' }), c = await xona(s, 2), x = await boshla(c); yur(c[0], x, 90); yur(c[1], x, 50, 300); await c[0].kutish(m => m.t === 'marra', 40000); const m0 = hozir(); await c[0].kutish('natija', 50000); assert.ok(hozir() - m0 < 5000, `${hozir() - m0} ms`);
});
test('qotib qolgan poyga kutayotgan odamni abadiy ushlamaydi, yolg‘iz turganga esa tegilmaydi', { timeout: 30000 }, async t => {
  const s = await muhit(t, { TURIB: '2000' }), [a] = await xona(s, 1), x = await boshla([a]); yur(a, x, 30, 60); await startgacha(a, x, 5500); assert.equal(a.xona.holat, 'poyga'); const b = await kir(s, { t: 'kir', kod: a.kod, ism: 'Kech' }); await b.kutish('natija', 5000);
});
test('bir buyumga ikki odam birga tegsa, faqat bittasi oladi', { timeout: 30000 }, async t => {
  const s = await muhit(t), c = await xona(s, 2, { mashina: 'jiguli' }), x = await boshla(c), b = BUYUMLAR.reduce((p, q) => q.s < p.s ? q : p), i = BUYUMLAR.indexOf(b); await startgacha(c[0], x);
  for (const m of c) m.yurish = setInterval(() => { const T = (m.soat.hozir(hozir()) - x.vaqt) / 1000, q = Math.min(b.s + 6, -6 + 50 * T); m.yubor(holat(m, x, q, 50, undefined, b.d)) }, 33);
  await kut((b.s + 6) / 50 * 1000 + 700); for (const m of c) assert.equal(m.kel.filter(k => k.t === 'oldi' && k.b === i).length, 1, 'bitta “oldi” xabari'); assert.equal(c.filter(m => m.kel.some(k => k.t === 'sumka' && k.yangi)).length, 1);
});
test('buzuq xabarlar: server yiqilmaydi, jurnalga xato to‘lmaydi, boshqalar o‘ynayveradi', { timeout: 30000 }, async t => {
  const s = await muhit(t), c = await xona(s, 2), x = await boshla(c); yur(c[0], x, 60); await startgacha(c[0], x);
  const A = ['yarat', 'kir', 'qayt', 'tanla', 'tayyor', 'sozla', 'boshla', 'ot', 'urildi', 'lobbi', '__proto__', 'constructor', 'toString', null, 7, {}], Q = [null, 0, -1, 1e999, 'x', '', [], {}, { toString: 1 }, true, '__proto__', 'x'.repeat(300), { length: 1e9 }], tas = q => q[Math.floor(Math.random() * q.length)];
  for (let k = 0; k < 12; k++) {
    const w = new WebSocket(`ws://127.0.0.1:${s.port}/ws`); w.on('error', () => { }); await new Promise(ok => w.on('open', ok)); if (k % 2) w.send(JSON.stringify({ t: 'kir', kod: c[0].kod, ism: 'F' }));
    for (let i = 0; i < 90; i++) { const r = i % 3; w.send(r === 0 ? Buffer.from(Array.from({ length: Math.floor(Math.random() * 40) }, (_, j) => j ? Math.random() * 256 : tas([1, 2, 3, 9]))) : r === 1 ? tas(['', '{', 'null', '[]', '"', '1e9', '\0']) : JSON.stringify({ t: tas(A), kod: tas(Q), kalit: tas(Q), ism: tas(Q), mashina: tas(Q), rang: tas(Q), klass: tas(Q), zona: tas(Q), botlar: tas(Q), aylana: tas(Q), daraja: tas(Q), i: tas(Q), nish: tas(Q), v: tas(Q), gt: tas(Q) })) }
    if (k === 5) w.send(Buffer.alloc(5000)); await kut(40); w.terminate();
  }
  const w = await kir(s, { t: 'kir', kod: { toString: 1 } }); assert.match(w.javob.m, /yo‘q/); const w2 = await kir(s, { t: 'yarat', ism: { toString: 1 } }); assert.equal(w2.xona.oy[0].ism, 'Haydovchi'); await kut(1000); assert.equal(s.p.exitCode, null); assert.doesNotMatch(s.jurnal(), /Error/); assert.ok(c[1].bosib.get(c[0].id) > 60); assert.equal(c[0].ws.readyState, 1);
});
});

// Tarmoqsiz, sun’iy vaqtda: bir xil yo‘l, bir xil yo‘qotishlar.
test('sekin va yo‘qotishli Wi-Fi: raqib mashina sakramaydi, soat silliq tuzatiladi', () => {
  const tas = urug(7), m = new Mashina('aventador', YOL), n = nuqta(-6, -3), h = haydovchi(m.p, .85), iz = [], pk = [], u = new Uzoq(), farq = [], tit = []; m.qoy(n.x, n.z, n.yaw); let bor = 0, e = null;
  for (let i = 0; i < 8000; i++) { const k = h(m); m.kadr(k, .005); const q = m.korinish(); iz.push(q); if (i % 7 === 0) { bor = Math.max(bor, i * 5 + 110 + tas() * 60 + (tas() < .03 ? 200 + tas() * 200 : 0)); pk.push([bor, oqi(new DataView(yoz(m, k, i * 5, 0)), 1)]) } }
  for (let i = 0, j = 0; i < iz.length; i += 2) { while (pk[j]?.[0] <= i * 5) u.qabul(pk[j++][1], i * 5); if (i < 600) continue; const k = u.korinish(i * 5), q = iz[i]; farq.push(Math.hypot(k.x - q.x, k.z - q.z)); if (e) tit.push(Math.hypot(k.x - e.k.x - q.x + e.q.x, k.z - e.k.z - q.z + e.q.z)); e = { k, q } }
  const f = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)]; assert.ok(f(farq, .95) < 1, `farq ${f(farq, .95)} m`); assert.ok(f(tit, .99) < .08, `sakrash ${f(tit, .99)} m`);
  const s = new Soat(); for (let i = 0; i < 12; i++) s.qosh(i * 100, i * 100 + 5030, i * 100 + 60); assert.equal(Math.round(s.hozir(1200)), 6200); s.qosh(1300, 6320, 1320);// aniqroq o‘lchov 10 ms farq topdi
  const a = s.hozir(1320), b = s.hozir(1336); assert.ok(b - a > 15 && b - a < 17, `soat bir kadrda ${b - a} ms yurdi`); s.qosh(2000, 95e3, 2010); assert.ok(Math.abs(s.hozir(2010) - 95005) < 30, 'uxlab turgan telefon soati darrov tuzaladi');
});
test('zarba joyi: Wi-Fi 0,5 s to‘xtasa ham server mashinani ekrandagi joyida deb biladi', () => {
  const m = new Mashina('aventador', YOL), n = nuqta(-6, -3), h = haydovchi(m.p, .85), j = new Jang([{ id: 1, mashina: 'aventador' }], { yubor() { }, hozir: 0 }), o = j.oy.get(1), u = new Uzoq(), f = []; m.qoy(n.x, n.z, n.yaw); let e = null;
  for (let i = 0; i < 8000; i++) { const k = h(m); m.kadr(k, .005); if (i % 200 < 100 && i % 7 === 0) { e = oqi(new DataView(yoz(m, k, i * 5, 0)), 1); o.h = e; u.qabul(e, i * 5) } if (i > 600 && i % 200 === 199) { const p = j._joy(o, i * 5), q = u.korinish(i * 5); f.push(Math.hypot(p.x - q.x, p.z - q.z)) } }
  f.sort((a, b) => a - b); assert.ok(f[f.length >> 1] < 1 && f.at(-1) < 4, `${f[f.length >> 1].toFixed(2)} / ${f.at(-1).toFixed(2)} m`);
});
test('uzilib qolgan raqib ekranda to‘xtaydi va tezligi ham nolga tushadi', () => {
  const u = new Uzoq(), q = { bay: 0, sakrash: 1, x: 0, z: 0, yaw: 0, vx: 40, vz: 0, r: 0 }; u.qabul({ ...q, t: 1000 }, 1000); let e = u.korinish(1000);
  for (let t = 1010; t < 5000; t += 10) { const k = u.korinish(t), v = (k.x - e.x) / .01; assert.ok(Math.abs(v - k.vx) < 1.5, `${t}: siljish ${v.toFixed(1)}, tezlik ${k.vx.toFixed(1)} m/s`); e = k } assert.ok(e.vx < .1);
});
