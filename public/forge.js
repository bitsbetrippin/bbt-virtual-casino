import {denominations,forgeBet,forgeId,labels,pays,prizes,tiers,modeRule,modes,resolveBoard} from './forge-rules.js'
import {prepareForge,renderForge,quiet} from './forge-art.js'

const credits=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const symbol=n=>n<100?n+'¢':(n/100)+'.00'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,quiet()?0:ms))
function makeEffects(){
 let enabled=false,context,buffer
 function play(type){
  if(!context||!enabled)return
  const [freq,seconds,volume]=({coin:[5150,.16,.34],stop:[380,.13,.52],start:[185,.33,.59],burst:[2400,.42,.21]})[type]??[1200,.065,.26]
  try{
   const src=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
   src.buffer=buffer;f.type='bandpass';f.frequency.value=freq;f.Q.value=type==='coin'?14:1.8
   g.gain.value=volume;g.gain.exponentialRampToValueAtTime(.00001,context.currentTime+seconds)
   src.connect(f).connect(g).connect(context.destination);src.start()
  }catch{}
 }
 return {play,toggle(){
  try{
   if(!context){
    context=new AudioContext()
    buffer=context.createBuffer(1,Math.floor(context.sampleRate*.5),context.sampleRate)
    const raw=buffer.getChannelData(0)
    for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1
   }
   context.resume().catch(()=>{});enabled=!enabled;play('coin')
  }catch{enabled=false}
  return enabled
 }}
}
function markup(demo){
 const prize=i=>`<div class="cf-prize cf-tier${i}"><span>${tiers[i]}</span><output data-jack="${i}"></output></div>`
 return `<div class="cf-nav">
 <button data-leave aria-label="${demo?'Reset demo':'Floor'}">${demo?'Reset demo':'‹  Floor'}</button>
 ${demo?'<select aria-label="Bonus tour" data-tour><option value="">Bonus tour</option><option>Strike</option><option>Pot</option><option>Bloom</option><option>Blaze</option><option>Gale</option><option>Mini</option><option>Minor</option><option>Major</option><option>Grand</option></select>':''}
 <button data-info>Paytable</button><button aria-pressed="false" aria-label="Sound" data-audio>
 <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M2 9h4l5-5v16l-5-5H2z" fill="currentColor"/><path d="M16 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>
 </div>
 <div class="cf-machine">
 <div class="cf-screen">
 <div class="cf-prizes">${prize(3)}${prize(2)}${prize(1)}${prize(0)}</div>
 <div class="cf-scene">
 <div class="cf-valley" aria-label="Finn the goldsmith at the enchanted forge">
 <div class="cf-landscape"><canvas class="cf-sky" width="2128" height="1064"></canvas><canvas class="cf-pot" width="650" height="520"></canvas><canvas class="cf-weather"></canvas></div>
 </div>
 <div class="cf-ribbon"><span data-ways>1,024 ways</span><span data-event role="status"></span></div>
 <div class="cf-field">
 <canvas class="cf-reels" role="img" aria-label="Five reels"></canvas><div class="cf-divider"></div>
 <div class="cf-choice" hidden></div><div class="cf-banner" hidden></div>
 </div>
 <canvas class="cf-effects" aria-hidden="true"></canvas>
 </div>
 <div class="cf-meters"><div>Credits<output data-credit></output></div><div>Total bet<output data-cost></output></div><div><span data-won>Paid</span><output data-return>0.00</output></div></div>
 <div class="cf-deck">
 <label>Denom<select aria-label="Denomination" data-denom>${denominations.map(d=>'<option value="'+d+'">'+symbol(d)+'</option>').join('')}</select></label>
 <div class="cf-levels"><span>Bet level</span><div>${[1,2,3,4,5].map(n=>'<button data-level="'+n+'">'+n+'×</button>').join('')}</div></div>
 <button data-spin class="cf-spin" aria-label="Spin">Spin</button>
 </div>
 <div class="cf-strip"><span>${demo?'DEMO · ':''}FICTIONAL bbtUSD</span><span data-math></span></div>
 </div></div>
 <dialog class="cf-help" aria-label="Cloverforge paytable"><div class="cf-hd">Cloverforge<button data-close>Close</button></div>
 <div data-rules></div></dialog>`
}
export async function mountForge({submit,leave,demo,images=['forge-tiles.jpg','forge-vale.jpg']}){
 const art=await prepareForge(...images)
 const root=document.createElement('dialog')
 root.className='forge'
 root.setAttribute('aria-label','BBT Cloverforge')
 root.innerHTML=markup(!!demo)
 document.body.append(root)
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
 const spin=q('[data-spin]'),select=q('[data-denom]'),info=q('.cf-help'),event=q('[data-event]')
 const choice=q('.cf-choice'),banner=q('.cf-banner'),tour=q('[data-tour]')
 const sound=makeEffects(),artwork=renderForge(root,art,sound.play)
 let wallet=0,level=1,data=null,busy=false,broken=false,pots={},scene=null,sequence=0
 const denom=()=>Number(select.value)
 const cost=()=>forgeBet(denom(),level)
 const pending=()=>!!data?.actions
 const rate=n=>credits(n*denom()*level)
 function meter(){
  q('[data-credit]').textContent=credits(wallet)
  q('[data-cost]').textContent=credits(cost())
  q('[data-return]').textContent=credits(data?.total||0)
  q('[data-won]').textContent=pending()?'Banked':'Paid'
  for(const el of all('[data-jack]'))el.textContent=credits(cost()*prizes[el.dataset.jack])
  for(const el of all('[data-level]'))el.setAttribute('aria-pressed',Number(el.dataset.level)===level)
  q('[data-math]').textContent=pending()?data.phase==='free'?data.mode+' · '+data.remaining+' free left':'Bonus in progress':
   '88 × '+credits(denom())+' × '+level+' = '+credits(cost())
  const locked=busy||broken||pending()
  select.disabled=locked
  for(const el of all('[data-level]'))el.disabled=locked
  q('[data-leave]').disabled=busy
  q('[data-info]').disabled=busy
  if(tour)tour.disabled=busy
  spin.disabled=busy||broken||(pending()?data.phase!=='free':cost()>wallet)
  spin.textContent=busy?'···':pending()?data.phase==='free'?'Free':'Pick':'Spin'
  spin.setAttribute('aria-label',pending()&&data.phase==='free'?'Free spin':'Spin')
  for(const button of choice.querySelectorAll('button'))button.disabled=busy||button.dataset.open==='true'||!pending()
 }
 function ready(){
  artwork.meter(pots[cost()]||0)
  event.textContent=wallet<cost()?'Choose a lower bet':'12 coins pay '+credits(2*cost())+' · 3 hammers start free games'
 }
 function resetSize(){
  q('.cf-scene').classList.remove('cf-bloom')
  q('[data-ways]').textContent='1,024 ways'
 }
 function adjust(){
  if(busy||pending())return
  sound.play();choice.hidden=true;banner.hidden=true
  meter();ready()
 }
 select.onchange=adjust
 for(const button of all('[data-level]'))button.onclick=()=>{level=Number(button.dataset.level);adjust()}
 q('[data-audio]').onclick=()=>{
  const active=sound.toggle()
  q('[data-audio]').setAttribute('aria-pressed',active)
  q('[data-audio] path:last-child').setAttribute('d',active?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6l-6 6')
 }
 function boardText(){
  const grid=data.frame.grid
  q('.cf-reels').setAttribute('aria-label',grid.map(c=>c.map(n=>labels[n]).join(', ')).join(' / '))
  q('[data-ways]').textContent=grid[0].length===5?'3,125 ways':'1,024 ways'
 }
 function notify(title,subtitle){
  banner.replaceChildren()
  for(const s of [title,subtitle]){
   const line=document.createElement('div');line.textContent=s;banner.append(line)
  }
  banner.hidden=false
 }
 function picks(){
  const vault=data.phase==='vault'||data.jackpot!=null
  choice.hidden=false;choice.className='cf-choice '+(vault?'cf-vault':'cf-pick')
  choice.innerHTML=vault?'<h3>Rune vault</h3><p>Turn over three matching seals</p><div></div>':
   '<h3>'+data.awarded+' free games</h3><p>Pick a golden ingot to reveal your power</p><div></div>'
  const group=choice.querySelector('div')
  for(let j=0;j<(vault?9:3);j++){
   const button=document.createElement('button')
   const tier=vault?data.opened[j]:null
   button.dataset.open=String(tier!==null)
   button.setAttribute('aria-label',tier===null?(vault?'Rune ':'Ingot ')+(j+1):tiers[tier])
   if(tier===null){
    const seal=document.createElement('canvas')
    seal.width=100;seal.height=100
    seal.getContext('2d').drawImage(art.emblems[vault?10:8],26,2,362,304,0,0,100,100)
    button.append(seal)
   }else{
    button.textContent=tiers[tier];button.className='cf-tier'+tier
    if(data.move==='Rune'+j)button.classList.add('cf-show')
   }
   button.onclick=()=>act((vault?'Rune':'Pick')+j)
   group.append(button)
  }
  event.textContent=vault?'Find three alike · One jackpot guaranteed':'Bloom · Blaze · Gale'
 }
 function describe(){
  const f=data.frame,net=data.total-data.stake
  boardText()
  if(data.mode==='Bloom')q('.cf-valley').dataset.left=data.remaining?'FREE\n'+data.remaining+' LEFT':'DONE'
  const detail=data.jackpot!=null?tiers[data.jackpot]+' jackpot':f.strike?'Lucky Strike':f.potPay?'Full pot':
   data.mode?data.mode:f.wins.length?f.wins.reduce((s,w)=>s+w.ways,0)+' winning ways':'No payout'
  event.textContent=detail+' · '+(pending()?'Spin paid '+rate(f.credits):'Net '+(net>0?'+':'')+credits(net))
  if(data.phase==='pick'||data.phase==='vault')picks()
  if(data.phase==='free'&&data.remaining===data.awarded)event.textContent=data.mode+' · '+modeRule[modes.indexOf(data.mode)]
 }
 async function flourish(title,small,duration=1050){
  notify(title,small)
  await delay(duration)
  banner.hidden=true
 }
 function check(next){
  if(!next||next.stake!==cost()||next.level!==level||next.denom!==denom()||
    !Number.isSafeInteger(next.available)||!Number.isSafeInteger(next.total))throw Error('Missing receipt')
  const recalc=resolveBoard(next.frame,next.move==='Free'?next.mode:null,next.frame.oldPot)
  if(recalc.credits!==next.frame.credits||recalc.pot!==next.pot)throw Error('Invalid outcome')
  const add=next.move==='Spin'||next.move==='Free'?recalc.credits*next.level*next.denom:
    next.jackpot!=null?prizes[next.jackpot]*next.stake:0
  if((next.move==='Spin'?0:data.total)+add!==next.total||(!next.actions&&next.gross!==next.total))throw Error('Settlement mismatch')
  return next
 }
 async function act(action){
  if(busy||broken||info.open||!root.open)return
  const opening=action==='Spin'
  if(opening?(pending()||cost()>wallet):!data?.actions?.includes(action))return
  const isRoll=opening||action==='Free'
  busy=true;meter()
  choice.hidden=isRoll;banner.hidden=true
  sound.play(isRoll?'start':'coin')
  const request=opening?{id:forgeId,action,step:0,denom:denom(),level}:
   {id:forgeId,action,step:data.step,round:data.round}
  try{
   const bloom=action==='Free'&&data.mode==='Bloom'
   if(isRoll){
    root.classList.add('cf-moving')
    q('.cf-scene').classList.toggle('cf-bloom',bloom)
    if(bloom)q('.cf-valley').dataset.left='FREE\n'+(data.awarded-data.remaining+1)+' / '+data.awarded
    q('[data-ways]').textContent=bloom?'3,125 ways':'1,024 ways'
    event.textContent=opening?'Forging · '+credits(cost())+' bbtUSD':data.mode+' · Free game '+(data.awarded-data.remaining+1)+' of '+data.awarded
   }
   const response=submit(request,scene).then(check)
   data=isRoll?await artwork.roll(response,bloom?5:4,!opening):await response
   root.classList.remove('cf-moving')
   wallet=data.available;pots[cost()]=data.pot
   meter();describe()
   if(data.jackpot!=null){
    picks();meter()
    await delay(630)
    choice.hidden=true;describe();artwork.celebrate()
    await flourish(tiers[data.jackpot]+' jackpot',credits(prizes[data.jackpot]*data.stake)+' bbtUSD',2100)
   }else if(action.startsWith('Pick')){
    choice.hidden=true;artwork.celebrate()
    await flourish(data.mode,modeRule[modes.indexOf(data.mode)])
   }else if(isRoll){
    const f=data.frame
    if(f.potPay)await flourish('Pot full','+'+rate(f.potPay)+' bbtUSD')
    if(f.strike){
     artwork.celebrate()
     await flourish('Lucky Strike','Two wilds + '+rate(f.strikePay)+' bbtUSD')
    }
    if(!pending()&&data.mode){
     if(data.total>data.stake)artwork.celebrate()
     await flourish('Free games complete',credits(data.total)+' total paid',1580)
    }else if(!pending()&&data.total>=data.stake*5&&!f.strike){
     artwork.celebrate()
     await flourish('Forge win',credits(data.total)+' bbtUSD')
    }
   }
   if(!pending())scene=null
  }catch{
   broken=true
   choice.hidden=true;banner.hidden=true
   event.textContent='Interrupted · Return to floor and reopen'
  }finally{
   root.classList.remove('cf-moving')
   busy=false;meter()
   root.dataset.sequence=String(++sequence)
  }
 }
 spin.onclick=()=>act(pending()?'Free':'Spin')
 root.addEventListener('keydown',e=>{
  if(e.repeat&&[' ','Enter'].includes(e.key)&&!e.target.matches('select'))e.preventDefault()
 })
 function showRules(){
  const target=q('[data-rules]')
  target.innerHTML=`<p><strong>One stake covers every way.</strong> 88 credits × denomination × level. No separate line bet. From 0.88 to 2,200.00 fictional bbtUSD. Change your denomination or level on the deck.</p>
  <div class="cf-pays"><div><span>Pay per way</span><span>3 reels</span><span>4 reels</span><span>5 reels</span></div></div>
  <p>Start on the left. Count matching positions on consecutive reels, then multiply those counts. Only the longest match per symbol pays. Add every symbol’s wins. The amounts above include the selected denomination and level.</p>
  <h3>Special emblems</h3><div class="cf-guide"></div>
  <h3>Jackpot vault</h3><p>Reveal three of a kind. Every vault pays one fixed tier. Your choices reveal a shuffled board. Tier chances within a vault are Mini 80% (8×), Minor 18% (25×), Major 1.9% (100×), Grand 0.1% (500×).</p>
  <h3>Return and odds</h3><p>Base game · 1,024 ways. Free games trigger on 2.2000% of paid spins, the vault on 0.4525%. Each free mode has a one-third chance. A free series keeps its original stake and cannot retrigger. All its awards settle together. No paid automatic spins.</p>
  <p>The theoretical return including complete pot cycles is 96% rounded. It is a long-run average. Paid is the gross amount including any stake returned. Net subtracts the bet. The pot shows earned coins and never changes the odds. No purchases, prizes or cash value.</p>`
  if(data){
   const out=document.createElement('p'),f=data.frame
   const paid=n=>credits(n*data.denom*data.level)
   const items=f.wins.map(w=>labels[w.id]+' on '+w.count+' reels × '+w.ways+' ways = '+paid(w.amount))
   if(f.coinPay)items.push('Free coins +'+paid(f.coinPay))
   if(f.potPay)items.push('Full pot +'+paid(f.potPay))
   if(f.strikePay)items.push('Strike +'+paid(f.strikePay))
   if(data.jackpot!=null)items.push(tiers[data.jackpot]+' +'+credits(data.stake*prizes[data.jackpot]))
   out.textContent='Latest result · '+credits(data.stake)+' bet · '+credits(data.total)+(pending()?' banked':' paid')+'\n'+items.join('\n')
   out.className='cf-receipt';target.prepend(out)
  }
  const guide=[
   'Clover substitutes for regular symbols. Lucky Strike (1 in 40 paid spins) adds wilds on reels 2 and 3 plus one whole bet, guaranteeing a positive net.',
   '3 / 4 / 5 hammers give 6 / 8 / 10 free games. Pick one ingot. Bloom adds a row for 3,125 ways. Blaze doubles ways wins. Gale adds a wild on reel 2.',
   '3 or more keys open the vault. Jackpot amounts scale with the bet and appear above Finn.',
   'Every 12 paid-game coins award twice the bet. Progress carries over by player and total stake. In free games each coin pays '+rate(10)+' directly.'
  ]
  labels.forEach((name,i)=>{
   const row=document.createElement('div'),icon=document.createElement('canvas')
   icon.width=icon.height=124;icon.getContext('2d').drawImage(art.emblems[i],0,0,124,124)
   if(i<8){
    row.innerHTML='<span>'+name+'</span>'+pays[i].map(n=>'<span>'+rate(n)+'</span>').join('')
    row.firstElementChild.prepend(icon)
    q('.cf-pays').append(row)
   }else{
    const p=document.createElement('p');p.textContent=guide[i-8];row.append(icon,p)
    q('.cf-guide').append(row)
   }
  })
  if(demo&&root.dataset.fps){
   const diagnostic=document.createElement('p')
   diagnostic.textContent='Last animated spin · '+root.dataset.fps+' fps average · '+root.dataset.gap+' ms longest frame interval. Measured with browser animation callbacks.'
   target.append(diagnostic)
  }
  info.showModal()
  info.scrollTop=0
 }
 q('[data-info]').onclick=showRules;q('[data-close]').onclick=()=>info.close()
 const exit=()=>{
  if(busy)return
  scene=null
  artwork.close();root.close();leave()
 }
 root.oncancel=e=>{e.preventDefault();exit()}
 q('[data-leave]').onclick=exit
 function show(view){
  data=view.frame?view:null
  busy=false;broken=false
  wallet=view.available;pots=view.pots||{}
  choice.hidden=true;banner.hidden=true
  select.value=String(data?.denom||1);level=data?.level||1
  resetSize()
  if(data?.frame.grid[0].length===5)q('.cf-scene').classList.add('cf-bloom')
  if(!root.open)root.showModal()
  artwork.open(data?.frame,data?.pot??pots[cost()]??0)
  if(data)describe()
  else ready()
  meter()
 }
 if(tour)tour.onchange=()=>{
  if(!tour.value||busy)return
  scene=tour.value;tour.value=''
  show(demo(scene))
  act('Spin')
 }
 return {show,get open(){return root.open}}
}
