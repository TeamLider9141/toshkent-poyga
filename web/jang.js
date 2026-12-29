// Aslahalarning brauzer tomoni: server xabarlari -> mashinaga ta’sir, ekrandagi sumka va jon, ovoz va 3D ko‘rinish.
import { QUROL, SUMKA, JON, NITRO, TORMOZ, tasir, devorZarari, qaytishTezligi } from '/umumiy/qurol.js'; import { oqiJism } from '/umumiy/tarmoq.js'; import { yangiTegish, yaqin } from '/umumiy/yol.js'; import { JangSahna } from '/web/jangsahna.js'; import { Nishon } from '/web/nishon.js'; import { Urdim } from '/web/urdim.js'; import { nishonTop } from '/umumiy/nishon.js';
const $ = id => document.getElementById(id);

export class JangMijoz {
  // o: { sahna, ovoz, yubor, ismi, xabarYoz, mashina: () => o‘z mashinam, joyla: tez => trassaga shu tezlikda qaytarish, titra: kuch => geympad }
  constructor(o) {
    Object.assign(this, o); this.js = new JangSahna(o.sahna); this.nishon = new Nishon(o.sahna); this.urdim = new Urdim(o.sahna, t => this.js.rasmlar[t]); this.id = null; this.H = new Map(); this.kor = new Map(); this.sumka = []; this.tan = 0; this.bipT = 0; this.izT = 0; this.t = 0; this.korgan = new Set(); try { this.korgan = new Set(JSON.parse(localStorage.getItem('tp_aslaha')) ?? []) } catch { }
    $('sumka').replaceChildren(...Array.from({ length: SUMKA }, (_, i) => { const b = document.createElement('button'), li = document.createElement('li'); b.type = 'button'; b.onclick = () => { this.tanla(i); b.blur() }; li.append(b); return li }));
  }
  boshla(id) { this.tugat(); this.js.isit(); this.id = id; this.sumkaChiz(); this.jonChiz() }
  tugat() { this.js.tozala(); this.nishon.yop(); this.urdim.tozala(); this.H.clear(); this.kor.clear(); this.sumka = []; this.tan = 0; this.id = null; $('xavf').classList.remove('bor'); $('zarbaNur').className = ''; $('aslahaIzoh').textContent = '' }
  men() { return this.H.get(this.id) }
  olik(t) { const m = this.men(); return !!m?.olik && t < m.olik + 1500 }// serverdan xabar yo‘qolsa ham abadiy qotib qolmaydi
  qalqon(k, t) { return t < (this.H.get(k)?.shield ?? 0) }

  // ---------- O‘yinchi amallari ----------
  tanla(i) { if (i < this.sumka.length) { this.tan = i; this.sumkaChiz(); this.izoh() } }
  keyingi(q = 1) { const n = this.sumka.length; if (n) this.tanla((this.tan + q + n) % n) }
  ot(orqa) {
    const tur = this.sumka[this.tan]; if (!tur || this.olik(this.t)) return;
    // Ko‘rinib turgan belgi ustun. Orqaga otishda belgi yo‘q, nishon shu zahoti tanlanadi.
    const men = this.kor.get(this.id), raqib = [...this.kor].filter(([k]) => k !== this.id && !this.H.get(k)?.olik).map(([k, h]) => ({ id: k, x: h.x, z: h.z })), nish = men ? nishonTop(men, raqib, tur, !!orqa, this.nishon.id) : null;
    this.yubor({ t: 'ot', i: this.tan, orqa: !!orqa, nish }); this.izT = 1;
  }
  // Har kadrda, fizikadan oldin: kuchlarni mashinaga beradi. Magnit tugashigacha qolgan soniyani qaytaradi.
  kuchlar(m, t, dt, tiq) {
    const o = this.men(); if (!o) return 0; const q = (o.magnit - t) / 1000; m.nitro = t < o.nitro ? (o.orqa ? TORMOZ : NITRO) : 0; m.qalqon = t < o.shield; m.magnit = q > 0 ? Math.min(1, m.magnit + dt * 4, q / .5) : 0;
    const d = m.devorga || 0; m.devorga = 0; const yangi = yangiTegish(m, d, t); if (yangi) tiq(yangi); if (devorZarari(d)) this.yubor({ t: 'urildi', v: +d.toFixed(1) }); return q;
  }

