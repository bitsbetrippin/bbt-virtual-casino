import {advance} from './games.js'
const reply = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
// Both entry points authenticate and choose the wallet before calling here.
export async function rounds(req,DB,owner,bindIntent=false){
  const sql = (query,...args)=>DB.prepare(query).bind(...args)
  const balance = async()=> (await sql("SELECT available FROM balances WHERE player_id=?",owner).first()).available
  const active=()=>sql("SELECT * FROM practice_active WHERE player_id=?",owner).first()
  if(req.method === 'GET'){
   return reply({available:await balance(),active:JSON.parse((await active())?.response||"null")})
  }
  if(req.method !== 'POST' || req.headers.get('Origin') !== new URL(req.url).origin) return reply({},403)
  const key = req.headers.get('Idempotency-Key')
  if(!key || !/^[0-9a-f-]{36}$/.test(key)) return reply({},400)
  const input=await req.json().catch(()=>null)
  if(!input||typeof input.action!=='string') return reply({},400)
  const classic=input.lines!==undefined||input.unit!==undefined
  const fields=[input.id,input.round??null,input.step,input.action]
  if(classic) fields.push(input.lines,input.unit)
  const intent=JSON.stringify(fields)
  const lookup=()=>sql(`SELECT a.response${bindIntent?',i.intent':''} FROM practice_actions a
    JOIN reservations r USING(round_id) ${bindIntent?'LEFT JOIN public_requests i ON i.request_id=a.request_id':''}
    WHERE a.request_id=? AND r.player_id=?`,key,owner).first()
  const replay=async row=>{
   const saved=JSON.parse(row.response)
   if(bindIntent&&row.intent!==intent) return reply({},409)
   if((classic||saved.lines!==undefined)&&(saved.id!==input.id||saved.unit!==input.unit||
      saved.lines!==input.lines||input.action!=='Spin'||input.step!==0||input.round!=null)) return reply({},409)
   return reply({...saved,available:await balance()})
  }
  const previous=await lookup()
  if(previous) return replay(previous)
  const running=await active()
  if(running?.round_id!==input.round) return reply({},409)
  const state=running?JSON.parse(running.state):{id:input.id,round:crypto.randomUUID(),step:0}
  if(state.id!==input.id||state.step!==input.step) return reply({},409)
  const prior=state.units||1
  const output=advance(state,input.action,input)
  if(!output) return reply({},400)
  const {id,round}=state
  // Derive exposure only from the server engine. Each increase requires a
  // separate reservation in the same transaction as the action and state.
  // Classic settles one atomic reservation for all lines, in minor units.
  const stake=classic?output.stake:100
  const units=classic?1:(output.stake??100)/100
  if(!Number.isInteger(units)||units<prior||units>prior+(state.challenge?2:1)||units>(state.challenge?9:5)) throw Error('Invalid stake transition')
  state.units=units
  const response=JSON.stringify({...output,id,round,step:++state.step})
  const batch=[]
  const leg=i=>i===0?round:round+'-extra-'+i
  for(let i=running?prior:0;i<units;i++){
   const requestId=running&&i>prior?key+'-raise':key
   batch.push(sql("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES(?,?,?,?,?,?)",leg(i),owner,requestId,id,classic?'classic-777-v1':'floor-v4',stake))
  }
  batch.push(sql('INSERT INTO practice_actions VALUES(?,?,?,?)',key,round,state.step,response))
  if(bindIntent) batch.push(sql('INSERT INTO public_requests(request_id,intent) VALUES(?,?)',key,intent))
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
   if(await balance()<stake||running||await active()||String(error).includes('UNIQUE')) return reply({},409)
   throw error
  }
  return replay({response,intent})
 }
