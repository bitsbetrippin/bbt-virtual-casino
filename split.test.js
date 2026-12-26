import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import practice from './practice.js'
import {advance} from './games.js'

const opening=()=>({id:'4-0',step:1,round:'fixture',hand:[6,19],house:[8,5],deck:[9,2,10]})

test('split aces stop after one card and pay even money on 21',()=>{
 const state={...opening(),hand:[12,25]}
 const end=advance(state,'Split')
 assert.deepEqual(end.payouts,[200,0])
 assert.equal(end.gross,200)
 assert.equal(end.stake,200)
 assert.equal(state.deck.length,1)
})
test('require equal ranks, prohibit re-split and doubling, skip a busted hand',()=>{
 assert.equal(advance({...opening(),hand:[8,9]},'Split'),null)
 const state=opening()
 const deal=advance(state,'Split')
 assert.deepEqual(deal.actions,['Hit','Stand'])
 assert.equal(advance(state,'Split'),null)
 assert.equal(advance(state,'Double down'),null)
 assert.match(advance(state,'Hit').text,/▶ Hand 2/)
 assert.deepEqual(advance(state,'Stand').payouts,[0,0])
})
test('four bets on a shared royal flush return all five credits',()=>{
 const state={id:'9-0',hand:[0,1],house:[2,3],deck:[8,9,10,11,12]}
 for(let step=1;step<=4;step++){
  state.step=step
  const result=advance(state,'Bet 1')
  assert.equal(result.stake,(step+1)*100)
  if(step===4) assert.equal(result.gross,500)
  else assert.ok(!result.text.includes('Opponent'))
 }
})

// Exercise the actual local Worker with a synthetic hand in an in-memory
// database. Production code has no deterministic draw or fixture route.
function fixture(t){
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 for(const name of readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort())
  db.exec(readFileSync('migrations/'+name,'utf8'))
 db.exec(`INSERT INTO players VALUES('demo','demo@example.invalid',1);
 INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake)
 VALUES('fixture','demo','first','4-0','floor-v2',100)`)
 db.prepare("INSERT INTO practice_active VALUES('demo','fixture',?,'{}')").run(JSON.stringify(opening()))
 const DB={
  prepare(sql){
   const stmt=db.prepare(sql)
   return {bind:(...args)=>({first:()=>stmt.get(...args),run:()=>stmt.run(...args)}),first:()=>stmt.get()}
  },
  batch(statements){
   db.exec('BEGIN')
   try{for(const stmt of statements) stmt.run();db.exec('COMMIT')}
   catch(e){db.exec('ROLLBACK');throw e}
  }
 }
 const send=(step,action,key=crypto.randomUUID(),id='4-0')=>practice.fetch(new Request('http://127.0.0.1:8787/api/practice',{
  method:'POST',headers:{Host:'127.0.0.1:8787',Origin:'http://127.0.0.1:8787','X-Practice':'1','Idempotency-Key':key},
  body:JSON.stringify({id,round:'fixture',step,action})
 }),{DB})
 return {send,db,balance:()=>({...db.prepare('SELECT available,reserved FROM balances').get()})}
}
test('split recovers across steps and closes both receipts exactly once',async t=>{
 const {send,db,balance}=fixture(t)
 const key=crypto.randomUUID()
 const split=await (await send(1,'Split',key)).json()
 assert.equal(split.available,499800)
 assert.deepEqual(await (await send(1,'Split',key)).json(),split)
 assert.equal((await send(1,'Split')).status,409)
 assert.deepEqual(balance(),{available:499800,reserved:200})
 assert.equal((await send(2,'Stand')).status,200)
 db.exec("CREATE TRIGGER fail_second BEFORE INSERT ON receipts WHEN NEW.round_id='fixture-extra-1' BEGIN SELECT RAISE(ABORT,'fault'); END")
 assert.equal((await send(3,'Stand')).status,409)
 assert.deepEqual(balance(),{available:499800,reserved:200})
 db.exec('DROP TRIGGER fail_second')
 const end=await (await send(3,'Stand')).json()
 assert.deepEqual(end.payouts,[200,0])
 assert.equal(db.prepare('SELECT COUNT(*) n FROM receipts').get().n,2)
 assert.deepEqual(balance(),{available:500000,reserved:0})
})
test('insufficient funds leave the original hand playable',async t=>{
 const {send,db,balance}=fixture(t)
 db.exec("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES('other','demo','other','4-0','fixture',499900)")
 assert.equal((await send(1,'Split')).status,409)
 assert.equal(balance().available,0)
 assert.equal((await send(1,'Stand')).status,200)
})

test('challenge replays four matched raises with no future cards exposed',async t=>{
 const {send,db,balance}=fixture(t)
 const state={...opening(),id:'9-0',challenge:true,units:1,hand:[0,1],house:[11,24],deck:[8,9,10,37,12]}
 db.prepare('UPDATE practice_active SET state=?').run(JSON.stringify(state))
 const DBround=async (step,key)=>send(step,'Raise 2',key,'9-0')
 for(let step=1;step<=4;step++){
  const key=crypto.randomUUID()
  const res=await (await DBround(step,key)).json()
  assert.equal(res.stake,(1+step*2)*100)
  assert.deepEqual(await (await DBround(step,key)).json(),res)
  if(step<4){
   assert.equal(balance().reserved,res.stake)
   assert.equal(res.text.includes('K♠'),false)
   assert.ok(res.actions.includes('Raise 2'))
  }else{
   assert.equal(balance().reserved,0)
   assert.equal(balance().available,500000-900+res.gross)
   assert.equal(db.prepare('SELECT count(*) n FROM receipts').get().n,9)
  }
 }
})
test('challenge refuses raises after a check and can fold a weak river',()=>{
 const s={id:'9-0',challenge:true,hand:[12,25],house:[0,16],deck:[1,18,33,49,9],step:4,units:1}
 assert.equal(advance(s,'Raise 2'),null)
 assert.equal(advance(s,'Bet 1').gross,200)
})