  // Kamera qo‘yilgandan keyin chaqiriladi, aks holda belgi mashinadan bir kadr orqada qoladi.
  belgila(orqaga) { const t = this.t, men = this.kor.get(this.id); if (!men || this.olik(t)) return this.nishon.yop(); this.nishon.yangila(this.sumka[this.tan], men, this.id, [...this.kor], orqaga, k => !!this.H.get(k)?.olik) }

  // ---------- Serverdan ----------
  paket(d, t) { for (const j of oqiJism(d)) this.js.jismJoy(j, t) }
  xabar(m) { const f = this[`_${m.t}`]; if (!f || this.id == null) return false; f.call(this, m); return true }
  joy(id) { return this.kor.get(id) } yaqinlik(p) { const o = this.kor.get(this.id); return !p || !o ? .5 : 1 / (1 + (Math.hypot(p.x - o.x, p.z - o.z) / 28) ** 2) }
  // Qayta ulanganda ham keladi: uzilish paytida yo‘qolgan snaryadlar ekranda qolib ketmasin.
  _jang(m) { for (const n of [...this.js.jism.keys()]) this.js._ol(n); this.tan = Math.max(0, Math.min(this.tan, m.sumka.length - 1)); m.buyum.forEach((t, b) => this.js.buyumQoy(b, t)); for (const j of m.jism) this.js.jismQoy(j); this.H = new Map(m.oy.map(o => [o.id, o])); this.sumka = m.sumka; this.sumkaChiz(); this.jonChiz() }
  _oldi(m) { this.js.buyumQoy(m.b, null); if (m.id === this.id) this.ovoz.aslaha('oldi') }
  _buyum(m) { this.js.buyumQoy(m.b, m.tur) }
  _sumka(m) { this.sumka = m.q; if (m.yangi && m.q.length === 1) this.tan = 0; this.tan = Math.max(0, Math.min(this.tan, m.q.length - 1)); this.sumkaChiz(); if (m.yangi) this.izoh(m.q.at(-1), '+ '); if (m.tashlandi) { $('aslahaIzoh').textContent = `${QUROL[m.tashlandi].nom} tashlandi`; this.izT = performance.now() + 1100 } }
  _jism(m) { this.js.jismQoy(m, true); this.ovoz.aslaha(m.tur, this.yaqinlik(m.dan ?? m)) }
  _ketdi(m) { this.js.jismOl(m.n, m.sabab, m.x, m.z); if (m.sabab === 'otildi') this.ovoz.aslaha('sindi', this.yaqinlik(m)) }
  _kuch(m) { const o = this.H.get(m.id); if (!o) return; o[m.tur] = m.gacha; if (m.tur === 'nitro') o.orqa = m.orqa; this.ovoz.aslaha(m.tur, this.yaqinlik(this.joy(m.id))) }
  _tuzaldi(m) { const o = this.H.get(m.id); if (o) o.jon = JON; const p = this.joy(m.id); this.js.tuzat(m.id); this.ovoz.aslaha('repair', this.yaqinlik(p)); this.jonChiz() }
  _barge(m) { const p = this.joy(m.id); if (p) this.js.barge(p.x, p.z, m.id); this.ovoz.aslaha('barge', this.yaqinlik(p)) }
  // Mening aslaham raqibga tegdi: ro‘yxat, mashina ustidagi son va qisqa ovoz.
  urdi(m, hol, zarar = 0) { if (m.ega !== this.id || m.id === this.id) return; this.urdim.qosh(m.id, this.ismi(m.id), this.rang(m.id), m.tur, hol, zarar, performance.now()); if (hol !== 'qaytdi') this.ovoz.aslaha('urdi') }
  _tosdi(m) { this.urdi(m, 'qaytdi'); const p = this.joy(m.id); this.js.tosdi(m.id, m.tur); this.ovoz.aslaha('tosdi', this.yaqinlik(p)); if (m.id === this.id) this.xabarYoz(`${QUROL[m.tur].nom} qaytarildi`, 900) }
  _jon(m) { const o = this.H.get(m.id); if (o) o.jon = m.jon; this.jonChiz() }
  _zarba(m) {
    const o = this.H.get(m.id), p = this.joy(m.id), kuchli = m.tur === 'shunt' || m.tur === 'mine'; this.urdi(m, 'tegdi', Math.max(0, (o?.jon ?? JON) - m.jon)); if (o) o.jon = m.jon; if (kuchli) this.sahna.agdar(m.id); this.js.zarba(m.id, m.tur, m.nx, m.nz); this.ovoz.aslaha(kuchli ? 'portlash' : 'tegdi', this.yaqinlik(p));
    if (m.id === this.id) { const c = this.mashina(); if (c) tasir(c, m.tur, m.nx, m.nz, Math.random() < .5 ? -1 : 1); this.sahna.silk = Math.min(2, this.sahna.silk + (kuchli ? 1.6 : .7)); this.titra(kuchli ? 1 : .5); this.nur(); this.jonChiz(); this.xabarYoz(m.ega === this.id ? `O‘zingizning ${QUROL[m.tur].nom}` : `${this.ismi(m.ega)}: ${QUROL[m.tur].nom}`, 1300) }
  }
  _portladi(m) {
    const o = this.H.get(m.id), p = this.joy(m.id); this.urdi(m, 'portladi', o?.jon ?? 0); if (o) Object.assign(o, { jon: 0, olik: m.gacha, nitro: 0, magnit: 0, shield: 0 }); if (p) this.js.halokat(p.x, p.z, m.id); this.ovoz.aslaha('portlash', this.yaqinlik(p) * 1.4);
    if (m.id === this.id) { const c = this.mashina(); if (c) { this.oldTez = c.tezlik; c.qoy(c.x, c.z, c.yaw); c.karaxt = 0 } this.sahna.silk = 2; this.titra(1); this.nur(); this.jonChiz(); this.xabarYoz(m.ega === this.id ? 'O‘zingizni portlatdingiz' : `${this.ismi(m.ega)} sizni portlatdi`, 2300) } else if (m.ega === this.id) this.xabarYoz(`${this.ismi(m.id)}ni portlatdingiz`, 2000);
  }
  _tirildi(m) { const o = this.H.get(m.id); if (o) Object.assign(o, { jon: JON, olik: 0, himoya: m.himoya }); this.js.tiril(m.id); if (m.id === this.id) { const c = this.mashina(); this.joyla(c ? qaytishTezligi(this.oldTez || 0, yaqin(c.x, c.z).s) : 0); this.jonChiz() } }

