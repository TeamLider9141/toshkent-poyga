// Sinov haydovchisi: ichki chiziqdan yuradi va burilishdan oldin tormozlaydi. O‘yinda ishlatilmaydi.
import { N, H, K, X, Z, TX, TZ, yolId, yaqin } from '../umumiy/yol.js';
const mod = i => ((i % N) + N) % N;
// Chiziq: burilishda ichkariga, tekislangan.
const chiziqlar = {}, chiziq = () => chiziqlar[yolId] ??= (() => {
let ch = Float64Array.from({ length: N }, (_, i) => Math.max(-4.6, Math.min(4.6, -K[i] * 260)));
for (let k = 0; k < 260; k++) ch = ch.map((_, i) => (ch[mod(i - 1)] + 2 * ch[i] + ch[mod(i + 1)]) / 4);
const LX = ch.map((d, i) => X[i] + TZ[i] * d), LZ = ch.map((d, i) => Z[i] - TX[i] * d);
const EGRI = LX.map((_, i) => { const a = mod(i - 4), c = mod(i + 4), ux = LX[i] - LX[a], uz = LZ[i] - LZ[a], wx = LX[c] - LX[i], wz = LZ[c] - LZ[i], l = Math.hypot(ux, uz), q = Math.hypot(wx, wz); return Math.abs(Math.asin(Math.max(-1, Math.min(1, (ux * wz - uz * wx) / l / q))) / ((l + q) / 2)) });
return { LX, LZ, EGRI };
})();
export function haydovchi(p, jasorat = 0.86) {
  const { LX, LZ, EGRI } = chiziq();
  const g = 9.81 * p.mu * jasorat, V = EGRI.map(k => Math.min(90, Math.sqrt(g / Math.max(k, 1e-4))));
  for (let t = 0; t < 2; t++) for (let i = N - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[mod(i + 1)] ** 2 + 2 * g * 0.92 * H));
  const y = { i: -1 };
  return m => {
    yaqin(m.x, m.z, y.i, y); const v = m.tezlik, k = mod(y.i + Math.round((4 + v * 0.42) / H)), dx = LX[k] - m.x, dz = LZ[k] - m.z;
    let f = Math.atan2(-dz, dx) - m.yaw; f = Math.atan2(Math.sin(f), Math.cos(f));
    const nish = V[mod(y.i + Math.round(v * 0.06 / H) + 1)], farq = nish - v;
    return { gaz: farq > 0 ? Math.min(1, farq * 0.7 + 0.1) : 0, tormoz: farq < -0.6 ? Math.min(1, -farq * 0.35) : 0, rul: Math.max(-1, Math.min(1, f * 5)) };
  };
}
