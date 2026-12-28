import * as T from 'three';
import { nuqta, yaqin, DEVOR } from '../umumiy/yol.js';

const tekis=T.MathUtils.smoothstep;
export const tog=s=>Math.max(tekis(s,392,455)*(1-tekis(s,842,936)),tekis(s,1240,1340)*(1-tekis(s,1580,1690)));

function qir(x,z) {
  let h=0,w=1;
  for(let j=0;j<6;j++) {
    const ridge=1-Math.abs(.56*Math.sin(x+.48*Math.sin(z))+.44*Math.cos(z*.93));
    h+=w*ridge*ridge;
    const a=x*1.72-z*1.16;
    z=z*1.72+x*1.16; x=a; w*=.54;
  }
  return h;
}
function igna(tas) {
  const c=document.createElement('canvas'); c.width=256; c.height=512;
  const g=c.getContext('2d');
  function shox(x,y,l,angle,depth) {
    const u=x+l*Math.cos(angle),v=y+l*Math.sin(angle);
    g.strokeStyle=['#779078','#405c4f','#1b362b','#3c3327'][depth];
    g.lineWidth=depth*1.1+.87;
    g.beginPath(); g.moveTo(x,y); g.lineTo(u,v); g.stroke();
    if(!depth)return;
    const n=depth===1?8:6;
    for(let i=0;i<n;i++) {
      const k=(i+tas())/n;
      shox(x+(u-x)*k,y+(v-y)*k,l*(.27+tas()*.18)*(1.-k*.53),angle+(i%2?1:-1)*(.23+tas()*.91),depth-1);
    }
  }
  g.fillStyle='#493f36'; g.fillRect(125,31,6,470);
  for(let i=0;i<164;i++) {
    const y=11+tas()*412, len=(y*.185+14)*(.43+tas()*.77);
    const a=tas()*.69+.01;
    shox(128,y,len,i%2?a:Math.PI-a,3);
  }
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=1;
  const geo=new T.BufferGeometry(),pos=[],uv=[],ind=[];
  for(let j=0;j<3;j++) {
    const a=j*Math.PI/3,x=2.6*Math.cos(a),z=2.6*Math.sin(a),i=j*4;
    pos.push(-x,0,-z,x,0,z,-x,11,-z,x,11,z);
    uv.push(0,0,1,0,0,1,1,1);
    ind.push(i,i+1,i+2,i+2,i+1,i+3);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ind); geo.computeVertexNormals();
  return {geo,tex};
}

function tosh() {
  const d=new Uint8Array(256*256);
  for(let x=0;x<256;x++) for(let y=0;y<256;y++) {
    const a=x*Math.PI/128,b=y*Math.PI/128;
    const l=Math.sin(a*3+b*2)+Math.cos(a*6-b);
    const q=qir(3*Math.sin(a)+Math.cos(b),1.6*Math.cos(a)+Math.sin(2*b));
    const qatlam=Math.abs(Math.sin(b*7+q+1.4*l));
    d[x+y*256]=Math.min(255,86+q*51+qatlam*40+Math.random()*30);
  }
  const tex=new T.DataTexture(d,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter; tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=tex.needsUpdate=true;
  return tex;
}

export function masofada(material, dist, sodda=0) {
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 dp=instanceMatrix[3].xyz-cameraPosition;
      float dist2=dot(dp,dp);
      if(dist2>${dist*dist}. ${sodda?'|| (dist2>4900. && gl_VertexID>='+sodda+')':''}) gl_Position=vec4(2.,2.,2.,1.);
    `);
  };
  material.customProgramCacheKey=()=>dist+'-'+sodda;
}

export function vodiy(scene) {
  let seed=73;
  const tas=()=> (seed=seed*16807%2147483647)/2147483647;
  const pos=[],rang=[],ind=[],joy=[],uv=[],y={};
  for(const [bosh,oxir] of [[390,940],[1238,1692]]) for(const side of [-1,1]){
    const qadam=2.6, n=Math.ceil((oxir-bosh)/qadam),rows=15;
    for(let i=0;i<=n;i++) {
      const s=bosh+i*qadam, t=tog(s);
      for(let j=0;j<rows;j++) {
        const d=DEVOR+1.5+j*1.85;
        const {x,z}=nuqta(s,side*d);
        const r=qir(x*.037,z*.037);
        // Tor burilishda ichki devor yo‘lni kesib o‘tmasin.
        const dist=Math.abs(yaqin(x,z,-1,y).d);
        const h=-.25+t*tekis(dist,12,27)*(6+22*r)*tekis(j,0,8);
        const k=pos.length/3;
        pos.push(x,h,z); uv.push(s/14,h/8+j*.06);
        const g=.55+.15*r+.08*Math.sin(h*3+qir(x*.1,z*.1));
        const vein=.58+.21*Math.cos(h*1.7+r)+.13*Math.sin(6*r);
        rang.push(vein*g*.49,vein*g*.414,vein*g*.375);
        if(i&&j) {
          const a=k-rows-1;
          ind.push(a,a+1,k,k,k-1,a);
        }
        if (t>.35 && j>0 && j<9 && dist>14 && (j<=3 || j>=7) && tas()<(j<4 ? .27:.055))
          joy.push([x,h-1.16,z,.57+tas()*.87]);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rang,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ind); g.computeVertexNormals();
  const rock=tosh();
  const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:rock});
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb*=pow(texture2D(map,vMapUv).rrr, vec3(1.45));');
  };
  const cliff=new T.Mesh(g,stone);
  scene.add(cliff);
  const {geo,tex}=igna(tas);
  const pineMat=new T.MeshLambertMaterial({map:tex,alphaTest:.32,side:T.DoubleSide});
  const pines=new T.InstancedMesh(geo,pineMat,joy.length);
  // Uzoqdagi daraxtga bir kesim yetadi, tuman ortidagisi chizilmaydi.
  masofada(pineMat,145,4);
  const stems=new T.InstancedMesh(new T.CylinderGeometry(.11,.24,5,5).translate(0,2.5,0),new T.MeshLambertMaterial({color:0x523341}),joy.length);
  const o=new T.Object3D(),c=new T.Color();
  joy.forEach(([x,y,z,k],i)=>{
    o.position.set(x,y,z); o.scale.setScalar(k); o.rotation.y=tas()*6.28; o.updateMatrix();
    pines.setColorAt(i,c.setHSL(.28+tas()*.12,.17,.59+tas()*.34));
    pines.setMatrixAt(i,o.matrix); stems.setMatrixAt(i,o.matrix);
  });
  scene.add(stems,pines);
}

// Deraza ortidagi xonaga nur kiritib, devor, pol va shiftning kesishish joyini topamiz.
export function xonalar(mat) {
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 tile=vMapUv*8.;
      vec2 at=fract(tile);
      vec3 dir=normalize(-vViewPosition);
      vec3 tangent=normalize(dFdx(-vViewPosition)*dFdy(tile.y)-dFdy(-vViewPosition)*dFdx(tile.y));
      vec3 up=cross(normal,tangent);
      vec3 ray=vec3(dot(dir,tangent),dot(dir,up),max(.01,-dot(dir,normal)));
      vec3 ro=vec3(at-.5,-.5);
      vec3 wall=(.5*sign(ray)-ro)/(ray+vec3(.00001));
      float d=min(wall.x,min(wall.y,wall.z));
      vec3 hit=ro+ray*d;
      float lamp=smoothstep(.32,.48,hit.y)*(1.-smoothstep(.03,.21,abs(hit.x)));
      float curtain=step(.34,abs(hit.x))*step(.48,hit.z);
      float furniture=step(hit.y,-.1)*step(.21,hit.x)*step(.4,hit.z);
      float level=mix(.35,1.,step(.48,hit.z))+.32*hit.y;
      totalEmissiveRadiance*=level*(1.-curtain*.53)*(1.-furniture*.76)+lamp*1.3;
    `);
  };
  return mat;
}

