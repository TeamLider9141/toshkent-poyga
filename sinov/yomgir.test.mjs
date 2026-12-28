import test from 'node:test'
import assert from 'node:assert/strict'
import { tomchi, vaqtBol, hash, DAVR, KATAK, TUSHISH, SHAMOL, YOMGIR } from '../web/yomgir.js'

const f32 = Math.fround
// Shaderdagi navbat(): float32 bilan aynan shu amallar.
const navbat = (x, z, t) => { const [b, q] = vaqtBol(t), u = f32(f32(q) + f32(hash(x, z, -7)[0])); return { k: b + Math.floor(u), yosh: u - Math.floor(u) } }
// Havodagi iz uchining joyi: shaderdagi p.
const iz = (x, z, t) => { const { k, yosh } = navbat(x, z, t), d = tomchi(x, z, k + 1), q = (1 - yosh) * DAVR; return { k: k + 1, x: d.x - SHAMOL[0] * q, y: TUSHISH * q, z: d.z - SHAMOL[1] * q } }

test('Tomchi izi va halqa bitta joyda va bitta paytda uchrashadi', () => {
  for (const [x, z] of [[0, 0], [3, -8], [-1666, 1660], [1650, 90]]) for (const t0 of [0.4, 37, 3599]) {
    const d = tomchi(x, z, navbat(x, z, t0).k + 1), oldin = iz(x, z, d.vaqt - .002), keyin = navbat(x, z, d.vaqt + .002)
    assert.equal(keyin.k, oldin.k, 'halqa aynan shu tomchiniki')
    assert.ok(oldin.y > 0 && oldin.y < .04, `yerga ${oldin.y} m qoldi`)
    assert.ok(Math.hypot(oldin.x - d.x, oldin.z - d.z) < .01, 'iz halqa markaziga tushadi')
    assert.ok(keyin.yosh * DAVR < .005, 'halqa tushgan zahoti boshlanadi')
  }
})

test('Bir soatdan keyin va uzoq kataklarda ham aniqlik qoladi', () => {
  for (const [x, z] of [[1666, -1666], [-1200, 7]]) for (let i = 0; i < 200; i++) {
    const t = 3600 + i * .0167, { k, yosh } = navbat(x, z, t), d = tomchi(x, z, k)
    assert.ok(Math.abs((t - d.vaqt) - yosh * DAVR) < 1e-4)
    assert.ok(Math.abs(d.x / KATAK - x - .5) <= .4501 && Math.abs(d.z / KATAK - z - .5) <= .4501, 'tomchi o‘z katagida')
  }
})

test('Miqdor: tomchilar ulushi yomgir qiymatiga teng, tasodif bir tekis', () => {
  let n = 0, s = 0; for (let x = -50; x < 50; x++) for (let z = -50; z < 50; z++) { const d = tomchi(x, z, 9); n += d.kuch < .55; s += d.kuch }
  assert.ok(Math.abs(n / 1e4 - .55) < .02); assert.ok(Math.abs(s / 1e4 - .5) < .02)
  assert.match(YOMGIR, /1664525u\+1013904223u/, 'shader ham shu hashni ishlatadi')
})
