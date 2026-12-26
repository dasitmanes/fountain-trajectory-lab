import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {solve,sample,hits,stateAt} from './physics.mjs'
const input=name=>readFileSync(new URL('../inputs/'+name,import.meta.url),'utf8')
const p=JSON.parse(input('simulation.json'))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10, a+' != '+b)
test('解析顶点、首个正根与落点',()=>{
  assert.deepEqual(solve(p),{top:1,height:5,duration:2,range:6})
  assert.deepEqual(stateAt(p,1),{t:1,x:3,y:5,vx:3,vy:0})
  assert.equal(stateAt(p,2).y,0)
})
test('槽口为闭区间，移动不改变射程',()=>{
  for(const row of input('basins.csv').trim().split(/\r?\n/).slice(1)){
    const [id,l,r,c,w]=row.split(',')
    assert.ok(hits(+l,+c,+w) && hits(+r,+c,+w))
    assert.equal(hits(solve(p).range,+c,+w),id==='A')
  }
})
test('PHY-05 跨零点插值与步长对照',()=>{
  const fine=sample(p,0.03), coarse=sample(p,0.05)
  near(fine.a.t,1.98);near(fine.a.y,.198);near(fine.b.t,2.01);near(fine.b.y,-.1005)
  near(fine.t,1.9998994974874371);near(fine.x,5.999698492462312)
  assert.ok(fine.error<.01 && fine.error>0)
  assert.equal(coarse.error,0);assert.equal(coarse.exact.range,fine.exact.range)
})
test('所有喷口与全部整数百分秒步长均不绘制地下点',()=>{
  for(const row of input('nozzles.csv').trim().split(/\r?\n/).slice(1)){
    const [,vx,vy,g]=row.split(',').map(Number)
    for(let k=1;k<=20;k++){
      const r=sample({vx,vy,g},k/100)
      assert.ok(r.a.y>0 && r.b.y<=0 && r.t>0)
      assert.ok(r.points.every(v=>v.y>=0));assert.equal(r.points.at(-1).y,0)
    }
  }
})
test('拒绝非法值、零重力与非上抛',()=>{
  for(const h of [NaN,0,-1,.001,.201,Infinity])assert.throws(()=>sample(p,h),RangeError)
  for(const bad of [{vy:0},{g:0},{g:-2},{vx:NaN}])assert.throws(()=>sample({...p,...bad},.03),RangeError)
})