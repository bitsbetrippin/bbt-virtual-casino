import {colors,chip,stack,breakdown} from './chips.js'
// All artwork is drawn in a 160 by 222 vector card space.
const suits={
 '♠':'M0 -50 C-12 -31 -45 -18 -45 7 A23 23 0 0 0 -4 22 Q-6 37 -20 46 H20 Q6 37 4 22 A23 23 0 0 0 45 7 C45 -18 12 -31 0 -50',
 '♥':'M0 45 C-12 28 -47 8 -47 -17 C-47 -45 -14 -56 0 -28 C14 -56 47 -45 47 -17 C47 8 12 28 0 45',
 '♦':'M0 -50 Q17 -21 41 0 Q17 21 0 50 Q-17 21 -41 0 Q-17 -21 0 -50',
 '♣':'M-6 18 A22 22 0 1 1 -14 -17 A23 23 0 1 1 14 -17 A22 22 0 1 1 6 18 L4 18 Q6 37 20 46 H-20 Q-6 37 -4 18'
}
const pip=(s,x,y,size,fill='currentColor',rev=false)=>'<path fill="'+fill+'" transform="translate('+x+' '+y+') scale('+size/100+' '+(rev?-size:size)/100+')" d="'+suits[s]+'"/>'
const svg=body=>'<svg viewBox="0 0 160 222" aria-hidden="true" width="100%" height="100%">'+body+'</svg>'
const flip=body=>body+'<g transform="rotate(180 80 111)">'+body+'</g>'
const medallion=Array.from({length:36},(_,i)=>'<ellipse rx="20" ry="57" transform="rotate('+i*5+')" />').join('')
const reverse=svg(`
 <rect x="5" y="5" width="150" height="212" rx="7" fill="#590719" stroke="#fff3c3" stroke-width="3"/>
 <rect x="10" y="10" width="140" height="202" rx="4" fill="#a81228" stroke="#efb94a"/>
 <g fill="none" stroke="#ffeedd" opacity=".65" stroke-width=".48">${Array.from({length:18},(_,i)=>'<path d="M10 '+(12+i*10)+'L150 '+(40+i*10)+'M150 '+(12+i*10)+'L10 '+(40+i*10)+'"/>').join('')}</g>
 ${flip(`<path d="M12 64V12H148V64L125 44H35Z" fill="#801024" stroke="#f9c962"/>
 <path d="M17 47V17H143V47L115 23L80 38L45 23Z" fill="#de3245" stroke="#f9c962"/>
 ${pip('♠',27,29,15,'#ffe398')}${pip('♠',133,29,15,'#ffe398')}
 <path d="M35 44L80 14L125 44L80 78Z" fill="#a51422" stroke="#ebbc56" stroke-width="2"/>
 <path d="M45 44L80 20L115 44L80 68Z" fill="none" stroke="#ebbc56"/>`)}
 <g transform="translate(80 111)" fill="none" stroke="#ffdd85" stroke-width=".6">${medallion}
 <circle r="44" fill="#9e1525" stroke-width="2"/><circle r="40"/><circle r="35" fill="#740a17" stroke-dasharray="2 2"/>
 ${pip('♠',0,-3,56,'#ffd36b')}${pip('♠',0,-3,49,'#b0202c')}
 <text text-anchor="middle" y="7" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#fffac3" stroke="#481400" stroke-width=".45">BBT</text></g>`)
