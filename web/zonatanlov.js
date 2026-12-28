// Lobbidagi zona kartalari: osmon ranglari ustida trassa chizig‘i. Tanlashni server tasdiqlaydi.
import { ZONALAR } from '/umumiy/zonalar.js'; import { X, Z, yolId, yolTanla } from '/umumiy/yol.js';
const rang = h => '#' + h.toString(16).padStart(6, '0');
function rasmi(id, z) {
  yolTanla(id); const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), k = Math.min(78 / (b - a), 40 / (d - c)); let p = '';
  for (let i = 0; i < X.length; i += 6) p += `${p ? 'L' : 'M'}${((X[i] - (a + b) / 2) * k + 50).toFixed(1)} ${((Z[i] - (c + d) / 2) * k + 29).toFixed(1)}`;
  return `<svg viewBox="0 0 100 58" aria-hidden="true"><defs><linearGradient id="zn-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rang(z.osmon.tepa)}"/><stop offset=".55" stop-color="${rang(z.osmon.orta)}"/><stop offset="1" stop-color="${rang(z.osmon.past)}"/></linearGradient></defs><rect width="100" height="58" fill="url(#zn-${id})"/><path d="${p}Z" fill="none" stroke="#0b1220" stroke-opacity=".55" stroke-width="7" stroke-linejoin="round"/><path d="${p}Z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
}
export function zonaKartalari(joy, tanla) {
  const eski = yolId, izoh = document.createElement('p'); izoh.id = 'zonaIzoh';
  for (const [k, z] of Object.entries(ZONALAR)) { const b = document.createElement('button'), n = document.createElement('b'); b.type = 'button'; b.className = 'zn'; b.dataset.k = k; b.title = z.izoh; b.innerHTML = rasmi(k, z); n.textContent = z.nom; b.append(n); b.onclick = () => tanla(k); joy.append(b) }
  // Tanlangan zonaning izohi kartalar ostida turadi: telefonda sichqoncha yo‘q.
  joy.after(izoh); new MutationObserver(() => { izoh.textContent = ZONALAR[joy.querySelector('[aria-pressed=true]')?.dataset.k]?.izoh ?? '' }).observe(joy, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); yolTanla(eski);
}
