import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schema} from './production/schema.js'
import {rounds} from './rounds.js'
import {forgeId as id,forgeBet,score,denominations,forgeBoard,playForge,resolveBoard,prizes,weighted,chances} from './public/forge-rules.js'
import {rtp,pick,vault} from './forge-audit.js'
const bet={denom:1,level:1}
test('all 35 wagers scale exactly and long-run expectation is reproducible',()=>{
 for(const d of denominations)for(let l=1;l<=5;l++)assert.equal(forgeBet(d,l),88*d*l)
 assert.equal(forgeBet(500,5),220000)
 assert.ok(Math.abs(rtp-.96)<.000001)
 assert.ok(Math.abs(pick-.0220002944)<1e-10)
 assert.ok(Math.abs(vault-.0045252608)<1e-10)
 const counts=[0,0,0,0]
 for(let i=0;i<10000;i++)counts[weighted(i,chances)]++
 assert.deepEqual(counts,chances)
})
test('ways pay the longest match and clovers multiply only matching paths',()=>{
 assert.deepEqual(score([[0,0,9,10],[8,0],[0,8],[1],[0]]),{credits:432,wins:[{id:0,count:3,ways:8,amount:432}]})
 assert.equal(score([[1,2],[8],[8],[8],[8]],true).credits,520)
 assert.equal(score([[1],[7],[1],[1],[1]]).credits,0)
})
test('strike does not replace any special, has positive net and free columns have distinct symbols',()=>{
 for(let offset=0;offset<100;offset++){
  const random=n=>n===40?0:offset%n
  const board=forgeBoard(null,random)
  const outcome=resolveBoard(board,null,11)
  assert.ok(board.strike&&outcome.credits>88)
  assert.ok(board.added.every(([, ,old])=>old<8))
  if(offset<14)assert.equal(outcome.hammers,5)
  if(offset>=22&&offset<34)assert.deepEqual([outcome.pot,outcome.potPay],[4,176])
  for(const mode of ['Gale','Blaze','Bloom']){
   const {grid}=forgeBoard(mode,random)
   for(const c of grid){
    const plain=c.filter(x=>x<8)
    assert.equal(c.length,mode==='Bloom'?5:4)
    assert.equal(new Set(plain).size,plain.length)
    assert.ok(!c.includes(9)&&!c.includes(10))
   }
  }
 }
})
test('three hidden mode picks, no retrigger, and all vault tiers terminate',()=>{
 const seen=new Set()
 for(let n=0;n<3;n++){
  const s={id,step:0}
  let data=playForge(s,'Spin',bet,()=>0)
  assert.equal(data.phase,'pick')
  assert.equal(data.options,undefined)
  s.step++
  data=playForge(s,'Pick'+n,{},()=>0)
  seen.add(data.mode)
  for(let j=10;j>0;j--){
   assert.equal(data.remaining,j)
   assert.equal(data.gross,undefined)
   data=playForge(s,'Free',{},()=>0)
  }
  assert.equal(data.gross,data.total)
  assert.ok(!playForge(s,'Free',{},()=>0))
 }
 assert.equal(seen.size,3)
 for(const [tier,ticket] of [0,8000,9800,9999].entries()){
  const s={id,step:0},rng=n=>n===10000?ticket:15%n
  let data=playForge(s,'Spin',bet,rng)
  assert.equal(data.locks,undefined)
  const initial=data.total
  assert.equal(data.phase,'vault')
  s.step++
  for(let i=0;i<9&&data.phase==='vault';i++){
   data=playForge(s,'Rune'+i,{},rng)
   assert.equal(playForge(s,'Rune'+i,{},rng),null)
  }
  assert.equal(data.jackpot,tier)
  assert.equal(data.gross,initial+prizes[tier]*88)
 }
})
for(const bind of [true,false])test('atomic pot, stake isolation, reload, retry and bonus settlement '+bind,async t=>{
 const {db,adapter}=schema()
 db.exec("INSERT INTO players VALUES ('p','p@example.invalid',1),('q','q@example.invalid',1)")
 let value=23
 t.mock.method(crypto,'getRandomValues',bytes=>{bytes[0]=value;return bytes})
 const url='https://test.invalid/api/game'
 const wallet=async(owner='p')=>(await rounds(new Request(url+'?pots=forge'),adapter,owner,bind)).json()
 const post=(body={},key=crypto.randomUUID(),owner='p')=>rounds(new Request(url,{method:'POST',
  headers:{Origin:'https://test.invalid','Idempotency-Key':key},body:JSON.stringify({id,step:0,action:'Spin',...body})}),adapter,owner,bind)
 for(const [denom,level] of [[1.5,1],[3,3],[0,1],[5,0],[100,6],['1',1],[1,2.2],[500,'2']])
  assert.equal((await post({denom,level})).status,400)
 assert.equal((await post({...bet,lines:2})).status,400)
 const key=crypto.randomUUID()
 const spin=await (await post({...bet,pot:11,stake:1,gross:999},key)).json()
 assert.equal(spin.pot,5)
 assert.deepEqual(await (await post(bet,key)).json(),spin)
 assert.equal((await post({...bet,level:2},key)).status,409)
 assert.equal((await post({...bet,id:'0-0'},key)).status,400)
 assert.equal((await post(bet,key,'q')).status,409)
 assert.deepEqual((await wallet('q')).pots,{})
 await post({...bet,level:2})
 await post(bet)
 assert.deepEqual((await wallet()).pots,{'88':10,'176':5})
 const full=await (await post(bet)).json()
 assert.deepEqual([full.pot,full.frame.potPay],[3,176])
 for(value of [0,15]){
  const start=(await wallet()).available
  let view=await (await post({denom:500,level:5})).json()
  assert.equal(view.available,start-220000)
  assert.equal((await post(bet)).status,409)
  assert.ok(!view.options&&!view.locks)
  for(let j=0;j<12&&view.actions;j++){
   assert.deepEqual((await wallet()).active,((({available,...all})=>all)(view)))
   const k=crypto.randomUUID(),request={round:view.round,step:view.step,action:view.actions[0]}
   assert.equal((await post({...request,...bet})).status,400)
   view=await (await post(request,k)).json()
   assert.deepEqual(await (await post(request,k)).json(),view)
   assert.equal((await post({...request,action:'Other'},k)).status,409)
   assert.equal((await post(request)).status,409)
  }
  assert.equal(view.available,start-220000+view.gross)
  assert.equal((await wallet()).active,null)
 }
 assert.equal(db.prepare("SELECT count(*) AS n FROM reservations r JOIN receipts USING(round_id) WHERE r.ruleset='cloverforge-v1'").get().n,6)
 db.exec("INSERT INTO reservations VALUES('hold','q','other','fixture','test',499950,0)")
 assert.equal((await post(bet,crypto.randomUUID(),'q')).status,409)
 db.close()
})

