// Nishonga olish: Bolt, Mina va Shunt qaysi raqibga ketishini tanlaydi. Brauzer nishon belgisini, server esa o‘qning yo‘lini shu bitta qoida bilan hisoblaydi.
import { DEVOR, UZUNLIK, yaqin } from './yol.js';

// uzoq: eng uzoq masofa, m. burchak: burun yo‘nalishidan og‘ish, rad. ochiq: orada devor bo‘lmasligi shart (o‘q devorga tegsa yo‘qoladi).
// trassa: burun yo‘nalishi emas, yo‘l bo‘ylab oldindagi eng yaqin raqib (Shunt yo‘lni o‘zi topib boradi).
export const NISHON = { bolt: { uzoq: 140, burchak: .45, ochiq: true }, mine: { uzoq: 100, burchak: .6, ochiq: false }, shunt: { uzoq: 260, trassa: true } };
export const MINA_UCHISH = 500;// oldinga otilgan mina havoda uchadigan vaqt, ms
const YO = {};
const old = (a, b) => ((a - b + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2;
function ochiqmi(a, b, l) { const n = Math.ceil(l / 9); let i = -1; for (let k = 1; k < n; k++) { yaqin(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n, i, YO); i = YO.i; if (Math.abs(YO.d) > DEVOR) return false } return true }

// a: otuvchi { x, z, yaw }, q: raqib { x, z }. Qancha kichik bo‘lsa shuncha yaxshi nishon, bo‘lmasa Infinity.
// keng: serverda shart biroz yumshoq, chunki o‘yinchi raqibni sal kechikib ko‘radi.
export function baho(a, q, tur, orqa = false, keng = 1) {
  const N = NISHON[tur]; if (!N || (tur !== 'bolt' && orqa)) return Infinity;
  if (N.trassa) { yaqin(a.x, a.z, -1, YO); const s = YO.s; yaqin(q.x, q.z, -1, YO); const m = old(YO.s, s); return m > 6 && m < N.uzoq * keng ? m / N.uzoq : Infinity }
  const dx = q.x - a.x, dz = q.z - a.z, l = Math.hypot(dx, dz); if (l < 4 || l > N.uzoq * keng) return Infinity;
  const yaw = a.yaw + (orqa ? Math.PI : 0), f = Math.atan2(-dz, dx) - yaw, b = Math.abs(Math.atan2(Math.sin(f), Math.cos(f))); if (b > N.burchak * keng) return Infinity;
  // Qo‘shni ko‘chadagi mashina yaqin ko‘rinsa ham nishon emas: trassa bo‘ylab ham yaqin bo‘lsin.
  yaqin(a.x, a.z, -1, YO); const s = YO.s; yaqin(q.x, q.z, -1, YO); if (Math.abs(old(YO.s, s)) > N.uzoq * 1.6 * keng) return Infinity;
  if (N.ochiq && !ochiqmi(a, q, l)) return Infinity;
  return l / N.uzoq + b / N.burchak * .8;
}
// raqiblar: [{ id, x, z }]. hozirgi: avvalgi nishon, u sezilarli yomonlashmaguncha saqlanadi, belgi sakrab yurmaydi.
export function nishonTop(a, raqiblar, tur, orqa = false, hozirgi = null) {
  let y = null, eng = Infinity; for (const q of raqiblar) { const b = baho(a, q, tur, orqa) * (q.id === hozirgi ? .7 : 1); if (b < eng) { eng = b; y = q.id } } return y;
}
