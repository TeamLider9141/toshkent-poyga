// Aslaha effektlari uchun umumiy chizish asboblari: zarralar, yerdagi izlar, chaqmoqlar, lentalar, sharlar.
// Hammasi oldindan yaratiladi. Otilganda faqat bir necha son yoziladi, harakatni videokarta o‘zi hisoblaydi:
// har zarraning tug‘ilgan vaqti bor, keyingi hayoti shu vaqtdan formula bilan chiqadi.
import * as T from 'three';

// Bitta aralashtirish usuli ham nur (alfa 0), ham tutun (alfa 1) uchun yetadi.
export const NUR = { transparent: true, depthWrite: false, blending: T.NormalBlending, premultipliedAlpha: true, side: T.DoubleSide, fog: false };
const OXIR = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb*=kanal;\n';
// dar: MSAA uchburchak chetida varying’ni chegaradan oshirib yuboradi, manfiy asosli pow esa NaN (qora nuqta) beradi.
const SHOVQIN = 'float dar(float a,float b){return pow(max(a,0.),b);}\nuniform sampler2D shov; uniform float vaqt, kanal;\nfloat sh(vec2 p){return texture2D(shov,p).r;}\n// Ingichka tolalar: shovqinning o‘rta chizig‘i bo‘ylab yuradigan elektr.\nfloat tola(vec2 p,float w){float a=sh(p)*.62+sh(p*2.3+.37)*.38;return w/(abs(a-.5)+w);}\n';
// Ikki uchi berilgan, kameraga qaragan tasma. en: yarim eni, m; kamida bir pikselga yaqin.
const TASMA = `
uniform float piksel;
vec4 tasma(vec3 A,vec3 B,vec2 q,float en,out float uz){
  vec3 a=(viewMatrix*vec4(A,1.)).xyz,b=(viewMatrix*vec4(B,1.)).xyz,m=mix(a,b,q.y);
  vec3 d=b-a, n=cross(d,m); float l=length(n); n=l>1e-5?n/l:vec3(1.,0.,0.);
  uz=-m.z; en=max(en,uz*piksel);
  return projectionMatrix*vec4(m+n*q.x*en,1.);
}`;
const kvadrat = n => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; return g };

// Aylanma ro‘yxat: eng eskisi o‘rniga yangisi yoziladi.
class Royxat {
  constructor(n, kalit, mat, qatlam) {
    this.n = n; this.i = 0; this.oxir = 0; const g = kvadrat(n); this.a = kalit.map(([k, s]) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a });
    this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false; if (qatlam) this.mesh.layers.set(qatlam); this.mesh.visible = false;
  }
  yoz(tug, umr, ...q) { const i = this.i = (this.i + 1) % this.n; q.forEach((v, j) => { this.a[j].array.set(v, i * this.a[j].itemSize) }); this.oxir = Math.max(this.oxir, tug + umr); this.yangi = true; return i }
  chiz(t) { this.mesh.visible = t < this.oxir; if (this.yangi) { for (const a of this.a) a.needsUpdate = true; this.yangi = false } }
  tozala() { for (const a of this.a) { a.array.fill(0); a.needsUpdate = true } this.oxir = 0; this.mesh.visible = false }
}

