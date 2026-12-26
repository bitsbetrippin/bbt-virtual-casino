export const variants={'10-0':'Jacks or Better','10-1':'Deuces Wild','11-0':'Double Bonus Poker'}
export const video=id=>typeof id==='string'&&Object.hasOwn(variants,id)
export const denoms=[1,2,5,10,20,25,50,100,200,500]
export const validPoker=(coin,count)=>denoms.includes(coin)&&Number.isInteger(count)&&count>=1&&count<=5
// Row indices are also the outcome identifiers used to light the winning hand.
const royal=['Royal flush',250], straightFlush=['Straight flush',50], pair=['Jacks or better',1]
export const payouts={
 '10-0':[royal,straightFlush,['Four of a kind',25],['Full house',9],['Flush',6],['Straight',4],['Three of a kind',3],['Two pair',2],pair],
 '10-1':[['Natural royal flush',250],['Four deuces',200],['Wild royal flush',25],['Five of a kind',15],['Straight flush',9],['Four of a kind',5],['Full house',3],['Flush',2],['Straight',2],['Three of a kind',1]],
 '11-0':[royal,straightFlush,['Four aces',160],['Four 2s, 3s or 4s',80],['Four 5s thru kings',50],['Full house',10],['Flush',7],['Straight',5],['Three of a kind',3],['Two pair',1],pair]
}
export const creditsFor=(id,row,count)=>row<0?0:row===0&&count===5?4000:payouts[id][row][1]*count
