// Mashina fizikasi. Eski boshqaruv tezlik va burchakni to‘g‘ridan-to‘g‘ri o‘zgartirardi; bu yerda hammasi shinadan keladi:
// har g‘ildirakning yuki -> sirpanishi -> kuchi (soddalashtirilgan Pacejka, ishqalanish doirasi) -> kuzov harakati.
// Qadam doim 1/120 s, shuning uchun natija ekranning kadr tezligiga bog‘liq emas.
// O‘qlar eski kod bilan bir xil: old tomon (cos yaw, -sin yaw) x,z tekisligida, yaw va rul musbat bo‘lsa chapga.
import { MASHINALAR, SHINA } from './mashinalar.js';

export const QADAM = 1 / 120;
const BOLAK = 4, G = 9.81, RO = 1.225, SEKIN = 3, BOSH = {};// SEKIN: bundan past tezlikda sirpanish shu tezlikka nisbatan olinadi
const cheg = (x, a, b) => x < a ? a : x > b ? b : x;

// Pacejka egri chizig‘ining B si: cho‘qqi aynan sirpanish = 1 da turadi, kp va ap ma’noli son bo‘lib qoladi.
function choqqiB(C, E) {
  const kerak = Math.tan(Math.PI / 2 / C); let a = 0.1, b = 50;
  for (let i = 0; i < 60; i++) { const B = (a + b) / 2; if (B - E * (B - Math.atan(B)) < kerak) a = B; else b = B }
  return a;
}
export function shinaEgri(r, S = SHINA) {
  S._B ??= choqqiB(S.C, S.E);
  const x = S._B * r; return Math.sin(S.C * Math.atan(x - S.E * (x - Math.atan(x))));
}
// Dvigatel: o‘rtada to‘la moment, tepada pasayadi.
const moment = n => n < 0.25 ? 0.7 + 1.2 * n : n < 0.8 ? 1 : Math.max(0, 1 - 2.2 * (n - 0.8));

