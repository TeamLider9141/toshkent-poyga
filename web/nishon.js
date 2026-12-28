// Nishon belgisi: otiladigan aslaha (Bolt, Mina, Shunt) tanlangan bo‘lsa doim ko‘rinadi. Mo‘ljalda raqib bo‘lsa uni to‘rt burchak bilan o‘raydi va
// aslaha chindan shu mashinaga ketadi. Raqib bo‘lmasa oq belgi aslaha qayerga borishini ko‘rsatadi.
import * as T from 'three';
import { NISHON, nishonTop } from '/umumiy/nishon.js'; import { nuqta, yaqin } from '/umumiy/yol.js'; import { QUROL } from '/umumiy/qurol.js'; import { MASHINALAR } from '/umumiy/mashinalar.js';

export class Nishon {
  constructor(sahna) {
    this.S = sahna; this.id = null; this.v = new T.Vector3(); const e = this.e = document.createElement('div'); e.id = 'nishon'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<i></i><i></i><i></i><i></i><b></b><span></span>'; this.yozuv = e.lastChild; document.getElementById('hud').append(e);
  }
  yop() { if (this.tur) { this.id = this.tur = null; this.e.className = '' } }
  _joy(x, y, z) { const k = this.S.kam, v = this.v.set(x, y, z); k.updateMatrixWorld(); v.applyMatrix4(k.matrixWorldInverse); const uz = -v.z; v.applyMatrix4(k.projectionMatrix); return uz }
  _qoy(n, yozuv) { const { clientWidth: W, clientHeight: H } = this.S.r.domElement, s = this.e.style; s.transform = `translate(${((this.v.x + 1) * W / 2).toFixed(1)}px,${((1 - this.v.y) * H / 2).toFixed(1)}px)`; s.setProperty('--n', n.toFixed(1) + 'px'); if (this.yozuv.textContent !== yozuv) this.yozuv.textContent = yozuv }
  // Raqib yo‘q: Mina tushadigan yoki o‘q uchadigan joy.
  _izla(tur, men, orqa) {
    if (orqa) return this.yop(); let x = men.x + Math.cos(men.yaw) * 45, z = men.z - Math.sin(men.yaw) * 45, y = .8; if (tur === 'mine') { const q = yaqin(men.x, men.z), n = nuqta(q.s + 24 + Math.hypot(men.vx || 0, men.vz || 0) * .9, q.d); x = n.x; z = n.z; y = .1 }
    if (this._joy(x, y, z) < 1) return this.yop(); if (this.id != null || this.tur !== tur) { this.id = null; this.tur = tur; this.e.style.setProperty('--r', '#e8eefc'); this.e.className = 'bor izla' } this._qoy(46, 'Nishon yo‘q');
  }
  // men: o‘z mashinam, kor: [id, holat] juftlari, yoq(id): nishonga olib bo‘lmaydiganlar (portlagan). Kamera qo‘yilgandan keyin chaqiriladi.
  yangila(tur, men, menId, kor, orqa, yoq) {
    if (!NISHON[tur] || !men) return this.yop();
    const q = kor.filter(([k]) => k !== menId && !yoq(k)).map(([id, h]) => ({ id, x: h.x, z: h.z, tur: h.tur })), id = nishonTop(men, q, tur, orqa, this.id); if (id == null) return this._izla(tur, men, orqa);
    const h = q.find(o => o.id === id), uz = this._joy(h.x, .6, h.z); if (uz < 1 || Math.abs(this.v.x) > 1.05) return this._izla(tur, men, orqa);
    const p = MASHINALAR[h.tur]; this._qoy(Math.max(46, Math.min(this.S.r.domElement.clientHeight * .34, (p?.en ?? 2) * 1.35 * this.S.kam.projectionMatrix.elements[5] * this.S.r.domElement.clientHeight / 2 / uz)), `${Math.round(Math.hypot(h.x - men.x, h.z - men.z))} m`);
    if (this.id !== id || this.tur !== tur) { this.id = id; this.tur = tur; this.e.style.setProperty('--r', QUROL[tur].rang); this.e.className = ''; void this.e.offsetWidth; this.e.className = 'bor' }
  }
}
