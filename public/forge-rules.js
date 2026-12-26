// Cloverforge v1. Board arrays are column-major. Money uses integer minor
// units. Only the authenticated Worker can commit an outcome on the floor.
export const forgeId='0-3'
export const denominations=[1,5,10,25,100,200,500]
export const labels=['Finn','Harp','Horn','Horseshoe','Ruby','Amethyst','Diamond','Amber','Wild','Hammers','Key','Coin']
export const pays=[[54,98,160],[40,80,140],[24,64,120],[20,47,100],[15,32,66],[10,24,54],[9,18,40],[5,14,28]]
export const frequencies=[5,7,9,11,14,16,18,20]
export const modes=['Bloom','Blaze','Gale']
export const tiers=['Mini','Minor','Major','Grand']
export const prizes=[8,25,100,500]
export const chances=[8000,1800,190,10]
export const strikeRate=40
export const specials={hammer:14,key:8,coin:12,wild:7,freeCoin:14}
export const potSize=12
export const forgeBet=(d,l)=>denominations.includes(d)&&Number.isInteger(l)&&l>=1&&l<=5?88*d*l:0
export const modeRule=['Five rows · 3,125 ways','Double all way wins','One extra wild on reel 2']
export function weighted(value,weights){
 for(let i=0;i<weights.length;i++){
  if(value<weights[i])return i
  value-=weights[i]
 }
 throw RangeError('Outside distribution')
}
function shuffle(list,random){
 for(let i=list.length-1;i>0;i--){
  const j=random(i+1)
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
export function score(grid,double=false){
 const wins=[]
 let credits=0
 for(let id=0;id<8;id++){
  let count=0,ways=1
  for(const col of grid){
   const matches=col.filter(n=>n===id||n===8).length
   if(!matches)break
   count++;ways*=matches
  }
  if(count<3)continue
  const amount=pays[id][count-3]*ways*(double?2:1)
  wins.push({id,count,ways,amount})
  credits+=amount
 }
 return {credits,wins}
}
function column(r,mode,random){
 const free=!!mode
 const height=mode==='Bloom'?5:4
 const {hammer,key,coin,wild,freeCoin}=specials
 let t=random(100),special=null
 if(!free&&(t-=hammer)<0)special=9
 else if(!free&&(t-=key)<0)special=10
 else if((t-=free?freeCoin:coin)<0)special=11
 else if(r&&t<wild)special=8
 const col=special===null?[]:[special]
 // In free games ordinary symbols on the same reel are distinct. Their
 // individual marginal weights stay identical to those in the paid game.
 const offset=free?random(100):0
 for(let n=0;col.length<height;n++){
  const ticket=free?(offset+20*n)%100:random(100)
  col.push(weighted(ticket,frequencies))
 }
 return shuffle(col,random)
}
export function forgeBoard(mode,random){
 const grid=Array.from({length:5},(_,r)=>column(r,mode,random))
 const strike=!mode&&random(strikeRate)===0
 const added=[]
 // Never remove another trigger or a natural wild. Reels 2 and 3 with
 // a clover always match at least one regular anchor on the first reel.
 for(const r of strike?[1,2]:mode==='Gale'?[1]:[]){
  const open=grid[r].map((v,i)=>v<8?i:-1).filter(i=>i>=0)
  const row=open[random(open.length)]
  added.push([r,row,grid[r][row]])
  grid[r][row]=8
 }
 return {grid,added,strike}
}
export function resolveBoard({grid,added,strike},mode,oldPot){
 const count=n=>grid.reduce((v,c)=>v+c.filter(x=>x===n).length,0)
 const coins=count(11),hammers=count(9),keys=count(10)
 const heat=oldPot+(mode?0:coins)
 const pot=heat%potSize
 const {credits,wins}=score(grid,mode==='Blaze')
 const potPay=heat>=potSize?176:0,coinPay=mode?coins*10:0,strikePay=strike?88:0
 return {grid,added,strike,oldPot,pot,coins,hammers,keys,wins,potPay,coinPay,strikePay,
  credits:credits+potPay+coinPay+strikePay}
}
function publicFrame(s){
 const {denom,level,stake,phase,mode,remaining,awarded,total,pot,frame,opened,jackpot}=s
 const view={denom,level,stake,phase,mode,remaining,awarded,total,pot,frame,opened,jackpot}
 if(phase==='vault')view.actions=opened.flatMap((x,i)=>x===null?['Rune'+i]:[])
 else if(phase==='pick')view.actions=['Pick0','Pick1','Pick2']
 else if(phase==='free')view.actions=['Free']
 else view.gross=total
 return view
}
export function playForge(s,action,bet,random){
 if(s.id!==forgeId||bet.lines!==undefined||bet.unit!==undefined)return null
 if(!s.step){
  const {denom,level}=bet
  const stake=forgeBet(denom,level)
  if(!stake||action!=='Spin')return null
  Object.assign(s,{denom,level,stake,phase:'done',mode:null,remaining:0,awarded:0,
   total:0,pot:s.pot??0,opened:[],jackpot:null})
 }else{
  if(bet.denom!==undefined||bet.level!==undefined)return null
  if(s.phase==='pick'&&/^Pick[0-2]$/.test(action)){
   s.mode=s.options[Number(action[4])]
   s.phase='free'
   return publicFrame(s)
  }
  if(s.phase==='vault'&&/^Rune[0-8]$/.test(action)){
   const i=Number(action[4])
   if(s.opened[i]!==null)return null
   const tier=s.locks[i]
   s.opened[i]=tier
   if(s.opened.filter(x=>x===tier).length===3){
    s.jackpot=tier
    s.total+=prizes[tier]*s.stake
    s.phase='done'
   }
   return publicFrame(s)
  }
  if(s.phase!=='free'||action!=='Free'||s.remaining<=0)return null
  s.remaining--
  if(!s.remaining)s.phase='done'
 }
 const frame=resolveBoard(forgeBoard(s.mode,random),s.mode,s.pot)
 s.frame=frame
 s.pot=frame.pot
 s.total+=frame.credits*s.denom*s.level
 if(!s.mode&&frame.hammers>=3){
  s.phase='pick'
  s.remaining=s.awarded=frame.hammers*2
  s.options=shuffle([...modes],random)
 }else if(!s.mode&&frame.keys>=3){
  s.phase='vault'
  const tier=weighted(random(10000),chances)
  s.opened=Array(9).fill(null)
  s.locks=shuffle([0,0,1,1,2,2,3,3,tier],random)
 }
 return publicFrame(s)
}
