import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schema} from './schema.js'

test('public migration plan isolates credentials and retains ledger invariants', () => {
  const {db} = schema()
  const one = q => db.prepare(q).get()
  assert.equal(one("SELECT 1 FROM sqlite_schema WHERE name IN ('practice_keys','practice_sessions','practice_spins')"), undefined)
  assert.throws(() => db.exec("INSERT INTO public_sessions VALUES('a','missing',1)"), /FOREIGN KEY/)
  db.exec("INSERT INTO players VALUES ('p','p@example.invalid',1)")
  assert.equal(one('SELECT available FROM balances').available, 500000)
  assert.throws(() => db.exec("INSERT INTO grants(player_id,amount) VALUES('p',500000)"), /ineligible/)
  db.exec("INSERT INTO reservations VALUES('r','p','k','0-0','floor-v4',100,0)")
  assert.equal(one('SELECT reserved FROM balances').reserved, 100)
  assert.throws(() => db.exec("INSERT INTO reservations VALUES('s','p','j','0-0','floor-v4',500000,0)"), /insufficient/)
  assert.throws(() => db.exec("INSERT INTO receipts VALUES('r','refund',101,0)"), /incorrect refund/)
  db.exec("INSERT INTO receipts VALUES('r','settled',50,0)")
  assert.throws(() => db.exec("INSERT INTO receipts VALUES('r','settled',50,0)"), /already closed/)
  for (const table of ['grants','reservations','receipts']) {
    assert.throws(() => db.exec('DELETE FROM '+table), /immutable/)
  }
  assert.equal(one('SELECT available FROM balances').available, 499950)
  assert.equal(one('SELECT reserved FROM balances').reserved, 0)
  assert.equal(one('PRAGMA foreign_key_check'), undefined)
  db.close()
})