function court(rank,s){
 const gold='#ffc952',ink='#101e43',accent=rank==='Q'?'#b11f47':'#1a4eab'
 return '<rect x="31" y="16" width="98" height="190" fill="#fcdfa9" stroke="#191631" stroke-width="2"/>'+flip(`
 <g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
 <path fill="${accent}" d="M32 111V88L60 73H104L128 90V112Z"/>
 <path fill="#ac193d" d="M32 95L58 79L104 112H74Z"/>
 <path fill="${gold}" d="M32 98L50 87L84 112H72L50 96L32 106ZM84 111L112 81L118 85L97 111Z"/>
 <path fill="${ink}" d="M51 84Q35 68 57 38L105 35Q130 92 101 87L90 77L58 91Z"/>
 <path fill="#fff1cb" d="M58 42L93 38L101 55L96 68L84 81L66 73L60 57Z"/>
 <path fill="none" d="M60 52Q68 47 76 52M83 51Q91 47 96 51M68 53L71 54M87 53L90 54M80 51L76 62L82 62M73 67Q80 70 87 66"/>
 ${rank==='K'?'<path fill="#172650" d="M59 55L68 66Q80 59 91 66L99 57L95 80L81 93L63 78Z"/><path stroke="#ffc952" d="M74 70H86M73 75L81 86L88 75" fill="none"/>':rank==='Q'?'<path fill="#d1203c" d="M72 66Q82 64 88 66Q79 74 72 66"/><circle cx="56" cy="63" r="5" fill="white"/>':'<path fill="#bb3524" d="M56 47L76 40L58 68L49 71Z"/>'}
 <path fill="${gold}" d="M51 48L44 21L64 34L78 18L95 34L116 20L107 47Z"/>
 <path fill="#b31e38" d="M52 44L53 39H108L107 44ZM72 33L78 25L85 33L78 39Z"/>
 <path fill="${gold}" d="M40 106L36 64L41 58L46 65L45 106Z"/>
 </g>${pip(s,115,65,19)}${pip(s,57,102,15,'#fff5bf')}`)
}
function face(card,wild){
 const [r,s]=card,n=r==='T'?10:+r
 const corner=flip('<text x="19" y="34" fill="currentColor" text-anchor="middle" font-weight="bold" font-family="Georgia,serif" font-size="'+(n===10?29:36)+'">'+(n||r)+'</text>'+pip(s,19,51,24))
 let body=''
 if(r==='A')body='<g transform="translate(80 111)" fill="none" stroke="#c48722" stroke-width=".55" opacity=".7">'+medallion+'</g>'+pip(s,80,111,100,'#d49d34')+pip(s,80,111,91)+pip(s,80,111,25,'#ffde8b')
 else if(!n)body=court(r,s)
 else{
  const center=ys=>ys.map(y=>pip(s,80,y,36,'currentColor',y>111)).join('')
  if(n<=3)body=center(n===2?[54,168]:[42,111,180])
  else{
   const rows=n>=9?[40,87,135,182]:n>=6?[44,111,178]:[49,173]
   body=rows.map(y=>[52,108].map(x=>pip(s,x,y,35,'currentColor',y>111)).join('')).join('')
   body+=center(({5:[111],7:[77],8:[77,145],9:[111],10:[63,159]})[n]||[])
  }
 }
 return svg(corner+body+(wild&&r==='2'?'<rect x="13" y="91" width="134" height="40" rx="7" fill="#122a6d" stroke="#faaf1a" stroke-width="3"/><text x="80" y="121" font-size="29" font-weight="900" fill="#ffdc54" text-anchor="middle">WILD</text>':''))
}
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

