// Yomon Wi-Fi o‘rnida turadigan oraliq: o‘yinchi va server orasida kechiktiradi, tebratadi, paket yo‘qotadi yoki aloqani butunlay uzadi.
// TCP da yo‘qolgan paket yo‘qolmaydi, qayta yuborilguncha hammasi to‘xtab turadi: shuning uchun yo‘qotish = 200–400 ms lik to‘xtash.
import net from 'node:net';
export function oraliq(port, k = {}) {
  k = Object.assign({ ping: 0, tebr: 0, yoqot: 0, qora: false }, k); const S = new Set(), kut = [];
  // Taymerlar bir millisoniyada tartibsiz ishlashi mumkin, shuning uchun bo‘laklar navbatdan olinadi: baytlar tartibi buzilmaydi.
  const yol = (a, b) => { let oxir = 0; const q = [], nav = ish => { q.push(ish); const t = oxir = Math.max(oxir, performance.now() + k.ping / 2 + Math.random() * k.tebr + (Math.random() < k.yoqot ? 200 + Math.random() * 200 : 0)); const f = () => { if (k.qora) return kut.push(f); const g = q.shift(); if (!b.destroyed) g() }; setTimeout(f, t - performance.now()) }; a.on('data', d => nav(() => b.write(d))); a.on('close', () => nav(() => b.destroy())) };
  const sv = net.createServer({ noDelay: true }, a => { const b = net.connect({ port, host: '127.0.0.1', noDelay: true }); for (const s of [a, b]) { S.add(s); s.on('error', () => { }); s.on('close', () => S.delete(s)) } yol(a, b); yol(b, a) });
  return {
    k, sv, tayyor: new Promise(ok => sv.listen(0, '127.0.0.1', () => ok(sv.address().port))),
    uz() { for (const s of S) s.destroy() },// aniq uzilish
    qora(v) { k.qora = v; if (!v) for (const f of kut.splice(0)) f() },// ikki tomon ham hech narsa sezmaydi: Wi-Fi doirasidan chiqib ketish
    yop() { this.uz(); sv.close() },
  };
}
