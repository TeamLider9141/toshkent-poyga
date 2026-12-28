import * as T from 'three';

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
uniform float steam;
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
  if(distance(center,eye)<185.){
    float start=max(0.,distance(center,eye)-57.);
    for(int j=0;j<12;j++){
      float t=start+(float(j)+jitter)*7.;
      if(t>farD) break;
      vec3 p=eye+t*dir;
      float mask=1.-smoothstep(.25,1.,length((p-center)/vec3(58.,18.,50.)));
      float alpha=mask*smoothstep(.31,.75,zichlik(p))*.23;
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
      float alpha=layer*smoothstep(.38,.75,n)*.29;
      vec3 col=mix(vec3(.026,.041,.055),vec3(.38,.305,.235),smoothstep(.42,.66,n)*.65+.3*layer);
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

const rang=umumiy+`
uniform sampler2D tuman, suv,oyna;
uniform float tez;
uniform bool arzon;
vec2 hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.xx+p3.yz)*p3.zy);
}
float rain(vec2 p,float freq,float speed){
  vec2 q=vec2(p.x+.042*p.y,p.y*.049)*freq;
  q.y+=vaqt*speed;
  vec2 rnd=hash(floor(q));
  vec2 d=fract(q)-rnd;
  float streak=1.-smoothstep(.0,.031,abs(d.x));
  return streak*(1.-smoothstep(.0,.21,abs(d.y)))*rnd.y;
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
      float edge=1.-smoothstep(.39,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
      return vec4(texture2D(rasm,uv.xy).rgb,edge*(1.-smoothstep(60.,180.,t)));
    }
    last=t; t=t*1.32+.18;
  }
  return vec4(0.);
}
void main() {
  vec3 col=texture2D(rasm,v).rgb;
  vec3 p=world(v,texture2D(chuqur,v).r);
  vec3 delta=p-eye;
  float dist=length(delta);
  if(abs(p.y)<.085 && dist<79.) {
    vec3 w=texture2D(suv,p.xz/19.).rgb;
    vec2 ripple=texture2D(suv,p.zx*.43+vec2(vaqt*.013,0.)).gb-.5;
    vec2 grain=hash(floor(p.xz*182.))-.5;
    vec2 cell=p.xz*4.4;
    vec2 seed=hash(floor(cell));
    float t=fract(vaqt*1.6+seed.x*11.);
    vec2 off=fract(cell)-seed;
    float ring=length(off)-t*.55;
    vec2 splash=off*exp(-abs(ring)*26.)*sin(ring*56.)*(1.-t);
    vec2 slope=(w.gb-.5)*.063+ripple*.085+grain*.014+splash*.19;
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    vec3 ray=normalize(delta);
    vec4 ref=(arzon || dist>28.) ? vec4(0.) : aks(p,reflect(ray,normal));
    vec2 uv=vec2(v.x,1.-v.y)+vec2(.19,.82)*slope;
    vec3 planar=texture2D(oyna,clamp(uv,.001,.999)).rgb;
    vec3 city=mix(planar,ref.rgb,ref.a*.4*(1.-smoothstep(19.,28.,dist)));
    float wet=.17+.57*smoothstep(.22,.74,w.r);
    float mask=1.-smoothstep(.018,.084,abs(p.y));
    mask*=1.-smoothstep(.12,.64,max(col.r,max(col.g,col.b)))*.88;
    float fresnel=.34+.66*pow(1.-max(0.,-ray.y),2.);
    float k=mask*wet*fresnel*(1.-smoothstep(17.,79.,dist));
    col=col*(1.-.45*k)+city*k*.97;
  }
  vec4 air=texture2D(tuman,v);
  col=col*air.a+air.rgb;
  float drops=rain(v,62.,2.9)+rain(v,103.,4.1)*.54+rain(v,152.,4.7)*.35;
  col+=vec3(.66,.79,.91)*drops*(.17+.04*tez);
  col*=1.-.45*smoothstep(.18,.78,length(v-.5));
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
    this.flip=new T.Matrix4().makeScale(1,-1,1);
    this.water=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
    this.light=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
    this.air=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
    const u=this.u={};
    const fields={rasm:this.frame.texture,chuqur:this.frame.depthTexture,tuman:this.air.texture,bright:this.light.texture,
      oyna:this.water.texture,tez:0,arzon:false,noiseTex:shovqin(),suv:spektr(),vaqt:0,steam:0,axis:new T.Vector2(),eye:new T.Vector3(),
      car:new T.Vector3(),sun:new T.Vector3(),vp:new T.Matrix4(),inverseVP:new T.Matrix4()};
    for (const k in fields) u[k]={value:fields[k]};
    const geom=new T.PlaneGeometry(2,2);
    const ekran=(frag,toneMapped)=>new T.Mesh(geom,new T.ShaderMaterial({
      depthTest:false, depthWrite:false, uniforms:u,vertexShader:vert,fragmentShader:frag,toneMapped
    }));
    this.glow=ekran(porlash,false);
    this.sky=ekran(havo,false);
    this.out=ekran(rang,true);
    this.size=new T.Vector2();
  }
  chiz(s,k,t,h,past) {
    const r=this.r,u=this.u;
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
    r.setRenderTarget(this.frame); r.render(s,k);
    // Ekran tashqarisidagi osmon va chiroqlar uchun yarim o‘lchamli aks.
    const mk=this.mirror;
    mk.near=k.near; mk.far=k.far;
    mk.matrix.copy(k.matrixWorld).premultiply(this.flip).multiply(this.flip);
    mk.matrixWorldNeedsUpdate=true;
    mk.projectionMatrix.copy(k.projectionMatrix);
    mk.projectionMatrix.elements[9]*=-1;
    mk.projectionMatrixInverse.copy(mk.projectionMatrix).invert();
    this.water.setSize(Math.ceil(w*(past ? .28:.42)),Math.ceil(b*(past ? .28:.42)));
    r.setRenderTarget(this.water); r.render(s,mk);
    u.tez.value=h?Math.min(1,Math.abs(h.tez)/60):0;
    u.eye.value.copy(k.position);
    u.vp.value.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse);
    u.inverseVP.value.copy(u.vp.value).invert();
    const sun=u.sun.value.set(.97,.112,.125).multiplyScalar(600).add(k.position).project(k);
    sun.set(sun.x*.5+.5,sun.y*.5+.5,sun.z>1?0:1-T.MathUtils.smoothstep(Math.abs(sun.x),.9,1.45));
    u.vaqt.value=t;
    u.steam.value=h?Math.max(h.nitro||0,T.MathUtils.smoothstep(h.tez,39,69)) : 0;
    if(h) {
      u.car.value.set(h.x,.74,h.z);
      u.axis.value.set(Math.cos(h.yaw),-Math.sin(h.yaw));
    }
    this.light.setSize(Math.ceil(w/6),Math.ceil(b/3));
    r.setRenderTarget(this.light); r.render(this.glow,this.cam);
    r.setRenderTarget(this.air); r.render(this.sky,this.cam);
    r.setRenderTarget(null); r.render(this.out,this.cam);
  }
}