export const TUR = { nur: 0, uchqun: 1, tutun: 2, olov: 3, parcha: 4, plyus: 5, yulduz: 6, olti: 7 };
const zarraVert = TASMA + `
uniform float vaqt; uniform vec3 kamTez;
attribute vec4 a0,a1,a2,a3;
varying vec2 q; varying vec4 c; varying float f, urug, bal; flat varying float tur;
void main(){
  float y=vaqt-a0.w; f=y/max(a1.w,1e-4); tur=a3.w; q=position.xy; urug=fract(a0.w*7.13+float(gl_InstanceID)*.618); c=vec4(a3.rgb,1.);
  gl_Position=vec4(2.,2.,2.,1.); bal=1.; if(f<0.||f>=1.||a1.w<=0.) return;
  float k=max(a2.w,.001), e=exp(-k*y);
  vec3 p=a0.xyz+a1.xyz*(1.-e)/k; p.y-=.5*a2.z*y*y;
  float r=mix(a2.x,a2.y,1.-(1.-f)*(1.-f)), uz;
  if(tur==1.){
    vec3 v=a1.xyz*e; v.y-=a2.z*y; if(p.y<.05){ p.y=.05; v.y=0.; }
    // Iz kameraga nisbatan cho‘ziladi: birga uchayotgan uchqun nuqta bo‘lib ko‘rinadi.
    v=(v-kamTez)*.03; v*=min(1.,1.6/max(length(v),.01)); gl_Position=tasma(p,p-v-vec3(0.,.001,0.),vec2(q.x,q.y*.5+.5),r,uz); return;
  }
  if(tur==4.) p.y=max(p.y,.08);
  vec4 m=viewMatrix*vec4(p,1.);
  float b=urug*6.28+(tur==4.?y*14.*(urug-.5)*2.:tur==7.?y*7.*(urug-.5):tur==2.||tur==3.?y*(urug-.5)*2.:0.);
  if(tur==5.||tur==6.) b=0.;
  vec2 d=mat2(cos(b),sin(b),-sin(b),cos(b))*q;
  if(tur==7.) d.x*=cos(y*9.*(urug+.4));
  m.xy+=d*r; bal=p.y+d.y*r; if(tur==0.||tur==6.) bal=(p.y+d.y*r)/(r*1.6+.3); else if(tur>4.) bal=1.;
  c.a=smoothstep(.4,2.6,-m.z);
  gl_Position=projectionMatrix*m;
}`;
const zarraFrag = SHOVQIN + `
varying vec2 q; varying vec4 c; varying float f, urug, bal; flat varying float tur;
void main(){
  float d=dot(q,q), s=1.-f; vec3 k=c.rgb; float a=0., n=0.;
  if(tur==1.){ float e=1.-q.x*q.x; n=e*e*(.35+.65*(.5-.5*q.y))*min(1.,s*2.); k=mix(k,vec3(3.),e*e*e*s*.5); }
  else if(d>1.) discard;
  else if(tur<.5){ n=(1.-d); n*=n*s; n+=exp(-d*22.)*s*.6; }
  else if(tur<3.5){
    float g=sh(q*.31+urug+vec2(0.,f*.18))*.65+sh(q*.8-urug)*.35, w=smoothstep(1.,.15,d+(.55-g)*1.1);
    if(tur<2.5){ a=w*smoothstep(0.,.08,f)*s*s*.62; k*=.55+g*.9+q.y*.16; n=a; }
    else { float is=s*1.25-(1.-g)*.75; w*=smoothstep(.0,.28,is); k=mix(vec3(.05,.045,.05),mix(k,vec3(4.2,3.1,1.7),smoothstep(.35,.95,is)),smoothstep(.05,.42,is)); n=w; a=w*smoothstep(.2,.75,f)*.8; }
  }
  else if(tur<4.5){ float h=max(abs(q.x)*(1.1+urug),abs(q.y)*(1.9-urug)); h=max(h,(q.x*(urug-.3)+q.y)*1.2); if(h>.8) discard; a=min(1.,s*4.); n=a; k=mix(vec3(.025),c.rgb,smoothstep(.3,.7,sh(q*.35+urug))*s*s); }
  else if(tur<5.5){ vec2 u=abs(q); float h=min(max(u.x*3.1,u.y),max(u.y*3.1,u.x)); n=(1.-smoothstep(.72,.86,h))*min(1.,s*2.5)*smoothstep(0.,.1,f)+(1.-d)*(1.-d)*.22*s; }
  else if(tur<6.5){ vec2 u=abs(q); float b=exp(-u.y*26.)*(1.-u.x)+exp(-u.x*26.)*(1.-u.y)*.6; n=(b*b+exp(-d*13.)*1.4)*s*s*(1.-d); k=mix(k,vec3(4.),exp(-d*30.)); }
  else { vec2 u=abs(q); float h=max(u.x*.866+u.y*.5,u.y); if(h>.86) discard; n=(.25+smoothstep(.55,.8,h))*s; }
  float o=smoothstep(-.05,.35,bal)*(tur==1.?1.:c.a);
  gl_FragColor=vec4(k*n*o,a*o);${OXIR}}`;

export const IZ = { tolqin: 0, kuyik: 1, belgi: 2, nur: 3, chang: 4, puls: 5, tok: 6 };
const izVert = `
attribute vec4 b0,b1,b2; attribute vec2 b3;
uniform float vaqt;
varying vec2 q; varying vec3 c; varying float f, y, umr; flat varying float tur;
void main(){
  y=vaqt-b1.x; umr=b1.y; f=y/max(umr,1e-4); tur=b1.z; c=b2.rgb; q=position.xy;
  gl_Position=vec4(2.,2.,2.,1.); if(f<0.||f>=1.||umr<=0.) return;
  float r=mix(b0.z,b0.w,1.-pow(1.-f,tur==4.?3.:2.4)), a=b1.w;
  vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*q*r;
  gl_Position=projectionMatrix*viewMatrix*vec4(b0.x+d.x+b3.x*y,.055+.004*float(gl_InstanceID%7),b0.y+d.y+b3.y*y,1.);
}`;
const izFrag = SHOVQIN + `
varying vec2 q; varying vec3 c; varying float f, y, umr; flat varying float tur;
void main(){
  float r=length(q), s=1.-f, a=0., n=0.; vec3 k=c; if(r>1.) discard;
  // Yirik izlar ekranning yarmini qoplaydi: bo‘sh o‘rtasi darrov tashlanadi, oddiy nur esa shovqinsiz chiqadi.
  if(abs(tur-3.)<.5){ n=(1.-r)*(1.-r)*s; gl_FragColor=vec4(k*n,0.); }
  else {
  if((tur<.5||abs(tur-4.)<.5)&&r<.33) discard;
  float b=atan(q.y,q.x), g=sh(vec2(b*.477,r*.4-y*.25));
  if(tur<.5){ float e=.9-.1*g; n=(exp(-abs(r-e)*30.)*1.5+smoothstep(.35,.9,r)*smoothstep(1.,.86,r)*.3*(.4+g))*s*s; k=mix(k,vec3(3.),exp(-abs(r-e)*60.)*s*.6); }
  else if(tur<1.5){ float h=sh(q*.45+c.r)*.5+sh(q*1.4)*.5; float w=smoothstep(1.,.2,r+(h-.5)*.9); a=w*.78*min(1.,s*2.2); float is=max(0.,1.-y*1.3); n=w*is*is*smoothstep(.45,.75,h)*(1.-r)*3.; }
  else if(tur<2.5){
    float yo=1.-smoothstep(.0,.03,abs(r-.93)); float t=min(1.,f*1.15), ich=mix(.9,.12,t);
    float seg=step(.28,abs(fract(b/6.2832*3.+y*.9)-.5)*2.);
    n=yo*.9+seg*(1.-smoothstep(0.,.045,abs(r-.78)))*1.2+(1.-smoothstep(.0,.03,abs(r-ich)))*1.5;
    vec2 u=abs(q); n+=step(min(u.x,u.y),.018)*step(.5,r)*step(r,.72);
    n*=.55+.45*sin(y*46.); n+=(1.-r)*.35*t; n*=min(1.,s*9.);
  }
  else if(tur<4.5){ float w=smoothstep(.45,.85,r+(g-.5)*.3)*smoothstep(1.,.86,r+(g-.5)*.15); a=w*s*s*.55*(.35+g); n=a; }
  else if(tur<5.5){ n=(1.-smoothstep(0.,.05,abs(r-.94)))*s+smoothstep(.2,1.,r)*.14*s; }
  else {
    float o=min(1.,min(y*7.,(umr-y)*3.)); vec2 p=q*.36;
    float v=tola(p+vec2(floor(y*17.)*.37,y*.11),.012)*.9+tola(p*1.7-vec2(y*.2,floor(y*11.)*.23),.01)*.5;
    n=(v*(1.-smoothstep(.55,1.,r))+(1.-smoothstep(0.,.035,abs(r-.95)))*.9+(1.-r)*.2)*o; k=mix(k,vec3(2.6),clamp(v-.62,0.,1.));
  }
  gl_FragColor=vec4(k*n,a);
  }${OXIR}}`;

