// Mashina effektlari. Masofalar metrda, +X oldinga, +Y yuqoriga.
import * as T from 'three';
import { SHAKLLAR } from './shakllar.js';

const clamp = T.MathUtils.clamp;
const smooth = T.MathUtils.smoothstep;
const lerp = T.MathUtils.lerp;
const juft = (x, y, z) => [[x, y, -z], [x, y, z]];
const joylar = {
  chiron: {
    stop: [-.78, -.59, -.39, -.19, 0, .19, .39, .59, .78].map(z => [-2.43 + .15 * z * z, .682, z]),
    quvur: [...juft(-2.415, .27, .459), ...juft(-2.415, .396, .459)],
  },
  aventador: {
    stop: [.5, .64, .78].flatMap(z => juft(-2.45 + .15 * z * z, .724, z)),
    quvur: juft(-2.512, .293, .096),
  },
  italia: {
    stop: juft(-2.285, .75, .806),
    quvur: [[-2.41, .262, 0], ...juft(-2.41, .262, .124)],
  },
  bmw: { stop: juft(-2.42, .77, .73), quvur: juft(-2.42, .224, .47) },
  jiguli: { stop: juft(-2.08, .643, .603), quvur: [[-2.106, .223, -.46]] },
  batmobil: { stop: juft(-2.83, .692, .75), quvur: [[-2.84, .52, 0]] },
};
for (const [tur, q] of Object.entries(SHAKLLAR)) joylar[tur] = { stop: q.stop.flatMap(a => juft(...a)), quvur: q.quvur.flatMap(a => a[2] && !q.birQuvur ? juft(...a) : [a]) };

