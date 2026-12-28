// Men kimga nima bilan tekkanim: o‘ng tomonda ro‘yxat, tekkan mashina ustida esa ketgan jon. Raqib orqada bo‘lsa ham ro‘yxatda ko‘rinadi.
// Bolt o‘qlari, Shock va Barge ketma-ket tegadi: bitta raqibga shu aslaha bilan tekkani bitta qatorga yig‘iladi.
import * as T from 'three'; import { QUROL } from '/umumiy/qurol.js';
const YIG = 1300, TUR = 4200, ENG_KOP = 4, el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e };

export class Urdim {
  // rasm(tur): aslaha belgisi
  constructor(sahna, rasm) {
    this.S = sahna; this.rasm = rasm; this.v = new T.Vector3(); this.q = []; this.son = []; const h = document.getElementById('hud'); this.e = el('ol'); this.e.id = 'urdim'; this.e.setAttribute('role', 'log'); this.e.setAttribute('aria-label', 'Zarbalaringiz'); h.append(this.e);
    this.u = Array.from({ length: 6 }, () => { const e = el('b', 'urSon'); e.setAttribute('aria-hidden', 'true'); h.append(e); return { e, t: -1e9, id: null, k: 0 } });
  }
  tozala() { this.q = []; this.e.replaceChildren(); for (const u of this.u) { u.id = null; u.e.className = 'urSon' } }
  // hol: 'tegdi' | 'portladi' | 'qaytdi' (qalqon to‘sdi). zarar: ketgan jon.
  qosh(id, ism, rang, tur, hol, zarar, n) {
    let r = this.q.find(r => r.id === id && r.tur === tur && n - r.n < YIG && r.hol !== 'portladi' && (r.hol === 'qaytdi') === (hol === 'qaytdi'));
    if (!r) {
      const e = el('li'), i = el('img'); i.alt = QUROL[tur].nom; i.src = this.rasm(tur); r = { id, tur, zarar: 0, soni: 0, e, m: el('span'), y: el('em') }; const b = el('b', '', ism); b.style.setProperty('--r', rang); e.append(i, b, r.m, r.y); this.e.prepend(e); this.q.unshift(r);
      for (const x of this.q.splice(ENG_KOP)) x.e.remove();
    }
    r.hol = hol; r.n = n; r.soni++; r.zarar += zarar; r.e.className = hol; r.e.style.animation = 'none'; void r.e.offsetWidth; r.e.style.animation = '';
    r.m.textContent = hol === 'portladi' ? 'portladi!' : hol === 'qaytdi' ? 'qalqon to‘sdi' : `tegdi${r.soni > 1 ? ` ×${r.soni}` : ''}`; r.y.textContent = r.zarar ? `−${Math.round(r.zarar)}` : '';
    // Shu mashina ustidagi son: ketma-ket zarbalar qo‘shilib boradi.
    let u = this.u.find(u => u.id === id && n - u.t < 900); if (!u) { u = this.u.reduce((a, b) => b.t < a.t ? b : a); u.k = 0 } u.id = id; u.t = n; u.k += zarar; u.e.textContent = hol === 'qaytdi' ? 'Qalqon' : hol === 'portladi' ? 'Portladi!' : `−${Math.round(u.k)}`; u.e.className = 'urSon'; void u.e.offsetWidth; u.e.className = 'urSon bor ' + hol;
  }
  // Kamera qo‘yilgandan keyin, har kadrda. joy(id): mashinaning ekrandagi holati.
  yangila(n, joy) {
    if (this.q.length && n - this.q.at(-1).n > TUR) this.q.pop().e.remove();
    const k = this.S.kam, { clientWidth: W, clientHeight: H } = this.S.r.domElement;
    for (const u of this.u) {
      if (u.id == null) continue; const y = n - u.t, p = joy(u.id); if (y > 1300 || !p) { u.id = null; u.e.className = 'urSon'; continue }
      k.updateMatrixWorld(); const v = this.v.set(p.x, 2.1 + y / 1300 * .9, p.z).applyMatrix4(k.matrixWorldInverse), old = v.z < -1; v.applyMatrix4(k.projectionMatrix); u.e.style.visibility = old && Math.abs(v.x) < 1 ? '' : 'hidden'; u.e.style.transform = `translate(${((v.x + 1) * W / 2).toFixed(1)}px,${((1 - v.y) * H / 2).toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
}
