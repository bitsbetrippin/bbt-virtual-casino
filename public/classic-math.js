// Strip order is also the renderer contract. Stop 0 is the unplayed 777 display.
// A line visits one row on each reel. Positive row offsets travel down the strip.
export const symbols = ['Red seven','Diamond','BBT coin','Cherries','BAR','Bell','Plum','Lemon']
export const triples = [777,300,150,20,45,24,18,15]
export const strips = [
  [0,5,4,6,7,6,1,6,4,3,7,4,5,7,2,4,6,3,2,7,5,7,5,1,3],
  [0,2,7,4,5,6,4,7,2,5,3,6,5,4,7,6,7,5,3,4,7,1,3,6,1],
  [0,7,4,3,7,5,6,2,7,4,5,7,3,5,6,1,7,6,5,3,2,4,6,1,4]
]
export const paths = [
  '111','000','222','012','210','010','212','101','121',
  '001','221','100','122','011','211','110','112','020',
  '202','002','220','200','022','021','201','102','120'
].map(s=>[...s].map(Number))
export function validBet(lines,unit) {
  return Number.isInteger(lines) && lines>=1 && lines<=27 &&
    Number.isInteger(unit) && unit>=25 && unit<=500 && unit%25===0
}
export function symbolAt(reel,stop,row) {
  return strips[reel][(stop+row+24)%25]
}
export function award(a,b,c) {
  if(a===b && b===c) return triples[a]
  return a===3 ? (b===3 ? 5 : 1) : 0
}
export function evaluate(stops,lines,unit) {
  if(!validBet(lines,unit) || !Array.isArray(stops) || stops.length!==3 ||
     !stops.every(n=>Number.isInteger(n)&&n>=0&&n<25)) throw RangeError('Invalid Classic 777 spin')
  const hits=[]
  let gross=0
  for(let i=0;i<lines;i++) {
    const path=paths[i]
    const x=award(symbolAt(0,stops[0],path[0]),symbolAt(1,stops[1],path[1]),symbolAt(2,stops[2],path[2]))
    if(x) { hits.push([i+1,x]); gross+=unit*x }
  }
  const stake=lines*unit
  return {stops,lines,unit,hits,gross,stake,text:gross>stake?'Win':gross===stake?'Even':gross?'Partial return':'No payout'}
}
