import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

// Disposable fixture. No private bindings or network access.
export function schema() {
  const db = new DatabaseSync(':memory:')
  for (const path of JSON.parse(readFileSync('production/migrations.json', 'utf8'))) {
    db.exec(readFileSync(path, 'utf8'))
  }
  const adapter = {
    prepare(query) {
      const stmt = db.prepare(query)
      const bind = (...args) => ({
        first: () => stmt.get(...args) ?? null,
        run: () => stmt.run(...args)
      })
      return {...bind(), bind}
    },
    batch(statements) {
      db.exec('BEGIN')
      try {
        const results = statements.map(s => s.run())
        db.exec('COMMIT')
        return results
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    }
  }
  return {db, adapter}
}
