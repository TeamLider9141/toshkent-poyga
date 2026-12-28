import * as T from 'three';

// Bo‘ron GT. Aventador shassisidagi g‘ildiraklar va o‘qlar saqlanadi.
// Kesimlar bo‘ylab kuzov quriladi, mayda detallar material bo‘yicha birlashtiriladi.
export function gt(asos,envMap) {
  const g=new T.Group();
  for (const wheel of asos.children) if (wheel.name.startsWith('gild')) g.add(wheel.clone());
  const paint=new T.MeshPhysicalMaterial({
    name:'boyoq',roughness:.26,metalness:.67,clearcoat:1,clearcoatRoughness:.115,
    envMap,envMapIntensity:1.53,side:T.DoubleSide
  });
  const glass=new T.MeshPhysicalMaterial({name:'oyna',color:0x091326,metalness:.52,roughness:.12,clearcoat:1,envMap,side:T.DoubleSide});
  const trim=new T.MeshStandardMaterial({color:0x141827,metalness:.64,roughness:.38,envMap,side:T.DoubleSide});
  const steel=new T.MeshStandardMaterial({color:0x9eabc8,metalness:.89,roughness:.21,envMap,side:T.DoubleSide});
  const red=new T.MeshStandardMaterial({color:0xff2030,emissive:0xff0011,emissiveIntensity:2.5,side:T.DoubleSide});
  const led=new T.MeshBasicMaterial({color:new T.Color(3,4.5,6),side:T.DoubleSide});
  const parts=new Map();
  function part(mat,geo) {
    if (!parts.has(mat)) parts.set(mat,{p:[],n:[],ind:[]});
    const {p,n,ind}=parts.get(mat),start=p.length/3;
    p.push(...geo.attributes.position.array);
    n.push(...geo.attributes.normal.array);
    if(geo.index) for(const j of geo.index.array) ind.push(start+j);
    else for(let i=0;i<geo.attributes.position.count;i++) ind.push(start+i);
  }
  function box(mat,x,y,z,l,h,w,rz=0,ry=0) {
    part(mat,new T.BoxGeometry(l,h,w).rotateZ(rz).rotateY(ry).translate(x,y,z));
  }
  function strip(mat,rows,flip=false) {
    const p=[],ind=[],w=rows[0].length;
    for(let i=0;i<rows.length;i++) for(let j=0;j<w;j++){
      p.push(...rows[i][j]);
      if (i&&j) {
        const k=i*w+j;
        ind.push(k-w-1,k-1,k,k-w-1,k,k-w);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setIndex(flip?ind.reverse():ind); geo.computeVertexNormals(); part(mat,geo);
  }
  const smooth=T.MathUtils.smoothstep;
  const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
  const ring=(x,t)=>{
    const arch=Math.abs(Math.abs(x)-1.36);
    const wide=1+.084*bell(arch,0,.44)-.11*smooth(Math.abs(x),1.78,2.36);
    const low=arch<.408 ? .35+Math.sqrt(.408**2-arch**2):.145;
    const ridge=.763+.102*bell(arch,0,.52)-.195*smooth(x,1.71,2.36)+.104*smooth(-x,1.58,2.36);
    const top=.763+.048*smooth(-x,.45,1.78)-.252*smooth(x,.83,2.36);
    const p=(h,d)=>[x,h,t*d*wide];
    return [p(low,.96),p(low+.018,.991),p(.54*low+.46*ridge,.992),p(ridge-.04,1),
      p(ridge,.975),p(ridge+.016,.92),p(ridge+.004,.827),p(top+.03,.68),p(top,.43),p(top+.012,0)];
  };
  for(const t of [-1,1]) {
    const rows=[];
    for(let i=0;i<=192;i++) rows.push(ring(-2.36+4.72*i/192,t));
    strip(paint,rows,t<0);
    for(const end of [0,192]) {
      const edge=rows[end].slice(3);
      strip(paint,[edge,edge.map(([x,y,z])=>[x,.145,z])]);
    }
    // Shina ichkarisidagi qora arka.
    const bottom=rows.map(row=>row[0]);
    strip(trim,bottom.map(([x,y,z])=>[[x,y,z],[x,Math.min(.65,y),t*.59]]),t<0);
    strip(trim,bottom.map(([x,y])=>[[x,.145,t*.59],[x,Math.min(.65,y),t*.59]]),t<0);
    // Oyna va tom.
    const cabin=[[-1.83,.785,.65],[-1.42,.944,.67],[-.98,1.123,.67],[-.7,1.205,.656],
      [-.4,1.23,.643],[.08,1.22,.64],[.28,1.18,.64],[.61,1.037,.69],[1.02,.78,.79]];
    const roof=cabin.map(([x,h,w])=>[[x,h-.049,t*w],[x,h-.013,t*w*.85],[x,h,0]]);
    strip(glass,roof.slice(0,4),t<0);
    strip(paint,roof.slice(3,7),t<0);
    strip(glass,roof.slice(6),t<0);
    const windows=cabin.map(([x,h,w])=>[[x,.71,t*.906],[x,h-.061,t*(w+.036)],[x,h-.049,t*w]]);
    strip(paint,windows.slice(0,4),t<0);
    strip(glass,windows.slice(3),t<0);
    strip(paint,windows.map((row,i)=>[row[2],[row[2][0],row[2][1]+.02,t*cabin[i][2]],[row[1][0],row[1][1]+.02,row[1][2]]]),t<0);
    // Ko‘zgular, havo yo‘li, yon yubka.
    box(trim,.55,.865,t*.96,.05,.043,.24,.05);
    part(paint,new T.SphereGeometry(1,14,9).scale(.127,.063,.143).translate(.55,.91,t*1.109));
    box(trim,-.02,.145,t*.991,1.95,.086,.149);
    box(steel,-.02,.161,t*1.063,1.87,.014,.01);
    strip(trim,[[[-.94,.265,t*1.054],[-.94,.72,t*1.064]],[[-.68,.31,t*1.032],[-.71,.652,t*1.043]],[[.33,.48,t*1.014],[.33,.503,t*1.015]]],t<0);
    box(paint,-.04,.73,t*1.006,.29,.028,.029);
    // Old va orqa optika.
    box(trim,2.37,.449,t*.636,.041,.135,.462);
    for(const y of [.433,.483]) box(led,2.395,y,t*.642,.018,.017,.382);
    box(trim,2.37,.266,t*.696,.05,.174,.319);
    for(let i=0;i<4;i++) box(steel,2.397,.221+i*.033,t*.696,.015,.009,.27);
    box(trim,-2.375,.66,t*.492,.055,.175,.773);
    for(const y of [.635,.691]) box(red,-2.409,y,t*.506,.012,.019,.731);
    for(let j=0;j<6;j++) box(red,-2.412,.66,t*(.44+.069*j),.018,.051,.016,.0,t*.22);
    box(trim,-2.37,.352,t*.587,.042,.254,.536);
    for(let i=0;i<5;i++) box(trim,-2.316,.162,t*(.32+.122*i),.32,.145,.024,.19);
    for(const [r,m] of [[.092,steel],[.074,trim]]) {
      part(m,new T.CylinderGeometry(r,r,.182,20).rotateZ(Math.PI/2).translate(m===steel?-2.421:-2.425,.294,t*.096));
    }
    box(trim,-2.037,.985,t*.547,.088,.39,.047,-.29);
    box(paint,-2.17,1.171,t*1.047,.43,.16,.034,.08);
  }
  box(trim,0,.155,0,4.72,.07,1.37);
  box(trim,2.265,.134,0,.369,.058,1.964);
  box(trim,2.377,.326,0,.04,.27,.935);
  for(let i=-7;i<=7;i++) box(steel,2.404,.328,i*.057,.015,.246,.009);
  box(trim,-2.166,1.17,0,.329,.056,2.08,.095);
  box(steel,-2.332,1.15,0,.015,.018,2.06);
  box(trim,-2.366,.485,0,.04,.158,.532);
  for(let j=0;j<4;j++) box(steel,-2.391,.48,.058*(j-1.5),.01,.064,.031,0,.25);
  for(const [m,{p,n,ind}] of parts) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    geo.setIndex(ind);
    g.add(new T.Mesh(geo,m));
  }
  return g;
}
