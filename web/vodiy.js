import * as T from 'three';
// Tog‘ toshi teksturasi: Chimyon qoyalari uchun.

export function qir(x,z) {
  let h=0,w=1;
  for(let j=0;j<6;j++) {
    const ridge=1-Math.abs(.56*Math.sin(x+.48*Math.sin(z))+.44*Math.cos(z*.93));
    h+=w*ridge*ridge;
    const a=x*1.72-z*1.16;
    z=z*1.72+x*1.16; x=a; w*=.54;
  }
  return h;
}
export function tosh() {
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
