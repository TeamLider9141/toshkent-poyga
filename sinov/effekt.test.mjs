import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Mashina } from '../umumiy/fizika.js'
import { MASHINALAR } from '../umumiy/mashinalar.js'
import { MashinaEffekti, Tutun } from '../web/effekt.js'

test('Tutun zarralari chegaradan oshmaydi va tarqalib ketadi',()=>{
  const t=new Tutun(new T.Scene())
  for(let i=0;i<900;i++) t.chiqar(i,.1,0,0,0,1)
  t.chiz(.02)
  assert.equal(t.mesh.geometry.instanceCount,256)
  t.chiz(2)
  assert.equal(t.n,0)
  assert.equal(t.mesh.visible,false)
})

test('Start, yuqori aylanishda uzatma almashishi va tormoz',()=>{
  const scene={tutun:new Tutun(new T.Scene()),vaqt:0}
  const shared=new T.MeshStandardMaterial({emissive:0xff0000})
  for(const tur of Object.keys(MASHINALAR)){
    scene.tutun.tozala()
    const m=new Mashina(tur), og=new T.Group()
    og.add(new T.Mesh(new T.BoxGeometry(),shared))
    const o={tur,p:m.p,g:new T.Group(),yaqinM:{og}}, fx=new MashinaEffekti(o)
    let flash=false,smoke=false
    for(let i=0;i<360;i++){
      const k=i<320?{gaz:1}:{tormoz:1}
      m.kadr(k,1/60)
      fx.yangila(o,{...k,tez:m.tezlik,x:m.x,z:m.z,yaw:m.yaw,ax:m.ax,ayl:m.ayl,uz:m.uz,iz:m.iz},1/60,scene,0,false,{og})
      scene.tutun.chiz(1/60)
      scene.vaqt+=1/60
      if(i<100 && scene.tutun.n) smoke=true
      if(fx.flash) flash=true
    }
    assert.ok(smoke,tur)
    assert.equal(flash,fx.sport,tur)
    assert.ok(fx.lights[0].emissiveIntensity>4)
    assert.equal(shared.emissiveIntensity,1)
    fx.yop()
    assert.equal(o.g.children.length,0)
  }
})
