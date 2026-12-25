import {stations} from './public/stations.js'

function random(limit){
 const bytes=new Uint32Array(1)
 do { crypto.getRandomValues(bytes) } while(bytes[0]>=2**32-2**32%limit)
 return bytes[0]%limit
}
function shoe(count=1){
 const deck=Array.from({length:52*count},(_,i)=>i%52)
 for(let i=deck.length-1;i>0;i--){
  const j=random(i+1)
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck
}
const rank=c=>c%13+2
const label=c=>'23456789TJQKA'[c%13]+'♠♥♦♣'[Math.floor(c/13)]
const display=cards=>cards.map(label).join(' ')
export function total(cards){
 const values=cards.map(rank)
 const sum=values.reduce((s,v)=>s+(v===14?1:Math.min(v,10)),0)
 return values.includes(14)&&sum<=11?sum+10:sum
}
export function result(n){
 const reels=[Math.floor(n/25),Math.floor(n/5)%5,n%5]
 const count=new Set(reels).size
 return {reels,gross:count===1?(n===124?2000:1000):count===2?100:0}
}

const names=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush','Royal flush','Five of a kind']
function score(values,flush){
 const counts={}
 for(const v of values) counts[v]=(counts[v]||0)+1
 const sorted=Object.keys(counts).map(Number).sort((a,b)=>counts[b]-counts[a]||b-a)
 const [a,b]=sorted.map(v=>counts[v])
 const high=sorted.length===5?(sorted[0]-sorted[4]===4?sorted[0]:sorted.join()==='14,5,4,3,2'?5:0):0
 const type=a===5?10:high&&flush?(high===14?9:8):a===4?7:a===3&&b===2?6:flush?5:high?4:a===3?3:a===2?(b===2?2:1):0
 return [type,...(high?[high]:sorted)]
}
function compare(a,b){
 for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return a[i]-b[i]
 return 0
}
export function best(cards){
 let winner=[-1]
 for(let i=0;i<6;i++) for(let j=i+1;j<7;j++){
  const hand=cards.filter((_,k)=>k!==i&&k!==j)
  const next=score(hand.map(rank),new Set(hand.map(x=>Math.floor(x/13))).size===1)
  if(compare(next,winner)>0) winner=next
 }
 return winner
}
export function poker(cards,variant){
 const wild=variant==='10-1'
 const fixed=cards.filter(c=>!wild||rank(c)!==2)
 const flush=new Set(fixed.map(c=>Math.floor(c/13))).size===1
 if(fixed.length===1) return ['Four deuces',20000]
 let top=['No payout',0]
 function visit(values,min){
  if(values.length<5){
   for(let n=min;n<=14;n++) visit([...values,n],n)
   return
  }
  const [type,primary]=score(values,flush)
  const pay=wild?[0,0,0,1,2,2,3,5,9,fixed.length===5?250:25,15]:
   variant==='11-0'?[0,primary>=11?1:0,1,3,5,7,10,primary===14?160:primary<=4?80:50,50,250]:
   [0,primary>=11?1:0,2,3,4,6,9,25,50,250]
  if(pay[type]*100>top[1]) top=[names[type],pay[type]*100]
 }
 visit(fixed.map(rank),2)
 return top
}

const points=hand=>hand.reduce((s,c)=>s+(rank(c)===14?1:rank(c)>=10?0:rank(c)),0)%10
export function bankerDraw(b,t){
 return t===undefined?b<=5:b<=2||b===3&&t!==8||b===4&&t>=2&&t<=7||b===5&&t>=4&&t<=7||b===6&&(t===6||t===7)
}
export function advance(state,action){
 const {id}=state
 const station=stations.find(s=>s.id===id)
 if(!station) return null
 const start=!state.step
 const done=(text,gross,extra={})=>({text,gross,...extra})
 const wait=(text,actions,extra={})=>({text,actions,...extra})
 if(station.zone==='Slots'&&action==='Spin'){
  const spin=result(random(125))
  return done(spin.gross===100?'Pair · Stake returned':spin.gross?'Triple':'No match',spin.gross,spin)
 }
 if(station.zone==='Roulette'){
  const n=random(id==='2-0'?37:38)
  const color=n===0||n===37?'Green':[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n)?'Red':'Black'
  const pocket=n===37?'00':String(n)
  if(!['Red','Black','Odd','Even'].includes(action)&&!Array.from({length:id==='2-0'?37:38},(_,i)=>i===37?'00':String(i)).includes(action)) return null
  const win=color!=='Green'&&(action===color||action===(n%2?'Odd':'Even'))
  return done(pocket+' · '+color,action===pocket?3600:win?200:0)
 }
 if(id==='8-0'&&action==='Roll'){
  const a=random(6)+1,b=random(6)+1,n=a+b
  const text=a+' + '+b+' = '+n
  if(start){
   if([7,11].includes(n)) return done(text+' · Natural',200)
   if([2,3,12].includes(n)) return done(text+' · Craps',0)
   state.point=n
  }else if(n===state.point||n===7) return done(text+(n===7?' · Seven out':' · Point made'),n===7?0:200)
  return wait(text+' · Point '+state.point,['Roll'])
 }
 if(id==='9-1'&&['Player','Banker','Tie'].includes(action)){
  const deck=shoe(8),p=deck.splice(0,2),b=deck.splice(0,2)
  if(Math.max(points(p),points(b))<8){
   if(points(p)<=5) p.push(deck.pop())
   if(bankerDraw(points(b),p.length===3?points([p[2]]):undefined)) b.push(deck.pop())
  }
  const who=points(p)>points(b)?'Player':points(b)>points(p)?'Banker':'Tie'
  return done('Player '+display(p)+' · '+points(p)+'\nBanker '+display(b)+' · '+points(b)+'\n'+who,
   action===who?(who==='Tie'?900:who==='Banker'?195:200):who==='Tie'?100:0)
 }
 if(start){
  if(action!=='Deal') return null
  state.deck=shoe(station.zone==='Blackjack'&&id!=='7-0'?7:1)
  state.hand=state.deck.splice(0,station.zone==='Video poker'?5:2)
  state.house=state.deck.splice(0,2)
 }
 const {hand,house,deck}=state
 if(station.zone==='Blackjack'){
  if(!start&&!['Hit','Stand'].includes(action)) return null
  if(action==='Hit') hand.push(deck.pop())
  const t=total(hand),dealer=()=>total(house)
  const you='You '+display(hand)+' · '+t
  if(t<21&&dealer()!==21&&action!=='Stand') return wait(you+'\nDealer '+label(house[0])+' ◼',['Hit','Stand'])
  const natural=t===21&&hand.length===2
  if(!natural&&t<=21) while(dealer()<17) house.push(deck.pop())
  const gross=t>21?0:natural?(dealer()===21?100:250):dealer()>21||t>dealer()?200:t===dealer()?100:0
  return done(you+'\nDealer '+display(house)+' · '+dealer(),gross)
 }
 if(station.zone==='Video poker'){
  if(start) return wait('Select cards to hold',['Draw'],{cards:hand.map(label)})
  if(!/^Draw[01]{5}$/.test(action)) return null
  const final=hand.map((c,i)=>action[i+4]==='1'?c:deck.pop())
  const [text,gross]=poker(final,id)
  return done(display(final)+'\n'+text,gross)
 }
 if(id==='9-0'){
  if(!start&&action==='Fold') return done('Folded',0)
  if(!start&&action!=='Check') return null
  const board=deck.slice(0,[0,3,4,5,5][state.step||0])
  const shown='You '+display(hand)+'\nBoard '+(display(board)||'—')
  if((state.step||0)<4) return wait(shown,['Check','Fold'])
  const a=best(hand.concat(board)),b=best(house.concat(board)),diff=compare(a,b)
  return done(shown+'\nOpponent '+display(house)+'\n'+names[a[0]]+' vs '+names[b[0]],diff>0?200:diff===0?100:0)
 }
 return null
}