export class Mashina {
  constructor(tur, yol = null) {
    this.tur = tur; this.p = { ...MASHINALAR[tur] }; this.S = { ...SHINA, _B: undefined }; this.yol = yol;
    this.w = new Float64Array(4); this.yuk = new Float64Array(4); this.slip = { k: 0, af: 0, ar: 0 }; this.dog = new Float64Array(4);
    // Aslaha ta’siri. nitro: qo‘shimcha tezlanish m/s² (manfiy: tormoz), magnit: 0..1 yo‘lga yopishish, qalqon: turtki o‘tmaydi, karaxt: boshqaruvsiz qolgan vaqt, s.
    this.nitro = 0; this.magnit = 0; this.qalqon = false; this.karaxt = 0;
    this.qoy(0, 0, 0);
  }
  qoy(x, z, yaw, tez = 0) {
    this.x = x; this.z = z; this.yaw = yaw; this.u = tez; this.v = 0; this.r = 0;
    this.sirpanish = 0; this.devorTomon = 0; this.rul = 0; this.ax = this.ay = 0; this.og = this.ogT = this.eg = this.egT = 0;
    this.uz = 1; this.almash = 0; this.orqaga = false; this.tur0 = 0; this.ayl = 900; this.zarba = 0; this.tash = 0; this.iz = 0;
    this.w.fill(tez / this.p.gildirak); this.qoldiq = 0;
    this.eski = { x: x - Math.cos(yaw) * tez * QADAM, z: z + Math.sin(yaw) * tez * QADAM, yaw, og: 0, eg: 0 };
    while (tez && this.uz < this.p.uzatma.length && this._ayl(this.uz) > this.p.aylKuch) this.uz++;
  }
  boshla(v) { this.qoy(0, 0, 0, v) }
  _ayl(uz) { return Math.abs(this.w[2] + this.w[3]) / 2 * this.p.uzatma[uz - 1] * this.p.bosh * 30 / Math.PI }
  get tezlik() { return Math.hypot(this.u, this.v) }
  get yonalish() { return this.yaw + Math.atan2(this.v, this.u) }
  get vx() { return this.u * Math.cos(this.yaw) - this.v * Math.sin(this.yaw) }
  get vz() { return -this.u * Math.sin(this.yaw) - this.v * Math.cos(this.yaw) }
  dunyoTezlik(vx, vz) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); this.u = vx * c - vz * s; this.v = -vx * s - vz * c }

  // Kadr: k = { gaz 0..1, tormoz 0..1, rul -1..1, qol (qo‘l tormozi) }. Qolgan vaqt keyingi kadrga o‘tadi.
  kadr(k, dt, qadamda, kirit) {
    this.qoldiq = Math.min(this.qoldiq + dt, 1);
    while (this.qoldiq >= QADAM - 1e-9) {
      this.qoldiq -= QADAM; const e = this.eski; e.x = this.x; e.z = this.z; e.yaw = this.yaw; e.og = this.og; e.eg = this.eg;
      kirit?.(this.qoldiq); this.qadam(k); qadamda?.(this);
    }
  }
  // Ekranda ko‘rinadigan holat: ikki qadam orasidagi silliq joy.
  korinish() {
    const t = this.qoldiq / QADAM, e = this.eski, a = (p, q) => p + (q - p) * t;
    return { x: a(e.x, this.x), z: a(e.z, this.z), yaw: a(e.yaw, this.yaw), og: a(e.og, this.og), eg: a(e.eg, this.eg) };
  }

  qadam(k) {
    const { p, S } = this, L = p.a + p.b, h = QADAM / BOLAK, yop = 1 + S.magnit * this.magnit;
    const karaxt = this.karaxt > 0; if (karaxt) { this.karaxt -= QADAM; k = BOSH }
    let gaz = cheg(k.gaz || 0, 0, 1), tor = cheg(k.tormoz || 0, 0, 1);
    // To‘xtab turib tormoz 0,25 s bosilsa, orqaga yuradi.
    if (tor > 0.1 && !gaz && this.tezlik < 0.6) { this.tur0 += QADAM; if (this.tur0 > 0.25) this.orqaga = true } else if (!this.orqaga) this.tur0 = 0;
    if (this.orqaga && (gaz || (!tor && this.tezlik < 0.3))) { this.orqaga = false; this.tur0 = 0 }
    if (this.orqaga) { gaz = tor; tor = 0 } else if (gaz && this.u < -0.8) tor = 1;

    // Old o‘q yo‘nalishi va shinaning eng yaxshi sirpanish burchagi.
    // VDrift CarDynamics::SetSteering, SuperTuxKart PlayerController::steer tamoyillari.
    const tez = Math.abs(this.u), buyruq = cheg(k.rul || 0, -1, 1), bur = Math.abs(buyruq);
    const bf = tez > 1 ? Math.atan2(this.v + this.r * p.a, tez) : 0;
    const keng = cheg(1 - tez / 11, 0, 1), choqqi = Math.atan(S.ap);
    const erk = choqqi * (S.rulErk + 4 * keng);
    const eng = Math.min(.69, Math.atan(L * p.mu * G * Math.sqrt(yop) / (tez * tez + 1)) + S.rulQosh);
    const devorga = this.devorTomon * buyruq > 0 && this.u > 0;
    // Sirpanishga qarshi rul berganda old o‘qning yon tezligini ham hisobga olamiz.
    const teskari = buyruq * this.r < 0 && buyruq * bf > 0 && this.u > 5;
    const xoh = devorga ? 0 : buyruq * eng + (teskari ? bf * bur * .55 : 0);
    const nish = this.u > 0 ? cheg(cheg(xoh, bf - erk, bf + erk), -.70, .70) : xoh;
    // Tezlikda qisqa tugma tegishi bilan darhol to‘liq rul berilmaydi.
    const tezR = (this.rul * nish < 0 ? 9 : !bur ? 7 : Math.min(S.rulTez, eng / .035)) * QADAM;
    this.rul += cheg(nish - this.rul, -tezR, tezR);

    // Oddiy tormoz gazdan ustun. Qo‘l tormozi bilan drift alohida ishlaydi.
    gaz *= 1 - tor;
    const burilish = bur * cheg((this.u - 2) / 6, 0, 1);
    // Orqa shina faqat yon yuk va tortish birga oshganda sirpanishga o‘tadi.
    const yuk = cheg((Math.abs(this.ay) / (G * p.mu * yop) - .4) / .4, 0, 1);
    const barqaror = 1 - .72 * cheg((tez - 22) / 16, 0, 1);
    const talab = k.qol || devorga || teskari ? 0 : gaz * gaz * yuk * burilish * barqaror * (1 - this.magnit);// Magnit yoqilganda drift yo‘q
    this.sirpanish += (talab - this.sirpanish) * (1 - Math.exp(-QADAM * (talab > this.sirpanish ? 8 : 5)));

    // Uzatmalar qutisi.
    this.ayl = Math.max(900, this._ayl(this.uz));
    if (this.almash > 0) this.almash -= QADAM;
    else if (!this.orqaga) {
      if (this.ayl > p.aylMax * 0.96 && this.uz < p.uzatma.length) { this.uz++; this.almash = 0.16 }
      else if (this.uz > 1 && this.ayl * p.uzatma[this.uz - 2] / p.uzatma[this.uz - 1] < p.aylMax * 0.72) { this.uz--; this.almash = 0.1 }
    }
    const n = this.ayl / p.aylMax, i = this.orqaga ? -p.uzatma[0] : p.uzatma[this.uz - 1];
    // kuch: eng katta moment, N·m. Orqaga 9 m/s dan oshmaydi.
    let tort = this.almash > 0 ? 0 : gaz * p.kuch * moment(n) * i * p.bosh * 0.9;
    if (this.orqaga && this.u < -9) tort = 0;
    const dvTor = gaz || this.almash > 0 ? 0 : 0.09 * p.kuch * i * p.bosh * n * (this.u > 2 ? 1 : 0);

    // Yo‘l ostidagi qoplama va devor uchun joy.
    const y = this.yol?.joy(this);
    // Zarbadan karaxt paytda mashina bir silkinib, o‘zi yo‘l bo‘ylab oldinga to‘g‘rilanadi: boshqaruv qaytganda orqaga qarab qolmasin.
    // Tezligi ham yo‘lga buriladi, aks holda burilishda tekkan zarba uni devorga uchirib yuborardi.
    if (karaxt && y) {
      const f = Math.atan2(-y.tz, y.tx) - this.yaw; this.r += (cheg(Math.atan2(Math.sin(f), Math.cos(f)) * 6, -4, 4) - this.r) * (1 - Math.exp(-QADAM * 8));
      const vx = this.vx, vz = this.vz, n = (vx * y.nx + vz * y.nz) * (1 - Math.exp(-QADAM * 7)); this.dunyoTezlik(vx - n * y.nx, vz - n * y.nz);
    }
    let sK = 0, sF = 0, sR = 0, tash = 0;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);

    for (let q = 0; q < BOLAK; q++) {
      const pas = 0.5 * RO * p.cla * this.u * this.u, W = p.massa * G * yop + pas;
      const dx = p.massa * this.ax * p.cg / L, dy = p.massa * this.ay * p.cg / p.iz;
      const F0 = W * p.b / L / 2, R0 = W * p.a / L / 2;
      const Fz = this.yuk;// 0 old chap, 1 old o‘ng, 2 orqa chap, 3 orqa o‘ng
      Fz[0] = F0 - dx / 2 - dy * 0.56; Fz[1] = F0 - dx / 2 + dy * 0.56; Fz[2] = R0 + dx / 2 - dy * 0.44; Fz[3] = R0 + dx / 2 + dy * 0.44;
      let X = 0, Y = 0, M = 0; sK = sF = sR = 0; tash = 0;
      const wo = (this.w[2] + this.w[3]) / 2;
      for (let g = 0; g < 4; g++) {
        const old = g < 2, lx = old ? p.a : -p.b, ly = g % 2 ? -p.iz / 2 : p.iz / 2, fz = Math.max(0, Fz[g]);
        const bx = this.u - this.r * ly, by = this.v + this.r * lx, c = old ? Math.cos(this.rul) : 1, s = old ? Math.sin(this.rul) : 0;
        const vx = bx * c + by * s, vy = -bx * s + by * c, m = Math.max(Math.abs(vx), SEKIN);
        // Qoplama: yo‘l chetidan chiqqan g‘ildirak yo‘l yoqasida ozroq ushlaydi.
        let mu = p.mu * (old ? 1 : S.orqa) * cheg(1 - S.yuk * (fz / (old ? F0 : R0) - 1), 0.6, 1.15), qar = 0.013;
        if (y) { const d = Math.abs(y.d + (lx * cy - ly * sy) * y.nx + (-lx * sy - ly * cy) * y.nz) - y.en; if (d > 0) { const t = Math.min(1, d / 0.6); mu *= 1 - 0.09 * t; qar += 0.024 * t; tash += t / 4 } }
        const D = mu * fz, kap = (this.w[g] * p.gildirak - vx) / m, ta = vy / m;
        const a1 = kap / S.kp, a2 = ta / (S.ap * (old ? 1 : 1 + .32 * this.sirpanish)), ro = Math.hypot(a1, a2), e = ro > 1e-6 ? D * shinaEgri(ro, S) / ro : 0;
        let fx = e * a1; const fy = -e * a2 * S.yonUshlash * (old ? 1 : 1 - .105 * this.sirpanish);
        // G‘ildirak aylanishi. Sirpanish juda tez o‘zgaradi, shuning uchun qadam yarim-oshkormas hisoblanadi.
        const I = 1.1 + p.massa / 2500, kx = e / S.kp * p.gildirak / m;
        let T = 0;
        if (!old) {
          T = tort / 2; if (T * Math.sign(i) > 0) T *= cheg(1 - (Math.abs(kap) - S.kp) / S.kp * 1.6, 0.12, 1);// tortishni nazorat qilish
          T -= (this.w[g] - wo) * 55 + dvTor / 2;// orqa g‘ildiraklar bir-birini ushlaydi (LSD)
        }
        // Burilishda shinaning yon kuchi uchun tormoz zaxirasi qoldiriladi.
        const yon = Math.max(burilish, cheg(Math.abs(a2), 0, 1) * .7);
        const zaxira = 1 - (old ? .42 : .38) * yon;
        const limit = S.kp * zaxira;
        const abs = cheg(1 - (Math.abs(kap) / limit - 1) * 1.6, .05, 1);
        let B = tor * D * p.gildirak * 1.12 * zaxira * abs;
        if (k.qol && !old) B = Math.max(B, p.massa * G * 0.5 * p.gildirak);// qo‘l tormozi orqa g‘ildirakni qulflaydi
        B += qar * fz * p.gildirak;
        let w = this.w[g] + h * (T - fx * p.gildirak) / (I + h * p.gildirak * kx);
        const db = h * B / (I + h * p.gildirak * kx); w = Math.abs(w) <= db ? 0 : w - Math.sign(w) * db;
        fx = cheg(fx + kx * (w - this.w[g]), -D, D); this.w[g] = w;
        X += fx * c - fy * s; Y += fx * s + fy * c; M += lx * (fx * s + fy * c) - ly * (fx * c - fy * s);
        sK = Math.max(sK, Math.abs(kap)); if (old) sF += Math.atan(ta) / 2; else sR += Math.atan(ta) / 2;
        this.dog[g] = ro;
      }
      X -= 0.5 * RO * p.cda * this.u * Math.abs(this.u);
      if (this.nitro > 0) X += this.nitro * p.massa * cheg(1 - this.u / 88, 0, 1) * 1.6; else if (this.nitro < 0 && this.u > 6) X += this.nitro * p.massa;
      // ESC orqa shina chegaraga yaqinlashganda burilishni yumshatadi. Qo‘l tormozida o‘chadi.
      const ort = Math.abs(Math.atan2(this.v - this.r * p.b, Math.max(tez, SEKIN))) - S.ap * (.78 + .76 * this.sirpanish);
      if (ort > 0 && !k.qol && this.karaxt <= 0) M -= cheg(this.r, -2, 2) * p.inersiya * Math.min(ort * 65, 9);
      const ax = X / p.massa, ay = Y / p.massa;
      this.u += (ax + this.r * this.v) * h; this.v += (ay - this.r * this.u) * h; this.r += M / p.inersiya * h;
      const f = 1 - Math.exp(-h / 0.07); this.ax += (ax - this.ax) * f; this.ay += (ay - this.ay) * f;
      this.yaw += this.r * h; const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
      this.x += (this.u * c - this.v * s) * h; this.z += (-this.u * s - this.v * c) * h;
    }
    if (tor && !gaz && this.tezlik < 0.25) { this.u = this.v = this.r = 0; this.w.fill(0) }
    this.slip.k = tez > 1 ? sK : 0; this.slip.af = tez > 1 ? sF - 0 : 0; this.slip.ar = tez > 1 ? sR : 0; this.tash = tash;
    this.iz = cheg((Math.max(this.dog[2], this.dog[3]) - 1.1) / 1.4, 0, 1) * cheg(this.tezlik / 5, 0, 1);// tutun, iz va chiyillash kuchi
    // Kuzov og‘ishi: faqat ko‘rinish uchun prujina.
    const pr = (q, t, m) => { this[t] += ((m - this[q]) * 130 - this[t] * 15) * QADAM; this[q] += this[t] * QADAM };
    pr('og', 'ogT', cheg(this.ay * 0.0052, -0.09, 0.09)); pr('eg', 'egT', cheg(this.ax * 0.0038, -0.06, 0.06));
    this.zarba *= 0.94; if (y) this.yol.devor(this);
  }

  // Nuqtaga zarba: (px,pz) markazdan masofa, (jx,jz) impuls, N·s.
  turt(px, pz, jx, jz) {
    this.dunyoTezlik(this.vx + jx / this.p.massa, this.vz + jz / this.p.massa);
    this.r += (pz * jx - px * jz) / this.p.inersiya;
  }
}

