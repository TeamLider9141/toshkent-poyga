import test from 'node:test'
import assert from 'node:assert/strict'
import { tor, uchqun, QAVATLAR, PAST_ENI, TUSH, SHABADA } from '../web/qor.js'
import { ZONALAR } from '../umumiy/zonalar.js'

test('Qor faqat Chimyonda: yomg‘ir yo‘q, kunduz, yo‘l salgina nam', () => {
  assert.deepEqual(Object.keys(ZONALAR).filter(k => ZONALAR[k].qor > 0), ['chimyon'])
  const z = ZONALAR.chimyon
  assert.equal(z.yomgir, 0); assert.equal(z.nam, 0, 'ko‘lmak, aks va lakdagi tomchi yo‘q'); assert.ok(z.qor < 1, 'yengil qor'); assert.ok(z.namchil > 0 && z.namchil < .5)
  assert.ok(z.quyosh[1] > .3, 'quyosh baland'); assert.doesNotMatch(z.izoh, /jala|yomg/)
})

test('Boshqa zonalarning havosi o‘zgarmagan', () => {
  const kut = { shahar: [.55, 1], samarqand: [0, 0], qizilqum: [0, 0], tungi: [.8, 1] }
  for (const [k, [y, n]] of Object.entries(kut)) { const z = ZONALAR[k]; assert.deepEqual([z.yomgir, z.nam, z.qor, z.namchil, z.bulut], [y, n, undefined, undefined, undefined], k) }
})

test('Uchqun sekin tushadi va shamolga ergashadi, bir soatdan keyin ham', () => {
  for (const q of QAVATLAR) for (const t of [0, 37, 3600]) {
    const a = uchqun(q, t, [5, 9, -3]).joy, b = uchqun(q, t + .5, [5, 9, -3]).joy
    for (const [i, v] of [SHABADA[0], -TUSH, SHABADA[1]].entries()) assert.ok(Math.abs(b[i] - a[i] - v * .5) < 1e-6)
  }
})

test('Soha kamera bilan yuradi, uchqun esa joyida qoladi: sakrash ham, yopishib qolish ham yo‘q', () => {
  for (const q of QAVATLAR) for (const [x, z] of [[0, 0], [-300, 250], [299.7, -61.2]]) for (const t of [2, 900, 3600]) {
    const a = tor(q, t, x, z), m = (a.asl[0] + q.eni * q.katak / 2 - x) / q.katak
    assert.ok(Math.abs(m) <= 1.001, `soha markazi kameradan ${m} katak uzoq`)
    assert.ok(a.asl[1] < 1 && a.asl[1] + q.boyi * q.katak > 7, 'yerdan tepagacha to‘la')
    // Shader hisobi: asl + (i + hash) * katak. Kamera surilganda ham o‘sha katak o‘sha joyni beradi.
    const b = tor(q, t, x + q.katak * 3, z); assert.equal(b.bosh[0] - a.bosh[0], 3)
    const c = a.bosh.map((n, i) => n + 5 * (i === 0) + 4), u = uchqun(q, t, c).joy, s = uchqun(q, 0, c).joy.map((v, i) => v / q.katak - c[i])
    for (let i = 0; i < 3; i++) for (const o of [a, b]) assert.ok(Math.abs(o.asl[i] + (c[i] - o.bosh[i] + s[i]) * q.katak - u[i]) < 1e-6)
  }
})

test('Miqdor qor qiymatiga teng va naqsh takrorlanmaydi', () => {
  const q = QAVATLAR[0], bor = new Set(); let n = 0
  for (let x = 0; x < 60; x++) for (let y = 0; y < 6; y++) for (let z = 0; z < 60; z++) { const u = uchqun(q, 0, [x, y, z]); n += u.kuch < .6; bor.add(u.joy.map((v, i) => (v - [x, y, z][i]).toFixed(4)).join()) }
  assert.ok(Math.abs(n / 21600 - .6) < .02); assert.ok(bor.size > 21590)
})

test('Past sifatda uchqunlar kamida besh barobar kam', () => {
  const yuqori = QAVATLAR.reduce((s, q) => s + tor(q, 1, 0, 0).son, 0), past = tor(QAVATLAR[0], 1, 0, 0, Math.round(QAVATLAR[0].eni * PAST_ENI / 2) * 2).son
  assert.ok(past * 5 < yuqori, `${past} / ${yuqori}`)
})