// Chaqmoq: A dan B gacha, sekundiga ~22 marta shakli o‘zgaradi, ikki shoxi bor.
const chaqVert = TASMA + `
uniform float vaqt;
attribute vec4 a0,a1,a2; attribute vec2 a3;
varying vec2 q; varying vec3 c; varying float f, urug, nis;
void main(){
  f=(vaqt-a0.w)/max(a1.w,1e-4); q=vec2(position.x,position.y*.5+.5); c=a2.rgb;
  gl_Position=vec4(2.,2.,2.,1.); if(f<0.||f>=1.||a1.w<=0.) return;
  urug=fract(float(gl_InstanceID)*.618+a0.w*3.1)*53.; float l=length(a1.xyz-a0.xyz), uz; nis=l/a2.w;
  vec3 s=vec3(a3.x,0.,a3.y)*(vaqt-a0.w); gl_Position=tasma(a0.xyz+s,a1.xyz+s,q,a2.w,uz);
}`;
const chaqFrag = SHOVQIN + `
varying vec2 q; varying vec3 c; varying float f, urug, nis;
float yol(float x,float u){return (sh(vec2(x*.04*nis+u,u*.37))-.5)*1.5+(sh(vec2(x*.14*nis-u,u*.71))-.5)*.55;}
void main(){
  float u=urug+floor(vaqt*22.)*.317, chet=min(1.,min(q.y,1.-q.y)*7.), p=yol(q.y,u)*chet, d=abs(q.x-p);
  float n=.018/(d+.012)*(1.1-smoothstep(.0,.9,d));
  for(int i=0;i<2;i++){ float b=.25+.32*float(i)+.2*fract(u*3.7+float(i)*.4), w=q.y-b, yo=i==0?1.:-1.;
    if(w>0.&&w<.34){ float e=abs(q.x-p-yo*w*1.7-(sh(vec2(q.y*.9+u,float(i)*.3))-.5)*1.5*w); n+=.007/(e+.01)*(1.-w/.34)*(1.-smoothstep(.0,.6,e)); } }
  float yon=(1.-smoothstep(.75,1.,abs(q.x)))*(1.-f)*(.55+.45*sin(vaqt*90.+urug));
  gl_FragColor=vec4(mix(c,vec3(3.6),smoothstep(.5,1.3,n))*n*yon,0.);${OXIR}}`;