export async function mountBlackjack({id,data,remaining,readShoe,submit}){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='/blackjack.css'
 await new Promise((ok,fail)=>{css.onload=ok;css.onerror=fail;document.head.append(css)})
 for(const sheet of document.querySelectorAll('style,link[rel=stylesheet]'))if(sheet!==css)sheet.remove()
 document.title='BBT • Blackjack'
 document.body.innerHTML=`
<main>
<header><div class="brand"><button id="floor">Floor</button><span>♠</span><b>BBT</b><i></i> BLACKJACK</div>
<div class="switch"><button id="seven">7 decks</button><button id="single">Single deck</button></div>
<div class="tools"><button id="sound">Sound on</button><button id="info">Rules</button></div></header>
<div class="wood">
<div id="felt">
<svg id="cloth" viewBox="0 0 1600 793" preserveAspectRatio="none" aria-hidden="true">
<defs>
<filter id="feltNoise"><feTurbulence type="fractalNoise" baseFrequency=".59" numOctaves="3" stitchTiles="stitch"/></filter>
<path id="titlearc" d="M390 205 Q800 355 1210 205"/>
<path id="subtitle" d="M400 260 Q800 400 1200 260"/>
<path id="insurance" d="M380 304 Q800 472 1220 304"/>
<radialGradient id="light" cy=".35" r=".75"><stop stop-color="#128961"/><stop offset=".55" stop-color="#046344"/><stop offset="1" stop-color="#002d28"/></radialGradient>
<linearGradient id="gild"><stop stop-color="#e2af55"/><stop offset=".5" stop-color="#fff2ac"/><stop offset="1" stop-color="#e0ac52"/></linearGradient>
</defs>
<rect width="1600" height="793" fill="url(#light)"/><rect filter="url(#feltNoise)" width="100%" height="100%" opacity=".29" data-css="mix-blend-mode:soft-light"/>
<g fill="none" stroke="#efcf80"><path d="M-30 538Q800 1000 1630 538M-30 546Q800 1008 1630 546" opacity=".52" stroke-width="2"/>
<path d="M-40 559Q800 1018 1640 559" opacity=".38" stroke-dasharray="3 6" stroke-width="3"/></g>
<g id="ink" text-anchor="middle" font-family="Georgia,serif" fill="url(#gild)">
<g transform="translate(800 182)"><path d="M-155 0H-40L-28 -3L-16 0L-28 3L-40 1M155 0H40L28 -3L16 0L28 3L40 1"/><text y="11" font-size="40">♠</text></g>
<text font-size="68" letter-spacing="10" font-weight="bold"><textPath href="#titlearc" startOffset="50%">BLACKJACK</textPath></text>
<text font-size="28" letter-spacing="3" font-weight="bold"><textPath href="#subtitle" startOffset="50%">♦  PAYS 3 TO 2  ♦</textPath></text>
<path d="M310 204Q800 468 1290 204L1267 262L1310 260Q800 544 290 260L333 262Z" stroke="#e7c077" stroke-width="3" fill="#004833" fill-opacity=".5"/>
<path d="M345 231Q800 454 1255 231M343 279Q800 512 1257 279" fill="none" stroke="#e7c077"/>
<text font-size="24" letter-spacing="2"><textPath href="#insurance" startOffset="50%">INSURANCE PAYS 2 TO 1</textPath></text>
</g></svg>
<div id="rack"></div><div id="limits">MIN <b>5</b> &nbsp; ◆ &nbsp; MAX <b>2,000</b></div>
<div id="shoe"><div id="shoeBack"></div></div>
<div id="count"><span id="shoestr"></span><div><i></i></div></div>
<div id="dealer"></div>
<div id="spots"></div><div id="fan"></div>
<div id="splitView"></div>
<div id="notice" role="status"></div>
</div></div>
<section id="deck">
<div class="meters"><button id="bank"><small>Balance · bbtUSD</small><b></b></button><div id="say" aria-live="polite"></div><div id="bet"><small>Table bet</small><b></b></div></div>
<div id="buttons"><div id="picks"></div><div class="actions"><button id="undo">Undo</button><button id="clear">Clear</button><button id="go">Deal</button></div></div>
</section>
<footer><span>BBT CASINO &nbsp; / &nbsp; PLAY ONLY</span><span>Fictional bbtUSD · No cash value</span><button id="pace">Normal speed</button></footer>
</main>
<dialog id="modal"><button id="close" aria-label="Close">×</button><div id="inside"></div></dialog>
`
 const styles=()=>document.querySelectorAll('[data-css]').forEach(el=>{
  el.style.cssText=el.dataset.css
  el.removeAttribute('data-css')
 })
 const seven=id==='7-0'?'4-0':id
 let receipt
const $=id=>document.getElementById(id), txt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2})
const den=n=>n.toLocaleString('en-US'),sum=a=>a.reduce((x,y)=>x+y,0),empty=()=>[0,0,0,0,0]
let bank=data.available/100,bets=[0,0,25,0,0],previous=empty(),undo=[empty()],pick=25
let decks=id==='7-0'?1:7,shoe={length:remaining},phase='bet',fast=false,blind=false,noticeTimer,seat=0,pos=0,inspection=null
let groups=[],dealer=[],insured=empty(),hole=true,roundCost=0,report=[],settled=0
const x=[11,30,50,70,89],y=[36,49,54,49,36]
const mobile=()=>matchMedia('(max-aspect-ratio:1/1)').matches
const ms=t=>document.body.classList.contains("quiet")||matchMedia('(prefers-reduced-motion:reduce)').matches?1:t*(fast?.31:1)
const pause=t=>new Promise(resolve=>setTimeout(resolve,ms(t)))
function counter(){
 const cut=decks===7&&shoe.length<=91
 $('count').classList.toggle('warn',cut)
 $('shoestr').textContent=cut?'CUT • SHUFFLE NEXT':shoe.length+' / '+52*decks+' CARDS'
 $('count').querySelector('i').style.width=100*shoe.length/(52*decks)+'%'
}
function note(msg,time=1950){
 clearTimeout(noticeTimer);$('notice').textContent=msg
 if(msg)noticeTimer=setTimeout(()=>$('notice').textContent='',time)
}
async function fresh(){
 note('Shuffling '+(decks===7?'seven decks':'single deck')+'…',1800)
 const tray=$('shoeBack')
 tray.animate([{transform:'translateY(0)'},{transform:'translateY(15%) rotate(10deg)'},{transform:'translateY(0)'}],{duration:ms(320),iterations:3})
 for(let j=0;j<7;j++){cue('card',j%4);await pause(126)}
 shoe.length=52*decks;counter();await pause(180);note('Fresh shoe • '+shoe.length+' cards',1250)
}
const rankValue=c=>c[0]==='A'?11:Math.min(10,'23456789TJQKA'.indexOf(c[0])+2)
function value(cards){
 let total=sum(cards.map(rankValue)),aces=cards.filter(c=>c[0]==='A').length
 while(total>21&&aces){total-=10;aces--}
 return {total,soft:aces>0}
}
const points=cards=>value(cards).total
const natural=h=>!h.split&&h.cards.length===2&&points(h.cards)===21
const make=(stake,cards=[],split=false)=>({cards,split,stake,hidden:[],done:false})
const active=()=>groups[seat]?.[pos]
function label(h){
 if(h.hidden.length)return 'BLIND'
 const {total,soft}=value(h.cards)
 return total>21?'BUST':natural(h)?'BJ':(soft&&total<21?'S ':'')+total
}
function line(h,key,width=12){
 const parts=h.cards.map((c,i)=>{
  const down=h.hidden.includes(i),cnt=h.cards.length
  const max=width*(mobile()?1.04:1)
  const step=Math.min(2.45,max/Math.max(1,cnt-1))
  const dx=(i-(cnt-1)/2)*step
  const angle=cnt<5?dx*2.6:dx*.75
  const dy=cnt>4?i*.24:Math.abs(dx)*.1
  return '<div class="card '+(down?'down':/[♥♦]/.test(c)?'red':'')+'" data-key="'+key+'-'+i+'" aria-label="'+(down?'Face down':c)+'" data-css="transform:translateX(-50%) translate('+dx+'cqw,'+dy+'cqw) rotate('+angle+'deg)">'+(down?reverse:face(c))+'</div>'
 }).join('')
 return '<div class="line">'+parts+'</div>'
}
function displayTable(){
 const house={cards:dealer,hidden:hole&&dealer.length===2?[1]:[]}
 $('dealer').innerHTML=dealer.length?line(house,'d',13)+'<span class="total">'+(hole?rankValue(dealer[0]):points(dealer)>21?'Bust':points(dealer))+'</span>':'<span class="dealLabel">DEALER STANDS ON ALL 17s</span>'
 const focus=groups[seat]?.length>1&&phase!=='over'?seat:inspection
 $('ink').style.opacity=focus==null?'1':'.1'
 $('splitView').innerHTML=focus==null?'':groups[focus].map((h,j)=>'<div class="lane '+(active()===h?'turn':'')+'">'+line(h,'l'+j,5.6)+'<span class="total">'+label(h)+'</span><span class="tab '+(h.result||'')+'">'+(j+1)+' · '+den(h.stake)+(h.result?' '+h.result:'')+'</span></div>').join('')
 $('spots').innerHTML=bets.map((n,i)=>{
  const a=groups[i]||[],h=a[i===seat?pos:0]||a[0],turn=i===seat&&phase==='play'
  const amount=a.length?sum(a.map(k=>k.stake)):n
  const show=phase==='over'&&h
  const top=show?'<span class="out '+h.result+'">'+(a.length>1?a.length+' hands':h.result.toUpperCase()+' · '+label(h))+'</span>':h?.cards.length?'<span class="total">'+(a.length>1?(a.indexOf(h)+1)+'/'+a.length+' · ':'')+label(h)+'</span>':''
  return '<div class="seat '+(turn?'turn':'')+'" data-css="--x:'+x[i]+'%;--y:'+y[i]+'%">'+top+(h?line(h,'s'+i,9):'')+
  '<button aria-label="Seat '+(i+1)+'" class="spot '+(amount?'funded':'')+'" data-seat="'+i+'" '+(phase==='bet'||(show&&a.length>1)?'':'disabled')+'>'+
   (phase==='bet'?'<span class="seatname">SEAT 0'+(i+1)+'</span>':'')+(amount?stack(amount):phase==='bet'?'+':'')+
   (amount?'<span class="wager">'+den(amount)+(insured[i]?' + I':'')+'</span>':'')+'</button></div>'
 }).join('')
 $('bank').querySelector('b').textContent=txt(bank)
 $('bet').querySelector('b').textContent=txt(phase==='bet'?sum(bets):roundCost)
 styles()
}
function buttons(){
 document.querySelector('main').dataset.phase=phase
 $('floor').disabled=phase==='busy'
 const locked=!['over','bet'].includes(phase)
 for(const id of ['seven','single']){$(id).disabled=locked;$(id).setAttribute('aria-pressed',String((id==='seven')===(decks===7)))}
 $('felt').classList.toggle('one',decks===1)
 $('buttons').classList.toggle('playing',locked)
 $('fan').innerHTML=''
 const bar=document.querySelector('.actions')
 if(locked){
  $('picks').textContent='';bar.innerHTML=''
  if(phase==='insurance'){
   $('picks').textContent='Seat '+(seat+1)+' · Insurance pays 2 to 1'
   bar.innerHTML='<button data-act="pass">No thanks</button><button class="gold" data-act="insure" '+(bank<bets[seat]/2?'disabled':'')+'>Insure '+txt(bets[seat]/2)+'</button>'
  }else if(phase==='play'){
   const h=active(),can=options(h)
   const items=[['hit','Hit',-7.15,-1],['stand','Stand',7.15,-1],['split','Split',-6,2.2],['double','Double',6,2.2],['blind',blind?'Blind ✓':'Blind',0,5.95]]
   const action=([id,name,dx,dy])=>'<button class="'+id+(id==='blind'&&blind?' on':'')+'" data-act="'+id+'" data-css="left:'+dx+'cqw;top:'+dy+'cqw" '+(can[id]?'':'disabled')+'>'+name+'</button>'
   $('fan').style.left=x[seat]+'%';$('fan').style.top=(y[seat]+26.88)+'%'
   $('fan').innerHTML=items.map(action).join('')
   $('picks').textContent='Seat '+(seat+1)+'  •  Hand '+(pos+1)+' of '+groups[seat].length+'  •  '+den(h.stake)+' bbtUSD'
   bar.innerHTML=items.map(action).join('')
   if(h.hidden.length)bar.innerHTML+='<button data-act="show">Peek</button>'
  }
  return
 }
 $('picks').innerHTML=colors.map(([v])=>'<button aria-label="'+v+' chip" title="'+den(v)+(v>2000?' · View reserve chips':' bbtUSD')+'" aria-pressed="'+(v===pick)+'" data-chip="'+v+'">'+chip(v)+'</button>').join('')
 const over=phase==='over'
 bar.innerHTML=over?'<button id="details">Results</button><button id="clear">New bets</button><button id="go" '+(sum(previous)>bank?'disabled':'')+'>Rebet</button>':'<button id="undo" '+(!undo.length?'disabled':'')+'>Undo</button><button id="clear">Clear</button><button id="go" '+(!sum(bets)||bets.some(n=>n>0&&n<5)||sum(bets)>bank?'disabled':'')+'>Deal</button>'
}
function render(msg){
 displayTable();buttons();styles()
 if(msg!==undefined)$('say').textContent=msg
}
function options(h){
 const two=h.cards.length===2,canPay=bank>=h.stake
 return {hit:true,stand:true,blind:true,show:!!h.hidden.length,double:two&&canPay&&h.stake*2<=2000,
  split:two&&!h.hidden.length&&h.cards[0][0]===h.cards[1][0]&&groups[seat].length<5&&canPay}
}
function betting(msg){
 groups=[];dealer=[];seat=pos=0;inspection=null;insured=empty();phase='bet';hole=true
 render(msg||'Select a chip, then tap a seat')
}
function chipsMove(from,to,n){
 if(!from||!to||!n)return
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
 const ghost=document.createElement('div'),w=Math.min($('felt').clientWidth*.045,100)
 const center=r=>[r.left+r.width/2-w/2,r.top+r.height/2-w/2]
 const [ax,ay]=center(a),[bx,by]=center(b)
 ghost.style.cssText='position:fixed;z-index:90;pointer-events:none;left:0;top:0;width:'+w+'px;height:'+w+'px;filter:drop-shadow(0 4px 4px #0008)'
 ghost.innerHTML=chip(breakdown(n)[0]?.[0]||1)
 document.body.append(ghost)
 ghost.animate([{transform:'translate('+ax+'px,'+ay+'px) rotate(-40deg) scale(.8)'},{transform:'translate('+(ax+bx)/2+'px,'+((ay+by)/2-w)+'px) rotate(20deg) scale(1.17)',offset:.45},{transform:'translate('+bx+'px,'+by+'px) rotate(80deg) scale(.64)',opacity:0}],{duration:ms(480),easing:'ease-in-out'}).finished.then(()=>ghost.remove())
}
const spotAt=i=>document.querySelector('[data-seat="'+i+'"]')
function place(i){
 if(phase==='over'&&groups[i]?.length>1){inspection=inspection===i?null:i;displayTable();return}
 if(phase!=='bet')return
 if(bets[i]+pick>2000)return note('Maximum 2,000 per hand')
 if(sum(bets)+pick>bank)return note('Insufficient wallet balance')
 chipsMove(document.querySelector('[data-chip="'+pick+'"]'),spotAt(i),pick);undo.push([...bets]);bets[i]+=pick;cue('coin')
 render(bets[i]<5?'Minimum 5 per hand':'Tap another spot or deal')
 const pile=document.querySelector('[data-seat="'+i+'"] .pile')
 if(pile)pile.animate([{opacity:.2,transform:'translate(-50%,100%) scale(1.3)'},{transform:'translate(-50%,-50%)'}],{duration:ms(300),easing:'ease-out'})
}
async function fly(h,hidden,card){
 const house=h===null,arr=house?dealer:h.cards
 if(hidden&&!house)h.hidden.push(arr.length)
 arr.push(card);shoe.length--;counter()
 displayTable()
 const key=(house?'d':'s'+seat)+'-'+(arr.length-1)
 const el=document.querySelector('[data-key="'+key+'"]')
 if(!el)return
 const to=el.getBoundingClientRect(),from=$('shoeBack').getBoundingClientRect()
 const dx=from.left-to.left,dy=from.top-to.top
 const end=el.style.transform
 cue('card',arr.length)
 if(!hidden&&!(house&&hole&&arr.length===2)){
  const front=el.innerHTML
  el.innerHTML=reverse
  const turn=el.animate([{scale:'1 1'},{scale:'.035 1',offset:.47},{scale:'1 1'}],{duration:ms(320)})
  setTimeout(()=>{el.innerHTML=front},ms(150))
 }
 const anim=el.animate([{transform:'translate('+dx+'px,'+dy+'px) translateX(-50%) rotate(17deg) scale(.69)',opacity:.4},
 {transform:'translate('+dx*.38+'px,'+(dy*.45-28)+'px) translateX(-50%) rotate(-7deg) scale(1.08)',opacity:1,offset:.51},{transform:end}],{duration:ms(365),easing:'cubic-bezier(.18,.68,.29,1)'})
 await anim.finished.catch(()=>{})
}
async function revealCard(h){
 const key=h?'s'+seat:'d'
 const cards=[...document.querySelectorAll('[data-key^="'+key+'-"].down')]
 if(cards.length){
  cue('card',0)
  for(const c of cards)c.animate([{scale:'1 1'},{scale:'0 1'}],{duration:ms(140),fill:'forwards'})
  await pause(140)
 }
 if(h)h.hidden=[]
 else hole=false
 displayTable()
 for(const c of cards)document.querySelector('[data-key="'+c.dataset.key+'"]')?.animate([{scale:'0 1'},{scale:'1 1'}],{duration:ms(180)})
 await pause(180)
}

