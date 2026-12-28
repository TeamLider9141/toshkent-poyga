// Nishon belgisi: tanlangan aslaha Bolt yoki Mina bo‘lsa, mo‘ljaldagi mashinani to‘rt burchak bilan o‘raydi. Aslaha chindan ham shu mashinaga ketadi.
import * as T from 'three';
import { NISHON, nishonTop } from '/umumiy/nishon.js'; import { QUROL } from '/umumiy/qurol.js'; import { MASHINALAR } from '/umumiy/mashinalar.js';

export class Nishon {
  constructor(sahna) {
    this.S = sahna; this.id = null; this.v = new T.Vector3(); const e = this.e = document.createElement('div'); e.id = 'nishon'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<i></i><i></i><i></i><i></i><b></b><span></span>'; this.yozuv = e.lastChild; document.getElementById('hud').append(e);
  }
  yop() { if (this.id != null) { this.id = null; this.e.className = '' } }
  // men: o‘z mashinam, kor: [id, holat] juftlari, yoq(id): nishonga olib bo‘lmaydiganlar (portlagan). Kamera qo‘yilgandan keyin chaqiriladi.
  yangila(tur, men, menId, kor, orqa, yoq) {
    if (!NISHON[tur] || !men) return this.yop();
    const q = kor.filter(([k]) => k !== menId && !yoq(k)).map(([id, h]) => ({ id, x: h.x, z: h.z, tur: h.tur })), id = nishonTop(men, q, tur, orqa, this.id); if (id == null) return this.yop();
    const h = q.find(o => o.id === id), k = this.S.kam, v = this.v.set(h.x, .6, h.z); k.updateMatrixWorld(); v.applyMatrix4(k.matrixWorldInverse); const uz = -v.z; if (uz < 1) return this.yop();
    v.applyMatrix4(k.projectionMatrix); const { clientWidth: W, clientHeight: H } = this.S.r.domElement, p = MASHINALAR[h.tur], olcham = Math.max(38, Math.min(H * .34, (p?.en ?? 2) * 1.35 * k.projectionMatrix.elements[5] * H / 2 / uz));
    const e = this.e, s = e.style; s.transform = `translate(${((v.x + 1) * W / 2).toFixed(1)}px,${((1 - v.y) * H / 2).toFixed(1)}px)`; s.setProperty('--n', olcham.toFixed(1) + 'px');
    const m = `${Math.round(Math.hypot(h.x - men.x, h.z - men.z))} m`; if (this.yozuv.textContent !== m) this.yozuv.textContent = m;
    if (this.id !== id || this.tur !== tur) { this.id = id; this.tur = tur; s.setProperty('--r', QUROL[tur].rang); e.className = ''; void e.offsetWidth; e.className = 'bor' }
  }
}
