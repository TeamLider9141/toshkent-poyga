import * as T from 'three';

// Bitta tur uchun bitta geometriya. Metall, bo‘yoq va indikatorlar uchun
// alohida chizuv o‘rniga xossalar uchlarda saqlanadi.
export function material(envMap) {
  const m=new T.MeshStandardMaterial({vertexColors:true,envMap,envMapIntensity:1.7});
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 finish; varying vec3 part,localPart;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npart=finish; localPart=position;');
    s.fragmentShader='varying vec3 part,localPart;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=part.x;
      roughnessFactor=part.y;
      vec2 grainUV=localPart.xy+vec2(.61,.73)*localPart.z;
      vec3 seed=fract(floor(grainUV.xyx*105.)*vec3(.1031,.103,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      float grain=fract((seed.x+seed.y)*seed.z)-.5;
      float damp=clamp((.31-length(fwidth(grainUV))*4.)*1.8,0.,1.);
      roughnessFactor=clamp(roughnessFactor+damp*grain*.23,.12,1.);
      diffuseColor.rgb*=1.+grain*damp*.36;
      #ifdef USE_INSTANCING
        diffuseColor.rgb*=.58+.59*smoothstep(-.62,.56,localPart.y);
      #endif
      totalEmissiveRadiance+=diffuseColor.rgb*part.z;
    `).replace('#include <opaque_fragment>',`
      vec3 view=normalize(vViewPosition);
      vec3 reflected=reflect(-view,normal);
      float stripe=exp(-24.*pow(abs(reflected.x+.38*reflected.y-.37),2.));
      float edge=pow(max(0.,1.-abs(dot(normal,view))),3.);
      float gloss=.046+part.x*.39;
      #ifndef USE_INSTANCING
        // Qoramtir karbon yaltiroqligi xrom kabi oq bo‘lib ketmasin.
        gloss*=smoothstep(.0,.21,diffuseColor.r);
      #endif
      outgoingLight+=gloss*vec3(.65,.82,1.)*(.44*stripe+edge);
      #include <opaque_fragment>
    `);
  };
  return m;
}

export function detallar() {
  const p=[],n=[],colors=[],finish=[],index=[];
  function add(g,x,y,z,mat){
    const j=p.length/3,c=new T.Color(mat[0]);
    g.translate(x,y,z);
    p.push(...g.attributes.position.array);
    n.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++){
      colors.push(c.r,c.g,c.b); finish.push(mat[1],mat[2],mat[3]);
      if(!g.index) index.push(j+i);
    }
    if(g.index) for(const i of g.index.array) index.push(j+i);
  }
  const box=(x,y,z,w,h,d,m,a=0)=>add(new T.BoxGeometry(w,h,d).rotateZ(a),x,y,z,m);
  const drum=(x,y,z,r,h,m,r2=r,front=false)=>{
    const g=new T.CylinderGeometry(r,r2,h,24);
    if(front) g.rotateX(Math.PI/2);
    add(g,x,y,z,m);
  };
  const ring=(x,y,z,r,t,m)=>add(new T.TorusGeometry(r,t,6,28),x,y,z,m);
  const poly=(path,d,z,m,b=.018)=>{
    const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)));
    add(new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:2}),0,0,z-d/2,m);
  };
  const hose=(path,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(
    path.map(a=>new T.Vector3(...a))),20,r,7),0,0,0,m);
  function geometry() {
    const g=new T.BufferGeometry();
    for(const [name,arr] of Object.entries({position:p,normal:n,color:colors,finish}))
      g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.setIndex(index);
    return g;
  }
  return {add,box,drum,ring,poly,hose,geometry};
}
