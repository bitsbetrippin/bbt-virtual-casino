import test from 'node:test'
import assert from 'node:assert/strict'
import {stats} from './classic-audit.js'
import {paths,strips,evaluate,award,symbolAt,validBet} from './public/classic-math.js'
import {schema} from './production/schema.js'
import {rounds} from './rounds.js'
import {motion} from './public/classic-reels.js'

test('all line prefixes have exact 96% return and one triple seven per path',()=>{
 assert.equal(new Set(paths.map(p=>p.join(''))).size,27)
 assert.ok(paths.every(p=>/^[012]{3}$/.test(p.join(''))))
 for(const [r,strip] of strips.entries()){
  assert.equal(strip.length,25)
  assert.deepEqual(Array.from({length:8},(_,n)=>strip.filter(v=>v===n).length),[1,2,2,3,4,4,4,5])
  assert.equal(symbolAt(r,0,0),strip[24])
  assert.equal(symbolAt(r,24,2),strip[0])
 }
 for(const row of stats){
  assert.equal(row.returns,15000*row.lines)
  assert.equal(row.sevens,row.lines)
 }
 assert.deepEqual(stats[0],{lines:1,paid:2209,profit:559,even:1650,sevens:1,max:777,returns:15000})
 assert.deepEqual(stats[26],{lines:27,paid:10925,profit:4349,even:258,sevens:27,max:1086,returns:405000})
})
test('exclusive left cherry rules and all 540 bet combinations use exact cents',()=>{
 assert.deepEqual([award(3,3,3),award(3,3,5),award(3,1,3),award(1,3,3)],[20,5,1,0])
 for(let lines=1;lines<=27;lines++) for(let unit=25;unit<=500;unit+=25){
  assert.ok(validBet(lines,unit))
  const play=evaluate([0,0,0],lines,unit)
  assert.equal(play.stake,lines*unit)
  assert.equal(play.gross,play.hits.reduce((n,[,x])=>n+x*unit,0))
  assert.deepEqual(play.hits[0],[1,777])
 }
 assert.throws(()=>evaluate([25,2,1],1,25))
})
for(const bind of [true,false]) test('one debit and one settlement, immutable retry, isolated balances, insufficient funds (bind '+bind+')',async()=>{
 const {db,adapter}=schema()
 db.exec("INSERT INTO players VALUES ('p','p@example.invalid',1),('q','q@example.invalid',1)")
 const key=crypto.randomUUID()
 const post=(body,k=crypto.randomUUID(),owner='p')=>rounds(new Request('https://test.invalid/api/game',{
  method:'POST',headers:{Origin:'https://test.invalid','Idempotency-Key':k},
  body:JSON.stringify({id:'0-0',step:0,action:'Spin',...body})
 }),adapter,owner,bind)
 for(const [lines,unit] of [[0,25],[1,0],[27,501],[28,25],[1,26],['2',50],[1,'25'],[2.5,100],[1,null],[null,25],[1],[undefined,25]])
  assert.equal((await post({lines,unit})).status,400)
 const bet={lines:27,unit:500}
 assert.equal((await post({...bet,id:'1-1'})).status,400)
 const res=await (await post({...bet,stake:1,gross:99,stops:[0,0,0]},key)).json()
 assert.equal(res.stake,13500)
 assert.equal(res.gross,evaluate(res.stops,27,500).gross)
 assert.equal(res.available,500000-13500+res.gross)
 assert.deepEqual(await (await post(bet,key)).json(),res)
 assert.equal((await post({...bet,unit:25},key)).status,409)
 assert.equal((await post({...bet,lines:1},key)).status,409)
 assert.equal((await post({},key)).status,409)
 assert.equal((await post(bet,key,'q')).status,409)
 assert.equal(db.prepare("SELECT available FROM balances WHERE player_id='q'").get().available,500000)
 const journal=db.prepare("SELECT stake,gross,ruleset FROM reservations JOIN receipts USING(round_id)").all()
 assert.equal(journal.length,1)
 assert.deepEqual({...journal[0]},{stake:13500,gross:res.gross,ruleset:'classic-777-v1'})
 db.exec("INSERT INTO reservations VALUES('hold','q','other','fixture','test',499975,0)")
 assert.equal((await post(bet,crypto.randomUUID(),'q')).status,409)
 assert.equal((await post({lines:1,unit:25},crypto.randomUUID(),'q')).status,200)
 assert.equal(db.prepare("SELECT count(*) AS n FROM receipts").get().n,2)
 db.close()
})
test('each motor lands on the requested sector after wraparound or a late receipt',()=>{
 for(const ready of [0.1,3.2]){
  const arrival=[]
  for(let r=0;r<3;r++)for(let old=0;old<25;old++)for(let target=0;target<25;target++){
   let previous=old,finished=false
   for(let frame=0;frame<=360;frame++){
    const t=frame/60
    const [value,speed,end]=motion(old,t<ready?undefined:target,r,t,t<ready?Infinity:ready)
    assert.ok(Number.isFinite(value)&&speed>=0)
    const delta=(previous-value+50)%25
    // Allow the final damped recoil, never a jump to the next cell.
    assert.ok(delta<1.1||delta>24.95)
    if(end){
     assert.equal(value,target)
     assert.equal(speed,0)
     assert.ok(t>ready)
     if(r>0)assert.ok(t>arrival[r-1])
     arrival[r]=t
     finished=true
     break
    }
    previous=value
   }
   assert.ok(finished)
  }
 }
})