// Snaryad ortidagi lenta: nuqtalar har kadr qayta yoziladi, faqat bir necha snaryad uchun.
const LEN = 20, LSON = 10;
class Lenta {
  constructor(mat) {
    const g = new T.BufferGeometry(), n = LEN * LSON * 2, I = []; for (const [k, s] of [['position', 3], ['d', 3], ['e', 4], ['c', 3]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage));
    for (let j = 0; j < LSON; j++) for (let i = 0; i < LEN - 1; i++) { const a = (j * LEN + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3) } g.setIndex(I);
    this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.l = Array.from({ length: LSON }, () => ({ bor: false, p: [] }));
  }
  ol(c, en, umr, qadam) { const l = this.l.find(q => !q.bor && !q.p.length) ?? this.l.find(q => !q.bor); if (!l) return null; Object.assign(l, { bor: true, c, en, umr, qadam }); l.p.length = 0; return l }
  qosh(l, x, y, z, t) { const o = l.p[1]; if (o && Math.hypot(x - o.x, y - o.y, z - o.z) < l.qadam) Object.assign(l.p[0], { x, y, z, t }); else { const q = l.p.length >= LEN ? l.p.pop() : {}; Object.assign(q, { x, y, z, t }); l.p.unshift(q) } }
  chiz(t) {
    const { position: P, d: D, e: E, c: C } = this.mesh.geometry.attributes; let bor = false;
    this.l.forEach((l, j) => {
      while (l.p.length && t - l.p.at(-1).t > l.umr) l.p.pop(); const n = l.p.length; if (n) bor = true;
      for (let i = 0; i < LEN; i++) { const q = l.p[Math.min(i, n - 1)], a = l.p[Math.max(0, Math.min(i, n - 1) - 1)], b = l.p[Math.min(i + 1, n - 1)]; for (let s = 0; s < 2; s++) { const v = (j * LEN + i) * 2 + s; if (!q) { P.setXYZ(v, 0, -9, 0); E.setXYZW(v, 0, 1, 0, 0); continue } P.setXYZ(v, q.x, q.y, q.z); D.setXYZ(v, a.x - b.x, a.y - b.y, a.z - b.z); E.setXYZW(v, s * 2 - 1, i >= n ? 1 : Math.min(1, (t - q.t) / l.umr), i >= n ? 0 : l.en, j); C.setXYZ(v, l.c.r, l.c.g, l.c.b) } }
    }); if (bor || this.mesh.visible) for (const a of [P, D, E, C]) a.needsUpdate = true; this.mesh.visible = bor;
  }
  tozala() { for (const l of this.l) { l.bor = false; l.p.length = 0 } this.mesh.visible = false }
}
const lenVert = `
uniform float piksel; attribute vec3 d, c; attribute vec4 e; varying vec2 q; varying vec3 k; varying float w;
void main(){ vec3 m=(viewMatrix*vec4(position,1.)).xyz, t=(viewMatrix*vec4(d,0.)).xyz, n=cross(t,m); float l=length(n); n=l>1e-5?n/l:vec3(0.);
  q=vec2(e.x,e.y); k=c; w=e.w; gl_Position=projectionMatrix*vec4(m+n*e.x*(e.z>0.?max(e.z*(1.-e.y*.75),-m.z*piksel):0.),1.); }`;
const lenFrag = SHOVQIN + `
varying vec2 q; varying vec3 k; varying float w;
void main(){ float s=1.-q.y, e=1.-q.x*q.x, g=sh(vec2(q.x*.22+w*.3,q.y*.8-vaqt*1.7)); float n=e*e*s*(.35+1.1*g)+dar(e,9.)*s*s*1.6; gl_FragColor=vec4(mix(k,vec3(3.2),dar(e,7.)*s*s*.8)*n,0.);${OXIR}}`;

// Sharlar uchun umumiy vertex: normal, qarash yo‘nalishi va mahalliy nuqta.
const SHAR = 'varying vec3 n,e,p;void main(){p=position;vec4 v=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-v.xyz);gl_Position=projectionMatrix*v;}';
const olovVert = 'uniform sampler2D shov;uniform float f,urug;varying vec3 n,e,p;varying float yaqin;void main(){p=position;float g=texture2D(shov,p.xy*.21+vec2(p.z*.17+urug,f*.2)).r;vec4 v=modelViewMatrix*vec4(position*(.72+.6*g),1.);n=normalize(normalMatrix*normal);e=normalize(-v.xyz);yaqin=smoothstep(2.,12.,length(v.xyz));gl_Position=projectionMatrix*v;}';
const olovFrag = SHOVQIN + `
uniform float f,urug;uniform vec3 c;varying vec3 n,e,p;varying float yaqin;
void main(){
  vec3 m=normalize(p); float g=sh(m.xy*.55+vec2(urug,m.z*.5-f*.5))*.55+sh(m.zy*1.3-vec2(f*.6,urug))*.3+sh(m.xz*2.6+urug)*.15, yuz=abs(dot(n,e));
  // Harorat: markazi oppoq, sovigan joyi teshilib tutunga aylanadi.
  float is=(1.-f)*1.25-smoothstep(.32,.68,1.-g)*.95+yuz*.18, o=smoothstep(.0,.16,is)*smoothstep(.12,.7,yuz)*yaqin;
  vec3 k=mix(vec3(.05,.035,.035),mix(c*.75,vec3(2.6,1.9,1.),smoothstep(.45,.95,is)),smoothstep(.04,.34,is));
  gl_FragColor=vec4(k*o,o*.7);${OXIR}}`;
const gumbazFrag = SHOVQIN + `
uniform float f,kuch;uniform vec3 c;varying vec3 n,e,p;
void main(){ if(p.y<-.02) discard; float r=1.-abs(dot(n,e)), s=1.-f, y=p.y, b=atan(p.z,p.x);
  float yaq=smoothstep(3.,11.,1./gl_FragCoord.w);// qobiq kameradan o‘tayotganda butun ekran oqarib ketmasin
  float v=tola(vec2(b*.32,y*.6-vaqt*.5),.014); if(gl_FrontFacing) v+=tola(vec2(b*.64+.3,y*1.1+vaqt*.35),.01)*.6;
  float a=(dar(r,3.)*1.7+v*.55*(.25+r)+exp(-max(y,0.)*9.)*.8)*(gl_FrontFacing?1.:.6); gl_FragColor=vec4(mix(c,vec3(3.),dar(r,8.)*.7+clamp(v-.8,0.,.6))*a*s*s*kuch*yaq,0.);${OXIR}}`;
