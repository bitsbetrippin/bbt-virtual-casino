import test from 'node:test'
import assert from 'node:assert/strict'
import {setup} from './tests/staging-fixture.js'

const profile='/api/game/profile',game='/api/game'
test('staging fails closed on configuration and origin errors',async t=>{
 const {db,env,request}=await setup()
 t.after(()=>db.close())
 for(const patch of [{CASINO_DB:null},{CASINO_ORIGIN:'https://other.invalid'}])
  assert.equal((await request('a',profile,null,{}, {...env,...patch})).status,503)
 assert.equal((await request('a',game,null,{},{...env,ALLOW_STAGING_PLAY:'false'})).status,404)
 assert.equal((await request('unknown',profile)).status,403)
 assert.equal((await request('a',profile,{op:'register'},{origin:'https://other.invalid'})).status,403)
 assert.equal((await request('a',game)).status,403)
 assert.equal((await request('a','/api/practice')).status,404)
 assert.equal(db.prepare('SELECT count(*) n FROM players').get().n,0)
})

test('Access subjects own separate profiles, grants, hands and retries',async t=>{
 const {db,request}=await setup()
 t.after(()=>db.close())
 const account=async who=>(await request(who,profile)).json()
 const a=await account('a'),b=await account('b')
 assert.notEqual(a.id,b.id)
 const join={op:'register',owner:a.id,name:'Nova'}
 assert.equal((await request('b',profile,join)).status,409)
 await Promise.all([request('a',profile,join),request('a',profile,join)])
 await request('b',profile,{...join,owner:b.id,name:'Sky'})
 assert.equal(db.prepare('SELECT count(*) n FROM grants').get().n,2)
 assert.equal(db.prepare("SELECT count(*) n FROM players WHERE email='same@example.invalid'").get().n,0)
 const h={'X-Player':a.id,'Idempotency-Key':crypto.randomUUID()}
 const deal={id:'10-0',step:0,action:'Deal'}
 const first=await (await request('a',game,deal,h)).json()
 assert.equal(first.available,499900)
 assert.deepEqual(await (await request('a',game,deal,h)).json(),first)
 assert.equal((await request('b',game,deal,h)).status,409)
 const second={...h,'X-Player':b.id}
 assert.equal((await request('b',game,deal,second)).status,409)
 assert.deepEqual(await (await request('b',game,null,second)).json(),{available:500000,active:null})
 await request('a',profile,{...join,op:'save',name:'Nova 2',reduced:true})
 await request('a',profile,join)
 assert.equal((await account('a')).name,'Nova 2')
 assert.deepEqual((await (await request('a',game,null,h)).json()).active.cards,first.cards)
 assert.equal(db.prepare('SELECT count(*) n FROM grants').get().n,2)
})
