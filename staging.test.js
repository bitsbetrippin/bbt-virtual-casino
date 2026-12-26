import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPair,SignJWT} from 'jose'
import {preview} from './staging.js'

test('staging denies missing configuration and invalid identities before reading assets',async()=>{
 const {privateKey,publicKey}=await generateKeyPair('RS256')
 const worker=preview(()=>publicKey)
 let reads=0
 const env={ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'test-app',ASSETS:{fetch:r=>{
  reads++
  assert.equal(r.headers.get('Cookie'),null)
  assert.equal(r.headers.get('Cf-Access-Jwt-Assertion'),null)
  return new Response('preview')
 }}}
 const sign=(overrides={})=>new SignJWT({type:'app',email:'pilot@example.invalid',sub:'test',iss:env.ACCESS_ISSUER,aud:env.ACCESS_AUD,exp:Math.floor(Date.now()/1000)+60,...overrides})
  .setProtectedHeader({alg:'RS256'}).setIssuedAt().sign(privateKey)
 const call=(jwt,path='/',config=env)=>worker.fetch(new Request('https://preview.invalid'+path,{headers:jwt?{'Cf-Access-Jwt-Assertion':jwt,Cookie:'test=1'}:{}}),config)
 assert.equal((await call(null,'/',{})).status,503)
 assert.equal((await call()).status,401)
 for(const jwt of ['invalid',await sign({aud:'wrong'}),await sign({iss:'https://wrong.invalid'}),await sign({exp:1}),await sign({email:''})]){
  assert.equal((await call(jwt,'/cabinets.webp')).status,403)
 }
 assert.equal(reads,0)
 const token=await sign()
 assert.equal((await call(token,'/api/practice')).status,404)
 assert.equal((await (await call(token,'/api/health')).json()).play,false)
 assert.equal(await (await call(token)).text(),'preview')
 assert.equal(reads,1)
})
