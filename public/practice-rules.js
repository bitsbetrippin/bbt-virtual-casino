// Each row awards 120 units across 125 equally likely outcomes.
// Pair values apply only to exact pairs in positions 12, 23 or 13.
export const slots={
 '0-0':{pairs:[1,1,1],triples:[10,10,10,10,20],accent:'#ffdf86'},
 '0-1':{pairs:[2,0,0],triples:[10,10,10,10,40],accent:'#ff789c'},
 '0-2':{pairs:[0,2,0],triples:[8,12,14,16,30],accent:'#ffad58'},
 '1-0':{pairs:[0,0,3],triples:[6,8,10,12,24],accent:'#a4c9ff'},
 '1-1':{pairs:[1,1,0],triples:[5,10,15,20,30],accent:'#7cedbc'},
 '1-2':{pairs:[0,0,0],triples:[10,15,20,25,50],accent:'#dda0ff'}
}
export function spinResult(n,id='0-0'){
 const reels=[Math.floor(n/25),Math.floor(n/5)%5,n%5]
 const [a,b,c]=reels
 const {pairs,triples}=slots[id]
 const factor=a===b&&b===c?triples[a]:a===b?pairs[0]:b===c?pairs[1]:a===c?pairs[2]:0
 return {reels,gross:factor*100}
}

const red=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
export const color=n=>n===0||n===37?'Green':red.has(n)?'Red':'Black'
export function wheel(american){
 const bets=new Map()
 const numbers=Array.from({length:36},(_,i)=>i+1)
 function add(group,values){
  const label=group+' '+values.join('/')
  bets.set(label,values)
 }
 for(let i=0;i<(american?38:37);i++) bets.set(i===37?'00':String(i),[i])
 for(const c of ['Red','Black']) bets.set(c,numbers.filter(n=>color(n)===c))
 bets.set('Odd',numbers.filter(n=>n%2))
 bets.set('Even',numbers.filter(n=>!(n%2)))
 bets.set('Low',numbers.slice(0,18))
 bets.set('High',numbers.slice(18))
 for(let i=0;i<3;i++){
  bets.set('Dozen '+(i+1),numbers.slice(12*i,12*i+12))
  bets.set('Column '+(i+1),numbers.filter(n=>(n-1)%3===i))
 }
 for(const n of numbers){
  if(n%3) add('Split',[n,n+1])
  if(n<=33) add('Split',[n,n+3])
  if(n<=33&&n%3) add('Corner',[n,n+1,n+3,n+4])
  if(n%3===1){
   add('Street',[n,n+1,n+2])
   if(n<=31) add('Six-line',numbers.slice(n-1,n+5))
  }
 }
 return bets
}
export function dice(state,action,a,b){
 const n=a+b
 const roll=a+' + '+b+' = '+n
 if(!state.step){
  if(action==='Field') return {text:'Field · '+roll,gross:[2,12].includes(n)?300:[3,4,9,10,11].includes(n)?200:0}
  if(!['Roll','Don’t pass'].includes(action)) return null
  state.against=action==='Don’t pass'
 }else if(action!=='Roll') return null
 const text=(state.against?'Don’t pass':'Pass line')+' · '+roll
 const settle=win=>({text,gross:win!==Boolean(state.against)?200:0})
 if(!state.step){
  if(n===12&&state.against) return {text,gross:100}
  if(n===7||n===11) return settle(true)
  if([2,3,12].includes(n)) return settle(false)
  state.point=n
 }else if(n===7||n===state.point) return settle(n===state.point)
 return {text:text+' · Point '+state.point,actions:['Roll']}
}