const yadroFrag = SHOVQIN + `
uniform vec3 c;varying vec3 n,e,p;
void main(){ float r=abs(dot(n,e)), b=atan(p.z,p.x)*.318, w=p.y*.5; vec2 u=vec2(b+w*.8-vaqt*.9,w-vaqt*.35);
  float v=tola(u*vec2(1.,.55),.022)+tola(u*vec2(2.,.9)+vec2(vaqt*.4,.2),.016)*.7, g=sh(u*vec2(1.,.7));
  float yadro=dar(r,3.5); vec3 k=c*(.35+1.5*dar(1.-r,1.6))+c*v*1.5+vec3(3.4,2.6,3.)*yadro*(.55+g*.8)+vec3(2.4)*max(0.,v-1.05); gl_FragColor=vec4(k,.75);${OXIR}}`;

// Qalqon: ikosaedrning har uchi olti burchak markazi bo‘ladi, chegaralari barisentrik koordinatadan chiqadi.
function oltiShar() {
  const g = new T.IcosahedronGeometry(1, 5), P = g.attributes.position, n = P.count, B = new Float32Array(n * 3), I = new Float32Array(n * 3), u = i => { const v = Math.sin(Math.round(P.getX(i) * 40) * 12.99 + Math.round(P.getY(i) * 40) * 78.23 + Math.round(P.getZ(i) * 40) * 37.72) * 43758.55; return v - Math.floor(v) };
  for (let i = 0; i < n; i += 3) { const q = [u(i), u(i + 1), u(i + 2)]; for (let j = 0; j < 3; j++) { B[(i + j) * 3 + j] = 1; I.set(q, (i + j) * 3) } } g.setAttribute('b', new T.BufferAttribute(B, 3)); g.setAttribute('o', new T.BufferAttribute(I, 3)); return g;
}
const qalVert = `
attribute vec3 b,o;uniform float yig,sin_;varying vec3 n,e,p,B,O;
void main(){ p=position;B=b;O=o; float y=clamp(yig,0.,1.), s=1.+.22*sin(y*3.1416)*(1.-y)+sin_*.32; vec4 v=modelViewMatrix*vec4(position*s,1.);n=normalize(normalMatrix*normal);e=normalize(-v.xyz);gl_Position=projectionMatrix*v; }`;
const qalFrag = SHOVQIN + `
uniform float yig,sin_,ogoh;uniform vec3 c,ur;uniform float urT;varying vec3 n,e,p,B,O;
void main(){
  float kat=max(B.x,max(B.y,B.z)), kich=min(B.x,min(B.y,B.z)), orta=1.-kat-kich, id=B.x==kat?O.x:B.y==kat?O.y:O.z;
  float chet=1.-smoothstep(.0,.085,kat-orta), r=1.-abs(dot(n,e)), rim=dar(r,2.6);
  float ochil=smoothstep(id*.35,id*.35+.25,yig*1.2-(.5-p.y*.5)*.55); if(ochil<=0.||id<sin_*1.25-.12) discard;
  float oqim=dar(.5+.5*sin(p.x*5.+p.y*7.-vaqt*5.),6.), mil=smoothstep(.82,1.,fract(id*7.+vaqt*.45));
  float a=rim*.6+chet*(.11+.36*rim+.5*oqim*(.25+r))+mil*.06+.01;
  a+=(1.-smoothstep(0.,.3,yig-.85))*chet*.4;
  // Zarba tekkan nuqtadan qobiq bo‘ylab to‘lqin yoyiladi.
  float bz=acos(clamp(dot(normalize(p),ur),-1.,1.)), t=vaqt-urT; if(t<.75) a+=(exp(-abs(bz-t*4.2)*7.)*(1.-t/.75)*(.6+chet*2.4)+exp(-bz*3.5)*exp(-t*7.)*2.);
  a*=(gl_FrontFacing?1.:.4)*ochil*(1.-ogoh*(.5+.5*sin(vaqt*30.))*.7); vec3 k=mix(c,vec3(2.2),clamp(a-.7,0.,.6)); if(sin_>0.) k+=c*chet*1.6*(1.-sin_);
  gl_FragColor=vec4(k*a,a*.06);${OXIR}}`;

// Skaner: kuzov atrofida pastdan yuqoriga o‘tadigan halqa (Repair).
function halqaDevor() { const g = new T.CylinderGeometry(1, 1, 1, 56, 1, true).translate(0, .5, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = (Math.abs(x) ** 4 + Math.abs(z) ** 4) ** -.25; P.setX(i, x * k); P.setZ(i, z * k) } return g }
const skanFrag = SHOVQIN + `
uniform float f;uniform vec3 c,c2;varying vec3 n,e,p;
void main(){ float u=f*2., b=u<1.?u:2.-u; b=b*b*(3.-2.*b); float d=p.y-b, yo=u<1.?1.:-1., iz=smoothstep(.55,0.,-d*yo)*step(d*yo,0.);
  float a=atan(p.z,p.x)*7.64, set=max(step(.93,fract(a)),step(.9,fract(p.y*9.))); float n0=exp(-abs(d)*42.)*2.2+iz*(.12+.5*set)+exp(-abs(d)*9.)*.25;
  gl_FragColor=vec4(mix(c,c2,b)*n0*smoothstep(0.,.06,f)*smoothstep(1.,.9,f),0.);${OXIR}}`;

