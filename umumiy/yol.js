// Trassa. Bitta fayl uch joyda ishlaydi: brauzerda chizish va fizika, serverda aylana hisobi, sinovlarda avtopilot.
// Burchaklar ro‘yxati: x, z va burilish radiusi. Poyga yo‘nalishi ro‘yxat tartibida.
const BURCHAK = [[-250, 0, 46], [300, 0, 58], [318, 150, 24], [196, 128, 30], [170, 262, 34], [24, 262, 15], [52, 104, 26], [-96, 84, 40], [-128, 246, 30], [-300, 226, 44], [-322, 70, 60]];
export const EN = 7.5, DEVOR = 10.2;// yo‘lning yarim eni va devorgacha masofa, m
const ORALIQ = 2;

function chiz() {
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
  const [r, jami] = teng(p); let st = 0; r.forEach((a, i) => { if (Math.hypot(a[0] + 60, a[1]) < Math.hypot(r[st][0] + 60, r[st][1])) st = i });
  return [r.slice(st).concat(r.slice(0, st)), jami];
}

const [P, UZUN] = chiz();
export const N = P.length, UZUNLIK = UZUN, H = UZUN / N;
export const X = Float64Array.from(P, a => a[0]), Z = Float64Array.from(P, a => a[1]), TX = new Float64Array(N), TZ = new Float64Array(N), K = new Float64Array(N);
for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, c = (i + 1) % N, l = Math.hypot(X[c] - X[a], Z[c] - Z[a]); TX[i] = (X[c] - X[a]) / l; TZ[i] = (Z[c] - Z[a]) / l }
for (let i = 0; i < N; i++) { const a = (i + N - 2) % N, c = (i + 2) % N; K[i] = (TX[a] * TZ[c] - TZ[a] * TX[c]) / (4 * H) }// musbat: o‘ngga burilish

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
    const yon = vt - Math.sign(vt) * Math.min(Math.abs(vt), Math.max(0, vn) * .035);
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
