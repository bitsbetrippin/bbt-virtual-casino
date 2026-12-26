import {bets,factors,score} from './public/twin-rules.js'

export const initialPot=()=>({charge:0,tracks:[[2,'BOOST',1],[5,'CELL',3]]})
function spin(pot,stake,free,random){
 const token=()=>[1,1,2,2,3,5,'BOOST','CELL','RANK',1,2,1][random(12)]
 const next=Array.from({length:15},()=>random(10000)<(free?600:24)?6:random(4))
 for(let side=0;side<2;side++){
  if(random(1000)<(free?590:35)) next[random(3)*5+side*4]=4+side
 }
 const drops=[token(),token()]
 const tracks=pot.tracks.map((lane,i)=>[drops[i],...lane.slice(0,2)])
 const grid=next.slice(), wilds=[null,null], refills=[null,null]
 let charge=next.filter(s=>s===6).length, extra=0, mult=1
 for(let side=0;side<2;side++){
  const row=Math.floor(next.indexOf(4+side)/5)
  if(row<0)continue
  const value=tracks[1-side][row]
  if(value==='CELL')charge+=2
  else if(value==='BOOST')mult*=2
  else extra+=value==='RANK'?5:value
  wilds[side]=1+random(3)
  grid[row*5+wilds[side]]=7
  tracks[1-side][row]=refills[side]=token()
 }
 const pay=stake*(score(grid).winnings*mult+extra)
 return {next,drops,wilds,refills,pay,charge,tracks}
}

// A feature is one continuation of its paid round. Resolve the whole
// sequence atomically before playback so disconnects cannot reroll it.
export function playTwin(state,action,input,random){
 if(!state.step){
  if(action!=='Spin'||!bets.includes(input.bet))return null
  const stake=state.stake=input.bet
  const before=state.pot??initialPot()
  const spinResult=spin(before,stake,false,random)
  const units=before.charge+spinResult.charge
  const pot=state.pot={charge:units%6,tracks:spinResult.tracks}
  state.base=spinResult.pay
  return {stake,before,spin:spinResult,pot,...(units>=6?{actions:['free','climb']}:{gross:state.base})}
 }
 if(state.step!==1||!['free','climb'].includes(action))return null
 const {stake,base,pot}=state
 let total=0
 const series=[],hits=[]
 if(action==='free'){
  let lane=pot,allowed=6
  while(series.length<allowed){
   lane=spin(lane,stake,true,random)
   series.push(lane)
   total+=lane.pay
   if(lane.charge>=2&&allowed<12)allowed+=2
  }
 }else{
  let shields=3,level=0
  while(shields&&level<6){
   const hit=random(100)<29
   hits.push(hit)
   if(hit)level++
   else shields--
  }
  total=stake*factors[level]
 }
 return {stake,pot,base,series,hits,total,gross:base+total}
}