test('two openings on one pot cannot both spend the last journal position',async t=>{
 const {db,adapter}=schema()
 t.after(()=>db.close())
 db.exec("INSERT INTO players VALUES ('p','p@example.invalid',1)")
 t.mock.method(crypto,'getRandomValues',bytes=>{bytes[0]=23;return bytes})
 const url='https://test.invalid/api/game'
 const post=(key,store=adapter)=>rounds(new Request(url,{method:'POST',
  headers:{Origin:'https://test.invalid','Idempotency-Key':key},
  body:JSON.stringify({id,step:0,action:'Spin',...bet})}),store,'p',true)
 const one=await post(crypto.randomUUID())
 assert.equal((await one.json()).pot,5)
 let waiting=0,release
 const together=new Promise(resolve=>{release=resolve})
 const barrier={...adapter,async batch(statements){
  if(++waiting===2)release()
  await together
  return adapter.batch(statements)
 }}
 const keys=[crypto.randomUUID(),crypto.randomUUID()]
 const pair=await Promise.all(keys.map(k=>post(k,barrier)))
 assert.deepEqual(pair.map(r=>r.status).sort(),[200,409])
 const winner=pair.findIndex(r=>r.ok)
 const saved=await pair[winner].json()
 assert.equal(saved.pot,10)
 assert.deepEqual(await (await post(keys[winner])).json(),saved)
 const next=await (await post(keys[1-winner])).json()
 assert.deepEqual([next.pot,next.frame.potPay],[3,176])
 for(const table of ['reservations','receipts','public_requests','practice_actions']){
  assert.equal(db.prepare('SELECT count(*) AS n FROM '+table).get().n,3)
 }
})
