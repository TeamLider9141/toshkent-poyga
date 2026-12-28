// Yomg‘ir dunyoning o‘zida. Yer kataklarga bo‘lingan, har katakka DAVR oralab bitta tomchi tushadi.
// Tushish joyi va payti faqat (katak, navbat raqami) dan chiqadi: havodagi iz ham, yerdagi halqa va sachratqi ham
// shu bitta hisobni o‘qiydi, shuning uchun halqa aynan tomchi tekkan joyda va tekkan paytda boshlanadi.
import * as T from 'three';

export const KATAK = .42, DAVR = .84, TUSHISH = 9.2;// m, s, m/s
export const SHAMOL = [1.15, -.7];// m/s
// Butun sonli hash: natija har qurilmada va JS da bir xil, koordinata qancha katta bo‘lsa ham aniq.
export function hash(x, y, z) {
  const i = Math.imul; x = i(x, 1664525) + 1013904223 | 0; y = i(y, 1664525) + 1013904223 | 0; z = i(z, 1664525) + 1013904223 | 0;
  for (let k = 0; k < 2; k++) { x = x + i(y, z) | 0; y = y + i(z, x) | 0; z = z + i(x, y) | 0; if (!k) { x ^= x >>> 16; y ^= y >>> 16; z ^= z >>> 16 } }
  return [x, y, z].map(v => (v >>> 8) / 16777216);
}
// Vaqt butun va kasr qismga ajratiladi: bir soatdan keyin ham kasr aniqligi kamaymaydi.
export const vaqtBol = t => { const b = Math.floor(t / DAVR); return [b, t / DAVR - b] };
// Katakdagi k-navbat tomchisi: qayerga va qachon tushadi. kuch: shu tomchi umuman bormi (yomgir dan kichik bo‘lsa bor).
export function tomchi(x, z, k) { const f = hash(x, z, -7)[0], h = hash(x, z, k); return { x: (x + .5 + (h[0] - .5) * .9) * KATAK, z: (z + .5 + (h[1] - .5) * .9) * KATAK, vaqt: (k - f) * DAVR, kuch: h[2] } }

const son = v => v.toFixed(5);
export const YOMGIR = `
#define KATAK ${son(KATAK)}
#define DAVR ${son(DAVR)}
#define TUSHISH ${son(TUSHISH)}
uniform int davrB;
uniform float davrF, yomgir;
vec3 butun(ivec3 c){
  uvec3 q=uvec3(c)*1664525u+1013904223u;
  q.x+=q.y*q.z; q.y+=q.z*q.x; q.z+=q.x*q.y;
  q^=q>>16u;
  q.x+=q.y*q.z; q.y+=q.z*q.x; q.z+=q.x*q.y;
  return vec3(q>>8u)/16777216.;
}
// k: oxirgi tushgan tomchi navbati, qaytadi: u tushganidan beri o‘tgan davr ulushi.
float navbat(ivec2 c,out int k){
  float u=davrF+butun(ivec3(c,-7)).x;
  k=davrB+int(u);
  return fract(u);
}
vec2 tushjoy(ivec2 c,vec3 h){return (vec2(c)+.5+(h.xy-.5)*.9)*KATAK;}
`;
// Mashinalar tomi: yomg‘ir kuzov ichidan o‘tmaydi. mashJoy: x, z, cos, sin. mashOl: o‘rta siljish, yarim uzunlik, yarim en, profil qatori.
export const MASH = 4, PROFIL = 32;
export const KUZOV = `
uniform vec4 mashJoy[${MASH}], mashOl[${MASH}];
uniform int mashSon;
uniform sampler2D profil;
// Shu nuqtadagi kuzov balandligi, mashina yo‘q joyda 0.
float tom(vec2 p){
  float h=0.;
  for(int i=0;i<mashSon;i++){
    vec2 d=p-mashJoy[i].xy;
    vec2 q=vec2(d.x*mashJoy[i].z-d.y*mashJoy[i].w,d.x*mashJoy[i].w+d.y*mashJoy[i].z);
    q.x-=mashOl[i].x;
    vec2 e=abs(q)/mashOl[i].yz;
    if(max(e.x,e.y)<1.) h=max(h,texture2D(profil,vec2(q.x/mashOl[i].y*.5+.5,mashOl[i].w)).r*(1.-.18*e.y*e.y));
  }
  return h;
}
`;

