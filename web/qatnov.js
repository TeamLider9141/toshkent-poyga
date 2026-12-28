// Yon ko‘chadagi oddiy mashinalar. Kuzov kesimlar bo‘ylab tortilgan yaxlit silliq sirt: burni past, tomi suyri, orqasi yumaloq.
// Oyna, eshik chizig‘i va g‘ildirak kamari shaderda chiziladi, shuning uchun butun qatnov to‘rt chizish buyrug‘iga sig‘adi.
import * as T from 'three';

// Bo‘ylama kesim: [x, balandlik]. tom: ustki chiziq, bel: oyna boshlanadigan chiziq, old/orqa: old va orqa oyna oralig‘i.
const TURI = [
  { L: 2.28, W: .9, tomW: .6, g: .33, o: [1.36, -1.36], tom: [[-2.28, .7], [-2.14, .93], [-1.55, 1.03], [-.8, 1.36], [-.1, 1.45], [.4, 1.38], [1.15, .97], [1.85, .82], [2.28, .58]], bel: [[-2.28, .66], [-1.5, .93], [1, .89], [2.28, .54]], old: [.38, 1.12], orqa: [-1.5, -.82] },
  { L: 2.2, W: .94, tomW: .68, g: .37, o: [1.32, -1.3], tom: [[-2.2, .85], [-2.06, 1.22], [-1.62, 1.6], [-.6, 1.69], [.25, 1.62], [1.05, 1.13], [1.8, .99], [2.2, .7]], bel: [[-2.2, .8], [-1.6, 1.06], [1, 1.02], [2.2, .66]], old: [.27, 1.02], orqa: [-2.08, -1.66] },
];
function egri(q, x) {
  const n = q.length, i = Math.max(0, Math.min(n - 2, q.findIndex((p, j) => j < n - 1 && x <= q[j + 1][0]))), [x0, y0] = q[i], [x1, y1] = q[i + 1], h = x1 - x0, t = Math.max(0, Math.min(1, (x - x0) / h));
  const m = j => j <= 0 || j >= n - 1 ? 0 : (q[j + 1][1] - q[j - 1][1]) / (q[j + 1][0] - q[j - 1][0]), a = t * t * (3 - 2 * t), b = t * (1 - t) ** 2, c = t * t * (t - 1); return y0 + (y1 - y0) * a + h * (b * m(i) + c * m(i + 1));
}
function kuzov(q) {
  const NX = 46, pos = [], ind = [], kes = [], M = 17;
  for (let i = 0; i <= NX; i++) {
    const x = -q.L * Math.cos(i / NX * Math.PI), u = Math.abs(x) / q.L, yum = Math.pow(Math.max(0, 1 - Math.pow(u, 9)), .5), tom = egri(q.tom, x), bel = Math.min(tom - .015, egri(q.bel, x)), w = q.W * (1 - .17 * u ** 4) * (.72 + .28 * yum), kab = Math.min(1, Math.max(0, (tom - bel) / .42)), tw = w * .9 + (q.tomW - w * .9) * kab, past = .19 + .1 * u ** 6;
    // Yarim kesim: tag, ostona, yon, bel, oyna, tom. Uchlarda hammasi markazga yig‘ilib yopiladi.
    const y0 = [past, past, past + .07, .42, bel * .82, bel, bel + (tom - bel) * .5, tom - .035 * kab - .004, tom], w0 = [0, w * .8, w * .95, w, w * .99, w * .945, (w * .945 + tw) / 2 + .012, tw * .93, 0], orta = (past + bel) / 2, yop = i === 0 || i === NX ? 0 : 1;
    for (let j = 0; j < M; j++) { const k = j < 9 ? j : 16 - j, t = j < 9 ? 1 : -1; pos.push(x, orta + (y0[k] - orta) * (yop || .02), w0[k] * t * (yop || .02)); kes.push(tom - bel > .1 ? (y0[k] - bel) / (tom - bel) : -1, k === 8 ? 1 : k / 8) }
    if (i) for (let j = 0; j < M - 1; j++) { const a = (i - 1) * M + j, b = i * M + j; ind.push(a, a + 1, b, b, a + 1, b + 1) }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('kes', new T.Float32BufferAttribute(kes, 2)); g.setIndex(ind); g.computeVertexNormals();
  // Birinchi va oxirgi nuqta bitta joyda: choki ko‘rinmasin.
  const N = g.attributes.normal; for (let i = 0; i <= NX; i++) N.setXYZ(i * M + M - 1, N.getX(i * M), N.getY(i * M), N.getZ(i * M));
  // G‘ildiraklar shu to‘rga qo‘shiladi: kes.x = 9 shina, 10 disk.
  const P = [...g.attributes.position.array], NN = [...N.array], S = [...kes], I = [...ind]; for (const ox of q.o) for (const t of [-1, 1]) for (const [r, en, k] of [[q.g, .23, 9], [q.g * .64, .245, 10]]) { const c = new T.CylinderGeometry(r, r, en, 18).rotateX(Math.PI / 2).translate(ox, q.g, t * (q.W - .125)), b = P.length / 3; P.push(...c.attributes.position.array); NN.push(...c.attributes.normal.array); for (let i = 0; i < c.attributes.position.count; i++) S.push(k, 0); for (const i of c.index.array) I.push(i + b); c.dispose() }
  const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(P, 3)); h.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); h.setAttribute('kes', new T.Float32BufferAttribute(S, 2)); h.setIndex(I); g.dispose(); return h;
}
function boyoq(q) {
  const m = new T.MeshStandardMaterial({ metalness: .35, roughness: .34, side: T.DoubleSide }), f = x => x.toFixed(3); m.customProgramCacheKey = () => 'qatnov' + q.L;
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec2 kes;varying vec2 vk;varying vec3 vp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvk=kes;vp=position;');
    s.fragmentShader = 'varying vec2 vk;varying vec3 vp;float qx;\nfloat ora(float a,float b,float x){float w=fwidth(x)+.004;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      qx=0.;
      if(vk.x>8.5) diffuseColor.rgb=vk.x>9.5?vec3(.42,.43,.46):vec3(.018);
      else {
        float yon=ora(.1,.86,vk.x)*ora(${f(q.orqa[0] + .3)},${f(q.old[1] - .26)},vp.x)*(1.-ora(-.09,-.02,vp.x));
        float shisha=max(ora(${f(q.old[0])},${f(q.old[1])},vp.x),ora(${f(q.orqa[0])},${f(q.orqa[1])},vp.x))*step(abs(vp.z),${f(q.tomW * .98)})*step(.12,vk.x);
        qx=max(yon,shisha*step(.86,vk.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.016,.022),qx);
        // Eshik oralig‘i, ostona va g‘ildirak kamari.
        float chok=max(ora(-.062,-.05,vp.x),max(ora(${f(q.old[1] - .3)},${f(q.old[1] - .288)},vp.x),ora(-1.012,-1.,vp.x)))*ora(.34,.95,vp.y)*(1.-qx);
        float kamar=min(length(vp.xy-vec2(${f(q.o[0])},${f(q.g)})),length(vp.xy-vec2(${f(q.o[1])},${f(q.g)})));
        diffuseColor.rgb*=1.-.6*chok; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01),max(1.-smoothstep(${f(q.g + .045)},${f(q.g + .06)},kamar),1.-smoothstep(.27,.3,vp.y)));
      }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=vk.x>8.5?.7:mix(roughnessFactor,.08,qx);');
  };
  return m;
}
// Chiroqlar kuzovga yopishgan yassi tuxumsimon linza.
function chiroq(q) {
  const P = [], I = [], C = []; for (const [x, y, rang] of [[q.L - .13, egri(q.bel, q.L - .13) - .02, [4, 3.3, 2.4]], [-q.L + .1, egri(q.bel, -q.L + .1) - .02, [2.4, .06, .02]]]) for (const t of [-1, 1]) { const g = new T.SphereGeometry(1, 12, 8).scale(.1, .07, .2).rotateY(-t * Math.sign(x) * -.35).translate(x, y, t * q.W * .6), b = P.length / 3; P.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(...rang); for (const i of g.index.array) I.push(i + b); g.dispose() }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}