// Magnit: kuzovdan chiqib yo‘lga kiradigan maydon chiziqlari. Birlik: x uzunlik, z yarim en, y metr.
function maydonShakl() {
  const P = [], D = [], E = [], I = [], S = 16, chiz = (f, id) => { const b = P.length / 3; for (let i = 0; i <= S; i++) { const u = i / S, p = f(u), q = f(Math.min(1, u + .02)), o = f(Math.max(0, u - .02)); for (const s of [-1, 1]) { P.push(...p); D.push(q[0] - o[0], q[1] - o[1], q[2] - o[2]); E.push(s, u, id) } if (i < S) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3) } } };
  let id = 0; for (const yon of [-1, 1]) for (let j = 0; j < 7; j++) { const x = (j / 6 - .5) * .86, k = 1 + .22 * Math.sin(j * 2.4); chiz(u => { const a = u * Math.PI * .97; return [x + (x * .16) * Math.sin(a), .04 + (.62 + .16 * k) * (1 + Math.cos(a)) * .5 * (1 + .55 * Math.sin(a)), yon * (.62 + 1.05 * k * Math.sin(a) + .5 * u)] }, id++) }
  for (const old of [-1, 1]) for (let j = -1; j <= 1; j++) chiz(u => { const a = u * Math.PI * .97; return [old * (.44 + .24 * Math.sin(a) + .07 * u), .04 + .62 * (1 + Math.cos(a)) * .5 * (1 + .5 * Math.sin(a)), j * (.45 + .25 * u)] }, id++);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('d', new T.Float32BufferAttribute(D, 3)); g.setAttribute('w', new T.Float32BufferAttribute(E, 3)); g.setIndex(I); return g;
}
const mayVert = 'attribute vec3 d,w;uniform float piksel;varying vec3 q;void main(){vec3 m=(modelViewMatrix*vec4(position,1.)).xyz,t=(modelViewMatrix*vec4(d,0.)).xyz,n=cross(t,m);float l=length(n);n=l>1e-6?n/l:vec3(0.);q=w;gl_Position=projectionMatrix*vec4(m+n*w.x*max(.075,-m.z*piksel*1.6),1.);}';
const mayFrag = SHOVQIN + `uniform float kuch;uniform vec3 c;varying vec3 q;void main(){float e=1.-q.x*q.x,p=dar(fract(q.y*1.5-vaqt*1.7+q.z*.37),5.),t=.6+.4*sin(vaqt*11.+q.z*2.);float n=(dar(e,8.)*.55+e*e*.12)*t+(dar(e,3.)*1.5)*p;n*=smoothstep(0.,.08,q.y)*smoothstep(1.,.93,q.y);gl_FragColor=vec4(mix(c,vec3(3.2,2.7,1.8),p*dar(e,4.)*.7)*n*kuch*(1.-step(kuch,fract(q.z*.618))),0.);${OXIR}}`;
const mayYerFrag = SHOVQIN + `uniform float kuch;uniform vec3 c;uniform vec2 olch;varying vec3 p;void main(){vec2 q=p.xz*2.*olch,b=abs(q)-olch*.52;float d=length(max(b,0.))+min(max(b.x,b.y),0.),n=dar(.5+.5*sin(d*9.+vaqt*9.),7.)*.8+exp(-max(d,0.)*3.)*.35;n*=smoothstep(-.35,.05,d)*(1.-smoothstep(.1,olch.y*.46,d))*(.6+.6*sh(q*.12+vaqt*.07));gl_FragColor=vec4(c*n*kuch,0.);${OXIR}}`;

