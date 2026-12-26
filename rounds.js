import {isTable,validBets,history,tableBatch} from './blackjack.js'
import {video,validPoker} from './public/poker-rules.js'
import {bets,isTwin} from './public/twin-rules.js'
import {advance} from './games.js'
import {forgeId,forgeBet} from './public/forge-rules.js'
const reply = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
// Both entry points authenticate and choose the wallet before calling here.
export async function rounds(req,DB,owner,bindIntent=false){
  const sql = (query,...args)=>DB.prepare(query).bind(...args)
  const balance = async()=> (await sql("SELECT available FROM balances WHERE player_id=?",owner).first()).available
  const active=()=>sql("SELECT * FROM practice_active WHERE player_id=?",owner).first()
  if(req.method === 'GET'){
   const data={available:await balance(),active:JSON.parse((await active())?.response||"null")}
   if(new URL(req.url).searchParams.get('pots')==='forge'){
    const row=await sql(`SELECT json_group_object(r.stake,json_extract(a.response,'$.pot')) AS pots
     FROM reservations r JOIN practice_actions a ON a.request_id=r.request_id
     WHERE r.rowid IN (SELECT max(rowid) FROM reservations WHERE player_id=? AND game=? GROUP BY stake)`,owner,forgeId).first()
    data.pots=JSON.parse(row.pots)
   }
   if(new URL(req.url).searchParams.get('pots')==='twin'){
    const row=await sql(`SELECT json_group_object(r.game||':'||r.stake,json_extract(a.response,'$.pot')) AS pots
     FROM reservations r JOIN practice_actions a ON a.request_id=r.request_id
     WHERE r.rowid IN (SELECT max(rowid) FROM reservations WHERE player_id=? AND game IN ('0-4','0-5') GROUP BY game,stake)`,owner).first()
    data.pots=JSON.parse(row.pots)
   }
   const table=new URL(req.url).searchParams.get('shoe')
   if(isTable(table)){
    const row=await history(sql,owner,table)
    data.remaining=table==='7-0'?52:364-JSON.parse(row?.used??'[]').length
   }
   return reply(data)
  }
  if(req.method !== 'POST' || req.headers.get('Origin') !== new URL(req.url).origin) return reply({},403)
  const key = req.headers.get('Idempotency-Key')
  if(!key || !/^[0-9a-f-]{36}$/.test(key)) return reply({},400)
  const input=await req.json().catch(()=>null)
  if(!input||typeof input.action!=='string') return reply({},400)
  const forge=input.id===forgeId
  if(!forge&&(input.denom!==undefined||input.level!==undefined))return reply({},400)
  const classic=input.lines!==undefined||input.unit!==undefined
  const fields=[input.id,input.round??null,input.step,input.action]
  const bj=isTable(input.id)
  if(input.bets!==undefined){
   if(!bj||input.step!==0||input.round!==undefined||!validBets(input.bets))return reply({},400)
   fields.push(input.bets)
  }
  if(bj&&classic)return reply({},400)
  const vp=video(input.id)
  if(input.coin!==undefined||input.count!==undefined){
   if(!vp||input.step!==0||!validPoker(input.coin,input.count))return reply({},400)
   fields.push(input.coin,input.count)
  }
  if(vp&&(classic||input.step===0&&input.round!==undefined))return reply({},400)
  const twin=isTwin(input.id)
  if(twin){
   if(classic||(input.step===0?(!bets.includes(input.bet)||input.round!==undefined):input.bet!==undefined))return reply({},400)
   fields.push(input.bet)
  }else if(input.bet!==undefined)return reply({},400)
  if(forge){
   if(classic||input.step===0&&(!forgeBet(input.denom,input.level)||input.round!==undefined)||
      input.step!==0&&(input.denom!==undefined||input.level!==undefined))return reply({},400)
   fields.push(input.denom,input.level)
  }
  if(classic) fields.push(input.lines,input.unit)
  const intent=JSON.stringify(fields)
  const lookup=()=>sql(`SELECT a.response${bindIntent?',i.intent':''} FROM practice_actions a
    JOIN reservations r USING(round_id) ${bindIntent?'LEFT JOIN public_requests i ON i.request_id=a.request_id':''}
    WHERE a.request_id=? AND r.player_id=?`,key,owner).first()
  const replay=async row=>{
   const saved=JSON.parse(row.response)
   if(bindIntent&&row.intent!==intent) return reply({},409)
   if(saved.table&&(saved.id!==input.id||saved.move!==input.action||saved.step!==input.step+1||
      (input.step===0?JSON.stringify(input.bets)!==JSON.stringify(saved.bets):saved.round!==input.round)))return reply({},409)
   if((vp||video(saved.id))&&(saved.id!==input.id||saved.step!==input.step+1||
      (input.step===0?(input.action!=='Deal'||(input.coin??100)!==(saved.coin??100)||(input.count??1)!==(saved.count??1)):
       input.round!==saved.round||saved.move&&input.action!==saved.move)))return reply({},409)
   if((twin||isTwin(saved.id))&&(saved.id!==input.id||saved.move!==input.action||
     saved.step!==input.step+1||(input.step===0?saved.stake!==input.bet:saved.round!==input.round)))return reply({},409)
   if((forge||saved.id===forgeId)&&(saved.id!==input.id||saved.move!==input.action||
     saved.step!==input.step+1||(input.step===0?(saved.denom!==input.denom||saved.level!==input.level):saved.round!==input.round)))return reply({},409)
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
  // Existing Alpha 14 hands finish under their original rules.
  if(bj&&(!running||state.table)){
   const batch=[]
   const out=await tableBatch(state,input,owner,key,sql,batch)
   if(!out)return reply({},400)
   const round=state.round
   const response=JSON.stringify({...out,id:state.id,round,step:++state.step})
   batch.push(sql('INSERT INTO practice_actions VALUES(?,?,?,?)',key,round,state.step,response))
   if(bindIntent)batch.push(sql('INSERT INTO public_requests(request_id,intent) VALUES(?,?)',key,intent))
   if(out.gross!==undefined){
    if(running)batch.push(sql('DELETE FROM practice_active WHERE round_id=?',round))
   }else if(running)batch.push(sql('UPDATE practice_active SET state=?,response=? WHERE round_id=?',JSON.stringify(state),response,round))
   else batch.push(sql('INSERT INTO practice_active VALUES(?,?,?,?)',owner,round,JSON.stringify(state),response))
   try{await DB.batch(batch)}catch(err){
    const retry=await lookup()
    if(retry)return replay(retry)
    if(/UNIQUE|insufficient|reservation already|NOT NULL/.test(String(err)))return reply({},409)
    throw err
   }
   return replay({response,intent})
  }
  // Pot progress is the last immutable opening receipt for this player
  // and total stake. Compare the same row inside the reservation batch.
  const lastSQL='SELECT max(rowid) FROM reservations WHERE player_id=? AND game=? AND stake=?'
  const priorPot=async stake=>sql(`SELECT r.rowid AS seq,json_extract(a.response,'$.pot') AS pot
   FROM reservations r JOIN practice_actions a ON r.request_id=a.request_id
   WHERE r.rowid=(${lastSQL})`,owner,input.id,stake).first()
  let previousPot
  if((forge||twin)&&!running){
   previousPot=await priorPot(twin?input.bet:forgeBet(input.denom,input.level))
   state.pot=twin?JSON.parse(previousPot?.pot??'null'):previousPot?.pot??0
  }
  const prior=state.units||1
  const output=advance(state,input.action,input)
  if(!output) return reply({},400)
  const {id,round}=state
  // Derive exposure only from the server engine. Each increase requires a
  // separate reservation in the same transaction as the action and state.
  // Classic settles one atomic reservation for all lines, in minor units.
  if(vp||forge||twin)output.move=input.action
  const stake=vp||classic||forge||twin?output.stake:100
  const units=vp||classic||forge||twin?1:(output.stake??100)/100
  if(!Number.isInteger(units)||units<prior||units>prior+(state.challenge?2:1)||units>(state.challenge?9:5)) throw Error('Invalid stake transition')
  state.units=units
  const response=JSON.stringify({...output,id,round,step:++state.step})
  const batch=[]
  const leg=i=>i===0?round:round+'-extra-'+i
  if((forge||twin)&&!running){
   // A stale opening must fail the entire batch, including the action.
   batch.push(sql(`INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake)
    VALUES(?,?,?,?,?,CASE WHEN COALESCE((${lastSQL}),0)=?
      AND NOT EXISTS (SELECT 1 FROM practice_active WHERE player_id=?) THEN ? ELSE NULL END)`,
    round,owner,key,id,twin?'twin-strike-v1':'cloverforge-v1',owner,id,stake,previousPot?.seq??0,owner,stake))
  }else for(let i=running?prior:0;i<units;i++){
   const requestId=running&&i>prior?key+'-raise':key
   batch.push(sql("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES(?,?,?,?,?,?)",leg(i),owner,requestId,id,vp?'video-poker-v2':classic?'classic-777-v1':'floor-v4',stake))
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
   if((forge||twin)&&!running&&(await priorPot(stake))?.seq!==previousPot?.seq)return reply({},409)
   if(await balance()<stake||running||await active()||String(error).includes('UNIQUE')) return reply({},409)
   throw error
  }
  return replay({response,intent})
 }
