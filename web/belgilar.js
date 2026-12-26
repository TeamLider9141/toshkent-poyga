// Aslaha belgilari. Bitta chizma ikki joyda: ekrandagi sumkada SVG, yo‘lda esa 3D sahnaga rasm bo‘lib tushadi.
import { QUROL } from '/umumiy/qurol.js';
// Har qism: [yo‘l, chiziq qalinligi]. Qalinlik bo‘lmasa, ichi bo‘yaladi. O‘lcham 48×48.
const CHIZMA = {
  shunt: [['M31 15a9 9 0 1 1 0 18a9 9 0 1 1 0-18z'], ['M19 17Q12 18 7 14M17 24H5M19 31Q12 30 7 34', 3.4]],
  bolt: [['M8 34L20 28L16 36zM8 34L19 24L21 29zM17 27L29 17L31 22L19 32zM29 17L41 8L33 21z'], ['M9 20L18 12M31 38L40 29', 3.4]],
  shock: [['M27 5L12 27H22L18 43L36 19H25z']],
  barge: [['M24 19a5 5 0 1 1 0 10a5 5 0 1 1 0-10z'], ['M15 14Q8 24 15 34M33 14Q40 24 33 34M9 9Q-1 24 9 39M39 9Q49 24 39 39', 3.4]],
  mine: [['M24 14a10 10 0 1 1 0 20a10 10 0 1 1 0-20z'], ['M24 6V14M24 34V42M6 24H14M34 24H42M11.3 11.3L17 17M31 31L36.7 36.7M36.7 11.3L31 17M17 31L11.3 36.7', 4]],
  shield: [['M24 5L40 11V23Q40 36 24 44Q8 36 8 23V11z']],
  nitro: [['M9 9H18L30 24L18 39H9L20 24z'], ['M27 9H34L45 24L34 39H27L37 24z']],
  repair: [['M19 7H29V19H41V29H29V41H19V29H7V19H19z']],
  magnit: [['M8 24V8H18V24a6 6 0 0 0 12 0V8H40V24a16 16 0 0 1-32 0z']],
};
const TOQ = '#14161c';
export function belgiSvg(tur) {
  const s = CHIZMA[tur].map(([d, q]) => q ? `<path d="${d}" fill="none" stroke="${TOQ}" stroke-width="${q}" stroke-linecap="round"/>` : `<path d="${d}" fill="${TOQ}"/>`).join('');
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${QUROL[tur].rang}"/><g transform="translate(24 24) scale(.66) translate(-24 -24)">${s}${tur === 'magnit' ? `<path d="M8 8H18V14H8zM30 8H40V14H30z" fill="#ff4133"/>` : ''}</g></svg>`;
}
// Yo‘ldagi belgi: rangli doira, atrofida yorug‘ halqa.
export function belgiChiz(g, w, tur) {
  const k = w / 48, r = QUROL[tur].rang; g.clearRect(0, 0, w, w); const q = g.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w / 2); q.addColorStop(0, r); q.addColorStop(1, r + '00'); g.fillStyle = q; g.fillRect(0, 0, w, w);
  g.beginPath(); g.arc(w / 2, w / 2, w * .37, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(w / 2, w / 2, w * .335, 0, 7); g.fillStyle = r; g.fill();
  g.translate(w / 2, w / 2); g.scale(k * .46, k * .46); g.translate(-24, -24); g.lineCap = 'round'; g.fillStyle = g.strokeStyle = TOQ; for (const [d, c] of CHIZMA[tur]) { const p = new Path2D(d); if (c) { g.lineWidth = c; g.stroke(p) } else g.fill(p) }
  if (tur === 'magnit') { g.fillStyle = '#ff4133'; g.fill(new Path2D('M8 8H18V14H8zM30 8H40V14H30z')) } g.setTransform(1, 0, 0, 1, 0, 0);
}
