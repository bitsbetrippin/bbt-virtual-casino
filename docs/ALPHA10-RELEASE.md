# Alpha 10 · Release checks

## Production schema · 2026-12-26 UTC

The pilot branch was at 0901855 at pickup. Commit 59b26ab selected WebAuthn and the explicit production/migrations.json list. Node 24 passed 34 tests including production/schema.test.js. The SQLite race harness accepted one activation and one competing reservation, with persistence after reopening.

Verified the active zone and existing production D1 in the same account. The only initial schema object was the internal KV table. Time Travel bookmarks were available before and after migration. The last pre-write check was 03:02:34 UTC. Use the preceding second as a pre-schema reference within the retention window. Keep actual bookmarks, bindings and account details private.

Applied 0001, 0002, 0003, 0005 and 0007 in that order. Never apply the obsolete spins table or local credential migration here. Re-read the D1 migration journal and compared all 31 named definitions against the clean local schema including 15 triggers and the balances view. Quick check returned ok. Foreign key check returned no violations. Verified zero players without inserting any production fixtures.

Rollback is application-only. Stop writes and preserve all tables, grants, reservations, receipts and hands. Do not restore an empty snapshot over player activity. Reconcile any later drift before reopening. This milestone does not authorize the website link. Hosted evidence is still required.
