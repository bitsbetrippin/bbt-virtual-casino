import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { activatePlayer } from './activation.js'

const identity = { playerId: 'p', verifiedEmail: 'player@example.invalid' }
function fixture(t, upgrade = true) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const migrate = name => db.exec(readFileSync('migrations/' + name + '.sql', 'utf8'))
  migrate('0001')
  migrate('0002_wallet')
  db.exec("INSERT INTO players VALUES ('p','player@example.invalid',0)")
  const install = () => migrate('0003_activation')
  if (upgrade) install()
  // Run the exact statement on SQLite with the subset of D1 used by the adapter.
  const adapter = {
    prepare: sql => ({ bind: (...args) => ({ first: () => db.prepare(sql).get(...args) ?? null }) })
  }
  const activate = (data = identity) => activatePlayer(adapter, data)
  const scalar = sql => Object.values(db.prepare(sql).get())[0]
  return { db, install, activate, scalar }
}

test('activation requires both fields and grants once across retry and re-verification', async t => {
  const { db, activate, scalar } = fixture(t)
  await assert.rejects(activate({}), TypeError)
  assert.equal(await activate({ ...identity, playerId: 'unknown' }), false)
  assert.equal(await activate({ ...identity, verifiedEmail: 'other@example.invalid' }), false)
  assert.throws(() => db.exec("INSERT INTO player_profiles(player_id) VALUES('p')"), /unverified/)
  assert.equal(scalar('SELECT count(*) FROM grants'), 0)
  assert.equal(await activate(identity), true)
  db.exec("UPDATE player_profiles SET display_name='Orbit', reduced_motion=1")
  assert.equal(await activate(), false)
  db.exec('UPDATE players SET verified=0')
  assert.equal(await activate(), true)
  assert.equal(scalar('SELECT available FROM balances'), 500000)
  assert.equal(scalar('SELECT count(*) FROM grants'), 1)
  assert.equal(scalar('SELECT display_name FROM player_profiles WHERE reduced_motion=1'), 'Orbit')
})

test('failed grant rolls back verification and profile together', async t => {
  const { db, activate, scalar } = fixture(t)
  db.exec("CREATE TRIGGER fail_grant BEFORE INSERT ON grants BEGIN SELECT RAISE(ABORT,'test fault'); END")
  await assert.rejects(activate(), /test fault/)
  assert.equal(scalar('SELECT verified FROM players'), 0)
  assert.equal(scalar('SELECT count(*) FROM player_profiles'), 0)
  assert.equal(scalar('SELECT count(*) FROM grants'), 0)
  db.exec('DROP TRIGGER fail_grant')
  assert.equal(await activate(), true)
})

test('upgrade preserves existing funds, open reservations and pending accounts', t => {
  const { db, install, scalar } = fixture(t, false)
  db.exec(`
    INSERT INTO players VALUES ('a','a@example.invalid',1),('b','b@example.invalid',1);
    INSERT INTO grants VALUES ('a',500000,123);
    INSERT INTO reservations VALUES ('r','a','k','test','1',300,124);
  `)
  install()
  assert.equal(scalar("SELECT issued_at FROM grants WHERE player_id='a'"), 123)
  assert.equal(scalar("SELECT available FROM balances WHERE player_id='a'"), 499700)
  assert.equal(scalar("SELECT available FROM balances WHERE player_id='b'"), 500000)
  assert.equal(scalar('SELECT count(*) FROM player_profiles'), 2)
  assert.equal(scalar('SELECT count(*) FROM grants'), 2)
})

test('direct verified insert creates a profile with immutable ownership', t => {
  const { db, scalar } = fixture(t)
  db.exec("INSERT INTO players VALUES ('v','v@example.invalid',1)")
  assert.equal(scalar("SELECT available FROM balances WHERE player_id='v'"), 500000)
  assert.throws(() => db.exec("UPDATE players SET id='z' WHERE id='p'"), /immutable/)
  assert.throws(() => db.exec("UPDATE player_profiles SET player_id='p'"), /immutable/)
  assert.throws(() => db.exec("UPDATE player_profiles SET display_name='   '"), /CHECK/)
  assert.throws(() => db.exec('UPDATE player_profiles SET reduced_motion=2'), /CHECK/)
})

test('profile failure leaves the account pending and unfunded', async t => {
  const { db, activate, scalar } = fixture(t)
  db.exec("CREATE TRIGGER fail_profile BEFORE INSERT ON player_profiles BEGIN SELECT RAISE(ABORT,'profile fault'); END")
  await assert.rejects(activate(), /profile fault/)
  assert.equal(scalar('SELECT verified FROM players'), 0)
  assert.equal(scalar('SELECT count(*) FROM grants'), 0)
  assert.equal(scalar('SELECT count(*) FROM player_profiles'), 0)
})
