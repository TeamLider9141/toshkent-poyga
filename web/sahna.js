import { surat } from './rasm.js';
import { yomgir, lak, boyash, disklar, orqa, xira } from './lak.js';
import { gt } from './gt.js';
import { kuzov, batmobil, SALONLAR, GILDIRAKLAR, gildirakQoy, jiguliFara, uzoqOyna, uzoqRang } from './kuzov.js'; import { SHAKLLAR } from './shakllar.js';
import { ObHavo } from './ob-havo.js';
import { dunyoQur, tozala } from './dunyo.js';
import { shamol } from './daraxt.js';
import { V, rasm, tort } from './asos.js';
// 3D dunyo: osmon, nur, mashinalar, tutun va kamera. Zona manzarasi dunyo.js da quriladi va zonaQoy() bilan almashadi.
// Soya faqat quyoshli zonalarda va faqat bir marta, zona qurilganda hisoblanadi: harakatsiz manzara uchun shu yetadi.
import * as T from 'three';
import { Tutun, MashinaEffekti } from './effekt.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MASHINALAR } from '/umumiy/mashinalar.js';
import { yaqin, nuqta, yolTanla } from '/umumiy/yol.js';
import { ZONALAR, ASOSIY_ZONA } from '/umumiy/zonalar.js';
// Soya: three odatda har pikselga 17 marta o‘qiydi. Xarita bir marta chizilgani uchun bilinear 4 nuqta yetadi, o‘rnatilgan videokartada 1-2 ms tejaydi.
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(/(#if defined\( SHADOWMAP_TYPE_PCF \))[\s\S]*?(#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \))/, `$1
      vec2 tk = 1. / shadowMapSize, uk = shadowCoord.xy * shadowMapSize - .5, fk = fract( uk ), bk = ( floor( uk ) + .5 ) * tk;
      shadow = mix( mix( texture2DCompare( shadowMap, bk, shadowCoord.z ), texture2DCompare( shadowMap, bk + vec2( tk.x, 0. ), shadowCoord.z ), fk.x ), mix( texture2DCompare( shadowMap, bk + vec2( 0., tk.y ), shadowCoord.z ), texture2DCompare( shadowMap, bk + tk, shadowCoord.z ), fk.x ), fk.y );
    $2`);

// Oyna materialiga salon o‘lchamini va model nuqtalarini metrga o‘tkazadigan matritsani yozadi.
const salon = (m, o, f) => { if (SALONLAR[f]) { o.updateWorldMatrix(true, false); m.userData.salon = SALONLAR[f]; m.userData.salonM = o.matrixWorld.clone() } return m };
const nurRasm = () => rasm(64, 64, (g, w) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w) });

export class Sahna {
  constructor(canvas, zona = ASOSIY_ZONA) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12;
    this.s = new T.Scene(); this.s.fog = new T.FogExp2(0, 0); this.zonaId = Object.hasOwn(ZONALAR, zona) ? zona : ASOSIY_ZONA; this.zona = ZONALAR[this.zonaId]; this.kam = new T.PerspectiveCamera(62, 1, 0.1, 1500);
    this.mash = new Map(); this.model = {}; this.vaqt = 0; this.silk = 0; this.kp = V(0, 6, 20); this.kq = V(0, 1, 0); this.kv = V(0, 0, 0); this.olcham = 1; this.nurT = nurRasm();
    this.faraNur=rasm(256,64,(g,w,h)=>{
      const q=g.createRadialGradient(0,0,0,0,0,1);
      q.addColorStop(0,'#fff'); q.addColorStop(.18,'#d0f6ffa0'); q.addColorStop(1,'#72baff00');
      g.translate(w/2,h/2); g.scale(w/2,5);
      g.fillStyle=q; g.fillRect(-1,-1,2,2);
    });
    this.tomchi=yomgir();
    this.soyaT=rasm(256,128,(g,w,h)=>{
      g.fillStyle='white'; // keng yumshoq soya va kuzov tagidagi zich soya: mashina yo‘lda suzib turgandek ko‘rinmaydi
      g.filter='blur(10px)'; g.globalAlpha=.6; g.fillRect(15,13,w-30,h-26); g.filter='blur(4px)'; g.globalAlpha=1; g.fillRect(29,24,w-58,h-48);
    });
    this.r.shadowMap.autoUpdate = false; this.r.shadowMap.type = T.PCFShadowMap;
    this.osmon(); this.effekt(); this.kam.layers.enable(1);
    // Aks xaritalari bir marta yaratiladi, zona almashganda ustidan qayta chiziladi: mashina materiallari shu teksturalarni ushlab turadi.
    const tur = this.r.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType, kub = n => { const t = new T.WebGLCubeRenderTarget(n, { type: tur, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), k = new T.CubeCamera(.12, 1450, t); k.layers.enable(1); return { t, k } };
    this.kub = [kub(256), kub(128)]; this.aks = this.kub[0].t.texture; this.qoya = this.kub[1].t.texture;
    this.dara={value:0}; this.nam={value:0}; this.kun={value:0};
    this.lamps=[V(),V(),V(),V()];
    this.lampTrack={};
    this._zonaQur();
    this.oynaYasa(); this.oy.kam.layers.enable(1);
  }
  nuqtaO = { value: 500 };// nuqtalarning ekrandagi o‘lchami, oyna balandligiga bog‘liq
  osmon() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, d: { value: new T.Color() }, q: { value: new T.Vector3() }, k: { value: new T.Vector4() }, y: { value: 0 } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // q: quyosh tomoni, k: quyosh rangi va kuchi, y: yulduzlar va oy.
      fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,q;uniform vec4 k;uniform float y;
        float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){vec3 n=normalize(v);float h=clamp(n.y,0.,1.),w=k.w>0.?pow(max(dot(normalize(vec3(n.x,1e-4,n.z)),normalize(vec3(q.x,0.,q.z))),0.),3.):.4;vec3 past=mix(d,c,.25+.75*w);vec3 r=mix(past,b,smoothstep(.0,.26,h));r=mix(r,a,smoothstep(.16,.62,h));
        if(h>.015){vec2 u=n.xz/(h+.12);float o=n3(vec3(u*1.1,1.))*.55+n3(vec3(u*2.7,4.))*.3+n3(vec3(u*6.1,9.))*.15;o=smoothstep(.5,.78,o)*smoothstep(.015,.16,h)*(1.-.5*h);r=mix(r,mix(mix(b,vec3(1.),.35),c*1.05,.5),o*(k.w>1.5?.55:.2)*(1.-y));}
        float s=max(dot(n,normalize(q)),0.);r+=k.rgb*step(.01,k.w)*(smoothstep(.99935,.99957,s)*3.+pow(s,430.)*.61+pow(s,16.)*.4*min(1.,k.w));
        if(y>0.){vec3 g=floor(n*230.);float e=h3(g);r+=vec3(.8,.88,1.)*smoothstep(.9975,1.,e)*smoothstep(.12,.45,h)*y*(1.-length(fract(n*230.)-.5)*1.4);}
        gl_FragColor=vec4(r,1.);\n#include <colorspace_fragment>\n}` });
    const d = new T.Mesh(new T.SphereGeometry(1200, 32, 16), m); d.renderOrder = 9; d.frustumCulled = false;/* eng oxirida: binolar to‘sgan joyda hisoblanmaydi */ this.s.add(d); this.gumbazOsmon = d;
    this.osNur = new T.HemisphereLight(); this.quNur = new T.DirectionalLight(); this.s.add(this.osNur, this.quNur, this.quNur.target);
  }
  // ---------- Zona ----------
  // Boshqa zonaga o‘tish. Trassa ham shu yerda almashadi: chizilgan yo‘l va fizika doim bir xil bo‘lsin.
  zonaQoy(id) { if (!Object.hasOwn(ZONALAR, id)) id = ASOSIY_ZONA; yolTanla(id); if (id === this.zonaId) return false; this.zonaId = id; this.zona = ZONALAR[id]; this._zonaQur(); return true }
  _zonaQur() {
    yolTanla(this.zonaId); if (this.dunyo) tozala(this.dunyo.guruh, new Set([this.nurT])); const z = this.zona, u = this.gumbazOsmon.material.uniforms, y = z.yorug;
    this.s.fog.color.setHex(z.osmon.tuman); this.s.fog.density = z.zichlik; u.a.value.setHex(z.osmon.tepa); u.b.value.setHex(z.osmon.orta); u.c.value.setHex(z.osmon.past); u.d.value.setHex(z.osmon.tuman); u.y.value = this.zonaId === 'tungi' ? 1 : 0;
    if (z.quyosh) { u.q.value.set(...z.quyosh); u.k.value.set(1, .62 + .3 * z.quyosh[1], .32 + .62 * z.quyosh[1], z.quyosh[1] > .2 ? 2 : 1) } else { u.q.value.set(1, 0, 0); u.k.value.set(0, 0, 0, 0) }
    this.osNur.color.setHex(y.osmon); this.osNur.groundColor.setHex(y.yer); this.osNur.intensity = y.kuch; this.quNur.color.setHex(y.nurRang); this.quNur.intensity = y.nurKuch; this.quNur.position.set(...y.nur); this.quNur.target.position.set(0, 0, 0);
    this.dunyo = dunyoQur(this.zonaId, this); this.s.add(this.dunyo.guruh); this.lampalar = this.dunyo.lampalar; this.svet = this.dunyo.svet; this.transport = this.dunyo.transport ?? (() => {}); this.lampTrack = {}; this.lamps.forEach(l => l.set(0, -900, 0)); this._soya(); this._akslar(); this.transport.muhit?.(this.muhit); this._isit();
  }
  // Quyosh soyasi: butun trassa bitta xaritaga bir marta tushiriladi.
  _soya() {
    const q = this.quNur, kerak = this.dunyo.soya; q.shadow.map?.dispose(); q.shadow.map = null; q.castShadow = !!kerak; this.r.shadowMap.enabled = !!kerak; if (!kerak) return;
    const { markaz: [mx, mz], en, bo } = kerak, d = V(...this.zona.yorug.nur).normalize(), k = q.shadow.camera, n = Math.min(this.r.capabilities.maxTextureSize, 'tegish' in document.body.dataset ? 2048 : 4096); q.target.position.set(mx, 0, mz); q.position.copy(q.target.position).addScaledVector(d, 700);
    q.shadow.mapSize.set(n, n); k.left = -en; k.right = en; k.top = bo; k.bottom = -bo; k.near = 60; k.far = 1500; k.updateProjectionMatrix(); q.shadow.bias = -.0006; q.shadow.normalBias = .35; q.shadow.intensity = .82;
    for (const t of this.dunyo.todalar) t.yangila(0, 0, true); this.r.shadowMap.needsUpdate = true;
  }
  _akslar() {
    const mash = [...this.mash.values()].map(o => [o.g, o.g.visible]); for (const [g] of mash) g.visible = false; const eski = this.r.toneMapping; this.r.toneMapping = T.NoToneMapping;
    this.kub.forEach(({ k }, i) => { const n = nuqta(this.dunyo.probalar[i], 0); k.position.set(n.x, 1.35, n.z); this.gumbazOsmon.position.copy(k.position); if (i || !this.dunyo.soya) for (const t of this.dunyo.todalar) t.yangila(n.x, n.z); k.update(this.r, this.s) });
    const pm = new T.PMREMGenerator(this.r); this.pmrem = pm.fromCubemap(this.aks, this.pmrem ?? null); this.muhit = this.pmrem.texture; pm.dispose(); this.r.toneMapping = eski; for (const [g, v] of mash) g.visible = v;
  }
  // Shader, tekstura va geometriyalar oldindan videokartaga yuklanadi: poyga paytida birinchi ko‘rinishda ekran qotmasin.
  _isit() {
    const G = []; this.dunyo.guruh.traverse(o => { if (o.isMesh || o.isPoints) { G.push([o, o.frustumCulled]); o.frustumCulled = false } }); const t = this.isT ??= new T.WebGLRenderTarget(4, 4, { type: this.kub[0].t.texture.type }), eski = this.r.getRenderTarget();
    this.r.setRenderTarget(t); this.r.render(this.s, this.kam); this.r.setRenderTarget(eski); this.r.compile(this.s, this.kam); for (const [o, f] of G) o.frustumCulled = f;
  }
  effekt() {
    this.tutun = new Tutun(this.s);
    // Shina izlari: aylanma ro‘yxat.
    const k = this.in = 900, e = this.izG = new T.BufferGeometry();
    this.ii = 0;
    for (const [key,size] of [['position',3],['uv',2],['color',4]]) {
      e.setAttribute(key,new T.BufferAttribute(new Float32Array(k*6*size),size).setUsage(T.DynamicDrawUsage));
    }
    const map=rasm(64,128,(ctx,w,h)=>{
      const gradient=ctx.createLinearGradient(0,0,w,0);
      for (const [x,a] of [[0,0],[.08,.8],[.48,1],[.93,.85],[1,0]]) gradient.addColorStop(x,'rgba(255,255,255,'+a+')');
      ctx.fillStyle=gradient; ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='destination-out';
      for(const x of [14,25,38,49]) { ctx.globalAlpha=.52; ctx.fillRect(x,0,2,h) }
      for(let i=0;i<1400;i++){
        ctx.globalAlpha=Math.random()*.43;
        ctx.fillRect(Math.random()*w,Math.random()*h,1,3);
      }
    },true);
    const iz=new T.Mesh(e,new T.MeshBasicMaterial({map,vertexColors:true,color:0x100f18,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
    iz.material.forceSinglePass=true;
    iz.layers.set(1); iz.frustumCulled=false;
    this.s.add(iz);
  }
  async yukla(foiz) {
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let n = 0; const nom = Object.keys(MASHINALAR).filter(t => !(t in SHAKLLAR)).flatMap(t => [t, t + '-uzoq']);
    await Promise.all(nom.map(async f => {
      const g=await l.loadAsync(`/modellar/${f}.glb`);
      g.scene.traverse(o=>{
        const m=o.material;
        if(!m) return;
        m.envMap=this.muhit;
        m.envMapIntensity=1.28;
        if(m.name==='boyoq') m.roughness=.3;
        if(f.endsWith('-uzoq') && m.name==='oyna') uzoqOyna(m);
        if(!f.endsWith('-uzoq') && (m.name==='oyna'||(m.metalness===.58 && m.roughness===.17 && o.parent.name==='kuzov'))) {
          o.material=lak(salon(m.clone(),o,f),this,true,f==='aventador');
        }
      });
      const uz=f.endsWith('-uzoq'),gil=GILDIRAKLAR[uz?f.slice(0,-5):f]; if(gil) gildirakQoy(g.scene,gil,this.muhit,uz);
      if(uz) uzoqRang(g.scene,f.slice(0,-5));
      if(!uz) {
        for (const o of g.scene.children) if(o.name.startsWith('gild')) if(!gil) disklar(o,this.muhit,f);
        g.scene.traverse(o=>{
          if(o.material?.name==='satin') lak(o.material,this);
          if(o.material?.name==='mesh'||o.material?.name==='carbon'){
            o.material.envMapIntensity=1.85;
            o.material.emissive.setHex(0x171c22);
          }
        });
      }
      if(f.startsWith('batmobil')) batmobil(g.scene,this.muhit);
      if(f==='jiguli') { const o=g.scene.getObjectByName('qattiq'); lak(salon(o.material,o,f),this,'combined'); jiguliFara(g.scene) }
      if(f==='aventador') { const q=orqa(this.muhit); xira(q.material,this); g.scene.getObjectByName('kuzov').add(q) }
      const M=new Set(); g.scene.traverse(o=>{ const m=o.material; if(m?.isMeshStandardMaterial && !M.has(m) && m.onBeforeCompile===T.Material.prototype.onBeforeCompile && !['boyoq','oyna','chiroq','stop'].includes(m.name)){ M.add(m); xira(m,this) } });
      this.model[f]=g.scene; foiz?.(++n/nom.length);
    }));
  }
  // Kodda yasaladigan mashina birinchi kerak bo‘lganda quriladi: ochilish vaqti uzaymaydi.
  _model(f) {
    if (this.model[f]) return this.model[f]; const uzoq = f.endsWith('-uzoq'), g = kuzov(SHAKLLAR[uzoq ? f.slice(0, -5) : f], this.muhit, uzoq);
    if (!uzoq) g.traverse(o => { if (o.material?.name === 'oyna') o.material = lak(o.material.clone(), this, true) }); else g.traverse(o => { if (o.material?.name === 'oyna') o.material = uzoqOyna(o.material.clone()) }); return this.model[f] = g;
  }
  _nusxa(f, tur, rang, maxsus=false) {
    if (maxsus && !this.gtModel) {
      this.gtModel=gt(this.model.aventador,this.muhit);
      this.gtModel.traverse(o=>{
        if(o.material?.name==='oyna') lak(o.material,this,true);
        else if(o.material?.name==='trim') xira(o.material,this);
      });
    }
    const p = MASHINALAR[tur], g = (maxsus ? this.gtModel : this._model(f)).clone(), kuz = new T.Group(), gil = []; let boyoq = null; g.updateMatrixWorld(true);
    for (const o of [...g.children]) {
      const nm = o.name; o.traverse(q => { if (q.material?.name === 'boyoq') { if (!boyoq) {
        boyoq=f===tur||maxsus?boyash(q.material,this,tur==='aventador'&&!maxsus):q.material.clone();
      }
      q.material=boyoq } });
      if (nm.startsWith('gild')) {
        const old=nm[4]==='F', pv=new T.Group();
        // Har bir disk o‘z geometrik markazi atrofida aylanadi.
        const box=new T.Box3().setFromObject(o), markaz=box.getCenter(V());
        const radius=(box.max.x-box.min.x)/2;
        pv.position.set(markaz.x+p.mx,radius,markaz.z);
        pv.rotation.order='YXZ';
        o.position.sub(markaz);
        pv.spin=new T.Group();
        pv.add(pv.spin); pv.spin.add(o);
        const supports=[];
        o.traverse(part=>{if(part.material?.name==='support') supports.push(part)});
        for(const part of supports) pv.attach(part);
        pv.old=old; pv.radius=radius;
        pv.indeks=(old?0:2)+(nm[5]==='L'?0:1);
        gil.push(pv);
      } else { o.position.x += p.mx; kuz.add(o) }
    }
    if (tur === 'jiguli') { kuz.position.y = -.054; kuz.rotation.z = -.009 }
    const c = new T.Color(rang); if (tur === 'batmobil') c.multiplyScalar(.3).add(new T.Color(.008, .008, .01)); boyoq?.color.copy(c); const G = new T.Group(), og = new T.Group(); og.add(kuz); G.add(og, ...gil); const radius=[]; for(const w of gil) radius[w.indeks]=w.radius;
    return { G, og, gil, boyoq, radius };
  }
  // Ro‘yxat uchun kichik rasm.
  rasmi(tur, maxsus=false) {
    const p0 = { jiguli: 9.4, bmw: 10.6, batmobil: 12, chiron: 10.2, aventador: 10.4, italia: 10 }[tur] ?? 1.6 + MASHINALAR[tur].uzun * 1.9, bal = Math.max(0, ...(SHAKLLAR[tur]?.kab.tom.map(a => a[1] - 1.25) ?? [])), w = 276, h = 138, s = new T.Scene(), k = new T.PerspectiveCamera(p0 + bal * 3.4, 2, .1, 60), n = this._nusxa(tur, tur, maxsus?'#2ee6ff':MASHINALAR[tur].rang ?? '#dfe5ee',maxsus), p = MASHINALAR[tur]; s.add(n.G, new T.HemisphereLight(0xffffff, 0x8a8f99, 2.2)); const q = new T.DirectionalLight(0xffffff, 2.4); q.position.set(3, 6, 5); s.add(q); k.position.set(p.mx + 8.2, 3.1, 13); k.lookAt(p.mx, .52 + bal * .62, 0);
    const image=surat(this.r,s,k,w,h,true);
    n.boyoq?.dispose();
    return image;
  }
  // Mashinani qo‘shish yoki yangilash.
  qoy(id, tur, rang, ism, gt = false) {
    const maxsus=!!gt && tur==='aventador';
    const e = this.mash.get(id); if (e && e.maxsus===maxsus && e.tur === tur && e.rang === rang && e.ism === ism) return e; if (e) this.ol(id); const p = MASHINALAR[tur], g = new T.Group(), yaqinM = this._nusxa(tur, tur, rang,maxsus), uzoqM = this._nusxa(tur + '-uzoq', tur, rang, maxsus); g.add(yaqinM.G, uzoqM.G); uzoqM.G.visible = false;
    const tekis = (w, h, m, x, y) => { const q = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); q.position.set(x, y, 0); q.layers.set(1); g.add(q); return q }, qo = (r, o) => new T.MeshBasicMaterial({ map: this.nurT, color: r, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const soya = tekis(p.uzun * 1.24, p.en * 1.46, new T.MeshBasicMaterial({ map: this.soyaT, color: 0x030312, transparent: true, opacity: .96, depthWrite: false }), p.mx, .03); soya.renderOrder = 1;
    const nur = tekis(p.uzun * 1.75, p.en * 2.5, qo(rang, .065), p.mx, .045); nur.renderOrder = 2; const fara = tekis(19, 8, qo(0xe2ecff, .24), p.mx + p.uzun / 2 + 7.5, .05); fara.renderOrder = 2;
    let yor = null; if (ism) { const mt = new T.SpriteMaterial({ depthTest: false, transparent: true, map: rasm(512, 96, (c, w, h) => { c.font = '600 54px Barlow, sans-serif'; const L = Math.min(w - 20, c.measureText(ism).width + 56), x = (w - L) / 2; c.fillStyle = 'rgba(14,20,44,.78)'; c.beginPath(); c.roundRect(x, 8, L, 78, 14); c.fill(); c.fillStyle = rang; c.fillRect(x + 14, 22, 9, 50); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ism, w / 2 + 10, 50, w - 90) }) }); yor = new T.Sprite(mt); yor.scale.set(4.2, .79, 1); yor.position.set(0, 2.35, 0); yor.renderOrder = 9; g.add(yor) }
    const lampalar=new T.Group();
    const lens=new T.SpriteMaterial({color:new T.Color(1.18,1.46,1.62),map:this.faraNur,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    for (const side of [-1,1]) {
      const flare=new T.Sprite(lens);
      const bal={jiguli:.62,bmw:.67,batmobil:.39,aventador:.48,chiron:.55,italia:.55,porsche:.69,nexia:.65,matiz:.7,damas:.75,supra:.62,skyline:.64,impreza:.66,r8:.6,p1:.6,agera:.56};
      flare.position.set(p.mx+p.uzun*.51,bal[tur],side*p.en*.34);
      flare.scale.set(2.55,.48,1); lampalar.add(flare);
    }
    g.add(lampalar);
    const o = { id, tur, rang, ism, p, g, lampalar, lens, maxsus, yaqinM, uzoqM, nur, fara, yor, ayl: new Float64Array(4), izE: null, og: 0, eg: 0 }; o.fx = new MashinaEffekti(o); this.s.add(g); this.mash.set(id, o); return o;
  }
  ol(id) { const e = this.mash.get(id); if (!e) return; this.s.remove(e.g); e.fx.yop(); e.lens.dispose(); for (const m of e.g.children) if (m.isMesh) { m.geometry.dispose(); m.material.dispose() } e.yor?.material.map.dispose(); e.yor?.material.dispose(); e.yaqinM.boyoq?.dispose(); e.uzoqM.boyoq?.dispose(); this.mash.delete(id) }
  // h: { x, z, yaw, og, eg, rul, tez (m/s), tormoz, iz 0..1 }
  joyla(id, h, dt) {
    const o = this.mash.get(id); if (!o) return; o.g.position.set(h.x, 0, h.z); o.g.rotation.y = h.yaw;  const uz = o.g.position.distanceToSquared(this.kam.position), past = !h.oz && uz > (this.past ? 1600 : 7200); o.yaqinM.G.visible = !past; o.uzoqM.G.visible = past; const M = past ? o.uzoqM : o.yaqinM;
    M.og.rotation.set(T.MathUtils.clamp(h.og||0,-.06,.06),0,(h.eg||0)*.72);
    o.oz=!!h.oz;
    const view=((this.kam.position.x-h.x)*Math.cos(h.yaw)-(this.kam.position.z-h.z)*Math.sin(h.yaw))/Math.max(1,Math.sqrt(uz));
    o.lampalar.visible=view>.24 && uz<9600;
    o.lens.opacity=T.MathUtils.smoothstep(view,.24,.94)*(this.zona.quyosh&&!this.zona.nam?.1:.85);// kunduzi fara nuri deyarli bilinmaydi
    o.fara.material.opacity=o.oz?.24:.07;// raqiblarniki kuchsiz: 8 mashinaning nuri ustma-ust tushib, yo‘lni bo‘yab yubormasin
    o.fara.visible=!this.zona.quyosh||this.zona.nam>0;// quruq kunduzda yerda chiroq dog‘i bilinmaydi
    o.nur.material.opacity=h.nitro ? .58:.065;
    o.nur.material.color.set(h.nitro?0x19ceff:o.rang);
    for (let i=0; i<4; i++) {
      const omega = h.w?.[i] ?? (h.qulf && i>=2 ? 0 : h.tez / o.p.gildirak);
      o.ayl[i] = (o.ayl[i]-omega*o.p.gildirak*dt/M.radius[i])%(2*Math.PI);
    }
    for (const w of M.gil) {
      w.rotation.y=w.old ? h.rul || 0 : 0;
      w.spin.rotation.z=o.ayl[w.indeks];
    }
    o.fx.yangila(o, h, Math.min(.1, dt), this, uz, past, M);
    // Raketa yoki mina zarbasi: mashina havoda bir marta ag‘darilib tushadi. Faqat ko‘rinish, fizika tekislikda qoladi.
    if (o.hop) { o.hop.t += dt; const u = Math.min(1, o.hop.t / .6), a = u < 1 ? u * u * (3 - 2 * u) * Math.PI * 2 * o.hop.ish : 0; for (const G of [o.yaqinM.G, o.uzoqM.G]) { G.rotation.x = a; G.position.set(0, 7.2 * u * (1 - u) + .6 * (1 - Math.cos(a)), -.6 * Math.sin(a)) } if (u >= 1) o.hop = null }
    o.g.visible = !o.yoq && !o.mil && (!!h.oz || uz > 18);// kamera ichiga kirib qolgan mashina ekranni to‘smasin
    if (o.yor) { o.yor.visible = uz < 14000 && uz > 45; const k = Math.max(.32, Math.sqrt(uz) / 27); o.yor.scale.set(4.2 * k, .79 * k, 1); o.yor.position.y = 1.75 + .55 * k }
    // Shina izi faqat sirpanishda qoladi.
    if (h.iz > .06 && uz < 6400) this.shinaIzi(o,h);
    else o.izE = null;
  }
  agdar(id) { const o = this.mash.get(id); if (o) o.hop = { t: 0, ish: Math.random() < .5 ? -1 : 1 } }
  shinaIzi(o,h) {
    const c=Math.cos(h.yaw), n=Math.sin(h.yaw);
    const q=[-1,1].map(t=>[h.x-o.p.b*c+t*o.p.iz*.5*n,h.z+o.p.b*n+t*o.p.iz*.5*c]);
    const prev=o.izE;
    if (prev) {
      const d=Math.hypot(q[0][0]-prev[0][0],q[0][1]-prev[0][1]);
      if (d<.32) return;
      if (d<7) {
        const {position,uv,color}=this.izG.attributes;
        const width=o.p.en*.062;
        for(let i=0;i<2;i++){
          const [x0,z0]=prev[i], [x1,z1]=q[i];
          const len=Math.hypot(x1-x0,z1-z0);
          if (len<.001) continue;
          const wx=(z1-z0)/len*width,wz=(x0-x1)/len*width,verts=[];
          tort(verts,[x0-wx,.021,z0-wz],[x0+wx,.021,z0+wz],[x1-wx,.021,z1-wz],[x1+wx,.021,z1+wz]);
          const j=this.ii++%this.in;
          position.array.set(verts,j*18);
          uv.array.set([0,0,1,0,0,len,1,0,1,len,0,len],j*12);
          for(let v=0;v<6;v++) color.setXYZW(j*6+v,1,1,1,Math.min(1,h.iz*1.35));
          for(const attr of [position,uv,color]){
            attr.addUpdateRange(j*6*attr.itemSize,6*attr.itemSize);
            attr.needsUpdate=true;
          }
        }
      }
    }
    o.izE=q;
  }
  izTozala() { this.tutun.tozala(); for(const o of this.mash.values()) o.izE=null; this.izG.attributes.position.array.fill(0); this.izG.attributes.position.clearUpdateRanges(); this.izG.attributes.position.needsUpdate = true }
  svetofor(n) { this.svet.forEach((q, i) => q.material.color.setHex(n === 'yashil' ? 0x2dff6a : i < n ? 0xff2b2b : 0x2a1115)) }

  // Mashina ichidan qarash nuqtasi: oldinga kapot ustidan, orqaga esa orqa bamper tepasidan, o‘z mashinasi ko‘rinishni to‘smaydi.
  _orqaJoy(h, orqaga) { const p = this.mash.get(h.id)?.p, d = orqaga ? (p ? p.mx - p.uzun / 2 : -2) : .35; return [h.x + Math.cos(h.yaw) * d, h.z - Math.sin(h.yaw) * d, orqaga ? 1.55 : 1.32] }
  // Orqadan quvuvchi kamera: prujina bilan ergashadi, tezlikda kengayadi, tormozda engashadi.
  // orqaga: Shift bosilgan. Kamera bir zumda mashinaning old tomoniga o‘tib, to‘liq orqaga qaraydi; balandroq turadi, o‘z mashinasi ortidagini to‘smasin.
  kamera(h, dt, tur, orqaga = false) {
    this.h=h;
    const o = orqaga ? -1 : 1, sakra = this.kOrqa !== undefined && this.kOrqa !== orqaga; this.kOrqa = orqaga;
    const v = Math.abs(h.tez), u = Math.min(1, v / 60), yon = h.v > 0 || h.v < 0 ? Math.atan2(h.v, Math.max(6, Math.abs(h.u))) : 0, a = h.yaw + yon * .55, c = Math.cos(a), s = Math.sin(a), k = this.kam;
    if (tur === 1) { const [x, z, by] = this._orqaJoy(h, orqaga); k.position.set(x, by, z); k.up.set(0, 1, 0); k.lookAt(x + Math.cos(h.yaw) * 30 * o, by - .27, z - Math.sin(h.yaw) * 30 * o); k.fov = 68 + 20 * u * u; this.kp.copy(k.position) } else {
      const uzoq = 6.82 + u * .42 + Math.max(-.27, Math.min(.39, (h.ax || 0) * .041)), nx = h.x - c * uzoq * o, nz = h.z + s * uzoq * o, ny = 3.27 + u * .12, f = sakra ? 1 : 1 - Math.exp(-dt * 11), g = sakra ? 1 : 1 - Math.exp(-dt * 16);
      // Kamera mashina bilan birga siljiydi, prujina faqat farqqa ishlaydi: katta tezlikda orqada qolib ketmaydi.
      this.kp.x += (h.vx || 0) * dt; this.kp.z += (h.vz || 0) * dt; this.kp.lerp(V(nx, ny, nz), f); this.kq.x += (h.vx || 0) * dt; this.kq.z += (h.vz || 0) * dt; this.kq.lerp(V(h.x + c * 4.3 * o, .44 + Math.min(0, (h.ax || 0) * .02), h.z - s * 4.3 * o), g);
      k.position.copy(this.kp); k.up.set(0, 1, 0); k.lookAt(this.kq); k.rotateZ(o * Math.max(-.045, Math.min(.045, -(h.ay || 0) * .0032))); k.fov = 52 + 12 * u * u;
    }
    this.keng=T.MathUtils.damp(this.keng||0,h.nitro||0,7,dt);
    if (this.kamSilk) k.fov+=this.keng*7;
    if (k.aspect<1) k.fov+=Math.min(25,(1-k.aspect)*44);
    if (tur!==1 && 'tegish' in document.body.dataset) {
      k.rotateX(k.aspect<1?-.135:-.052);
    }
    this.silk = Math.max(this.silk * Math.exp(-dt * 7), 0); const t = this.vaqt * 40, m = this.silk * .16 + (u > .75 ? (u - .75) * .035 : 0); if (this.kamSilk !== false) { k.position.x += Math.sin(t * 1.3) * m; k.position.y += Math.sin(t * 1.7 + 1) * m * .7 } k.updateProjectionMatrix();
  }

  // ---------- Orqa oyna ----------
  // Orqa ko‘rinish kadr boshida ekranning bir burchagiga chiziladi, nusxasi olinadi, keyin ustidan asosiy kadr chiziladi va nusxa oyna joyiga
  // o‘ngi chapiga almashtirib qo‘yiladi. Alohida render target ishlatilmaydi: unda three.js har kadrda hamma materialning shaderini almashtirardi.
  oynaYasa() {
    const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { t: { value: null }, o: { value: new T.Vector2(1, 1) }, r: { value: 1 } },
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'varying vec2 q;uniform sampler2D t;uniform vec2 o;uniform float r;void main(){vec2 d=abs(q-.5)*o-o*.5+r;gl_FragColor=vec4(texture2D(t,vec2(1.-q.x,q.y)).rgb,clamp(r-length(max(d,0.))+.5,0.,1.));}' });
    const k = new T.Mesh(new T.PlaneGeometry(2, 2), m), s = new T.Scene(); k.frustumCulled = false; s.add(k); this.oy = { m, s, kam: new T.PerspectiveCamera(19, 3.5, .2, 1500), joy: null, bor: false, n: 0 };
  }
  // joy: oynaning ekrandagi o‘rni { x, y, w, h, r } CSS pikselda (r: burchak radiusi), null: oyna yo‘q.
  oynaJoyi(joy) { this.oy.joy = joy; this.oy.n = 0; if (joy) { this.oy.kam.aspect = joy.w / joy.h; this.oy.kam.updateProjectionMatrix() } }
  // h: o‘z mashinam, null: hozir oyna ko‘rinmaydi.
  oynaQara(h) {
    const o = this.oy; o.bor = !!(h && o.joy); if (!o.bor) { o.n = 0; return } const [x, z, y] = this._orqaJoy(h, true), k = o.kam;
    k.position.set(x, y + .25, z); k.lookAt(x - Math.cos(h.yaw) * 30, .75, z + Math.sin(h.yaw) * 30);
  }
  _oynaOl() {
    const { joy, kam, m } = this.oy, r = this.r, pr = r.getPixelRatio(), w = Math.round(joy.w * pr), h = Math.round(joy.h * pr); let t = m.uniforms.t.value;
    if (!t || t.image.width !== w || t.image.height !== h) { t?.dispose(); t = m.uniforms.t.value = new T.FramebufferTexture(w, h); t.minFilter = t.magFilter = T.LinearFilter; m.uniforms.o.value.set(w, h); m.uniforms.r.value = joy.r * pr }
    // O‘z mashinam oynani to‘smasin. Asosiy kameraga juda yaqin bo‘lgani uchun yashirilgan raqib esa oynada ko‘rinishi shart: u aynan orqamda.
    const eski = []; for (const o of this.mash.values()) { eski.push([o, o.g.visible, o.yor?.visible]); o.g.visible = !o.oz && !o.yoq && !o.mil; if (o.yor) o.yor.visible = false }
    const p = this.nuqtaO.value; this.nuqtaO.value = h / (2 * Math.tan(kam.fov * Math.PI / 360));
    r.setViewport(0, 0, joy.w, joy.h); r.setScissor(0, 0, joy.w, joy.h); r.setScissorTest(true); r.render(this.s, kam); r.copyFramebufferToTexture(t); r.setScissorTest(false); r.setViewport(0, 0, innerWidth, innerHeight);
    this.nuqtaO.value = p; for (const [o, g, y] of eski) { o.g.visible = g; if (o.yor) o.yor.visible = y }
  }
  _oynaQoy() { const { joy, s, kam } = this.oy, r = this.r; r.autoClear = false; r.setViewport(joy.x, innerHeight - joy.y - joy.h, joy.w, joy.h); r.render(s, kam); r.setViewport(0, 0, innerWidth, innerHeight); r.autoClear = true }
  // Lobbi: start chizig‘i atrofida sekin aylanish. siljish: panel ostida qolmasligi uchun markazni suradi.
  lobbi(joy, dt, qisqa) {
    this.h=null;
    const t=this.vaqt*.12, a=joy.yaw+.84+Math.sin(t)*.245, k=this.kam;
    const p=joy.p??MASHINALAR.aventador;
    const en=(innerWidth-(qisqa?0:innerWidth<=940?352:432))/innerHeight;
    const kenglik=(p.uzun*Math.sin(a-joy.yaw)+p.en*Math.cos(a-joy.yaw))/.86;
    const R=T.MathUtils.clamp(kenglik/(.71*en)+.35,6.8,9);
    const fov=Math.max(35,2*Math.atan(kenglik/(2*en*(R-.35)))*180/Math.PI);
    const markaz=p.mx+.32;
    const n=V(joy.x+Math.cos(a)*R,1.41+.16*Math.cos(t),joy.z-Math.sin(a)*R);
    const f=this.birinchi?1-Math.exp(-dt*3.4):1;
    this.birinchi=true; this.kp.lerp(n,f);
    this.kq.lerp(V(joy.x+Math.cos(joy.yaw)*markaz,.68,joy.z-Math.sin(joy.yaw)*markaz),f);
    this.kam.position.copy(this.kp); this.kam.up.set(0, 1, 0); this.kam.lookAt(this.kq); this.kam.fov += (fov - this.kam.fov) * f; this.kam.updateProjectionMatrix();
  }
  siljit(fx, fy) { const { clientWidth: w, clientHeight: h } = this.r.domElement; if (fx || fy) this.kam.setViewOffset(w, h, w * fx, h * fy, w, h); else this.kam.clearViewOffset() }
  olchov(olcham = this.olcham) {
    this.olcham = olcham; const c = this.r.domElement, w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, 2) * olcham; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); this.nuqtaO.value=h*pr*.8;
  }
  chiz(dt) {
    this.vaqt += dt; shamol.value = this.vaqt; for (const t of this.dunyo.todalar) t.yangila(this.kam.position.x, this.kam.position.z, false, this.past); this.gumbazOsmon.position.copy(this.kam.position);
    const {x,z}=this.h||this.kam.position;
    const path=yaqin(x,z,this.lampTrack.i??-1,this.lampTrack);
    this.dara.value=this.dunyo.dara(path.s);
    this.nam.value=this.obHavo?this.zona.nam:0; this.kun.value=this.zona.quyosh&&!this.zona.nam?1:0;
    let closest=0,min=Infinity;
    for(let i=0;i<this.lampalar.length;i++){
      const light=this.lampalar[i],d=(light.x-x)**2+(light.z-z)**2;
      if(d<min){closest=i; min=d}
    }
    const count=this.lampalar.length;
    if (count) for(let i=0;i<4;i++) this.lamps[i].copy(this.lampalar[(closest+i-1+count)%count]);
    this.tutun.chiz(dt);
    if (Math.abs(this.kam.position.z)<180) this.transport(this.vaqt);
    if(this.oy.bor && this.oy.n++ % (this.past?2:1)===0) this._oynaOl();
    if (this.obHavo && this.r.extensions.has('EXT_color_buffer_float')) {
      this.post??=new ObHavo(this.r);
      this.post.chiz(this.s,this.kam,this.vaqt,this.h,this.past,this,dt);
    } else this.r.render(this.s, this.kam);
    if(this.oy.bor) this._oynaQoy();
    for (const a of Object.values(this.izG.attributes)) a.clearUpdateRanges();
  }
}