// Bir marta yaratiladigan, chetlari tutashuvchi shovqin. Ikki qatlam
// har xil tezlikda siljiydi, shuning uchun tutun shakli tarqalib o‘zgaradi.
export function shovqin() {
  const n = 128, a = new Uint8Array(n*n);
  let seed = 513;
  const grid = Float32Array.from(a, () => (seed = seed * 16807 % 2147483647) / 2147483647);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let sum = 0;
    for (let k = 4, w = .47; k <= n; k *= 2, w *= .56) {
      const i = x*k/n, j = y*k/n, u = Math.floor(i), v = Math.floor(j);
      const fx = smooth(i-u, 0, 1), fy = smooth(j-v, 0, 1);
      const row = r => lerp(grid[(r%k)*k+u], grid[(r%k)*k+(u+1)%k], fx);
      sum += lerp(row(v), row(v+1), fy)*w;
    }
    a[y*n+x] = Math.min(255, sum*255);
  }
  const tex = new T.DataTexture(a,n,n,T.RedFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const bulutVert = `
attribute vec4 joy;
attribute vec4 holat;
varying vec2 v;
varying vec4 q;
varying float height;
void main(){
  vec4 center = viewMatrix * vec4(joy.xyz,1.);
  v = position.xy * 2.;
  vec2 d = position.xy * joy.w * vec2(1.25,1.02);
  center.xy += d;
  q = holat;
  height = joy.y+d.y;
  q.x *= smoothstep(.85,3.8,-center.z);
  gl_Position = projectionMatrix * center;
}`;

const bulutFrag = `
uniform sampler2D noiseMap;
varying vec2 v;
varying vec4 q;
varying float height;
void main(){
  float r2 = dot(v,v);
  if(r2>1.) discard;
  float angle = q.z + (q.w<-5. ? 0. : q.y*q.w);
  vec2 p = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v;
  vec2 off = vec2(q.z*.73,q.z*.21);
  float a = texture2D(noiseMap,p*.49+off+vec2(0.,q.y*.23)).r;
  float b = texture2D(noiseMap,p*.94-off-vec2(.15*q.y,a*.27)).r;
  float density = smoothstep(.12,.88,a*.66+b*.34);
  float edge = 1.-smoothstep(.02,.65+.33*density,r2);
  vec3 shade = mix(vec3(.36,.37,.46),vec3(.86,.84,.83),clamp(.54+.25*v.y+.42*(a-.5),0.,1.));
  if (q.w<-5.) shade = mix(vec3(.66,.72,.8),vec3(.95,.97,1.),clamp(.6+.3*v.y+.3*(a-.5),0.,1.));// qor kukuni
  if (q.w>5.) {
    vec3 hot=q.w>15.?vec3(.055,.52,2.6):vec3(2.8,.28,.023);
    shade=mix(hot,vec3(3.2,2.8,2.),(1.-q.y)*density);
  }
  gl_FragColor = vec4(shade,q.x*edge*(.26+1.21*density)*smoothstep(-.08,.13,height));
}`;

// Barcha mashinalarning tutuni bitta chizish chaqirig‘ida.
export class Tutun {
  constructor(scene) {
    const n = 256, g = new T.InstancedBufferGeometry();
    const plane = new T.PlaneGeometry(1,1);
    g.setIndex(plane.index);
    g.setAttribute('position',plane.attributes.position);
    for (const key of ['joy','holat']) {
      g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage));
    }
    const mat = new T.ShaderMaterial({
      uniforms: { noiseMap: {value: shovqin()} }, transparent:true, depthWrite:false,
      vertexShader:bulutVert, fragmentShader:bulutFrag,
    });
    this.mesh = new T.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    scene.add(this.mesh);
    this.pool = Array.from({length:n},()=>({}));
    this.tozala();
  }

  tozala() {
    this.n = 0;
    this.next = 0;
    this.mesh.visible = false;
  }

  chiqar(x,y,z,vx,vz,k,gaz=false) {
    const i = this.n < this.pool.length ? this.n++ : this.next++ % this.pool.length;
    const p = this.pool[i], t = Math.random();
    p.x=x; p.y=y; p.z=z;
    p.vx=vx+(Math.random()-.5)*1.1; p.vz=vz+(Math.random()-.5)*1.1;
    p.vy = gaz ? .25+t*.28 : .59+t*.63;
    p.life = 0;
    p.max = gaz ? .32+.26*t : .78+.66*t+.24*k;
    p.size = gaz ? .19 : .49+.33*t;
    p.growth = gaz ? .8 : 1.72+t*1.4;
    p.opacity = gaz ? .21*k : .61*k;
    p.angle = 6.28*Math.random();
    p.rotation = 2.4*(Math.random()-.5);
    if (gaz===2||gaz===3) {
      p.max=.085+t*.07; p.growth=.12; p.size=.124; p.opacity=k;
      p.vy=.31+t*.77; p.rotation=gaz===2?9:18;
    }
    if (gaz===4) {
      p.max=.24+t*.22; p.growth=.94; p.size=.29; p.opacity=.135*k;
      p.vy=.46+t*1.27;
    }
    if (gaz===5) {
      p.max=.36+t*.4; p.growth=1.9; p.size=.34; p.opacity=.13*k;
      p.vy=.35+t*.8; p.rotation=-9;
    }
  }

  chiz(dt) {
    if (!this.n) return;
    const g = this.mesh.geometry, {joy,holat} = g.attributes;
    const drag = Math.exp(-dt*2.9);
    for (let i=0; i<this.n;) {
      const p = this.pool[i];
      p.life += dt;
      if (p.life >= p.max) {
        this.pool[i] = this.pool[--this.n];
        this.pool[this.n] = p;
        continue;
      }
      const f = p.life/p.max;
      p.x += p.vx*dt; p.z += p.vz*dt;
      p.vx *= drag; p.vz *= drag;
      p.y += p.vy*dt;
      joy.setXYZW(i,p.x,p.y,p.z,p.size+p.growth*(1-(1-f)**1.65));
      holat.setXYZW(i,p.opacity*(1-f)**1.65*smooth(f,0,.064),f,p.angle,p.rotation);
      i++;
    }
    g.instanceCount = this.n;
    this.mesh.visible = this.n>0;
    joy.needsUpdate = holat.needsUpdate = true;
  }
}

