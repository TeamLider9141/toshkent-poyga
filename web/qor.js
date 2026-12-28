// Yengil qor. Havodagi uchqunlar dunyoning o‘zida turadi: fazo kataklarga bo‘lingan, butun to‘r shamol va tushish bilan siljiydi,
// har katakdagi uchqunning joyi faqat katak raqamidan chiqadi. Shuning uchun naqsh takrorlanmaydi, kamera esa uchqunlar orasidan o‘tadi.
// Yerdagi yupqa qor qorla() bilan mavjud materialga qo‘shiladi: alohida to‘r ham, qo‘shimcha chizish ham yo‘q.
import * as T from 'three';
import { hash, YOMGIR, KUZOV, QOSHMA } from './yomgir.js';

export const TUSH = 1.25, SHABADA = [.85, -.5];// m/s: tushish tezligi va yengil shamol
// Ikki qavat: yaqindagi mayda kataklar va uzoqni to‘ldiradigan yirik kataklar. eni va boyi: kataklar soni, y: soha markazining balandligi.
export const QAVATLAR = [{ katak: 1, eni: 26, boyi: 9, y: 4.2, urug: 0 }, { katak: 2.3, eni: 30, boyi: 8, y: 8.6, urug: 7919 }];
export const PAST_ENI = .55;// past sifatda sohaning eni shu nisbatda qisqaradi, uzoq qavat chizilmaydi
// To‘rning t paytdagi siljishi va kamera atrofidagi birinchi katak. Hisob JS da, ikkilangan aniqlikda: shaderga faqat kichik sonlar boradi.
export function tor(q, t, x, z, eni = q.eni) {
  const s = [SHABADA[0] * t, -TUSH * t, SHABADA[1] * t], n = [eni, q.boyi, eni], bosh = [x, q.y, z].map((m, i) => Math.floor((m - s[i]) / q.katak) - n[i] / 2 | 0);
  return { bosh, asl: bosh.map((b, i) => b * q.katak + s[i]), son: eni * eni * q.boyi };
}
// Katakdagi uchqun: dunyodagi joyi (tebranishsiz) va kuchi. kuch qor qiymatidan kichik bo‘lsa uchqun bor. Shader ham aynan shu hisobni qiladi.
export function uchqun(q, t, c) { const h = hash(c[0], c[1] + q.urug, c[2]), s = [SHABADA[0] * t, -TUSH * t, SHABADA[1] * t]; return { joy: c.map((b, i) => (b + h[i]) * q.katak + s[i]), kuch: h[0] * 61 % 1 } }

const vert = YOMGIR + KUZOV + `
uniform ivec3 bosh;
uniform ivec2 olcham;
uniform vec3 asl, kamTez, nurRang;
uniform vec2 ekran;
uniform float katak, qor, vaqt;
uniform int urug;
varying vec2 q;
varying float a, uz, r;
varying vec3 rangi;
void main(){
  ivec3 i=ivec3(gl_InstanceID%olcham.x,gl_InstanceID/(olcham.x*olcham.x),(gl_InstanceID/olcham.x)%olcham.x);
  vec3 h=butun(bosh+i+ivec3(0,urug,0));
  gl_Position=vec4(2.,2.,2.,1.); q=vec2(0.); a=uz=0.; r=1.; rangi=vec3(0.);
  if(fract(h.x*61.)>=qor) return;
  float f=6.2832*fract(h.y*37.), k=fract(h.z*53.);
  // Har uchqun o‘zicha tebranadi: qo‘shnilari bilan bir xil yo‘ldan tushmaydi.
  vec3 w=asl+(vec3(i)+h)*katak+vec3(sin(vaqt*(.7+.6*k)+f),.35*sin(vaqt*(1.1+k)+f*2.),cos(vaqt*(.6+.7*k)+f*1.7))*.17;
  if(w.y<.03||(w.y<2.2&&w.y<tom(w.xz)+.04)) return;
  vec4 C=projectionMatrix*(viewMatrix*vec4(w,1.));
  if(C.w<1.1) return;
  // Tez ketayotganda uchqun peshvoz tomonga qisqa cho‘ziladi, yomg‘ir chizig‘iga aylanmaydi.
  vec3 d=(vec3(${SHABADA[0]},-${TUSH},${SHABADA[1]})-kamTez)*.0028; d*=min(1.,.13/length(d));
  vec4 D=projectionMatrix*(viewMatrix*vec4(w+d,1.));
  vec2 m=D.w>.6?(D.xy/D.w-C.xy/C.w)*ekran*.25:vec2(0.);
  float px=projectionMatrix[1][1]*ekran.y*.5/C.w, asli=(.008+.009*k*k)*px;
  r=clamp(asli,.9,max(1.,.0042*ekran.y)); uz=min(length(m),r*3.);
  vec2 o=uz>.01?normalize(m):vec2(1.,0.);
  q=position.xy*vec2(uz+r,r);
  C.xy+=(o*q.x+vec2(-o.y,o.x)*q.y)/ekran*2.*C.w;
  vec2 b=abs(vec3(i)+h-vec3(olcham.x,olcham.y,olcham.x)*.5).xz/float(olcham.x)*2.;
  float tepa=(float(i.y)+h.y)/float(olcham.y);
  a=min(1.,.25+asli/r)*smoothstep(1.3,3.6,C.w)*(1.-smoothstep(.7,1.,max(b.x,b.y)))*(1.-smoothstep(.8,1.,tepa))*r/(r+uz*.45);
  rangi=nurRang*(.92+.2*k);
  gl_Position=C;
}`;
const frag = `
varying vec2 q;
varying float a, uz, r;
varying vec3 rangi;
void main(){
  float d=length(vec2(max(abs(q.x)-uz,0.),q.y))/r, k=a*(1.-smoothstep(.3,1.,d))*.92;
  gl_FragColor=vec4(rangi*k,k);
}`;

