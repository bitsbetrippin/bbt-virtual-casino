import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schema} from './schema.js'
import {rounds} from '../rounds.js'
import {advance,poker} from '../games.js'
import {variants,denoms,creditsFor} from '../public/poker-rules.js'

test('natural and wild royals, high pairs, quad tiers and low straights',()=>{
 for(const id of Object.keys(variants)){
  assert.equal(poker([8,9,10,11,12],id,4)[1],100000)
  assert.equal(poker([8,9,10,11,12],id,5)[1],400000)
 }
 assert.equal(poker([8,9,10,11,13],'10-1',5)[1],12500)
 assert.equal(poker([0,13,26,39,12],'10-1',5)[1],100000)
 assert.equal(poker([0,13,26,39,12],'11-0',5)[1],40000)
 assert.equal(poker([12,25,38,51,0],'11-0',5)[1],80000)
 assert.equal(poker([3,16,29,42,0],'11-0',5)[1],25000)
 assert.equal(poker([12,13,1,2,3],'10-0',5)[1],2000)
 assert.equal(poker([9,22,1,2,4],'10-0',5)[1],500)
 assert.equal(poker([8,21,1,2,4],'10-0',5)[1],0)
})
test('every supported stake and hold pattern pays the displayed amount from one deck',()=>{
 for(const id of Object.keys(variants))for(const coin of denoms)for(let count=1;count<=5;count++){
  const state={id,step:0}
  const open=advance(state,'Deal',{coin,count})
  assert.equal(open.stake,coin*count)
  assert.equal(open.deck,undefined)
  for(let mask=0;mask<32;mask++){
   const bits=mask.toString(2).padStart(5,'0')
   const end=advance({...structuredClone(state),step:1},'Draw'+bits)
   assert.equal(end.stake,open.stake)
   assert.equal(end.gross,creditsFor(id,end.row,count)*coin)
   assert.equal(new Set(end.final).size,5)
   end.final.forEach((c,i)=>assert.equal(bits[i]==='1'?c===open.cards[i]:!open.cards.includes(c),true))
  }
 }
 const old=advance({id:'10-0',step:1,hand:[8,9,10,11,12],deck:[]},'Draw11111')
 assert.equal(old.stake,100)
 assert.equal(old.gross,25000)
})
test('wallet locks the wager through reload and concurrent draws, rejecting malformed requests',async()=>{
 const {db,adapter}=schema()
 db.exec("INSERT INTO players VALUES('a','a@example.invalid',1),('b','b@example.invalid',1)")
 const call=async(body,key=crypto.randomUUID(),player='a')=>{
  const r=await rounds(new Request('https://example.invalid/api/game',body?{method:'POST',headers:{Origin:'https://example.invalid','Idempotency-Key':key},body:JSON.stringify(body)}:{}),adapter,player,true)
  return r.ok?r.json():r.status
 }
 const deal={id:'11-0',step:0,action:'Deal',coin:25,count:5}
 for(const patch of [{count:0},{coin:0},{coin:501},{count:6},{coin:'25'},{count:1.5},{coin:null},{lines:3},{count:undefined},{id:'4-0'}])
  assert.equal(await call({...deal,...patch}),400)
 const key=crypto.randomUUID(),open=await call(deal,key)
 assert.equal(open.available,499875)
 assert.deepEqual(await call(deal,key),open)
 assert.equal(await call({...deal,count:4},key),409)
 assert.equal(await call(deal),409)
 assert.deepEqual((await call()).active.cards,open.cards)
 assert.equal((await call(null,null,'b')).active,null)
 const move={id:deal.id,step:1,round:open.round,action:'Draw10101'}
 assert.equal(await call({...move,count:1,coin:1}),400)
 assert.equal(await call({...move,action:'Draw111'}),400)
 assert.equal(await call(move,crypto.randomUUID(),'b'),409)
 const drawKey=crypto.randomUUID()
 const [end,retry]=await Promise.all([call(move,drawKey),call(move,drawKey)])
 assert.deepEqual(retry,end)
 assert.equal(await call({...move,action:'Draw11111'},drawKey),409)
 assert.equal(end.available,open.available+end.gross)
 assert.equal((await call()).active,null)
 assert.equal(db.prepare('SELECT count(*) n FROM receipts').get().n,1)
 assert.equal(db.prepare('SELECT count(*) n FROM reservations').get().n,1)
})
