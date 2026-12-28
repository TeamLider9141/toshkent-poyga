import { surat } from './rasm.js';
import { akslar, yomgir, lak, boyash, disklar, orqa } from './lak.js';
import { gt } from './gt.js';
import { ObHavo } from './ob-havo.js';
import { vodiy, tog, qatnov, xonalar, masofada } from './vodiy.js';
// 3D dunyo: kechki Toshkent, trassa, mashinalar, tutun va kamera. Qurilmaga yengil bo‘lishi uchun soyalar hisoblanmaydi,
// binolar, daraxtlar va chiroqlar bir nechta umumiy bo‘lakka birlashtirilgan.
import * as T from 'three';
import { Tutun, MashinaEffekti } from './effekt.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MASHINALAR } from '/umumiy/mashinalar.js';
import { ZONALAR } from '/umumiy/zonalar.js';
import { N, H, X, Z, TX, TZ, K, EN, DEVOR, UZUNLIK, yaqin, nuqta } from '/umumiy/yol.js';

const V = (x, y, z) => new T.Vector3(x, y, z), OSMON = { tepa: 0x101b25, orta: 0x50585a, past: 0xffbe7d, tuman: 0x91765e };
let urug = 7; const tas = (a = 0, b = 1) => { urug = (urug * 16807) % 2147483647; return a + (b - a) * (urug / 2147483647) };// har qurilmada bir xil shahar
const lateral = (i, d, y = 0) => { i = ((i % N) + N) % N; return [X[i] + TZ[i] * d, y, Z[i] - TX[i] * d] };
function rasm(w, h, chiz, takror) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; chiz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (takror) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
const nurRasm = () => rasm(64, 64, (g, w) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w) });

