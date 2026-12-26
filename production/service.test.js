import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schema} from './schema.js'
import {createService} from './service.js'

const origin = 'https://orbital.example.test'
const flags = {async limit(){return {success:true}}}

// This double exercises session/ledger state only. Browser CI runs real WebAuthn.
function fixture() {
  const {db,adapter} = schema()
  const service = createService({
    async generateRegistrationOptions({userID,rpID}) {
      assert.equal(rpID,'orbital.example.test')
      return {user:{id:Buffer.from(userID).toString('base64url')},challenge:crypto.randomUUID()}
    },
    async generateAuthenticationOptions() { return {challenge:crypto.randomUUID()} },
    async verifyRegistrationResponse({response,expectedChallenge,requireUserVerification}) {
      return {verified:requireUserVerification && response.challenge===expectedChallenge,
        registrationInfo:{userVerified:true,credential:{id:response.id,counter:0,publicKey:new Uint8Array([1,2])}}}
    },
    async verifyAuthenticationResponse({response,expectedChallenge,expectedOrigin,credential,requireUserVerification}) {
      return {verified:expectedOrigin===origin && requireUserVerification && response.challenge===expectedChallenge,
        authenticationInfo:{newCounter:credential.counter+1,userVerified:true}}
    }
  })
  const env = {CASINO_ORIGIN:origin,CASINO_DB:adapter,ALLOW_PUBLIC_PLAY:'true',AUTH_LIMIT:flags,PLAY_LIMIT:flags}
  function browser() {
    const cookies = new Map()
    const call = async (path,body,headers={},settings=env) => {
      const method = body ? 'POST':'GET'
      const req = new Request(origin+'/api/'+path,{method,body:body?JSON.stringify(body):undefined,
        headers:{'X-Casino':'1',Origin:origin,Cookie:[...cookies].map(x=>x.join('=')).join('; '),...headers}})
      const res = await service.fetch(req,settings)
      for (const cookie of res.headers.getSetCookie()) {
        assert.match(cookie,/^__Host-.*; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=/)
        const [k,v] = cookie.split(';')[0].split('=')
        if (v) cookies.set(k,v)
        else cookies.delete(k)
      }
      return res
    }
    return {call,cookies}
  }
  return {db,env,browser}
}

test('public auth fails closed, consumes challenges, verifies before credit and revokes sessions',async () => {
  const {db,browser,env}=fixture()
  const {call,cookies}=browser()
  assert.equal((await call('practice')).status,404)
  assert.equal((await call('game/profile')).status,401)
  assert.equal((await call('auth/options',{action:'login'},{Origin:'https://site.example'})).status,403)
  assert.equal((await call('auth/session',null,{}, {...env,ALLOW_PUBLIC_PLAY:'false'})).status,404)
  assert.equal((await call('auth/options',{action:'login'},{},{...env,AUTH_LIMIT:{limit:()=>({success:false})}})).status,429)
  const options=async action=>(await call('auth/options',{action})).json()
  const create=await options('create')
  const id='test-id'
  const handle=create.user.id
  assert.equal((await call('auth/finish',{id,challenge:create.challenge})).status,200)
  assert.equal((await call('game/profile')).status,401)
  assert.equal(db.prepare('SELECT count(*) AS n FROM grants').get().n,0)
  const login=async (challenge,userHandle=handle)=>call('auth/finish',{id,challenge,response:{userHandle}})
  assert.equal((await login((await options('login')).challenge,'other')).status,401)
  const expired=await options('login')
  db.exec('UPDATE public_challenges SET expires=1')
  assert.equal((await login(expired.challenge)).status,401)
  const challenge=(await options('login')).challenge
  const oldFlow=cookies.get('__Host-orbit-challenge')
  assert.equal((await login(challenge)).status,200)
  cookies.set('__Host-orbit-challenge',oldFlow)
  assert.equal((await login(challenge)).status,401)
  const owner=(await (await call('game/profile')).json()).id
  const profile={owner,name:'Orbit tester',op:'register'}
  for(let i=0;i<2;i++) assert.equal((await call('game/profile',profile)).status,200)
  assert.equal(db.prepare('SELECT count(*) AS n FROM grants').get().n,1)
  assert.equal((await call('game',null,{'X-Player':'other'})).status,409)
  const headers={'X-Player':owner,'Idempotency-Key':crypto.randomUUID()}
  const spin={id:'0-0',action:'Spin',step:0}
  const first=await (await call('game',spin,headers)).json()
  assert.equal(first.available,500000-100+first.gross)
  assert.deepEqual(await (await call('game',spin,headers)).json(),first)
  assert.equal((await call('game',{...spin,id:'0-1'},headers)).status,409)
  const session=cookies.get('__Host-orbit-session')
  assert.equal(db.prepare('SELECT digest FROM public_sessions').get().digest===session,false)
  assert.equal((await call('auth/logout',{})).status,200)
  cookies.set('__Host-orbit-session',session)
  assert.equal((await call('game/profile')).status,401)
  assert.equal((await login((await options('login')).challenge)).status,200)
  db.exec('UPDATE public_sessions SET expires=1')
  assert.equal((await call('game/profile')).status,401)
  db.close()
})
