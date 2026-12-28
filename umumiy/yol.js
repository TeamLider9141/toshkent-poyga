// Trassa. Bitta fayl uch joyda ishlaydi: brauzerda chizish va fizika, serverda aylana hisobi, sinovlarda avtopilot.
// Har zonaning o‘z trassasi bor. burchak: x, z va burilish radiusi, poyga yo‘nalishi ro‘yxat tartibida. start: start chizig‘iga yaqin nuqta.
// N, X, K kabi qiymatlar tanlangan trassaniki: zona almashganda yolTanla(id) chaqiriladi. Hisob bir marta qilinib saqlanadi, almashish tekin.
// Serverda xonalar turli zonada bo‘lishi mumkin, shuning uchun u har xona bilan ishlashdan oldin yolTanla ni chaqiradi (hammasi sinxron).
import { ASOSIY_ZONA } from './zonalar.js';
const TRASSA = {
  shahar: { start: [-60, 0], burchak: [[-250, 0, 46], [300, 0, 58], [318, 150, 24], [196, 128, 30], [170, 262, 34], [24, 262, 15], [52, 104, 26], [-96, 84, 40], [-128, 246, 30], [-300, 226, 44], [-322, 70, 60]] },
  // Tog‘ dovoni: ilon izi burilishlar.
  chimyon: { start: [-90, -10], burchak: [[-250, -20, 48], [70, 0, 70], [165, -62, 46], [300, -20, 44], [290, 72, 27], [118, 66, 24], [112, 142, 26], [285, 165, 32], [262, 268, 40], [52, 236, 34], [28, 112, 30], [-74, 88, 28], [-104, 232, 34], [-262, 214, 46], [-316, 86, 60]] },
  // Keng shohko‘chalar Registonni aylanib o‘tadi.
  samarqand: { start: [-120, 0], burchak: [[-290, 0, 44], [250, 0, 52], [322, 96, 40], [236, 196, 34], [106, 168, 52], [52, 300, 44], [-116, 316, 38], [-138, 196, 26], [-308, 176, 48]] },
  // Sahro: katta tezlik, uzun yoylar.
  qizilqum: { start: [-60, -10], burchak: [[-330, -30, 90], [190, 6, 120], [330, -70, 80], [440, 60, 78], [330, 206, 84], [176, 130, 64], [40, 268, 72], [-120, 236, 60], [-150, 120, 58], [-300, 190, 62], [-410, 80, 66]] },
  // Shahar kvartallari: to‘g‘ri burchakli keskin burilishlar.
  tungi: { start: [-110, 0], burchak: [[-250, 0, 24], [230, 0, 26], [236, 104, 20], [352, 112, 24], [344, 252, 30], [130, 244, 20], [136, 92, 22], [24, 96, 18], [30, 206, 20], [-84, 214, 34], [-120, 110, 24], [-262, 120, 30]] },
};
export const EN = 7.5, DEVOR = 10.2;// yo‘lning yarim eni va devorgacha masofa, m
const ORALIQ = 2;

function chiz({ start: [sx, sz], burchak: BURCHAK }) {
  const n = BURCHAK.length, q = [];
  for (let i = 0; i < n; i++) {
    const [ax, az] = BURCHAK[(i + n - 1) % n], [bx, bz, R] = BURCHAK[i], [cx, cz] = BURCHAK[(i + 1) % n];
    const l1 = Math.hypot(ax - bx, az - bz), l2 = Math.hypot(cx - bx, cz - bz), ux = (ax - bx) / l1, uz = (az - bz) / l1, wx = (cx - bx) / l2, wz = (cz - bz) / l2;
    const f = Math.acos(ux * wx + uz * wz) / 2, t = R / Math.tan(f), ml = Math.hypot(ux + wx, uz + wz), mx = bx + (ux + wx) / ml * R / Math.sin(f), mz = bz + (uz + wz) / ml * R / Math.sin(f);
    const a0 = Math.atan2(bz + uz * t - mz, bx + ux * t - mx); let da = Math.atan2(bz + wz * t - mz, bx + wx * t - mx) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    const k = Math.ceil(Math.abs(da) * R); for (let j = 0; j <= k; j++) q.push([mx + Math.cos(a0 + da * j / k) * R, mz + Math.sin(a0 + da * j / k) * R]);
  }
  // Teng oraliqqa bo‘lish, keyin burilishga kirish-chiqishni yumshatish.
  const teng = p => {
    let jami = 0; const s = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); jami += l; return l });
    const N = Math.round(jami / ORALIQ), h = jami / N, r = []; let i = 0, o = 0;
    for (let k = 0; k < N; k++) { while (k * h > o + s[i] && i < p.length - 1) o += s[i++]; const t = (k * h - o) / (s[i] || 1), a = p[i], b = p[(i + 1) % p.length]; r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) }
    return [r, jami];
  };
  let [p] = teng(q); for (let k = 0; k < 14; k++) p = p.map((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length]; return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4] });
  // Start chizig‘i uzun to‘g‘ri yo‘lning boshida bo‘lsin.
  const [r, jami] = teng(p); let st = 0; r.forEach((a, i) => { if (Math.hypot(a[0] - sx, a[1] - sz) < Math.hypot(r[st][0] - sx, r[st][1] - sz)) st = i });
  return [r.slice(st).concat(r.slice(0, st)), jami];
}

