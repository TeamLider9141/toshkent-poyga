import * as T from 'three';
import { ZONALAR, ASOSIY_ZONA } from '/umumiy/zonalar.js';
import { Yomgir, YOMGIR, MASH } from './yomgir.js';
import { Qor } from './qor.js';

// 30 xil to‘lqin. Butun sonli chastotalar tekstura chetida uzilmaydi.
// R — balandlik, G va B — sirt qiyaligi. Faqat bir marta hisoblanadi.
function spektr() {
  const n=256, h=new Float32Array(n*n), d=new Uint8Array(n*n*4);
  const sinus=Float32Array.from({length:n},(_,i)=>Math.sin(i*Math.PI*2/n));
  for (let j=0;j<30;j++) {
    const f=2*1.15**j, a=j*2.4, kx=Math.round(f*Math.cos(a)), kz=Math.round(f*Math.sin(a));
    const kuch=1/Math.pow(f,.72);
    for (let y=0;y<n;y++) for(let x=0;x<n;x++)
      h[y*n+x]+=kuch*sinus[(kx*x+kz*y+j*37)&255];
  }
  const bal=(x,y)=>h[(y&255)*n+(x&255)];
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=(x+n*y)*4;
    d[i]=T.MathUtils.clamp(128+bal(x,y)*72,0,255);
    d[i+1]=128+86*(bal(x+1,y)-bal(x-1,y));
    d[i+2]=128+86*(bal(x,y+1)-bal(x,y-1));
    d[i+3]=255;
  }
  const t=new T.DataTexture(d,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=t.needsUpdate=true;
  return t;
}
function shovqin() {
  let seed=425;
  const data=Uint8Array.from({length:32**3},()=>((seed=seed*16807%2147483647)>>15)&255);
  const t=new T.Data3DTexture(data,32,32,32);
  t.format=T.RedFormat; t.minFilter=t.magFilter=T.LinearFilter;
  t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping; t.needsUpdate=true;
  return t;
}
const vert=`
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const umumiy=`
varying vec2 v;
uniform sampler2D rasm, chuqur;
uniform mat4 inverseVP, vp;
uniform vec3 eye;
uniform float vaqt;
vec3 world(vec2 uv,float d){
  vec4 p=inverseVP*vec4(uv*2.-1.,d*2.-1.,1.);
  return p.xyz/p.w;
}
`;

// Past aniqlikda hajm bo‘ylab nur yuritish. Yo‘l yaqinida ikkita past bulut.
const havo=umumiy+`
uniform highp sampler3D noiseTex;
uniform vec3 sun,car;
uniform vec2 axis;
uniform float steam, nam, bulut;
uniform vec3 bulutQora, bulutOq;
uniform sampler2D bright;
float noise3(vec3 p){return texture(noiseTex,p).r;}
float zichlik(vec3 p) {
  vec3 q=p*vec3(.002,.0036,.002)+vec3(vaqt*.003,0.,vaqt*.001);
  return noise3(q)*.56+noise3(q*2.18)*.28+noise3(q*5.21)*.16;
}
void main(){
  float depth=texture2D(chuqur,v).x;
  vec3 endPos=world(v,min(.999975,depth)), dir=normalize(endPos-eye);
  float farD=min(length(endPos-eye),520.);
  vec3 sum=vec3(0.); float transmit=1.;
  float jitter=.4+.25*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec3 center=eye.x<0.?vec3(-311.,6.,129.):vec3(261.,7.,139.);
  if(nam>.3 && distance(center,eye)<185.){
    float start=max(0.,distance(center,eye)-57.);
    for(int j=0;j<12;j++){
      float t=start+(float(j)+jitter)*7.;
      if(t>farD) break;
      vec3 p=eye+t*dir;
      float mask=1.-smoothstep(.25,1.,length((p-center)/vec3(58.,18.,50.)));
      float alpha=mask*smoothstep(.31,.75,zichlik(p))*.07;
      sum+=transmit*alpha*mix(vec3(.21,.29,.34),vec3(.64,.56,.48),clamp(p.y/12.,0.,1.));
      transmit*=1.-alpha;
    }
  }
  if(dir.y>.038 && farD>32.){
    float start=32./dir.y;
    float stride=min(23.,7./dir.y);
    for(int j=0;j<13;j++) {
      float t=start+(float(j)+jitter)*stride;
      if (t>farD || transmit<.03) break;
      vec3 p=eye+t*dir;
      float n=zichlik(p);
      float layer=smoothstep(31.,62.,p.y)*(1.-smoothstep(79.,123.,p.y));
      float alpha=layer*smoothstep(.38,.75,n)*mix(.13,.29,nam)*bulut;
      vec3 col=mix(bulutQora,bulutOq,smoothstep(.42,.66,n)*.65+.3*layer);
      sum+=transmit*alpha*col;
      transmit*=1.-alpha;
    }
  }
  if (steam>.01) {
    float fog=0.;
    float begin=max(0.,distance(eye,car)-6.);
    for(int j=0;j<12;j++) {
      float t=begin+(float(j)+jitter)*.66;
      if(t>farD) break;
      vec3 p=eye+dir*t-car;
      float x=dot(p.xz,axis);
      float r=length(vec2(dot(p.xz,vec2(axis.y,-axis.x)),p.y));
      float cone=1.45-x*.32;
      float mask=smoothstep(-5.5,-2.,x)*(1.-smoothstep(.2,2.8,x));
      fog+=mask*(1.-smoothstep(.15,.65,abs(r-cone)))*noise3(p*.19+vec3(vaqt*.8))*steam*.125;
    }
    sum+=vec3(.27,.45,.72)*fog;
    transmit*=1.-min(.4,fog);
  }
  // Mavjud chuqurlik xaritasi quyosh oldidagi to‘siqlarni belgilaydi.
  if(sun.z>0.){
    vec2 stepUV=(sun.xy-v)*.055;
    float glow=0.;
    for(int i=0;i<14;i++){
      vec2 uv=v+stepUV*(float(i)+jitter);
      float sky=step(.99999,texture2D(chuqur,uv).r);
      glow+=sky*exp(-16.*length(uv-sun.xy));
    }
    sum+=vec3(1.,.59,.24)*glow*.032*sun.z;
  }
  // Gorizontal yorqin chiziqlar.
  vec3 flare=vec3(0.);
  for(int i=-15;i<=15;i++){
    float f=float(i)/15.;
    flare+=texture2D(bright,v+vec2(f*.105,0.)).rgb*(1.-abs(f));
  }
  sum+=flare*vec3(.018,.026,.04);
  gl_FragColor=vec4(sum,transmit);
}`;

const porlash=umumiy+`
void main() {
  vec3 sum=vec3(0.);
  for (int i=-4;i<=4;i++){
    vec3 src=texture2D(rasm,v+vec2(float(i)*.001,0.)).rgb;
    float lum=max(src.r,max(src.g,src.b));
    sum+=min(src,vec3(3.))*smoothstep(1.46,3.,lum);
  }
  gl_FragColor=vec4(sum/9.,1.);
}`;

const rang=umumiy+YOMGIR+`
uniform sampler2D tuman, suv,oyna;
uniform bool arzon;
uniform float namchil;
uniform vec4 buz[3];
uniform float buzK[3];
uniform int buzN;
vec2 hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.xx+p3.yz)*p3.zy);
}
uniform vec4 mashJoy[${MASH}], mashOl[${MASH}];
uniform int mashSon;
uniform float nam;
uniform vec3 nurRang;
// Eng yaqin to‘rt katakdagi tomchilarning halqasi: har biri o‘z tomchisi tekkan lahzada boshlanadi.
vec2 halqa(vec2 p){
  vec2 s=vec2(0.);
  ivec2 b=ivec2(floor(p/KATAK-.5));
  for(int i=0;i<4;i++){
    ivec2 c=b+ivec2(i&1,i>>1); int k;
    float t=navbat(c,k); if(t>.9) continue;
    vec3 h=butun(ivec3(c,k)); if(h.z>=yomgir) continue;
    vec2 o=p-tushjoy(c,h); float d=length(o), r=.012+t*(.15+.05*fract(h.z*37.));
    s+=o/max(d,.004)*exp(-abs(d-r)*mix(90.,42.,t))*cos((d-r)*170.)*(1.-t)*(1.-t);
  }
  return s;
}
bool ustida(vec2 p){
  for(int i=0;i<min(mashSon,1);i++){
    vec2 d=p-mashJoy[i].xy, q=vec2(d.x*mashJoy[i].z-d.y*mashJoy[i].w-mashOl[i].x,d.x*mashJoy[i].w+d.y*mashJoy[i].z);
    if(all(lessThan(abs(q),mashOl[i].yz))) return true;
  }
  return false;
}
// Uzoq yomg‘ir pardasi: yo‘nalishga bog‘langan, kamera burilsa ekranga yopishib qolmaydi. m: masofa.
float parda(float burch,float y,float m,float son,float urug){
  vec2 q=vec2(burch*son+y*9.,(y*m+vaqt*9.2)/3.4);
  vec2 rnd=hash(vec2(mod(floor(q.x),son)+urug,mod(floor(q.y+17.*fract(floor(mod(q.x,son))*.618)),512.)));
  q.y+=17.*fract(floor(mod(q.x,son))*.618);
  float x=abs(fract(q.x)-.2-.6*rnd.x), yy=fract(q.y);
  return (1.-smoothstep(.0,.13,x))*smoothstep(0.,.05,yy)*(1.-smoothstep(.05,.24,yy))*step(rnd.y,.25+.6*yomgir);
}
vec4 aks(vec3 p,vec3 r) {
  // Qaytgan nur ekrandagi sirtni kesganda besh marta oraliqni toraytiramiz.
  float t=.24,last=0.;
  vec4 start=vp*vec4(p,1.),stepP=vp*vec4(r,0.);
  for(int i=0;i<16;i++){
    vec4 q=start+t*stepP;
    vec3 uv=q.xyz/q.w*.5+.5;
    if(q.w<=0. || any(greaterThan(abs(uv.xy-.5),vec2(.499)))) break;
    float d=texture2D(chuqur,uv.xy).r;
    if(uv.z>d+.000001) {
      for(int j=0;j<5;j++){
        float m=(last+t)*.5;
        q=start+m*stepP; uv=q.xyz/q.w*.5+.5;
        if(uv.z>texture2D(chuqur,uv.xy).r) t=m;
        else last=m;
      }
      // Yo‘lning o‘ziga urilgan nur aks emas: aks holda yerdagi yorug‘ izlar donador bo‘lib chiqardi.
      if(world(uv.xy,texture2D(chuqur,uv.xy).r).y<.06) return vec4(0.);
      float edge=1.-smoothstep(.39,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
      return vec4(texture2D(rasm,uv.xy).rgb,edge*(1.-smoothstep(60.,180.,t)));
    }
    last=t; t=t*1.32+.18;
  }
  return vec4(0.);
}
// Portlash to‘lqini tasvirni bukadi: nur shar qobig‘iga urinib o‘tgan joyda siljiydi.
vec2 bukish(){
  vec2 s=vec2(0.);
  if(buzN==0) return s;
  vec3 dir=normalize(world(v,.9)-eye);
  for(int i=0;i<buzN;i++){
    vec3 c=buz[i].xyz-eye; float t=dot(c,dir); if(t<0.) continue;
    float d=length(c-dir*t)-buz[i].w, w=.16*buz[i].w+.15;
    vec4 m=vp*vec4(buz[i].xyz,1.); vec2 o=v-(m.xy/m.w*.5+.5);
    s-=o/max(length(o),.02)*exp(-d*d/(w*w))*buzK[i];
  }
  return s*.022;
}
void main() {
  vec2 uv0=clamp(v+bukish(),.001,.999);
  vec3 col=texture2D(rasm,uv0).rgb;
  vec3 p=world(uv0,texture2D(chuqur,uv0).r);
  vec3 delta=p-eye;
  float dist=length(delta);
  if(namchil>0. && abs(p.y)<.085 && dist<120.) {
    // Biroz nam yo‘l: quyuqroq dog‘lar va qiyalab qaraganda osmon yorug‘i. Ko‘lmak ham, aks ham yo‘q.
    float dog=smoothstep(.42,.7,texture2D(suv,p.xz/23.).r*.55+texture2D(suv,p.zx/71.).r*.45);
    dog*=namchil*(1.-smoothstep(.018,.05,abs(p.y)))*(1.-smoothstep(.2,.5,max(col.r,max(col.g,col.b))))*(1.-smoothstep(60.,120.,dist));
    col=mix(col*(1.-1.5*dog),nurRang*.55,dog*1.6*pow(1.-max(0.,-delta.y/dist),6.));
  } else if(nam>.01 && abs(p.y)<.085 && dist<79.) {
    vec3 w=texture2D(suv,p.xz/19.).rgb;
    vec2 ripple=texture2D(suv,p.zx*.43+vec2(vaqt*.013,0.)).gb-.5;
    vec2 grain=hash(floor(p.xz*182.))-.5;
    vec2 splash=yomgir>0.&&dist<18.&&!ustida(p.xz)?halqa(p.xz)*(1.-smoothstep(11.,18.,dist)):vec2(0.);
    vec2 slope=(w.gb-.5)*.063+ripple*.085+grain*.014+splash*.17;
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    vec3 ray=normalize(delta);
    vec4 ref=(arzon || dist>28.) ? vec4(0.) : aks(p,reflect(ray,normal));
    vec2 uv=vec2(uv0.x,1.-uv0.y)+vec2(.19,.82)*slope;
    vec3 planar=texture2D(oyna,clamp(uv,.001,.999)).rgb;
    vec3 city=mix(planar,ref.rgb,ref.a*.4*(1.-smoothstep(19.,28.,dist)));
    float wet=.17+.57*smoothstep(.22,.74,w.r);
    float mask=1.-smoothstep(.018,.084,abs(p.y));
    mask*=1.-smoothstep(.12,.64,max(col.r,max(col.g,col.b)))*.88;
    float fresnel=.34+.66*pow(1.-max(0.,-ray.y),2.);
    float k=mask*wet*fresnel*(1.-smoothstep(17.,79.,dist));
    k*=nam;
    col=col*(1.-.45*k)+city*k*.97;
    // Halqa qirrasi osmon yorug‘ini ushlaydi, aks tushmagan joyda ham ko‘rinadi.
    col+=nurRang*(.085*length(splash)+.2*max(0.,dot(splash,normalize(delta.xz))))*nam;
  }
  vec4 air=texture2D(tuman,uv0);
  col=col*air.a+air.rgb;
  if(yomgir>0.){
    float y=delta.y/length(delta.xz);
    // Faqat uzoq joylarda va ufq atrofida: qolganini haqiqiy tomchilar to‘ldiradi.
    if(dist>24. && y>-.12 && y<.9){
      float burch=atan(delta.z,delta.x)/6.2831853, drops=parda(burch,y,24.,900.,3.);
      if(!arzon && dist>42.) drops+=parda(burch,y,42.,1300.,57.)*.7;
      col+=nurRang*drops*.085*(1.-smoothstep(.3,.9,y));
    }
  }
  col*=1.-.45*smoothstep(.18,.78,length(uv0-.5));
  col=pow(max(col,vec3(0.)),vec3(1.08,1.075,1.06));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class ObHavo {
  constructor(r) {
    this.r=r;
    this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.frame=new T.WebGLRenderTarget(1,1,{
      type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:2,
    });
    this.mirror=new T.PerspectiveCamera();
    this.mirror.matrixAutoUpdate=false;
    this.zona=null;
    this.flip=new T.Matrix4().makeScale(1,-1,1);
    this.water=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
    this.light=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
    this.air=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
    const u=this.u={};
    const fields={rasm:this.frame.texture,chuqur:this.frame.depthTexture,tuman:this.air.texture,bright:this.light.texture,
      oyna:this.water.texture,arzon:false,noiseTex:shovqin(),suv:spektr(),vaqt:0,steam:0,axis:new T.Vector2(),eye:new T.Vector3(),
      car:new T.Vector3(),sun:new T.Vector3(),vp:new T.Matrix4(),inverseVP:new T.Matrix4(),nam:0,bulut:1,namchil:0,buz:[new T.Vector4(),new T.Vector4(),new T.Vector4()],buzK:[0,0,0],buzN:0,
      bulutQora:new T.Color(),bulutOq:new T.Color(),nurRang:new T.Color()};
    for (const k in fields) u[k]={value:fields[k]};
    this.yomgir=new Yomgir(u);
    u.nurRang=this.yomgir.um.nurRang;
    this.qor=new Qor(this.yomgir.um);
    const geom=new T.PlaneGeometry(2,2);
    const ekran=(frag,toneMapped)=>new T.Mesh(geom,new T.ShaderMaterial({
      depthTest:false, depthWrite:false, uniforms:u,vertexShader:vert,fragmentShader:frag,toneMapped
    }));
    this.glow=ekran(porlash,false);
    this.sky=ekran(havo,false);
    this.out=ekran(rang,true);
    this.size=new T.Vector2();
  }
  // Zona almashsa ranglar bir marta qayta hisoblanadi. Bulut osmon rangidan olinadi.
  havoQoy(z) {
    this.zona=z;
    const u=this.u,c=z.osmon,orta=new T.Color(c.orta),oq=new T.Color(c.past).multiplyScalar(.23).add(orta.clone().multiplyScalar(1.9));
    const kul=(oq.r+oq.g+oq.b)/3;
    u.nam.value=z.nam; u.namchil.value=z.namchil??0; u.bulut.value=z.bulut??1;
    u.bulutQora.value.copy(orta).multiplyScalar(.42);
    u.bulutOq.value.copy(oq).lerp(new T.Color(kul,kul,kul),.7*(1-z.nam));
    // Tomchi atrofdagi yorug‘likni sindiradi: osmon nuri qancha bo‘lsa, shuncha ko‘rinadi.
    u.nurRang.value.set(z.yorug.osmon).multiplyScalar(.36+.44*z.yorug.kuch);
  }
  chiz(s,k,t,h,past,S,dt=0) {
    const r=this.r,u=this.u,z=S?.zona??ZONALAR[ASOSIY_ZONA];
    if(z!==this.zona) this.havoQoy(z);
    if(!this.yomgir.iz.parent) s.add(this.yomgir.iz,this.yomgir.toj,...this.qor.mesh);
    u.arzon.value=!!past;
    r.getDrawingBufferSize(this.size);
    const f=Math.min(1,1800/this.size.x,1100/this.size.y);
    const w=Math.ceil(this.size.x*f),b=Math.ceil(this.size.y*f);
    const samples=past?0:2;
    if (this.frame.samples!==samples) {
      this.frame.dispose();
      this.frame.samples=samples;
    }
    this.frame.setSize(w,b);
    this.air.setSize(Math.ceil(w/(past?4:3)),Math.ceil(b/(past?4:3)));
    this.yomgir.yangila(S,k,t,dt,z.yomgir,past,w,b);
    if(z.qor && !z.yomgir) this.yomgir.muhit(S,k,dt,past,w,b);
    this.qor.yangila(k,t,z.qor??0,past);
    k.layers.enable(2);
    r.setRenderTarget(this.frame); r.render(s,k);
    k.layers.disable(2);
    if(z.nam>.01) this.aksOl(s,k,w,b,past);
    u.eye.value.copy(k.position);
    u.vp.value.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse);
    u.inverseVP.value.copy(u.vp.value).invert();
    const q=z.quyosh,sun=u.sun.value;
    if(q) sun.fromArray(q).normalize().multiplyScalar(600).add(k.position).project(k);
    sun.set(sun.x*.5+.5,sun.y*.5+.5,!q||sun.z>1?0:1-T.MathUtils.smoothstep(Math.abs(sun.x),.9,1.45));
    const B=S?.buzilish??[];
    u.buzN.value=past?0:Math.min(3,B.length);
    for(let i=0;i<u.buzN.value;i++) { const q=B[B.length-1-i]; u.buz.value[i].set(q.x,q.y,q.z,q.r); u.buzK.value[i]=q.k; }
    u.vaqt.value=t;
    u.steam.value=h?Math.max((h.nitro||0)*(q&&!z.nam?.2:1),z.nam*T.MathUtils.smoothstep(h.tez,39,69)) : 0;// quruq yo‘lda suv changi ko‘tarilmaydi
    if(h) {
      u.car.value.set(h.x,.74,h.z);
      u.axis.value.set(Math.cos(h.yaw),-Math.sin(h.yaw));
    }
    this.light.setSize(Math.ceil(w/6),Math.ceil(b/3));
    r.setRenderTarget(this.light); r.render(this.glow,this.cam);
    r.setRenderTarget(this.air); r.render(this.sky,this.cam);
    r.setRenderTarget(null); r.render(this.out,this.cam);
  }
  // Ekran tashqarisidagi osmon va chiroqlar uchun yarim o‘lchamli aks. Quruq zonada chizilmaydi.
  aksOl(s,k,w,b,past) {
    const r=this.r,mk=this.mirror;
    mk.near=k.near; mk.far=k.far;
    mk.matrix.copy(k.matrixWorld).premultiply(this.flip).multiply(this.flip);
    mk.matrixWorldNeedsUpdate=true;
    mk.projectionMatrix.copy(k.projectionMatrix);
    mk.projectionMatrix.elements[9]*=-1;
    mk.projectionMatrixInverse.copy(mk.projectionMatrix).invert();
    this.water.setSize(Math.ceil(w*(past ? .28:.42)),Math.ceil(b*(past ? .28:.42)));
    r.setRenderTarget(this.water); r.render(s,mk);
  }
}
