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
  const glass=new T.MeshPhysicalMaterial({name:'oyna',color:0x091326,metalness:.52,roughness:.12,clearcoat:1,envMap,side:T.DoubleSide,userData:{salon:[-.05,.8,1.2,-.66]}});
  const trim=new T.MeshStandardMaterial({name:'trim',color:0x141827,metalness:.64,roughness:.38,envMap,side:T.DoubleSide});
  const steel=new T.MeshStandardMaterial({color:0x9eabc8,metalness:.89,roughness:.21,envMap,side:T.DoubleSide});
  const red=new T.MeshStandardMaterial({color:0xff2030,emissive:0xff0011,emissiveIntensity:2.5,side:T.DoubleSide});
  const led=new T.MeshBasicMaterial({color:new T.Color(3,4.5,6),side:T.DoubleSide});
  const parts=new Map();
  // Old va orqa tomon haqiqiy kuzovdek bukiladi: burchaklari orqaga yumaloqlanadi, pastdan tepaga qiyalashadi.
  // Chiroq, panjara va splitter ham shu bukilishdan o‘tadi, shuning uchun hammasi kuzov yuzasida yotadi.
  function buk(geo) {
    const p=geo.attributes.position; let bor=false;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),a=Math.min(1.1,Math.abs(p.getZ(i))),s=smooth(Math.abs(x),1.76,2.4);
      if(!s) continue; bor=true;
      p.setX(i,x-Math.sign(x)*s*(x>0 ? .4*a**2.7+.62*Math.max(0,y-.3)**1.6+.35*Math.max(0,.24-y) : .27*a**3+.75*Math.max(0,.62-y)**2+.5*Math.max(0,y-.74)**1.4));
    }
    if(bor) geo.computeVertexNormals();
    return geo;
  }
  function part(mat,geo,tekis=false) {
    if(!tekis) buk(geo);
    if (!parts.has(mat)) parts.set(mat,{p:[],n:[],ind:[]});
    const {p,n,ind}=parts.get(mat),start=p.length/3;
    p.push(...geo.attributes.position.array);
    n.push(...geo.attributes.normal.array);
    if(geo.index) for(const j of geo.index.array) ind.push(start+j);
    else for(let i=0;i<geo.attributes.position.count;i++) ind.push(start+i);
  }
  function box(mat,x,y,z,l,h,w,rz=0,ry=0) {
    part(mat,new T.BoxGeometry(l,h,w,Math.ceil(l/.2),Math.ceil(h/.1),Math.ceil(w/.09)).rotateZ(rz).rotateY(ry).translate(x,y,z));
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
    geo.setIndex(flip?ind.reverse():ind); buk(geo); geo.computeVertexNormals();
    // Ikki yarim kuzov o‘rtada uchrashadi: choki bilinmasin.
    const N=geo.attributes.normal;
    for(let i=0;i<N.count;i++) if(Math.abs(p[i*3+2])<1e-5) {
      const l=Math.hypot(N.getX(i),N.getY(i))||1; N.setXYZ(i,N.getX(i)/l,N.getY(i)/l,0);
    }
    part(mat,geo,true);
  }
  const smooth=T.MathUtils.smoothstep;
  // Nuqtalar orasini silliq egri bilan to‘ldiradi (Catmull–Rom), har oraliqda n bo‘lak.
  function silliq(P,n) {
    const R=[];
    for(let i=0;i<P.length-1;i++) for(let j=0;j<n;j++) {
      const t=j/n,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];
      R.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));
    }
    return [...R,P.at(-1)];
  }
  const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
  const ring=(x,t)=>{
    const arch=Math.abs(Math.abs(x)-1.36);
    const wide=1+.084*bell(arch,0,.44)-.11*smooth(Math.abs(x),1.78,2.36);
    const low=arch<.408 ? .35+Math.sqrt(.408**2-arch**2):.145;
    const ridge=.763+.102*bell(arch,0,.52)-.195*smooth(x,1.71,2.36)+.104*smooth(-x,1.58,2.36);
    const top=.763+.048*smooth(-x,.45,1.78)-.252*smooth(x,.83,2.36);
    // Uchiga yaqin qirra yumaloqlanadi: yon, tepa va old yuza bitta egri sirt bo‘lib ulanadi.
    const e=Math.max(0,(Math.abs(x)-2.2)/.16),ich=.13*(1-Math.sqrt(Math.max(0,1-e*e)));
    const p=(h,d)=>[x,h-ich*smooth(h,.3,.56),t*(d*wide-ich*Math.min(1,d*1.2))];
    return silliq([p(low,.955),p(low+.03,.985),p(.54*low+.46*ridge,.992),p(ridge-.075,.985),
      p(ridge-.015,.955),p(ridge+.014,.9),p(ridge+.004,.81),p(top+.03+.04*bell(arch,0,.42),.68),p(top,.43),p(top+.012,0)],3);
  };
  const xlar=[]; for(let i=0;i<=150;i++) xlar.push(-2.2+4.4*i/150);
  for(let i=1;i<=9;i++) { const e=.16*Math.sin(i/9*Math.PI/2); xlar.push(2.2+e); xlar.unshift(-2.2-e) }
  // Kuzov yonining (x, y) nuqtadagi tashqi yuzasi.
  const yon=(x,y)=>{ const q=ring(x,1); let i=1; while(i<12&&q[i][1]<y) i++; const [,y0,z0]=q[i-1],[,y1,z1]=q[i]; return z0+(z1-z0)*Math.max(0,Math.min(1,(y-y0)/(y1-y0||1))) };
  // Kuzov tepasining (x, z) nuqtadagi balandligi.
  const tepa=(x,z)=>{ const q=ring(x,1); let i=q.length-2; while(i>13&&q[i][2]<z) i--; const [,y0,z0]=q[i],[,y1,z1]=q[i+1]; return y0+(y1-y0)*Math.max(0,Math.min(1,(z0-z)/(z0-z1||1))) };
  // Eshik va qopqoq choklari: P nuqtalar bo‘ylab w enli ingichka tasma, f nuqtani yuzaga qo‘yadi.
  const chok=(P,w,f)=>strip(trim,silliq(P,5).map(([a,b],i,q)=>{ const [c,d]=q[Math.max(0,i-1)],[e,h]=q[Math.min(q.length-1,i+1)],l=Math.hypot(e-c,h-d)||1; return [-1,1].map(s=>f(a-(h-d)/l*w*s,b+(e-c)/l*w*s)) }));
  for(const t of [-1,1]) {
    const rows=xlar.map(x=>ring(x,t)),yig=(row,k)=>row.map(([x,y,z])=>[x,.4+(y-.4)*k,z*k]),K=[.94,.86,.74,.6,.45,.3,.15,0];
    // Old va orqa yuza shu to‘rning davomi: hamma nuqta asta o‘rtaga yig‘iladi.
    strip(paint,[...K.map(k=>yig(rows[0],k)).reverse(),...rows,...K.map(k=>yig(rows.at(-1),k))],t<0);
    for(const row of [rows[0],rows.at(-1)]) {
      const past=Array.from({length:13},(_,i)=>[row[0][0],row[0][1],row[0][2]*(1-i/12)]);
      strip(paint,[past,...K.map(k=>yig(past,k))],(t<0)===(row===rows[0]));
    }
    // Shina ichkarisidagi qora arka.
    const bottom=rows.map(row=>row[0]);
    strip(trim,bottom.map(([x,y,z])=>[[x,y,z],[x,Math.min(.58,y),t*.59]]),t<0);
    strip(trim,bottom.map(([x,y])=>[[x,.145,t*.59],[x,Math.min(.58,y),t*.59]]),t<0);
    // Oyna va tom: yon kesimi ham, bo‘yi ham yoy.
    const cabin=silliq([[-1.86,.775,.64],[-1.42,.952,.66],[-.98,1.118,.655],[-.7,1.192,.645],
      [-.4,1.228,.635],[-.05,1.232,.63],[.28,1.186,.635],[.61,1.04,.68],[1.06,.715,.78]],8);
    const tom=cabin.map(([x,h,w])=>Array.from({length:9},(_,i)=>{ const u=1-i/8; return [x,h-.058*u**3.2,t*w*Math.sin(u*Math.PI/2)**.92] }));
    const L=cabin.length-1,A=3*8,B=6*8;
    strip(glass,tom.slice(0,A+1),t<0); strip(paint,tom.slice(A,B+1),t<0); strip(glass,tom.slice(B),t<0);
    const windows=cabin.map(([x,h,w])=>{ const y1=h-.058,z1=w+.012; return Array.from({length:7},(_,i)=>{ const u=i/6; return i===6?[x,y1,t*w]:[x,.71+(y1-.71)*u,t*(.906+(z1-.906)*u+.03*Math.sin(u*Math.PI))] }) });
    strip(paint,windows.slice(0,A+1),t<0); strip(glass,windows.slice(A,L+1),t<0);
    // Tom chetidagi ingichka ustun.
    strip(paint,cabin.map(([x,h,w])=>Array.from({length:5},(_,i)=>{ const a=i/4*Math.PI; return [x,h-.056+.017*Math.sin(a),t*(w+.004+.024*Math.cos(a))] })),t>0);
    const yonda=(x,y)=>[x,y,t*(yon(x,y)+.004)],ustda=(x,z)=>[x,tepa(x,z)+.005,t*z];
    chok([[.79,.7],[.83,.55],[.79,.38],[.7,.225]],.0045,yonda); chok([[.7,.225],[.2,.215],[-.42,.225]],.0045,yonda); chok([[-.5,.705],[-.53,.6],[-.52,.52]],.0045,yonda);
    chok([[1.13,.7],[1.5,.6],[1.85,.52],[2.06,.4],[2.1,.2],[2.1,0]],.0045,ustda);
    // Kapotdagi issiq havo tirqishlari.
    for(let i=0;i<3;i++) chok([[1.42+.12*i,.17],[1.4+.12*i,.3],[1.34+.12*i,.43]],.021,ustda);
    box(trim,.14,.625,t*1.003,.17,.026,.012);
    // Ko‘zgular, havo yo‘li, yon yubka.
    box(trim,.55,.865,t*.96,.05,.043,.24,.05);
    part(paint,new T.SphereGeometry(1,14,9).scale(.127,.063,.143).translate(.55,.91,t*1.109));
    box(trim,-.02,.145,t*.991,1.95,.086,.149);
    box(steel,-.02,.161,t*1.063,1.87,.014,.01);
    // Yon havo yo‘li: kuzov yuzasida yotadigan tomchi shakli, orqa tomoni keng.
    strip(trim,Array.from({length:29},(_,i)=>{ const u=i/28,x=-.9+1.25*u,o=.5+.03*u,h=.215*Math.sqrt(Math.sin(Math.min(1,u*7)*Math.PI/2))*(1-u)**.8; return Array.from({length:9},(_,j)=>{ const y=o+h*(j/4-1)*(j<4?1.0:.82); return [x,y,t*(yon(x,y)+.004)] }) }),t<0);
    strip(steel,Array.from({length:29},(_,i)=>{ const u=i/28,x=-.9+1.25*u,y=.5+.03*u-.215*Math.sqrt(Math.sin(Math.min(1,u*7)*Math.PI/2))*(1-u)**.8; return [0,.012].map(q=>[x,y-q,t*(yon(x,y-q)+.007)]) }),t>0);
    box(paint,-.04,.73,t*1.006,.29,.028,.029);
    // Old va orqa optika.
    box(trim,2.37,.42,t*.61,.041,.118,.44);
    for(const y of [.4,.442]) box(led,2.393,y,t*.612,.016,.014,.38);
    box(trim,2.365,.25,t*.64,.04,.15,.3);
    for(let i=0;i<4;i++) box(steel,2.387,.202+i*.031,t*.64,.012,.007,.26);
    box(trim,-2.37,.65,t*.44,.045,.13,.7);
    for(const y of [.622,.678]) box(red,-2.394,y,t*.445,.012,.014,.66);
    for(let j=0;j<6;j++) box(red,-2.394,.65,t*(.39+.066*j),.014,.04,.014);
    box(trim,-2.362,.33,t*.54,.03,.2,.46);
    for(let i=0;i<5;i++) box(trim,-2.316,.162,t*(.32+.122*i),.32,.145,.024,.19);
    for(const [r,m] of [[.092,steel],[.074,trim]]) {
      part(m,new T.CylinderGeometry(r,r,.182,20).rotateZ(Math.PI/2).translate(m===steel?-2.421:-2.425,.294,t*.096));
    }
    // Qanot tirgagi: orqaga egilgan ingichka oyoq.
    strip(trim,Array.from({length:13},(_,i)=>{ const u=i/12,y=.79+.36*u,x=-1.93-.2*u*u,e=.075-.02*u; return Array.from({length:13},(_,j)=>{ const a=j/12*Math.PI*2; return [x+e*Math.cos(a),y,t*.56+.013*Math.sin(a)] }) }));
    // Yon qanotcha: burchaklari yumaloq, chetga qarab egilgan.
    { const q=new T.Shape(); q.moveTo(-.2,.055); q.quadraticCurveTo(-.205,.075,-.17,.075); q.lineTo(.02,.06); q.quadraticCurveTo(.17,.045,.185,-.02); q.quadraticCurveTo(.185,-.075,.11,-.078); q.lineTo(-.13,-.085); q.quadraticCurveTo(-.18,-.085,-.185,-.04); const geo=new T.ExtrudeGeometry(q,{depth:.006,steps:1,curveSegments:24,bevelSize:.008,bevelThickness:.008,bevelSegments:3}); part(trim,geo.rotateZ(.1).translate(-2.15,1.165,t*1.0-.006),true) }
  }
  box(trim,0,.155,0,4.72,.07,1.37);
  box(trim,2.27,.128,0,.34,.03,1.86);
  box(trim,2.368,.27,0,.03,.2,.86);
  for(let i=-7;i<=7;i++) box(steel,2.386,.27,i*.055,.012,.18,.007);
  // Qanot: samolyot qanotidek kesim, o‘rtasi biroz ko‘tarilgan.
  strip(trim,Array.from({length:41},(_,i)=>{ const z=-1+i/20,q=.05*(1-z*z); return Array.from({length:25},(_,j)=>{ const a=j/24*Math.PI*2,c=.5+.5*Math.cos(a),y=Math.sin(a)*.036*Math.sqrt(c)*(1.25-.5*c); return [-2.33+.34*c+.05*z*z*-1,1.15+q+y-.045*(c-.5)+.03*(1-c)**2,z] }) }));
  box(trim,-2.366,.47,0,.03,.13,.5);
  for(let j=0;j<4;j++) box(steel,-2.385,.47,.058*(j-1.5),.01,.06,.031);
  for(const [m,{p,n,ind}] of parts) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    geo.setIndex(ind);
    g.add(new T.Mesh(geo,m));
  }
  return g;
}
