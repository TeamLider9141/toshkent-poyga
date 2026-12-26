// Ovoz: yozib olingan dvigatel ovozi yo‘q, shuning uchun hammasi shu yerda hisoblanadi. Uch xil aylanishdagi
// halqa bir-biriga silliq o‘tadi, ustiga shina chiyillashi, shamol va zarba qo‘shiladi.
export class Ovoz {
  constructor() { this.c = null; this.kuch = .6 }
  yoq() {// brauzer ovozni faqat bosishdan keyin yoqishga ruxsat beradi
    if (this.c) return this.c.resume(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(), sr = c.sampleRate; this.bosh = c.createGain(); this.bosh.gain.value = this.kuch; const lim = c.createDynamicsCompressor(); this.bosh.connect(lim).connect(c.destination);
    const sh = c.createBuffer(1, sr * 2, sr), d = sh.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .6 + (Math.random() * 2 - 1) * .4; d[i] = q * 1.6 }
    // Dvigatel halqasi: silindr portlashlari ketma-ketligi, har biri biroz boshqacha.
    const halqa = (ayl, keskin) => { const chast = ayl / 60 * 2, n = 8, L = Math.round(sr * n / chast), b = c.createBuffer(1, L, sr), x = b.getChannelData(0), k = [1, .82, .95, .78, 1.04, .8, .9, .86]; for (let i = 0; i < L; i++) { const p = i / L * n, j = p | 0, f = p - j, e = Math.exp(-f * keskin) * k[j]; x[i] = e * (Math.sin(f * 6.283 * 2.1) * .8 + Math.sin(f * 6.283 * 5.3) * .32 + (Math.random() - .5) * .3) + Math.sin(i / L * n * Math.PI) * .12 } let o = 0; for (const v of x) o += v / L; for (let i = 0; i < L; i++) x[i] = (x[i] - o) * .5; return b };
    const manba = (b, f) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; (f ? s.connect(f) : s).connect(g); s.start(); return { s, g, f } }, filtr = (t, f, Q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = Q; return b };
    const dv = () => { const past = filtr('lowpass', 1200, .7), chiq = c.createGain(), pan = c.createStereoPanner?.() ?? c.createGain(); chiq.gain.value = 0; past.connect(chiq).connect(pan).connect(this.bosh); const h = [[1500, 2.4], [3600, 3.4], [6400, 4.6]].map(([a, k]) => { const m = manba(halqa(a, k)); m.g.connect(past); return { a, ...m } }); return { past, chiq, pan, h } };
    this.men = dv(); this.raqib = dv(); this.chiy = manba(sh, filtr('bandpass', 1150, 5)); this.chiy2 = manba(sh, filtr('bandpass', 1900, 9)); this.sham = manba(sh, filtr('lowpass', 500, .4)); this.osh = manba(sh, filtr('lowpass', 170, .8)); for (const m of [this.chiy, this.chiy2, this.sham, this.osh]) m.g.connect(this.bosh); this.sh = sh;
  }
  ovozi(k) { this.kuch = k; if (this.c) this.bosh.gain.setTargetAtTime(k, this.c.currentTime, .05) }
  _dv(d, ayl, gaz, bal, pan = 0, dop = 1) {
    const t = this.c.currentTime, w = d.h.map(h => Math.max(0, 1 - Math.abs(Math.log2(ayl / h.a)) / 1.05)), j = Math.hypot(...w) || 1; d.h.forEach((h, i) => { h.g.gain.setTargetAtTime(w[i] / j, t, .03); h.s.playbackRate.setTargetAtTime(Math.min(3, Math.max(.3, ayl / h.a * dop)), t, .025) });
    d.past.frequency.setTargetAtTime(500 + ayl * .32 + gaz * 2100, t, .05); d.chiq.gain.setTargetAtTime(bal, t, .06); d.pan.pan?.setTargetAtTime(pan, t, .05);
  }
  // m: o‘z mashinam, r: eng yaqin raqib { ayl, uzoq, pan, dop }
  yangila(m, r) {
    if (!this.c || this.c.state !== 'running') return; const t = this.c.currentTime, v = m ? m.tezlik : 0; if (!m) { for (const d of [this.men, this.raqib]) d.chiq.gain.setTargetAtTime(0, t, .15); for (const q of [this.chiy, this.chiy2, this.sham, this.osh]) q.g.gain.setTargetAtTime(0, t, .15); return }
    this._dv(this.men, m.ayl, m.gazi, .22 + .2 * m.gazi); if (r) this._dv(this.raqib, r.ayl, .6, .4 / (1 + (r.uzoq / 9) ** 2), r.pan, r.dop); else this.raqib.chiq.gain.setTargetAtTime(0, t, .1);
    // Chiyillash chegaradan oldinroq asta boshlanadi: o‘yinchi shina uzilishini eshitib biladi.
    const s = Math.max(0, Math.min(1, (Math.max(...m.dog) - .8) / 1.3)) * Math.min(1, v / 8), q = 1 - m.tash; this.chiy.g.gain.setTargetAtTime(s * .3 * q, t, .05); this.chiy2.g.gain.setTargetAtTime(s * s * .22 * q, t, .05); this.chiy.f.frequency.setTargetAtTime(950 + v * 9, t, .1);
    this.sham.g.gain.setTargetAtTime(Math.min(.3, v * v / 9000), t, .1); this.sham.f.frequency.setTargetAtTime(300 + v * 16, t, .1); this.osh.g.gain.setTargetAtTime(Math.min(.35, v / 160) + m.tash * Math.min(.9, v / 25), t, .06);
  }
  zarba(k) { if (!this.c || this.c.state !== 'running') return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.sh; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(140, t + .25); g.gain.setValueAtTime(Math.min(1, k / 9), t); g.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f).connect(g).connect(this.bosh); s.start(t, Math.random()); s.stop(t + .4) }
  _ton(f0, f1, V, k, tur = 'triangle', kech = 0) { const c = this.c, t = c.currentTime + kech, o = c.createOscillator(), g = c.createGain(); o.type = tur; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + V); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(k, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + V); o.connect(g).connect(this.bosh); o.start(t); o.stop(t + V + .02) }
  _shov(f0, f1, V, k, tur = 'lowpass', Q = .8) { const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.sh; s.loop = true; f.type = tur; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + V); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(k, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + V); s.connect(f).connect(g).connect(this.bosh); s.start(t, Math.random()); s.stop(t + V + .02) }
  // b: yaqinlik, 0..1. Uzoqdagi portlash past eshitiladi.
  aslaha(tur, b = 1) {
    if (!this.c || this.c.state !== 'running' || b < .03) return; const T = (a, c, V, k, w, q) => this._ton(a, c, V, k * b, w, q), S = (a, c, V, k, w, Q) => this._shov(a, c, V, k * b, w, Q);
    ({ oldi() { T(740, 990, .09, .22); T(1110, 1320, .12, .2, 'triangle', .07) }, shunt() { T(150, 620, .4, .28, 'sawtooth'); S(500, 2600, .45, .45, 'bandpass', 1.5) }, bolt() { T(1500, 260, .15, .2, 'square'); S(3200, 700, .12, .3, 'bandpass', 2) },
      shock() { S(1800, 3600, .3, .28, 'bandpass', 6); T(95, 70, .3, .2, 'sawtooth') }, barge() { T(210, 42, .5, .6, 'sine'); S(900, 120, .45, .6) }, mine() { T(520, 240, .13, .24, 'square'); T(520, 240, .1, .18, 'square', .12) }, shield() { T(280, 860, .4, .26, 'sine'); T(424, 1290, .4, .14, 'sine') },
      nitro() { S(350, 3000, 1, .75, 'bandpass', .8); T(70, 150, .7, .3, 'sawtooth') }, repair() { [523, 659, 784].forEach((f, i) => T(f, f, .18, .22, 'triangle', i * .08)) }, magnit() { T(110, 330, .35, .3); T(165, 495, .35, .18, 'sine', .06) },
      tegdi() { S(2200, 300, .2, .6); T(260, 90, .18, .3, 'square') }, tosdi() { T(1300, 700, .25, .24, 'sine'); T(1960, 1050, .2, .12, 'sine') }, sindi() { S(3000, 500, .22, .45) }, portlash() { S(1700, 60, .8, 1); T(120, 32, .6, .8, 'sine') } })[tur]?.();
  }
  signal(ch, uz = .16) { if (!this.c || this.c.state !== 'running') return; const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = ch; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + uz); o.connect(g).connect(this.bosh); o.start(t); o.stop(t + uz + .02) }
}
