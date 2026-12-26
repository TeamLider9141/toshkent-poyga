// Klaviatura bilan haydab bo‘ladimi? Sinov haydovchisi rulni faqat to‘liq bosadi yoki qo‘yib yuboradi, qarori 0,1 s kechikadi (odam kabi).
import { Mashina } from '../umumiy/fizika.js'; import { MASHINALAR } from '../umumiy/mashinalar.js'; import { YOL, K, N, H, UZUNLIK, nuqta, yaqin } from '../umumiy/yol.js';
export function klaviatura(tur, jasorat = 10, kechik = 0.1) {
  const b = nuqta(-20), m = new Mashina(tur, YOL); m.qoy(b.x, b.z, b.yaw); let t = 0, yol = -20, s = UZUNLIK - 20, dev = 0, ot = 0, beta = 0; const nav = [], v2 = [];
  while (v2.length < 3 && t < 330) {
    const v = m.tezlik, y = yaqin(m.x, m.z, m._y?.i ?? -1), n = nuqta(y.s + 6 + v * .55, 0); let f = Math.atan2(-(n.z - m.z), n.x - m.x) - m.yaw, ch = 90; f = Math.atan2(Math.sin(f), Math.cos(f));
    for (let q = 0; q < 110; q += 4) ch = Math.min(ch, Math.sqrt(jasorat / Math.max(Math.abs(K[Math.floor(((y.s + q) % UZUNLIK) / H) % N]), 1e-4) + 2 * 9 * Math.max(0, q - 6)));
    nav.push({ rul: f > .05 ? 1 : f < -.05 ? -1 : 0, gaz: v < ch - .5 ? 1 : 0, tormoz: v > ch + 1.5 ? 1 : 0 }); m.kadr(nav.length > kechik * 60 ? nav.shift() : {}, 1 / 60); t += 1 / 60;
    if (m.zarba > 1) dev++; if (Math.abs(y.d) > 7.5) ot++; if (v > 8) beta = Math.max(beta, Math.abs(Math.atan2(m.v, m.u)) * 57.3); const ds = ((y.s - s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; s = y.s; yol += ds; if (yol >= UZUNLIK * v2.length) v2.push(t);
  }
  return { aylana: v2[2] - v2[1], dev, ot: ot / 60, beta };
}
if (import.meta.url === `file://${process.argv[1]}`) for (const j of [8, 10, 11.5]) for (const t in MASHINALAR) { const r = klaviatura(t, j); console.log(`tezlik darajasi ${j} ${t.padEnd(9)} aylana ${r.aylana?.toFixed(1)} s, devorga urilish ${r.dev} kadr, yo‘ldan chiqqan ${r.ot.toFixed(1)} s, β ${r.beta.toFixed(0)}`) }
