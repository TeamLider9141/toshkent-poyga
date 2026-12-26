// Boshqaruv o‘lchovi: eski va yangi model bir xil sinovlardan o‘tadi.
//   node sinov/olchov.mjs eski        faqat eski
//   node sinov/olchov.mjs             ikkalasi yonma-yon
// Ishlatilgan ishqalanish (g) mashina yo‘lidan hisoblanadi, modelning ichki sonlaridan emas, shuning uchun ikkalasiga adolatli.
import { EskiMashina } from './eski-boshqaruv.mjs';
const G = 9.81, KMH = 3.6, GR = 180 / Math.PI;
const burchak = a => Math.atan2(Math.sin(a), Math.cos(a));

// Berilgan boshqaruv funksiyasi bilan T soniya yuradi va yo‘lni yozib boradi.
export function yur(m, boshqar, T, fps) {
  const dt = 1 / fps, iz = [];
  const yoz = t => { const k = m.korinish?.() ?? m; iz.push({ t, x: k.x, z: k.z, yaw: k.yaw, v: m.tezlik, yon: m.yonalish, slip: { ...m.slip } }) };// yangi modelda ekrandagi silliq joy
  yoz(0);
  for (let i = 0, n = Math.round(T * fps); i < n; i++) { m.kadr(boshqar(i * dt, m), dt); yoz((i + 1) * dt) }
  return iz;
}
// Yo‘ldan tezlanish: 0,1 s oraliqdagi markaziy farq.
export function talab(iz, fps) {
  const h = Math.max(1, Math.round(0.05 * fps)); let eng = 0, yonEng = 0;
  for (let i = h; i + h < iz.length; i++) {
    const a = iz[i - h], b = iz[i], c = iz[i + h], H = h / fps;
    const ax = (c.x - 2 * b.x + a.x) / H / H, az = (c.z - 2 * b.z + a.z) / H / H;
    const L = Math.hypot(c.x - a.x, c.z - a.z) || 1, tx = (c.x - a.x) / L, tz = (c.z - a.z) / L;
    eng = Math.max(eng, Math.hypot(ax, az) / G); yonEng = Math.max(yonEng, Math.abs(ax * tz - az * tx) / G);
  }
  return { eng, yonEng };
}

export function tormoz(yarat, v0, fps = 60) {
  const m = yarat(); m.boshla(v0 / KMH); const v = m.tezlik;
  if (v * KMH < v0 - 1) return null;// mashina bu tezlikka chiqa olmaydi
  let eng = 0; const iz = yur(m, () => ({ gaz: 0, tormoz: 1, rul: 0 }), 12, fps);
  const i = iz.findIndex(p => p.v < 0.1), son = iz[i < 0 ? iz.length - 1 : i];
  for (const p of iz) if (p.v > 3) eng = Math.max(eng, Math.abs(p.slip.k));
  const yol = Math.hypot(son.x, son.z);
  return { yol, vaqt: son.t, g: v * v / (2 * yol) / G, slip: eng };
}

// Rulni birdan oxirigacha burib 3 s ushlab turish, gaz tezlikni saqlaydi.
export function burilish(yarat, v0, fps = 60) {
  const m = yarat(); m.boshla(v0 / KMH); const v = m.tezlik;
  if (v * KMH < v0 - 1) return null;
  const iz = yur(m, (t, m) => ({ gaz: m.tezlik < v ? 1 : 0, tormoz: 0, rul: 1 }), 3, fps);
  const w = iz.slice(1).map((p, i) => burchak(p.yaw - iz[i].yaw) * fps), ox = w.slice(-fps), urt = ox.reduce((a, b) => a + b) / ox.length;
  const son = iz.at(-1), beta = Math.max(...iz.map(p => p.v > 8 ? Math.abs(burchak(p.yaw - p.yon)) : 0));
  const af = Math.max(...iz.map(p => Math.abs(p.slip.af))), ar = Math.max(...iz.map(p => Math.abs(p.slip.ar)));
  return { yonG: talab(iz, fps).yonEng, w: urt * GR, sakrash: Math.max(...w.map(Math.abs)) / Math.abs(urt), radius: son.v / Math.abs(urt), beta: beta * GR, af: af * GR, ar: ar * GR, uchdi: beta * GR > 45 };
}

