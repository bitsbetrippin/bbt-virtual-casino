// The journal stores only the cards already dealt. Sample uniformly without
// replacement from the remaining multiset. No future order is sent or saved.
export const isTable=id=>typeof id==='string'&&/^[4-7]-0$/.test(id)
export const validBets=b=>Array.isArray(b)&&b.length===5&&b.some(Boolean)&&
 b.every(v=>Number.isInteger(v)&&(v===0||v>=5&&v<=2000))
const sum=a=>a.reduce((n,x)=>n+x,0)
const val=c=>Math.min(10,'23456789TJQK'.indexOf(c[0])+2)
function total(cards){
 let n=sum(cards.map(val))
 if(n<=11&&cards.some(c=>c[0]==='A'))n+=10
 return n
}
const natural=h=>!h.split&&h.cards.length===2&&total(h.cards)===21
function random(n){
 const a=new Uint32Array(1)
 do crypto.getRandomValues(a);while(a[0]>=2**32-2**32%n)
 return a[0]%n
}
function pack(decks,discard){
 const cards=Array.from({length:52*decks},(_,i)=>'23456789TJQKA'[i%13]+'♠♥♦♣'[Math.floor(i/13)%4])
 for(const c of discard){
  const index=cards.indexOf(c)
  if(index<0)throw Error('Invalid shoe history')
  cards.splice(index,1)
 }
 return cards
}
const hand=(stake,leg,cards=[])=>({cards,stake,legs:[leg],hidden:[],split:cards.length===1,done:false})
const exhausted=Symbol()
export function tableMove(s,input,draw=random){
 const move=input.action
 const decks=s.id==='7-0'?1:7
 let delta=0
 function reserve(amount){
  delta=amount
  return s.legs.push(amount)-1
 }
 const current=()=>s.groups[s.seat]?.[s.pos]
 function next(){
  s.phase='play'
  while(s.seat<5){
   const h=current()
   if(!h){s.seat++;s.pos=0;continue}
   if(!h.done&&(h.hidden.length||total(h.cards)<21))return
   s.pos++
  }
  s.phase='over'
 }
 function insurance(){
  while(s.seat<5&&!s.bets[s.seat])s.seat++
  if(s.seat<5){s.phase='insurance';return}
  s.seat=0
  if(total(s.dealer)===21)s.phase='over'
  else next()
 }
 function take(){
  if(!s.pool.length){
   if(!s.old.length)throw exhausted
   s.pool=s.old.splice(0)
  }
  return s.pool.splice(draw(s.pool.length),1)[0]
 }
 let voided=false
 try{
  if(!s.step){
   if(move!=='Deal'||!validBets(input.bets))return null
   const bets=input.bets
   Object.assign(s,{table:true,bets,seat:0,pos:0,legs:[],dealer:[],insured:[0,0,0,0,0],insuranceLeg:[],
    groups:bets.map(b=>b?[hand(b,0)]:[]),pool:pack(decks,s.old)})
   reserve(sum(bets)*100)
   for(let pass=0;pass<2;pass++){
    for(const hands of s.groups)if(hands.length)hands[0].cards.push(take())
    s.dealer.push(take())
   }
   if(s.dealer[0][0]==='A')insurance()
   else if(total(s.dealer)===21)s.phase='over'
   else next()
  }else if(s.phase==='insurance'){
   if(!['insure','pass'].includes(move))return null
   if(move==='insure'){
    const cost=s.bets[s.seat]/2
    s.insured[s.seat]=cost
    s.insuranceLeg[s.seat]=reserve(cost*100)
   }
   s.seat++;insurance()
  }else{
   const h=current(),hands=s.groups[s.seat]
   if(!h||s.phase!=='play')return null
   const blind=move==='blindSplit'||move==='blindDouble'
   if(move==='show'&&h.hidden.length)h.hidden=[]
   else if(move==='stand')h.done=true
   else if(move==='hit'){
    h.cards.push(take())
    h.done=total(h.cards)>=21
   }else if((move==='double'||move==='blindDouble')&&h.cards.length===2&&h.stake<=1000){
    h.legs.push(reserve(h.stake*100))
    h.stake*=2
    if(blind)h.hidden.push(2)
    h.cards.push(take());h.done=true
   }else if((move==='split'||move==='blindSplit')&&hands.length<5&&h.cards.length===2&&
            !h.hidden.length&&h.cards[0][0]===h.cards[1][0]){
    const other=hand(h.stake,reserve(h.stake*100),[h.cards.pop()])
    hands.splice(s.pos+1,0,other);h.split=true
    for(const part of [h,other]){
     if(blind)part.hidden.push(1)
     part.cards.push(take());part.done=part.cards[0][0]==='A'
    }
   }else return null
   next()
  }
  if(s.phase==='over'&&s.groups.flat().some(h=>!natural(h)&&total(h.cards)<=21))
   while(total(s.dealer)<17)s.dealer.push(take())
 }catch(err){
  if(err!==exhausted)throw err
  voided=true;s.phase='over'
 }
 const end=s.phase==='over'
 const stake=sum(s.legs)
 const out={table:true,move,stake,phase:s.phase,seat:s.seat,pos:s.pos,bets:s.bets,insured:s.insured,
  remaining:s.pool.length,dealer:end?s.dealer:[s.dealer[0],null],
  groups:s.groups.map(a=>a.map(h=>({stake:h.stake,split:h.split,hidden:end?[]:h.hidden,
    cards:h.cards.map((c,i)=>!end&&h.hidden.includes(i)?null:c)})))}
 let payouts
 if(!end)out.actions=[s.phase]
 else{
  const house=total(s.dealer),bj=house===21&&s.dealer.length===2
  payouts=s.legs.map(()=>0)
  out.insurancePay=s.insured.map((v,i)=>{
   const pay=v*(voided?1:bj?3:0)
   if(v)payouts[s.insuranceLeg[i]]=pay*100
   return pay
  })
  s.groups.forEach((a,i)=>a.forEach((h,j)=>{
   const n=total(h.cards)
   const rate=voided?1:natural(h)?(bj?1:2.5):n>21||bj?0:house>21||n>house?2:n===house?1:0
   for(const leg of h.legs)payouts[leg]+=s.bets[i]*100*rate
   Object.assign(out.groups[i][j],{pay:h.stake*rate,result:rate===1?'push':rate?'win':'lose'})
  }))
  out.gross=sum(payouts)
  out.voided=voided
  out.shuffle=voided||decks===1||s.pool.length<=91
  out.discard=out.shuffle?[]:[...s.old,...s.dealer,...s.groups.flatMap(a=>a.flatMap(h=>h.cards))]
 }
 return {out,delta,payouts}
}

