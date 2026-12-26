import {isTwin} from './public/twin-rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,best,bankerDraw,total,poker} from './games.js'
import {stations} from './public/stations.js'

test('ace adjustments and soft seventeen',()=>{
 assert.equal(total([12,4]),17)
 assert.equal(total([12,12,8,7]),21)
 assert.equal(total([12,12,12]),13)
})
test('banker third card table',()=>{
 const draws=['0123456789','0123456789','0123456789','012345679','234567','4567','67','','','']
 for(let b=0;b<=9;b++){
  assert.equal(bankerDraw(b,undefined),b<=5)
  for(let t=0;t<=9;t++) assert.equal(bankerDraw(b,t),draws[b].includes(String(t)))
 }
})
test('best five includes wheel, double trips full house and royal',()=>{
 assert.deepEqual(best([12,0,14,2,3,18,20]),[4,5])
 assert.deepEqual(best([12,25,38,11,24,37,2]),[6,14,13])
 assert.deepEqual(best([8,9,10,11,12,25,22]),[9,14])
})
test('video poker paytables',()=>{
 assert.equal(poker([9,22,4,1,6],'10-0')[1],100)
 assert.equal(poker([8,21,4,1,6],'10-0')[1],0)
 assert.equal(poker([12,25,38,51,1],'11-0')[1],16000)
 assert.equal(poker([0,13,26,39,12],'10-1')[1],20000)
 assert.equal(poker([8,9,10,11,13],'10-1')[1],2500)
 assert.equal(poker([12,25,38,51,0],'10-1')[1],1500)
})
test('pocket limits and invalid actions',()=>{
 assert.equal(advance({id:'2-0'},'00'),null)
 assert.ok(advance({id:'3-0'},'00'))
 assert.equal(advance({id:'2-0'},'37'),null)
 assert.equal(advance({id:'7-0'},'Stand'),null)
 assert.equal(advance({id:'9-0'},'Check'),null)
})
test('all stations settle with bounded payouts and no shoe disclosure',()=>{
 for(const {id,zone} of stations){
  for(let i=0;i<30;i++){
   const state={id,step:0}
   let action=zone==='Slots'?'Spin':zone==='Roulette'?'Even':id==='8-0'?'Roll':id==='9-1'?'Banker':'Deal'
   for(;state.step<150;state.step++){
    const result=advance(state,action,isTwin(id)&&!state.step?{bet:1}:id==='0-3'&&!state.step?{denom:1,level:1}:{})
    assert.ok(result,id)
    assert.equal(result.deck,undefined)
    assert.equal(result.house,undefined)
    if(result.gross!==undefined){
     assert.ok(Number.isInteger(result.gross)&&result.gross>=0&&result.gross<=(id==='0-3'?400000:25000))
     break
    }
    action=result.cards?'Draw10010':result.actions[i%result.actions.length]
   }
   assert.ok(state.step<150)
  }
 }
})

test('double takes exactly one final card and settles both stakes',()=>{
 for(const [card,gross] of [[8,400],[5,200],[1,0]]){
  const state={id:'4-0',step:1,hand:[3,4],house:[8,6],deck:[7,card]}
  const end=advance(state,'Double down')
  assert.equal(end.stake,200)
  assert.equal(end.gross,gross)
  assert.equal(state.hand.length,3)
  assert.equal(advance(state,'Double down'),null)
 }
 assert.equal(advance({id:'4-0',step:1,hand:[8,7],house:[8,6],deck:[6]},'Double down').gross,0)
})