// Trassadan ajratilgan parallel ko‘cha. Barcha mashinalar uchta instans guruhida.
export function qatnov(scene) {
  const n=20, o=new T.Object3D(), c=new T.Color();
  const yoL=new T.MeshStandardMaterial({color:0x292a43});
  for (const side of [-1,1]) {
    const m=new T.Mesh(new T.PlaneGeometry(423,6.8).rotateX(-Math.PI/2),yoL);
    m.position.set(25,-.06,side*21); scene.add(m);
  }
  const body=new T.InstancedMesh(new T.BoxGeometry(4,.62,1.75,4,1,1),new T.MeshStandardMaterial({metalness:.34,roughness:.48}),n);
  const roof=new T.InstancedMesh(new T.BoxGeometry(2.69,.59,1.55),new T.MeshStandardMaterial({color:0x161a2d,metalness:.44,roughness:.28}),n);
  const r=roof.geometry.attributes.position;
  for(let i=0;i<r.count;i++) if (r.getY(i)>0) {
    r.setX(i,r.getX(i)*.67);
    r.setZ(i,r.getZ(i)*.89);
  }
  roof.geometry.computeVertexNormals();
  const tires=new T.InstancedMesh(new T.CylinderGeometry(.335,.335,.22,9).rotateX(Math.PI/2),new T.MeshLambertMaterial({color:0x101118}),n*4);
  const lamps=new T.InstancedMesh(new T.BoxGeometry(.12,.15,.41),new T.MeshBasicMaterial(),n*4);
  for(let i=0;i<n;i++){
    body.setColorAt(i,c.setHSL(i*.28,.61,.43));
    for(let j=0;j<4;j++) lamps.setColorAt(i*4+j,j<2?c.setRGB(4,3,2):c.setRGB(2,.05,.02));
  }
  for(const m of [body,roof,lamps,tires]) {
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.boundingSphere=new T.Sphere(new T.Vector3(25,0,0),230);
    scene.add(m);
  }
  let last=-1;
  return t=>{
    if(t-last<.033)return;
    last=t;
    for(let i=0;i<n;i++) {
      const side=i%2?1:-1,dir=i%4<2?1:-1;
      const x=25+dir*((i*105.6+t*(12+i%4))%413-206),z=21*side+dir*1.54;
      o.position.set(x,.52,z); o.updateMatrix(); body.setMatrixAt(i,o.matrix);
      o.position.set(x-dir*.16,1.1,z); o.updateMatrix(); roof.setMatrixAt(i,o.matrix);
      for(let j=0;j<4;j++) {
        o.position.set(x+(j<2?1.31:-1.31),.27,z+(j%2 ? .82:-.82));
        o.updateMatrix(); tires.setMatrixAt(i*4+j,o.matrix);
        o.position.set(x+(j<2?2:-2)*dir,.68,z+(j%2 ? .56:-.56));
        o.updateMatrix(); lamps.setMatrixAt(i*4+j,o.matrix);
      }
    }
    body.instanceMatrix.needsUpdate=roof.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=tires.instanceMatrix.needsUpdate=true;
  };
}