  // ---------- Har kadr ----------
  yangila(t, dt, kor, n) {
    this.t = t; this.kor = new Map(kor); this.js.yangila(t, dt, kor, this.H); if (this.izT && n > this.izT) { this.izT = 0; $('aslahaIzoh').textContent = '' }
    // Sizni quvlayotgan Shunt: masofasi yoziladi va yaqinlashgani sari signal tezlashadi.
    const o = this.kor.get(this.id); let d = Infinity; if (o) for (const j of this.js.jism.values()) if (j.nish === this.id && j.yurar) d = Math.min(d, Math.hypot(j.g.position.x - o.x, j.g.position.z - o.z)); const x = $('xavf'); x.classList.toggle('bor', d < 200);
    if (d < 200) { const s = `Orqangizda Shunt: ${Math.round(d / 5) * 5} m`; if (x.textContent !== s) x.textContent = s; if (n > this.bipT) { this.bipT = n + 90 + d * 5; this.ovoz.signal(1250, .07) } }
  }
  nur() { const e = $('zarbaNur'); e.className = ''; void e.offsetWidth; e.className = 'bor' }
  izoh(tur = this.sumka[this.tan], bosh = '') { if (!tur) return; const yangi = !this.korgan.has(tur); $('aslahaIzoh').textContent = yangi ? `${QUROL[tur].nom}: ${QUROL[tur].izoh}` : bosh + QUROL[tur].nom; this.izT = performance.now() + (yangi ? 4500 : 1300); if (yangi) { this.korgan.add(tur); try { localStorage.setItem('tp_aslaha', JSON.stringify([...this.korgan])) } catch { } } }
  sumkaChiz() { [...$('sumka').children].forEach((li, i) => { const b = li.firstChild, t = this.sumka[i]; if (b.dataset.t !== (t ?? '')) { b.dataset.t = t ?? ''; b.innerHTML = t ? `<img alt="" src="${this.js.rasmlar[t]}">` : ""; if (t && b.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ scale: 1.35 }, { scale: 1 }], 180) } b.disabled = !t; b.setAttribute('aria-label', t ? QUROL[t].nom : `${i + 1}-joy bo‘sh`); b.setAttribute('aria-pressed', !!t && i === this.tan) }) }
  jonChiz() { const j = this.men()?.jon ?? JON, e = $('jon'); e.style.transform = `scaleX(${j / JON})`; e.className = j <= 25 ? 'kam' : j <= 55 ? 'orta' : ''; e.parentElement.setAttribute('aria-valuenow', j) }
}
