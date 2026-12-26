// Only decorate visible results. Hidden cards and the draw stay on the Worker.
export function reveal(table,station,data){
 if(!data.text) return
 function tile(value,kind){
  const el=document.createElement('span')
  el.className='piece '+kind
  el.textContent=value
  el.setAttribute('aria-hidden','true')
  table.append(el)
 }
 if(station.id==='8-0'){
  const dice=data.text.match(/([1-6]) \+ ([1-6])/)
  if(dice) for(const n of dice.slice(1)) tile('⚀⚁⚂⚃⚄⚅'[n-1],'die')
 }else if(station.zone==='Roulette'){
  const win=data.text.match(/→ (\d+) · (Red|Black|Green)/)
  if(win) tile(win[1],'pocket '+win[2])
 }else if(!data.cards){
  for(const c of data.text.match(/[2-9TJQKA][♥♦♣♠]/g)||[]) tile(c.replace('T','10'),'card '+(/[♥♦]/.test(c)?'ruby':''))
 }
 if(document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches) return
 for(const [i,el] of [...table.querySelectorAll('.piece,button,.reels b')].entries()){
  const transform=el.matches('.die,.pocket')?'translateY(-20px) rotate(-260deg)':el.matches('b')?'rotateX(-95deg)':'translate(12px,-12px) rotate(8deg)'
  el.animate([{opacity:0,transform},{opacity:1,transform:'none'}],{duration:340,delay:Math.min(i,6)*55,fill:'backwards',easing:'ease-out'})
 }
}
