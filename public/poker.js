import {variants,payouts,denoms,creditsFor} from './poker-rules.js'
import {face,reverse} from './poker-art.js'
const cash=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const wait=t=>new Promise(resolve=>setTimeout(resolve,t))
const seq=[1,2,3,4,5]
let audio,muted=false
function wake(){
 if(muted||!window.AudioContext)return
 try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
}
// Short filtered paper bursts, key contacts and a two-part coin ring.
function cue(type,i=0){
 if(!audio||muted||audio.state==='closed')return
 const a=audio,now=a.currentTime
 function tone(f,end,duration,vol,delay=0){
  const osc=a.createOscillator(),gain=a.createGain(),t=now+delay
  osc.frequency.setValueAtTime(f,t)
  osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  gain.gain.setValueAtTime(.0001,t)
  gain.gain.exponentialRampToValueAtTime(vol,t+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(gain).connect(a.destination)
  osc.start(t);osc.stop(t+duration)
 }
 if(type==='card'){
  const b=a.createBuffer(1,Math.floor(a.sampleRate*.145),a.sampleRate)
  const data=b.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*Math.sin(Math.PI*j/data.length)**2
  const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
  src.buffer=b;filter.type='bandpass';filter.frequency.setValueAtTime(6200,now)
  filter.frequency.exponentialRampToValueAtTime(740,now+.145)
  gain.gain.value=.23;src.connect(filter).connect(gain).connect(a.destination);src.start()
  tone(245,66,.092,.16,.102);tone(620+i*56,610+i*56,.12,.043,.105)
 }else if(type==='coin'){
  tone(1200+i*53,1190+i*53,.16,.048);tone(2840,2832,.135,.021,.012)
 }else if(type==='hold')tone(i?570:990,i?1150:465,.105,.087)
 else{tone(390,95,.069,.13);tone(1040,875,.09,.046,.032)}
}
export function mountPoker(d,{id,data,submit,holdsKey,exit,preview=false}){
 const old=[...d.childNodes]
 d.classList.add('vp')
 d.innerHTML=`
 <div class="vp-top">
 <button class="vp-return">${preview?'Rules':'Floor'}</button>
 <div class="vp-logo"><span>♠</span> BBT VIDEO POKER <span>♠</span></div>
 <button class="vp-sound"></button></div>
 <div class="vp-mode"><select aria-label="Poker game"></select><h2 id="title"></h2>
 <button class="vp-format"></button></div>
 <div class="vp-board"><table aria-label="Paytable"></table></div>
 <div class="vp-status"><span id="message" role="status"></span></div>
 <div id="table"></div>
 <div class="vp-read"><div>Balance<strong id="balance"></strong></div><div>Total bet<strong class="vp-cost"></strong></div><div>Win<strong class="vp-win"></strong></div></div>
 <div class="vp-pad"><label>Coin value<select aria-label="Coin value"></select></label>
 <button class="vp-one">Bet One</button><button class="vp-max">Bet Max</button>
 <div id="actions"></div></div>
 <div class="vp-foot"><button class="vp-info">How to play</button><span>${preview?'Practice · ':''}Fictional bbtUSD · No cash value</span></div>
 <dialog class="vp-help"><h3>BBT VIDEO POKER</h3>
 <p>Choose a coin value in fictional bbtUSD. Bet One cycles from one to five credits. Bet Max selects five. You can also tap a column in the paytable. Deal commits your total bet.</p>
 <p>Tap cards to hold them, then Draw once to replace the others. Hold all five to keep your hand. On a keyboard use 1–5 for holds and Space to deal or draw.</p>
 <p>Only the best hand pays. The table shows the total returned including your stake. At five credits a natural royal pays 4,000 credits. Deuces Wild treats every two as wild. Double Bonus pays extra for four aces and low quads.</p>
 <button>Return</button></dialog>`
 const q=s=>d.querySelector(s),board=q('table'),table=q('#table'),status=q('#message'),coinPick=q('[aria-label="Coin value"]'),gamePick=q('[aria-label="Poker game"]'),help=q('.vp-help')
 const quiet=document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches
 let coin=data.coin??100,count=data.count??1,available=data.available,hand=data.actions?data:null
 let held=[0,0,0,0,0],money=false,busy=false,row=data.row??-1,closed=false,interrupted=false
 if(hand)try{
  const saved=JSON.parse(sessionStorage.getItem(holdsKey))
  if(saved?.round===hand.round&&saved.step===hand.step&&/^[01]{5}$/.test(saved.mask))held=Array.from(saved.mask,Number)
 }catch{}
 const sound=q('.vp-sound')
 function soundLabel(){sound.textContent=muted?'Sound off':'Sound on';sound.setAttribute('aria-pressed',!muted)}
 soundLabel()
 sound.onclick=()=>{muted=!muted;wake();cue('key');soundLabel()}
 q('.vp-info').onclick=()=>help.showModal()
 q('.vp-return').onclick=()=>preview?help.showModal():d.close()
 q('.vp-return').hidden=preview
 help.querySelector('button').onclick=()=>help.close()
 d.oncancel=e=>{if(busy||preview)e.preventDefault()}
 const controls=[gamePick,coinPick,q('.vp-one'),q('.vp-max')]
 function finish(){
  closed=true
  document.removeEventListener('keydown',keys)
  d.classList.remove('vp','vp-paid','vp-big')
  d.replaceChildren(...old);d.oncancel=null
  exit?.(hand)
 }
 d.addEventListener('close',finish,{once:true})
 for(const [key,name] of Object.entries(variants))gamePick.add(new Option(name,key))
 for(const n of denoms)coinPick.add(new Option(cash(n),n))
 gamePick.value=id
 coinPick.value=coin
 function paytable(){
  const value=(i,c)=>money?cash(creditsFor(id,i,c)*coin):creditsFor(id,i,c).toLocaleString('en-US')
  q('#title').textContent=variants[id]
  q('.vp-format').textContent=money?'bbtUSD ⇄':'Credits ⇄'
  board.innerHTML='<thead><tr><th>PAYTABLE</th>'+seq.map(c=>'<th><button aria-label="'+c+' credits">'+c+'<span> CR</span></button></th>').join('')+'</tr></thead><tbody>'+
    payouts[id].map(([name],i)=>'<tr><th>'+name+'</th>'+seq.map(c=>'<td>'+value(i,c)+'</td>').join('')+'</tr>').join('')+'</tbody>'
  for(const tr of board.rows){
   tr.cells[count].classList.add('vp-active')
   if(tr.rowIndex===row+1&&row>=0)tr.classList.add('vp-hit')
  }
  board.querySelectorAll('button').forEach((b,i)=>{b.disabled=!!hand||busy;b.setAttribute('aria-pressed',i+1===count)})
  board.classList.toggle('vp-money',money)
 }
 function show(){
  q('#balance').textContent=cash(available)+' bbtUSD'
  q('.vp-cost').textContent=cash(count*coin)
  for(const c of controls)c.disabled=!!hand||busy
  q('.vp-return').disabled=busy
  const actions=q('#actions')
  actions.replaceChildren()
  const b=document.createElement('button')
  b.textContent=hand?'Draw':'Deal'
  b.disabled=busy||(!hand&&available<count*coin)
  if(b.disabled&&!busy)status.textContent='Insufficient credits · Lower bet'
  b.onclick=play
  actions.append(b)
  paytable()
 }
 function change(c){
  if(hand||busy||interrupted)return
  wake();cue('key')
  count=c;coin=+coinPick.value;id=gamePick.value;row=-1
  d.classList.remove('vp-paid','vp-big')
  cards();q('.vp-win').textContent='0.00'
  status.textContent='Bet '+count+' × '+cash(coin)+' · Deal to play'
  show()
 }
 board.onclick=e=>{const pos=e.target.closest('td,th')?.cellIndex;if(pos)change(pos)}
 q('.vp-format').onclick=()=>{money=!money;paytable()}
 q('.vp-one').onclick=()=>change(count%5+1)
 q('.vp-max').onclick=()=>change(5)
 coinPick.onchange=gamePick.onchange=()=>change(count)
 function toggle(i){
  if(!hand||busy)return
  held[i]^=1
  wake();cue('hold',held[i])
  table.children[i].setAttribute('aria-pressed',!!held[i])
  try{sessionStorage.setItem(holdsKey,JSON.stringify({round:hand.round,step:hand.step,mask:held.join('')}))}catch{}
 }
 function card(value,i){
  const b=document.createElement('button')
  b.className='vp-card'+(!value?' vp-back':/[♥♦]/.test(value)?' vp-red':'')+(value&&!hand?' piece card':'')
  b.disabled=!hand||busy
  b.setAttribute('aria-pressed',!!hand&&!!held[i])
  b.setAttribute('aria-label',value?'Card '+(i+1)+' '+value:'Card back')
  b.innerHTML='<span class="vp-paper">'+(value?face(value,id==='10-1'):reverse)+'</span><span class="vp-hidden">'+(value||'')+'</span>'
  b.onclick=()=>toggle(i)
  return b
 }
 function cards(values){table.replaceChildren(...seq.map((_,i)=>card(values?.[i],i)))}
 function keys(e){
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||help.open||e.target.tagName==='SELECT'||!d.open)return
  if(/^[1-5]$/.test(e.key))toggle(+e.key-1)
  if(e.code==='Space'&&(!e.target.closest('button')||e.target.closest('.vp-card,#actions'))){e.preventDefault();play()}
 }
 document.addEventListener('keydown',keys)
 async function countUp(amount){
  const target=q('.vp-win'),start=performance.now(),duration=quiet||!amount?0:Math.min(2450,400+355*Math.log2(1+amount/(coin*count)))
  let tick=-1
  do{
   const p=duration?Math.min(1,(performance.now()-start)/duration):1
   target.textContent=cash(Math.floor(amount*(1-(1-p)**3)))
   if(amount&&Math.floor(p*duration/105)!==tick){tick=Math.floor(p*duration/105);cue('coin',tick%8)}
   if(p===1)break
   await wait(16)
  }while(!closed)
 }
 async function play(){
  if(interrupted||busy||(!hand&&available<count*coin))return
  wake();cue('key')
  busy=true;row=-1;d.classList.remove('vp-paid','vp-big')
  if(!hand){held.fill(0);cards()}
  show()
  for(const b of table.children)b.disabled=true
  const drawing=!!hand
  q('.vp-win').textContent='0.00'
  status.textContent=drawing?'Drawing…':'Dealing…'
  try{
   const result=await submit(drawing?{id,round:hand.round,step:hand.step,action:'Draw'+held.join('')}:{id,action:'Deal',step:0,coin,count})
   if(closed)return
   hand=drawing?null:result
   available=result.available
   const values=result.cards||result.final
   if(!drawing)q('#balance').textContent=cash(available)+' bbtUSD'
   for(let i=0;i<5;i++){
    if(drawing&&held[i])continue
    const before=table.children[i]
    if(!quiet){
     if(drawing)before.animate([{transform:'translateY(0)'},{transform:'translateY(-18%) rotateY(90deg)',opacity:0}],{duration:130,fill:'forwards'})
     await wait(drawing?126:90)
    }
    cue('card',i)
    const next=card(values[i],i)
    before.replaceWith(next)
    if(!quiet)next.animate([{opacity:0,transform:'perspective(650px) translate(-24%,-28%) rotateY(-105deg) rotate(-9deg)'},{opacity:1,transform:'translateY(2%) rotateY(3deg)',offset:.78},{transform:'none'}],{duration:310,easing:'cubic-bezier(.2,.65,.25,1)'})
   }
   if(!quiet)await wait(310)
   if(drawing){
    row=result.row
    paytable()
    d.classList.toggle('vp-paid',result.gross>0)
    d.classList.toggle('vp-big',result.gross>=10*result.stake)
    status.textContent=(row<0?'No payout':payouts[id][row][0])+' · '+(result.gross===result.stake?'Push':result.gross?'Returned '+cash(result.gross):'Lost '+cash(result.stake))
    await countUp(result.gross)
    try{sessionStorage.removeItem(holdsKey)}catch{}
   }else status.textContent='Tap cards to hold · Then draw'
   busy=false;cards(values);show()
  }catch{
   status.textContent='Interrupted · Reopen from Floor'
   busy=false;interrupted=true;q('.vp-return').disabled=false
   q('#actions').replaceChildren()
   hand=null
  }
 }
 cards(data.cards||data.final)
 q('.vp-win').textContent=cash(data.gross??0)
 status.textContent=hand?'Tap cards to hold · Then draw':data.gross!==undefined?'Recovered · Returned '+cash(data.gross):'Bet '+count+' × '+cash(coin)+' · Deal to play'
 show()
 if(!d.open)d.showModal()
}
