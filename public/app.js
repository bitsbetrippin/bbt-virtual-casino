import {zones,stations} from './stations.js'
const get = selector => document.querySelector(selector)
function show(title,names){
 get('h2').textContent=title
 get('ul').replaceChildren(...names.map(name=>{
  const item=document.createElement('li')
  item.textContent=name
  return item
 }))
 get('dialog').showModal()
}
get('#all').onclick=()=>show('Directory',stations.map(s=>s.zone+' / '+s.name))
for(const [zone,x,y,names] of zones){
 const pin=document.createElement('button')
 pin.className='pin'
 pin.style.left=x+'%'
 pin.style.top=y+'%'
 pin.title=zone+' · '+names.join(', ')
 pin.setAttribute('aria-label',pin.title)
 pin.onclick=()=>show(zone,names)
 get('section').append(pin)
}

if(location.origin==='http://127.0.0.1:8787'){
 const headers={'X-Practice':'1'}
 const endpoint='/api/practice'
 const money=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2})+' bbtUSD'
 const launch=document.createElement('button')
 launch.textContent='Play Classic 777'
 get('header').append(launch)
 get('footer span:last-child').textContent='Local practice · Fictional bbtUSD · No cash value'
 const game=document.createElement('dialog')
 game.setAttribute('aria-label','Classic 777')
 game.innerHTML=`<form method="dialog"><button>Close</button></form><h2>Classic 777</h2>
 <small>LOCAL PRACTICE · NO CASH VALUE</small>
 <div class="reels" aria-label="Reels"><b>7</b><b>7</b><b>7</b></div>
 <strong id="balance"></strong><p role="status" id="message">Connecting…</p>
 <button id="spin" disabled>Spin · 1 bbtUSD</button>
 <p>Gross payouts including stake · 777 pays 20×, other triples 10×, any pair 1×. Five equally likely symbols per reel.</p>`
 document.body.append(game)
 const spin=get('#spin'), message=get('#message')
 const pending='bbt.practice.pending'
 let busy=false
 async function update(play){
  if(busy) return
  busy=true
  spin.disabled=true
  try{
   const options={headers:{...headers}}
   if(play){
    const id=localStorage.getItem(pending)||crypto.randomUUID()
    localStorage.setItem(pending,id)
    options.method='POST'
    options.headers['Idempotency-Key']=id
    message.textContent='Spinning…'
    game.classList.add('rolling')
   }
   const [response]=await Promise.all([fetch(endpoint,options),new Promise(r=>setTimeout(r,play?550:0))])
   if(response.status===409){
    localStorage.removeItem(pending)
    message.textContent='Insufficient practice funds.'
    return
   }
   if(!response.ok) throw Error()
   const data=await response.json()
   get('#balance').textContent=money(data.available)
   if(play){
    game.querySelectorAll('.reels b').forEach((el,i)=>el.textContent=['◆','★','♠','☾','7'][data.reels[i]])
    message.textContent=data.gross===100?'Pair · Stake returned':data.gross?'Payout · '+money(data.gross):'No match · −1 bbtUSD'
    localStorage.removeItem(pending)
   }else message.textContent=localStorage.getItem(pending)?'Resume your previous spin.':'Ready to spin'
   spin.disabled=data.available<100 && !localStorage.getItem(pending)
  }catch{
   message.textContent='Connection failed. Reopen Classic 777 to retry.'
  }finally{
   game.classList.remove('rolling')
   spin.textContent=localStorage.getItem(pending)?'Recover spin':'Spin · 1 bbtUSD'
   busy=false
  }
 }
 launch.onclick=()=>{game.showModal();update(false)}
 spin.onclick=()=>update(true)
}