const izVert = YOMGIR + KUZOV + `
uniform ivec2 bosh;
uniform int eni;
uniform vec3 shamol, kamTez;
uniform vec2 ekran;
uniform vec4 fara, faraYon;
varying float a, yon;
varying vec3 rangi;
uniform vec3 nurRang;
void main(){
  ivec2 c=bosh+ivec2(gl_InstanceID%eni,(gl_InstanceID/eni)%eni);
  int qavat=gl_InstanceID/(eni*eni),k;
  float f=navbat(c,k);
  vec3 h=butun(ivec3(c,k+1+qavat));
  gl_Position=vec4(2.,2.,2.,1.); a=0.; yon=position.x; rangi=vec3(0.);
  if(h.z>=yomgir) return;
  float qoldi=(float(qavat+1)-f)*DAVR;
  vec2 yer=tushjoy(c,h);
  vec3 v=vec3(shamol.x,-TUSHISH,shamol.z), p=vec3(yer.x,0.,yer.y)-v*qoldi;
  if(p.y<tom(p.xz)) return;
  // Iz kameraga nisbatan tezlik bo‘ylab cho‘ziladi: tez ketayotganda tomchilar peshvoz keladi.
  vec3 d=(kamTez-v)*.031; d*=min(1.,1.15/length(d));
  vec3 w=p+d*position.y; w.y=max(w.y,.0);
  vec4 A=projectionMatrix*(viewMatrix*vec4(p,1.)), B=projectionMatrix*(viewMatrix*vec4(p+d,1.)), C=projectionMatrix*(viewMatrix*vec4(w,1.));
  if(A.w<.35||B.w<.35) return;
  vec2 n=(B.xy/B.w-A.xy/A.w)*ekran; n=normalize(n+vec2(1e-5,1e-5)); n=vec2(-n.y,n.x);
  float px=projectionMatrix[1][1]*ekran.y*.5/C.w, r=(.0026+.0022*fract(h.z*37.))*px, eng=max(r,.8);
  C.xy+=n*position.x*eng/ekran*2.*C.w;
  float uz=A.w, chet=float(eni)*KATAK*.5;
  vec2 o=abs(yer-(vec2(bosh)+float(eni)*.5)*KATAK);
  a=min(1.,.18+r/eng)*.8*.72*(1.-position.y*.85)*smoothstep(.6,3.2,uz)*(1.-smoothstep(chet*.75,chet,max(o.x,o.y)))*smoothstep(0.,.35*DAVR*float(qavat+1),float(qavat+1)*DAVR-qoldi+.01);
  // Qavat tepasi asta boshlanadi, fara nuriga kirgan tomchi yorishadi.
  vec2 g=p.xz-fara.xy; float bo=dot(g,fara.zw), yo=abs(dot(g,faraYon.xy));
  float yorug=faraYon.z*smoothstep(1.,5.,bo)*(1.-smoothstep(12.,26.,bo))*(1.-smoothstep(.35,1.,yo/(1.4+bo*.3)))*(1.-smoothstep(.8,2.6,p.y));
  rangi=nurRang*(1.+2.2*yorug);
  gl_Position=C;
}`;
const izFrag = `
varying float a, yon;
varying vec3 rangi;
void main(){ float e=1.-yon*yon; gl_FragColor=vec4(rangi*a*e,0.); }`;

