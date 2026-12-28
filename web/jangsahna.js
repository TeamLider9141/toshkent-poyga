// Aslahalarning 3D ko‘rinishi: yo‘ldagi belgilar, snaryadlar, qalqon, nitro olovi, portlash. Hisob-kitob yo‘q, faqat chizish.
// Hamma shakl va material bir marta yaratiladi, poyga paytida faqat ko‘chiriladi: telefonlarda ham qotmasin.
import * as T from 'three';
import { QUROL, TURLAR, BUYUMLAR } from '/umumiy/qurol.js'; import { MASHINALAR } from '/umumiy/mashinalar.js'; import { model } from './buyum.js';
import { material } from './detal.js';
import { surat } from './rasm.js'; import { Nur, TUR, IZ } from './nur.js';

const QOSH = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }, rang = t => new T.Color(QUROL[t].rang), tas = (a, b) => a + (b - a) * Math.random(), PI2 = Math.PI * 2;
// Bir marta yaratiladigan ranglar: otish paytida yangi obyekt ochilmaydi.
const R = Object.fromEntries(TURLAR.map(t => [t, rang(t)])), RANG = (r, g, b) => new T.Color(r, g, b), OQ = RANG(1, .95, .88), OLOV = RANG(1.5, .52, .12), KUL = RANG(.2, .2, .23), KOK = RANG(.45, .8, 1.25), ALANGA = RANG(.08, .5, 1.5), YASHIL = RANG(.25, 1.3, .45);


