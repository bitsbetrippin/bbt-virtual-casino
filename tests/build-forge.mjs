// Build a network-free cabinet preview. The live asset allowlist contains
// neither this adapter nor its event selector driver.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const file=name=>readFileSync('public/'+name,'utf8')
const image=name=>'data:image/jpeg;base64,'+readFileSync('public/'+name+'.jpg').toString('base64')
const css=file('forge.css').replace('club-777.jpg',image('club-777'))
const modules=['forge-rules','forge-art','forge'].map(name=>file(name+'.js')
 .replace(/^import .+$/gm,'').replace(/^export /gm,'')).join('\n')
const demo=`
const images=${JSON.stringify([image('forge-tiles'),image('forge-vale')])}
let historyPots={},session,balance
function random(n){
 const bytes=new Uint32Array(1)
 do{crypto.getRandomValues(bytes)}while(bytes[0]>=2**32-2**32%n)
 return bytes[0]%n
}
function demo(scene){
 balance=500000
 session=null
 historyPots=scene==='Pot'?{88:11}:{}
 return {available:balance,pots:historyPots}
}
async function submit(bet,scene){
 let result
 if(!bet.step){
  const cost=forgeBet(bet.denom,bet.level)
  if(cost>balance)throw Error('Insufficient demo credits')
  const previewTier=tiers.indexOf(scene)
  for(let tries=0;tries<10000;tries++){
   session={id:forgeId,round:'demo',step:0,pot:historyPots[cost]||0}
   const rng=n=>{
    if(n===40&&scene==='Strike')return 0
    if(n===10000&&previewTier>=0)return [0,8000,9800,9999][previewTier]
    return random(n)
   }
   result=playForge(session,'Spin',bet,rng)
   if(!scene)break
   if(scene==='Strike'&&result.phase==='done'&&result.frame.strike)break
   if(scene==='Pot'&&result.phase==='done'&&result.frame.potPay)break
   if(modes.includes(scene)&&result.phase==='pick'){
    session.options.fill(scene)
    break
   }
   if(previewTier>=0&&result.phase==='vault')break
  }
  balance-=cost
  historyPots[cost]=result.pot
 }else result=playForge(session,bet.action,bet,random)
 if(result.gross!==undefined)balance+=result.gross
 return {...result,available:balance,round:session.round,step:++session.step,move:bet.action}
}
const game=await mountForge({submit,leave:()=>game.show(demo()),demo,images})
game.show(demo())
`
const source='(async()=>{\n'+modules+'\n'+demo+'\n})()'
new Function(source)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/BBT-Cloverforge.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>BBT Cloverforge · Offline Demo</title><style>body{margin:0;background:#05191b}${css}</style>
<body><script>${source}</script></body></html>`)