// Toj: tomchi tekkan nuqtadan sachragan suv. Kuzovga tekkanlari ham shu yerda chiziladi.
const tojVert = YOMGIR + KUZOV + `
uniform ivec2 bosh;
uniform int eni;
uniform vec3 shamol, nurRang;
varying vec2 q;
varying float yosh, a, urug;
varying vec3 rangi;
void main(){
  ivec2 c=bosh+ivec2(gl_InstanceID%eni,gl_InstanceID/eni); int k;
  float f=navbat(c,k), o=0.;
  gl_Position=vec4(2.,2.,2.,1.); q=vec2(position.x,position.y*2.); a=0.; yosh=0.; rangi=nurRang;
  vec3 h=butun(ivec3(c,k+1)); vec3 w;
  vec3 v=vec3(shamol.x,-TUSHISH,shamol.z);
  if(h.z<yomgir){
    vec2 yer=tushjoy(c,h); vec3 p=vec3(yer.x,0.,yer.y)-v*(1.-f)*DAVR;
    float t=tom(p.xz);
    if(p.y<t){ yosh=(t-p.y)/TUSHISH/.09; w=vec3(p.x,t+.01,p.z); o=.55; }
  }
  if(o==0.||yosh>1.){
    h=butun(ivec3(c,k)); if(h.z>=yomgir) return;
    vec2 yer=tushjoy(c,h); yosh=f*DAVR/.2; if(yosh>1.||tom(yer)>0.) return;
    w=vec3(yer.x,.012,yer.y); o=1.;
  }
  urug=fract(h.z*91.);
  vec4 m=viewMatrix*vec4(w,1.); float r=(.062+.05*urug)*o;
  m.xy+=position.xy*vec2(r*1.5,r*2.); m.z+=.05;
  a=(1.-smoothstep(9.,17.,-m.z))*smoothstep(.6,1.6,-m.z)*(o<1.?1.3:1.);
  gl_Position=projectionMatrix*m;
}`;
const tojFrag = `
varying vec2 q;
varying float yosh, a, urug;
varying vec3 rangi;
void main(){
  // Yetti tomchi parabola bo‘ylab uchadi, o‘rtada qisqa ustuncha.
  float s=0.;
  for(int i=0;i<7;i++){
    float g=float(i), x=(g-3.)/3.+.22*sin(g*7.+urug*40.), y=(1.1+.6*sin(g*4.3+urug*17.))*yosh*(1.35-yosh*1.25);
    vec2 d=(q-vec2(x*yosh*.85,y))*vec2(1.5,2.);
    s+=exp(-dot(d,d)*190.);
  }
  vec2 u=vec2(q.x*13.,(q.y-.3*yosh)*3.4);
  s+=exp(-dot(u,u))*.45*(1.-yosh)*smoothstep(0.,.12,q.y);
  gl_FragColor=vec4(rangi*a*s*(1.-yosh*yosh)*.95,0.);
}`;

const tor = (P, n) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; return g };
export const QOSHMA = { transparent: true, depthWrite: false, blending: T.NormalBlending, premultipliedAlpha: true, side: T.DoubleSide, fog: false, toneMapped: false };

