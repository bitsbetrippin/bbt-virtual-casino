// All source art is local. The 4:3 atlas has optical centers rather than
// letter labels. Cache the twelve bevels and foil treatments before motion.
const tau=Math.PI*2
export const quiet=()=>document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches
function paint(w,h=w){
 const c=document.createElement('canvas')
 c.width=Math.round(w);c.height=Math.round(h)
 return c
}
function blend(gradient,ramp){
 const colors=ramp.split(' ')
 colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),'#'+v))
 return gradient
}
const band=(c,y,h,s)=>blend(c.createLinearGradient(0,y,0,y+h),s)
const shine=(c,x,y,r,s)=>blend(c.createRadialGradient(x,y,0,x,y,r),s)
const metal='fffed8 fff37b ffa91f cf5c08 ffd54d ffffb7 ffc348'
function ellipse(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
}
function badge(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function bevel(c,str,x,y,size,width,colors=metal){
 c.save()
 c.textAlign='center';c.textBaseline='alphabetic'
 c.font='1000 '+size+'px Georgia, "Times New Roman", serif'
 c.lineJoin='round'
 const t=width/c.measureText(str).width
 c.translate(x,y);c.scale(t,1)
 for(const [w,col,d] of [[.16,'#061b1d',.06],[.11,'#733407',.05],[.065,'#ffed8f',0],[.033,'#562012',0]]){
  c.lineWidth=w*size;c.strokeStyle=col;c.strokeText(str,0,size*d)
 }
 c.fillStyle=band(c,-size*.71,size*.76,colors);c.fillText(str,0,0)
 c.restore()
}
function glimmer(c,x,y,r,angle=0){
 c.save();c.translate(x,y);c.rotate(angle)
 ellipse(c,0,0,r,r,shine(c,0,0,r,'fffde9ff ffd75840 ffcb2400'))
 c.beginPath()
 for(let i=0;i<4;i++){
  c.rotate(tau/4)
  if(!i)c.moveTo(-r,0)
  c.quadraticCurveTo(0,0,0,-r)
 }
 c.fillStyle='#ffffef';c.fill()
 c.restore()
}
function tiles(source,edge){
 // Remove the dark backing color as a single texture pass so the original
 // foil artwork blends continuously into each symbol's own pool of light.
 const atlas=paint(source.naturalWidth,source.naturalHeight)
 const raster=atlas.getContext('2d')
 raster.drawImage(source,0,0)
 const pixels=raster.getImageData(0,0,atlas.width,atlas.height)
 const rgba=pixels.data
 for(let i=0;i<rgba.length;i+=4){
  const mask=Math.min(1,Math.max(0,(Math.max(rgba[i],rgba[i+1],rgba[i+2])-38)/43))
  rgba[i+3]=Math.round(255*mask)
 }
 raster.putImageData(pixels,0,0)
 const list=[]
 for(let id=0;id<12;id++){
  const cvs=paint(edge)
  const c=cvs.getContext('2d')
  c.scale(edge/360,edge/360)
  c.fillStyle=band(c,0,360,'142c3a 071325 051226 101e2a')
  c.fillRect(0,0,360,360)
  const aura=['136947','3f3532','72380b','132c67','4a092e','400857','033d52','603212','06763e','0638a5','780d22','683c06'][id]
  c.fillStyle=shine(c,180,175,207,aura+'af '+aura+'3b 00091300')
  c.fillRect(0,0,360,360)
  const x=[3,369,726,1098][id%4],w=[353,350,358,343][id%4]
  const y=id<4?3:id<8?362:691,h=id<4?353:id<8?323:357
  const special=id>=8
  const size=special?284:id>=4?273:315
  c.globalCompositeOperation='screen'
  c.drawImage(atlas,x,y,w,h,(360-size)/2,special?9:(360-size)/2,size,size)
  c.globalCompositeOperation='source-over'
  if(special){
   const color=['064a21','112790','731342','722908'][id-8]
   badge(c,31,264,298,78,34,band(c,264,78,metal))
   badge(c,36,269,288,67,30,band(c,269,67,'06131c '+color+' 010914'))
   bevel(c,['WILD','FREE','VAULT','POT'][id-8],180,325,70,id===10?240:202)
  }
  list.push(cvs)
 }
 return list
}
function sky(img){
 const cvs=paint(2128,1064),c=cvs.getContext('2d')
 c.scale(cvs.width/1774,cvs.height/887)
 c.drawImage(img,0,0)
 // Inlaid crest above the valley, set clear of Finn's goggles.
 c.save();c.translate(1070,132)
 c.shadowColor='#032714dd';c.shadowBlur=25
 ellipse(c,0,24,559,128,shine(c,0,24,520,'033523da 0e614abd 0a392700'))
 c.shadowBlur=0
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  for(let i=0;i<3;i++){
   const line=new Path2D('M130 '+(-85+i*13)+'l'+(227-35*i)+' -10 l-28 14 -196 4Z')
   c.fillStyle=band(c,-100,60,metal);c.fill(line)
  }
  c.restore()
 }
 bevel(c,'BBT',0,-42,80,186)
 // Slight fanned baselines give the metal title a broad, cast arch.
 const title='CLOVERFORGE'
 const widths=[111,95,116,110,95,106,96,116,106,116,98]
 let x=-widths.reduce((a,b)=>a+b)/2
 for(let i=0;i<title.length;i++){
  const w=widths[i],center=x+w/2
  c.save()
  c.translate(center,88+center*center*.00013)
  c.rotate(center*.00025)
  bevel(c,title[i],0,0,i===0||i===6?171:143,w+1)
  c.restore()
  x+=w
 }
 c.restore()
 c.fillStyle=band(c,760,127,'03181100 051c18ab')
 c.fillRect(0,760,1774,127)
 return cvs
}
function coin(){
 const cvs=paint(124),c=cvs.getContext('2d')
 ellipse(c,62,64,61,59,'#673103')
 ellipse(c,62,60,60,58,band(c,0,120,metal))
 ellipse(c,62,60,49,47,'#b75800')
 ellipse(c,62,60,44,43,band(c,15,95,'fb950f ffff72 e49b0c'))
 bevel(c,'B',62,86,78,52)
 return cvs
}
function kettle(token,n){
 const cvs=paint(650,520),c=cvs.getContext('2d')
 ellipse(c,325,459,303,55,shine(c,325,459,295,'130c03ed 301603bc 1d0f0000'))
 for(const x of [180,470])ellipse(c,x,437,44,33,band(c,401,68,metal))
 for(const x of [78,572]){
  ellipse(c,x,260,65,76,band(c,184,152,metal))
  ellipse(c,x,260,44,52,'#221006')
 }
 ellipse(c,325,298,258,161,band(c,136,325,'151218 03514a 071623 060a16 162f2f 090e10'))
 ellipse(c,248,308,173,123,shine(c,166,275,195,'4dca8f78 028c663b 0b946400'))
 for(const x of [116,534]){
  ellipse(c,x,280,20,50,'#ffef7c2b')
  ellipse(c,x,245,13,16,band(c,231,30,metal))
 }
 ellipse(c,325,188,249,71,band(c,115,150,'f6c135 6c3204 ffdf57 9a4906 ffd352 481f0b'))
 ellipse(c,325,166,241,57,band(c,110,112,metal))
 ellipse(c,325,165,218,40,band(c,125,80,'281406 170d07 8b3b08'))
 // Stack individual coins. Fill only as high as the authoritative count.
 for(let i=0;i<6+n*5;i++){
  const row=Math.floor(i/9),slot=i%9,spread=1-row*.084
  c.save()
  c.translate(325+((slot*5%9)-4)*45*spread,181-row*15+5*Math.sin(i*12))
  c.rotate(.34*Math.sin(i*2))
  c.drawImage(token,-33,-19,66,38)
  c.restore()
 }
 if(n>=8)glimmer(c,285,101,39)
 for(let i=-5;i<=5;i++)ellipse(c,325+i*40,394-1.17*i*i,5,6,'#ffcb45')
 badge(c,169,269,312,116,51,band(c,269,116,metal))
 badge(c,177,277,296,100,41,band(c,277,100,'190e0c 096144 06362b 071710'))
 bevel(c,n+' / 12',325,354,93,n>=10?232:206,'fffac9 ffe87c fffff2')
 return cvs
}
export async function prepareForge(tilesURL,valeURL){
 const [texture,vale]=await Promise.all([tilesURL,valeURL].map(async url=>{
  const img=new Image();img.src=url;await img.decode();return img
 }))
 const token=coin(),pots=new Map()
 return {emblems:tiles(texture,420),back:sky(vale),token,
  pot:n=>{if(!pots.has(n))pots.set(n,kettle(token,n));return pots.get(n)}}
}