function yasa(id) {
  const [P, UZUNLIK] = chiz(TRASSA[id]), N = P.length, H = UZUNLIK / N, X = Float64Array.from(P, a => a[0]), Z = Float64Array.from(P, a => a[1]), TX = new Float64Array(N), TZ = new Float64Array(N), K = new Float64Array(N);
  for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, c = (i + 1) % N, l = Math.hypot(X[c] - X[a], Z[c] - Z[a]); TX[i] = (X[c] - X[a]) / l; TZ[i] = (Z[c] - Z[a]) / l }
  for (let i = 0; i < N; i++) { const a = (i + N - 2) % N, c = (i + 2) % N; K[i] = (TX[a] * TZ[c] - TZ[a] * TX[c]) / (4 * H) }// musbat: o‘ngga burilish
  return { N, UZUNLIK, H, X, Z, TX, TZ, K };
}
export let N, UZUNLIK, H, X, Z, TX, TZ, K, yolId = null;
const tayyor = new Map(), kuzat = [];
// Trassani tanlaydi. Noma’lum id asosiy zonaga tushadi.
export function yolTanla(id) {
  if (id === yolId) return; if (!Object.hasOwn(TRASSA, id)) return yolTanla(ASOSIY_ZONA);
  let q = tayyor.get(id); if (!q) tayyor.set(id, q = yasa(id));
  ({ N, UZUNLIK, H, X, Z, TX, TZ, K } = q); yolId = id; for (const f of kuzat) f(id);
}
// Trassaga bog‘liq boshqa ro‘yxatlar (qurol.js) ham shu zahoti almashadi.
export const yolKuzat = f => { kuzat.push(f); f(yolId) };
yolTanla(ASOSIY_ZONA);

// Eng yaqin nuqta. taxmin berilsa, faqat atrofi qaraladi.
export function yaqin(x, z, taxmin = -1, out = {}) {
  let b = -1, bd = Infinity; const qara = i => { const d = (x - X[i]) ** 2 + (z - Z[i]) ** 2; if (d < bd) { bd = d; b = i } };
  if (taxmin >= 0) for (let k = -8; k <= 8; k++) qara((taxmin + k + N) % N);
  if (b < 0 || bd > 400) for (let i = 0; i < N; i++) qara(i);
  const dx = x - X[b], dz = z - Z[b], t = dx * TX[b] + dz * TZ[b];
  out.i = b; out.s = (b * H + t + UZUNLIK) % UZUNLIK; out.nx = TZ[b]; out.nz = -TX[b]; out.d = dx * out.nx + dz * out.nz;// d musbat: chap tomon
  out.tx = TX[b]; out.tz = TZ[b]; return out;
}
export const nuqta = (s, d = 0) => { const f = ((s % UZUNLIK) + UZUNLIK) % UZUNLIK / H, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f); return { x: X[i] + (X[j] - X[i]) * t + TZ[i] * d, z: Z[i] + (Z[j] - Z[i]) * t - TX[i] * d, yaw: Math.atan2(-TZ[i], TX[i]) } };
// Startdagi o‘rin: ikki qator, orasi 8 m, birinchi mashina chiziqdan 6 m orqada.
export const startJoy = i => ({ s: -6 - i * 8, d: i % 2 ? -3 : 3 });

