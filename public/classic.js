import {emblem,casing} from './classic-art.js'
import {drums,motion} from './classic-reels.js'
import {symbols,paths,symbolAt,triples,evaluate} from './classic-math.js'

const money=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const reduced=()=>document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches

// A short filtered mechanical impulse. No soundtrack, external files or timers
// are needed for sound, and a blocked audio context never interferes with play.
function mechanism(){
 let audio,noise,enabled=false
 const click=(hz=1100,duration=.045,level=.19)=>{
  if(!enabled||!audio)return
  try{
   const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
   src.buffer=noise
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.6
   gain.gain.value=level
   gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration)
   src.connect(filter).connect(gain).connect(audio.destination);src.start()
  }catch{}
 }
 return {click,toggle(){
  try{
   if(!audio){
    audio=new AudioContext()
    noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.24),audio.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   }
   audio.resume().catch(()=>{})
   enabled=!enabled
   click()
  }catch{enabled=false}
  return enabled
 }}
}
function stepper(label,plural,key,count,format){
 return `<div class="c7-step"><span>${label}</span>
 <button data-step="-1" aria-label="Decrease ${plural}">−</button>
 <select aria-label="${label}" data-bet="${key}">${Array.from({length:count},(_,i)=>'<option>'+format(i+1)+'</option>').join('')}</select>
 <button data-step="1" aria-label="Increase ${plural}">+</button></div>`
}
function structure(demo){
 return `<div class="c7-bar">
 <button data-exit aria-label="${demo?'Reset demo':'Floor'}">${demo?'↻　Reset demo':'‹　Floor'}</button>
 <span>${demo?'OFFLINE · ':''}BBT &nbsp; / &nbsp; CLASSIC 777</span>
 <button data-help>Paytable</button>
 <button data-audio aria-label="Sound" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 9h4l5-5v16l-5-5H2z" fill="currentColor"/><path d="M16 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>
 </div>
 <div class="c7-stage">
 <div class="c7-body">
 <canvas class="c7-case" width="1800" height="1500" aria-hidden="true"></canvas>
 <div class="c7-bulbs" aria-hidden="true">${'<i></i>'.repeat(11)}</div>
 <div class="c7-drums" role="img" aria-label="Three reels"><div></div><div></div><div></div></div>
 <svg class="c7-path" viewBox="0 0 1200 1000" aria-hidden="true">
 <polyline stroke="#43070a" stroke-width="8"/><polyline stroke="#ffd755" stroke-width="4"/>
 </svg>
 <button class="c7-arm" aria-label="Pull lever" title="Pull to spin"><span></span></button>
 <div class="c7-meters">
 <div>Credits <output data-credit></output></div>
 <div>Total bet <output data-stake></output></div>
 <div>Last paid <output data-paid>0.00</output></div></div>
 <div class="c7-controls">
 ${stepper('Lines','lines','lines',27,n=>n)}
 ${stepper('Bet per line','bet','unit',20,n=>money(n*25))}
 <button class="c7-go" aria-label="Spin" autofocus>Spin</button></div>
 </div></div>
 <div class="c7-bottom"><div data-status role="status"></div><div data-note>Play only · Fictional bbtUSD · No cash value</div></div>
 <dialog class="c7-info" aria-label="Paytable">
 <div class="c7-heading">BBT 777 <button data-done>Close</button></div>
 <div data-rates></div><div class="c7-awards"></div>
 <p>Only the best match per line pays. Cherries count from the left. Paid amounts include any returned stake. Net equals total paid minus total bet.</p>
 <h3>Paylines</h3><p>Choose a number to play every line up to it. Each path reads one symbol on each reel, left to right.</p>
 <div class="c7-map"></div>
 <p>Every reel stops independently at one of 25 positions. One line has a 1 in 15,625 chance of three sevens. With all lines, it’s 27 in 15,625. Lines share symbols. The theoretical long-run return is 96% at every setting. Individual spins vary.</p>
 <div data-breakdown></div>
 </dialog>`
}
export function makeClassic(submit,onExit,demo=false){
 const dialog=document.createElement('dialog')
 dialog.className='classic'
 dialog.setAttribute('aria-label','BBT Classic 777')
 dialog.innerHTML=structure(demo)
 document.body.append(dialog)
 const find=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)]
 const spin=find('.c7-go'),arm=find('.c7-arm'),info=find('.c7-info'),status=find('[data-status]')
 const paylines=find('[data-bet=lines]'),denom=find('[data-bet=unit]'),rolls=find('.c7-drums')
 const audio=mechanism()
 let engines,stops=[0,0,0],busy=false,interrupted=false,available=0,receipt=null,timer
 const lines=()=>paylines.selectedIndex+1,unit=()=>(denom.selectedIndex+1)*25
 const total=()=>lines()*unit()
 const drawPath=number=>{
  const points=number?paths[number-1].map((row,r)=>[310+r*290,461+(row-1)*153]):[]
  if(points.length){
   points.unshift([182,points[0][1]])
   points.push([1018,points[3][1]])
  }
  for(const p of all('.c7-path polyline'))p.setAttribute('points',points.map(pair=>pair.join(',')).join(' '))
 }
 function announce(){
  if(interrupted){status.textContent='Spin interrupted. Return to the floor and reopen to recover.';return}
  if(available<total()){status.textContent=available<25?'Insufficient fictional credits.':'Lower your bet to fit your credits.';return}
  status.textContent=lines()+' '+(lines()===1?'line':'lines')+' × '+money(unit())+' = '+money(total())+' bbtUSD'
 }
 function sync(){
  const locked=busy||interrupted
  spin.disabled=arm.disabled=locked||total()>available
  find('[data-help]').disabled=locked
  find('[data-exit]').disabled=busy
  for(const s of [paylines,denom]){
   s.disabled=locked
   s.previousElementSibling.disabled=locked||s.selectedIndex===0
   s.nextElementSibling.disabled=locked||s.selectedIndex===s.length-1
  }
  find('[data-stake]').textContent=money(total())
  find('[data-credit]').textContent=money(available)
  find('[data-paid]').textContent=money(receipt?.gross||0)
 }
 function clear(){
  clearInterval(timer)
  drawPath(null)
  dialog.classList.remove('c7-win')
 }
 function change(){
  clear();sync();announce();audio.click()
 }
 for(const s of [paylines,denom])s.onchange=change
 for(const key of all('[data-step]'))key.onclick=()=>{
  const s=key.parentElement.querySelector('select')
  s.selectedIndex+=Number(key.dataset.step)
  change()
 }
 all('.c7-bulbs i').forEach((bulb,i)=>bulb.style.animationDelay=(i*.075)+'s')
 const sound=find('[data-audio]')
 sound.onclick=()=>{
  const active=audio.toggle()
  sound.setAttribute('aria-pressed',active)
  sound.querySelector('path:last-child').setAttribute('d',active?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6l-6 6')
 }
 function showBoard(){
  const board=[0,1,2].map(row=>stops.map((n,r)=>symbols[symbolAt(r,n,row)]).join(', ')).join(' / ')
  rolls.setAttribute('aria-label',board)
 }
 function settle(data){
  receipt=data
  available=data.available
  stops=data.stops.slice()
  stops.forEach((n,r)=>engines[r](n))
  showBoard()
  // Only a positive net activates the additional lights.
  const net=data.gross-data.stake
  const hits=data.hits
  dialog.classList.toggle('c7-win',net>0)
  let i=0
  function display(){
   const hit=hits[i]
   if(hit)drawPath(hit[0])
   status.textContent=data.text+' · Net '+(net>0?'+':'')+money(net)+' bbtUSD'+(hit?' · Line '+hit[0]+' ×'+hit[1]+(hits.length>1?' ('+(i+1)+'/'+hits.length+')':''):'')
   i=(i+1)%Math.max(1,hits.length)
  }
  display()
  if(hits.length>1&&!reduced())timer=setInterval(display,2100)
  sync()
 }
 function animate(result){
  const start=performance.now()
  const done=[false,false,false]
  let readyAt=Infinity,data,error,tick=-1,frames=0,first,gap=0,last
  result.then(value=>{data=value;readyAt=(performance.now()-start)/1000},e=>{error=e})
  return new Promise((resolve,reject)=>{
   function frame(now){
    try{
     if(error){reject(error);return}
     const t=Math.max(0,(now-start)/1000)
     if(reduced()){
      if(data){resolve(data);return}
     }else{
      first??=now
      if(last)gap=Math.max(gap,now-last)
      last=now;frames++
      if(tick!==Math.floor(t*17)){
       tick=Math.floor(t*17)
       audio.click(2000,.035,.042)
      }
      for(let r=0;r<3;r++)if(!done[r]){
       const [value,speed,landed]=motion(stops[r],data?.stops[r],r,t,readyAt)
       engines[r](value,speed)
       if(landed){done[r]=true;audio.click(420,.22,1)}
      }
      if(done.every(Boolean)){
       dialog.dataset.fps=((frames-1)*1000/Math.max(1,now-first)).toFixed(1)
       dialog.dataset.maxGap=gap.toFixed(1)
       resolve(data);return
      }
     }
     if(t>4&&!data)status.textContent='Waiting for the original receipt…'
     requestAnimationFrame(frame)
    }catch(e){reject(e)}
   }
   requestAnimationFrame(frame)
  })
 }
 async function play(){
  if(busy||interrupted||info.open||total()>available)return
  clear()
  busy=true;sync()
  dialog.classList.add('c7-rolling')
  status.textContent='Spinning · '+money(total())+' bbtUSD'
  rolls.setAttribute('aria-label','Spinning')
  audio.click(540,.21,.8)
  try{
   const result=submit(lines(),unit()).then(data=>{
    const check=evaluate(data.stops,lines(),unit())
    if(data.lines!==lines()||data.unit!==unit()||data.gross!==check.gross||data.stake!==check.stake||
      !Number.isSafeInteger(data.available)) throw Error('Invalid receipt')
    return {...check,available:data.available}
   })
   const data=reduced()?await result:await animate(result)
   settle(data)
  }catch{
   interrupted=true
   rolls.setAttribute('aria-label','Result pending')
   announce()
  }finally{
   busy=false;dialog.classList.remove('c7-rolling');sync()
   if(!spin.disabled)spin.focus({preventScroll:true})
  }
 }
 spin.onclick=play
 let grab,pulled=false
 arm.onclick=e=>{if(!pulled||!e.detail)play();pulled=false}
 arm.onpointerdown=e=>{if(!busy){pulled=false;grab=e.clientY;arm.setPointerCapture(e.pointerId)}}
 arm.onpointermove=e=>{
  if(grab==null)return
  const pull=(e.clientY-grab)/dialog.clientHeight
  if(pull>.06){grab=null;pulled=true;play()}
 }
 arm.onlostpointercapture=()=>{grab=null}
 dialog.addEventListener('keydown',e=>{
  if(e.target.closest('.c7-info')||e.target.matches('select'))return
  if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault()
 })
 const exit=()=>{if(!busy){clear();dialog.close();onExit()}}
 dialog.oncancel=e=>{e.preventDefault();exit()}
 find('[data-exit]').onclick=exit
 find('[data-done]').onclick=()=>info.close()
 function paytable(){
  find('[data-rates]').textContent='Per line · '+money(unit())+' bbtUSD  /  '+lines()+' active · '+money(total())+' total'
  const awards=find('.c7-awards')
  awards.replaceChildren()
  for(const i of [0,1,2,4,5,3,6,7,8,9]){
   const mult=triples[i]??(i===8?5:1),row=document.createElement('div')
   const label=i<8?symbols[i]+' × 3':i===8?'First two cherries':'First cherry only'
   row.innerHTML='<span>'+label+'</span><strong>'+mult+'×</strong><output>'+money(unit()*mult)+'</output>'
   row.prepend(emblem(i<8?i:3))
   awards.append(row)
  }
  const map=find('.c7-map')
  map.replaceChildren()
  for(const [i,path] of paths.entries()){
   const el=document.createElement('button')
   el.setAttribute('aria-label','Play lines 1 to '+(i+1))
   el.setAttribute('aria-pressed',i<lines())
   el.innerHTML=(i+1)+'<svg viewBox="0 0 36 30" aria-hidden="true">'+
    Array.from({length:9},(_,n)=>'<circle cx="'+(6+12*(n%3))+'" cy="'+(5+10*Math.floor(n/3))+'" r="2" fill="currentColor" opacity=".43"/>').join('')+
    '<polyline fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="'+path.map((row,k)=>(6+12*k)+','+(5+10*row)).join(' ')+'"/></svg>'
   el.onclick=()=>{paylines.selectedIndex=i;change();info.close()}
   map.append(el)
  }
  find('[data-breakdown]').textContent=receipt?'Previous spin · '+money(receipt.stake)+' bet · '+money(receipt.gross)+' paid. '+
   receipt.hits.map(([n,x])=>'Line '+n+' paid '+money(x*receipt.unit)).join(' · '):''
  info.showModal()
  info.scrollTop=0
 }
 find('[data-help]').onclick=paytable
 return {
  get open(){return dialog.open},
  show(data){
   clear();interrupted=false
   available=data.available
   receipt=null
   paylines.selectedIndex=(data.lines??1)-1
   denom.selectedIndex=(data.unit??100)/25-1
   dialog.showModal()
   if(!engines){
    casing(find('.c7-case'))
    engines=drums([...rolls.children])
   }
   if(data.stops)settle(data)
   else{
    stops=[0,0,0]
    stops.forEach((n,r)=>engines[r](n))
    showBoard();sync();announce()
    if(data.gross!==undefined){
     find('[data-paid]').textContent=money(data.gross)
     status.textContent='Previous Classic spin recovered · Paid '+money(data.gross)+' bbtUSD'
    }
   }
  }
 }
}
