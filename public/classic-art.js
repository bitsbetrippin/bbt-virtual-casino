// The marquee, die-cut emblems and gold moldings are drawn once at device
// resolution. Only the cylinders and moving parts need per-frame work.
function studio(c) {
 const ramp=(g,colors)=>{
  colors.split(' ').forEach((v,i,a)=>g.addColorStop(i/(a.length-1),'#'+v))
  return g
 }
 const vert=(y,h,s)=>ramp(c.createLinearGradient(0,y,0,y+h),s)
 const across=(x,w,s)=>ramp(c.createLinearGradient(x,0,x+w,0),s)
 const globe=(x,y,r,s)=>ramp(c.createRadialGradient(x-r*.31,y-r*.42,1,x,y,r),s)
 const draw=(path,color,width=0)=>{
  const p=typeof path==='string'?new Path2D(path):path
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
  else {c.fillStyle=color;c.fill(p)}
  return p
 }
 const oval=(x,y,r,color,h=r)=>{
  const p=new Path2D()
  p.ellipse(x,y,r,h,0,0,Math.PI*2)
  return draw(p,color)
 }
 const box=(x,y,w,h,r,color)=>{
  const p=new Path2D()
  p.roundRect(x,y,w,h,r)
  return draw(p,color)
 }
 const facet=(x,y,r)=>{
  for(let i=0;i<10;i++){
   const a=Math.PI*.2*i-Math.PI/2,b=a+Math.PI*.2
   const ray=(a,r)=>(x+Math.cos(a)*r)+' '+(y+Math.sin(a)*r)
   draw('M'+x+' '+y+'L'+ray(a,r*(i%2?.45:1))+'L'+ray(b,r*(i%2?1:.45))+'Z',
     ['#ffda61','#ffe99c','#fffed7','#ce6d07','#ffd260','#9b3901','#ffb127','#fffbd5','#ec8d17','#fff5ad'][i])
  }
 }
 const cast=(p,fill,depth=8)=>{
  c.save()
  c.translate(0,depth)
  draw(p,'#21090a',15)
  draw(p,'#782305',11)
  c.translate(0,-depth)
  draw(p,'#2b0b12',15)
  draw(p,vert(0,145,'fff9c5 ffd047 974007 fffe97 ca6307'),11)
  draw(p,'#681500',5)
  draw(p,fill)
  c.restore()
 }
 const glint=(x,y,r)=>{
  oval(x,y,r,globe(x,y,r,'ffffffcd fff79044 fff89000'))
  draw('M'+(x-r)+' '+y+'q'+r+' -1 '+r+' -'+r+'q1 '+r+' '+r+' '+r+'q-'+r+' 1 -'+r+' '+r+'q-1 -'+r+' -'+r+' -'+r,'#fffef2')
 }
 c.lineJoin='round'
 c.lineCap='round'
 return {ramp,vert,across,globe,draw,oval,box,facet,cast,glint}
}
const red='ffab72 ff4533 ff2426 d20016 9a0011 fc001b ff4728'
const brass='592309 b56719 ffffba eea535 8a3606 ffb92e fff9a8 cc7622 8e3807'
const seven='M22 14 Q40 16 56 9 C97 -5 123 32 177 6 L186 30 C138 73 124 112 125 141 L60 141 Q68 94 139 44 C100 57 76 27 55 52 L51 68 H18 Z'
function lucky(c){
 const {draw,cast,vert,glint}=studio(c)
 cast(seven,vert(0,142,red))
 draw('M26 19 Q49 20 62 14 C97 4 116 35 175 12 C151 40 119 30 83 23 Q53 18 26 39Z','#ffb288')
 draw('M25 22 Q54 17 64 15M67 131 Q79 90 151 40','#fff9bb',3)
 draw('M168 43 Q117 97 122 137 L109 137 Q119 84 168 43','#800011')
 glint(156,20,16)
}
export function emblem(id,scale=1){
 const canvas=document.createElement('canvas')
 canvas.width=240*scale
 canvas.height=168*scale
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 const {vert,across,globe,draw,oval,box,facet,cast,glint}=studio(c)
 function fruit(x,y,r,palette,aspect=1){
  c.save()
  c.translate(x,y)
  c.scale(1,aspect)
  oval(0,3,r+4,'#320812')
  oval(0,0,r,globe(0,0,r,palette))
  c.rotate(-.65)
  oval(0,-r*.64,r*.54,'#fff9e874',r*.18)
  oval(-r*.12,-r*.68,r*.32,'#fffff4dd',r*.1)
  draw('M'+(-.7*r)+' '+(.4*r)+'Q 0 '+(1.24*r)+' '+(.7*r)+' '+(.4*r),'#ffa98970',2)
  c.restore()
 }
 function stem(p){
  draw(p,'#361509',10)
  draw(p,'#658919',6)
  draw(p,'#bce54f',2)
 }
 function leaf(x,y,dir=1){
  c.save()
  c.translate(x,y)
  c.scale(dir,1)
  const p='M0 0 Q31 -36 77 -9 Q51 27 0 0'
  draw(p,'#0e3104',6)
  draw(p,vert(-23,32,'e0fb47 7fc320 2f910b 044015'))
  draw('M2 0 Q39 -8 68 -8','#bdf02c',2)
  c.restore()
 }
 if(id===0){c.translate(18,8);lucky(c)}
 if(id===1){
  const p='M18 59 L57 19 H183 L222 59 L120 152Z'
  cast(p,vert(18,137,'e4ffff 32eaff 087cdf 100485'),4)
  const top=[18,57,88,120,152,183,222],mid=[18,49,78,120,162,191,222]
  const blues=['#2572e3','#a6ffff','#0099ff','#76f7ff','#0362d6','#19dfff']
  for(let n=0;n<6;n++){
   draw('M'+mid[n]+' 59L'+mid[n+1]+' 59L120 148Z',blues[n])
   draw('M'+top[n]+' '+(n===0?59:19)+'L'+mid[n+1]+' 59L'+(top[n+1])+' '+(n===5?59:19)+'Z',blues[5-n])
  }
  draw('M20 59H219 M58 19L78 59L120 149L162 59L183 19 M78 59L120 19L162 59','#ddffff',3)
  glint(79,58,28);glint(190,32,14)
 }
 if(id===2){
  oval(120,88,77,'#452000')
  oval(120,84,75,across(47,148,brass))
  oval(120,84,66,vert(19,130,'894100 fbe457 fffdc7'))
  oval(120,84,62,globe(120,84,62,'ffe983 ffbe13 cf7004 ab4501'))
  for(let i=0;i<40;i++) oval(120+57*Math.sin(i*.15708),84+57*Math.cos(i*.15708),1.6,'#fff29e')
  c.textAlign='center'
  c.font='1000 39px Arial,sans-serif'
  c.strokeStyle='#732300';c.lineWidth=5;c.strokeText('BBT',120,99)
  c.fillStyle=vert(66,33,'fffeb9 ffd638 fffff1');c.fillText('BBT',120,97)
  facet(120,48,14);facet(120,118,12);glint(165,32,22)
 }
 if(id===3){
  for(const [x,y] of [[79,104],[162,113]]){
   fruit(x,y,43,'ff7b54 ff1618 c20015 69001b 340015')
   oval(x,y-25,10,'#7f0011',4)
  }
  stem('M79 80 Q119 60 132 12 M161 87 Q158 62 132 17')
  leaf(129,30,-1)
 }
 if(id===4){
  c.translate(120,84);c.rotate(-.09)
  box(-107,-58,214,122,12,'#240d10')
  box(-104,-58,208,116,11,vert(-58,116,brass))
  box(-98,-52,196,104,8,vert(-52,104,'14122f 373040 00000b 171224'))
  for(const h of [-46,40])box(-89,h,178,6,3,'#ffce41')
  c.textAlign='center';c.font='1000 77px Arial,sans-serif'
  c.fillStyle=vert(-32,64,'ffffd9 ffffff ffe789 ffffff')
  c.fillText('BAR',0,27,169)
 }
 if(id===5){
  oval(120,139,21,'#381303');oval(120,139,17,globe(120,139,17,brass))
  oval(120,23,19,'#592304');oval(120,23,14,globe(120,23,14,'fffdb2 ffa821 993407'))
  cast('M37 132 Q64 107 66 75 Q70 26 120 27 Q169 25 174 75 Q177 107 203 132 Z',across(43,155,'b24b03 ffb80b fffe8e fffebe ffb808 f89704 b34805 ffce15'),4)
  draw('M53 118H187','#bc5201',5);draw('M53 123H187','#fffb8a',4)
  glint(95,50,19)
 }
 if(id===6){
  fruit(119,95,61,'ec76ff c639de 7103a3 310859 1c023c')
  stem('M120 54Q119 31 97 12');leaf(113,35)
 }
 if(id===7){
  c.translate(120,86);c.rotate(-.33)
  oval(0,1,102,'#692406',22)
  oval(0,0,98,'#ffca00',20)
  fruit(0,0,87,'ffffcb fff638 ffd404 ffa602 e27900',.67)
  leaf(13,-46)
 }
 return canvas
}

