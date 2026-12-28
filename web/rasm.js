import * as T from 'three';

// Kichik rasmlar ham o‘yindagi geometriyadan olinadi. sRGB nishon
// allaqachon kodlangan, ikkinchi marta gamma qo‘llash rangni oqartiradi.
// yorit: qora mashina qoramtir kartada yo‘qolib ketmasin, soyalari ochiladi va tepa cheti yorishadi.
export function surat(r,scene,camera,w,h,yorit=false) {
  const old=r.getRenderTarget(),color=r.getClearColor(new T.Color()),alpha=r.getClearAlpha();
  const t=new T.WebGLRenderTarget(w,h,{samples:4,colorSpace:T.SRGBColorSpace});
  const a=new Uint8Array(w*h*4);
  r.setRenderTarget(t); r.setClearColor(0,0);
  r.render(scene,camera);
  r.readRenderTargetPixels(t,0,0,w,h,a);
  r.setRenderTarget(old); r.setClearColor(color,alpha); t.dispose();
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d'),d=ctx.createImageData(w,h);
  for(let y=0;y<h;y++){
    const row=(h-1-y)*w*4;
    d.data.set(a.subarray(row,row+w*4),y*w*4);
  }
  if(yorit){
    const q=d.data,lum=i=>q[i]*.3+q[i+1]*.55+q[i+2]*.15; let sum=0,n=0;
    for(let i=0;i<q.length;i+=4) if(q[i+3]>200){sum+=lum(i);n++}
    const k=Math.max(0,1-sum/Math.max(1,n)/105),shaffof=(x,y)=>y<0?1:1-q[(y*w+x)*4+3]/255;
    if(k>0) for(let y=h;y--;) for(let x=0;x<w;x++){// pastdan tepaga: tepa qo‘shnisi hali o‘zgarmagan
      const i=(y*w+x)*4; if(!q[i+3]) continue;
      const f=1-lum(i)/255,chet=(shaffof(x,y-1)+shaffof(x,y-2))*.5*95*k;
      for(let j=0;j<3;j++) q[i+j]=Math.min(255,q[i+j]+(k*f*(26+q[i+j]*.85)+chet)*(j===2?1.12:1));
    }
  }
  ctx.putImageData(d,0,0);
  return c.toDataURL();
}
