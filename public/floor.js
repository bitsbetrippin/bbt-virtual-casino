const publicPlay=document.body.dataset.identity==='passkey'
const {mountProfile}=await import(publicPlay?'./player.js':'./profile.js')
import {reveal} from './results.js'
import {slots,wheel} from './practice-rules.js'
import {isTwin} from './twin-rules.js'
import {stations} from './stations.js'
const get=s=>document.querySelector(s)
const hosted=location.protocol==='https:'
const api=hosted?'/api/game':'/api/practice'
const headers=hosted?{'X-Casino':'1'}:{'X-Practice':'1'}
const owner=await mountProfile(api,headers,hosted)
headers['X-Player']=owner
const pending='bbt.floor.pending'+(owner==='demo'?'':'.'+owner)
const money=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2})+' bbtUSD'
const cabinet=document.createElement('dialog')
cabinet.className='cabinet'
cabinet.setAttribute('aria-labelledby','title')
cabinet.innerHTML=`<form method="dialog"><button>Floor</button></form><small>ORBITAL · ${publicPlay?'SINGLE PLAYER':'PRACTICE'}</small>
<div class="marquee" aria-hidden="true"></div><h2 id="title"></h2><strong id="balance"></strong>
<div id="table"></div><p id="message" role="status"></p><div id="actions"></div>
<p id="rules"></p><small>1 bbtUSD base stake · Fictional credits only</small>`
document.body.append(cabinet)
const table=get('#table'),actions=get('#actions'),message=get('#message')
const symbols=['◆★♠☾7','♠☾†♦V','火金龍玉福','☾★▲♠W','₿Ξ◆⛏B','✦☄☾◉Ω']
const launch=document.createElement('button')
launch.id='resume'
launch.textContent='Open practice'
get('header').append(launch)
get('footer span:first-child').textContent=publicPlay?'ORBITAL / PLAY':'ORBITAL / PRACTICE'
get('footer span:last-child').textContent='Single player · Fictional bbtUSD · No cash value'
get('dialog p').textContent='Select a station to play'
let busy=false,station,current,classic,forge
const forgeButton=button('Play Cloverforge',()=>openStation(stations.find(s=>s.id==='0-3')),get('header'))
forgeButton.className='forge-link'
function button(text,fn,parent=actions){
 const b=document.createElement('button')
 b.textContent=text
 b.onclick=fn
 parent.append(b)
 return b
}
function setLaunch(active){
 const target=stations.find(s=>s.id===active?.id)
 launch.textContent=target?'Resume '+target.name:'Play Classic 777'
}
async function wallet(pots=false){
 const res=await fetch(api+(typeof pots==='string'&&pots.startsWith('shoe=')?'?'+pots:pots==='twin'?'?pots=twin':pots?'?pots=forge':''),{headers})
 if(publicPlay&&res.status===401) location.reload()
 if(!res.ok) throw Error('Wallet unavailable')
 return res.json()
}
// Keep unsubmitted holds local to this tab and exact round. They have no
// authority over server cards, outcomes or settlement.
const holdsKey='bbt.floor.holds.'+owner
function render(data){
 current=data.actions?data:null
 const {id,name,zone}=station
 get('#title').textContent=name
 const panel=[0,1,2,3,4,5,6,7,8,8,8,8,9,10,11,10,10,10][stations.indexOf(station)]
 get('.marquee').style.backgroundPosition=(panel%2?'99%':'1%')+' '+(Math.floor(panel/2)*19.9+0.25)+'%'
 get('#balance').textContent=money(data.available)
 setLaunch(current)
 table.replaceChildren()
 actions.replaceChildren()
 message.textContent=data.text||'Choose a play'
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
  const {pairs,triples,accent}=slots[id]
  reels.style.setProperty('--accent',accent)
  rules='Triples · '+icons.map((x,i)=>x+' '+triples[i]+'×').join(' / ')+
    ' · Exact pairs on reels 1–2, 2–3, 1–3 return '+pairs.map(n=>n+'×').join(', ')+'. Five equal symbols per reel.'
 }else if(zone==='Roulette'){
  choices=['Red','Black','Odd','Even','Low','High']
  rules='Low 1–18, High 19–36, color and parity return 2×. Green loses outside. Other gross returns appear beside each selection.'
  const bets=wheel(id==='3-0')
  const group=document.createElement('select')
  const pick=document.createElement('select')
  group.setAttribute('aria-label','Bet type')
  pick.setAttribute('aria-label','Selection')
  for(const type of ['Number','Dozen','Column','Split','Street','Corner','Six-line']) group.add(new Option(type))
  group.onchange=()=>{
   pick.replaceChildren()
   for(const [label,values] of bets){
    if(group.value==='Number'?values.length===1:label.startsWith(group.value+' ')){
     pick.add(new Option(label+' · '+36/values.length+'×',label))
    }
   }
  }
  group.onchange()
  actions.append(group,pick)
  button('Place bet',()=>send(pick.value))
 }else if(zone==='Blackjack'){
  rules=(id==='7-0'?'One deck':'Seven decks')+' · Fresh shuffle. Hit or stand. Dealer stands on soft 17. Blackjack pays 3:2. Double down adds 1 credit for one final card on your opening hand. Split an equal-rank pair once for 1 more credit. Play each hand in order. Split aces take one card each. Split 21 pays even money. No doubling after a split or insurance.'
 }else if(id==='8-0'){
  choices=['Roll','Don’t pass','Field']
  rules='Roll plays Pass. 7 or 11 wins, 2, 3 or 12 loses. Otherwise make the point before 7. Don’t pass reverses this with 12 pushing on the first roll. Field returns 3× on 2 or 12, 2× on 3, 4, 9, 10 or 11 in one roll.'
 }else if(id==='9-1'){
  choices=['Player','Banker','Tie']
  rules='Eight decks · Player pays 1:1, Banker 0.95:1, Tie 8:1. Ties push side bets.'
 }else{
  choices=['Deal','Challenge']
  rules='Deal · Check or bet against a caller. Challenge · Opponent acts first. Call 1 or raise to 2 against a bet. One raise per street, always called. Both ante 1. Best five cards win.'
 }
 get('#rules').textContent=rules
 reveal(table,station,data)
 if(current&&data.stake) message.textContent+='\nCommitted '+money(data.stake)
 if(data.gross!==undefined) message.textContent+='\n'+(data.gross===(data.stake||100)?(data.payouts?'Push · Net even':'Push'):data.gross?'Returned '+money(data.gross):'Lost '+money(data.stake||100))
 for(const option of data.actions||choices) if(data.available>=(option==='Raise 2'?200:['Split','Double down','Bet 1','Call 1'].includes(option)?100:0)) button(option,()=>send(option))
 if(!current&&data.available<100){actions.replaceChildren();message.textContent+='\nInsufficient credits.'}
}
async function openStation(selected){
 if(!owner){get('dialog').close();get('#player').click();return}
 if(busy) return
 get('dialog').close()
 if(!cabinet.open) cabinet.showModal()
 busy=true
 actions.replaceChildren()
 table.replaceChildren()
 message.textContent='Opening table…'
 try{
  let data=await wallet(selected.id==='0-3')
  const saved=localStorage.getItem(pending)
  if(saved){
   const replay=await post(JSON.parse(saved))
   // An earlier response may have been superseded in another tab.
   data=await wallet(replay.id==='0-3'||selected.id==='0-3')
   if(!data.active&&replay.gross!==undefined) data={...data,...replay,available:data.available}
  }
  if(data.active?.id==='0-3'&&!data.pots)data=await wallet(true)
  data=data.active?{...data.active,available:data.available,pots:data.pots}:data
  station=stations.find(s=>s.id===data.id)||selected
  if(station.zone==='Blackjack'&&(!data.round||data.table)){
   const readShoe=id=>wallet('shoe='+id)
   const [{mountBlackjack},snapshot]=await Promise.all([import('./blackjack.js'),readShoe(station.id)])
   if(!cabinet.open)return
   if(snapshot.active?.round!==(data.actions?data.round:undefined)||snapshot.active&&snapshot.active.step!==data.step)throw Error('Wallet changed')
   data.available=snapshot.available
   await mountBlackjack({id:station.id,data,remaining:snapshot.remaining,readShoe,submit:move=>{
    const request={...move,key:crypto.randomUUID()}
    localStorage.setItem(pending,JSON.stringify(request))
    return post(request)
   }})
   cabinet.close()
   window.removeEventListener('focus',refreshLaunch)
  }else if(station.zone==='Video poker'){
   const {mountPoker}=await import('./poker.js')
   if(!cabinet.open)return
   mountPoker(cabinet,{id:station.id,data,holdsKey,exit:refreshLaunch,submit:move=>{
    const request={...move,key:crypto.randomUUID()}
    localStorage.setItem(pending,JSON.stringify(request))
    return post(request)
   }})
  }else if(isTwin(station.id)){
   const [{mountTwin},snapshot]=await Promise.all([import('./twin.js'),wallet('twin')])
   if(!cabinet.open)return
   if(snapshot.active?.round!==(data.actions?data.round:undefined))throw Error('Wallet changed')
   cabinet.close()
   window.removeEventListener('focus',refreshLaunch)
   data.available=snapshot.available
   await mountTwin({id:station.id,data,pots:snapshot.pots,submit:move=>{
    const request={...move,key:crypto.randomUUID()}
    localStorage.setItem(pending,JSON.stringify(request))
    return post(request)
   }})
  }else if(station.id==='0-3'){
   if(!forge){
    const {mountForge}=await import('./forge.js')
    forge=await mountForge({submit:async move=>{
     const request={...move,key:crypto.randomUUID()}
     localStorage.setItem(pending,JSON.stringify(request))
     return post(request)
    },leave:refreshLaunch})
   }
   if(!cabinet.open)return
   current=null
   cabinet.close()
   forge.show(data)
  }else if(station.id==='0-0'){
   if(!classic){
    const {makeClassic}=await import('./classic.js')
    classic=makeClassic(async(lines,unit)=>{
     const request={key:crypto.randomUUID(),id:'0-0',step:0,action:'Spin',lines,unit}
     localStorage.setItem(pending,JSON.stringify(request))
     return post(request)
    },refreshLaunch)
   }
   if(!cabinet.open)return
   current=null
   setLaunch(null)
   cabinet.close()
   classic.show(data)
  }else render(data)
 }catch{message.textContent='Could not load the wallet. Return to the floor and reopen.'}
 finally{busy=false}
}
function clearPending(request){
 const saved=localStorage.getItem(pending)
 if(saved&&JSON.parse(saved).key===request.key) localStorage.removeItem(pending)
}
async function post(request){
 const res=await fetch(api,{method:'POST',signal:AbortSignal.timeout(15000),headers:{...headers,'Idempotency-Key':request.key},body:JSON.stringify(request)})
 if(publicPlay&&res.status===401) location.reload()
 if(res.status===409||res.status===400) clearPending(request)
 if(!res.ok) throw Error()
 const data=await res.json()
 clearPending(request)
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
async function refreshLaunch(){
 if(!owner){launch.textContent=publicPlay?'Start playing':'Create player to play';return}
 if(busy||cabinet.open||classic?.open||forge?.open) return
 try{
  const data=await wallet()
  if(busy||cabinet.open||classic?.open||forge?.open) return
  if(localStorage.getItem(pending)) launch.textContent='Recover last play'
  else setLaunch(data.active)
 }catch{
  if(!busy&&!cabinet.open) launch.textContent=publicPlay?'Reload to sign in':'Reconnect to practice'
 }
}
refreshLaunch()
window.addEventListener('focus',refreshLaunch)
window.addEventListener('storage',event=>{if(event.key===pending) refreshLaunch()})
export function enable(item,name){
 const entry=stations.find(s=>name===s.name||name===s.zone+' / '+s.name)
 if(entry){item.replaceChildren();button(name,()=>openStation(entry),item)}
}
