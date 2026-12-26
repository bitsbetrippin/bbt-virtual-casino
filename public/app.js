let practice
if(location.origin==="http://127.0.0.1:8787") practice=await import("./floor.js")
else if(location.protocol==='https:'){
 try{
  const info=await (await fetch('/api/health',{cache:'no-store'})).json()
  if(info.play===true&&['access','passkey'].includes(info.identity)){
   if(info.identity==='passkey') document.body.dataset.identity='passkey'
   practice=await import('./floor.js')
  }
 }catch{ document.querySelector('dialog p').textContent='Play unavailable. Reload to reconnect.' }
}
import {zones,stations} from './stations.js'
const get = selector => document.querySelector(selector)
function show(title,names){
 get('h2').textContent=title
 get('ul').replaceChildren(...names.map(name=>{
  const item=document.createElement('li')
  item.textContent=name
  practice?.enable(item,name)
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

