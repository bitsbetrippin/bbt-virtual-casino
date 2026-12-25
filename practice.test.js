import test from 'node:test'
import assert from 'node:assert/strict'
import {result} from './practice.js'
import worker from './worker.js'

test('125 distinct stops, 96% theoretical return',()=>{
 const all=Array.from({length:125},(_,i)=>result(i))
 assert.equal(new Set(all.map(x=>x.reels.join())).size,125)
 assert.deepEqual([0,100,1000,2000].map(g=>all.filter(x=>x.gross===g).length),[60,60,4,1])
 assert.equal(all.reduce((s,x)=>s+x.gross,0),12000)
 assert.equal(result(124).gross,2000)
})
test('regular worker excludes practice',()=>{
 assert.equal(worker.fetch(new Request('https://example.invalid/api/practice')).status,404)
})
