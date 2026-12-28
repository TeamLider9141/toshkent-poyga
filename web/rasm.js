import * as T from 'three';

// Kichik rasmlar ham o‘yindagi geometriyadan olinadi. sRGB nishon
// allaqachon kodlangan, ikkinchi marta gamma qo‘llash rangni oqartiradi.
export function surat(r,scene,camera,w,h) {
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
  ctx.putImageData(d,0,0);
  return c.toDataURL();
}
