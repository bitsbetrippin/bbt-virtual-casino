import {evaluate} from './public/classic-math.js'
export const stats=Array.from({length:27},(_,i)=>({lines:i+1,paid:0,profit:0,even:0,sevens:0,max:0,returns:0}))
for(let a=0;a<25;a++) for(let b=0;b<25;b++) for(let c=0;c<25;c++){
  const {hits}=evaluate([a,b,c],27,100)
  let total=0,seven=false,i=0
  for(const row of stats) {
    if(hits[i]?.[0]===row.lines) {
      seven ||= hits[i][1]===777
      total+=hits[i++][1]
    }
    row.returns+=total
    row.sevens+=Number(seven)
    row.paid+=Number(total>0)
    row.profit+=Number(total>row.lines)
    row.even+=Number(total===row.lines)
    row.max=Math.max(row.max,total)
  }
}
if(import.meta.main) console.table(stats)
