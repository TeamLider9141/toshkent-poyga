import test from 'node:test'
import assert from 'node:assert/strict'
import { Mashina, QADAM } from '../umumiy/fizika.js'
import { MASHINALAR } from '../umumiy/mashinalar.js'

import { Tugmalar } from '../web/tugma.js'
import { nuqta, yaqin, YOL, DEVOR } from '../umumiy/yol.js'

test('Kadrlar orasida 30 ms bosilgan rul va bir xil amal uchun ikki tugma', () => {
  const pad = { gaz: 1, rul: 0, tormoz: 0, qol: 0 }
  function yur(fps) {
    const m = new Mashina('chiron'), tugma = new Tugmalar(), k = {}
    m.boshla(35)
    tugma.yoz(12, 'KeyA', 'chap')
    tugma.yoz(25, 'ArrowLeft', 'chap')
    tugma.yoz(30, 'KeyA', null)
    tugma.yoz(42, 'ArrowLeft', null)
    for (let i=1; i<=fps; i++) {
      m.kadr(k, 1/fps, null, q => tugma.ol(i*1000/fps - q*1000, k, pad))
    }
    assert.ok(m.yaw > .01 && k.rul === 0)
    return m.z
  }
  const z = yur(60)
  for (const fps of [15,30,50,75,100,144]) assert.ok(Math.abs(yur(fps) - z) < .001)
})

for (const tur in MASHINALAR) {
  test(tur + ' — ikki yon devorda sirpanish va chiqish', () => {
    for (const tomon of [-1,1]) for (const burchak of [.1,.25,.6]) {
      const m = new Mashina(tur, YOL), n = nuqta(20, tomon * 7)
      m.qoy(n.x,n.z,n.yaw + tomon * burchak,35)
      let tegdi = false
      for (let i=0; i<120; i++) {
        m.qadam({ gaz:1, rul:tomon })
        if (m.devorTomon === tomon) tegdi = true
        assert.equal(m.zarba,0)
        assert.ok(Math.abs(yaqin(m.x,m.z).d) < DEVOR)
        assert.ok(Math.abs(m.r) < 2)
      }
      assert.ok(tegdi && m.tezlik > 21)
      const chet = Math.abs(yaqin(m.x,m.z).d)
      const chiq = { gaz:1, rul:-tomon }
      m.kadr(chiq,.55)
      assert.equal(m.devorTomon,0)
      assert.ok(Math.abs(yaqin(m.x,m.z).d) < chet - .8)
      m.kadr(chiq,.2)
      assert.ok(Math.abs(yaqin(m.x,m.z).d) < 7.5)
    }
  })
  test(tur + ' — gaz bilan drift, qisqa rul va tiklanish', () => {
    for (const rul of [-1,1]) {
      const m = new Mashina(tur)
      m.boshla(80/3.6)
      let beta = 0, iz = 0
      for(let i=0; i<180; i++) {
        const yaw = m.yaw
        m.qadam({gaz:1,rul})
        // Kuzov faqat fizikadan kelgan burchak tezligi bilan aylanadi.
        assert.ok(Math.abs(m.yaw - yaw - m.r * QADAM) < .001)
        beta = Math.max(beta, rul * (m.yaw - m.yonalish) * 180 / Math.PI)
        iz = Math.max(iz,m.iz)
        if(i === 14) assert.ok(beta < 2 && iz < .1)
      }
      // Orqasi og‘ir va kuchi kam A klass mashinalari gazning o‘zi bilan yengil sirpanadi, ularda drift qo‘l tormozi bilan.
      const yengil = ['italia', 'porsche', 'r8'].includes(tur)
      assert.ok(beta > (yengil ? 3 : 9.5) && beta < 17 && iz > (yengil ? .03 : .4), `${beta} ${iz}`)
      m.kadr({},1)
      assert.ok(Math.abs(m.yaw - m.yonalish) < .04 && m.iz < .05)
    }
  })
  test(tur + ' — tez burilish va teskari rul', () => {
    for (const v of [60, 100, 150, 200]) for (const rul of [-1, 1]) {
      const m = new Mashina(tur)
      m.boshla(v / 3.6)
      m.kadr({ gaz: 1, rul }, .25)
      assert.ok(m.rul * rul > .085 && -m.z * rul > .17, String(v))
      m.kadr({ gaz: 1, rul }, .45)
      for (let i = 0; i < 20; i++) m.kadr({ gaz: 1, rul: -rul }, QADAM)
      assert.ok(m.r * rul < 0, String(v))
    }
  })
  test(tur + ' — tormoz ustunligi va burilish', () => {
    for (const rul of [-1, 1]) {
      const bur = gaz => {
        const m = new Mashina(tur)
        m.boshla(100 / 3.6)
        m.kadr({ gaz, tormoz: 1, rul }, 1)
        return m
      }
      const m = bur(0), ikkala = bur(1)
      assert.ok(-m.z * rul > 3 && m.tezlik * 3.6 < 75)
      assert.equal(m.z, ikkala.z)
      assert.equal(m.tezlik, ikkala.tezlik)
    }
  })
}
