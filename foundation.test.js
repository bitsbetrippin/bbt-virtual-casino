import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './worker.js'
import {stations} from './public/stations.js'

test('grant requires verification, exact minor units and one issuance',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('migrations/0001.sql','utf8'))
 db.exec("INSERT INTO players VALUES ('p','test@example.invalid',0)")
 const grant=db.prepare("INSERT INTO grants(player_id,amount) VALUES ('p',?)")
 assert.throws(()=>grant.run(500000))
 db.exec('UPDATE players SET verified=1')
 assert.throws(()=>grant.run(5000))
 grant.run(500000)
 assert.throws(()=>grant.run(500000))
 assert.throws(()=>db.exec('DELETE FROM grants'))
 assert.throws(()=>db.exec('UPDATE grants SET issued_at=0'))
 assert.equal(db.prepare('SELECT sum(amount) AS total FROM grants').get().total,500000)
 db.close()
})
test('health and default deny',async()=>{
 const call=(path,method='GET')=>worker.fetch(new Request('https://example.invalid/api/'+path,{method}))
 assert.deepEqual(await call('health').json(),{version:JSON.parse(readFileSync('package.json')).version,play:false})
 assert.equal(call('health','POST').status,405)
 assert.equal(call('wallet').status,404)
})
test('station inventory',()=>{
 assert.equal(new Set(stations.map(s=>s.name)).size,21)
 assert.equal(stations.filter(s=>s.zone==='Slots').length,9)
})
