import {rounds} from './rounds.js'

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})

// Pseudonymous stable identifier, derived only from validated Access claims.
// A change of issuer is an identity migration, not an email-based merge.
export async function accountId({iss,sub}){
 const bytes=new TextEncoder().encode(JSON.stringify([iss,sub]))
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 return 'access-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}

export async function hosted(req,db,claims,bindIntent=false){
 const url=new URL(req.url)
 if(req.headers.get('X-Casino')!=='1') return reply({},403)
 if(!['GET','POST'].includes(req.method)) return reply({},405)
 if(req.method==='POST'&&req.headers.get('Origin')!==url.origin) return reply({},403)
 const id=await accountId(claims)
 const sql=(s,...params)=>db.prepare(s).bind(...params)
 const current=()=>sql(`SELECT p.player_id AS id,p.display_name AS name,p.reduced_motion AS reduced
  FROM player_profiles p JOIN players a ON a.id=p.player_id WHERE a.verified=1 AND p.player_id=?`,id).first()
 const player=await current()
 if(url.pathname==='/api/game'){
  if(!player) return reply({error:'registration required'},403)
  if(req.headers.get('X-Player')!==id) return reply({},409)
  return rounds(req,db,id,bindIntent)
 }
 if(req.method==='GET') return reply(player||{id,registered:false})
 const input=await req.json().catch(()=>null)
 if(!input||input.owner!==id) return reply({},409)
 const name=typeof input.name==='string'?input.name.trim():''
 if(!/^[a-zA-Z0-9][a-zA-Z0-9 _-]{1,23}$/.test(name)||name.toLowerCase()==='guest') return reply({},400)
 const edit=sql('UPDATE player_profiles SET display_name=?,reduced_motion=? WHERE player_id=?',name,input.reduced===true?1:0,id)
 if(input.op==='register'){
  if(player) return reply(player)
  // The profile and grant are created by the same insert trigger as in local D1.
  // The synthetic alias satisfies the legacy schema without storing a real email.
  try{
   await db.batch([sql('INSERT INTO players(id,email,verified) VALUES(?,?,1)',id,id+'@example.invalid'),edit])
  }catch(error){
   const winner=await current()
   if(winner) return reply(winner)
   throw error
  }
 }else if(input.op==='save'&&player) await edit.run()
 else return reply({},400)
 return reply(await current())
}