export class Yomgir {
  constructor(u) {
    const p = this.profil = new T.DataTexture(new Float32Array(PROFIL * 8), PROFIL, 8, T.RedFormat, T.FloatType); this.turlar = new Map(); this.nurD = new T.Raycaster();
    this.u = Object.assign(u, { davrB: { value: 0 }, davrF: { value: 0 }, yomgir: { value: 0 }, mashJoy: { value: Array.from({ length: MASH }, () => new T.Vector4()) }, mashOl: { value: Array.from({ length: MASH }, () => new T.Vector4()) }, mashSon: { value: 0 }, profil: { value: p } });
    const um = { shamol: { value: new T.Vector3(SHAMOL[0], 0, SHAMOL[1]) }, kamTez: { value: new T.Vector3() }, ekran: { value: new T.Vector2() }, fara: { value: new T.Vector4() }, faraYon: { value: new T.Vector4() }, nurRang: { value: new T.Color() } };
    for (const k of ['davrB', 'davrF', 'yomgir', 'mashJoy', 'mashOl', 'mashSon', 'profil']) um[k] = this.u[k]; this.um = um;
    const mesh = (P, v, f) => { const m = new T.Mesh(tor(P, 1), new T.ShaderMaterial({ ...QOSHMA, uniforms: { ...um, bosh: { value: { x: 0, y: 0 } }, eni: { value: 1 } }, vertexShader: v, fragmentShader: f })); m.frustumCulled = false; m.layers.set(2); m.renderOrder = 4; return m };
    // Iz: y=0 pastki uchi, y=1 yuqori uchi.
    this.iz = mesh([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], izVert, izFrag); this.toj = mesh([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], tojVert, tojFrag); this.eski = new T.Vector3(); this.yon = new T.Vector3();
  }
  // Kuzov bo‘yicha tom chizig‘i: modeldan bir marta o‘lchanadi.
  _profil(o) {
    if (this.turlar.has(o.tur)) return this.turlar.get(o.tur); const q = this.turlar.size % 8, d = this.profil.image.data, G = o.uzoqM?.G, r = this.nurD, p = o.p, n = [];
    if (G) { o.g.updateMatrixWorld(true); const eski = []; G.traverse(m => { if (m.isMesh) eski.push(m) }); const j = new T.Vector3(), y = new T.Vector3(0, -1, 0);
      for (let i = 0; i < PROFIL; i++) { let t = 0; for (const z of [0, .3]) { j.set(p.mx + ((i + .5) / PROFIL - .5) * p.uzun, 4, z * p.en).applyMatrix4(o.g.matrixWorld); r.set(j, y); for (const h of r.intersectObjects(eski, false)) t = Math.max(t, h.point.y) } n.push(Math.min(2, t || .7)) } }
    for (let i = 0; i < PROFIL; i++) d[q * PROFIL + i] = n[i] ?? .9; this.profil.needsUpdate = true; this.turlar.set(o.tur, (q + .5) / 8); return (q + .5) / 8;
  }
  // Yomg‘ir ham, qor ham o‘qiydigan qiymatlar: ekran, kamera tezligi, kuzovlar va fara. S: Sahna, u yerda mashinalar bor.
  muhit(S, k, dt, past, w, h) {
    const u = this.u, m = this.um; m.ekran.value.set(w, h);
    // Kamera tezligi silliqlanadi, sakrash (qaytish, oldinga/orqaga qarash) tezlik deb olinmaydi.
    const q = this.yon.subVectors(k.position, this.eski), s = dt > 0 ? q.length() / dt : 0; this.eski.copy(k.position); if (s < 130) m.kamTez.value.lerp(q.multiplyScalar(dt > 0 ? 1 / dt : 0), 1 - Math.exp(-dt * 14));
    const M = [...S.mash.values()].filter(o => o.g.visible && o.p).map(o => ({ o, d: o.g.position.distanceToSquared(k.position) })).sort((a, b) => a.d - b.d).slice(0, past ? 2 : MASH); u.mashSon.value = M.length;
    M.forEach(({ o }, i) => { const a = o.g.rotation.y; u.mashJoy.value[i].set(o.g.position.x, o.g.position.z, Math.cos(a), Math.sin(a)); u.mashOl.value[i].set(o.p.mx, o.p.uzun / 2, o.p.en / 2 * .96, this._profil(o)) });
    const H = S.h; if (H) { const c = Math.cos(H.yaw), n = Math.sin(H.yaw), old = MASHOLD(S, H); m.fara.value.set(H.x + c * old, H.z - n * old, c, -n); m.faraYon.value.set(n, c, 1, 0) } else m.faraYon.value.z = 0;
  }
  // t: umumiy vaqt. markaz: kamera oldidagi soha.
  yangila(S, k, t, dt, miqdor, past, w, h) {
    const u = this.u, bor = miqdor > 0; this.iz.visible = this.toj.visible = bor; u.yomgir.value = miqdor; if (!bor) return;
    [u.davrB.value, u.davrF.value] = vaqtBol(t); this.muhit(S, k, dt, past, w, h);
    const y = k.getWorldDirection(this.yon), l = Math.hypot(y.x, y.z) || 1, r = 1 / l;
    for (const [M, n, qavat, old] of [[this.iz, past ? 56 : 96, past ? 1 : 2, .36], [this.toj, past ? 32 : 72, 1, .4]]) { const x = k.position.x + y.x * r * n * KATAK * old, z = k.position.z + y.z * r * n * KATAK * old, U = M.material.uniforms; U.bosh.value.x = Math.floor(x / KATAK) - n / 2; U.bosh.value.y = Math.floor(z / KATAK) - n / 2; U.eni.value = n; M.geometry.instanceCount = n * n * qavat }
  }
}
const MASHOLD = (S, h) => { const p = S.mash.get(h.id)?.p; return p ? p.uzun / 2 : 2 };