// Chiroq, egzoz va asfaltdagi akslar bir geometriyada.
// 0 — stop, 1 — stop aksi, 2 — quvur ichi, 3 — alanga, 4 — alanga aksi.
function yoritish(tur, p) {
  const {stop,quvur} = joylar[tur];
  const pos=[],uv=[],idx=[],kind=[],phase=[];
  let seed=0;
  function quad(type,x,y,z,w,h,axis='yz') {
    const first=pos.length/3;
    for (const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
      const u=a*w*.5,v=b*h*.5;
      if (axis==='xz') pos.push(x+u,y,z+v);
      if (axis==='yz') pos.push(x,y+v,z+u);
      if (axis==='xy') pos.push(x+u,y+v,z);
      uv.push(a,b); kind.push(type); phase.push(seed);
    }
    idx.push(first,first+1,first+2,first+2,first+1,first+3);
  }
  for (const [x,y,z] of stop) quad(0,x-.036,y,z,tur==='italia' ? .85 : .66,.52);
  for (const t of [-1,1]) quad(1,-p.uzun/2-.51,.053,t*p.en*.318,3.65,1.91,'xz');
  for (const [x,y,z] of quvur) {
    seed+=2.39;
    quad(2,x-.03,y,z,.31,.31);
    quad(3,x-.32,y,z,.64,.205,'xy');
    quad(3,x-.32,y,z,.64,.205,'xz');
  }
  quad(4,-p.uzun/2-.42,.052,0,1.86,1.74,'xz');
  const g=new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('phase',new T.Float32BufferAttribute(phase,1));
  g.setAttribute('kind',new T.Float32BufferAttribute(kind,1));
  const mat=new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
    uniforms:{nitro:{value:0},brake:{value:0},fire:{value:0},clock:{value:0},tilt:{value:new T.Matrix3()}},
    vertexShader:`
      attribute float kind, phase;
      uniform mat3 tilt;
      uniform float nitro;
      varying float typeId, seed;
      varying vec3 world;
      varying vec2 v;
      void main(){
        v=uv; typeId=kind; seed=phase;
        vec3 a=position;
        if(kind==3.) a.x-=nitro*(1.-uv.x)*.68;
        if(kind==0.||kind==2.||kind==3.) a=tilt*a;
        world=(modelMatrix*vec4(a,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float typeId, seed;
      varying vec3 world;
      uniform float brake, fire, clock, nitro;
      void main(){
        float d=dot(v,v);
        vec3 light;
        if(typeId<.5){
          float glow=exp(-6.*d)*.68+exp(-32.*d)*.5;
          light=vec3(1.,.075,.034)*glow*(.16+.62*brake);
        }else if(typeId<1.5){
          float pool=exp(-4.1*d)*.74+exp(-19.*v.y*v.y-2.8*v.x*v.x)*.26;
          pool*=.91+.25*v.x;
          light=vec3(.46,.036,.021)*pool*(.11+brake);
        }else if(typeId<2.5){
          light=fire*(vec3(1.,.25,.035)*exp(-5.*d)+vec3(.44,.57,1.)*exp(-23.*d));
        }else if(typeId<3.5){
          float t=(1.-v.x)*.5/(.81+.15*sin(clock*68.+seed)+.18*cos(seed));
          float j=sin(clock*108.+t*18.+seed)*.065+sin(clock*47.+t*31.-seed)*.045;
          float w=(.52+.14*sin(5.*t)+j)*(1.-smoothstep(.07,.97,t));
          float axis=abs(v.y+j*t)/max(.01,w);
          float flame=(1.-smoothstep(.05,.99,axis))*(1.-smoothstep(.04,.87,t));
          vec3 c=mix(vec3(.34,.44,1.),vec3(1.,.36,.046),smoothstep(.01,.43,t));
          light=fire*flame*(c+.54*exp(-10.*axis*axis))*.74;
        }else{
          light=vec3(.52,.17,.042)*fire*exp(-4.6*d);
        }
        if (typeId>1.5) light=mix(light,vec3(.07,.74,1.6)*length(light)*1.5,nitro);
        if(typeId==1. || typeId==4.){
          vec2 cell=floor(world.xz*39.);
          vec3 p=fract(cell.xyx*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          float grain=fract((p.x+p.y)*p.z);
          light*=(.58+.68*grain)*(1.-smoothstep(.69,1.,d));
        }
        gl_FragColor=vec4(light,1.);
      }`,
  });
  mat.forceSinglePass=true;
  const m=new T.Mesh(g,mat);
  m.position.x=p.mx;
  m.renderOrder=3;
  return m;
}

export class MashinaEffekti {
  constructor(o) {
    this.m = yoritish(o.tur,o.p);
    this.quvur = o.maxsus?juft(-2.52,.294,.096):joylar[o.tur].quvur;
    this.fireTime=this.sprayTime=0;
    this.sport = !['jiguli','batmobil','nexia','matiz','damas'].includes(o.tur);
    this.lights=[];
    // Har bir nusxa o‘z stop materialiga ega, raqiblarniki birga yonmaydi.
    o.yaqinM.og.traverse(q=>{
      const m=q.material;
      if (m?.emissive?.r>.8 && m.emissive.g<.08 && m.emissive.b<.08) {
        q.material=m.clone();
        this.lights.push(q.material);
      }
    });
    o.g.add(this.m);
    this.brake=this.flash=this.gaz=this.rpm=this.puff=this.prevSpeed=this.tire=0;
  }

  yop() {
    this.m.removeFromParent();
    this.m.geometry.dispose();
    this.m.material.dispose();
    for (const m of this.lights) m.dispose();
  }

