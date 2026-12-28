// Yuklama: bir necha to‘la xona, hamma odam haydaydi va to‘xtovsiz otadi, poyga ustiga poyga. node sinov/yuklama.mjs [xona] [soniya] [bot]
// Chiqadi: bitta tik necha ms, o‘yinchiga KB/s, tozalashdan keyingi xotira (o‘sib bormasligi kerak).
import { yoq, Mijoz, kut, hozir } from './mijoz.mjs'; import { YOL, nuqta, startJoy } from '../umumiy/yol.js'; import { yoz } from '../umumiy/tarmoq.js'; import { BUYUMLAR } from '../umumiy/qurol.js';
const XONA = +process.argv[2] || 6, S = +process.argv[3] || 45, BOT = +process.argv[4] || 0, ODAM = 8 - BOT;
// Serverga ichidan qaraydigan bo‘lak: tik vaqti va xotira.
const ich = `import v8 from 'node:v8'; import vm from 'node:vm'; v8.setFlagsFromString('--expose-gc'); const gc = vm.runInNewContext('gc'), T = [], e = globalThis.setInterval; globalThis.setInterval = (f, ms, ...a) => e(ms > 30 && ms < 40 ? () => { const t = performance.now(); f(); T.push(performance.now() - t) } : f, ms, ...a); e(() => { gc(); const q = T.splice(0).sort((a, b) => a - b); console.log('OLCHOV ' + JSON.stringify({ heap: +(process.memoryUsage().heapUsed / 1e6).toFixed(1), rss: Math.round(process.memoryUsage().rss / 1e6), orta: q[q.length >> 1], p99: q[Math.floor(q.length * .99)], eng: q.at(-1) })) }, 5000)`;
process.env.NODE_OPTIONS = `--import=data:text/javascript,${encodeURIComponent(ich)}`; const s = await yoq(); delete process.env.NODE_OPTIONS; process.on('exit', () => s.p.kill());
let otildi = 0, poygalar = 0, uzilgan = 0; const hamma = []; const tugash = hozir() + S * 1000;
async function xona(r) {
  const c = []; for (let i = 0; i < ODAM; i++) { const m = new Mijoz(s.port); await m.ochiq; m.ws.on('close', () => { uzilgan++ }); const q = m.kutish('kirdi'); m.yubor(i ? { t: 'kir', kod: c[0].kod, ism: 'O' + i } : { t: 'yarat', ism: 'Bosh', mashina: 'aventador', ...(BOT && { botlar: BOT, daraja: 'usta' }) }); await q; await m.vaqt(3); c.push(m); hamma.push(m) }
  while (hozir() < tugash) {
    c[0].yubor({ t: 'sozla', aylana: 1 }); for (const m of c) m.yubor({ t: 'tayyor', v: true }); await kut(100); const q = c.map(m => m.kutish('start', 9000)); c[0].yubor({ t: 'boshla' }); const [x] = await Promise.all(q); poygalar++;
    c.forEach((m, i) => { m.kel.length = 0; const s0 = startJoy(x.joy.indexOf(m.id)).s, v = 86 - i, B = BUYUMLAR.map(b => b); let k = 0; m.yur = setInterval(() => {
      const t = m.soat.hozir(hozir()), T = (t - x.vaqt) / 1000; if (T < 0) return; const sq = s0 + v * T, b = B.filter(b => Math.abs(b.s - sq) < 25)[i % 3], n = nuqta(sq, b?.d ?? (i % 3 - 1) * 3);
      m.yubor(yoz({ x: n.x, z: n.z, yaw: n.yaw, vx: Math.cos(n.yaw) * v, vz: -Math.sin(n.yaw) * v, r: 0, rul: 0, ayl: 5000, iz: 0, uz: 3, orqaga: false }, { gaz: 1 }, t, 0)); if (++k % 8 === 0) { m.yubor({ t: 'ot', i: 0, orqa: k % 16 === 0, nish: null }); otildi++ }
    }, 33) });
    await c[0].kutish('natija', 90e3); for (const m of c) clearInterval(m.yur); await kut(300); c[0].yubor({ t: 'lobbi' }); await kut(200);
  }
  for (const m of c) { uzilgan--; m.yubor({ t: 'chiq' }); m.ws.close() }
}
const t0 = hozir(); await Promise.all(Array.from({ length: XONA }, (_, r) => xona(r))); const T = (hozir() - t0) / 1000; await kut(6000);
const O = [...s.jurnal().matchAll(/OLCHOV (.*)/g)].map(m => JSON.parse(m[1])), yuk = O.filter(o => o.eng > .05), en = (k, f) => f(...yuk.map(o => o[k])); const xato = s.jurnal().match(/Error.*/g);
console.log(`${XONA} xona, har birida ${ODAM} odam${BOT ? ` va ${BOT} bot` : ''}, ${T.toFixed(0)} s, ${poygalar} poyga, ${otildi} otish buyrug‘i, kutilmagan uzilish ${uzilgan}, server xatosi ${xato?.length ?? 0}`);
console.log(`tik: o‘rtacha ${en('orta', Math.max).toFixed(2)} ms, 99% ${en('p99', Math.max).toFixed(2)} ms, eng katta ${en('eng', Math.max).toFixed(1)} ms (33 ms dan); o‘yinchiga ${(hamma.reduce((n, m) => n + m.bayt, 0) / hamma.length / T / 1024).toFixed(1)} KB/s`);
console.log('xotira, MB (heap/rss):', O.filter((_, i) => i % Math.ceil(O.length / 12) === 0 || i === O.length - 1).map(o => `${o.heap}/${o.rss}`).join(' ')); if (xato) console.log(xato.slice(0, 5)); process.exit(xato || uzilgan ? 1 : 0);