// Chaqmoq quyuni (Shock maydoni): yerdan tepaga o‘ralib chiqadigan chaqmoq tasmalari. Mesh o‘z o‘qida aylanadi, zaryad esa tasma bo‘ylab yuqoriga yuradi.
function quyunShakl() {
  const P = [], D = [], E = [], I = [], S = 44, bal = 8.5, nuq = (u, k, id) => { const r = k * (1.15 + .75 * (1 - Math.min(1, u * 4)) ** 2 + 1.35 * u ** 1.4), a = id * 1.2566 + u * (k > .8 ? 8.4 : 11); return [r * Math.cos(a), .06 + bal * u, r * Math.sin(a)] };
  for (let id = 0; id < 8; id++) { const k = id < 5 ? 1 : .5, b = P.length / 3; for (let i = 0; i <= S; i++) { const u = i / S, p = nuq(u, k, id), q = nuq(u + .01, k, id), o = nuq(u - .01, k, id); for (const s of [-1, 1]) { P.push(...p); D.push(q[0] - o[0], q[1] - o[1], q[2] - o[2]); E.push(s, u, id) } if (i < S) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3) } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('d', new T.Float32BufferAttribute(D, 3)); g.setAttribute('w', new T.Float32BufferAttribute(E, 3)); g.setIndex(I); g.boundingSphere = new T.Sphere(new T.Vector3(0, 4, 0), 6); return g;
}
const quyVert = 'attribute vec3 d,w;uniform float piksel;varying vec3 q;varying float yaq;void main(){vec3 m=(modelViewMatrix*vec4(position,1.)).xyz,t=(modelViewMatrix*vec4(d,0.)).xyz,n=cross(t,m);float l=length(n);n=l>1e-6?n/l:vec3(0.);q=w;yaq=smoothstep(1.5,7.,-m.z);gl_Position=projectionMatrix*vec4(m+n*w.x*max(w.z<4.5?.46:.3,-m.z*piksel*3.),1.);}';
// yaq: kamera quyun ichidan o‘tganda tasmalar butun ekranni yopmasin. Alfa tasma ortini biroz to‘sadi: aks holda yorqin osmonda ko‘rinmay qoladi.
const quyFrag = SHOVQIN + `uniform float kuch;uniform vec3 c;varying vec3 q;varying float yaq;void main(){float u=floor(vaqt*20.+q.z*3.)*.317,p=(sh(vec2(q.y*1.3+u,q.z*.37))-.5)*1.5+(sh(vec2(q.y*4.7-u,q.z*.71))-.5)*.6,d=abs(q.x-p),chet=1.-smoothstep(.55,1.,abs(q.x));
  float n=(.05/(d+.03)+dar(1.-min(1.,d),3.)*.35)*chet,z=dar(fract(q.y*1.4-vaqt*2.1+q.z*.23),3.);n*=(.4+1.5*z)*(.75+.25*sin(vaqt*70.+q.z*9.))*smoothstep(0.,.03,q.y)*smoothstep(1.,.72,q.y);
  gl_FragColor=vec4(mix(c,vec3(3.4),smoothstep(.7,1.7,n))*n*kuch*yaq,min(.5,n*.7)*kuch*yaq);${OXIR}}`;

// Orqaga nitro: old bamper oldida siqilgan havo qalqoni.
const havoFrag = SHOVQIN + `uniform float kuch;uniform vec3 c;varying vec3 n,e,p;void main(){if(p.x<0.) discard;float r=1.-abs(dot(n,e)),a=atan(p.z,p.y),o=1.-p.x,t=sh(vec2(a*.95,o*.55-vaqt*1.6)),chiz=smoothstep(.55,.85,t)*smoothstep(0.,.25,o);float h=dar(.5+.5*sin(o*16.-vaqt*34.),5.)*.35;gl_FragColor=vec4(mix(c,vec3(2.4),chiz*.5)*(dar(r,2.)*.55+chiz*.75+h*(1.-o))*(1.-smoothstep(.45,1.,o))*kuch,0.);${OXIR}}`;
// Bolt o‘qi: uzun kapsula, boshi keskin, ichida oq o‘zak.
const oqVert = TASMA + 'varying vec2 q;void main(){vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,x=normalize((modelMatrix*vec4(1.,0.,0.,0.)).xyz);float uz;q=vec2(position.x,position.y*.5+.5);gl_Position=tasma(o-x*3.6,o+x*.5,q,.34,uz);}';
const oqFrag = SHOVQIN + `uniform vec3 c;varying vec2 q;void main(){float y=q.y,w=mix(.12,1.,dar(y,1.6))*smoothstep(1.,.9,y),d=abs(q.x)/max(w,.02),s=max(0.,1.-d),k=smoothstep(.62,.95,1.-abs(q.x)/max(w*.8,.02));float b=.6+.4*sin(y*34.+vaqt*70.);gl_FragColor=vec4((c*1.8*s*s*(.4+y)*b+vec3(4.2,3.6,4.6)*k*smoothstep(.15,.8,y)),0.);${OXIR}}`;