// Reel projection and event choreography. Canvas layers are capped at
// portrait UHD. Idle scenery and stopped reels never repaint in the loop.
const cap=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
export const welcome=[[0,3,4,6],[5,8,1,11],[1,0,9,7],[6,10,3,4],[11,5,2,0]]
export function renderForge(root,art,hit){
 const get=sel=>root.querySelector(sel)
 const top=get('.cf-sky'),wheels=get('.cf-reels'),fx=get('.cf-effects')
 top.getContext('2d').drawImage(art.back,0,0,top.width,top.height)
 let board=welcome,fill=0,spin=null,seq=null,raf=0,visible=false,painted=false,last=0,active=false
 let flight=[],lamps=[],spot=null
 const skyFx=get('.cf-weather'),cauldron=get('.cf-pot')
 const reels=wheels.getContext('2d',{alpha:false})
 let shown=-1
 const strips=Array.from({length:5},(_,r)=>{
  const c=paint(1)
  c.setAttribute('aria-hidden','true')
  c.className='cf-track'
  c.style.left=(r*20)+'%'
  wheels.before(c)
  return c
 })
 const setSize=(el,max)=>{
  const w=Math.min(max,Math.ceil(el.clientWidth*devicePixelRatio))
  const h=Math.ceil(w*el.clientHeight/Math.max(1,el.clientWidth))
  if(w&&h&&(el.width!==w||el.height!==h)){el.width=w;el.height=h}
 }
 function resize(){
  if(!visible)return
  if(!spin)setSize(wheels,2160)
  setSize(skyFx,840);setSize(fx,1000)
  painted=false
  if(!spin)drawStill()
  if(quiet())atmosphere(0)
 }
 new ResizeObserver(resize).observe(wheels)
 function face(ctx,id,x,y,w,h,highlight=false){
  ctx.fillStyle='#061422';ctx.fillRect(x,y,w,h)
  const size=Math.round(Math.min(h,w)*.993)
  ctx.drawImage(art.emblems[id],x+Math.round((w-size)/2),y+Math.round((h-size)/2),size,size)
  if(highlight){
   ctx.strokeStyle='#fff28b';ctx.lineWidth=Math.max(1,w*.024)
   ctx.beginPath();ctx.roundRect(x+w*.04,y+h*.03,w*.92,h*.94,h*.12);ctx.stroke()
  }
  // The narrow brass dividers travel with the opaque strips. Keeping
  // these here avoids a transparent, full-size overdraw on every frame.
  ctx.fillStyle='#674628';ctx.fillRect(x,y,Math.max(1,Math.round(w*.016)),h)
  ctx.fillStyle='#dfbc77';ctx.fillRect(x+Math.round(w*.009),y,1,h)
  ctx.fillStyle='#ffdc9050';ctx.fillRect(x,y,w,1)
 }
 function drawStill(){
  const w=wheels.width/5,h=wheels.height/board[0].length
  board.forEach((col,r)=>col.forEach((id,j)=>face(reels,id,
   Math.floor(r*w),Math.floor(j*h),Math.ceil(w),Math.ceil(h),lamps[r]?.has(j))))
  painted=true
 }
 // Composite strips in the browser. Each has a repeatable middle, the
 // previous stop at the bottom and room above for the exact server stop.
 const belt=[5,6,0,2,11,4,1,7,9,6,3,8,5,10,7,2]
 const wrap=(x,rows)=>x<rows?x:rows+(x-rows)%belt.length
 function motion(rows){
  const origin=belt.length+2*rows+3,length=origin+rows
  const w=Math.min(224,Math.ceil(wheels.width/5)),h=Math.round(w*(rows===5?.885:.906))
  wheels.style.visibility='hidden'
  return strips.map((strip,r)=>{
   const ctx=strip.getContext('2d',{alpha:false})
   const tile=(j,id)=>face(ctx,id,0,h*(j+origin),w,h)
   const filler=j=>belt[Math.abs(j*7+r*3)%belt.length]
   const translate=offset=>strip.style.transform='translate3d(0,'+((offset-origin)*100/length)+'%,0)'
   if(strip.width!==w||strip.height!==h*length){
    strip.width=w;strip.height=h*length;strip.style.height=(length*100/rows)+'%'
    for(let j=-origin;j<0;j++)tile(j,filler(j))
   }else if(strip.stop){
    for(let j=0;j<rows;j++)tile(j-strip.stop,filler(j-strip.stop))
   }
   strip.stop=0
   for(let j=0;j<rows;j++)tile(j,board[r][j]??filler(j))
   translate(0)
   strip.style.visibility='visible'
   return (offset,stop,frame)=>{
    if(stop&&!strip.stop){
     strip.stop=stop
     frame.grid[r].forEach((id,j)=>{
      const cell=frame.added.find(([col,row])=>col===r&&row===j)
      tile(j-stop,cell?cell[2]:id)
     })
    }
    translate(offset)
   }
  })
 }
 function hideStrips(){
  for(const s of strips)s.style.visibility='hidden'
  wheels.style.visibility='visible'
 }
 function atmosphere(t){
  const c=skyFx.getContext('2d')
  c.setTransform(skyFx.width/1774,0,0,skyFx.height/887,0,0)
  c.clearRect(0,0,1774,887)
  const time=quiet()?0:t/1000
  // Furnace light, rotating pinion, sparks, smoke and water highlights.
  c.save()
  c.globalCompositeOperation='lighter'
  c.globalAlpha=.29+.13*Math.sin(time*6)+.065*Math.cos(time*15)
  ellipse(c,1468,469,140,155,shine(c,1468,469,133,'ff9521 f5790c79 ee650000'))
  c.globalAlpha=.64
  for(let i=0;i<17;i++){
   const u=(time*.35+i*.153)%1
   ellipse(c,1464+Math.sin(i*51+u)*71,505-u*190,3*(1-u),5*(1-u),'#ffe26a')
  }
  c.restore()
  for(let j=0;j<10;j++){
   const u=(j*.1+time*.34)%1
   ellipse(c,1647+u*51+9*Math.sin(u*5),125-u*139,9+u*49,11+u*45,'rgba(255,244,225,'+(.19*(1-u))+')')
  }
  for(let j=0;j<9;j++){
   const u=(j*.233+time*1.4)%1
   ellipse(c,1055+j*5,403+58*u,1.6,7,'#e1fcff88')
  }
  c.save()
  c.translate(1570,300);c.rotate(time*.36)
  for(let i=0;i<12;i++){
   c.rotate(tau/12)
   badge(c,-7,-53,14,18,3,'#ea9c33')
  }
  ellipse(c,0,0,44,44,band(c,-44,88,metal));ellipse(c,0,0,34,34,'#542810')
  for(let i=0;i<6;i++){c.rotate(tau/6);badge(c,-4,-36,8,36,3,'#db8730')}
  ellipse(c,0,0,14,14,'#ffdb5d')
  c.restore()
  if(shown!==fill){
   const k=cauldron.getContext('2d')
   k.clearRect(0,0,650,520)
   k.drawImage(art.pot(fill),0,0)
   shown=fill
  }
  for(let i=0;i<21;i++){
   const u=(i*.293+time*.116)%1
   const x=990+Math.sin(time*.99+i*4.7)*318,y=593-u*337
   c.globalAlpha=Math.sin(u*Math.PI)*.91
   ellipse(c,x,y,4,5,'#fff590')
  }
  c.globalAlpha=1
  for(const [i,[x,y]] of [[327,66],[587,168],[829,489],[1134,495],[1476,182],[728,116],[1255,434],[1590,522]].entries()){
   const power=Math.max(0,Math.sin(time*2.3+i*1.86))**10
   if(power>.01)glimmer(c,x,y,(active?64:34)*power,time+i)
  }
 }
 function paintFX(now){
  const c=fx.getContext('2d')
  const H=fx.height*1000/fx.width
  c.setTransform(fx.width/1000,0,0,fx.width/1000,0,0)
  c.clearRect(0,0,1000,H)
  if(!flight.length&&!spot)return
  const ratio=top.clientWidth/fx.clientWidth
  const dest={x:500+64*ratio,y:top.clientHeight/fx.clientWidth*550}
  const rect=wheels.getBoundingClientRect(),scale=1000/rect.width,dy=(rect.y-fx.getBoundingClientRect().y)*scale
  for(const o of flight){
   const p=cap((now-o.start)/o.duration)
   if(p<=0)continue
   const coin=o.kind==='coin',spark=o.kind==='wild'
   const x=(o.r+.5)*200,y=dy+(o.j+.5)*rect.height*scale/board[0].length
   const a=spark?500-172*ratio:x,b=spark?92*ratio:y
   const u=spark?x:dest.x,v=spark?y:dest.y
   const X=a+(u-a)*p+Math.sin(Math.PI*p)*o.arc,Y=b+(v-b)*p-Math.sin(Math.PI*p)*182
   if(p<1){
    for(let i=1;i<=9;i++){
     const t=Math.max(0,p-i*.013)
     ellipse(c,a+(u-a)*t+Math.sin(Math.PI*t)*o.arc,b+(v-b)*t-Math.sin(Math.PI*t)*182,
      10-i,10-i,spark?'#8affcfaa':'#ffdd78b0')
    }
    c.save();c.translate(X,Y)
    c.rotate(p*4.5)
    const w=85*(.13+Math.abs(Math.cos(p*11)))
    if(coin)c.drawImage(art.token,-w/2,-43,w,86)
    else glimmer(c,0,0,97)
    c.restore()
   }else if(!o.arrived){
    o.arrived=true
    if(coin&&o.collect)fill=Math.min(12,fill+1)
    if(o.kind==='seal'&&!spot)spot=now
    if(spark){board[o.r][o.j]=8;drawStill()}
    hit(coin?'coin':'burst')
   }
  }
  if(spot){
   const t=(now-spot)/1540
   if(t>=1)spot=null
   else for(let i=0;i<52;i++){
    const u=cap((t-(i%9)*.023)*1.28)
    const x=dest.x+Math.sin(21*i)*u*694,y=dest.y-u*(410+160*Math.cos(i))+u*u*1470
    const w=44*(.13+Math.abs(Math.sin(u*13+i)))
    c.globalAlpha=1-u*u;c.drawImage(art.token,x-w/2,y-22,w,44)
   }
   c.globalAlpha=1
  }
 }
 function tick(now){
  raf=0
  if(!visible)return
  try{
   if(!quiet()&&(now-last>28||active||!painted)){atmosphere(now);last=now}
   if(spin)spin(now)
   if(seq)seq(now)
   if(flight.length||spot||fx.dataset.dirty){
    paintFX(now)
    if(flight.length||spot)fx.dataset.dirty='1'
    else delete fx.dataset.dirty
   }
  }finally{if(!quiet()||active||spin||seq)wake()}
 }
 function wake(){if(!raf&&visible)raf=requestAnimationFrame(tick)}
 function reveal(frame){
  board=frame.grid.map(c=>c.slice());fill=frame.pot;lamps=[]
  const {wins,keys,hammers}=frame
  board.forEach((col,i)=>lamps.push(new Set(col.flatMap((v,j)=>
   (keys>=3&&v===10||hammers>=3&&v===9||wins.some(w=>i<w.count&&(v===8||v===w.id)))?[j]:[]))))
  drawStill();atmosphere(performance.now())
 }
 function impact(frame){
  let duration=0
  if(frame.added.length||frame.coins||frame.keys>=3||frame.hammers>=3){
   const start=performance.now()
   frame.added.forEach(([r,j],i)=>flight.push({r,j,kind:'wild',start:start+i*122,duration:475,arc:170}))
   if(frame.added.length)duration=700
   let k=0
   frame.grid.forEach((col,r)=>col.forEach((v,j)=>{
    if(v===11)flight.push({r,j,kind:'coin',collect:frame.coinPay===0,start:start+duration+k++*82,duration:545,arc:(r-2)*52})
   }))
   if(k)duration+=k*82+550
   if(frame.keys>=3||frame.hammers>=3){
    let count=0
    frame.grid.forEach((col,r)=>col.forEach((v,j)=>{
     if(v===(frame.keys>=3?10:9))flight.push({r,j,kind:'seal',start:start+duration+count++*92,duration:565,arc:(2-r)*54})
    }))
    duration+=count*92+650
   }
  }
  if(frame.potPay)duration+=470
  if(!duration){reveal(frame);return}
  const start=performance.now()
  return new Promise(resolve=>{
   seq=now=>{
    if(now-start<duration&&!quiet())return
    seq=null;flight=[];reveal(frame)
    if(frame.potPay)spot=now
    resolve()
   }
   wake()
  })
 }
 async function roll(promise,rows,fast){
  lamps=[];flight=[];spot=null;active=true;wake()
  try{
   if(quiet()){
    const data=await promise;reveal(data.frame);return data
   }
   const t0=performance.now(),landed=[false,false,false,false,false]
   const move=motion(rows)
   let data,failed,readyAt,first,previous,frames=0,longest=0
   promise.then(v=>{data=v;readyAt=performance.now()-t0},e=>{failed=e})
   await new Promise((resolve,reject)=>{
    spin=now=>{
     try{
      if(failed)throw failed
      first??=now
      if(previous)longest=Math.max(longest,now-previous)
      previous=now;frames++
      const time=now-t0,ramp=144,v=fast?.024:.021
      for(let r=0;r<5;r++)if(!landed[r]){
       const t=Math.max(0,time-r*34)
       const brake=Math.max((fast?417:612)+r*(fast?81:114),readyAt??Infinity)
       const duration=fast?436:559
       const d0=wrap(v*(brake-ramp/2),rows),end=Math.ceil(d0)+rows+2
       const f=cap((t-brake)/duration)
       let offset=wrap(t<ramp?v*t*t/(2*ramp):v*(t-ramp/2),rows)
       if(t>=brake)offset=d0+(end-d0)*f*f*(3-2*f)+v*duration*f*(1-f)**2
       if(f===1)offset+=.052*Math.sin(cap((t-brake-duration)/115)*Math.PI)
       if(t>=brake+duration+115){
        landed[r]=true;offset=end;hit('stop')
       }
       move[r](offset,t>=brake?end:0,data?.frame)
      }
      if(landed.every(Boolean)){
       spin=null
       root.dataset.fps=((frames-1)*1000/Math.max(1,now-first)).toFixed(1)
       root.dataset.gap=longest.toFixed(1)
       resolve()
      }
     }catch(e){spin=null;reject(e)}
    }
   })
   board=data.frame.grid.map(c=>c.slice())
   for(const [r,row,old] of data.frame.added)board[r][row]=old
   fill=data.frame.oldPot
   setSize(wheels,2160);drawStill();hideStrips()
   await impact(data.frame)
   return data
  }finally{active=false;hideStrips()}
 }
 return {roll,
  open(frame,count){
   visible=true;fill=count;board=welcome;lamps=[]
   resize()
   if(frame)reveal(frame)
   else{drawStill();atmosphere(0)}
   wake()
  },
  meter(n){fill=n;atmosphere(performance.now())},
  celebrate(){if(!quiet()){spot=performance.now();wake()}},
  close(){
   visible=false;cancelAnimationFrame(raf);raf=0;spot=null;flight=[]
   fx.getContext('2d').reset()
   for(const s of strips)s.width=s.height=1
  }
 }
}