// Sweep a turned brass cross-section along a convex bezel in the XY plane.
// The camera looks along -Z, centered just above the reel axes. Project each
// section at its own depth, using the surface normal for the reflected bands.
function molding(c,rail,width){
 const rings=[[1,-7,'230c09'],[1,-2,'813709'],[.94,0,'d88422'],[.84,3,'fff295'],
   [.73,4,'ffe599'],[.55,5,'e3962e'],[.38,5.2,'a45512'],[.2,5,'69300a'],
   [.08,4,'ffcf59'],[0,2,'e3993d'],[0,-4,'471c06']]
 let prev
 for(const [d,z,tint] of rings) {
  const k=2400/(2400-z)
  const shape=rail.map(([x,y,nx,ny])=>[600+(x+nx*d*width-600)*k,410+(y+ny*d*width-410)*k])
  if(prev)for(let j=0;j<rail.length;j++){
   const n=(j+1)%rail.length
   const [x,y,u,v]=rail[j]
   const light=Math.min(1.65,.88-.25*v+.2*Math.cos(x*.033+y*.011)+.15*Math.cos(11*u-6*v)+.49*Math.pow(Math.cos(.012*x+.014*y),24))
   const rgb=tint.match(/../g).map(h=>Math.min(255,Math.round(parseInt(h,16)*light)))
   c.fillStyle=c.strokeStyle='rgb('+rgb.join(',')+')'
   c.lineWidth=.8
   c.beginPath();c.moveTo(...prev[j]);c.lineTo(...prev[n]);c.lineTo(...shape[n]);c.lineTo(...shape[j]);c.closePath()
   c.fill();c.stroke()
  }
  prev=shape
 }
}
function roundRail(x,y,w,h,r){
 const rail=[]
 for(const [i,[a,b]] of [[x+w-r,y+r],[x+w-r,y+h-r],[x+r,y+h-r],[x+r,y+r]].entries()){
  const start=(i-1)*Math.PI/2
  for(let j=0;j<=12;j++){
   const t=start+j*Math.PI/24
   rail.push([a+r*Math.cos(t),b+r*Math.sin(t),Math.cos(t),Math.sin(t)])
  }
  const [px,py,nx,ny]=rail.at(-1)
  const len=(i%2?w:h)-2*r,steps=Math.ceil(len/7)
  for(let j=1;j<steps;j++) rail.push([px-ny*len*j/steps,py+nx*len*j/steps,nx,ny])
 }
 return rail
}
export function casing(canvas){
 const s=canvas.width/1200,c=canvas.getContext('2d')
 c.scale(s,s)
 const {vert,across,globe,draw,oval,box,facet,cast,glint}=studio(c)
 const metal=(y,h)=>vert(y,h,'60220b ffffbb fcb345 843205 512207 cd7615 a34c12 381110')
 const ruby=vert(5,227,'25000d 680014 cb0b2c 8a0018 360012')
 const lamp=(x,y,r)=>{
  oval(x,y,r*1.26,'#320602')
  oval(x,y,r*1.13,vert(y-r,r*2,'b56d24 51240c ffd568'))
  oval(x,y,r*2.6,globe(x,y,r*2.6,'ffd542ee f87d1560 fc541000'))
  oval(x,y,r*.87,globe(x,y,r*.9,'ffffff fffed1 ffee87 ffb12a b75109'))
  oval(x-r*.2,y-r*.43,r*.38,'#fff',r*.2)
 }
 // Back box, shafts, shoulders and inset ebony field
 box(87,188,1026,732,54,'#220d0f')
 for(const x of [90,1032]){
  box(x,208,78,631,21,across(x,78,brass))
  box(x+12,241,54,561,18,across(x+12,54,'240008 7d0e0e b51920 6e000e 200010'))
  for(let i=0;i<11;i++) lamp(x+39,276+i*47,9)
 }
 box(152,217,896,579,23,vert(217,579,'130914 532122 1a0d19 100813 45181a'))
 // Project the two turned axle faces and the shaft between them.
 box(1100,524,80,144,29,metal(524,144))
 oval(1147,595,38,metal(525,140),70)
 oval(1147,595,31,vert(534,122,'601e07 a56515 ffffad'),60)
 oval(1147,595,27,across(1120,54,brass),55)
 oval(1147,595,16,'#250f06',42)
 // Cast arch with a fluted ruby sunburst under clear lacquer.
 // The upper outline is a quadratic rail. At its apex the metal profile
 // reaches 23 units above the rail, leaving clearance inside the canvas.
 const roof='M112 222 L124 126 Q124 103 175 87 Q600 -25 1025 87 Q1076 103 1076 126 L1088 222Z'
 for(const [w,col] of [[46,'#301015'],[40,across(106,988,brass)],[29,'#763004'],[23,'#ffe188'],[18,'#c6771a'],[8,'#ffdd7f']])draw(roof,col,w)
 draw(roof,ruby)
 c.save();c.clip(new Path2D(roof))
 for(let i=-41;i<=41;i++){
  c.save();c.translate(600,226);c.rotate(.039*i)
  draw('M0 0L-7 -630 H7 Z','#ff926a22');c.restore()
 }
 oval(600,151,375,vert(30,240,'ffb62e00 ff600237 ce002100'),144)
 for(let i=0;i<295;i++){
  const x=120+(i*211.38)%963,y=17+(i*i*1.49)%200
  oval(x,y,.3+1.28*Math.sin(i)**2,'#ffc36293')
 }
 c.restore()
 for(let i=-14;i<=14;i++){
  const u=i/14
  lamp(600+448*u,41+72*u*u,7.4)
 }
 for(const x of [147,1053])for(const y of [146,179])lamp(x,y,8)
 c.save()
 c.translate(600,75)
 c.textAlign='center'
 c.font='900 22px Georgia,serif'
 c.fillStyle='#ffe2a0'
 c.shadowColor='#390307';c.shadowBlur=4;c.shadowOffsetY=2
 c.fillText('C L A S S I C',0,0)
 for(const d of [-1,1]){
  facet(d*111,-6,12)
  c.save();c.scale(d,1);draw('M133 -6 L246 4 L132 -3Z','#ffcf65');c.restore()
 }
 c.restore()
 // Original block lettering shares the relief profile with the lucky seven.
 c.save();c.translate(301,83);c.transform(1,0,-.16,1,0,0)
 const B='M0 0 H62 Q101 0 99 28 Q99 44 81 50 Q100 55 98 77 Q96 104 61 104 H0Z M34 19 V41 H52 Q66 41 66 29 Q66 19 51 19Z M34 62 V85 H53 Q67 85 67 73 Q67 62 52 62Z'
 for(const [i,p] of [B,B,'M0 0H97V28H66V104H30V28H0Z'].entries()){
  c.save();c.translate(i*108,0);cast(p,vert(0,105,'fffed9 ffd535 fffc9a b45108 ffc32b fffab1'),7)
  draw(p,'#fff7b3',1.8);c.restore()
 }
 c.restore()
 for(let i=0;i<3;i++){c.save();c.translate(613+i*99,80);c.scale(.565,.775);lucky(c);c.restore()}
 for(const d of [-1,1]){
  c.save();c.translate(600,0);c.scale(d,1)
  for(let j=0;j<3;j++)draw('M338 '+(153+14*j)+'l'+(100-j*17)+' -4l-19 9h-'+(81-j*17)+'Z','#ffca63')
  facet(381,120,27);c.restore()
 }
 glint(301,87,19);glint(817,180,13)
 box(67,206,1066,35,15,metal(206,35))
 box(81,236,1038,9,4,'#15080cb0')
 box(97,229,1006,3,1,across(97,1006,brass))
 for(let i=0;i<3;i++){
  const x=183+i*290
  box(x-13,244,280,434,23,'#09050a')
  molding(c,roundRail(x-2,253,258,416,13),12)
  box(x,255,254,412,10,'#100a08')
 }
 for(const x of [165,1035]){
  for(const y of [307,615])facet(x,y,8)
  c.save();c.translate(x,461);c.scale(x<600?1:-1,1)
  draw('M-9 -17 L12 0 L-9 17Z','#ffdd6b',4)
  draw('M-9 -17 L12 0 L-9 17Z','#e30916');c.restore()
 }
 box(163,686,874,94,16,'#0f080a')
 molding(c,roundRail(163,686,874,94,16),6)
 for(const x of [455,745])box(x,699,2,67,1,vert(699,67,'442212 c88b49 37220b'))
 // Beveled control deck and curled bullnose
 draw('M86 783 H1114 L1172 934 H28Z',across(28,1144,brass))
 draw('M111 795 H1089 L1135 930 H65Z',vert(795,135,'240c11 711726 440815 270916'))
 draw('M111 795 H1089 L1135 930 H65Z','#f4ac42',3)
 // Brushed striations across the lacquered deck. Deterministic grain
 // preserves the same appearance across refreshes and render paths.
 for(let j=0;j<112;j++){
  const y=808+j,left=121-j*.34
  draw('M'+left+' '+y+'H'+(1200-left),j%3===0?'#ffd0720d':'#4c041027',.66)
 }
 box(59,780,1082,27,12,metal(780,27))
 box(51,941,1098,55,17,across(51,1098,'2b1517 6f2919 120811 240508 2b050a 42140d 0d060c'))
 box(22,924,1156,48,18,metal(924,48))
 box(39,928,1122,3,1,across(39,1122,'ab5318 fffedf ffd163 fffde3 f79f37'))
 for(const x of [67,1133]){
  oval(x,948,11,'#48200b')
  oval(x,948,9,globe(x,948,9,'ffffcd ffc64e 69250d'))
  draw('M'+(x-4)+' 952l8 -8','#642b0d',3)
 }
 glint(214,930,19);glint(994,212,22)
}