// Trassa bo‘ylab tasma: d0..d1 (yon masofa), y0..y1 (balandlik).
function tasma(d0, d1, y0, y1, qadam) {
  const n = Math.max(1, Math.round(UZUNLIK / qadam)), P = [], U = [], I = [];
  for (let i = 0; i <= N; i++) { P.push(...lateral(i, d0, y0), ...lateral(i, d1, y1)); const v = i / N * n; U.push(0, v, 1, v); if (i < N) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function bolak(P, U, C) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const tort = (P, a, b, c, d) => P.push(...a, ...b, ...c, ...b, ...d, ...c);

export class Sahna {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12;
    this.s = new T.Scene(); this.s.fog = new T.FogExp2(OSMON.tuman, .0052); this.kam = new T.PerspectiveCamera(62, 1, 0.1, 1500);
    this.mash = new Map(); this.model = {}; this.vaqt = 0; this.silk = 0; this.kp = V(0, 6, 20); this.kq = V(0, 1, 0); this.kv = V(0, 0, 0); this.olcham = 1; this.nurT = nurRasm();
    this.faraNur=rasm(256,64,(g,w,h)=>{
      const q=g.createRadialGradient(0,0,0,0,0,1);
      q.addColorStop(0,'#fff'); q.addColorStop(.18,'#d0f6ffa0'); q.addColorStop(1,'#72baff00');
      g.translate(w/2,h/2); g.scale(w/2,5);
      g.fillStyle=q; g.fillRect(-1,-1,2,2);
    });
    this.tomchi=yomgir();
    this.soyaT=rasm(128,64,(g,w,h)=>{
      g.fillStyle='white'; g.filter='blur(5px)'; g.fillRect(11,8,w-22,h-16);
    });
    this.osmon();
    const asfalt=this.s.children.length;
    this.yol();
    // Aks kamerasi asfalt va uning tekis soyalarini ko‘rmaydi.
    for (const o of this.s.children.slice(asfalt)) o.layers.set(1);
    this.kam.layers.enable(1);
    this.shahar(); vodiy(this.s); this.transport=qatnov(this.s); this.belgi(); this.effekt();
    this.aks=akslar(this.r,this.s,nuqta(24,0),this.gumbazOsmon);
    this.qoya=akslar(this.r,this.s,nuqta(712,0),this.gumbazOsmon,128);
    this.dara={value:0}; this.nam={value:0};
    this.lamps=[V(),V(),V(),V()];
    this.lampTrack={};
    const pm=new T.PMREMGenerator(this.r);
    this.muhit=pm.fromCubemap(this.aks).texture;
    pm.dispose();
    this.oynaYasa(); this.oy.kam.layers.enable(1);
  }
  nuqtaO = { value: 500 };// nuqtalarning ekrandagi o‘lchami, oyna balandligiga bog‘liq
  osmon() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(OSMON.tepa) }, b: { value: new T.Color(OSMON.orta) }, c: { value: new T.Color(OSMON.past) }, d: { value: new T.Color(OSMON.tuman) } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 v;uniform vec3 a,b,c,d;void main(){vec3 n=normalize(v);float h=clamp(n.y,0.,1.),q=pow(max(dot(normalize(vec3(n.x,0.,n.z)),vec3(.97,0.,.24)),0.),3.);vec3 past=mix(d,c,.25+.75*q);vec3 k=mix(past,b,smoothstep(.0,.26,h));k=mix(k,a,smoothstep(.16,.62,h));float s=max(dot(n,normalize(vec3(.97,.112,.125))),0.);k+=vec3(1.,.62,.32)*(smoothstep(.99935,.99957,s)*3.+pow(s,430.)*.61+pow(s,16.)*.4);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' });
    const d = new T.Mesh(new T.SphereGeometry(1200, 32, 16), m); d.renderOrder = -1; d.frustumCulled = false; this.s.add(d); this.gumbazOsmon = d;
    this.s.add(new T.HemisphereLight(0xd9eaff, 0x807361, 1.27)); const q = new T.DirectionalLight(0xffd8a2, 1.63); q.position.set(97, 26, 24); this.s.add(q);
  }
  yol() {
    const s = this.s, yer = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshLambertMaterial({ color: 0x3c423a })); yer.rotation.x = -Math.PI / 2; yer.position.y = -0.12; s.add(yer);
    const asfalt = rasm(512, 512, (g, w, h) => {
      g.fillStyle = '#242526'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const q = 22 + Math.random() * 36 | 0; g.fillStyle = `rgba(${q},${q},${q + 6},.55)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
      for (const x of [.24, .4, .6, .76]) { const q = g.createLinearGradient((x - .06) * w, 0, (x + .06) * w, 0); q.addColorStop(0, 'rgba(25,25,30,0)'); q.addColorStop(.5, 'rgba(25,25,30,.3)'); q.addColorStop(1, 'rgba(25,25,30,0)'); g.fillStyle = q; g.fillRect((x - .06) * w, 0, .12 * w, h) }
      for (const side of [0,1]) {
        const x=w*side,q=g.createLinearGradient(x,0,w*.5,0);
        q.addColorStop(0,side?'#b09c714d':'#ffcd9938'); q.addColorStop(1,'#16161500');
        g.fillStyle=q; g.fillRect(side?w/2:0,0,w/2,h);
      }
      for (let i=0;i<2400;i++) {
        g.fillStyle=Math.random()<.5?'#00042529':'#ffffff10';
        g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*9,1);
      }
      g.fillStyle = '#a7a393'; g.fillRect(.022 * w, 0, 7, h); g.fillRect(.978 * w - 7, 0, 7, h); g.fillRect(w / 3 - 3, h * .1, 4, h * .42); g.fillRect(w * 2 / 3 - 3, h * .1, 4, h * .42);
    }, true);
    s.add(new T.Mesh(tasma(-EN, EN, 0, 0, 13), new T.MeshLambertMaterial({ map: asfalt, side: T.DoubleSide })));
    const plitka = rasm(128, 128, (g, w) => { g.fillStyle = '#42423c'; g.fillRect(0, 0, w, w); g.fillStyle = '#32322f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 31, 31) }, true), mp = new T.MeshLambertMaterial({ map: plitka, side: T.DoubleSide });
    for (const t of [-1, 1]) s.add(new T.Mesh(tasma(t * EN, t * (DEVOR + .1), -.01, .06, 2.7), mp), new T.Mesh(tasma(t * (DEVOR + .5), t * (DEVOR + 5), .1, .02, 9), new T.MeshLambertMaterial({ color: 0x4e5a3d, side: T.DoubleSide })));
    // Bordyur: burilishlarda oq-qizil.
    const P = [], C = [], oq = [.93, .92, .9], qiz = [.78, .1, .13]; for (let i = 0; i < N; i++) if (Math.max(Math.abs(K[i]), Math.abs(K[(i + 6) % N]), Math.abs(K[(i + N - 6) % N])) > .007) for (const t of [-1, 1]) { tort(P, lateral(i, t * (EN - .25), .015), lateral(i, t * (EN + .75), .07), lateral(i + 1, t * (EN - .25), .015), lateral(i + 1, t * (EN + .75), .07)); for (let k = 0; k < 6; k++) C.push(...(i % 2 ? oq : qiz)) }
    s.add(new T.Mesh(bolak(P, null, C), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })));
    // Devor va tashqi tomonda yo‘nalish belgilari.
    const devor = rasm(256, 64, (g, w, h) => { g.fillStyle = '#555557'; g.fillRect(0, 0, w, h); g.fillStyle = '#292a2b'; g.fillRect(0, 0, w, 14); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h - 10, w, 10); g.fillRect(w - 3, 0, 3, h) }, true), md = new T.MeshLambertMaterial({ map: devor, side: T.DoubleSide });
    for (const t of [-1, 1]) { const g = tasma(t * (DEVOR + .12), t * (DEVOR + .12), 0, .95, 4), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i)); s.add(new T.Mesh(g, md));
      const led='#d3bc93';
      const top=rasm(32,256,(ctx,w,h)=>{
        ctx.fillStyle='#343333'; ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#fed398'; ctx.fillRect(0,0,w,12);
      },true);
      s.add(new T.Mesh(tasma(t*(DEVOR+.09),t*(DEVOR+.09),.71,.84,7),new T.MeshBasicMaterial({map:top,side:T.DoubleSide})));
      const glow=rasm(128,128,(ctx,w,h)=>{
        const q=ctx.createLinearGradient(0,0,w,0);
        q.addColorStop(0,led+'00'); q.addColorStop(.8,led+'50'); q.addColorStop(1,led+'e0');
        ctx.fillStyle=q; ctx.fillRect(0,0,w,h);
      },true);
      const light=new T.MeshBasicMaterial({map:glow,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.14});
      light.forceSinglePass=true;
      s.add(new T.Mesh(tasma(t*EN,t*DEVOR,.015,.085,6),light)) }
    const Q = [], U = []; for (let i = 0; i < N; i++) if (Math.abs(K[i]) > .013) { const t = Math.sign(K[i]) * (DEVOR + .2); tort(Q, lateral(i, t, .95), lateral(i, t, 2.35), lateral(i + 1, t, .95), lateral(i + 1, t, 2.35)); U.push(0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0) }
    s.add(new T.Mesh(bolak(Q, U), new T.MeshBasicMaterial({ side: T.DoubleSide, map: rasm(128, 96, (g, w, h) => { g.fillStyle = '#262525'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd28d'; g.beginPath(); g.moveTo(22, 8); g.lineTo(62, 8); g.lineTo(104, 48); g.lineTo(62, 88); g.lineTo(22, 88); g.lineTo(64, 48); g.fill() }, true) })));
    // Start chizig‘i va o‘rinlar.
    const st = new T.Mesh(new T.PlaneGeometry(2.4, EN * 2), new T.MeshLambertMaterial({ map: rasm(32, 256, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? '#f4f4f0' : '#17181c'; g.fillRect(i * 16, j * 16, 16, 16) } }) })); st.rotation.x = -Math.PI / 2; const b = nuqta(0); st.rotation.z = b.yaw; st.position.set(b.x, .02, b.z); s.add(st);
  }
  shahar() {
    const s = this.s, oyna = yoniq => rasm(256, 256, (g, w) => { urug = 99; g.fillStyle = yoniq ? '#000' : '#464a4d'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const y = tas() < .32, k = ['#ffc27f', '#ffeaca', '#f4935c', '#cfe8ff'][tas(0, 4) | 0]; g.fillStyle = y ? k : yoniq ? '#000' : '#2b333b'; g.fillRect(i * 32 + 4, j * 32 + 9, 24, 12); g.fillStyle=yoniq?'#000':'#282729'; g.fillRect(i*32+15,j*32+9,2,12) } if (!yoniq) { g.fillStyle = 'rgba(0,0,0,.1)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 32, w, 3) } }, true);
    const tepa=[], ton=[], P = [], U = [], C = [], rang = [[.80, .72, .62], [.72, .66, .62], [.86, .80, .70], [.62, .62, .68], [.70, .58, .50], [.55, .66, .70]], c = new T.Color(); urug = 4242;
    const quti = (x, z, w, d, h, a, r) => {
      const co = Math.cos(a), si = Math.sin(a), q = (lx, y, lz) => [x + lx * co + lz * si, y, z - lx * si + lz * co], b = [[-w, -d], [w, -d], [w, d], [-w, d]].map(e => e.map(k => k / 2)), o = (tas(0, 8) | 0) / 8, uy = h / 25;
      for (let i = 0; i < 4; i++) { const e = b[i], f = b[(i + 1) % 4], L = Math.round((i % 2 ? d : w) / 3) / 8; tort(P, q(f[0], 0, f[1]), q(e[0], 0, e[1]), q(f[0], h, f[1]), q(e[0], h, e[1])); U.push(o, 0, o + L, 0, o, uy, o + L, 0, o + L, uy, o, uy) }
      if (h>21) {
        const tint=new T.Color(h>38?0x9eb4c4:h>30?0xeeb471:0xaba391);
        for(let i=0;i<4;i++){
          const [x1,z1]=b[i], [x2,z2]=b[(i+1)%4];
          tort(tepa,q(x1*1.005,h-.38,z1*1.005),q(x2*1.005,h-.38,z2*1.005),q(x1*1.005,h,z1*1.005),q(x2*1.005,h,z2*1.005));
          for(let v=0;v<6;v++) ton.push(tint.r,tint.g,tint.b);
        }
      }
      tort(P, q(...[b[0][0], h, b[0][1]]), q(b[3][0], h, b[3][1]), q(b[1][0], h, b[1][1]), q(b[2][0], h, b[2][1])); for (let i = 0; i < 6; i++) U.push(.01, .01); for (let i = 0; i < 30; i++) C.push(...(i > 23 ? r.map(k => k * .55) : r));
    };
    const y = {}; for (let x = -520; x < 540; x += 31) for (let z = -190; z < 440; z += 31) { const px = x + tas(-5, 5), pz = z + tas(-5, 5), n = yaqin(px, pz, -1, y), m = Math.hypot(px - X[n.i], pz - Z[n.i]); if (m < 34 || (tog(n.s)>.12 && m<95) || Math.hypot(px + 38, pz - 190) < 62 || (px > 330 && Math.abs(pz) < 34) || tas() < .1) continue; const uz = Math.min(1, m / 160), r = rang[tas(0, 6) | 0], h = tas(9, 17) + (tas() < .3 ? tas(8, 26) : 0) * (.6 + uz); quti(px, pz, tas(13, 23), tas(12, 19), h, m < 60 ? Math.atan2(-TZ[n.i], TX[n.i]) : 0, r.map(k => k * tas(.85, 1.05))) }
    s.add(new T.Mesh(bolak(P, U, C), xonalar(new T.MeshLambertMaterial({ map: oyna(false), emissiveMap: oyna(true), emissive: 0xffffff, emissiveIntensity: 1.12, vertexColors: true }))));
    s.add(new T.Mesh(bolak(tepa,null,ton),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
    // Chinorlar va chiroqlar.
    const jo = [], ch = []; for (let i = 0; i < N; i += 7) for (const t of [-1, 1]) { const d = t * (DEVOR + tas(3.4, 6)), [x, , z] = lateral(i + (tas(0, 5) | 0), d), n = yaqin(x, z, -1, y); if (tog(n.s)<.44 && Math.abs(n.d) > DEVOR + 3 && tas() < .8 && !(n.s < 14 || n.s > UZUNLIK - 6)) jo.push([x, z, tas(.8, 1.35)]) }
    const tana = new T.InstancedMesh(new T.CylinderGeometry(.16, .28, 4, 6).translate(0, 2, 0), new T.MeshLambertMaterial({ color: 0x473933 }), jo.length), barg = new T.InstancedMesh(new T.IcosahedronGeometry(1.93, 1).scale(1, 1.24, 1).translate(0, 5.7, 0), new T.MeshLambertMaterial({ flatShading: true }), jo.length), o = new T.Object3D();
    jo.forEach(([x, z, k], i) => { o.position.set(x, 0, z); o.scale.setScalar(k); o.rotation.y = k * 9; o.updateMatrix(); tana.setMatrixAt(i, o.matrix); barg.setMatrixAt(i, o.matrix); barg.setColorAt(i, c.setHSL(tas(.22, .31), tas(.25, .4), tas(.2, .3))) }); s.add(tana, barg);
    // Mayda shoxlarning to‘plami katta siluetni yumshatadi.
    o.rotation.set(0,0,0);
    // Mayda bargli, chetlari shaffof novdalar.
    const novda=rasm(128,128,(g,w,h)=>{
      for (let i=0;i<630;i++) {
        const a=tas(0,6.28), r=tas(0,59);
        g.fillStyle=['#c3d2a1','#98a778','#d2d7bd','#899c76'][i%4];
        g.beginPath(); g.ellipse(64+Math.sin(a)*r,64+Math.cos(a)*r,tas(2,6),tas(1,3.4),a,0,6.29); g.fill();
      }
    });
    novda.anisotropy=1;
    const shox=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:novda,alphaTest:.39,side:T.DoubleSide}),jo.length*14);
    jo.forEach(([x,z,k],i)=>{
      for(let j=0;j<14;j++) {
        const a=2.399*j+i, d=j<10?1.87:1.15;
        o.rotation.set(tas(-.55,.55),Math.PI/2-a,tas(-.4,.4));
        o.scale.setScalar(k*tas(3,4.25));
        o.position.set(x+k*d*Math.cos(a),k*(j<10?5.5+Math.cos(a*3.7)*1.27:7.2),z+k*d*Math.sin(a));
        o.updateMatrix(); shox.setMatrixAt(i*14+j,o.matrix);
        shox.setColorAt(i*14+j,c.setHSL(.25+tas()*.095,.3,tas(.17,.27)));
      }
    });
    masofada(shox.material,114);
    o.rotation.set(0,0,0); s.add(shox);
    for (let i = 4, t = 1; i < N - 6; i += 17, t = -t) ch.push([...lateral(i, t * (DEVOR + 1.1)), Math.atan2(-TZ[i], TX[i]) + (t > 0 ? Math.PI : 0), lateral(i, t * 4.2), lateral(i, t * (DEVOR - 1.4), 7.7)]);
    const ust = new T.InstancedMesh(new T.CylinderGeometry(.07, .12, 7.8, 5).translate(0, 3.9, 0), new T.MeshLambertMaterial({ color: 0x3a3f4a }), ch.length), qol = new T.InstancedMesh(new T.BoxGeometry(.16, .12, 2.7).translate(0, 7.8, -1.2), ust.material, ch.length), dog = new T.InstancedMesh(new T.PlaneGeometry(17, 15).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: this.nurT, color: 0xffc087, transparent: true, opacity: .11, blending: T.AdditiveBlending, depthWrite: false, fog: false }), ch.length), G = [];
    this.lampalar=ch.map(l=>V(...l[5]));
    ch.forEach(([x, , z, a, p, g], i) => { o.position.set(x, 0, z); o.scale.setScalar(1); o.rotation.y = a; o.updateMatrix(); ust.setMatrixAt(i, o.matrix); qol.setMatrixAt(i, o.matrix); o.position.set(p[0], .035, p[2]); o.updateMatrix(); dog.setMatrixAt(i, o.matrix); G.push(...g) }); dog.layers.set(1); s.add(ust, qol, dog);
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(G, 3)); s.add(new T.Points(gg, new T.PointsMaterial({ map: this.nurT, color: new T.Color(4,2.84,1.61), size: 3.2, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
  }
  belgi() {
    const s = this.s, m = (c, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
    // Teleminora: uzun to‘g‘ri yo‘lning oxirida turadi.
    const tm = new T.Group(), kul = new T.MeshLambertMaterial({ color: 0x8c90a6, fog: false, emissive: 0x3a3558, emissiveIntensity: .6 }); const sil = (a, b, h, y) => { const q = new T.Mesh(new T.CylinderGeometry(a, b, h, 10), kul); q.position.y = y; tm.add(q) };
    sil(3.4, 5.4, 110, 55); sil(9, 6, 7, 66); sil(7, 9, 4, 71.5); sil(1.6, 3, 60, 140); sil(5, 4, 4, 116); sil(.4, 1.2, 60, 200); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, q = new T.Mesh(new T.CylinderGeometry(1.5, 2.4, 78, 6), kul); q.position.set(Math.cos(a) * 14, 35, Math.sin(a) * 14); q.rotation.set(Math.sin(a) * -.37, 0, Math.cos(a) * .37); tm.add(q) }
    const qz = new T.BufferGeometry(); qz.setAttribute('position', new T.Float32BufferAttribute([0, 231, 0, 5, 118, 0, -5, 118, 0, 0, 118, 5, 9, 74, 0, -9, 74, 0, 0, 74, 9, 0, 74, -9], 3)); tm.add(new T.Points(qz, new T.PointsMaterial({ map: this.nurT, color: 0xff4a4a, size: 9, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); for(const y of [65,69,73,117]){
      const halqa=new T.Mesh(new T.CylinderGeometry(y>100?5.3:9.1,y>100?5.3:9.1,1.4,16,1,true),new T.MeshBasicMaterial({color:y>68?0xffdfad:0xff4f22,fog:false}));
      halqa.position.y=y; tm.add(halqa);
    }
    tm.position.set(610, 0, 4); s.add(tm);
    // Chorsu gumbazi: trassa uni aylanib o‘tadi.
    const koshin = rasm(512, 256, (g, w, h) => { g.fillStyle = '#1fa3a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#178b95' : '#27b3b0'; g.fillRect(i * 32, 0, 32, h); g.fillStyle = '#f3ead2'; g.fillRect(i * 32, 0, 3, h); for (let j = 0; j < 6; j++) { g.save(); g.translate(i * 32 + 17, j * 42 + 22); g.rotate(Math.PI / 4); g.fillStyle = j % 2 ? '#f0c05a' : '#0c5d86'; g.fillRect(-6, -6, 12, 12); g.restore() } } }, true); koshin.repeat.set(2, 1);
    const gz = new T.Group(), gu = new T.Mesh(new T.SphereGeometry(37, 48, 16, 0, 7, 0, 1.45).scale(1, .62, 1), new T.MeshLambertMaterial({ map: koshin, emissive: 0x0d4a50, emissiveIntensity: .8 })); gu.position.y = 7; gz.add(gu); const asos = new T.Mesh(new T.CylinderGeometry(37.5, 38.5, 11, 48, 1, true), new T.MeshLambertMaterial({ side: T.DoubleSide, map: rasm(512, 128, (g, w, h) => { g.fillStyle = '#d8c7a4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = '#ffd287'; g.beginPath(); g.moveTo(i * 64 + 14, h); g.lineTo(i * 64 + 14, 62); g.quadraticCurveTo(i * 64 + 16, 34, i * 64 + 32, 22); g.quadraticCurveTo(i * 64 + 48, 34, i * 64 + 50, 62); g.lineTo(i * 64 + 50, h); g.fill() } }, true), emissive: 0xffc070, emissiveIntensity: .22 })); asos.material.map.repeat.set(3, 1); asos.position.y = 5.5; const uchi = new T.Mesh(new T.ConeGeometry(1.2, 7, 8), m(0xe8b64c, .4)); uchi.position.y = 32; gz.add(asos, uchi); gz.position.set(-38, 0, 190); s.add(gz);
    // Start darvozasi va svetofor.
    const dv = new T.Group(), b = nuqta(0), k = DEVOR + 1; for (const t of [-1, 1]) { const u = new T.Mesh(new T.BoxGeometry(.9, 8.6, .9), m(0x141f3f, .15)); u.position.set(0, 4.3, t * k); dv.add(u) }
    const yoz = rasm(1024, 96, (g, w, h) => { g.fillStyle='#101834'; g.fillRect(0,0,w,h);
      for (const t of [-1,1]) {
        g.fillStyle='#ffce74';
        g.fillRect(w/2+t*w/4-w/4,0,w/2,6);
        for(let j=0;j<5;j++){
          g.save(); g.translate(w/2+t*(310+38*j),0); g.transform(1,0,-t*.32,1,0,0);
          g.fillRect(0,19,22,60); g.restore();
        }
      } g.fillStyle = '#fff'; g.font = 'italic 700 63px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOSHKENT   POYGA', w / 2, h / 2 + 4) });
    const to = new T.Mesh(new T.BoxGeometry(.5, 2, k * 2 + .9), [new T.MeshBasicMaterial({ map: yoz }), new T.MeshBasicMaterial({ map: yoz }), ...Array(4).fill(m(0x141f3f, .15))]); to.position.y = 7.6; dv.add(to);
    this.svet = [0, 1, 2].map(i => { const q = new T.Mesh(new T.SphereGeometry(.42, 14, 10), new T.MeshBasicMaterial({ color: 0x2a1115 })); q.position.set(-.35, 5.9, (i - 1) * 1.25); dv.add(q); return q }); const qt = new T.Mesh(new T.BoxGeometry(.3, 1.15, 3.9), new T.MeshLambertMaterial({ color: 0x14161c })); qt.position.set(-.05, 5.9, 0); dv.add(qt); dv.position.set(b.x + 1.5, 0, b.z); dv.rotation.y = b.yaw; s.add(dv);
    // LED ekranlar.
    [['Somsa issiq', 150, 1, '#d8432b'], ['Choy damlandi', 520, 1, '#0f7f5d'], ['Metro 5 daqiqa', 905, -1, '#1257b0'], ['Non tandirdan', 1290, 1, '#b5661a'], ['Tez, lekin ehtiyot', 1640, 1, '#6a2f8f']].forEach(([y, q, t, r]) => { const n = nuqta(q, t * (DEVOR + 7)), g = new T.Group(), e = new T.Mesh(new T.PlaneGeometry(9, 4.2), new T.MeshBasicMaterial({ side: T.DoubleSide, map: rasm(512, 240, (c, w, h) => { c.fillStyle = r; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(i * 90 - 40, h); c.lineTo(i * 90 + 5, h - 70); c.lineTo(i * 90 + 50, h); c.fill() } c.fillStyle = '#fff'; c.font = '700 66px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(y, w / 2, h / 2 - 8, w - 50) }) })); e.position.y = 6.6; const u = new T.Mesh(new T.CylinderGeometry(.18, .22, 5, 6), m(0x444a55)); u.position.y = 2.4; g.add(e, u); g.position.set(n.x, 0, n.z); g.rotation.y = n.yaw - Math.PI / 2 + t * .45; s.add(g) });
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
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let n = 0; const nom = Object.keys(MASHINALAR).flatMap(t => [t, t + '-uzoq']);
    await Promise.all(nom.map(async f => {
      const g=await l.loadAsync(`/modellar/${f}.glb`);
      g.scene.traverse(o=>{
        const m=o.material;
        if(!m) return;
        m.envMap=this.muhit;
        m.envMapIntensity=1.28;
        if(m.name==='boyoq') m.roughness=.3;
        if(!f.endsWith('-uzoq') && (m.name==='oyna'||(m.metalness===.58 && m.roughness===.17 && o.parent.name==='kuzov'))) {
          o.material=lak(m.clone(),this,true,f==='aventador');
        }
      });
      if(!f.endsWith('-uzoq')) {
        for (const o of g.scene.children) if(o.name.startsWith('gild')) disklar(o,this.muhit,f);
        g.scene.traverse(o=>{
          if(o.material?.name==='satin') lak(o.material,this);
          if(o.material?.name==='mesh'||o.material?.name==='carbon'){
            o.material.envMapIntensity=1.85;
            o.material.emissive.setHex(0x171c22);
          }
        });
      }
      if(f==='jiguli') lak(g.scene.getObjectByName('qattiq').material,this,'combined');
      if(f==='aventador') g.scene.getObjectByName('kuzov').add(orqa(this.muhit));
      this.model[f]=g.scene; foiz?.(++n/nom.length);
    }));
  }
  _nusxa(f, tur, rang, maxsus=false) {
    if (maxsus && !this.gtModel) {
      this.gtModel=gt(this.model.aventador,this.muhit);
      this.gtModel.traverse(o=>{
        if(o.material?.name==='oyna') lak(o.material,this,true);
      });
    }
    const p = MASHINALAR[tur], g = (maxsus ? this.gtModel : this.model[f]).clone(), kuz = new T.Group(), gil = []; let boyoq = null; g.updateMatrixWorld(true);
    for (const o of [...g.children]) {
      const nm = o.name; o.traverse(q => { if (q.material?.name === 'boyoq') { if (!boyoq) {
        boyoq=f===tur?boyash(q.material,this,tur==='aventador'&&!maxsus):q.material.clone();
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
    const p0 = { jiguli: 9.4, bmw: 10.6, batmobil: 12, chiron: 10.2, aventador: 10.4, italia: 10 }[tur] ?? 12, w = 276, h = 138, s = new T.Scene(), k = new T.PerspectiveCamera(p0, 2, .1, 60), n = this._nusxa(tur, tur, maxsus?'#2ee6ff':MASHINALAR[tur].rang ?? '#dfe5ee',maxsus), p = MASHINALAR[tur]; s.add(n.G, new T.HemisphereLight(0xffffff, 0x8a8f99, 2.2)); const q = new T.DirectionalLight(0xffffff, 2.4); q.position.set(3, 6, 5); s.add(q); k.position.set(p.mx + 8.2, 3.1, 13); k.lookAt(p.mx, .52, 0);
    const image=surat(this.r,s,k,w,h);
    n.boyoq?.dispose();
    return image;
  }
  // Mashinani qo‘shish yoki yangilash.
  qoy(id, tur, rang, ism, gt = false) {
    const maxsus=!!gt && tur==='aventador';
    const e = this.mash.get(id); if (e && e.maxsus===maxsus && e.tur === tur && e.rang === rang && e.ism === ism) return e; if (e) this.ol(id); const p = MASHINALAR[tur], g = new T.Group(), yaqinM = this._nusxa(tur, tur, rang,maxsus), uzoqM = this._nusxa(tur + '-uzoq', tur, rang, maxsus); g.add(yaqinM.G, uzoqM.G); uzoqM.G.visible = false;
    const tekis = (w, h, m, x, y) => { const q = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); q.position.set(x, y, 0); q.layers.set(1); g.add(q); return q }, qo = (r, o) => new T.MeshBasicMaterial({ map: this.nurT, color: r, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    const soya = tekis(p.uzun * 1.22, p.en * 1.41, new T.MeshBasicMaterial({ map: this.soyaT, color: 0x030312, transparent: true, opacity: .96, depthWrite: false }), p.mx, .03); soya.renderOrder = 1;
    const nur = tekis(p.uzun * 1.75, p.en * 2.5, qo(rang, .065), p.mx, .045); nur.renderOrder = 2; const fara = tekis(19, 8, qo(0xfff0cf, .3), p.mx + p.uzun / 2 + 7.5, .05); fara.renderOrder = 2;
    let yor = null; if (ism) { const mt = new T.SpriteMaterial({ depthTest: false, transparent: true, map: rasm(512, 96, (c, w, h) => { c.font = '600 54px Barlow, sans-serif'; const L = Math.min(w - 20, c.measureText(ism).width + 56), x = (w - L) / 2; c.fillStyle = 'rgba(14,20,44,.78)'; c.beginPath(); c.roundRect(x, 8, L, 78, 14); c.fill(); c.fillStyle = rang; c.fillRect(x + 14, 22, 9, 50); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ism, w / 2 + 10, 50, w - 90) }) }); yor = new T.Sprite(mt); yor.scale.set(4.2, .79, 1); yor.position.set(0, 2.35, 0); yor.renderOrder = 9; g.add(yor) }
    const lampalar=new T.Group();
    const lens=new T.SpriteMaterial({color:new T.Color(1.18,1.46,1.62),map:this.faraNur,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    for (const side of [-1,1]) {
      const flare=new T.Sprite(lens);
      const bal={jiguli:.62,bmw:.67,batmobil:.39,aventador:.48,chiron:.55,italia:.55};
      flare.position.set(p.mx+p.uzun*.51,bal[tur],side*p.en*.34);
      flare.scale.set(2.55,.48,1); lampalar.add(flare);
    }
    g.add(lampalar);
    const o = { id, tur, rang, ism, p, g, lampalar, lens, maxsus, yaqinM, uzoqM, nur, yor, ayl: new Float64Array(4), izE: null, og: 0, eg: 0 }; o.fx = new MashinaEffekti(o); this.s.add(g); this.mash.set(id, o); return o;
  }
  ol(id) { const e = this.mash.get(id); if (!e) return; this.s.remove(e.g); e.fx.yop(); e.lens.dispose(); for (const m of e.g.children) if (m.isMesh) { m.geometry.dispose(); m.material.dispose() } e.yor?.material.map.dispose(); e.yor?.material.dispose(); e.yaqinM.boyoq?.dispose(); e.uzoqM.boyoq?.dispose(); this.mash.delete(id) }
  // h: { x, z, yaw, og, eg, rul, tez (m/s), tormoz, iz 0..1 }
  joyla(id, h, dt) {
    const o = this.mash.get(id); if (!o) return; o.g.position.set(h.x, 0, h.z); o.g.rotation.y = h.yaw;  const uz = o.g.position.distanceToSquared(this.kam.position), past = !h.oz && uz > (this.past ? 500 : 2500); o.yaqinM.G.visible = !past; o.uzoqM.G.visible = past; const M = past ? o.uzoqM : o.yaqinM;
    M.og.rotation.set(T.MathUtils.clamp(h.og||0,-.06,.06),0,(h.eg||0)*.72);
    o.oz=!!h.oz;
    const view=((this.kam.position.x-h.x)*Math.cos(h.yaw)-(this.kam.position.z-h.z)*Math.sin(h.yaw))/Math.max(1,Math.sqrt(uz));
    o.lampalar.visible=view>.24 && uz<9600;
    o.lens.opacity=T.MathUtils.smoothstep(view,.24,.94)*.85;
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
    this.vaqt += dt; this.gumbazOsmon.position.copy(this.kam.position);
    const {x,z}=this.h||this.kam.position;
    const path=yaqin(x,z,this.lampTrack.i??-1,this.lampTrack);
    this.dara.value=tog(path.s);
    this.nam.value=this.obHavo?(this.zona??ZONALAR.shahar).nam:0;
    let closest=0,min=Infinity;
    for(let i=0;i<this.lampalar.length;i++){
      const light=this.lampalar[i],d=(light.x-x)**2+(light.z-z)**2;
      if(d<min){closest=i; min=d}
    }
    const count=this.lampalar.length;
    for(let i=0;i<4;i++) this.lamps[i].copy(this.lampalar[(closest+i-1+count)%count]);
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
