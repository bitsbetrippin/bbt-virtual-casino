import {stations} from './stations.js'
const get=s=>document.querySelector(s)
const api='/api/practice',headers={'X-Practice':'1'}
const pending='bbt.floor.pending'
const money=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2})+' bbtUSD'
const cabinet=document.createElement('dialog')
cabinet.className='cabinet'
cabinet.setAttribute('aria-labelledby','title')
cabinet.innerHTML=`<form method="dialog"><button>Floor</button></form><small>ORBITAL · PRACTICE</small>
<h2 id="title"></h2><strong id="balance"></strong>
<div id="table"></div><p id="message" role="status"></p><div id="actions"></div>
<p id="rules"></p><small>1 bbtUSD per round · Fictional credits only</small>`
document.body.append(cabinet)
const table=get('#table'),actions=get('#actions'),message=get('#message')
const symbols=['◆★♠☾7','♠☾†♦V','火金龍玉福','☾★▲♠W','₿Ξ◆⛏B','✦☄☾◉Ω']
const launch=document.createElement('button')
get('header').append(launch)
get('footer span:first-child').textContent='ORBITAL / PRACTICE'
get('footer span:last-child').textContent='Single player · Fictional bbtUSD · No cash value'
get('dialog p').textContent='Select a station to play'
let busy=false,station,current
function button(text,fn,parent=actions){
 const b=document.createElement('button')
 b.textContent=text
 b.onclick=fn
 parent.append(b)
 return b
}
function render(data){
 current=data.actions?data:null
 const {id,name,zone}=station
 get('#title').textContent=name
 get('#balance').textContent=money(data.available)
 launch.textContent=current?'Resume '+name:'Play Classic 777'
 table.replaceChildren()
 actions.replaceChildren()
 message.textContent=data.text||'Choose a play'
 const held=[0,0,0,0,0]
 let choices=['Deal'],rules=''
 if(zone==='Slots'){
  const icons=Array.from(symbols[stations.indexOf(station)])
  const reels=document.createElement('div')
  reels.className='reels'
  for(const r of data.reels||[4,4,4]){
   const el=document.createElement('b')
   el.textContent=icons[r]
   reels.append(el)
  }
  table.append(reels)
  choices=['Spin']
  rules='Three '+icons[4]+' symbols return 20×, other triples 10×, pairs 1×. Five equally likely symbols per reel.'
 }else if(zone==='Roulette'){
  choices=['Red','Black','Odd','Even']
  rules='Color and parity return 2×. Green loses on outside bets. Single numbers return 36×.'
  const select=document.createElement('select')
  select.setAttribute('aria-label','Pocket')
  for(let i=0;i<(id==='2-0'?37:38);i++) select.add(new Option(i===37?'00':String(i)))
  actions.append(select)
  button('Bet number',()=>send(select.value))
 }else if(zone==='Blackjack'){
  rules=(id==='7-0'?'One deck':'Seven decks')+' · Fresh shuffle. Hit or stand. Dealer stands on soft 17. Blackjack pays 3:2. No doubling, insurance or splits.'
 }else if(zone==='Video poker'){
  rules='Gross returns from royal flush down · '+(id==='10-1'?'250, four deuces 200, wild royal 25, five of a kind 15, straight flush 9, quads 5, full house 3, flush 2, straight 2, trips 1.':
  id==='11-0'?'250, 50, quads A/2–4/5–K 160/80/50, full house 10, flush 7, straight 5, trips 3, two pair 1, high pair J+ 1.':'250, 50, 25, 9, 6, 4, 3, 2, 1 for Jacks or better.')
  if(data.cards) data.cards.forEach((card,i)=>{
   const b=button(card,()=>{held[i]^=1;b.setAttribute('aria-pressed',!!held[i])},table)
   b.setAttribute('aria-pressed','false')
  })
 }else if(id==='8-0'){
  choices=['Roll']
  rules='Pass line · 7 or 11 wins, 2, 3 or 12 loses. Otherwise repeat the point before 7 to win even money.'
 }else if(id==='9-1'){
  choices=['Player','Banker','Tie']
  rules='Eight decks · Player pays 1:1, Banker 0.95:1, Tie 8:1. Ties push side bets.'
 }else rules='Heads-up checkdown · Fixed stake. Opponent always checks. Check through the river or fold. Best five cards win.'
 get('#rules').textContent=rules
 if(data.gross!==undefined) message.textContent+='\n'+(data.gross===100?'Push':data.gross?'Returned '+money(data.gross):'Lost 1 bbtUSD')
 for(const option of data.actions||choices) button(option,()=>send(option==='Draw'?'Draw'+held.join(''):option))
 if(!current&&data.available<100){actions.replaceChildren();message.textContent+='\nInsufficient credits.'}
}
async function openStation(selected){
 if(busy) return
 get('dialog').close()
 if(!cabinet.open) cabinet.showModal()
 busy=true
 actions.replaceChildren()
 table.replaceChildren()
 message.textContent='Opening table…'
 try{
  let data=await (await fetch(api,{headers})).json()
  const saved=localStorage.getItem(pending)
  if(saved) data=await post(JSON.parse(saved))
  data=data.active?{...data.active,available:data.available}:data
  station=stations.find(s=>s.id===data.id)||selected
  render(data)
 }catch{message.textContent='Could not load the wallet. Return to the floor and reopen.'}
 finally{busy=false}
}
async function post(request){
 const res=await fetch(api,{method:'POST',headers:{...headers,'Idempotency-Key':request.key},body:JSON.stringify(request)})
 if(res.status===409||res.status===400) localStorage.removeItem(pending)
 if(!res.ok) throw Error()
 const data=await res.json()
 localStorage.removeItem(pending)
 return data
}
async function send(action){
 if(busy) return
 busy=true
 actions.replaceChildren()
 message.textContent='Playing…'
 cabinet.classList.add('rolling')
 try{
  const request={key:crypto.randomUUID(),id:station.id,round:current?.round,step:current?.step||0,action}
  localStorage.setItem(pending,JSON.stringify(request))
  const [data]=await Promise.all([post(request),new Promise(r=>setTimeout(r,320))])
  render(data)
 }catch{message.textContent='Table interrupted. Return to the floor and reopen to recover.'}
 finally{busy=false;cabinet.classList.remove('rolling')}
}
launch.onclick=()=>openStation(stations[0])
export function enable(item,name){
 const entry=stations.find(s=>name===s.name||name===s.zone+' / '+s.name)
 if(entry){item.replaceChildren();button(name,()=>openStation(entry),item)}
}