export class JangSahna {
  constructor(S) {
    this.S = S; this.s = S.s; this.vaqt = 0; this.jism = new Map(); this.aura = new Map(); const nur = this.nur = S.nurT;
    const yerG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), nurM = (r, o = 1) => new T.MeshBasicMaterial({ map: nur, color: r, opacity: o, ...QOSH }), spr = (r, o = 1) => new T.SpriteMaterial({ map: nur, color: r, opacity: o, ...QOSH });
    // Geometriya yo‘l va sumka uchun umumiy. Tur va joyni server belgilaydi.
    const mat=material(S.muhit);
    this.modellar={}; this.rasmlar={};
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10);
    const key=new T.DirectionalLight(0xfff3da,2.6);
    key.position.set(-2,5,4);
    scene.add(new T.HemisphereLight(0xe1efff,0xaca99e,1.42),key);
    cam.position.set(1.5,1.3,5); cam.lookAt(0,0,0);
    for(const tur of TURLAR) {
      const geo=this.modellar[tur]=model(tur);
      const obj=new T.Mesh(geo,mat);
      scene.add(obj);
      this.rasmlar[tur]=surat(S.r,scene,cam,96,96);
      scene.remove(obj);
    }
    const shadow=new T.MeshBasicMaterial({map:nur,color:0x07090b,transparent:true,depthWrite:false,opacity:.82});
    const ground=new T.PlaneGeometry(2.45,1.76).rotateX(-Math.PI/2);
    this.buyum=BUYUMLAR.map((_,i)=>{
      const g=new T.Group(),s=new T.Mesh(this.modellar.nitro,mat),y=new T.Mesh(ground,shadow);
      y.layers.set(1); y.position.y=.042;
      g.add(s,y);
      g.visible=false; this.s.add(g);
      return {g,s,y,tur:null,o:0,f:i*1.7};
    });
    this.buyumJoyla();
    // Snaryad shakllari. Zarralar, izlar va sharlar: nur.js.
    const N = this.N = new Nur(S.tutun.mesh.material.uniforms.noiseMap.value); N.yadroM.uniforms.c.value.copy(R.shunt); N.oqM.uniforms.c.value.copy(R.bolt); for (const m of N.meshlar()) this.s.add(m);
    const minaG = model('xavf'), sM = { shunt: spr(R.shunt, .8), bolt: spr(R.bolt), mine: spr(R.mine) }, yM = { shunt: nurM(R.shunt, .8), bolt: nurM(R.bolt, .55), mine: nurM(R.mine, .6) };
    const S1 = (m, k, y = 0) => { const q = new T.Sprite(m); q.scale.setScalar(k); q.position.y = y; return q }, Y1 = (m, k, u = 1) => { const q = new T.Mesh(yerG, m); q.scale.set(k * u, 1, k); q.position.y = .06; q.layers.set(1); return q };
    this.yasa = {
      shunt: () => { const g = new T.Group(), k = new T.Mesh(N.yadroG, N.yadroM), n = S1(sM.shunt, 3.6, .95); k.position.y = .95; k.renderOrder = 5; g.add(k, n, Y1(yM.shunt, 8)); g.nur1 = n; g.ayl = k; return g },
      bolt: () => { const g = new T.Group(), k = new T.Mesh(N.kvad, N.oqM); k.position.y = .72; k.renderOrder = 6; g.add(k, S1(sM.bolt, 1.9, .72), Y1(yM.bolt, 3, 2.2)); return g },
      mine: () => { const g = new T.Group(), k = new T.Mesh(minaG, mat), n = S1(sM.mine, 2.4, .62); k.position.y = .247; g.add(k, n, Y1(yM.mine, 2.8)); g.nur1 = n; g.ayl = k; return g },
      shock: () => { const g = new T.Group(), k = new T.Mesh(N.g.quyun, N.yasa.quyun()); k.material.uniforms.c.value.copy(R.shock); k.renderOrder = 6; g.add(k); g.ayl = k; return g },
    };
    this.bosh = Object.fromEntries(Object.keys(this.yasa).map(t => [t, Array.from({ length: 2 }, this.yasa[t])])); this.auraB = Array.from({ length: 4 }, () => this._aura()); this.kor = new Map(); this.zarbaJoy = { t: -9, x: 0, z: 0 }; this.buz = []; S.buzilish = [];
    this.isit();
  }
  // Shaderlar oldindan tayyorlanadi, aks holda birinchi otishda ekran qotib olardi. Ob-havo yoqilganda sahna boshqa nishonga chiziladi, orqa oyna esa
  // doim ekranga: rang chiqishi har xil, shuning uchun ikkala xili ham tayyorlanadi. Tuman, soya va mashinalar ham shaderga ta’sir qiladi, shu sababli har poyga sanog‘ida qayta chaqiriladi.
  isit() {
    const { S, N } = this, hid = new T.Group(), bel = this.buyum[0].g, kor = new Map(), och = q => { if (!kor.has(q)) kor.set(q, q.visible); q.visible = true }, r = S.r, eski = r.getRenderTarget(), nish = this.isN ??= new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    for (const t in this.bosh) hid.add(...this.bosh[t]); for (const a of this.auraB) hid.add(a.g); hid.traverse(och); och(bel); for (const m of N.meshlar()) och(m);
    this.s.add(hid); for (const n of [null, nish]) { r.setRenderTarget(n); r.compile(this.s, S.kam) } r.setRenderTarget(eski); this.s.remove(hid); hid.clear(); for (const [q, v] of kor) q.visible = v;
  }
  // Zona almashganda belgilar yangi trassaning qatorlariga ko‘chadi: hamma zonada soni bir xil.
  buyumJoyla() { this.buyum.forEach(({ g }, i) => { const b = BUYUMLAR[i]; g.position.set(b.x, 0, b.z); g.rotation.y = b.yaw - Math.PI / 2 }) }
  // Bitta mashinaga tegishli doimiy effektlar: qalqon, skaner, magnit, havo tormozi.
  _aura() {
    const g = new T.Group(), N = this.N, a = { g }; for (const [k, G] of [['q', 'qalqon'], ['s', 'skan'], ['m', 'may'], ['y', 'yer'], ['h', 'havo']]) { const m = a[k] = new T.Mesh(N.g[G], N.yasa[G]()); m.visible = false; m.renderOrder = 5; m.frustumCulled = false; g.add(m) }
    a.y.layers.set(1); a.q.material.uniforms.c.value.set(.62, .82, 1.25); a.s.material.uniforms.c.value.copy(YASHIL); a.s.material.uniforms.c2.value.copy(R.repair).multiplyScalar(1.3); a.m.material.uniforms.c.value.copy(R.magnit).multiplyScalar(1.5); a.y.material.uniforms.c.value.copy(R.magnit); a.h.material.uniforms.c.value.copy(KOK); return a;
  }
  // qB, qO: qalqon ochilgan va yopilgan vaqt, rT: tuzatish, tokT: Shock tekkan payt, mK, hK: magnit va havo tormozi kuchi.
  aur(id) { let a = this.aura.get(id); if (!a) { a = this.auraB.pop() ?? this._aura(); Object.assign(a, { qB: -9, qO: -9, qol: false, nit: false, rT: -9, tokT: -9, mK: 0, hK: 0, iz: 0, mz: 0 }); a.q.material.uniforms.urT.value = -9; this.aura.set(id, a); this.s.add(a.g) } return a }
  tozala() { this.vaqt = 0; this.zarbaJoy.t = -9; this.kor = new Map(); for (const n of [...this.jism.keys()]) this._ol(n); this.N.tozala(); this.buz.length = this.S.buzilish.length = 0; for (const a of this.aura.values()) { this.s.remove(a.g); this.auraB.push(a) } this.aura.clear(); for (const b of this.buyum) { b.tur = null; b.g.visible=false } for (const o of this.S.mash.values()) { o.yoq = o.mil = false; o.hop = null; for (const M of [o.yaqinM, o.uzoqM]) if (M?.G) { M.G.rotation.x = 0; M.G.position.set(0, 0, 0) } } }
  _ol(n) { const j = this.jism.get(n); if (!j) return; this.s.remove(j.g); this.bosh[j.tur].push(j.g); if (j.l) j.l.bor = false; this.N.yOch(j.belgi); this.N.yOch(j.maydon, .3); this.jism.delete(n) }
  // Zarralar soni: zaif qurilmada yarmi.
  _n(k) { return Math.round(k * (this.S.past ? .5 : 1)) }
  // Mashinaning o‘lchamlari va yo‘nalishi: effekt har kuzovning o‘z bamperidan chiqadi.
  _mash(id) { const h = this.kor.get(id), o = this.S.mash.get(id); if (!h || !o) return null; const p = MASHINALAR[o.tur], c = Math.cos(h.yaw), s = Math.sin(h.yaw); return { h, o, p, c, s, vx: h.vx || 0, vz: h.vz || 0, x: h.x + c * p.mx, z: h.z - s * p.mx, old: p.uzun / 2 } }
  // Kamera silkinishi faqat yaqinda bo‘lgan voqeaga. Uni sozlama (kamSilk) o‘chiradi.
  _silk(x, z, k) { const q = this.S.kam.position, d = Math.hypot(x - q.x, z - q.z); this.S.silk = Math.min(2, this.S.silk + k / (1 + (d / 13) ** 2)) }
  // Havo to‘lqini: ekrandagi tasvirni ham bukadi (ob-havo.js chizadi).
  _buz(x, y, z, r, V, k, id = null, kech = 0) { if (this.S.kamSilk === false) return; if (this.buz.length > 5) this.buz.shift(); this.buz.push({ x, y, z, R: r, V, k, id, t: this.vaqt + kech }) }
  _chang() { const z = this.S.zona; return z && z.nam < .3 ? (this.changR ??= new T.Color()).set(z.yorug.yer).multiplyScalar(.75) : KUL }

  buyumQoy(b, tur) { const q = this.buyum[b]; if (!tur && q.tur) { const c = R[q.tur], p = q.g.position, N = this.N; for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; N.z(TUR.uchqun, p.x, 1.2, p.z, Math.cos(a) * 6, tas(1, 5), Math.sin(a) * 6, .05, .02, .45, c, 1.6, 9, 1) } N.z(TUR.yulduz, p.x, 1.2, p.z, 0, 0, 0, 1.6, .6, .22, c, 1.2); N.y(IZ.tolqin, p.x, p.z, .4, 2.6, .4, c, .8) } q.tur = tur; if (tur) { q.s.geometry = this.modellar[tur]; q.o = 0 } }
  // yangi: hozir otildi. Qayta ulanganda kelgan eski snaryadlar otilish effektisiz qo‘yiladi.
  jismQoy(j, yangi = false) {
    this._ol(j.n); const g = this.bosh[j.tur].pop() ?? this.yasa[j.tur](), N = this.N, q = { ...j, g, xx: 0, xz: 0, tug: this.vaqt, iz: 0, puls: 0 }; g.position.set(j.x, 0, j.z); g.scale.setScalar(1); if (g.ayl) g.ayl.rotation.set(0, 0, 0); if (j.yurar) g.rotation.y = Math.atan2(-j.vz, j.vx); this.s.add(g); this.jism.set(j.n, q);
    if (j.tur === 'shunt' && j.yurar) q.l = N.lenta.ol(R.shunt, .5, .34, 1.5); else if (j.tur === 'bolt') q.l = N.lenta.ol(R.bolt, .16, .13, 1.2); else if (j.tur === 'mine' && j.dan) q.l = N.lenta.ol(R.mine, .26, .4, .7);
    if (!yangi) return; const m = this._mash(j.ega); if (j.tur === 'shunt') this._otShunt(q, m); else if (j.tur === 'bolt') this._otBolt(q, m); else if (j.tur === 'mine' && m) { const o = j.dan ? 1 : -1, x = m.x + m.c * m.old * o, z = m.z - m.s * m.old * o; N.z(TUR.yulduz, x, .8, z, m.vx, 0, m.vz, 1.5, .5, .2, R.mine, 1.6); for (let i = 0; i < this._n(5); i++) N.z(TUR.tutun, x, .5, z, m.vx * .6 + tas(-2, 2), tas(.5, 2), m.vz * .6 + tas(-2, 2), .25, .9, .5, this._chang(), 1, 0, 2) }
  }
  // Og‘iz alangasi old (yoki orqa) bamperda, mashina bilan birga siljiydi.
  _ogiz(m, o, c, k) { const x = m.x + m.c * (m.old + .15) * o, z = m.z - m.s * (m.old + .15) * o, N = this.N; N.z(TUR.yulduz, x, .72, z, m.vx, 0, m.vz, 2.1 * k, .7 * k, .15 + .08 * k, c, 2); N.z(TUR.nur, x, .72, z, m.vx, 0, m.vz, 1.5 * k, 2.2 * k, .16, c, 1.2); N.y(IZ.nur, x, z, 4 * k, 5 * k, .22, c, 1.1, 0, 0, m.vx, m.vz); return [x, z] }
  _otShunt(j, m) {
    if (!m) return; const N = this.N, o = j.yurar ? 1 : -1, [x, z] = this._ogiz(m, o, R.shunt, 1.25); if (m.o.oz) this.S.silk = Math.min(2, this.S.silk + .35); N.y(IZ.tolqin, x, z, .5, 4.2, .36, R.shunt, 1.1, 0, 0, m.vx * .8, m.vz * .8);
    for (let i = 0; i < this._n(20); i++) { const a = tas(-.55, .55), u = tas(9, 26) * o, c = m.c * Math.cos(a) + m.s * Math.sin(a), s = m.s * Math.cos(a) - m.c * Math.sin(a); N.z(TUR.uchqun, x, .7, z, m.vx + c * u, tas(-1, 6), m.vz - s * u, .06, .02, tas(.2, .45), i % 3 ? R.shunt : OQ, 1.8, 12, 1.5) }
    for (let i = 0; i < this._n(7); i++) N.z(TUR.tutun, x, .5, z, m.vx * .75 + tas(-4, 4), tas(.3, 1.6), m.vz * .75 + tas(-4, 4), .4, 1.35, tas(.35, .6), this._chang(), 1, -1, 3);
  }
  _otBolt(j, m) {
    if (!m) return; const N = this.N, o = m.c * j.vx - m.s * j.vz > 0 ? 1 : -1, [x, z] = this._ogiz(m, o, R.bolt, .72); if (m.o.oz) this.S.silk = Math.min(2, this.S.silk + .14); const v = Math.hypot(j.vx, j.vz) || 1, c = j.vx / v, s = j.vz / v;
    for (let i = 0; i < this._n(8); i++) { const u = tas(6, 18), e = tas(-7, 7); N.z(TUR.uchqun, x, .72, z, m.vx + c * u - s * e, tas(-1, 4), m.vz + s * u + c * e, .04, .015, tas(.12, .26), i & 1 ? R.bolt : OQ, 2, 8, 2) }
  }
  jismOl(n, sabab, x, z) {
    const j = this.jism.get(n); if (!j) return; const N = this.N, c = R[j.tur];
    if (sabab === 'tegdi') { Object.assign(this.zarbaJoy, { t: this.vaqt, x, z }); if (j.tur === 'shock') this._ur(x, z, .7) }
    else if (sabab === 'devor') this._uchqunlar(x, .75, z, c, 16, -(j.vx || 0) * .12, -(j.vz || 0) * .12);
    else if (sabab === 'otildi') { if (j.tur === 'bolt') this._uchqunlar(x, .75, z, c, 14, 0, 0); else this.portla(x, z, j.tur, .55) }
    else if (sabab === 'muddat' && j.tur !== 'shock') { N.z(TUR.nur, x, .8, z, 0, 0, 0, 1.6, .2, .3, c, 1.2); for (let i = 0; i < 6; i++) N.z(TUR.uchqun, x, .7, z, tas(-4, 4), tas(1, 4), tas(-4, 4), .04, .02, .35, c, 1.5, 9) }
    this._ol(n);
  }

  // Urilish uchqunlari: vx, vz sachrash yo‘nalishi.
  _uchqunlar(x, y, z, c, n, vx, vz, tez = 9) { const N = this.N; N.z(TUR.yulduz, x, y, z, vx, 0, vz, 1.7, .5, .18, c, 2); N.z(TUR.nur, x, y, z, vx, 0, vz, 1.1, 1.7, .2, c, 1.3); N.y(IZ.nur, x, z, 3, 3.6, .24, c, .9); for (let i = 0, q = this._n(n); i < q; i++) { const a = Math.random() * PI2, v = tas(.3, 1) * tez; N.z(TUR.uchqun, x, y, z, vx + Math.cos(a) * v, tas(0, 8), vz + Math.sin(a) * v, .05, .015, tas(.25, .6), i % 3 ? c : OQ, 2, 16, .8) } }
  // Portlash: chaqnash, olov shari, havo to‘lqini, uchqun, parcha, tutun, yerda kuyik. vx, vz: portlagan narsaning tezligi.
  portla(x, z, tur, k = 1, c = R[tur] ?? OLOV, vx = 0, vz = 0) {
    const N = this.N, iss = tur === 'shunt' ? (this.shO ??= R.shunt.clone().lerp(OLOV, .35)) : OLOV, q = Math.min(1, Math.hypot(x - this.S.kam.position.x, z - this.S.kam.position.z) / 16);// kamera yonida bo‘lsa chaqnash yo‘lni to‘smasin
    this._silk(x, z, .9 * k); this._buz(x, .8, z, 7 * k + 2, .42, .9 * k);
    N.z(TUR.yulduz, x, 1, z, vx * .5, 0, vz * .5, 4.6 * k + 1, 1.5, .2, c, .8 + 1.4 * q); N.z(TUR.nur, x, .9, z, vx * .5, 0, vz * .5, 2.6 * k + 1, 4.4 * k + 1, .2, iss, .25 + .9 * q); N.shar('olov', x, .75, z, (2.3 * k + .8) * (.45 + .55 * q), .42 + .16 * k, iss, 1.4, 0, vx, vz); N.shar('gumbaz', x, .2, z, 5.2 * k + 1.4, .28, c, .08 + .34 * q, 0, vx, vz);
    N.y(IZ.tolqin, x, z, .8, 7.5 * k + 2, .5, c, 1.3, 0, 0, vx * .4, vz * .4); N.y(IZ.nur, x, z, 8 * k + 2, 9 * k + 2, .5, iss, .35 + .6 * q, 0, 0, vx * .3, vz * .3); N.y(IZ.kuyik, x, z, 2 * k + .7, 2.3 * k + .8, 5, iss, 1, Math.random() * 6);
    for (let i = 0, n = this._n(16 + 26 * k); i < n; i++) { const a = Math.random() * PI2, v = tas(4, 19) * (.5 + .5 * k); N.z(TUR.uchqun, x, .7, z, vx * .5 + Math.cos(a) * v, tas(1, 11) * (.6 + .4 * k), vz * .5 + Math.sin(a) * v, tas(.04, .09), .02, tas(.4, 1), i % 3 ? c : iss, 2.2, 15, .6) }
    for (let i = 0, n = this._n(10 * k); i < n; i++) { const a = Math.random() * PI2, v = tas(3, 9); N.z(TUR.parcha, x, .8, z, vx * .45 + Math.cos(a) * v, tas(4, 10), vz * .45 + Math.sin(a) * v, tas(.08, .22), .07, tas(.8, 1.4), iss, 2.4, 17, .25) }
    for (let i = 0, n = this._n(6 + 5 * k); i < n; i++) { const a = Math.random() * PI2, v = tas(1, 5) * k; N.z(TUR.olov, x, .7, z, vx * .5 + Math.cos(a) * v, tas(1, 4), vz * .5 + Math.sin(a) * v, .5 * k + .2, (tas(1.1, 1.9) * k + .3) * (.6 + .4 * q), tas(.35, .65), iss, .5 + .8 * q, 0, 2.2) }
    for (let i = 0, n = this._n(5 + 4 * k); i < n; i++) N.z(TUR.tutun, x + tas(-1, 1) * k, .8, z + tas(-1, 1) * k, vx * .3 + tas(-2.5, 2.5), tas(1.6, 4), vz * .3 + tas(-2.5, 2.5), .7 * k, tas(1.7, 2.6) * k + .4, tas(.8, 1.3), KUL, .55, 0, 1.4, .12);
  }
  // Mashina butunlay portladi: ikkinchi, kechikkan portlash va ko‘proq parcha.
  halokat(x, z, id) {
    const m = this._mash(id), vx = m ? m.vx : 0, vz = m ? m.vz : 0, N = this.N, q = Math.min(1, Math.hypot(x - this.S.kam.position.x, z - this.S.kam.position.z) / 16); this.portla(x, z, null, 1.5, OLOV, vx * .4, vz * .4); N.shar('olov', x + tas(-1, 1), 1.2, z + tas(-1, 1), 1.2 + 1.6 * q, .6, OLOV, 1.4, .13); N.z(TUR.nur, x, 1.4, z, 0, 0, 0, 3, 5.5, .28, OLOV, .3 + 1.3 * q, 0, 0, .13);
    for (let i = 0; i < this._n(16); i++) { const a = Math.random() * PI2; N.z(TUR.parcha, x, 1, z, Math.cos(a) * tas(3, 12), tas(5, 13), Math.sin(a) * tas(3, 12), tas(.15, .38), .12, tas(1.1, 1.9), OLOV, 2.4, 17, .2) }
    for (let i = 0; i < this._n(12); i++) N.z(i & 1 ? TUR.olov : TUR.tutun, x + tas(-1.4, 1.4), .5, z + tas(-1.4, 1.4), tas(-1, 1), tas(1.5, 4.5), tas(-1, 1), .6, tas(1.2, 2.4), tas(.7, 1.5), i & 1 ? OLOV : KUL, i & 1 ? 1.2 : .6, 0, .7, tas(.1, .6));
  }
  // Osmondan tushgan chaqmoq.
  _ur(x, z, k = 1) {
    const N = this.N, c = R.shock; for (let i = 0; i < 3; i++) N.ch([x + tas(-5, 5), 30, z + tas(-5, 5)], [x + tas(-.4, .4), 0, z + tas(-.4, .4)], 2.6 * (i ? .7 : 1), i ? .2 : .34, c, 1.5 * k, i * .07);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI2 + tas(0, 1); N.ch([x, tas(.3, 2), z], [x + Math.cos(a) * 3.1, .06, z + Math.sin(a) * 3.1], .5, .24, c, 1.2, i * .03) }
    N.z(TUR.yulduz, x, .6, z, 0, 0, 0, 5 * k, 2, .2, c, 2.4); N.z(TUR.nur, x, 1, z, 0, 0, 0, 3.4 * k, 4.4 * k, .3, c, 1.4); N.y(IZ.nur, x, z, 9 * k, 11 * k, .42, c, 1.3); N.y(IZ.tolqin, x, z, .6, 5 * k, .42, c, 1.3); N.y(IZ.kuyik, x, z, 1.7, 1.9, 5, c, .6, Math.random() * 6); this._silk(x, z, .6 * k); this._buz(x, .5, z, 5, .3, .5 * k);
    for (let i = 0; i < this._n(18); i++) { const a = Math.random() * PI2, v = tas(3, 12); N.z(TUR.uchqun, x, .3, z, Math.cos(a) * v, tas(3, 11), Math.sin(a) * v, .05, .02, tas(.3, .7), i % 3 ? c : OQ, 2, 18) }
  }
  // Barge: avval nur mashinaga yig‘iladi, 90 ms dan keyin gumbaz bo‘lib yoyiladi.
  barge(x, z, id) {
    const N = this.N, c = R.barge, m = this._mash(id), vx = m?.vx || 0, vz = m?.vz || 0, K = .09, oz = m?.o.oz ? .5 : 1; if (m) { x = m.x; z = m.z; if (m.o.oz) this.S.silk = Math.min(2, this.S.silk + .5) }
    N.y(IZ.tolqin, x, z, 6, .8, K + .05, c, 1.6, 0, 0, vx, vz); for (let i = 0; i < this._n(16); i++) { const a = i / 16 * PI2; N.z(TUR.uchqun, x + Math.cos(a) * 4.5, tas(.3, 1.8), z + Math.sin(a) * 4.5, vx - Math.cos(a) * 40, 0, vz - Math.sin(a) * 40, .05, .05, K, c, 2.4) }
    x += vx * K; z += vz * K; // zarba K soniyadan keyin, mashina yetib borgan joyda ochiladi. O‘z gumbazi xira: haydovchi uning ichidan yo‘lga qaraydi
    N.shar('gumbaz', x, .05, z, 13, .55, c, 1.7 * oz, K, vx, vz, id); if (!this.S.past) N.shar('gumbaz', x, .05, z, 5.6, .36, KOK, oz * oz, K + .07, vx, vz, id); N.y(IZ.tolqin, x, z, 1.4, 13, .55, c, 1.8, 0, K, vx, vz); if (!this.S.past) N.y(IZ.tolqin, x, z, 1, 9, .5, KOK, 1, 0, K + .1, vx, vz); N.y(IZ.chang, x, z, 2, 13.5, .95, this._chang(), 1.1, 0, K, vx * .6, vz * .6); N.y(IZ.nur, x, z, 5, 7.5, .34, c, 1.5, 0, K, vx, vz); this._buz(x, .6, z, 13, .5, 1.1, id, K);
    N.z(TUR.yulduz, x, 1, z, vx, 0, vz, 3.4, 1, .16, c, 1, 0, 0, K);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI2 + tas(-.2, .2); N.ch([x + Math.cos(a) * 1.6, .7, z + Math.sin(a) * 1.6], [x + Math.cos(a) * 7, .1, z + Math.sin(a) * 7], .55, .22, c, 1.7, K + tas(0, .08), vx, vz) }
    for (let i = 0, n = this._n(34); i < n; i++) { const a = i / n * PI2, C = Math.cos(a), S = Math.sin(a), v = tas(20, 40); N.z(TUR.uchqun, x + C * 2, .4, z + S * 2, vx + C * v, tas(0, 4), vz + S * v, .07, .02, tas(.3, .5), i % 4 ? c : OQ, 2, 5, 1.5, K) }
    for (let i = 0, n = this._n(12); i < n; i++) { const a = i / n * PI2, v = tas(16, 24); N.z(TUR.tutun, x + Math.cos(a) * 2.4, .3, z + Math.sin(a) * 2.4, vx * .8 + Math.cos(a) * v, tas(.2, 1.2), vz * .8 + Math.sin(a) * v, .5, tas(1.1, 1.7), tas(.5, .85), this._chang(), .8, 0, 2.6, K) }
  }
  // Server zarbani tasdiqladi. nx, nz: zarba yo‘nalishi.
  zarba(id, tur, nx = 0, nz = 0) {
    const m = this._mash(id); if (!m) return; const b = this.zarbaJoy, yaqin = this.vaqt - b.t < .15 && Math.hypot(b.x - m.x, b.z - m.z) < 9, x = yaqin ? b.x : m.x, z = yaqin ? b.z : m.z, N = this.N;
    if (tur === 'shunt' || tur === 'mine') return this.portla(x, z, tur, 1, R[tur], m.vx * .6, m.vz * .6);
    if (tur === 'bolt') return this._uchqunlar(x, .75, z, R.bolt, 20, m.vx * .8 - nx * 5, m.vz * .8 - nz * 5);
    if (tur === 'shock') { this.aur(id).tokT = this.vaqt; return }
    // Barge zarbasi: urilgan tomondan bosim to‘lqini.
    const X = m.x - nx * 1.2, Z = m.z - nz * 1.2; this._uchqunlar(X, .8, Z, R.barge, 18, m.vx + nx * 9, m.vz + nz * 9, 6); N.y(IZ.tolqin, X, Z, .6, 3.8, .34, R.barge, 1.3, 0, 0, m.vx, m.vz);
  }
  // Qalqon ushlab qoldi: tekkan nuqtadan qobiq bo‘ylab halqa yoyiladi.
  tosdi(id, tur) {
    const m = this._mash(id); if (!m) return; const b = this.zarbaJoy, a = this.aur(id); let dx = b.x - m.x, dz = b.z - m.z; if (this.vaqt - b.t > .15 || Math.hypot(dx, dz) > 9) { let e = null; for (const [k, h] of this.kor) if (k !== id) { const d = Math.hypot(h.x - m.x, h.z - m.z); if (!e || d < e.d) e = { d, h } } dx = e ? e.h.x - m.x : m.c; dz = e ? e.h.z - m.z : -m.s }
    const l = Math.hypot(dx, dz) || 1, u = a.q.material.uniforms; dx /= l; dz /= l; u.ur.value.set((dx * m.c - dz * m.s) * m.p.en / m.p.uzun * 2, .28, dx * m.s + dz * m.c).normalize(); u.urT.value = this.vaqt; const x = m.x + dx * Math.min(l, 2.4), z = m.z + dz * Math.min(l, 2.4), N = this.N;
    this._uchqunlar(x, .9, z, KOK, 20, m.vx + dx * 5, m.vz + dz * 5); for (let i = 0; i < this._n(8); i++) N.z(TUR.olti, x, .9, z, m.vx + dx * 5 + tas(-5, 5), tas(1, 5), m.vz + dz * 5 + tas(-5, 5), .2, .1, tas(.35, .6), KOK, 1.5, 7, 1); if (tur === 'shunt' || tur === 'mine') { N.shar('olov', x, .8, z, 1.5, .4, R[tur], 1.2, 0, m.vx, m.vz); this._buz(x, .8, z, 5, .35, .6) } this._silk(x, z, .5);
  }
  tuzat(id) { const m = this._mash(id); if (!m) return; const N = this.N; this.aur(id).rT = this.vaqt; N.y(IZ.puls, m.x, m.z, .8, 3.6, .55, YASHIL, 1.2, 0, 0, m.vx, m.vz); N.y(IZ.nur, m.x, m.z, 4, 5, .45, YASHIL, .8, 0, 0, m.vx, m.vz) }
  tiril(id) { const m = this._mash(id); if (!m) return; const N = this.N; N.y(IZ.puls, m.x, m.z, 4, 1.2, .5, KOK, 1.3, 0, 0, m.vx, m.vz); for (let i = 0; i < this._n(18); i++) { const a = i / 18 * PI2; N.z(TUR.uchqun, m.x + Math.cos(a) * 2.4, .1, m.z + Math.sin(a) * 2.4, m.vx, tas(3, 8), m.vz, .05, .02, tas(.3, .6), KOK, 2) } }

  // t: server vaqti; kor: Map id -> ko‘rinish; H: Map id -> { shield, nitro, orqa, magnit, himoya, olik } (server vaqti).
  yangila(t, dt, kor, H) {
    this.vaqt += dt; this.kor = new Map(kor); const S = this.S, N = this.N, k = S.kam.position, w = this.vaqt;
    for (const b of this.buyum) {
      const p=b.g.position,d=(p.x-k.x)**2+(p.z-k.z)**2;
      b.g.visible=!!b.tur && d<180*180 && d>25;
      if(!b.g.visible) continue;
      b.o=Math.min(1,b.o+dt*3);
      const scale=b.o*(2-b.o),phase=w*1.9+b.f;
      b.s.position.y=1.18+.071*Math.sin(phase);
      b.s.rotation.set(-.08,.31*Math.sin(phase*.64),.044*Math.sin(phase),'YXZ');
      b.s.scale.setScalar(1.14*scale); b.y.scale.setScalar(scale);
    }
    for (const j of this.jism.values()) this._jism(j, t, dt, w, k);
    for (const [id, h] of kor) {
      const o = S.mash.get(id), x = H.get(id); if (!o || !x) continue; o.yoq = !!x.olik; o.mil = t < x.himoya && Math.sin(w * 26) < -.1; const q = t < x.shield, n = t < x.nitro, m = t < x.magnit; let a = this.aura.get(id); if (!a) { if (!q && !n && !m) continue; a = this.aur(id) }
      this._aurala(a, id, o, h, { q, n, m, orqa: x.orqa, qq: (x.shield - t) / 1000, mq: (x.magnit - t) / 1000 }, dt, w);
    }
    for (const [id, a] of this.aura) if (!this.kor.has(id)) a.g.visible = false;
    const V = this.kamE ??= k.clone(), T1 = N.u.kamTez.value; V.subVectors(k, V).multiplyScalar(1 / Math.max(dt, .001)); if (V.length() < 130) T1.lerp(V, 1 - Math.exp(-dt * 14)); V.copy(k);
    N.u.kanal.value = S.obHavo ? 1 : .6; // ob-havosiz nur to‘g‘ridan-to‘g‘ri sRGB kanvasga qo‘shiladi va oqarib ketadi
    N.yangila(w, 2 * Math.tan(S.kam.fov * Math.PI / 360) / innerHeight * .6, id => this._mash(id));
    // Havo to‘lqinlari ro‘yxati: ob-havo.js har kadr o‘qiydi.
    const B = S.buzilish; B.length = 0; for (let i = this.buz.length; i--;) if (w - this.buz[i].t >= this.buz[i].V) this.buz.splice(i, 1); for (const q of this.buz) { if (w < q.t) continue; const f = (w - q.t) / q.V, r = q.R * (1 - (1 - f) ** 2.2), m = q.id != null && this._mash(q.id); B.push({ x: m ? m.x : q.x, y: q.y, z: m ? m.z : q.z, r, k: q.k * (1 - f) ** 1.5 * Math.min(1, r / 4) }) }
  }
  // Lenta otgan mashinaning ichidan o‘tmasin: bamperdan ortda qolgan qismi kesiladi.
  _qirq(j) { const m = this._mash(j.ega), P = j.l.p; if (m) while (P.length > 1) { const q = P[P.length - 1], l = (q.x - m.x) * m.c - (q.z - m.z) * m.s, y = (q.x - m.x) * m.s + (q.z - m.z) * m.c; if (Math.abs(y) < 3 && (j.oldda ??= (j.x - m.x) * m.c - (j.z - m.z) * m.s > 0) ? l < m.old : l > -m.old && Math.abs(y) < 3) P.pop(); else break } }
  _jism(j, t, dt, w, k) {
    const g = j.g, N = this.N, yaqin = (j.x - k.x) ** 2 + (j.z - k.z) ** 2 < 150 * 150;
    if (j.yurar) {
      const T1 = Math.min(.3, (t - j.t) / 1000 || 0), f = Math.exp(-(t - (j.tx ?? t)) / 80), x = j.x + j.vx * T1 + j.xx * f, z = j.z + j.vz * T1 + j.xz * f; g.position.set(x, 0, z); g.rotation.y = Math.atan2(-j.vz, j.vx); if (j.l) { N.lenta.qosh(j.l, x, j.tur === 'shunt' ? .95 : .72, z, w); this._qirq(j) } if (j.tur !== 'shunt') return;
      const u = Math.min(1, (w - j.tug) * 6); g.ayl.scale.setScalar(.35 + .65 * u + .05 * Math.sin(w * 31)); g.nur1.scale.setScalar((3.2 + Math.sin(w * 30) * .4) * u); if (!yaqin) return;
      for (j.iz += dt * this._n(80); j.iz > 1; j.iz--) { const a = w * 23 + j.iz * 2, q = Math.random(), v = Math.hypot(j.vx, j.vz) || 1, sx = -j.vz / v, sz = j.vx / v, c = Math.cos(a) * .62, s = Math.sin(a) * .62; if (q < .55) N.z(TUR.uchqun, x + sx * c, .95 + s, z + sz * c, j.vx * .55 + sx * c * 5, s * 5, j.vz * .55 + sz * c * 5, .045, .015, tas(.16, .34), q < .16 ? OQ : R.shunt, 2, 3, 2); else if (q < .85) N.z(TUR.olov, x, .95, z, j.vx * .35 + tas(-1, 1), tas(-.4, 1), j.vz * .35 + tas(-1, 1), .4, .8, .22, R.shunt, 1.1, 0, 3); else N.z(TUR.tutun, x, .9, z, j.vx * .12, tas(.4, 1.4), j.vz * .12, .3, .95, .55, KUL, .8, 0, 2) } return;
    }
    if (j.tur === 'shock') {
      // Chaqmoq quyuni: urilgan zahoti yerdan ko‘tariladi, muddati tugaguncha joyida aylanib turadi.
      const y = (t - j.tayyor) / 1000, q = Math.max(0, Math.min(1, y * 3.2)), u = g.ayl.material.uniforms.kuch; g.ayl.visible = y > 0 && yaqin; g.ayl.rotation.y = -w * 6.5; g.ayl.scale.set(1, .05 + .95 * q * (2 - q), 1); u.value = Math.min(1, y * 6) * Math.max(0, Math.min(1, (5.75 - y) * 2.5));
      if (g.ayl.visible) for (j.iz += dt * this._n(46); j.iz > 1; j.iz--) { const a = Math.random() * PI2, h = tas(0, 5), r = 1.2 + h * .2; N.z(TUR.uchqun, j.x + Math.cos(a) * r, h, j.z + Math.sin(a) * r, -Math.sin(a) * 9, tas(4, 9), Math.cos(a) * 9, .05, .015, tas(.2, .4), Math.random() < .3 ? OQ : R.shock, 1.8, 0, 1) }
      if (!j.boshl) { j.boshl = true; const q = Math.max(.02, (j.tayyor - t) / 1000 || .02); if (q > .05) j.belgi = N.y(IZ.belgi, j.x, j.z, 2.6, 2.3, q + .06, R.shock, 2.4); j.maydon = N.y(IZ.tok, j.x, j.z, 2.2, 2.3, Math.max(.5, (j.tayyor + 5650 - t) / 1000 + .2 - q), R.shock, 1, 0, q); j.kech = q < .05; j.yoy = w }
      if (t < j.tayyor) { if (yaqin && Math.random() < dt * 60) N.z(TUR.uchqun, j.x + tas(-2, 2), .1, j.z + tas(-2, 2), 0, tas(4, 12), 0, .05, .015, .3, R.shock, 2); if (yaqin && w > j.yoy) { j.yoy = w + .07; N.ch([j.x + tas(-2, 2), 26, j.z + tas(-2, 2)], [j.x + tas(-2, 2), 0, j.z + tas(-2, 2)], 1.4, .1, R.shock, .9) } return } if (!j.urildi) { j.urildi = true; if (!j.kech) this._ur(j.x, j.z) }
      // Xavf davom etayotgani ko‘rinib tursin: yer bo‘ylab yoylar, ora-sira osmondan ingichka chaqmoq.
      if (yaqin && w > j.yoy) { j.yoy = w + tas(.05, .16); const a = Math.random() * PI2, b = a + tas(1.4, 3.6), r = 2.05, q = Math.random(); if (q < .1) { N.ch([j.x + tas(-3, 3), 24, j.z + tas(-3, 3)], [j.x + tas(-1, 1), 0, j.z + tas(-1, 1)], 1.7, .2, R.shock, 1.2); N.y(IZ.nur, j.x, j.z, 4.5, 5, .2, R.shock, .8) } else if (q < .7) N.ch([j.x + Math.cos(a) * r, .1, j.z + Math.sin(a) * r], [j.x + Math.cos(b) * r, tas(.1, 1.2), j.z + Math.sin(b) * r], .42, .14, R.shock, 1.2); else N.ch([j.x + Math.cos(a) * r * .8, .05, j.z + Math.sin(a) * r * .8], [j.x + Math.cos(a) * r * .5, tas(1.6, 3.2), j.z + Math.sin(a) * r * .5], .4, .16, R.shock, 1.2) } return;
    }
    // Mina va orqaga tashlangan Shunt. Oldinga otilgan mina havodan aylanib uchib boradi.
    const uch = j.dan && t < j.tayyor; if (uch) { const u = Math.max(0, 1 - (j.tayyor - t) / 500); g.position.set(j.dan.x + (j.x - j.dan.x) * u, .5 * (1 - u) + 4 * 3.2 * u * (1 - u), j.dan.z + (j.z - j.dan.z) * u); g.ayl.rotation.set(u * 9, 0, u * 12.57); g.nur1.scale.setScalar(1.8); if (j.l) N.lenta.qosh(j.l, g.position.x, g.position.y + .25, g.position.z, w), this._qirq(j); if (Math.random() < dt * 60) N.z(TUR.uchqun, g.position.x, g.position.y + .25, g.position.z, tas(-2, 2), tas(-1, 2), tas(-2, 2), .04, .015, .35, R.mine, 2, 6); return }
    if (j.l) { j.l.bor = false; j.l = null } g.position.set(j.x, 0, j.z); const y = (t - (j.tayyor || 0)) / 1000;
    if (y >= 0 && !j.qurol) { j.qurol = true; j.puls = w; g.ayl.rotation.set(0, 0, 0); if (y < .5 && yaqin) { if (j.tur === 'mine') { N.z(TUR.yulduz, j.x, .55, j.z, 0, 0, 0, 1.9, .5, .24, R.mine, 2); N.y(IZ.tolqin, j.x, j.z, .4, 3, .4, R.mine, 1.1); for (let i = 0; i < this._n(j.dan ? 12 : 6); i++) { const a = Math.random() * PI2, v = tas(2, 6); N.z(TUR.uchqun, j.x, .1, j.z, Math.cos(a) * v, tas(2, 6), Math.sin(a) * v, .05, .02, .4, OLOV, 2, 14) } for (let i = 0; i < this._n(j.dan ? 9 : 4); i++) N.z(TUR.tutun, j.x, .15, j.z, tas(-4, 4), tas(.2, 1.2), tas(-4, 4), .25, .95, .6, this._chang(), .9, 0, 2.4) } else N.y(IZ.tolqin, j.x, j.z, .6, 3, .4, R.shunt, 1) } }
    if (y >= 0 && yaqin && w >= j.puls) { j.puls = w + .95; N.y(IZ.puls, j.x, j.z, .7, j.tur === 'mine' ? 2.5 : 2.9, .8, R[j.tur], 1); const d = Math.hypot(j.x - k.x, j.z - k.z); if (d > 22) N.z(TUR.nur, j.x, .8, j.z, 0, 0, 0, .9 + d * .022, .5, .5, R[j.tur], 1.6) }// uzoqdan ham miltillab ko‘rinsin
    if (j.tur === 'mine') { const b = y < 0 ? 0 : Math.max(0, 1 - (w - (j.puls - .95)) * 3.2); g.ayl.rotation.y = w * 1.1; g.nur1.scale.setScalar(y < 0 ? .9 : 1 + 2.4 * b) }
    else { const u = Math.min(1, (w - j.tug) * 5); g.ayl.scale.setScalar(u * (1 + .06 * Math.sin(w * 9))); g.nur1.scale.setScalar(u * (3 + Math.sin(w * 6) * .5)); if (yaqin && Math.random() < dt * 22) { const a = Math.random() * PI2; N.z(TUR.uchqun, j.x + Math.cos(a) * 1.5, .1, j.z + Math.sin(a) * 1.5, -Math.cos(a) * 2, 2.2, -Math.sin(a) * 2, .04, .015, .5, R.shunt, 1.8) } }
  }
  // Bitta mashina atrofidagi effektlar. q, n, m: qalqon, nitro, magnit hozir ishlayaptimi; qq, mq: tugashiga qolgan soniya.
  _aurala(a, id, o, h, { q, n, m, orqa, qq, mq }, dt, w) {
    const N = this.N, M = this._mash(id), { p, c, s, vx, vz } = M, yaqin = (h.x - this.S.kam.position.x) ** 2 + (h.z - this.S.kam.position.z) ** 2 < 14400, bor = !o.yoq; a.g.visible = bor; a.g.position.set(M.x, 0, M.z); a.g.rotation.y = h.yaw; const nuq = (l, y, z) => [M.x + c * l + s * z, y, M.z - s * l + c * z];
    // Qalqon.
    if (q && !a.qol) { a.qB = w; N.y(IZ.tolqin, M.x, M.z, 1, 4.4, .4, KOK, 1, 0, 0, vx, vz) } if (!q && a.qol) { a.qO = w; if (bor) for (let i = 0; i < this._n(26); i++) { const b = Math.random() * PI2, e = tas(-.2, 1.2), [X, , Z] = nuq(Math.cos(b) * p.uzun * .6 * Math.cos(e), 0, Math.sin(b) * p.en * .85 * Math.cos(e)); N.z(TUR.olti, X, .5 + Math.sin(e) * 1.2, Z, vx + (X - M.x) * 2.4, tas(.5, 4), vz + (Z - M.z) * 2.4, tas(.14, .26), .05, tas(.35, .75), KOK, 1.3, 7) } } a.qol = q;
    const qu = a.q.material.uniforms, so = (w - a.qO) / .42; a.q.visible = q || so < 1; if (a.q.visible) { qu.yig.value = Math.min(1, (w - a.qB) / .38) * 1.2; qu.sin_.value = q ? 0 : Math.max(0, so); qu.ogoh.value = q && qq < 1 ? 1 : 0; a.q.position.y = .5; a.q.scale.set(p.uzun * .66, 1.42, p.en * .86) }
    // Tuzatish: halqa kuzovni pastdan yuqoriga va qaytib o‘tadi.
    const rf = (w - a.rT) / 1.15; a.s.visible = rf >= 0 && rf < 1; if (a.s.visible) { a.s.material.uniforms.f.value = rf; a.s.scale.set(p.uzun * .54, 1.5, p.en * .6); if (bor && yaqin) for (a.mz += dt * this._n(60); a.mz > 1; a.mz--) { const b = Math.random() * PI2, C = Math.cos(b), S = Math.sin(b), [X, , Z] = nuq(C * p.uzun * .55, 0, S * p.en * .72), g = Math.random() < .6, q = Math.random() < .5; N.z(q ? TUR.plyus : TUR.uchqun, X, tas(.1, .7), Z, vx, tas(1.6, 3.6), vz, q ? .17 : .035, q ? .11 : .015, tas(.5, .9), g ? YASHIL : R.repair, 1.5) } }
    // Magnit: maydon chiziqlari asta yig‘iladi va so‘nadi.
    a.mK += ((m ? mq < .9 ? .55 + .45 * Math.sin(w * 24) : 1 : 0) - a.mK) * Math.min(1, dt * 9); a.m.visible = a.y.visible = a.mK > .02; if (a.m.visible) { a.m.material.uniforms.kuch.value = a.mK; a.y.material.uniforms.kuch.value = a.mK * .7; a.m.scale.set(p.uzun, 1, p.en / 2); a.y.position.y = .07; a.y.scale.set(p.uzun * 1.75, 1, p.en * 2.9); a.y.material.uniforms.olch.value.set(p.uzun * .875, p.en * 1.45); if (m && bor && yaqin && Math.random() < dt * 14) { const e = Math.random() < .5 ? -1 : 1, l = tas(-.45, .45) * p.uzun; N.ch(nuq(l, .55, e * p.en * .5), nuq(l + tas(-.4, .4), .05, e * p.en * tas(.8, 1.1)), .2, .12, R.magnit, 1.4, 0, vx, vz) } }
    // Shock tekkan mashina: kuzov bo‘ylab yoylar.
    const tk = w - a.tokT; if (tk < .8 && bor && yaqin && Math.random() < dt * 50) { const e = () => { const b = Math.random() * PI2; return nuq(Math.cos(b) * p.uzun * .52, tas(.25, 1.25), Math.sin(b) * p.en * .56) }, A = e(); N.ch(A, e(), .5, .14, R.shock, 2.2, 0, vx, vz); N.z(TUR.uchqun, A[0], A[1], A[2], vx + tas(-3, 3), tas(1, 5), vz + tas(-3, 3), .035, .015, .35, R.shock, 2, 12) }
    // Nitro: oldinga alanga izi, orqaga esa old bamperda havo devori va ikki retro oqim.
    const or = n && orqa; a.hK += ((or ? 1 : 0) - a.hK) * Math.min(1, dt * 14); a.h.visible = a.hK > .02; if (a.h.visible) { a.h.material.uniforms.kuch.value = a.hK * 1.9; a.h.position.set(p.uzun * .5 - .75, .55, 0); a.h.scale.set(1.75, 1.05, p.en * .78) }
    if (n && !a.nit && bor) { const e = or ? 1 : -1, X = M.x + c * M.old * e, Z = M.z - s * M.old * e; N.z(TUR.yulduz, X, .5, Z, vx, 0, vz, or ? 2.6 : 2, .6, .2, KOK, 1.8); N.y(IZ.tolqin, X, Z, .4, or ? 4.6 : 3.4, .38, KOK, .9, 0, 0, vx, vz); if (or) this._buz(X, .6, Z, 4.5, .35, .5) } a.nit = n;
    if (n && bor) for (a.iz += dt * this._n(or ? 90 : 70); a.iz > 1; a.iz--) { const e = Math.random() < .5 ? -1 : 1; if (!or) { const [X, , Z] = nuq(-p.uzun * .52, 0, e * .5); N.z(TUR.nur, X, .5, Z, vx * .45 + tas(-.5, .5), tas(0, 1), vz * .45 + tas(-.5, .5), .36, .16, .28, ALANGA, .8); continue } const [X, , Z] = nuq(p.uzun * .5, 0, e * p.en * .4), u = tas(9, 20), y = e * tas(3, 9), r = Math.random(); if (r < .5) N.z(TUR.uchqun, X, .45, Z, vx + c * u + s * y, tas(-.5, 4), vz - s * u + c * y, .06, .02, tas(.16, .36), r < .15 ? OQ : KOK, 2, 4, 2); else if (r < .75) N.z(TUR.olov, X, .5, Z, vx + c * u * .6 + s * y, tas(0, 2), vz - s * u * .6 + c * y, .22, .7, tas(.12, .22), KOK, 1.2, 0, 3); else N.z(TUR.tutun, X, .4, Z, vx * .85 + c * 7 + s * y, tas(.4, 1.8), vz * .85 - s * 7 + c * y, .22, .95, tas(.3, .5), this.bugR ??= RANG(.42, .55, .7), .8, 0, 3) }
  }
  // Serverdan yangi joy keldi: farq birdan emas, asta yo‘qoladi.
  jismJoy(q, t) { const j = this.jism.get(q.n); if (!j) return; const e = j.g.position, T1 = Math.min(.3, Math.max(0, (t - q.t) / 1000)); j.x = q.x; j.z = q.z; j.vx = q.vx; j.vz = q.vz; j.nish = q.nish; if (j.t) { j.xx = e.x - (q.x + q.vx * T1); j.xz = e.z - (q.z + q.vz * T1); if (Math.hypot(j.xx, j.xz) > 8) j.xx = j.xz = 0 } j.t = q.t; j.tx = t }
}