  yangila(o,h,dt,scene,uz,past,M) {
    const v=Math.abs(h.tez), gaz=h.gaz||0, rpm=(h.ayl||0)/o.p.aylMax;
    const target=h.tormoz ? .6+.4*Number(h.tormoz) : h.qulf ? .68 : 0;
    this.brake=lerp(this.brake,target,1-Math.exp(-dt*(target?42:17)));
    for (const m of this.lights) m.emissiveIntensity=(1.38+this.brake*4.2)*(m.userData.kuch ?? 1);
    const shift=h.uz>this.gear && this.gaz>.64 && this.rpm>.76;
    const lift=gaz<.15 && this.gaz>.7 && this.rpm>.73;
    const launch=v>1 && v<5 && this.prevSpeed<=1 && gaz>.65;
    const near=h.oz||uz<1600;
    this.flash=Math.max(0,this.flash-dt);
    if (this.sport && near && h.tez>9 && (shift||lift)) this.flash=shift ? .146 : .1;
    const fire=Math.sin(Math.PI*clamp(this.flash/.16,0,1))*(.92+.08*Math.sin(scene.vaqt*129));
    const u=this.m.material.uniforms;
    this.m.visible=near && (h.oz || this.brake>.012||fire>0||h.nitro>0);
    if (this.m.visible) {
      u.brake.value=this.brake;
      u.nitro.value=h.nitro||0;
      u.fire.value=Math.max(fire,(h.nitro||0)*1.48);
      u.clock.value=scene.vaqt%60;
      M.og.updateMatrix();
      u.tilt.value.setFromMatrix4(M.og.matrix);
    }
    const c=Math.cos(h.yaw),s=Math.sin(h.yaw);
    if (near && !past && (fire>.1 || h.nitro)) {
      this.fireTime+=dt*67;
      const n=Math.min(4,Math.floor(this.fireTime));
      this.fireTime%=1;
      for(let j=0;j<n;j++) for(const [x,y,z] of this.quvur) {
        const d=x+o.p.mx-.07-Math.random()*.24;
        scene.tutun.chiqar(h.x+d*c+z*s,y,h.z-d*s+z*c,
          (h.vx||0)*.84-6*c,(h.vz||0)*.84+6*s,h.nitro||fire,h.nitro?3:2);
      }
    }
    const qor=scene.zona?.qor>0;
    if (scene.obHavo && (qor || scene.nam.value>.2) && v>11 && near && !past) {
      this.sprayTime+=dt*(scene.past?14:36);
      const n=Math.min(3,Math.floor(this.sprayTime));
      this.sprayTime%=1;
      for(let j=0;j<n;j++) for(const sign of [-1,1]) {
        const a=sign*o.p.iz*.54,d=-o.p.b-.56-v*dt*j/n;
        scene.tutun.chiqar(h.x+d*c+a*s,.12,h.z-d*s+a*c,
          (h.vx||0)*.41+s*sign*2.35,(h.vz||0)*.41+c*sign*2.35,smooth(v,9,45),qor?5:4);
      }
    }
    if (near && !past && (launch||shift||lift||(gaz>.32 && v<5 && rpm>.25))) {
      this.puff+=launch||shift||lift ? 1 : dt*10;
      if (this.puff>=1) {
        this.puff%=1;
        for (const [x,y,z] of this.quvur) {
          const d=o.p.mx+x, jet=2.1+rpm*3.4;
          scene.tutun.chiqar(h.x+d*c+z*s,y,h.z-d*s+z*c,
            (h.vx||0)*.58-jet*c,(h.vz||0)*.58+jet*s,launch?1:.55,true);
        }
      }
    }
    this.gear=h.uz; this.gaz=gaz; this.rpm=rpm; this.prevSpeed=v;
    if (!near) return;
    const slip=h.iz||0, speed=smooth(v,1.5,8);
    const skid=Math.max(slip,h.qulf?speed:0);
    const brakeHeat=h.tormoz && h.ax < -8 ? .16*smooth(v,11,27)*h.tormoz : 0;
    const torque=gaz>.83 && h.ax>4 ? .34*(1-smooth(v,3,12))*smooth(v,0,2) : 0;
    const k=Math.max(skid,brakeHeat,torque);
    if (k<.05) { this.tire=0; return }
    // Har ikki shinaga teng taqsimlash, past FPS da oraliqlarni to‘ldirish.
    this.tire+=dt*(11+Math.min(38,v)*.94+14*k)*(scene.past ? .56 : 1);
    const count=Math.min(5,Math.floor(this.tire));
    this.tire%=1;
    for(let i=0;i<count;i++) for (const sign of [-1,1]) {
      const t=dt*i/count, lateral=sign*o.p.iz*.5;
      const x=h.x-o.p.b*c+lateral*s-(h.vx||0)*t;
      const z=h.z+o.p.b*s+lateral*c-(h.vz||0)*t;
      const spread=sign*(.55+Math.random()*1.31);
      scene.tutun.chiqar(x,.135,z,(h.vx||0)*.21+s*spread,(h.vz||0)*.21+c*spread,k);
    }
  }
}