// Keskin chapga-o‘ngga (0,7 Hz sinus, cho‘qqida 0,5 s ushlab turish), keyin rul qo‘yib yuboriladi. FMVSS 126 mezoni:
// 1 s dan keyin burilish tezligi cho‘qqining 35 foizidan past bo‘lsa, mashina o‘zini tiklagan.
export function silkinish(yarat, v0, fps = 60) {
  const m = yarat(); m.boshla(v0 / KMH); const v = m.tezlik;
  if (v * KMH < v0 - 1) return null;
  const T = 1 / 0.7, rul = t => t < 0.75 * T ? Math.sin(2 * Math.PI * t / T) : t < 0.75 * T + 0.5 ? -1 : t < T + 0.5 ? Math.sin(2 * Math.PI * (t - 0.5) / T) : 0;
  const iz = yur(m, (t, m) => ({ gaz: m.tezlik < v * 0.98 ? 0.4 : 0, tormoz: 0, rul: rul(t) }), T + 0.5 + 2, fps);
  const w = iz.slice(1).map((p, i) => Math.abs(burchak(p.yaw - iz[i].yaw)) * fps), chuq = Math.max(...w), k = Math.round((T + 1.5) * fps);
  const beta = Math.max(...iz.map(p => p.v > 8 ? Math.abs(burchak(p.yaw - p.yon)) : 0)) * GR;
  return { qoldiq: w[k] / chuq * 100, beta, yonG: talab(iz, fps).yonEng, uchdi: beta > 45 };
}

// Burilishda to‘liq tormoz.
export function tormozBurilishda(yarat, v0, fps = 60) {
  const m = yarat(); m.boshla(v0 / KMH); const v = m.tezlik;
  if (v * KMH < v0 - 1) return null;
  const iz = yur(m, (t, m) => t < 1.2 ? { gaz: m.tezlik < v ? 1 : 0, tormoz: 0, rul: 0.6 } : { gaz: 0, tormoz: 1, rul: 0.6 }, 5, fps);
  const tox = iz.findIndex(p => p.v < 1); if (tox > 0) iz.length = tox;// to‘xtagandan keyingi orqaga yurish hisobga kirmaydi
  const beta = Math.max(...iz.map(p => p.v > 8 ? Math.abs(burchak(p.yaw - p.yon)) : 0)) * GR;
  return { beta, g: talab(iz, fps).eng, uchdi: beta > 45 };
}

// Qo‘l tormozi bilan sirpanish: orqa qism chiqishi (β > 12) va keyin mashina o‘zini tiklashi kerak.
export function sirpanish(yarat, v0 = 80, fps = 60) {
  const m = yarat(); m.boshla(v0 / KMH);
  const iz = yur(m, t => t < 0.7 ? { gaz: 0, tormoz: 0, rul: 1, qol: 1 } : t < 1.4 ? { gaz: 0.7, tormoz: 0, rul: 0.5 } : { gaz: 0.7, tormoz: 0, rul: 0 }, 4, fps);
  const b = iz.map(p => p.v > 4 ? Math.abs(burchak(p.yaw - p.yon)) * GR : 0); return { beta: Math.max(...b), oxir: b.at(-1) };
}

// Bir xil tugmalar, har xil kadr tezligi: 8 s dan keyin mashinalar orasidagi eng katta masofa.
export function kadrFarqi(yarat, fpslar = [15, 30, 50, 60, 75, 100, 144]) {
  // Tugmalar faqat butun soniyada almashadi: bu payt hamma kadr tezligida bor, farq faqat fizikadan chiqadi.
  const jad = [[1, 0, 0], [1, 0, 0], [1, 0, 0.8], [0, 1, 0], [1, 0, 0], [1, 0, -0.8], [1, 0, 0], [1, 0, 0.5]];
  const dastur = t => { const [gaz, tormoz, rul] = jad[Math.min(7, Math.floor(t + 1e-6))]; return { gaz, tormoz, rul } };
  const oxir = fpslar.map(f => { const m = yarat(); m.boshla(15); return yur(m, dastur, 8, f).at(-1) });
  let eng = 0; for (const a of oxir) for (const b of oxir) eng = Math.max(eng, Math.hypot(a.x - b.x, a.z - b.z));
  return eng;
}

