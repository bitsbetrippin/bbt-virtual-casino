import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tableMove,validBets} from '../blackjack.js'
import {schema} from './schema.js'
import {rounds} from '../rounds.js'

function fixture(indices,bets=[5,0,0,0,0],id='4-0'){
 const s={id,old:[],step:0}
 function play(action){
  const r=tableMove(s,{action,bets},()=>indices.shift()??0)
  if(r)s.step++
  return r?.out
 }
 return {s,play,open:play('Deal')}
}
test('table limits, natural 3:2, dealer peek, insurance and soft 17',()=>{
 for(const n of [-1,4,2.5,2001,'5',null])assert.equal(validBets([n,0,0,0,5]),false)
 assert.equal(validBets([0,0,0,0,0]),false)
 assert.equal(fixture([12,0,7,0]).open.gross,1250)
 const insured=fixture([0,11,0,6])
 assert.equal(insured.open.phase,'insurance')
 assert.deepEqual(insured.open.dealer,['A♠',null])
 const out=insured.play('insure')
 assert.equal(out.stake,750)
 assert.equal(out.gross,750)
 const soft=fixture([0,11,0,3])
 soft.play('pass')
 assert.equal(soft.play('stand').dealer.length,2)
 const high=fixture([0,0,0,0],[2000,0,0,0,0])
 assert.equal(high.play('double'),undefined)
})
test('blind split and double stay redacted through next hand, cut card and single shoe',()=>{
 const {s,play}=fixture([0,0,11,3])
 const two=play('blindSplit')
 assert.deepEqual(two.groups[0].map(h=>h.cards[1]),[null,null])
 assert.ok(play('show').groups[0][0].cards[1])
 const three=play('blindDouble')
 assert.equal(three.groups[0][0].cards[2],null)
 assert.equal(three.stake,1500)
 s.pool=s.pool.slice(0,91)
 const end=play('stand')
 assert.ok(end.groups[0].every(h=>h.cards.every(Boolean)))
 assert.ok(end.shuffle)
 assert.deepEqual(end.discard,[])
 assert.ok(fixture([],undefined,'7-0').play('stand').shuffle)
})
test('four splits on every seat, all 25 hands doubled with bounded ledger',()=>{
 const {s,play}=fixture([],Array(5).fill(5))
 s.pool=Array(90).fill('2♠')
 for(const a of s.groups)a[0].cards=['2♠','2♥']
 let end
 for(let seat=0;seat<5;seat++){
  for(let n=0;n<4;n++)assert.ok(play('split'))
  assert.equal(play('split'),undefined)
  for(let n=0;n<5;n++)end=play('double')
 }
 assert.equal(end.stake,25000)
 assert.equal(end.phase,'over')
 assert.equal(end.groups.flat().length,25)
 assert.equal(end.gross,0)
})
test('real ledger, replay, isolation, reconnect, no overspending and separate shoes',async()=>{
 const {db,adapter}=schema()
 db.exec("INSERT INTO players VALUES('a','a@example.invalid',1),('b','b@example.invalid',1)")
 const call=async(body,key=crypto.randomUUID(),player='a',table='4-0')=>{
  const r=await rounds(new Request('https://example.invalid/api/game?shoe='+table,body?{method:'POST',headers:{Origin:'https://example.invalid','Idempotency-Key':key},body:JSON.stringify(body)}:{}),adapter,player,true)
  return r.ok?r.json():r.status
 }
 const deal={id:'4-0',step:0,action:'Deal',bets:[5,5,5,5,5]}
 assert.equal(await call({...deal,bets:Array(5).fill(2000)}),409)
 assert.equal(await call({...deal,bets:undefined}),400)
 let before=500000
 for(let i=0;i<12;i++){
  const key=crypto.randomUUID()
  let [r,dup]=await Promise.all([call(deal,key),call(deal,key)])
  assert.deepEqual(r,dup)
  assert.equal(await call({...deal,bets:[6,0,0,0,0]},key),409)
  while(r.actions){
   assert.equal(r.pool,undefined)
   assert.equal(r.dealer[1],null)
   assert.equal((await call()).active.round,r.round)
   const move={id:r.id,step:r.step,round:r.round,action:r.phase==='insurance'?'insure':'blindDouble'}
   assert.equal(await call(move,crypto.randomUUID(),'b'),409)
   const request=crypto.randomUUID()
   const [one,two]=await Promise.all([call(move,request),call(move,request)])
   assert.deepEqual(one,two)
   assert.equal(await call(move),409)
   r=one
  }
  assert.equal(r.available,before-r.stake+r.gross)
  before=r.available
  assert.equal((await call()).remaining,364-r.discard.length)
  assert.equal((await call(null,null,'b')).remaining,364)
  assert.equal((await call(null,null,'a','5-0')).remaining,364)
  assert.equal(db.prepare("SELECT reserved FROM balances WHERE player_id='a'").get().reserved,0)
 }
})
