import {identity,profile} from './local-profile.js'
// Isolated loopback-only entry point. Never bind to a shared database.
import {activatePlayer} from './activation.js'
import worker from './worker.js'

import {rounds} from './rounds.js'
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
  if(owner==='demo'&&req.method==='GET'){
   await DB.prepare("INSERT OR IGNORE INTO players(id,email) VALUES('demo','demo@example.invalid')").run()
   await activatePlayer(DB,{playerId:'demo',verifiedEmail:'demo@example.invalid'})
  }
  return rounds(req,DB,owner)
 }
}
