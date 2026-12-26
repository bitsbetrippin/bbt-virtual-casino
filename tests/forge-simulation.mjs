// Deterministic smoke check only. Production randomness is in games.js.
import {playForge,forgeId as id} from '../public/forge-rules.js'
let state=1298877
function draw(n){
 state^=state<<13;state^=state>>>17;state^=state<<5
 return Math.floor((state>>>0)/2**32*n)
}
const samples=5000000
let paid=0,profit=0,even=0,free=0,vault=0,strike=0,credits=0,pot=0,max=0
for(let i=0;i<samples;i++){
 const s={id,step:0,pot}
 let out=playForge(s,'Spin',{denom:1,level:1},draw)
 pot=out.pot
 free+=Number(out.phase==='pick')
 vault+=Number(out.phase==='vault')
 strike+=Number(out.frame.strike)
 while(out.actions){
  s.step++
  out=playForge(s,out.actions[0],{},draw)
 }
 paid+=Number(out.gross>0)
 profit+=Number(out.gross>88)
 even+=Number(out.gross===88)
 credits+=out.gross
 max=Math.max(max,out.gross)
}
console.log({samples,paid,profit,even,free,vault,strike,credits,max,return:credits/(samples*88)})
