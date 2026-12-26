// Eski boshqaruv: ../mana/index.html dagi DRIVE rejimidan (getCarSpecs va loop) aynan ko‘chirilgan.
// Faqat o‘lchov uchun turadi, o‘yin buni ishlatmaydi. Formulalarni o‘zgartirmang: solishtirish asosi shu.
export const ESKI = {
  jiguli: { accel: 9.5, maxSpeed: 24, reverseMax: 10, brake: 32, turnRate: 1.9 },
  bmw: { accel: 34, maxSpeed: 600 / 3.6, reverseMax: 25, brake: 75, turnRate: 1.75 },
  batmobil: { accel: 42, maxSpeed: 800 / 3.6, reverseMax: 30, brake: 90, turnRate: 1.5 },
};

export class EskiMashina {
  constructor(tur) { this.s = ESKI[tur]; this.x = this.z = this.yaw = this.v = 0; this.slip = { k: 0, af: 0, ar: 0 } }
  boshla(v) { this.v = Math.min(v, this.s.maxSpeed) }
  // k: { gaz, tormoz, rul } rul: +1 chapga. dt: kadr vaqti, asl kodda ham fizika kadr bilan birga yurardi.
  kadr(k, dt) {
    dt = Math.min(dt, 0.05);
    const s = this.s;
    if (k.gaz) this.v = Math.min(s.maxSpeed, this.v + s.accel * dt);
    else this.v *= Math.pow(0.45, dt);
    if (k.tormoz) this.v = Math.abs(this.v) < s.brake * dt ? 0 : this.v - Math.sign(this.v) * s.brake * dt;
    if (Math.abs(this.v) > 0.3 && k.rul) this.yaw += Math.sign(k.rul) * s.turnRate * dt * (this.v >= 0 ? 1 : -1);
    this.x += Math.cos(this.yaw) * this.v * dt;
    this.z -= Math.sin(this.yaw) * this.v * dt;
  }
  get tezlik() { return Math.abs(this.v) }
  get yonalish() { return this.yaw }// tezlik yo‘nalishi doim kuzov yo‘nalishi bilan bir xil
}
