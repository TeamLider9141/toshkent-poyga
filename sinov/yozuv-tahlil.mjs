// Poyga yozuvini tahlil qiladi: odam botlardan qayerda va nima hisobiga yutadi yoki yutqazadi. Yozuvni server YOZUV=papka bilan yozadi (yozuv.js).
// Ishlatish: node sinov/yozuv-tahlil.mjs [--qisqa] fayl.json.gz [yana fayl ...]. --qisqa: soniyama-soniya jadvalsiz.
// ushlash yozilmagan fayllar eski fizikadan (ushlash 1 barobar, Magnit 2,2 barobar).
// Yozuvda bosilgan tugma emas, holat bor: gaz va tormoz bosilgani, tezlik, joy. Aslaha, zarba va devor vaqtlari shundan hisoblangan taxmin.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { Mashina } from '../umumiy/fizika.js'; import { MASHINALAR, USHLASH } from '../umumiy/mashinalar.js'; import { ZONALAR } from '../umumiy/zonalar.js'; import { NITRO, MUDDAT } from '../umumiy/qurol.js';
import { yolTanla, UZUNLIK, N, H, K, TX, TZ, EN, DEVOR } from '../umumiy/yol.js';
const orta = q => q.length ? q.reduce((a, b) => a + b, 0) / q.length : 0, bur = a => Math.atan2(Math.sin(a), Math.cos(a)), mod = i => ((i % N) + N) % N, f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), km = v => Math.round(v * 3.6), ishora = x => (x > 0 ? '+' : '') + f2(x);
const jadval = (bosh, qat) => { const q = [bosh, ...qat].map(r => r.map(String)), en = bosh.map((_, i) => Math.max(...q.map(r => r[i].length))); for (const r of q) console.log('  ' + r.map((x, i) => i ? x.padStart(en[i]) : x.padEnd(en[i])).join('  ')) };

// To‘la gazda tezlanish, m/s²: Nitrosiz qancha yurardi degan hisob uchun, fizikaning o‘zidan.
const tezlar = {}, tezlanish = tur => tezlar[tur] ??= (() => { const m = new Mashina(tur), v = [0]; while (v.length < 40 * 120) { m.qadam({ gaz: 1 }); v.push(m.u) } return Array.from({ length: 96 }, (_, i) => { const a = v.findIndex(x => x >= i - 3), b = v.findIndex(x => x >= i + 3); return b > 0 ? (v[b] - v[a]) * 120 / (b - a) : 0 }) })();

