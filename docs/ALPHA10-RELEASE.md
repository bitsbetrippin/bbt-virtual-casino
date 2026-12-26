# Alpha 10 · Release checks

## Production schema · 2026-12-26 UTC

The pilot branch was at 0901855 at pickup. Commit 59b26ab selected WebAuthn and the explicit production/migrations.json list. Node 24 passed 34 tests including production/schema.test.js. The SQLite race harness accepted one activation and one competing reservation, with persistence after reopening.

Verified the active zone and existing production D1 in the same account. The only initial schema object was the internal KV table. Time Travel bookmarks were available before and after migration. The last pre-write check was 03:02:34 UTC. Use the preceding second as a pre-schema reference within the retention window. Keep actual bookmarks, bindings and account details private.

Applied 0001, 0002, 0003, 0005 and 0007 in that order. Never apply the obsolete spins table or local credential migration here. Re-read the D1 migration journal and compared all 31 named definitions against the clean local schema including 15 triggers and the balances view. Quick check returned ok. Foreign key check returned no violations. Verified zero players without inserting any production fixtures.

Rollback is application-only. Stop writes and preserve all tables, grants, reservations, receipts and hands. Do not restore an empty snapshot over player activity. Reconcile any later drift before reopening. This milestone does not authorize the website link. Hosted evidence is still required.

## Production Worker · 2026-12-26 UTC

Released v0.2.0-alpha.10 from d8afb86bbb5321b86f731152f6dd09b4b9c7b43d to [Orbital Casino](https://casino.bitsbetrippin.io/). The compiled Worker SHA-256 is `dfe24fe141c31f8f3ed830c64bbfacd58d122360809a108f2852ea6f645a7635`. The public upload contains ten allowlisted assets. The practice profile module, local secrets and practice configuration are excluded.

Node passed 35 tests. Local HTTPS Chromium with virtual passkeys completed the 18-station test at 1440 and 390. See [Public player](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51887907970) and [Foundation](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51887907988). Local verification is independent of live gameplay.

First published the same build with play off. Verified the dedicated production database binding, two rate limiters, assets, exact custom domain, disabled workers.dev and preview URLs. Read back the production health endpoint before and after enabling play. The anonymous profile, wrong origin, local practice API, practice.toml and profile.js boundaries passed. The independent hosted run is pinned to the release commit.

For rollback withdraw the Games link and roll back to the preceding play-disabled version of this same Worker. Verify /api/health reports play false, the game API is closed and the database binding is intact. Never roll back the data with the application. See [public player operations](PUBLIC-PLAYER.md).

## Hosted gameplay · 2026-12-26 UTC

[Hosted verification 51888298898](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51888298898) passed against the exact production revision above. Chromium used normal HTTPS validation and separate disposable virtual authenticators on desktop (1440) and mobile (390). Both contexts verified registration and assertion, one starting grant, stale-owner checks, profile editing, session revocation and reauthentication, open-hand recovery, idempotent retry and conflicting retry rejection. All 36 station passes settled. The browser also recovered a lost response and signed out on both widths.

Independent post-run read-only D1 reconciliation confirmed one grant per synthetic account, all 18 distinct stations per account, 60 reservations with 60 terminal receipts, 92 actions with matching request records, no open hands, reserved balance or active sessions, no foreign-key violations and a clean quick check. The two balances each matched grant plus gross receipts minus stakes. Retain the journal. Do not log or commit browser credentials.

The hosted gate for website PR 1 is satisfied. A proxied read before promotion already matched the draft Games HTML byte for byte. The apex deployment predated this release. Record source promotion separately from route visibility. Roll back by removing the card, disabling play and checking for new open hands before any compatible redeploy.