// Fizika uchun: mashinaga nisbatan yo‘l va devor.
export const YOL = {
  joy(m) { const y = m._y ??= { i: -1, en: EN }; return yaqin(m.x, m.z, y.i, y) },
  devor(m) {
    const y = yaqin(m.x, m.z, m._y.i, m._y);
    m.zarbaT = m.karaxt > 0 ? 120 : Math.max(0, (m.zarbaT || 0) - 1);
    const t = Math.sign(y.d);
    if (Math.abs(y.d) < DEVOR - 4) { m.devorTomon = 0; return }
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw);
    const old = (c * y.nx - s * y.nz) * t;
    const en = Math.abs(-s * y.nx - c * y.nz) * m.p.en / 2;
    const chet = Math.abs(y.d) + en + Math.abs(old) * (m.p.uzun / 2 - .1) + old * m.p.mx;
    const kir = chet - DEVOR;
    // Burun devorga parallel bo‘lganda burchak ichkariga siljiydi.
    // Shu oraliqni yangi urilish deb hisoblamaymiz.
    const oraliq = Math.min(.9, .42 + Math.abs(old) * 3);
    if (kir < -oraliq || (kir < 0 && m.devorTomon !== t)) { m.devorTomon = 0; return }

    // Burchakdan qayta-qayta impuls bermay, faqat devor ichiga yo‘nalgan
    // tezlikni kesamiz. Devordan uzoqlashishga hech qanday to‘siq yo‘q.
    const nx = y.nx * t, nz = y.nz * t;
    const vx = m.vx, vz = m.vz, vn = vx * nx + vz * nz;
    const vt = vx * y.tx + vz * y.tz;
    if (kir > 0) { m.x -= nx * kir; m.z -= nz * kir }
    if (vn < -.3 && old <= 0) { m.devorTomon = 0; return }
    m.devorTomon = t; m.devorga = Math.max(m.devorga || 0, vn);// urilish kuchi: jon va ovoz uchun, tezlikka ta’sir qilmaydi
    // Ishqalanish: tezlikni devor hisobiga burish shina bilan burilishdan foydali bo‘lmasin. Devorga yo‘nalgan tezlikning uchdan biri oldinga tezlikdan ham ketadi (doimiy suyanishda ko‘prog‘i),
    // 10 m/s dan ortig‘i kechiriladi, juda qattiq urilish (20 m/s dan) esa yana qimmat. Katta tezlikda ishqalanish ortadi.
    // Sekin mashinada (10 m/s) va aslaha zarbasidan keyingi 1 soniyada u deyarli yo‘q: mashina tiqilib qolmaydi, zarba uchun ikki marta jazolanmaydi.
    const bos = Math.max(0, vn), tez = Math.abs(vt), ishq = m.zarbaT > 0 ? 0 : Math.max(0, Math.min(1, (tez - 10) / 10)) * (1 + Math.max(0, tez - 30) / 20);
    const yon = vt - Math.sign(vt) * Math.min(tez * .5, bos * .035 + ishq * (Math.min(bos, .3) * .6 + Math.min(bos, 10) * .33 + Math.max(0, bos - 20.2) * 3));
    const oldinga = c * y.tx - s * y.tz >= -.15 ? 1 : -1;
    const farq = Math.atan2(-y.tz * oldinga, y.tx * oldinga) - m.yaw;
    const burchak = Math.atan2(Math.sin(farq), Math.cos(farq));
    if (old * oldinga > 0 || Math.abs(vt) < 1) {
      m.yaw += Math.max(-.045, Math.min(.045, burchak * .23));
    }
    if (m.r * t * oldinga > 0) m.r *= .24;
    m.dunyoTezlik(yon * y.tx + Math.min(0, vn) * nx, yon * y.tz + Math.min(0, vn) * nz);
  },
};

// Teskari ketayotganda soniya sanaydi, to‘g‘ri yo‘nalishga qaytishi bilan nolga tushadi. gaz: joyidan qo‘zg‘alayotganda ham sanash uchun.
// Orqaga yurish (R uzatma) va sirpanib aylanish teskari yurish emas: burun orqaga qarab, mashina o‘sha tomonga ketishi kerak.
export const TESKARI = 1.2;
export function teskariVaqt(m, y, gaz, oldingi, dt) {
  const old = Math.cos(m.yaw) * y.tx - Math.sin(m.yaw) * y.tz; return old < -.4 && !m.orqaga && (m.u > 4 || (gaz && m.u > -1)) ? oldingi + dt : 0;
}

// Devorga yangi tegish kuchi, m/s. Devorga suyanib ketayotganda yoki darrov qayta tekkanda 0: ovoz bir marta chiqadi, taqirlamaydi.
export function yangiTegish(m, d, t) {
  if (!m.devorTomon && !d) return 0;
  const yangi = t - (m.tegT ?? -1e9) > 700; m.tegT = t; return yangi && d > 1 ? d : 0;
}
