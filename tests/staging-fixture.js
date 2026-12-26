// Test process only. No HTTP listener, live credentials or real player data.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import {generateKeyPair,SignJWT} from 'jose'
import {preview} from '../staging.js'

export async function setup(external){
 const db=new DatabaseSync(':memory:')
 for(const f of readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())
  db.exec(readFileSync('migrations/'+f,'utf8'))
 const adapter={
  prepare(query){
   const stmt=db.prepare(query)
   const bind=(...args)=>({first:()=>stmt.get(...args)??null,run:()=>stmt.run(...args)})
   return {...bind(),bind}
  },
  batch(statements){
   db.exec('BEGIN')
   try{for(const s of statements) s.run();db.exec('COMMIT')}
   catch(error){db.exec('ROLLBACK');throw error}
  }
 }
 const {privateKey,publicKey}=await generateKeyPair('RS256')
 const app=preview(()=>publicKey)
 const env={ACCESS_ISSUER:'https://fixture.cloudflareaccess.com',ACCESS_AUD:'fixture',
  CASINO_ORIGIN:'https://stage.invalid',ALLOW_STAGING_PLAY:'true',CASINO_DB:external||adapter}
 const sign=sub=>new SignJWT({type:'app',sub,email:'same@example.invalid'})
  .setIssuer(env.ACCESS_ISSUER).setAudience(env.ACCESS_AUD).setIssuedAt().setExpirationTime('5m')
  .setProtectedHeader({alg:'RS256'}).sign(privateKey)
 const tokens={a:await sign('alpha'),b:await sign('beta')}
 const request=(who,path,body,headers={},config=env)=>app.fetch(new Request(env.CASINO_ORIGIN+path,{
  method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
  headers:{'Cf-Access-Jwt-Assertion':tokens[who]||'invalid',origin:env.CASINO_ORIGIN,'x-casino':'1',...headers}
 }),config)
 return {db,env,request}
}
