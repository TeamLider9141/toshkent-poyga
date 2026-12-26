// Tarmoq paketlari va raqib mashinani bashorat qilish. Brauzer, server va sinovlar shu bitta faylni ishlatadi.
export const HOLAT = 1, VAQT = 2, SNARYAD = 3, JISM = 19, BIR = 27, HAMMA = 32, HZ = 30;// paket turlari; BIR: bitta holat uzunligi (turisiz), HAMMA: serverdan har o‘yinchiga
export const KOD = 3;// xona kodi necha xonali: server shuncha beradi, sahifa shuncha kutadi
export const BAYROQ = { tormoz: 1, qol: 2, gaz: 4, orqaga: 8 };
const c16 = x => Math.max(-32767, Math.min(32767, Math.round(x)));

// Mashina holati -> 28 bayt. t: server vaqti, ms.
export function yoz(m, k, t, sakrash) {
  const b = new ArrayBuffer(1 + BIR), d = new DataView(b), y = Math.atan2(Math.sin(m.yaw), Math.cos(m.yaw));
  d.setUint8(0, HOLAT); d.setUint8(1, (k.tormoz > 0.1 && !m.orqaga ? 1 : 0) | (k.qol ? 2 : 0) | (k.gaz * (1 - (k.tormoz || 0)) > 0.1 ? 4 : 0) | (m.orqaga ? 8 : 0)); d.setUint16(2, sakrash, true); d.setUint32(4, Math.max(0, Math.round(t * 4)), true);
  d.setFloat32(8, m.x, true); d.setFloat32(12, m.z, true); d.setInt16(16, c16(y * 1e4), true); d.setInt16(18, c16(m.vx * 200), true); d.setInt16(20, c16(m.vz * 200), true); d.setInt16(22, c16(m.r * 2000), true);
  d.setInt8(24, Math.round(m.rul * 150)); d.setUint8(25, Math.min(255, m.ayl / 40)); d.setUint8(26, Math.round(m.iz * 255)); d.setUint8(27, m.uz);
  return b;
}
export function oqi(d, o) {// o: bayroq turgan joy
  return { bay: d.getUint8(o), sakrash: d.getUint16(o + 1, true), t: d.getUint32(o + 3, true) / 4, x: d.getFloat32(o + 7, true), z: d.getFloat32(o + 11, true), yaw: d.getInt16(o + 15, true) / 1e4, vx: d.getInt16(o + 17, true) / 200, vz: d.getInt16(o + 19, true) / 200, r: d.getInt16(o + 21, true) / 2000, rul: d.getInt8(o + 23) / 150, ayl: d.getUint8(o + 24) * 40, iz: d.getUint8(o + 25) / 255, uz: d.getUint8(o + 26) };
}

// Uchayotgan snaryadlar (Shunt, Bolt): server sekundiga 30 marta yuboradi. nish: kimni quvlayapti, 255 bo‘lsa hech kimni.
export function yozJism(q, t) {
  const b = new ArrayBuffer(6 + q.length * JISM), d = new DataView(b); d.setUint8(0, SNARYAD); d.setUint8(1, q.length); d.setUint32(2, Math.max(0, Math.round(t * 4)), true);
  q.forEach((j, i) => { const o = 6 + i * JISM; d.setUint16(o, j.n, true); d.setFloat32(o + 2, j.x, true); d.setFloat32(o + 6, j.z, true); d.setFloat32(o + 10, j.vx, true); d.setFloat32(o + 14, j.vz, true); d.setUint8(o + 18, j.nish ?? 255) }); return b;
}
export function oqiJism(d) {
  const t = d.getUint32(2, true) / 4; return Array.from({ length: d.getUint8(1) }, (_, i) => { const o = 6 + i * JISM, nish = d.getUint8(o + 18); return { n: d.getUint16(o, true), t, x: d.getFloat32(o + 2, true), z: d.getFloat32(o + 6, true), vx: d.getFloat32(o + 10, true), vz: d.getFloat32(o + 14, true), nish: nish === 255 ? null : nish } });
}

const bur = a => Math.atan2(Math.sin(a), Math.cos(a));
// Raqib mashina. Paket kelganda u allaqachon eski, shuning uchun holat hozirgi vaqtgacha davom ettiriladi
// (tezlik, tezlanish va burilish bilan). Yangi paket farq qilsa, farq birdan emas, 0,1 s ichida yo‘qoladi.
export class Uzoq {
  constructor() { this.s = null; this.xx = this.xz = this.xy = 0; this.tx = 0; this.a = 0; this.vx = this.vz = this.r = 0 }
  _bash(t) {
    const s = this.s; let T = Math.max(0, (t - s.t) / 1000); if (T > 0.4) T = 0.4 + 0.25 * (1 - Math.exp(-(T - 0.4) / 0.25));// uzoq jim qolsa, sekin to‘xtaydi
    const v0 = Math.hypot(s.vx, s.vz), f0 = Math.atan2(-s.vz, s.vx), v = Math.max(0, v0 + this.a * T), o = (v0 + v) / 2, w = v0 > 2 ? this.w : 0, f = f0 + w * T / 2;
    const q = Math.abs(w * T) > 1e-3 ? Math.sin(w * T / 2) / (w * T / 2) : 1;
    return { x: s.x + Math.cos(f) * o * T * q, z: s.z - Math.sin(f) * o * T * q, yaw: s.yaw + (Math.abs(s.r) < 3 ? s.r : 0) * T, vx: Math.cos(f0 + w * T) * v, vz: -Math.sin(f0 + w * T) * v };
  }
  qabul(s, t) {
    const e = this.s; if (e && s.t <= e.t) return;
    const kor = e ? this.korinish(t) : null;
    if (e && s.sakrash === e.sakrash && s.t - e.t < 400) {
      const d = (s.t - e.t) / 1000, v1 = Math.hypot(e.vx, e.vz), v2 = Math.hypot(s.vx, s.vz);
      this.a = Math.max(-16, Math.min(12, (v2 - v1) / d)); this.w = v1 > 2 && v2 > 2 ? Math.max(-2.5, Math.min(2.5, bur(Math.atan2(-s.vz, s.vx) - Math.atan2(-e.vz, e.vx)) / d)) : 0;
    } else { this.a = 0; this.w = 0 }
    this.s = s; const p = this._bash(t);
    if (kor && s.sakrash === e.sakrash && Math.hypot(kor.x - p.x, kor.z - p.z) < 12) { this.xx = kor.x - p.x; this.xz = kor.z - p.z; this.xy = bur(kor.yaw - p.yaw); this.tx = t } else this.xx = this.xz = this.xy = 0;
  }
  korinish(t) { const p = this._bash(t), f = Math.exp(-(t - this.tx) / 100); p.x += this.xx * f; p.z += this.xz * f; p.yaw += this.xy * f; return p }
}

// Server soatini topish: eng tez javob kelgan o‘lchov eng ishonchlisi.
export class Soat {
  constructor() { this.o = []; this.farq = 0; this.ping = 0 }
  qosh(ketdi, server, keldi) { this.o.push({ r: keldi - ketdi, f: server - (ketdi + keldi) / 2 }); if (this.o.length > 12) this.o.shift(); const b = this.o.reduce((a, c) => c.r < a.r ? c : a); this.farq = b.f; const l = this.o.slice(-4).map(x => x.r).sort((a, c) => a - c); this.ping = l[l.length >> 1] }
  hozir(t) { return t + this.farq }
}