export class Qor {
  // um: Yomgir ning umumiy qiymatlari (kuzovlar, kamera tezligi, ekran o‘lchami, osmon nuri).
  constructor(um) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    this.um = { ...um, qor: { value: 0 }, vaqt: { value: 0 } };
    this.mesh = QAVATLAR.map(q => {
      const m = new T.Mesh(g.clone(), new T.ShaderMaterial({ ...QOSHMA, uniforms: { ...this.um, bosh: { value: new T.Vector3() }, asl: { value: new T.Vector3() }, olcham: { value: { x: q.eni, y: q.boyi } }, katak: { value: q.katak }, urug: { value: q.urug } }, vertexShader: vert, fragmentShader: frag }));
      m.frustumCulled = false; m.layers.set(2); m.renderOrder = 4; m.visible = false; return m;
    });
  }
  yangila(k, t, miqdor, past) {
    this.um.qor.value = miqdor; this.um.vaqt.value = t % 5000; const y = k.getWorldDirection(this.yon ??= new T.Vector3()), l = Math.hypot(y.x, y.z) || 1;
    this.mesh.forEach((m, i) => {
      m.visible = miqdor > 0 && !(past && i); if (!m.visible) return; const q = QAVATLAR[i], u = m.material.uniforms, eni = past ? Math.round(q.eni * PAST_ENI / 2) * 2 : q.eni, old = eni * q.katak * .38 / l;
      const { bosh, asl, son } = tor(q, t, k.position.x + y.x * old, k.position.z + y.z * old, eni); u.bosh.value.set(...bosh); u.asl.value.set(...asl); u.olcham.value.x = eni; m.geometry.instanceCount = son;
    });
  }
}

// ---------- Yerdagi qor ----------
let naqsh;
// Chetlari tutashadigan yumshoq shovqin: qor dog‘larining shakli.
function naqshRasm() {
  const n = 256, d = new Uint8Array(n * n), s = (a, k) => { const u = a - Math.floor(a), i = Math.floor(a); return [i % k, (i + 1) % k, u * u * (3 - 2 * u)] };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let h = 0, w = .5, q = 0; for (let k = 4; k <= 128; k *= 2, w *= .62) { const [a, b, u] = s(x * k / n, k), [c, e, v] = s(y * k / n, k), H = (i, j) => hash(i, j, k)[0]; h += w * ((H(a, c) * (1 - u) + H(b, c) * u) * (1 - v) + (H(a, e) * (1 - u) + H(b, e) * u) * v); q += w } d[y * n + x] = Math.max(0, Math.min(255, 128 + (h / q - .5) * 420)) }
  const t = new T.DataTexture(d, n, n, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = t.needsUpdate = true; return t;
}
// Qor qayerda yotishi: GLSL ifoda, 0 toza, 1 to‘liq qor. qP: dunyodagi joy, qN: normal, qn: dog‘lar shovqini (0..1).
export const USTI = 'smoothstep(.45,.75,qN.y)*smoothstep(.24,.42,qn)';
// Materialga yupqa qor qo‘shadi, avvalgi onBeforeCompile saqlanadi. rang: qorning rangi.
export function qorla(m, qayerda = USTI, rang = 'vec3(.80,.86,.94)') {
  const eski = m.onBeforeCompile, kalit = m.customProgramCacheKey(); m.qorli = true;
  m.onBeforeCompile = (s, r) => {
    eski.call(m, s, r); s.uniforms.qorNaqsh = { value: naqsh ??= naqshRasm() };
    s.vertexShader = 'varying vec3 qP,qN;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 j=vec4(transformed,1.); vec3 y=objectNormal;
      #ifdef USE_INSTANCING
      j=instanceMatrix*j; y=mat3(instanceMatrix)*y;
      #endif
      qP=(modelMatrix*j).xyz; qN=normalize(mat3(modelMatrix)*y); }`);
    s.fragmentShader = 'varying vec3 qP,qN;uniform sampler2D qorNaqsh;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float qn=texture2D(qorNaqsh,qP.xz*.043).r*.6+texture2D(qorNaqsh,qP.zx*.0117+.37).r*.4;
      diffuseColor.rgb=mix(diffuseColor.rgb,${rang},clamp(${qayerda},0.,1.)); }`);
  };
  m.customProgramCacheKey = () => 'qor|' + qayerda + '|' + rang + '|' + kalit; return m;
}
