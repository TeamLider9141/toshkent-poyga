// Mashinalar tengligi: avtopilot har mashinada trassani aylanadi. Vaqtlar bir-biridan 2 foizdan ko‘p farq qilmasin.
import { Mashina } from '../umumiy/fizika.js'; import { MASHINALAR } from '../umumiy/mashinalar.js';
import { YOL, UZUNLIK, nuqta, yaqin } from '../umumiy/yol.js'; import { haydovchi } from './avtopilot.mjs';
export function aylana(tur, jasorat, fps = 60) {
  const b = nuqta(-20), m = new Mashina(tur, YOL); m.qoy(b.x, b.z, b.yaw); const h = haydovchi(m.p, jasorat);
  let t = 0, yol = -20, s = UZUNLIK - 20, engV = 0, urildi = 0, engB = 0, yuz = 0; const vaqt = [];
  while (vaqt.length < 3 && t < 400) {
    m.kadr(h(m), 1 / fps); t += 1 / fps; const y = yaqin(m.x, m.z, m._y.i), ds = ((y.s - s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; s = y.s; yol += ds;
    engV = Math.max(engV, m.tezlik); if (m.zarba > 1 || m.devorTomon) urildi++; if (m.tezlik > 8) engB = Math.max(engB, Math.abs(Math.atan2(m.v, m.u)) * 57.3); if (!yuz && m.tezlik > 27.78) yuz = t;
    if (yol >= UZUNLIK * vaqt.length) vaqt.push(t);
  }
  return { bir: vaqt[1] - vaqt[0], ikki: vaqt[2] - vaqt[1], engV: engV * 3.6, urildi, engB, yuz };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('trassa', UZUNLIK.toFixed(0), 'm');
  for (const j of [0.7, 0.8, 0.88]) for (const t in MASHINALAR) { const r = aylana(t, j); console.log(`jasorat ${j} ${t.padEnd(9)} 1-aylana ${r.bir?.toFixed(2)} 2-aylana ${r.ikki?.toFixed(2)} s, eng tez ${r.engV.toFixed(0)} km/soat, 0-100 ${r.yuz.toFixed(1)} s, devorga ${r.urildi} kadr, β ${r.engB.toFixed(0)}`) }
}
