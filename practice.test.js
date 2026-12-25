import test from 'node:test'
import assert from 'node:assert/strict'
import {result} from './practice.js'
import worker from './worker.js'

test('125 distinct stops, 96% theoretical return',()=>{
 const all=Array.from({length:125},(_,i)=>result(i))
 assert.equal(new Set(all.map(x=>x.reels.join())).size,125)
 assert.deepEqual([0,100,1000,2000].map(g=>all.filter(x=>x.gross===g).length),[60,60,4,1])
 assert.equal(all.reduce((s,x)=>s+x.gross,0),12000)
 assert.equal(result(124).gross,2000)
})
test('regular worker excludes practice',()=>{
 assert.equal(worker.fetch(new Request('https://example.invalid/api/practice')).status,404)
})

import {slots,wheel,dice,color} from './public/practice-rules.js'

test('six distinct payout distributions each return 96% across 125 stops',()=>{
 const profiles=new Set()
 for(const id of Object.keys(slots)){
  const pays=Array.from({length:125},(_,n)=>result(n,id).gross)
  assert.equal(pays.reduce((a,b)=>a+b),12000)
  profiles.add(pays.sort((a,b)=>a-b).join(','))
 }
 assert.equal(profiles.size,6)
})
test('coverage and total return over every pocket and supported wager',()=>{
 for(const american of [false,true]){
  const bets=wheel(american)
  assert.equal(bets.size,american?152:151)
  assert.equal(bets.has('00'),american)
  assert.deepEqual(bets.get('Corner 1/2/4/5'),[1,2,4,5])
  assert.equal(bets.has('Split 3/4'),false)
  assert.equal(color(37),'Green')
  for(const [name,values] of bets){
   let sum=0
   for(let n=0;n<(american?38:37);n++){
    if(values.includes(n)) sum+=3600/values.length
   }
   assert.equal(sum,3600,name)
   if(values.length>1) assert.ok(values.every(n=>n>=1&&n<=36))
  }
 }
})
test('all 36 dice combinations, bar 12, point lock and field',()=>{
 let field=0
 for(let a=1;a<=6;a++) for(let b=1;b<=6;b++){
  field+=dice({},'Field',a,b).gross
  const pass={},against={}
  const p=dice(pass,'Roll',a,b),d=dice(against,'Don’t pass',a,b)
  if(p.actions){
   for(const s of [pass,against]){
    s.step=1
    assert.equal(dice(s,'Field',a,b),null)
    assert.equal(dice(s,'Roll',a,b).gross,s.against?0:200)
    assert.equal(dice(s,'Roll',3,4).gross,s.against?200:0)
   }
  }else{
   assert.equal(p.gross,[7,11].includes(a+b)?200:0)
   assert.equal(d.gross,a+b===12?100:200-p.gross)
  }
 }
 assert.equal(field,3400)
})