const latest="SELECT max(rowid) FROM reservations WHERE player_id=? AND game=? AND ruleset='blackjack-v2'"
export async function history(sql,owner,id){
 return sql(`SELECT r.rowid AS seq,json_extract(a.response,'$.discard') AS used
  FROM reservations r JOIN practice_actions a USING(round_id)
  WHERE r.rowid=(${latest}) ORDER BY a.step DESC LIMIT 1`,owner,id).first()
}
export async function tableBatch(s,input,owner,key,sql,batch){
 let prior
 if(!s.step){
  prior=await history(sql,owner,s.id)
  s.old=JSON.parse(prior?.used??'[]')
 }
 const result=tableMove(s,input)
 if(!result)return null
 const {out,delta,payouts}=result
 const leg=i=>i?s.round+'-extra-'+i:s.round
 if(!s.step){
  batch.push(sql(`INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake)
    VALUES(?,?,?,?,'blackjack-v2',CASE WHEN COALESCE((${latest}),0)=?
     AND NOT EXISTS(SELECT 1 FROM practice_active WHERE player_id=?) THEN ? ELSE NULL END)`,
    s.round,owner,key,s.id,owner,s.id,prior?.seq??0,owner,delta))
 }else if(delta)batch.push(sql("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES(?,?,?,?,'blackjack-extra-v2',?)",leg(s.legs.length-1),owner,key,s.id,delta))
 if(payouts){
  if(payouts.length>51||!payouts.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid blackjack return')
  payouts.forEach((n,i)=>batch.push(sql('INSERT INTO receipts(round_id,kind,gross) VALUES(?,?,?)',leg(i),out.voided?'refund':'settled',n)))
 }
 return out
}