// Trassa bo‘laklari: burilishlar (egriligi sezilarli joylar, yaqinlari birlashtiriladi) va ular orasidagi to‘g‘rilar.
function bolaklar() {
  const e = i => Math.abs(K[mod(i)]) > .006, q = []; let i = 0; while (i < N) { if (!e(i)) { i++; continue } const a = i; while (i < N && (e(i) || e(i + 4) || e(i + 8))) i++; if ((i - a) * H > 12) q.push([a * H, i * H]) }
  const B = []; let s = 0, n = 0; for (const [a, b] of q) { if (a > s + 1) B.push({ nom: `to‘g‘ri ${n}-${n + 1}`, a: s, b: a, burilish: false }); let k = 0; for (let j = Math.round(a / H); j < b / H; j++) k = Math.max(k, Math.abs(K[mod(j)])); B.push({ nom: `burilish ${++n} (R ${Math.round(1 / k)})`, a, b, burilish: true }); s = b } if (s < UZUNLIK) B.push({ nom: `to‘g‘ri ${n}-start`, a: s, b: UZUNLIK, burilish: false }); return B;
}
// Bitta mashinaning holatlari va ulardan kelib chiqqan narsalar. Marradan keyingisi hisobga olinmaydi.
function mashina(q, o) {
  const p = MASHINALAR[o.mashina], oxir = q.aylana * UZUNLIK, n = q.natija.find(n => n.id === o.id), h = []; for (const r of q.h[o.id]) { const x = Object.fromEntries(q.ustun.map((u, i) => [u, r[i]])); x.t /= 1000; h.push(x); if (x.bosib >= oxir) break }
  const V = q.v.filter(([, , m]) => m.id === o.id), nit = V.filter(([, , m]) => m.t === 'kuch' && m.tur === 'nitro' && !m.orqa).map(([t]) => t / 1000), mag = V.filter(([, , m]) => m.t === 'kuch' && m.tur === 'magnit').map(([t]) => t / 1000), zar = V.filter(([, , m]) => m.t === 'zarba' || m.t === 'portladi').map(([t, , m]) => ({ t: t / 1000, tur: m.tur, port: m.t === 'portladi' })), oldi = V.filter(([, , m]) => m.t === 'oldi').length;
  h.forEach((x, i) => {
    const j = mod(Math.round(x.s / H)), nx = TZ[j], nz = -TX[j], c = Math.cos(x.yaw), s = Math.sin(x.yaw), T = Math.sign(x.d), old = (c * nx - s * nz) * T; x.dt = i ? Math.min(.2, x.t - h[i - 1].t) : 0;
    x.devor = Math.abs(x.d) + Math.abs(-s * nx - c * nz) * p.en / 2 + Math.abs(old) * (p.uzun / 2 - .1) + old * p.mx > DEVOR - .12; x.chet = Math.abs(x.d) + p.en / 2 > EN; x.mag = mag.some(t => x.t >= t && x.t < t + MUDDAT.magnit / 1000); x.nit = nit.some(t => x.t >= t && x.t < t + MUDDAT.nitro / 1000);
    const a = h[Math.max(0, i - 3)], b = h[Math.min(h.length - 1, i + 3)], l1 = Math.hypot(x.x - a.x, x.z - a.z), l2 = Math.hypot(b.x - x.x, b.z - x.z); x.yon = l1 > .5 && l2 > .5 && l1 < 20 && l2 < 20 ? x.v * x.v * Math.abs(bur(Math.atan2(-(b.z - x.z), b.x - x.x) - Math.atan2(-(x.z - a.z), x.x - a.x))) * 2 / (l1 + l2) : 0;
    x.bor = p.mu / USHLASH * (q.ushlash ?? 1) * (x.mag ? 1 + (q.magnit ?? 1.2) : 1) * (9.81 + .6125 * p.cla / p.massa * x.v * x.v);// shu tezlikda shina ko‘taradigan eng katta yon tezlanish
    x.tayanch = x.devor && x.yon > x.bor * 1.03;// shina yetmaydi, mashinani devor buryapti
  });
  // b metrga yetgan vaqti, qo‘shni ikki holat orasidan.
  let u = 0; const vaqt = b => { if (h[u].bosib > b) u = 0; while (u < h.length - 1 && h[u + 1].bosib < b) u++; const x = h[u], y = h[u + 1]; return !y || b < h[0].bosib ? (b <= h[0].bosib ? h[0].t : null) : x.t + (y.t - x.t) * (b - x.bosib) / (y.bosib - x.bosib || 1) };
  // Nitro: o‘sha masofani Nitrosiz, faqat gaz bilan qancha vaqtda bosardi. Tezliklar tenglashganda (odatda keyingi burilishda) hisob to‘xtaydi.
  const T = tezlanish(o.mashina), nitro = nit.map((t, k) => { let i = h.findIndex(x => x.t >= t); if (i < 0) return 0; const yig = h[i].bosib; let v = h[i].v, d = 0, tt = 0, foyda = 0; for (; i < h.length - 1 && h[i].t < (nit[k + 1] ?? 1e9) && h[i].t < t + 8; i++) { const dt = h[i + 1].t - h[i].t; v = Math.min(h[i].v, v + T[Math.min(95, Math.round(v))] * dt); d += v * dt; tt += dt; foyda = (h[i + 1].bosib - yig - d) / Math.max(v, 8); if (tt > 2.4 && h[i].v <= v + .3) break } return Math.max(0, foyda) });
  // Zarba: oldingi tezligiga qaytguncha (eng ko‘pi 5 s) yo‘qotgan vaqti.
  const zarba = zar.map(z => { let i = h.findIndex(x => x.t >= z.t - .1); if (i < 0) return 0; const v0 = Math.max(h[i].v, 10); let y = 0; for (const t0 = h[i].t; i < h.length && h[i].t < t0 + (z.port ? 8 : 5); i++) { y += Math.max(0, 1 - h[i].v / v0) * h[i].dt; if (h[i].t > t0 + .7 && h[i].v >= v0) break } return y });
  const sum = f => h.reduce((s, x) => s + (f(x) ? x.dt : 0), 0); let tegish = 0; h.forEach((x, i) => { if (x.devor && !h.slice(Math.max(0, i - 15), i).some(z => z.devor)) tegish++ });
  return { ...o, p, h, n, nit, mag, zar, oldi, nitro, zarba, vaqt, tegish, tugadi: h.at(-1).bosib >= oxir, aylanalar: Array.from({ length: q.aylana }, (_, k) => { const a = k ? vaqt(k * UZUNLIK) : 0, b = vaqt((k + 1) * UZUNLIK); return a == null || b == null ? null : b - a }), devor: sum(x => x.devor), tayanch: sum(x => x.tayanch), chet: sum(x => x.chet), gaz: sum(x => x.bay & 4), tormoz: sum(x => x.bay & 1), qol: sum(x => x.bay & 2), jami: h.at(-1).t };
}
// Mashinaning bitta bo‘lakdagi yurishi (k-aylana).
function bolak(m, B, k) {
  const a = k * UZUNLIK + B.a, b = k * UZUNLIK + B.b, t1 = m.vaqt(a), t2 = m.vaqt(b); if (t1 == null || t2 == null) return null; const h = m.h.filter(x => x.bosib >= a && x.bosib < b); if (!h.length) return null; let past = h[0]; for (const x of h) if (x.v < past.v) past = x;
  const tor = m.h.find(x => x.bosib > a - 120 && x.bosib < b && x.bay & 3), sum = f => h.reduce((s, x) => s + (f(x) ? x.dt : 0), 0), yon = h.map(x => x.yon / x.bor).sort((p, q) => p - q);
  return { t: t2 - t1, kir: h[0].v, past: past.v, chiq: h.at(-1).v, yuqori: Math.max(...h.map(x => x.v)), d0: h[0].d, d1: past.d, d2: h.at(-1).d, yon: Math.max(...h.map(x => Math.min(x.yon, 60))), ush: yon[Math.floor(yon.length * .9)], tor: tor ? a - tor.bosib : null, qol: sum(x => x.bay & 2), devor: sum(x => x.devor), tayanch: sum(x => x.tayanch), nit: sum(x => x.nit) };
}
const urt = q => { q = q.filter(Boolean); if (!q.length) return null; const r = {}; for (const k in q[0]) { const v = q.map(x => x[k]).filter(x => x != null); r[k] = v.length ? orta(v) : null } return r };