// Piyoda tezligida eng kichik burilish radiusi: haqiqiy mashinada 5-6 m.
export function joyida(yarat, fps = 60) {
  const m = yarat(); m.boshla(1.5); const iz = yur(m, (t, m) => ({ gaz: m.tezlik < 1.5 ? 0.3 : 0, tormoz: 0, rul: 1 }), 2, fps);
  const a = iz.at(-fps), b = iz.at(-1); let yol = 0; for (let i = iz.length - fps + 1; i < iz.length; i++) yol += Math.hypot(iz[i].x - iz[i - 1].x, iz[i].z - iz[i - 1].z);
  return yol / Math.abs(burchak(b.yaw - a.yaw));
}

const f = (x, n = 1) => x == null || Number.isNaN(x) ? '—' : x.toFixed(n);
export function hisobot(nom, yarat) {
  const q = [];
  for (const v of [80, 100, 200]) { const t = tormoz(yarat, v); q.push([`tormoz ${v}→0 km/soat, m`, t && f(t.yol)], [`  o‘rtacha sekinlanish, g`, t && f(t.g, 2)], [`  shina sirpanishi (eng katta), %`, t && f(t.slip * 100)]) }
  for (const v of [80, 140]) {
    const b = burilish(yarat, v); q.push([`burilish ${v} km/soat: yon kuch, g`, b && f(b.yonG, 2)], ['  radius, m', b && f(b.radius)], ['  burilish tezligi, gradus/s', b && f(Math.abs(b.w))], ['  sirpanish burchagi old/orqa, gradus', b && `${f(b.af)} / ${f(b.ar)}`], ['  kuzov og‘ishi β, gradus', b && f(b.beta) + (b.uchdi ? ' UCHDI' : '')], ['  burilish tezligi sakrashi, ×', b && f(b.sakrash, 2)]);
    const s = silkinish(yarat, v); q.push([`silkinish ${v} km/soat: 1 s dan keyingi qoldiq, %`, s && f(s.qoldiq)], ['  β, gradus', s && f(s.beta) + (s.uchdi ? ' UCHDI' : '')], ['  yon kuch, g', s && f(s.yonG, 2)]);
    const t = tormozBurilishda(yarat, v); q.push([`burilishda tormoz ${v} km/soat: β, gradus`, t && f(t.beta) + (t.uchdi ? ' UCHDI' : '')], ['  jami kuch, g', t && f(t.g, 2)]);
  }
  const s = sirpanish(yarat); q.push(['qo‘l tormozi 80 km/soat: eng katta β / 4 s dan keyin, gradus', `${f(s.beta)} / ${f(s.oxir)}`]);
  q.push(['kadr tezligi farqi (30–144), 8 s dan keyin, m', f(kadrFarqi(yarat, [30, 50, 60, 75, 100, 144]), 2)], ['  15 FPS li sust qurilma bilan, m', f(kadrFarqi(yarat), 2)], ['1,5 m/s da burilish radiusi, m', f(joyida(yarat), 2)]);
  return q;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const faqatEski = process.argv[2] === 'eski', ustun = [];
  for (const tur of ['jiguli', 'bmw', 'batmobil']) ustun.push([`${tur} eski`, hisobot(tur, () => new EskiMashina(tur))]);
  if (!faqatEski) {
    const { Mashina } = await import(new URL('../umumiy/fizika.js', import.meta.url));
    for (const tur of ['jiguli', 'bmw', 'batmobil']) ustun.splice(ustun.findIndex(u => u[0] === tur + ' eski') + 1, 0, [`${tur} yangi`, hisobot(tur, () => new Mashina(tur))]);
  }
  console.log('| sinov | ' + ustun.map(u => u[0]).join(' | ') + ' |\n|---' + '|---'.repeat(ustun.length) + '|');
  ustun[0][1].forEach(([nom], i) => console.log(`| ${nom} | ${ustun.map(u => u[1][i][1] ?? 'chiqmaydi').join(' | ')} |`));
}