// Mashina-mashina: har mashina bo‘ylab uchta doira. Har qurilma faqat o‘z mashinasini suradi, boshqasini egasi suradi.
export function toqnash(m, r) {
  if (m.qalqon) return 0;// qalqon ichidagini turtib bo‘lmaydi, ikkinchisi o‘zi chetga chiqadi
  const q = MASHINALAR[r.tur], dx = r.x - m.x, dz = r.z - m.z; if (dx * dx + dz * dz > 49) return 0;
  const R1 = m.p.en / 2, R2 = q.en / 2, l1 = m.p.uzun / 2 - R1, l2 = q.uzun / 2 - R2; let eng = 0, b = null;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
    const o1 = l1 * i + m.p.mx, o2 = l2 * j + q.mx, ax = Math.cos(m.yaw) * o1, az = -Math.sin(m.yaw) * o1, cx = dx + Math.cos(r.yaw) * o2 - ax, cz = dz - Math.sin(r.yaw) * o2 - az;
    const d = Math.hypot(cx, cz) || 1e-3, kir = R1 + R2 - d; if (kir > eng) { eng = kir; b = { nx: cx / d, nz: cz / d, px: ax + cx / d * R1, pz: az + cz / d * R1 } }
  }
  if (!b) return 0;
  const { nx, nz, px, pz } = b; m.x -= nx * Math.min(eng * 0.5, 0.06); m.z -= nz * Math.min(eng * 0.5, 0.06);
  const vx = m.vx + m.r * pz, vz = m.vz - m.r * px, qn = (vx - r.vx) * nx + (vz - r.vz) * nz; if (qn <= 0) return 0;
  const jami = 1 / (1 / m.p.massa + (r.qalqon ? 0 : 1 / q.massa)), J = qn * jami * 1.15; m.turt(px * 0.45, pz * 0.45, -nx * J, -nz * J);
  m.zarba = Math.max(m.zarba, qn); return qn;
}