export class Nur {
  constructor(shov) {
    const u = this.u = { shov: { value: shov }, vaqt: { value: 0 }, kanal: { value: 1 }, piksel: { value: .001 }, kamTez: { value: new T.Vector3() } }, C = () => new T.Color();
    const M = this.M = (v, f, q = {}, o = {}) => new T.ShaderMaterial({ ...NUR, vertexShader: v, fragmentShader: f, uniforms: { ...u, ...Object.fromEntries(Object.entries(q).map(([k, x]) => [k, { value: x }])) }, ...o });
    this.zarra = new Royxat(1100, [['a0', 4], ['a1', 4], ['a2', 4], ['a3', 4]], M(zarraVert, zarraFrag), 1); this.iz = new Royxat(40, [['b0', 4], ['b1', 4], ['b2', 4], ['b3', 2]], M(izVert, izFrag, {}, { polygonOffset: true, polygonOffsetFactor: -3 }), 1);
    this.chaq = new Royxat(56, [['a0', 4], ['a1', 4], ['a2', 4], ['a3', 2]], M(chaqVert, chaqFrag)); this.lenta = new Lenta(M(lenVert, lenFrag)); this.iz.mesh.renderOrder = 1; this.zarra.mesh.renderOrder = 7; this.chaq.mesh.renderOrder = this.lenta.mesh.renderOrder = 6;
    const sh = new T.IcosahedronGeometry(1, 5), hovuz = (n, m, qat) => Array.from({ length: n }, () => { const q = new T.Mesh(sh, m()); q.visible = false; q.renderOrder = 5; if (qat) q.layers.set(1); return { m: q, t: 0, V: 0, R: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, id: null } });
    this.olov = hovuz(5, () => M(olovVert, olovFrag, { f: 0, urug: 0, c: C() })); this.gumbaz = hovuz(5, () => M(SHAR, gumbazFrag, { f: 0, kuch: 1, c: C() }), true); this.oi = this.gi = 0;
    this.yadroG = new T.IcosahedronGeometry(.6, 4); this.yadroM = M(SHAR, yadroFrag, { c: C() }, { side: T.FrontSide }); this.oqM = M(oqVert, oqFrag, { c: C() });
    const k = this.kvad = new T.BufferGeometry(); k.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); k.setIndex([0, 1, 2, 2, 1, 3]); k.boundingSphere = new T.Sphere(new T.Vector3(), 5);
    this.g = { quyun: quyunShakl(), qalqon: oltiShar(), skan: halqaDevor(), may: maydonShakl(), yer: new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), havo: sh };
    this.yasa = { quyun: () => M(quyVert, quyFrag, { kuch: 0, c: C() }), qalqon: () => M(qalVert, qalFrag, { yig: 0, sin_: 0, ogoh: 0, c: C(), ur: new T.Vector3(1, 0, 0), urT: -9 }), skan: () => M(SHAR, skanFrag, { f: 0, c: C(), c2: C() }), may: () => M(mayVert, mayFrag, { kuch: 0, c: C() }), yer: () => M(SHAR, mayYerFrag, { kuch: 0, c: C(), olch: new T.Vector2(1, 1) }), havo: () => M(SHAR, havoFrag, { kuch: 0, c: C() }) };
  }
  meshlar() { return [this.zarra.mesh, this.iz.mesh, this.chaq.mesh, this.lenta.mesh, ...this.olov.map(q => q.m), ...this.gumbaz.map(q => q.m)] }
  // tur: TUR; o0, o1: boshi va oxiridagi o‘lcham; og: tortish kuchi; ish: havo qarshiligi; kech: necha soniyadan keyin tug‘iladi.
  z(tur, x, y, z, vx, vy, vz, o0, o1, umr, c, k = 1, og = 0, ish = 0, kech = 0) { const t = this.u.vaqt.value + kech; this.zarra.yoz(t, umr, [x, y, z, t], [vx, vy, vz, umr], [o0, o1, og, ish], [c.r * k, c.g * k, c.b * k, tur]) }
  // Yerdagi iz. Qaytgan belgi bilan muddatidan oldin o‘chirish mumkin.
  y(tur, x, z, r0, r1, umr, c, k = 1, bur = 0, kech = 0, vx = 0, vz = 0) { const t = this.u.vaqt.value + kech; return { i: this.iz.yoz(t, umr, [x, z, r0, r1], [t, umr, tur, bur], [c.r * k, c.g * k, c.b * k, 0], [vx, vz]), t: Math.fround(t) } }
  yOch(b, so = .15) { const a = this.iz.a[1]; if (!b || a.getX(b.i) !== b.t) return; a.setY(b.i, Math.max(.01, Math.min(a.getY(b.i), this.u.vaqt.value - b.t + so))); a.needsUpdate = true }
  ch(a, b, en, umr, c, k = 1, kech = 0, vx = 0, vz = 0) { const t = this.u.vaqt.value + kech; this.chaq.yoz(t, umr, [...a, t], [...b, umr], [c.r * k, c.g * k, c.b * k, en], [vx, vz]) }
  // id berilsa shar shu mashina bilan birga yuradi.
  shar(tur, x, y, z, R, umr, c, k = 1, kech = 0, vx = 0, vz = 0, id = null) { const H = this[tur], q = H[tur === 'olov' ? this.oi = (this.oi + 1) % H.length : this.gi = (this.gi + 1) % H.length], u = q.m.material.uniforms; Object.assign(q, { t: this.u.vaqt.value + kech, V: umr, R, x, y, z, vx, vz, id }); u.c.value.copy(c).multiplyScalar(k); if (u.urug) u.urug.value = Math.random() * 9; q.m.rotation.y = Math.random() * 6 }
  yangila(t, piksel, joy) {
    this.u.vaqt.value = t; this.u.piksel.value = piksel; this.zarra.chiz(t); this.iz.chiz(t); this.chaq.chiz(t); this.lenta.chiz(t);
    for (const H of [this.olov, this.gumbaz]) for (const q of H) {
      const y = t - q.t, f = y / q.V, b = q.m.visible = q.V > 0 && f >= 0 && f < 1; if (!b) continue; const p = q.id != null && joy(q.id), o = H === this.olov, s = (1 - Math.exp(-2.2 * y)) / 2.2;
      if (p) q.m.position.set(p.x, q.y, p.z); else q.m.position.set(q.x + q.vx * s, q.y + (o ? f * q.R * .45 : 0), q.z + q.vz * s); q.m.scale.setScalar(q.R * (o ? .35 + .65 * (1 - (1 - f) ** 3) : .06 + .94 * (1 - (1 - f) ** 2.6))); q.m.material.uniforms.f.value = f;
    }
  }
  tozala() { this.zarra.tozala(); this.iz.tozala(); this.chaq.tozala(); this.lenta.tozala(); for (const q of [...this.olov, ...this.gumbaz]) { q.V = 0; q.m.visible = false } }
}
