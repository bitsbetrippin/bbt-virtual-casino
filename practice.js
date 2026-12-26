import {identity,profile} from './local-profile.js'
// Isolated loopback-only entry point. Never bind to a shared database.
import {activatePlayer} from './activation.js'
import worker from './worker.js'

import {advance} from './games.js'
export {result} from './games.js'
const reply = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,{DB}) {
  const url = new URL(req.url)
  if(!['/api/practice','/api/practice/profile'].includes(url.pathname)) return worker.fetch(req)
  if(url.origin !== 'http://127.0.0.1:8787' || req.headers.get('Host') !== url.host ||
     req.headers.get('X-Practice') !== '1') return reply({},403)
  const session=await identity(req,DB)
  if(url.pathname.endsWith('/profile')) return profile(req,DB,session)
  const owner=session.user.id
  if((req.headers.get('X-Player')||'demo')!==owner) return reply({},409)
  const sql = (query,...args)=>DB.prepare(query).bind(...args)
  const balance = async()=> (await sql("SELECT available FROM balances WHERE player_id=?",owner).first()).available
  const active=()=>sql("SELECT * FROM practice_active WHERE player_id=?",owner).first()
  if(req.method === 'GET'){
   if(owner==='demo'){
   await DB.prepare("INSERT OR IGNORE INTO players(id,email) VALUES('demo','demo@example.invalid')").run()
   await activatePlayer(DB,{playerId:'demo',verifiedEmail:'demo@example.invalid'})
   }
   return reply({available:await balance(),active:JSON.parse((await active())?.response||"null")})
  }
  if(req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return reply({},403)
  const key = req.headers.get('Idempotency-Key')
  if(!key || !/^[0-9a-f-]{36}$/.test(key)) return reply({},400)
  const lookup=()=>sql('SELECT a.response FROM practice_actions a JOIN reservations r USING(round_id) WHERE a.request_id=? AND r.player_id=?',key,owner).first()
  const replay=async row=>reply({...JSON.parse(row.response),available:await balance()})
  const previous=await lookup()
  if(previous) return replay(previous)
  const running=await active()
  const input=await req.json().catch(()=>null)
  if(!input||typeof input.action!=='string') return reply({},400)
  if(running?.round_id!==input.round) return reply({},409)
  const state=running?JSON.parse(running.state):{id:input.id,round:crypto.randomUUID(),step:0}
  if(state.id!==input.id||state.step!==input.step) return reply({},409)
  const prior=state.units||1
  const output=advance(state,input.action)
  if(!output) return reply({},400)
  const {id,round}=state
  // Derive exposure only from the server engine. Each increase requires a
  // separate reservation in the same transaction as the action and state.
  const units=(output.stake??100)/100
  if(!Number.isInteger(units)||units<prior||units>prior+(state.challenge?2:1)||units>(state.challenge?9:5)) throw Error('Invalid stake transition')
  state.units=units
  const response=JSON.stringify({...output,id,round,step:++state.step})
  const batch=[]
  const leg=i=>i===0?round:round+'-extra-'+i
  for(let i=running?prior:0;i<units;i++){
   const requestId=running&&i>prior?key+'-raise':key
   batch.push(sql("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES(?,?,?,?,'floor-v4',100)",leg(i),owner,requestId,id))
  }
  batch.push(sql('INSERT INTO practice_actions VALUES(?,?,?,?)',key,round,state.step,response))
  if(output.gross!==undefined){
   const payouts=output.payouts||Array(units).fill(output.gross/units)
   if(payouts.length!==units||!payouts.every(Number.isInteger)||payouts.reduce((a,b)=>a+b,0)!==output.gross) throw Error('Invalid settlement')
   payouts.forEach((amount,i)=>batch.push(sql("INSERT INTO receipts(round_id,kind,gross) VALUES(?,'settled',?)",leg(i),amount)))
   if(running) batch.push(sql('DELETE FROM practice_active WHERE round_id=?',round))
  }else if(running) batch.push(sql('UPDATE practice_active SET state=?,response=? WHERE round_id=?',JSON.stringify(state),response,round))
  else batch.push(sql("INSERT INTO practice_active VALUES(?,?,?,?)",owner,round,JSON.stringify(state),response))
  try { await DB.batch(batch) }
  catch(error){
   const retry=await lookup()
   if(retry) return replay(retry)
   if(await balance()<100||running||await active()||String(error).includes('UNIQUE')) return reply({},409)
   throw error
  }
  return replay({response})
 }
}
