// Zona dunyosi: bitta guruhga quriladi, zona almashganda butunlay tozalanadi. Har zonaning manzarasi o‘z faylida.
import * as T from 'three';
import { UZUNLIK } from '/umumiy/yol.js';
import { tekis } from './asos.js';
import * as shahar from './zona-shahar.js'; import * as chimyon from './zona-chimyon.js'; import * as samarqand from './zona-samarqand.js'; import * as qizilqum from './zona-qizilqum.js'; import * as tungi from './zona-tungi.js';
const QUR = { shahar, chimyon, samarqand, qizilqum, tungi };

// Qaytadi: { guruh, todalar, lampalar, svet, transport, dara(s), probalar: [s1, s2], soya }.
// dara: mashina laki ikkinchi aks xaritasini qanchalik ko‘rsatadi (0..1), probalar: aks xaritalari olinadigan joylar.
export function dunyoQur(id, S) {
  const D = { guruh: new T.Group(), todalar: [], lampalar: [], svet: [], transport: null, dara: s => 1 - tekis(Math.abs(s - UZUNLIK * .5), UZUNLIK * .16, UZUNLIK * .34), probalar: [24, UZUNLIK * .5], soya: 0 };
  QUR[id].qur(D, S); return D;
}
// Guruhdagi hamma geometriya, material va tekstura bo‘shatiladi. saqla: umumiy teksturalar (boshqa joyda ham ishlatiladi).
export function tozala(guruh, saqla) {
  const G = new Set(), M = new Set(), R = new Set(); guruh.traverse(o => { if (o.geometry) G.add(o.geometry); for (const m of [o.material].flat()) if (m) M.add(m); if (o.isInstancedMesh) o.dispose() });
  for (const m of M) { for (const v of Object.values(m)) if (v?.isTexture) R.add(v); for (const u of Object.values(m.uniforms ?? {})) if (u?.value?.isTexture) R.add(u.value); m.dispose() } for (const t of R) if (!saqla.has(t)) t.dispose(); for (const g of G) g.dispose(); guruh.removeFromParent(); guruh.clear();
}
