import assert from 'node:assert/strict'
import {renderForge} from '../public/forge-art.js'
// Drive the shipped renderer with a deterministic frame clock, a delayed
// response and recording surfaces. Check the strip before the final repaint.
let now=0,callback,stops=0
globalThis.performance={now:()=>now}
globalThis.ResizeObserver=class{observe(){}}
globalThis.requestAnimationFrame=cb=>{callback=cb;return 1}
globalThis.cancelAnimationFrame=()=>{}
globalThis.devicePixelRatio=2
globalThis.matchMedia=()=>({matches:false})
const strips=[]
function canvas(){
 const c={width:1,height:1,clientWidth:1050,clientHeight:765,style:{},setAttribute(){},dataset:{},append(){},before:s=>strips.push(s),draws:[]}
 const api=new Proxy({drawImage:(img,x,y)=>{if(typeof img==='number')c.draws.push({img,x,y})},createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,n)=>t[n]||(()=>{})})
 c.getContext=()=>api
 return c
}
globalThis.document={body:{classList:{contains:()=>false}},createElement:canvas}
const map={},root={dataset:{},querySelector:s=>map[s]??=canvas()}
const art={back:{},pot:()=>({}),emblems:Array.from({length:12},(_,n)=>n)}
const client=renderForge(root,art,e=>{if(e==='stop')stops++})
client.open(undefined,0)
for(const delay of [0,147,699,1466,3800,13779])for(const rows of [4,5]){
 let answer
 const grid=Array.from({length:5},(_,r)=>Array.from({length:rows},(_,j)=>(3*r+j)%8))
 const start=now
 const result=client.roll(new Promise(resolve=>answer=resolve),rows,rows===5)
 let validated=false
 for(let i=0;i<1000;i++){
  if(now>=start+delay&&answer){answer({frame:{grid,keys:0,hammers:0,wins:[],oldPot:0,pot:0,coins:0,added:[]}});answer=null;await Promise.resolve()}
  now+=17
  callback(now)
  if(strips.every(c=>c.stop)){
   for(let r=0;r<5;r++){
    const c=strips[r],len=16+3*rows+3,h=c.height/len
    for(let j=0;j<rows;j++){
     const y=len-rows-c.stop+j
     assert.equal(c.draws.findLast(a=>Math.floor(a.y/h)===y)?.img,grid[r][j])
    }
   }
   validated=true
  }
  await Promise.resolve()
  if(strips.every(c=>c.style.visibility==='hidden'))break
 }
 assert.equal(validated,true)
 assert.equal(strips.every(c=>c.style.visibility==='hidden'),true)
 assert.deepEqual((await result).frame.grid,grid)
}
client.close()
assert.equal(stops,60)
console.log('Exact settlement cells confirmed at all 60 stops, including delays to 13.779 seconds')
