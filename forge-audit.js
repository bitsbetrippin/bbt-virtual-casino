import {pays,frequencies,prizes,chances,specials,potSize,strikeRate} from './public/forge-rules.js'

// Expected ways for a symbol are the product of its expected counts on
// consecutive reels. For a shorter match the next reel must have zero.
export function meanWays(mode){
 const free=['Bloom','Gale','Blaze'].includes(mode),rows=mode==='Bloom'?5:4
 return frequencies.reduce((sum,f,id)=>{
  const p=f/100
  let product=1,award=0
  for(let r=0;r<5;r++){
   const w=r?specials.wild/100:0
   const s=w+(free?specials.freeCoin:specials.hammer+specials.key+specials.coin)/100
   const added=Number(mode==='strike'&&(r===1||r===2)||mode==='Gale'&&r===1)
   // A natural wild can coexist with the matching ordinary symbol.
   // For no match, count ordinary cells only on reels without the wild.
   const absent=added?0:free?1-w-p*(rows-s-w*(rows-1)):
    (1-s)*(1-p)**rows+(s-w)*(1-p)**(rows-1)
   if(r>=3)award+=product*absent*pays[id][r-3]
   product*=p*(rows-s-added)+w+added
  }
  return sum+(award+product*pays[id][2])*(mode==='Blaze'?2:1)
 },0)
}
const choose=(p,k)=>[1,5,10,10,5,1][k]*p**k*(1-p)**(5-k)
const trigger=(n,m=()=>1)=>[3,4,5].reduce((sum,k)=>sum+choose(n/100,k)*m(k),0)
export const vault=trigger(specials.key), pick=trigger(specials.hammer)
const turns=trigger(specials.hammer,k=>2*k)
const averageTier=prizes.reduce((s,v,i)=>s+v*chances[i]/10000,0)
const freeMean=(meanWays('Bloom')+meanWays('Blaze')+meanWays('Gale'))/3+5*specials.freeCoin/100*10
export const expected={
 base:meanWays('base')*(1-1/strikeRate),
 strike:(meanWays('strike')+88)/strikeRate,
 pot:5*specials.coin/100*176/potSize,
 free:turns*freeMean,
 vault:vault*88*averageTier
}
export const rtp=Object.values(expected).reduce((a,b)=>a+b)/88
if(import.meta.main)console.log({pick,vault,turns,averageTier,expected,rtp})