function apply(r){
 receipt=r
 bank=r.available/100
 bets=r.bets.slice();previous=bets.slice();undo=[]
 insured=r.insured
 groups=structuredClone(r.groups);dealer=r.dealer.slice()
 phase=r.phase;seat=r.seat;pos=r.pos;inspection=null
 roundCost=r.stake/100;hole=phase!=='over'
 shoe.length=r.remaining;counter()
 if(!hole){
  report=[]
  settled=r.gross/100
  groups.forEach((a,i)=>{
   a.forEach((h,j)=>report.push(['Seat '+(i+1)+' · '+(j+1)+'  '+h.cards.join(' '),h.stake,h.pay]))
   if(insured[i])report.push(['Seat '+(i+1)+' insurance',insured[i],r.insurancePay[i]])
  })
  const net=settled-roundCost
  render(r.voided?'Shoe exhausted • All stakes returned':(net>0?'Won +':net===0?'Even · ':'Lost −')+txt(Math.abs(net))+'  •  Returned '+txt(settled))
 }else render(phase==='insurance'?'Dealer shows an ace':'Seat '+(seat+1)+' • '+label(active())+' • Your move')
}
async function request(action){
 if(action==='blind'){blind=!blind;render(blind?'Split and double cards face down':'Cards face up');return}
 const opening=action==='Deal'
 phase='busy';buttons()
 $('say').textContent='Checking wallet…'
 const move=blind&&['split','double'].includes(action)?'blind'+action[0].toUpperCase()+action.slice(1):action
 const r=await submit(opening?{id,action,bets,step:0}:{id,action:move,step:receipt.step,round:receipt.round})
 bank=(r.available-(r.gross||0))/100
 roundCost=r.stake/100;insured=r.insured
 $('say').textContent=opening?'Dealing…':'Playing…'
 if(opening){
  groups=bets.map(n=>n?[make(n)]:[])
  shoe.length=r.remaining+r.dealer.length+r.groups.flat().length*2
  for(let j=0;j<2;j++){
   for(seat=0;seat<5;seat++)if(bets[seat])await fly(active(),false,r.groups[seat][0].cards[j])
   await fly(null,j===1,j?null:r.dealer[0])
  }
 }else{
  const h=active(),after=r.groups[seat]?.[pos]
  if(action==='split'){
   const other=make(h.stake,[h.cards.pop()],true)
   h.split=true;groups[seat].splice(pos+1,0,other)
   cue('coin')
   await fly(h,blind,after.cards[1])
   pos++;await fly(other,blind,r.groups[seat][pos].cards[1]);pos--
  }else if(action==='double'||action==='hit'){
   h.stake=after.stake
   await fly(h,blind&&action==='double',after.cards.at(-1))
  }else if(action==='show'){
   h.cards=after.cards.slice();await revealCard(h)
  }
 }
 if(r.phase==='over'){
  dealer[1]=r.dealer[1];await revealCard(null)
  for(seat=0;seat<5;seat++)for(pos=0;pos<groups[seat].length;pos++){
   const h=active()
   if(h.hidden.length){h.cards=r.groups[seat][pos].cards.slice();displayTable();await revealCard(h)}
  }
  for(const card of r.dealer.slice(2))await fly(null,false,card)
  for(const [i,hands] of r.groups.entries())if(hands.length){
   const earned=sum(hands.map(h=>h.pay))+r.insurancePay[i]
   chipsMove(spotAt(i),earned?$('bank'):$('rack'),earned||bets[i])
  }
  if(r.gross)cue('coin')
  await pause(480)
  if(r.shuffle)await fresh()
 }
 apply(r)
 if(r.shuffle){shoe.length=52*decks;counter()}
}
function modal(html){
 $('inside').innerHTML=html
 $('modal').showModal();styles()
}
function funds(){
 modal('<h2>Chip rack</h2><p>Wallet balance • '+txt(bank)+' bbtUSD</p>'+colors.slice().reverse().map(([v])=>{
  const count=breakdown(bank).find(a=>a[0]===v)?.[1]||0
  return '<div class="bankrow"><span class="coin">'+chip(v)+'</span>'+den(v)+' × '+count+'<span>'+den(v*count)+'</span></div>'
 }).join('')+'<p>5K and 10K are reserve chips. Each hand is capped at 2,000. Fractional credits stay in the balance.</p>')
}
function rules(){
 modal(`<h2>BBT Blackjack</h2>
 <p>Select a chip, then tap one or more betting circles. Each tap adds a chip. You control all five spots with your wallet. Bets are 5–2,000 fictional bbtUSD per hand including doubles.</p>
 <p><b>Hit</b> takes another card. <b>Stand</b> keeps your hand. <b>Double</b> matches your bet for one final card. A natural blackjack pays 3 to 2. Other wins pay even money. A tie returns the wager.</p>
 <p><b>Split</b> equal ranks up to four times per seat. Each new hand requires a matching bet. Double after splitting is allowed. Split aces get one card each and stop. Split 21 pays even money.</p>
 <p><b>Blind</b> toggles face-down cards on splits and doubles. Use Peek on a blind split to see the card before deciding. Doubles stay down until the dealer reveals. The dealer stands on soft 17. Insurance against an ace costs half your bet and pays 2 to 1 on dealer blackjack.</p>
 <p>Seven decks carry over to the 75% cut card. Single deck shuffles after every round. Rebet repeats the original wagers and deals. Select Balance to see your chip rack.</p>
 <p>No cash value, purchases, transfers or prizes. Play only.</p>`)
}
function results(){
 modal('<h2>Round results</h2><p>Dealer · '+dealer.join(' ')+' · '+points(dealer)+'</p><div class="bankrow">Hand<span>Bet → Return</span></div>'+report.map(([text,n,r])=>'<div class="bankrow">'+text+'<span>'+txt(n)+' → '+txt(r)+'</span></div>').join('')+'<p>Wagered '+txt(roundCost)+' · Returned '+txt(settled)+'</p>')
}

