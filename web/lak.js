import { detallar, material } from './detal.js';
import * as T from 'three';

// Trassa bir marta, mashinalarsiz olinadi. Filtrlangan xarita metallga,
// asl kub xarita esa lak va oynadagi mayda akslarga xizmat qiladi.
export function akslar(r, scene, joy, sky, size=256) {
  const hdr=r.extensions.has('EXT_color_buffer_float');
  const target=new T.WebGLCubeRenderTarget(size,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,
    minFilter:T.LinearMipmapLinearFilter
  });
  const camera=new T.CubeCamera(.12,1450,target);
  camera.layers.enable(1);
  camera.position.set(joy.x,1.35,joy.z);
  sky.position.copy(camera.position);
  camera.update(r,scene);
  return target.texture;
}

// Tomchi yo‘nalishlari R,G da, chetining kuchi B da. Normal xaritasi UV
// talab qilmaydi, proyeksiya kuzov bilan birga buriladi.
export function yomgir(){
  const n=512,data=new Uint8Array(n*n*4);
  let seed=23;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for (let i=0;i<data.length;i+=4) data.set([128,128,0,random()*255],i);
  for (let i=0;i<3680;i++) {
    const u=random()*n,v=random()*n,r=.48+Math.pow(random(),3)*2.9;
    for(let x=Math.floor(u-r);x<=u+r;x++) for(let y=Math.floor(v-r);y<=v+r;y++){
      const a=(x-u)/r,b=(y-v)/r,d=a*a+b*b;
      if(d>=1) continue;
      const j=4*((x+n)%n+((y+n)%n)*n);
      data[j]=128+126*a; data[j+1]=128+126*b; data[j+2]=255*(1-d*d);
    }
  }
  const tex=new T.DataTexture(data,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true; tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter; tex.anisotropy=4; tex.needsUpdate=true;
  return tex;
}

const sirt=`
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec2 uvRain=vec2(bodyP.x+bodyP.y*.54,bodyP.z+bodyP.y*.95);
  vec4 bead=texture2D(drops,uvRain*.94);
  bead.b*=rainAmount;
  vec3 bend=vec3(bead.x-.502,0.,bead.y-.502);
  vec3 R=reflect(-V,normalize(N+.54*bend*bead.b));
  float rim=pow(1.-abs(clamp(dot(N,V),-1.,1.)),4.);
  // Turli masofadagi osmon va bino akslarida parallaks.
  float height=clamp(R.y,0.,1.);
  vec3 parallax=vec3(sin(P.x*.079),0.,sin(P.z*.092))*.27;
  vec3 sampleDir=normalize(R+parallax*(1.-height));
  vec3 env=mix(textureCube(street,sampleDir,-.8).rgb,textureCube(cliff,sampleDir,-.6).rgb,valley);
  env=env/(1.+env*.44);
  float skyline=smoothstep(.006,.08,R.y)*(1.-smoothstep(.13,.49,R.y));
  env+=skyline*(.105+env)*vec3(1.75,1.92,2.15);
  // Uzun yorug‘lik manbalari yo‘l bo‘ylab lak ustida siljiydi.
  float illumination=0.;
  for(int j=0;j<4;j++) {
    vec3 lamp=lamps[j]-P;
    float inv=1./max(1.,dot(lamp,lamp));
    vec3 L=lamp*sqrt(inv);
    float shine=max(0.,dot(R,L));
    float pool=min(1.,inv*105.);
    illumination+=pool*max(0.,dot(L,N));
    env+=vec3(1.1,.82,.53)*pool*(3.*pow(shine,430.)+.35*pow(shine,34.));
  }
  float dropSpec=bead.b*max(0.,bead.g-.48);
  float ao=smoothstep(.06,.76,P.y);
`;

const metall=`
  vec3 coat=diffuseColor.rgb;
  float facing=smoothstep(-.46,.95,N.y);
  // Lak ostidagi metall zarralar: har biri o‘z burchagida yaltiraydi, uzoqda mayda bo‘lib yo‘qoladi, shuning uchun miltillamaydi.
  vec3 cell=bodyP*olchov*330.;// modellar har xil masshtabda, zarra esa hammasida bir xil
  float yaqinlik=1.-smoothstep(.7,2.1,length(fwidth(cell)));
  vec3 pr=fract(floor(cell)*vec3(.1031,.11369,.13787)); pr+=dot(pr,pr.yzx+19.19);
  vec3 tilt=fract((pr.xxy+pr.yzz)*pr.zyx)-.5;
  float zarra=yaqinlik*pow(max(0.,dot(normalize(N+tilt*.75),normalize(V+vec3(0.,.55,0.)))),22.);
  vec3 specular=max(outgoingLight-totalDiffuse,vec3(0.));
  // Yorqin joylarda lak akslarini yumshatib, pigmentni saqlaymiz.
  specular=specular/(1.+1.34*specular);
  float top=smoothstep(.55,1.,N.y);
  vec3 base=totalDiffuse*.87+coat*(.099+.17*facing-.068*top);
  base*=mix(.69,1.,ao);
  base*=.82+.11*skyline+.26*illumination-.17*valley;
  #ifdef MOTOR
    vec2 deck=vec2(bodyP.x+2.18,abs(bodyP.z));
    if (bodyP.y>.72 && deck.x<.5){
      vec2 mount=vec2(deck.x+.04,deck.y-.424);
      float shade=exp(-dot(mount*mount,vec2(49.,193.)));
      shade+=.69*exp(-35.*deck.x*deck.x)*(1.-smoothstep(.73,.96,deck.y));
      base*=1.-.48*min(1.,shade);
    }
  #endif
  base+=(coat*.3+.006)*zarra*(.35+.65*ao);
  // Lakning yuza qatlami: qirraga yaqin joyda aks tiniqlashadi, tepadan qaraganda bo‘yoq rangi ustun.
  float qatlam=.04+.96*pow(1.-clamp(dot(N,V),0.,1.),5.);
  vec3 spec=env*(.25+.3*rim+.6*qatlam+coat*.42)+specular*(.73-.28*valley);
  // Kunduzi osmon butun kuzovga yorug‘ aks beradi: tik qaraganda uni bo‘yoq rangiga bo‘yaymiz, aks holda rang oqarib ketadi.
  // Qora va to‘q bo‘yoqda pigment yo‘q, shuning uchun unda osmon aksi biroz kuchliroq qoladi: aks holda kuzov tekis dog‘ga aylanadi.
  spec*=mix(vec3(1.),mix(coat*.75+.035+.085*(1.-smoothstep(0.,.09,dot(coat,vec3(.3,.5,.2)))),vec3(.55),qatlam),kun);
  base*=1.+.16*kun;
  outgoingLight=base+spec*(.63+.37*ao)+dropSpec*(.23+env*.54);
`;

const oyna=`
  vec3 ichki=vec3(.009,.017,.023);
  #ifdef SALON
  {
    // Oyna ortidagi salon: o‘rindiqlar, rul va panel nur bilan topiladi, narigi oynadan esa tashqari ko‘rinadi. salon: o‘rindiq x, bel, tom, yarim kenglik (manfiy bo‘lsa orqa o‘rindiq yo‘q).
    vec3 bodyP=ichP; float yarim=abs(salon.w);
    vec3 D=normalize(bodyP-kozK),q1=(vec3(sign(D.x)*8.,D.y>0.?salon.z:salon.y-.12,sign(D.z)*yarim)-bodyP)/D;
    q1.x=((D.x>0.?salon.x+1.05:salon.x-1.25)-bodyP.x)/D.x;
    float tq=max(0.,min(q1.x,min(q1.y,q1.z)));
    vec3 chiq=bodyP+D*tq;
    float tashqi=smoothstep(salon.y+.02,salon.y+.07,chiq.y)*step(tq,q1.y-1e-4)*smoothstep(0.,.05,salon.z-.07-chiq.y);
    vec3 Dw=-V;
    ichki=mix(vec3(.013,.014,.017)+.03*max(0.,-D.y),textureCube(street,Dw,1.).rgb*vec3(.3,.34,.36)*mix(1.,.62,kun),tashqi);
    for(int k=0;k<2;k++){
      float x0=salon.x-float(k)*.78,t1=(x0-bodyP.x)/D.x; vec3 s1=bodyP+D*t1;
      if(t1>0.&&t1<tq+.05&&(k==0||salon.w>0.)){
        vec2 a=vec2(abs(s1.z)-yarim*.5,s1.y-salon.y);
        float bosh=length(max(abs(a-vec2(0.,(salon.z-salon.y)*.52))-vec2(.075,.045),0.))-.04, tana=length(max(abs(a+vec2(0.,.2))-vec2(.15,.27),0.))-.07;
        float d=min(bosh,tana),kk=1.-smoothstep(-.006,.008,d);
        ichki=mix(ichki,vec3(.014,.015,.018)*(1.+1.8*smoothstep(-.05,0.,d))*(.7+.7*kun),kk*(1.-.35*float(k)));
      }
    }
    float t2=(salon.x+.62-bodyP.x)/D.x; vec3 s2=bodyP+D*t2;
    if(t2>0.&&t2<tq+.05) ichki=mix(ichki,vec3(.012),1.-smoothstep(.012,.02,abs(length((s2.zy-vec2(-yarim*.5,salon.y+.02))*vec2(1.,1.08))-.175)));
    ichki*=.9-.75*pow(1.-clamp(abs(dot(N,V)),0.,1.),3.);
  }
  #endif
  vec3 glass=ichki+vec3(.52,.73,.83)*env*(.49+.48*rim)*mix(vec3(1.),vec3(.34,.27,.24),kun);
  #ifdef MOTOR
    // Orqa shisha ostidagi havo yo‘llari, metall qovurg‘alar va tirgaklar.
    if (bodyP.x<-.89 && abs(bodyP.z)<.54 && bodyP.y>.8) {
      vec2 p=vec2(bodyP.x+1.47,abs(bodyP.z))-.072*V.y*vec2(.8,0.);
      float slot=smoothstep(.097,.107,p.y)*(1.-smoothstep(.33,.35,p.y));
      float fin=smoothstep(.53,.96,cos(p.x*81.));
      float brace=1.-smoothstep(.012,.022,abs(p.y-abs(p.x)*.91));
      vec3 engine=mix(vec3(.016,.02,.025),vec3(.108,.053,.025)+fin*.18,slot);
      engine=mix(engine,vec3(.112,.126,.142),brace);
      glass=glass*.92+engine*.29;
    }
  #endif
  #ifdef COMBINED_GLASS
    // Jiguli oynalari va ramkalari kuzov detallari bilan bitta to‘rda.
    float windowMask=smoothstep(.94,1.01,P.y)*(1.-smoothstep(.02,.038,diffuseColor.g));
    outgoingLight=mix(outgoingLight,glass+dropSpec*.54,windowMask);
  #else
    outgoingLight=glass+dropSpec*.54;
  #endif
`;

export function lak(m,world,glass=false,motor=false){
  const salon=m.userData.salon; m.customProgramCacheKey=()=>String(glass)+motor+!!salon;
  m.onBeforeCompile=s=>{
    s.uniforms.street={value:world.aks};
    s.uniforms.cliff={value:world.qoya};
    s.uniforms.valley=world.dara;
    s.uniforms.rainAmount=world.nam; s.uniforms.kun=world.kun;
    s.uniforms.lamps={value:world.lamps};
    s.uniforms.drops={value:world.tomchi};
    if(salon) { s.uniforms.salon={value:salon}; s.uniforms.salonM={value:m.userData.salonM??new T.Matrix4()} }
    const S=salon?'#define SALON\nvarying vec3 kozK,ichP;\n':'';
    s.vertexShader=S+(salon?'uniform mat4 salonM;\n':'')+'varying vec3 bodyP; varying float olchov;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbodyP=position; olchov=length(modelMatrix[0].xyz);'+(salon?' ichP=(salonM*vec4(position,1.)).xyz; kozK=(salonM*inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;':''));
    s.fragmentShader=S+(salon?'uniform vec4 salon;\n':'')+'varying vec3 bodyP; varying float olchov; uniform sampler2D drops; uniform samplerCube street,cliff; uniform vec3 lamps[4]; uniform float valley,rainAmount,kun;\n'
      +(motor?'#define MOTOR\n':'')+(glass==='combined'?'#define COMBINED_GLASS\n':'')+s.fragmentShader.replace('#include <opaque_fragment>',
        sirt+(glass?oyna:metall)+'\n#include <opaque_fragment>');
  };
  return m;
}

