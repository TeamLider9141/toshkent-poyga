// Raqib mashina ekranda haqiqiy joyidan qancha farq qiladi? 8 avtopilot, haqiqiy server, sun’iy ping. ~25 s.
import { yoq, xonaOch, hozir, kut } from './mijoz.mjs';
const s = await yoq(), S = +process.argv[2] || 16, foiz = (a, p) => { a.sort((x, y) => x - y); return a[Math.floor(a.length * p)] ?? 0 };
async function olch(ping, tebr, yoqot = 0) {
  const c = await xonaOch(s.port, 8, { ping, tebr, yoqot }); for (const m of c.slice(1)) m.yubor({ t: 'tayyor', v: true }); await kut(ping + tebr * 2 + 80);
  const st = c.map(m => m.kutish('start')); c[0].yubor({ t: 'boshla' }); const [x] = await Promise.all(st); x.joy.forEach((id, i) => c.find(m => m.id === id).orin(i, ['jiguli', 'bmw', 'batmobil'][i % 3]));
  const farq = [], eski = [], tit = [], iz = c.map(() => []), old = new Map(); let t0 = hozir(), bosh = null, b0 = 0;
  await new Promise(ok => { const h = setInterval(() => {
    const n = hozir(), dt = (n - t0) / 1000; t0 = n; for (const m of c) m.kadr(dt, x.vaqt); if (c[0].soat.hozir(n) < x.vaqt + 1500) return; if (bosh == null) { bosh = n; b0 = c[0].bayt }
    c.forEach((m, i) => { const k = m.m.korinish(); iz[i].push({ n, x: k.x, z: k.z }) });
    c.forEach((m, i) => c.forEach((r, j) => { if (i === j) return; const u = m.uzoq.get(r.id); if (!u?.s) return; const k = u.korinish(m.soat.hozir(n)), h = iz[j].at(-1); farq.push(Math.hypot(k.x - h.x, k.z - h.z));
      // Titrash: ekrandagi siljish haqiqiy siljishdan bir kadrda qancha farq qildi.
      const kal = i * 8 + j, e = old.get(kal); if (e) tit.push(Math.abs(Math.hypot(k.x - e.x, k.z - e.z) - Math.hypot(h.x - e.hx, h.z - e.hz))); old.set(kal, { x: k.x, z: k.z, hx: h.x, hz: h.z });
      // mana usuli: 120 ms da bir so‘rov, avval update, keyin state; olingan joy keyingi javobgacha qotib turadi.
      const yuborgan = Math.floor((n - 2 * ping / 2 - ping) / 120) * 120 + j * 13 % 120, p = iz[j].findLast(q => q.n <= yuborgan - (yuborgan > n - 2 * ping ? 120 : 0)); if (p) eski.push(Math.hypot(p.x - h.x, p.z - h.z)) }));
    if (n - bosh > S * 1000) { clearInterval(h); ok() }
  }, 8) });
  const r = { ping, tebr, yoqot, tit99: foiz(tit, .99), titEng: foiz(tit, .9999), olchangan: Math.round(c[0].soat.ping), orta: foiz(farq, .5), p95: foiz(farq, .95), eng: foiz(farq, .999), tit95: foiz(tit, .95), eskiOrta: foiz(eski, .5), eskiP95: foiz(eski, .95), kbs: (c[0].bayt - b0) / S / 1024, tez: Math.max(...c.map(m => m.m.tezlik)) * 3.6 }; for (const m of c) m.ws.terminate(); return r;
}
const R = await Promise.all([olch(2, 2), olch(50, 10), olch(170, 25), olch(50, 30, .01), olch(150, 40, .02)]); s.p.kill();
console.log('| ping, ms | farq o‘rtacha, m | farq 95%, m | eng katta, m | titrash 95% / 99% / eng katta, sm/kadr | eski usul o‘rtacha, m | eski 95%, m | KB/s |\n|---|---|---|---|---|---|---|---|');
for (const r of R) console.log(`| ${r.ping}±${r.tebr}${r.yoqot ? `, yo‘qotish ${r.yoqot * 100}%` : ''} (o‘lchangan ${r.olchangan}) | ${r.orta.toFixed(2)} | ${r.p95.toFixed(2)} | ${r.eng.toFixed(2)} | ${[r.tit95, r.tit99, r.titEng].map(q => (q * 100).toFixed(1)).join(' / ')} | ${r.eskiOrta.toFixed(1)} | ${r.eskiP95.toFixed(1)} | ${r.kbs.toFixed(1)} |`);
process.exit(0);
