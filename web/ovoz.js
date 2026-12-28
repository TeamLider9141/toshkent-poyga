// Ovoz. Har mashinaning o‘z dvigateli ovozlar/ papkasida: bir nechta aylanishda, gaz bilan va gazsiz yozilgan halqalar.
// Ular aylanish va gazga qarab bir-biriga silliq o‘tadi. Shina, shamol, zarba va aslahalar shu yerda hisoblanadi.
import { DVIGATEL, CHASTOTA } from '/ovozlar/royxat.js'; import { MANBA } from '/ovozlar/manba.js';
const fayl = new Map(), cheg = (x, a, b) => x < a ? a : x > b ? b : x;
// Mashina ovozi bir marta yuklanadi. Kelmasa null: o‘yin hisoblangan oddiy ovoz bilan davom etadi.
function yukla(nom) {
  const [tur, k] = MANBA[nom]; if (nom !== tur) return yukla(tur).then(h => h?.map(q => ({ ...q, a: q.a / k })) ?? null);
  if (!fayl.has(tur)) fayl.set(tur, fetch(`/ovozlar/${tur}.wav`).then(r => { if (!r.ok) throw new Error(`${tur}.wav: ${r.status}`); return r.arrayBuffer() }).then(f => {
    const x = new Int16Array(f, 44); return DVIGATEL[tur].map(([a, gaz, bosh, n, kuch]) => { const b = new AudioBuffer({ length: n, sampleRate: CHASTOTA, numberOfChannels: 1 }), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = x[bosh + i] / 32768; return { a, gaz, kuch: kuch * .6, b } });
  }).catch(e => { console.warn(e); fayl.delete(tur); return null })); return fayl.get(tur);
}
export class Ovoz {
  constructor() { this.c = null; this.kuch = .6 }
  yoq() {// brauzer ovozni faqat bosishdan keyin yoqishga ruxsat beradi
    if (this.c) return this.c.resume(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(), sr = c.sampleRate; this.bosh = c.createGain(); this.bosh.gain.value = this.kuch; const lim = c.createDynamicsCompressor(); this.bosh.connect(lim).connect(c.destination);
    const sh = c.createBuffer(1, sr * 2, sr), d = sh.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .6 + (Math.random() * 2 - 1) * .4; d[i] = q * 1.6 }
    // Zaxira dvigatel, fayl yuklanguncha: silindr portlashlari ketma-ketligi, har biri biroz boshqacha.
    const halqa = (ayl, keskin) => { const chast = ayl / 60 * 2, n = 8, L = Math.round(sr * n / chast), b = c.createBuffer(1, L, sr), x = b.getChannelData(0), k = [1, .82, .95, .78, 1.04, .8, .9, .86]; for (let i = 0; i < L; i++) { const p = i / L * n, j = p | 0, f = p - j, e = Math.exp(-f * keskin) * k[j]; x[i] = e * (Math.sin(f * 6.283 * 2.1) * .8 + Math.sin(f * 6.283 * 5.3) * .32 + (Math.random() - .5) * .3) + Math.sin(i / L * n * Math.PI) * .12 } let o = 0; for (const v of x) o += v / L; for (let i = 0; i < L; i++) x[i] = (x[i] - o) * .5; return b };
    const manba = (b, f) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; (f ? s.connect(f) : s).connect(g); s.start(); return { s, g, f } }, filtr = (t, f, Q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = Q; return b };
    const zaxira = [[1500, 2.4], [3600, 3.4], [6400, 4.6]].map(([a, k]) => ({ a, kuch: 1, b: halqa(a, k) }));
    const dv = () => { const past = filtr('lowpass', 1200, .7), chiq = c.createGain(), pan = c.createStereoPanner?.() ?? c.createGain(); chiq.gain.value = 0; past.connect(chiq).connect(pan).connect(this.bosh); const d = { past, chiq, pan, tur: null, ayl: 900 }; this._ulash(d, zaxira); return d };
    this.men = dv(); this.raqib = dv(); this.chiy = manba(sh, filtr('bandpass', 1150, 5)); this.chiy2 = manba(sh, filtr('bandpass', 1900, 9)); this.sham = manba(sh, filtr('lowpass', 500, .4)); this.osh = manba(sh, filtr('lowpass', 170, .8)); for (const m of [this.chiy, this.chiy2, this.sham, this.osh]) m.g.connect(this.bosh); this.sh = sh;
  }
  ovozi(k) { this.kuch = k; if (this.c) this.bosh.gain.setTargetAtTime(k, this.c.currentTime, .05) }
  // Xonadagi mashinalar ovozini poyga boshlanguncha olib qo‘yadi.
  nomi(tur) {
    return MANBA[tur][3];
  }
  sinov(tur) {
    this.yoq();
    if(!this.c) return;
    this.preview={tur,start:this.c.currentTime};
  }
  tayyorla(turlar) { for (const t of turlar) if (t in MANBA) yukla(t) }
  // Halqalarni dvigatelga ulaydi. Hammasi bir paytda boshlanadi va bir xil aylanishda buriladi, shuning uchun portlashlari ustma-ust tushadi.
  _ulash(d, halqalar) {
    const c = this.c, t = c.currentTime + .01, jam = c.createGain(); jam.gain.setValueAtTime(0, c.currentTime); jam.gain.setTargetAtTime(1, t, .05); jam.connect(d.past);
    const h = halqalar.map(({ b, ...q }) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = d.ayl / q.a; g.gain.value = 0; s.connect(g).connect(jam); s.start(t); return { ...q, l: Math.log2(q.a), s, g } });
    h.forEach((q, i) => { const qoshni = n => n && n.gaz === q.gaz ? n.l : null; q.quyi = qoshni(h[i - 1]); q.yuqori = qoshni(h[i + 1]) });
    if (d.jam) { d.jam.gain.setTargetAtTime(0, t, .05); for (const q of d.h) q.s.stop(t + .4) } d.jam = jam; d.h = h;
  }
  _dv(d, tur, ayl, gaz, bal, uzoq = 0, pan = 0, dop = 1) {
    if (d.tur !== tur) { d.tur = tur; yukla(tur).then(h => { if (h && d.tur === tur) this._ulash(d, h) }) }
    const t = this.c.currentTime, l = Math.log2(ayl); d.ayl = ayl * dop;
    for (const h of d.h) {
      const w = l < h.l ? h.quyi == null ? 1 : cheg((l - h.quyi) / (h.l - h.quyi), 0, 1) : h.yuqori == null ? 1 : cheg((h.yuqori - l) / (h.yuqori - h.l), 0, 1), yuk = h.gaz == null ? .52 + .48 * gaz : h.gaz ? gaz ** .7 : 1 - gaz;
      h.g.gain.setTargetAtTime(Math.sqrt(w) * h.kuch * yuk, t, .03); h.s.playbackRate.setTargetAtTime(d.ayl / h.a, t, .025);
    }
    d.past.frequency.setTargetAtTime(d.h[0].gaz == null ? 500 + ayl * .32 + gaz * 2100 : 15000 * MANBA[tur][2] / (1 + uzoq / 25), t, .05); d.chiq.gain.setTargetAtTime(bal, t, .06); d.pan.pan?.setTargetAtTime(pan, t, .05);
  }
  // m: o‘z mashinam, r: eng yaqin raqib { tur, ayl, gaz, uzoq, pan, dop }
  yangila(m, r) {
    if (!this.c || this.c.state !== 'running') return; const t = this.c.currentTime, v = m ? m.tezlik : 0; if (m) this.preview=null;
    if (this.preview) {
      const age=t-this.preview.start;
      if (age<1.75) {
        const gas=Math.sin(Math.PI*age/1.75);
        this._dv(this.men,this.preview.tur,950+4100*gas,gas,.34);
        return;
      }
      this.preview=null;
    }
    if (!m) { for (const d of [this.men, this.raqib]) d.chiq.gain.setTargetAtTime(0, t, .15); for (const q of [this.chiy, this.chiy2, this.sham, this.osh]) q.g.gain.setTargetAtTime(0, t, .15); return }
    this._dv(this.men, m.tur, m.ayl, m.gazi * (m.almash > 0 ? .3 : 1), .42); if (r) this._dv(this.raqib, r.tur, r.ayl, r.gaz, .4 / (1 + (r.uzoq / 9) ** 2), r.uzoq, r.pan, r.dop); else this.raqib.chiq.gain.setTargetAtTime(0, t, .1);
    // Chiyillash chegaradan oldinroq asta boshlanadi: o‘yinchi shina uzilishini eshitib biladi.
    const s = Math.max(0, Math.min(1, (Math.max(...m.dog) - .8) / 1.3)) * Math.min(1, v / 8), q = 1 - m.tash; this.chiy.g.gain.setTargetAtTime(s * .3 * q, t, .05); this.chiy2.g.gain.setTargetAtTime(s * s * .22 * q, t, .05); this.chiy.f.frequency.setTargetAtTime(950 + v * 9, t, .1);
    this.sham.g.gain.setTargetAtTime(Math.min(.3, v * v / 9000), t, .1); this.sham.f.frequency.setTargetAtTime(300 + v * 16, t, .1); this.osh.g.gain.setTargetAtTime(Math.min(.35, v / 160) + m.tash * Math.min(.12, v / 200), t, .06);
  }
  zarba(k) { if (!this.c || this.c.state !== 'running') return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.sh; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(140, t + .25); g.gain.setValueAtTime(Math.min(1, k / 9), t); g.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f).connect(g).connect(this.bosh); s.start(t, Math.random()); s.stop(t + .4) }
  // Devorga tegish: bitta past, qisqa “tiq”.
  tiq(v) { if (!this.c || this.c.state !== 'running') return; this._ton(210, 120, .07, .05 + Math.min(.05, v * .005), 'sine'); this._shov(1500, 500, .035, .04) }
  _ton(f0, f1, V, k, tur = 'triangle', kech = 0) { const c = this.c, t = c.currentTime + kech, o = c.createOscillator(), g = c.createGain(); o.type = tur; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + V); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(k, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + V); o.connect(g).connect(this.bosh); o.start(t); o.stop(t + V + .02) }
  _shov(f0, f1, V, k, tur = 'lowpass', Q = .8) { const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.sh; s.loop = true; f.type = tur; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + V); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(k, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + V); s.connect(f).connect(g).connect(this.bosh); s.start(t, Math.random()); s.stop(t + V + .02) }
  // b: yaqinlik, 0..1. Uzoqdagi portlash past eshitiladi.
  aslaha(tur, b = 1) {
    if (!this.c || this.c.state !== 'running' || b < .03) return; const T = (a, c, V, k, w, q) => this._ton(a, c, V, k * b, w, q), S = (a, c, V, k, w, Q) => this._shov(a, c, V, k * b, w, Q);
    ({ urdi() { T(1650, 1650, .06, .2); T(2200, 2200, .09, .18, 'triangle', .055) }, oldi() { T(740, 990, .09, .22); T(1110, 1320, .12, .2, 'triangle', .07) }, shunt() { T(150, 620, .4, .28, 'sawtooth'); S(500, 2600, .45, .45, 'bandpass', 1.5) }, bolt() { T(1500, 260, .15, .2, 'square'); S(3200, 700, .12, .3, 'bandpass', 2) },
      shock() { S(1800, 3600, .3, .28, 'bandpass', 6); T(95, 70, .3, .2, 'sawtooth') }, barge() { T(210, 42, .5, .6, 'sine'); S(900, 120, .45, .6) }, mine() { T(520, 240, .13, .24, 'square'); T(520, 240, .1, .18, 'square', .12) }, shield() { T(280, 860, .4, .26, 'sine'); T(424, 1290, .4, .14, 'sine') },
      nitro() { S(350, 3000, 1, .75, 'bandpass', .8); T(70, 150, .7, .3, 'sawtooth') }, repair() { [523, 659, 784].forEach((f, i) => T(f, f, .18, .22, 'triangle', i * .08)) }, magnit() { T(110, 330, .35, .3); T(165, 495, .35, .18, 'sine', .06) },
      tegdi() { S(2200, 300, .2, .6); T(260, 90, .18, .3, 'square') }, tosdi() { T(1300, 700, .25, .24, 'sine'); T(1960, 1050, .2, .12, 'sine') }, sindi() { S(3000, 500, .22, .45) }, portlash() { S(1700, 60, .8, 1); T(120, 32, .6, .8, 'sine') } })[tur]?.();
  }
  signal(ch, uz = .16) { if (!this.c || this.c.state !== 'running') return; const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = ch; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + uz); o.connect(g).connect(this.bosh); o.start(t); o.stop(t + uz + .02) }
}