// Karbon, panjara va plastmassa: kunduzi yotiq qora yuza osmonni oynadek qaytarib oppoq bo‘lib qolmasin.
export function xira(m,world){
  const eski=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'xira'+eski.toString();
  m.onBeforeCompile=(s,r)=>{
    eski.call(m,s,r); s.uniforms.kun=world.kun;
    s.fragmentShader='uniform float kun;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight-=totalSpecular*kun*.86*(1.-smoothstep(.01,.12,dot(diffuseColor.rgb,vec3(.3,.5,.2))));\n#include <opaque_fragment>');
  };
  return m;
}

export function boyash(src,world,motor){
  const m=new T.MeshPhysicalMaterial();
  T.MeshStandardMaterial.prototype.copy.call(m,src);
  m.defines={STANDARD:'',PHYSICAL:''};
  m.metalness=.51; m.roughness=.29;
  m.envMapIntensity=.52; m.clearcoat=.83; m.clearcoatRoughness=.17;
  return lak(m,world,false,motor);
}

// Tormoz supporti rulga ergashadi, g‘ildirak bilan aylanmaydi.
function support(q,tur){
  const geo=q.geometry,{position,color}=geo.attributes;
  if (!color || !geo.index || !['bmw','italia','chiron'].includes(tur)) return;
  // Bu modellarda support disk bilan bir to‘rda. Markazdagi rangli
  // emblema aylanishi uchun faqat chetdagi qizil / sariq uchlarni ajratamiz.
  const {array}=geo.index,bar=[],rim=[];
  const fixed=i=>Math.abs(position.getX(i))>.1 && color.getX(i)>.07 && color.getX(i)>3*color.getZ(i);
  for(let i=0;i<array.length;i+=3){
    const a=array[i],b=array[i+1],c=array[i+2];
    (fixed(a)&&fixed(b)&&fixed(c)?bar:rim).push(a,b,c);
  }
  if(!bar.length) return;
  const part=new T.BufferGeometry();
  for (const [name,attr] of Object.entries(geo.attributes)) part.setAttribute(name,attr);
  part.setIndex(bar);
  q.geometry=geo.clone().setIndex(rim);
  q.add(new T.Mesh(part,new T.MeshStandardMaterial({name:'support',vertexColors:true,
    metalness:.31,roughness:.34,envMap:q.material.envMap,
    emissive:tur==='italia'?0x704200:0x540903,emissiveIntensity:.57})));
}