const RANG = [0xc9ccd0, 0x23262b, 0x8f1f1c, 0x27486e, 0xe9e7e0, 0x5d6468, 0x31473b, 0xa88f63, 0x7b8894, 0x4a1f2a];
export function qatnov(scene) {
  const n = 20, o = new T.Object3D(), c = new T.Color(), yoL = new T.MeshStandardMaterial({ color: 0x25272b, roughness: .85 });
  for (const side of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(423, 6.8).rotateX(-Math.PI / 2), yoL); m.position.set(25, -.06, side * 21); scene.add(m) }
  const guruh = TURI.map((q, k) => { const a = [new T.InstancedMesh(kuzov(q), boyoq(q), n), new T.InstancedMesh(chiroq(q), new T.MeshBasicMaterial({ vertexColors: true }), n)]; for (const m of a) { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.boundingSphere = new T.Sphere(new T.Vector3(25, 0, 0), 230); scene.add(m) } for (let i = 0; i < n; i++) a[0].setColorAt(i, c.set(RANG[(i * 3 + k * 4) % RANG.length])); return a });
  let last = -1; const yur = t => {
    if (t >= last && t - last < .016) return; last = t;
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, dir = i % 4 < 2 ? 1 : -1, k = (i >> 2) % 2, j = guruh[k].son = (guruh[k].son ?? -1) + 1; o.position.set(25 + dir * ((i * 105.6 + t * (12 + i % 4)) % 413 - 206), -.06, 21 * side + dir * 1.54); o.rotation.y = dir > 0 ? 0 : Math.PI; o.updateMatrix(); for (const m of guruh[k]) m.setMatrixAt(j, o.matrix) }
    for (const g of guruh) { for (const m of g) { m.count = g.son + 1; m.instanceMatrix.needsUpdate = true } g.son = -1 }
  };
  yur.muhit = e => { for (const g of guruh) { g[0].material.envMap = e; g[0].material.envMapIntensity = .9; g[0].material.needsUpdate = true } }; return yur;
}
