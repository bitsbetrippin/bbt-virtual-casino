// Isolated loopback-only entry point. Never bind to a shared database.
import {activatePlayer} from './activation.js'
import worker from './worker.js'

export function result(n) {
  const reels = [Math.floor(n/25), Math.floor(n/5)%5, n%5]
  const distinct = new Set(reels).size
  const gross = distinct === 1 ? (n === 124 ? 2000 : 1000) : distinct === 2 ? 100 : 0
  return {reels,gross}
}

function draw(){
  const byte = new Uint8Array(1)
  do { crypto.getRandomValues(byte) } while (byte[0] >= 250)
  return byte[0] % 125
}

const reply = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,{DB}) {
  const url = new URL(req.url)
  if(url.pathname !== '/api/practice') return worker.fetch(req)
  if(url.origin !== 'http://127.0.0.1:8787' || req.headers.get('Host') !== url.host ||
     req.headers.get('X-Practice') !== '1') return reply({},403)
  const sql = (query,...args)=>DB.prepare(query).bind(...args)
  const balance = async()=> (await DB.prepare("SELECT available FROM balances WHERE player_id='demo'").first()).available
  if(req.method === 'GET'){
   await DB.prepare("INSERT OR IGNORE INTO players(id,email) VALUES('demo','demo@example.invalid')").run()
   await activatePlayer(DB,{playerId:'demo',verifiedEmail:'demo@example.invalid'})
   return reply({available:await balance()})
  }
  if(req.method !== 'POST' || req.headers.get('Origin') !== url.origin) return reply({},403)
  const key = req.headers.get('Idempotency-Key')
  if(!key || !/^[0-9a-f-]{36}$/.test(key)) return reply({},400)
  const lookup = ()=>sql("SELECT outcome FROM practice_spins JOIN reservations USING(round_id) WHERE player_id='demo' AND request_id=?",key).first()
  let row = await lookup()
  if(!row){
   const id = crypto.randomUUID(), n = draw()
   try {
    await DB.batch([
     sql("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES(?,'demo',?,'classic777','practice-v1',100)",id,key),
     sql("INSERT INTO receipts(round_id,kind,gross) VALUES(?,'settled',?)",id,result(n).gross),
     sql("INSERT INTO practice_spins VALUES(?,?)",id,n)
    ])
    row = {outcome:n}
   } catch(error){
    row = await lookup()
    if(!row){
     if(await balance()<100) return reply({},409)
     throw error
    }
   }
  }
  return reply({...result(row.outcome),available:await balance()})
 }
}