export function disklar(o,envMap,tur) {
  const rim=new T.MeshStandardMaterial({
    vertexColors:true,metalness:.56,roughness:.32,envMap,envMapIntensity:2.32
  });
  rim.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float spoke=smoothstep(.013,.031,diffuseColor.g);
      diffuseColor.rgb*=mix(1.25,2.56,spoke);
      totalEmissiveRadiance+=min(diffuseColor.rgb*.173,vec3(.079));
    `);
  };
  o.traverse(q=>{
    if (!q.isMesh || q.material.name==='support') return;
    const m=q.material;
    if(m.emissive?.r>.8 && m.emissive.g<.08 && m.emissive.b<.08){
      q.material=new T.MeshStandardMaterial({name:'support',color:0xdc381b,metalness:.33,
        roughness:.33,envMap,emissive:0x691704,emissiveIntensity:.43});
    } else if(m.vertexColors && m.metalness>=.3 && m.metalness<=.4) {
      support(q,tur);
      q.material=rim;
    }
  });
}

// Detallar GLB ning mahalliy o‘qlarida quriladi va kuzovga biriktiriladi.
export function orqa(envMap) {
  const {add,box,geometry}=detallar();
  const carbon=[0x252b31,.39,.31,.26], satin=[0x6c7176,.75,.27,.26];
  const chrome=[0xcdc7b8,.82,.21,.26], black=[0x090c10,.12,.58,.05];
  const brake=[0xff1e09,.12,.21,1.96];
  // Markazda biroz pastroq, chetlari ko‘tarilgan qanot.
  const path=new T.Shape([[-.158,.017],[-.155,.045],[-.107,.031],
    [.076,.004],[.144,-.019],[.129,-.03],[-.125,-.009]].map(a=>new T.Vector2(...a)));
  const lip=new T.ExtrudeGeometry(path,{depth:1.87,steps:32,bevelSize:.005,bevelThickness:.005,bevelSegments:2});
  lip.translate(-2.268,.949,-.935);
  const p=lip.attributes.position;
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i);
    p.setXYZ(i,p.getX(i)+z*z*.148,p.getY(i)+z*z*.057,z);
  }
  lip.computeVertexNormals();
  add(lip,0,0,0,carbon);
  box(-2.432,.978,0,.012,.013,.41,brake);
  for(const t of [-1,1]){
    box(-2.22,.873,t*.424,.107,.176,.038,carbon,-.33);
    box(-2.259,.828,t*.42,.211,.028,.082,carbon,.109);
    box(-2.147,.998,t*.933,.284,.058,.017,carbon,-.184);
    // Shamollatish teshiklari va plastinalar.
    box(-1.44,.95,t*.551,.567,.022,.094,black,.292);
    for(let i=0;i<9;i++) box(-1.687+i*.061,.894+i*.018,t*.55,.039,.012,.097,carbon,.55);
    const tunnel=new T.BoxGeometry(.093,.116,.636).rotateY(t*.24);
    add(tunnel,-2.168,.192,t*.515,black);
    const lower=new T.BoxGeometry(.527,.028,.636).rotateY(t*.24);
    add(lower,-2.14,.125,t*.515,carbon);
    const rail=new T.BoxGeometry(.033,.023,.654).rotateY(t*.24);
    add(rail,-2.387,.134,t*.515,carbon);
    for(const [z,x] of [[.252,-2.262],[.42,-2.223],[.645,-2.169],[.79,-2.134]]){
      box(x,.209,t*z,.414,.164,.025,carbon,.073);
      box(x-.201,.19,t*z,.013,.121,.021,carbon,.073);
    }
    // Qizigan po‘lat egzozning ikki gardishi.
    for(const [r,x,m] of [[.054,-2.511,chrome],[.046,-2.512,satin]]){
      add(new T.TorusGeometry(r,.006,6,12).rotateY(Math.PI/2).scale(1,.84,1.46),
        x,.294,t*.089,m);
    }
    add(new T.CylinderGeometry(.048,.048,.022,16).rotateZ(Math.PI/2).scale(1,.88,1.48),
      -2.492,.294,t*.089,black);
    // Orqa panjara qirralari.
    for(let i=0;i<3;i++) {
      const l=new T.BoxGeometry(.021,.009,.337).rotateY(t*.215);
      add(l,-2.364,.477+i*.053,.669*t,carbon);
    }
  }
  return new T.Mesh(geometry(),material(envMap));
}