async function mode(n){
 if(n===decks||!['bet','over'].includes(phase))return
 if(phase==='over')bets=empty()
 phase='busy';buttons()
 const next=n===1?'7-0':seven
 const snapshot=await readShoe(next)
 if(snapshot.active)throw Error('Wallet changed')
 id=next;decks=n;shoe.length=snapshot.remaining;bank=snapshot.available/100
 undo=[];counter();betting()
}
async function click(e){
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 wake()
 const {act:action,seat:which,chip:v}=b.dataset
 if(action)return request(action)
 if(which!==undefined)return place(+which)
 if(v){
  if(+v>2000)return funds()
  if(phase==='over'){bets=empty();betting()}
  pick=+v;cue('key');render('Tap a seat to add '+den(pick))
  return
 }
 switch(b.id){
 case 'clear':if(phase==='bet')undo.push([...bets]);bets=empty();betting();break
 case 'undo':if(phase==='bet'&&undo.length){bets=undo.pop();betting()}break
 case 'go':if(phase==='over'){bets=[...previous];betting()}return request('Deal')
 case 'info':rules();break
 case 'bank':funds();break
 case 'close':$('modal').close();break
 case 'single':return mode(1)
 case 'seven':return mode(7)
 case 'pace':fast=!fast;b.textContent=fast?'Quick play':'Normal speed';break
 case 'details':results();break
 case 'sound':muted=!muted;b.textContent=muted?'Sound off':'Sound on';wake();cue('key');break

 case 'floor':location.reload();break
 }
}
document.addEventListener('click',async e=>{
 try{await click(e)}catch{
  phase='blocked';buttons()
  $('say').textContent='Play paused • Return to Floor to recover your wallet'
 }
})
$('shoeBack').innerHTML=reverse
$('rack').innerHTML=colors.map(([,c,e])=>'<div data-css="--c:'+c+';--e:'+e+'"></div>').join('')
if(data.table){
 apply(data)
 if(data.shuffle){shoe.length=52*decks;counter()}
}else{
 counter()
 if(bank<25)bets=empty()
 betting(bank<25?'Select a chip and a seat':'25 on seat 3 · Tap a spot to add chips')
}
}