export function tahlil(q, { qisqa = false } = {}) {
  yolTanla(q.zona); const M = q.oy.filter(o => q.h[o.id]?.length > 30).map(o => mashina(q, o)), odam = M.filter(m => !m.bot), bot = M.filter(m => m.bot).sort((a, b) => (a.n.vaqt ?? 1e12) - (b.n.vaqt ?? 1e12) || b.n.bosib - a.n.bosib), B = bolaklar(), J = q.aylana;
  console.log(`\n=== ${ZONALAR[q.zona].nom}, ${q.klass} klass, botlar: ${q.daraja}, ${J} aylana (${Math.round(UZUNLIK)} m) ===\n`); const nom = m => `${m.bot ? 'bot' : 'ODAM'} ${m.p.qisqa ?? m.p.nom}`;
  jadval(['Kim', 'Jami, s', ...Array.from({ length: J }, (_, i) => `${i + 1}-aylana`), 'Nitro', 'Magnit', 'Olgani', 'Zarba', 'Devorga tegish', 'Devorda, s', 'Asfaltdan chetda, s', 'Gaz', 'Tormoz', 'Qo‘l tormozi'], M.map(m => [nom(m), m.n.vaqt ? f1(m.n.vaqt / 1000) : 'yetmadi', ...m.aylanalar.map(a => a == null ? '-' : f1(a)), m.nit.length, m.mag.length, m.oldi, m.zar.length, m.tegish, f1(m.devor), f1(m.chet), ...[m.gaz, m.tormoz, m.qol].map(x => Math.round(x / m.jami * 100) + '%')]));
  const O = odam[0]; if (!O || !bot.length) { console.log('\nYozuvda odam yoki bot yo‘q: solishtirib bo‘lmaydi.'); return null } const E = bot[0];
  console.log(`\nSolishtiruv: odam, eng tez bot (${nom(E)}) va o‘rtacha bot (hamma botning o‘rtachasi).`);
  if (!qisqa) {
    console.log('\n--- Soniyama-soniya. Farq: odam eng tez botdan necha metr oldinda ---\n'); const da = (m, t) => { let x = m.h[0]; for (const y of m.h) { if (y.t > t) break; x = y } return x };
    const qat = []; for (let t = 1; t <= O.jami; t++) { const a = da(O, t), b = da(E, t), w = O.h.filter(x => x.t > t - 1 && x.t <= t), bl = B.find(z => a.s >= z.a && a.s < z.b), nima = []; if (w.some(x => x.nit)) nima.push('Nitro'); if (w.some(x => x.mag)) nima.push('Magnit'); if (w.some(x => x.tayanch)) nima.push('devor burdi'); else if (w.some(x => x.devor)) nima.push('devorga tegdi'); if (w.some(x => x.bay & 2)) nima.push('qo‘l tormozi'); if (w.some(x => x.bay & 1)) nima.push('tormoz'); for (const z of O.zar) if (z.t > t - 1 && z.t <= t) nima.push(`${z.tur} tegdi`); qat.push([t, `${Math.floor(Math.max(0, a.bosib) / UZUNLIK) + 1}`, bl?.nom ?? '', km(a.v), km(b.v), Math.round(a.bosib - b.bosib), nima.join(', ')]) }
    jadval(['s', 'aylana', 'joy', 'odam km/soat', 'bot km/soat', 'farq, m', 'odam nima qildi'], qat);
  }
  // Bo‘laklar: bir xil joy, hamma aylananing o‘rtachasi.
  const qat = B.map(b => { const f = m => urt(Array.from({ length: J }, (_, k) => bolak(m, b, k))); return { b, o: f(O), e: f(E), r: urt(bot.map(f)) } });
  console.log('\n--- Trassa bo‘laklari, aylanalar o‘rtachasi. Minus: odam tezroq ---\n');
  jadval(['Bo‘lak', 'odam, s', 'eng tez bot', 'o‘rtacha bot', 'farq (eng tez)', 'farq (o‘rtacha)', 'odam devorda, s', 'shundan devor burgan', 'Nitro, s'], qat.map(({ b, o, e, r }) => [b.nom, f2(o.t), f2(e.t), f2(r.t), ishora(o.t - e.t), ishora(o.t - r.t), f2(o.devor), f2(o.tayanch), f2(o.nit)]));
  console.log('\n--- Burilishlar: tezlik km/soat (kirish / eng past / chiqish), yo‘l o‘rtasidan masofa m (kirish / eng sekin joy / chiqish) ---\n');
  jadval(['Burilish', 'odam', 'eng tez bot', 'o‘rtacha bot', 'odam chizig‘i', 'eng tez bot chizig‘i', 'ushlash: odam', 'bot', 'tormoz: odam', 'bot'], qat.filter(x => x.b.burilish).map(({ b, o, e, r }) => { const v = x => `${km(x.kir)}/${km(x.past)}/${km(x.chiq)}`, d = x => [x.d0, x.d1, x.d2].map(y => y.toFixed(1)).join('/'), t = x => x.tor == null ? 'bosmadi' : x.tor < 0 ? `${Math.round(-x.tor)} m ichkarida` : `${Math.round(x.tor)} m oldin`; return [b.nom, v(o), v(e), v(r), d(o), d(e), Math.round(o.ush * 100) + '%', Math.round(e.ush * 100) + '%', t(o), t(e)] }));
  console.log('  Ushlash: ishlatilgan yon tezlanish, shina ko‘tara oladiganidan foizda. 100% dan ko‘pi devor yoki turtki hisobidan.');
  console.log('\n--- To‘g‘ri yo‘llar: eng katta tezlik, km/soat ---\n'); jadval(['Yo‘l', 'odam', 'eng tez bot', 'o‘rtacha bot'], qat.filter(x => !x.b.burilish).map(({ b, o, e, r }) => [b.nom, km(o.yuqori), km(e.yuqori), km(r.yuqori)]));
  // Sabablar, aylanasiga soniya. Musbat: odam shu hisobdan yutgan. Faqat ikkalasi ham to‘liq yurgan aylanalar solishtiriladi (marraga yetmagan bot ham hisobga kiradi).
  // Burilish o‘zidan keyingi to‘g‘ri yo‘l bilan birga olinadi: chiqish tezligi o‘sha yerda vaqt beradi. Nitro va zarba qaysi bo‘lakda bo‘lsa, o‘sha bo‘lakdan ayiriladi, shuning uchun qatorlar yig‘indisi umumiy farqqa teng.
  const ulush = (m, vaqtlar, y, b, k) => vaqtlar.reduce((s, t, i) => { const x = m.h.find(x => x.t >= t + .6); return s + (x && Math.floor(Math.max(0, x.bosib) / UZUNLIK) === k && x.s >= b.a && x.s < b.b ? y[i] : 0) }, 0), natija = {};
  for (const [kim, G] of [['eng tez bot', [E]], ['o‘rtacha bot', bot]]) {
    const C = { devor: 0, toza: 0, nitro: 0, zarba: 0, start: 0 }; let n = 0, jami = 0;
    for (const m of G) for (let k = 0; k < J; k++) {
      if (O.aylanalar[k] == null || m.aylanalar[k] == null) continue; n++; jami += m.aylanalar[k] - O.aylanalar[k]; let tur = 'start';
      for (const b of B) { const o = bolak(O, b, k), e = bolak(m, b, k), nt = ulush(O, O.nit, O.nitro, b, k) - ulush(m, m.nit, m.nitro, b, k), zr = ulush(m, m.zar.map(z => z.t), m.zarba, b, k) - ulush(O, O.zar.map(z => z.t), O.zarba, b, k); if (!o || !e) continue; if (b.burilish) tur = o.tayanch > .1 ? 'devor' : 'toza'; C.nitro += nt; C.zarba += zr; C[tur] += e.t - o.t - nt - zr }
    }
    if (!n) continue; for (const k in C) C[k] /= n; jami /= n; C.start += jami - Object.values(C).reduce((a, b) => a + b, 0); const NOM = { devor: 'Burilishlar, odamni qisman devor burgan', toza: 'Burilishlar, odam devorsiz o‘tgan', nitro: 'Nitro: soni va foydasi', zarba: 'Zarbalar (minus: odam ko‘proq zarba yegan)', start: 'Startdan keyingi to‘g‘ri yo‘l, 1-aylana starti bilan' }, q = Object.entries(C).sort((a, b) => b[1] - a[1]); natija[kim] = { jami, C };
    console.log(`\n--- Farq sabablari: odam ${kim}dan aylanasiga ${f2(Math.abs(jami))} s ${jami > 0 ? 'tezroq' : 'sekinroq'} (${n} ta aylana solishtirildi) ---\n`); q.forEach(([k, v], i) => console.log(`  ${i + 1}. ${NOM[k]}: ${ishora(v)} s`));
  }
  console.log(`\nOdamning Nitrolari: ${O.nitro.map(f2).join(', ') || 'yo‘q'} s foyda. Devor buradigan vaqt: jami ${f1(O.tayanch)} s. Bir zarbadan yo‘qotish: ${O.zarba.map(f1).join(', ') || 'yo‘q'} s.`);
  return { O, E, bot, qat, natija };
}
export const oqiFayl = f => JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
if (import.meta.url === `file://${process.argv[1]}`) { const a = process.argv.slice(2), F = a.filter(x => !x.startsWith('--')); if (!F.length) console.log('Ishlatish: node sinov/yozuv-tahlil.mjs [--qisqa] yozuvlar/*.json.gz'); for (const f of F) { console.log(`\nFayl: ${f}`); tahlil(oqiFayl(f), { qisqa: a.includes('--qisqa') }) } }
