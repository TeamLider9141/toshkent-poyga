// Sinov uchun o‘yinchi: haqiqiy serverga ulanadi, xohlangan pingni qo‘shib beradi (TCP kabi tartib saqlanadi).
import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process'; import WebSocket from 'ws';
import { Mashina } from '../umumiy/fizika.js'; import { YOL, nuqta, startJoy } from '../umumiy/yol.js'; import { Soat, Uzoq, yoz, oqi, HOLAT, VAQT, SNARYAD, BIR, HAMMA, HZ, oqiJism } from '../umumiy/tarmoq.js'; import { haydovchi } from './avtopilot.mjs';
export const kut = ms => new Promise(r => setTimeout(r, ms)), hozir = () => performance.now();
// e: faqat shu serverning muhit o‘zgaruvchilari (process.env ga yozilsa, yonma-yon testlarning serverlariga ham o‘tib ketadi).
export const yoq = (e = {}) => new Promise((ok, no) => { const p = spawn(process.execPath, [fileURLToPath(new URL('../server.js', import.meta.url))], { env: { ...process.env, ...e, PORT: '0' } }); let s = ''; p.stdout.on('data', d => { s += d; const m = s.match(/localhost:(\d+)/); if (m) ok({ port: +m[1], p, jurnal: () => s }) }); p.stderr.on('data', d => { s += d; process.stderr.write(d) }); p.on('exit', c => no(new Error('server to‘xtadi: ' + c + s))) });
export class Mijoz {
  constructor(port, { ping = 0, tebr = 0, yoqot = 0 } = {}) {
    this.k = { ping, tebr, yoqot }; this.soat = new Soat(); this.uzoq = new Map(); this.kel = []; this.kutuv = []; this.bosib = new Map(); this.bayt = 0; this.paket = 0;
    // yo‘qolgan paket TCP da qayta yuborilguncha hammasini to‘xtatib turadi
    const nav = () => { let oxir = 0; const q = []; return f => { const t = Math.max(oxir, hozir() + ping / 2 + Math.random() * tebr + (Math.random() < yoqot ? 200 + Math.random() * 200 : 0)); oxir = t; q.push(f); setTimeout(() => q.shift()(), t - hozir()) } };
    this.ket = nav(); const kirish = nav(); this.ws = new WebSocket(`ws://127.0.0.1:${port}/ws`); this.ws.binaryType = 'arraybuffer';
    this.ochiq = new Promise((ok, no) => { this.ws.on('open', ok); this.ws.on('error', no) }); this.ws.on('message', (d, b) => kirish(() => this.qabul(d, b)));
  }
  yubor(m) { this.ket(() => this.ws.readyState === 1 && this.ws.send(m instanceof ArrayBuffer ? m : JSON.stringify(m))) }
  qabul(d, bin) {
    if (!bin) { const m = JSON.parse(d); this.kel.push(m); if (m.t === 'kirdi') Object.assign(this, { id: m.id, kod: m.kod, kalit: m.kalit }); if (m.t === 'xona') this.xona = m; this.kutuv = this.kutuv.filter(k => !(k.f(m) && (k.ok(m), true))); return }
    const v = new DataView(d); this.bayt += d.byteLength; this.paket++;
    if (v.getUint8(0) === VAQT) return this.soat.qosh(v.getFloat64(1, true), v.getFloat64(9, true), hozir());
    if (v.getUint8(0) === SNARYAD) { this.jism = oqiJism(v); return }
    for (let i = 0; i < v.getUint8(1); i++) { const j = 2 + i * HAMMA, id = v.getUint8(j); this.bosib.set(id, v.getFloat32(j + 1 + BIR, true)); if (id === this.id) continue; let u = this.uzoq.get(id); if (!u) this.uzoq.set(id, u = new Uzoq()); u.qabul(oqi(v, j + 1), this.soat.hozir(hozir())) }
  }
  kutish(f, ms = 5000) { if (typeof f === 'string') { const t = f; f = m => m.t === t } return new Promise((ok, no) => { const x = setTimeout(() => no(new Error('kelmadi: ' + f)), ms); this.kutuv.push({ f, ok: m => { clearTimeout(x); ok(m) } }) }) }
  async vaqt(n = 6) { for (let i = 0; i < n; i++) { const b = new DataView(new ArrayBuffer(9)); b.setUint8(0, VAQT); b.setFloat64(1, hozir(), true); this.yubor(b.buffer); await kut(25) } await kut(this.k.ping + this.k.tebr * 2 + 30) }
  orin(joy, tur) { const j = startJoy(joy), n = nuqta(j.s, j.d); this.m = new Mashina(tur, YOL); this.m.qoy(n.x, n.z, n.yaw); this.h = haydovchi(this.m.p, 0.74 + Math.random() * 0.1); this.oxY = 0; this.sak = 0 }
  // Bitta kadr: start kelgach avtopilot haydaydi, 30 Hz da holat ketadi.
  kadr(dt, start) { const t = this.soat.hozir(hozir()); if (t < start) return; const k = this.h(this.m); this.m.kadr(k, dt); if (hozir() - this.oxY >= 1000 / HZ - 2) { this.oxY = hozir(); this.yubor(yoz(this.m, k, t, this.sak)) } }
}
export async function xonaOch(port, n, k, mash = ['jiguli', 'bmw', 'batmobil']) {
  const c = []; for (let i = 0; i < n; i++) { const m = new Mijoz(port, k); await m.ochiq; const q = m.kutish('kirdi'); m.yubor(i ? { t: 'kir', kod: c[0].kod, ism: 'Bot' + i, mashina: mash[i % 3] } : { t: 'yarat', ism: 'Bosh', mashina: mash[0] }); await q; c.push(m) }
  await Promise.all(c.map(m => m.vaqt())); return c;
}
