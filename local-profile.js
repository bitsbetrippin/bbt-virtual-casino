// Local simulation only. Never mount this handler on a public origin.
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const secret=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))))
const cookie=(token,ttl)=>'orbit='+token+'; Path=/api/practice; HttpOnly; SameSite=Strict; Max-Age='+ttl
function respond(data,status=200,session){
 const headers={'Cache-Control':'no-store'}
 if(session) headers['Set-Cookie']=session
 return Response.json(data,{status,headers})
}
export async function identity(req,db){
 const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)orbit=([a-f0-9]{64})(?:;|$)/)?.[1]
 const digest=token?await hash(token):''
 const row=token&&await db.prepare(`SELECT s.player_id AS id,p.display_name AS name,p.reduced_motion AS reduced
 FROM practice_sessions s JOIN player_profiles p USING(player_id)
 WHERE s.digest=? AND s.expires>unixepoch()`).bind(digest).first()
 return {digest,user:row||{id:'demo',name:'Guest',reduced:0}}
}
export async function profile(req,db,{digest,user}){
 if(req.method==='GET') return respond(user)
 if(req.method!=='POST'||req.headers.get('Origin')!=='http://127.0.0.1:8787') return respond({},403)
 const input=await req.json().catch(()=>null)
 if(!input||input.owner!==user.id) return respond({},409)
 const sql=(s,...args)=>db.prepare(s).bind(...args)
 const revoke=sql('DELETE FROM practice_sessions WHERE digest=? OR expires<=unixepoch()',digest)
 if(input.op==='logout'){
  await revoke.run()
  return respond({},200,cookie('',0))
 }
 const name=typeof input.name==='string'?input.name.trim():''
 const valid=/^[a-zA-Z0-9][a-zA-Z0-9 _-]{1,23}$/.test(name)&&name.toLowerCase()!=='guest'
 const batch=[revoke]
 let id,key
 if(input.op==='register'||input.op==='save'){
  if(!valid) return respond({},400)
  if(input.op==='save'&&user.id==='demo') return respond({},403)
  id=input.op==='save'?user.id:crypto.randomUUID()
  if(input.op==='register'){
   key=secret()
   // Synthetic practice identity. The insert trigger creates the profile and grant.
   batch.push(sql('INSERT INTO players(id,email,verified) VALUES(?,?,1)',id,id+'@example.invalid'),
    sql('INSERT INTO practice_keys VALUES(?,?)',id,await hash(key)))
  }
  const edit=sql('UPDATE player_profiles SET display_name=?, reduced_motion=? WHERE player_id=?',name,input.reduced===true?1:0,id)
  if(input.op==='save'){await edit.run();return respond({})}
  batch.push(edit)
 }else if(input.op==='login'&&typeof input.key==='string'&&/^[a-f0-9]{64}$/.test(input.key)){
  const row=await sql('SELECT player_id FROM practice_keys WHERE digest=?',await hash(input.key)).first()
  if(!row) return respond({},401)
  id=row.player_id
 }else return respond({},400)
 const token=secret()
 batch.push(sql('INSERT INTO practice_sessions VALUES(?,?,unixepoch()+28800)',await hash(token),id))
 await db.batch(batch)
 return respond({key},200,cookie(token,28800))
}
