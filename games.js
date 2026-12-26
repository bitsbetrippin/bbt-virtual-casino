import {video,validPoker,payouts,creditsFor} from './public/poker-rules.js'
import {playTwin} from './twin.js'
import {isTwin} from './public/twin-rules.js'
import {stations} from './public/stations.js'
import {forgeId,playForge} from './public/forge-rules.js'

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
import {spinResult as result,wheel,color,dice} from './public/practice-rules.js'
export {result}
const wheels={'2-0':wheel(false),'3-0':wheel(true)}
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
export function poker(cards,variant,count=1){
 const wild=variant==='10-1'
 const fixed=cards.filter(c=>!wild||rank(c)!==2)
 const flush=new Set(fixed.map(c=>Math.floor(c/13))).size===1
 let row=-1
 function visit(values,min){
  if(values.length<5){
   for(let n=min;n<=14;n++) visit([...values,n],n)
   return
  }
  const [type,primary]=score(values,flush)
  const candidate=wild?[-1,-1,-1,9,8,7,6,5,4,fixed.length===5?0:2,3][type]:
    variant==='11-0'?[-1,primary>=11?10:-1,9,8,7,6,5,primary===14?2:primary<=4?3:4,1,0][type]:
    [-1,primary>=11?8:-1,7,6,5,4,3,2,1,0][type]
  if(candidate>=0&&(row<0||candidate<row))row=candidate
 }
 if(fixed.length===1)row=1
 else visit(fixed.map(rank),2)
 return [payouts[variant][row]?.[0]??'No payout',creditsFor(variant,row,count)*100,row]
}
const points=hand=>hand.reduce((s,c)=>s+(rank(c)===14?1:rank(c)>=10?0:rank(c)),0)%10
export function bankerDraw(b,t){
 return t===undefined?b<=5:b<=2||b===3&&t!==8||b===4&&t>=2&&t<=7||b===5&&t>=4&&t<=7||b===6&&(t===6||t===7)
}
import {evaluate,validBet} from './public/classic-math.js'
export function advance(state,action,bet={}){
 const {id}=state
 const station=stations.find(s=>s.id===id)
 if(!station) return null
 if(isTwin(id))return playTwin(state,action,bet,random)
 if(video(id)){
  if(bet.lines!==undefined||bet.unit!==undefined||bet.denom!==undefined||bet.level!==undefined||bet.bet!==undefined)return null
  if(!state.step){
   const legacy=bet.coin===undefined&&bet.count===undefined
   if(action!=='Deal'||!legacy&&!validPoker(bet.coin,bet.count))return null
   state.coin=legacy?100:bet.coin
   state.count=legacy?1:bet.count
   state.deck=shoe()
   state.hand=state.deck.splice(0,5)
  }else if(state.step!==1||bet.coin!==undefined||bet.count!==undefined||!/^Draw[01]{5}$/.test(action))return null
  // Alpha 13 hands were one 1.00 credit. Keep their original deck and bet.
  const {coin=100,count=1,hand,deck}=state
  const wager={coin,count,stake:coin*count}
  if(!state.step)return {...wager,text:'Select cards to hold',actions:['Draw'],cards:hand.map(label)}
  const final=hand.map((c,i)=>action[i+4]==='1'?c:deck.pop())
  const [name,,row]=poker(final,id,count)
  return {...wager,final:final.map(label),row,text:display(final)+'\n'+name,gross:creditsFor(id,row,count)*coin}
 }
 if(bet.coin!==undefined||bet.count!==undefined)return null
 if(id===forgeId)return playForge(state,action,bet,random)
 if(bet.denom!==undefined||bet.level!==undefined)return null
 const start=!state.step
 const done=(text,gross,extra={})=>({text,gross,...extra})
 const wait=(text,actions,extra={})=>({text,actions,...extra})
 // A v4 tab without a line selector keeps its displayed single-credit
 // contract until reload. Never silently default a partial or invalid bet.
 if(bet.lines!==undefined||bet.unit!==undefined){
  if(id!=='0-0'||action!=='Spin'||!start||!validBet(bet.lines,bet.unit)) return null
  return evaluate([random(25),random(25),random(25)],bet.lines,bet.unit)
 }
 if(station.zone==='Slots'&&action==='Spin'){
  const spin=result(random(125),id)
  return done(new Set(spin.reels).size===1?'Triple':spin.gross?'Paying pair':'No payout',spin.gross,spin)
 }
 if(station.zone==='Roulette'){
  const values=wheels[id].get(action)
  if(!values) return null
  const n=random(id==='2-0'?37:38)
  return done(action+' → '+(n===37?'00':n)+' · '+color(n),values.includes(n)?3600/values.length:0)
 }
 if(id==='8-0') return dice(state,action,random(6)+1,random(6)+1)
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
  if(id==='9-0'&&action==='Challenge') state.challenge=true
  else if(action!=='Deal') return null
  state.deck=shoe(station.zone==='Blackjack'&&id!=='7-0'?7:1)
  state.hand=state.deck.splice(0,2)
  state.house=state.deck.splice(0,2)
 }
 const {hand,house,deck}=state
 if(station.zone==='Blackjack'){
  const pair=hand.length===2&&rank(hand[0])===rank(hand[1])
  if(action==='Split'||state.hands){
   if(action==='Split'){
    if(!pair||state.hands||total(house)===21) return null
    state.hands=hand.map(c=>[c,deck.pop()])
    state.turn=rank(hand[0])===14?2:0
   }else if(action==='Hit') state.hands[state.turn].push(deck.pop())
   else if(action==='Stand') state.turn++
   else return null
   while(state.turn<2&&total(state.hands[state.turn])>=21) state.turn++
   const lines=state.hands.map((cards,i)=>
    (i===state.turn?'▶ ':'')+'Hand '+(i+1)+' · '+display(cards)+' · '+total(cards))
   if(state.turn<2) return wait(lines.join('\n')+'\nDealer '+label(house[0])+' ◼',['Hit','Stand'],{stake:200})
   if(state.hands.some(cards=>total(cards)<=21)) while(total(house)<17) house.push(deck.pop())
   const d=total(house)
   const payouts=state.hands.map(cards=>{
    const t=total(cards)
    return t>21?0:d>21||t>d?200:t===d?100:0
   })
   const summary=lines.map((line,i)=>line+' · '+(payouts[i]===200?'Win':payouts[i]?'Tie':'Loss'))
   return done(summary.join('\n')+'\nDealer '+display(house)+' · '+d,payouts[0]+payouts[1],{stake:200,payouts})
  }
  const double=action==='Double down'
  if(double&&hand.length!==2) return null
  if(!start&&!double&&!['Hit','Stand'].includes(action)) return null
  if(double||action==='Hit') hand.push(deck.pop())
  const t=total(hand),dealer=()=>total(house)
  const you='You '+display(hand)+' · '+t
  if(!double&&t<21&&dealer()!==21&&action!=='Stand') return wait(you+'\nDealer '+label(house[0])+' ◼',hand.length===2?['Hit','Stand','Double down',...(pair?['Split']:[])]:['Hit','Stand'])
  const natural=t===21&&hand.length===2
  if(!natural&&t<=21) while(dealer()<17) house.push(deck.pop())
  const gross=t>21?0:natural?(dealer()===21?100:250):dealer()>21||t>dealer()?200:t===dealer()?100:0
  return done(you+'\nDealer '+display(house)+' · '+dealer(),double?2*gross:gross,{stake:double?200:100})
 }
 if(id==='9-0'&&state.challenge) return challenge(state,action)
 if(id==='9-0'){
  if(!start&&!['Fold','Check','Bet 1'].includes(action)) return null
  state.bets=(state.bets||0)+(action==='Bet 1'?1:0)
  const stake=100*(1+state.bets)
  if(action==='Fold') return done('Folded',0,{stake})
  const street=state.step||0
  const board=deck.slice(0,[0,3,4,5,5][street])
  const shown=['Preflop','Flop','Turn','River','Showdown'][street]+' · Pot '+stake/50+' bbtUSD'+
   (action==='Bet 1'?' · Called':'')+'\nYou '+display(hand)+'\nBoard '+(display(board)||'—')
  if(street<4) return wait(shown,['Check','Bet 1','Fold'],{stake})
  const a=best(hand.concat(board)),b=best(house.concat(board)),diff=compare(a,b)
  return done(shown+'\nOpponent '+display(house)+'\n'+names[a[0]]+' vs '+names[b[0]],diff>0?stake*2:diff===0?stake:0,{stake})
 }
 return null
}
// The opponent sees only its hole cards and the current board.
export function opponent(cards,board){
 const [a,b]=cards.map(rank)
 const paired=board.some(c=>[a,b].includes(rank(c)))
 if(a===b||paired||Math.max(a,b)>=13) return 'bet'
 if(board.length===5){
  const strength=best(cards.concat(board))[0]
  if(strength>=3) return 'bet'
  if(strength===0&&Math.max(a,b)<=9) return 'fold'
 }
 return 'check'
}
function challenge(state,action){
 const {house,hand,deck}=state
 const step=state.step||0
 const visible=i=>deck.slice(0,[0,3,4,5,5][i])
 if(step>4) return null
 if(!step) state.units=1
 const previous=step?opponent(house,visible(step-1)):null
 let units=state.units
 if(step){
  if(action==='Fold') return {text:'Folded',gross:0,stake:units*100}
  if(previous==='bet'){
   if(!['Call 1','Raise 2'].includes(action)) return null
   units+=action==='Raise 2'?2:1
  }else{
   if(!['Check','Bet 1'].includes(action)) return null
   if(action==='Bet 1'){
    if(previous==='fold') return {text:'Opponent folded · Uncalled bet returned',gross:units*200,stake:units*100}
    units++
   }
  }
 }
 const board=visible(step)
 const stake=units*100
 const move=step<4?opponent(house,board):null
 const betting=move==='bet'
 const text=['Preflop','Flop','Turn','River','Showdown'][step]+' · Pot '+(2*units+Number(betting))+
  ' bbtUSD\nYou '+display(hand)+'\nBoard '+(display(board)||'—')
 if(step<4) return {text:text+(betting?'\nOpponent bets 1':'\nOpponent checks'),
  actions:betting?['Call 1','Raise 2','Fold']:['Check','Bet 1','Fold'],stake}
 const a=best(hand.concat(board)),b=best(house.concat(board)),diff=compare(a,b)
 return {text:text+'\nOpponent '+display(house)+'\n'+names[a[0]]+' vs '+names[b[0]],stake,
  gross:diff>0?stake*2:diff===0?stake:0}
}
