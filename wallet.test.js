import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'

function fixture(t) {
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  for(const file of ['0001','0002_wallet']) db.exec(readFileSync('migrations/'+file+'.sql','utf8'))
  for(const id of ['a','b']){
    db.prepare('INSERT INTO players VALUES (?,?,1)').run(id,id+'@example.invalid')
    db.prepare('INSERT INTO grants(player_id,amount) VALUES (?,500000)').run(id)
  }
  return {
    db,
    balance:(id='a')=>({...db.prepare('SELECT available,reserved FROM balances WHERE player_id=?').get(id)}),
    reserve:(round,stake,key=round)=>db.prepare("INSERT INTO reservations(round_id,player_id,request_id,game,ruleset,stake) VALUES (?,'a',?,'test','1',?)").run(round,key,stake),
    close:(round,gross,kind='settled')=>db.prepare('INSERT INTO receipts(round_id,gross,kind) VALUES (?,?,?)').run(round,gross,kind)
  }
}
test('open reservations prevent overspend and replay',t=>{
  const {reserve,balance}=fixture(t)
  reserve('one',400000)
  assert.throws(()=>reserve('two',100001),/insufficient/)
  assert.throws(()=>reserve('two',1,'one'),/already exists/)
  for(const stake of [0,-1,1.1]) assert.throws(()=>reserve('invalid',stake))
  assert.deepEqual(balance(),{available:100000,reserved:400000})
  assert.deepEqual(balance('b'),{available:500000,reserved:0})
})
test('gross includes stake and each round closes once',t=>{
  const {reserve,close,balance,db}=fixture(t)
  reserve('win',100)
  reserve('loss',50)
  close('win',200)
  close('loss',0)
  assert.throws(()=>close('loss',50,'refund'),/already closed/)
  assert.throws(()=>close('win',200),/already closed/)
  assert.throws(()=>close('missing',1),/FOREIGN KEY/)
  for(const table of ['receipts','reservations']){
    assert.throws(()=>db.exec('DELETE FROM '+table),/immutable/)
    assert.throws(()=>db.exec('UPDATE '+table+' SET created_at=0'),/immutable/)
  }
  assert.deepEqual(balance(),{available:500050,reserved:0})
})
test('only exact refunds restore the reservation',t=>{
  const {reserve,close,balance}=fixture(t)
  reserve('all',500000)
  assert.throws(()=>close('all',500001,'refund'),/incorrect refund/)
  close('all',500000,'refund')
  assert.deepEqual(balance(),{available:500000,reserved:0})
})
