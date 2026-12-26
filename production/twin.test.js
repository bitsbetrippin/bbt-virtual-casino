import test from 'node:test'
import assert from 'node:assert/strict'
import {schema} from './schema.js'
import {rounds} from '../rounds.js'
import {playTwin} from '../twin.js'
import {bets,score} from '../public/twin-rules.js'

function fixture(){
 const {db,adapter}=schema()
 db.exec("INSERT INTO players VALUES('a','a@example.invalid',1),('b','b@example.invalid',1)")
 const origin='https://example.invalid'
 return {db,call:async(body,key=crypto.randomUUID(),owner='a')=>{
  const req=new Request(origin+'/api/game?pots=twin',body?{
   method:'POST',headers:{Origin:origin,'Idempotency-Key':key},body:JSON.stringify(body)
  }:{})
  const res=await rounds(req,adapter,owner,true)
  return res.ok?res.json():res.status
 }}
}
const spin={id:'0-4',step:0,action:'Spin',bet:25}
test('Twin Strike line paths, legal bets, shields and retrigger cap',()=>{
 assert.equal(score(Array(15).fill(7)).winnings,40)
 for(const bet of bets){
  const state={step:0}
  const open=playTwin(state,'Spin',{bet},()=>0)
  assert.equal(open.stake,bet)
  assert.deepEqual(open.actions,['free','climb'])
  state.step++
  const free=playTwin(state,'free',{},()=>0)
  assert.equal(free.series.length,12)
  assert.equal(free.gross,open.spin.pay+free.series.reduce((n,s)=>n+s.pay,0))
  assert.equal(playTwin(state,'climb',{},()=>0).total,1000*bet)
  assert.equal(playTwin(state,'climb',{},()=>99).total,5*bet)
 }
})
for(const [id,action] of [['0-4','free'],['0-5','climb']]){
 test(id+' recovers a pending choice and settles the full feature once',async t=>{
  const {call,db}=fixture()
  t.mock.method(crypto,'getRandomValues',array=>array.fill(0))
  const key=crypto.randomUUID(),move={...spin,id}
  const open=await call(move,key)
  assert.equal(open.available,499975)
  assert.deepEqual(await call(move,key),open)
  assert.equal(await call({...move,bet:50},key),409)
  assert.equal(await call(move),409)
  const wallet=await call()
  assert.equal(wallet.active.round,open.round)
  assert.deepEqual(wallet.pots,{[id+':25']:open.pot})
  assert.deepEqual(await call(null,null,'b'),{available:500000,active:null,pots:{}})
  const choice={id,action,step:1,round:open.round}
  assert.equal(await call({...choice,bet:1}),400)
  assert.equal(await call(choice,crypto.randomUUID(),'b'),409)
  const pickKey=crypto.randomUUID()
  const result=await call(choice,pickKey)
  assert.equal(result.available,499975+result.total+open.spin.pay)
  assert.deepEqual(await call(choice,pickKey),result)
  assert.equal(await call(choice),409)
  assert.equal((await call()).active,null)
  assert.equal(db.prepare('SELECT count(*) n FROM receipts').get().n,1)
  assert.equal(db.prepare('SELECT count(*) n FROM reservations').get().n,1)
  assert.deepEqual((await call(move)).before,open.pot)
 })
}
test('invalid input, concurrent retries and insufficient credit cannot create extra debits',async t=>{
 const {call,db}=fixture()
 for(const bet of [0,3,-1,1.5,'25',501,null,undefined])assert.equal(await call({...spin,bet}),400)
 assert.equal(await call({...spin,lines:1,unit:1}),400)
 t.mock.method(crypto,'getRandomValues',array=>array.fill(999))
 const key=crypto.randomUUID()
 const [first,second]=await Promise.all([call(spin,key),call(spin,key)])
 assert.deepEqual(first,second)
 assert.equal(first.available,500000-25+first.gross)
 assert.equal(db.prepare('SELECT count(*) n FROM receipts').get().n,1)
 db.exec("INSERT INTO reservations VALUES('test','b','test','0-0','floor-v4',499999,0)")
 assert.equal(await call(spin,crypto.randomUUID(),'b'),409)
 assert.equal((await call(null,null,'b')).available,1)
})
