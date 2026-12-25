# BBT Virtual Casino v0.2.0-alpha.3

Run npm start with Python 3 installed and open http://127.0.0.1:8000. Use Node 24 and npm test for thirteen local checks covering activation, the wallet, health route and inventory. The static preview uses native HTML modules to keep the first floor independent of any rendering framework. The Worker serves health only. CI targets a staging dry run. No deployment or production credentials required.

## Design and handoff

Orbit is a navigation study. The artwork is original AI-generated concept art converted to WebP. Twelve interactive areas group 18 planned stations. The default entry point has no accounts or playable bets. Final art needs a native 4K pass and distinct physical stations.

1. Finish v0.1 with isolated staging, protected deployment, cost estimates, threat review and D1 integration tests. See https://developers.cloudflare.com/workers/static-assets/ for hosting.
2. v0.2 adds verified identity, secure sessions, profiles and an append-only D1 ledger. The SQLite prototype now includes reservations and terminal receipts. Bind each verified player to one wallet. Reserve and settle in atomic operations with unique round keys. Test concurrent retries and reconciliation before enabling any play.
3. v0.3 completes floor assets and navigation. v0.4 adds slots, then blackjack and video poker, wheel and dice games, baccarat and Hold'em. Generate outcomes only on the Worker with Web Crypto, rejection sampling and Fisher-Yates for cards. Validate math before enabling games.
4. Operations, fairness, accessibility and recovery checks precede production. Keep public deployment gated on owner approval.

## Wallet preview

Run `python3 race.py` to check separate writers and persistence. Apply all three numbered migrations in order to an empty test database. Never expose these writes directly to the browser. The ledger view derives available and reserved minor units from immutable records. Amount caps are provisional. A settled gross payout includes returned stake. A refund must equal the reservation. A duplicate insert aborts. The future authenticated service must compare the prior request and return its saved result on an identical retry, rejecting conflicting payloads.

## v0.2.0-alpha.3 · Account activation

Branch `feat/player-activation` builds on `feat/wallet-journal` (PR #2). Migration 0003 creates profiles and credits 500,000 minor units once on verification. On upgrade it fills missing profiles and grants for already verified players, preserving existing grants and open wagers. Review verified rows before any future non-test migration. Do not issue an additional grant from application code.

The server-only helper in `activation.js` accepts the pending registration ID and verified email from a trusted identity integration. A false result means no state change. It cannot authorize a session. No browser route invokes this helper. Email verification itself, authentication, sessions, profile editing, live D1 and live wagering remain unavailable.

Local checks on 2026-12-25 passed with Node 24 (`node --test`, 11 tests) and Python SQLite (`python3 race.py`, concurrent activation and reservation races with reopen). The adapter test runs SQL through a local D1-shaped stub. Cloudflare D1 still needs integration coverage.

Next test migrations and the helper on local D1, bind an established auth provider's verified registration to the pending player ID, then implement revocable sessions and authenticated profile access. Keep writes server-only. Follow with retry-safe wallet responses and reconciliation.

## Alpha 3 · Local practice

Use npm run practice as described in README. The separate practice.toml Worker runs Classic 777 for one synthetic player only. The regular Worker and staging have no practice routes. Four migrations applied locally. Tested activation, wallet persistence on reload, origin checks and replay on Wrangler local D1. All 125 outcomes are covered (96% theoretical gross return). The fourth migration adds a practice-only result table. Keep this entry point local. Next focus on verified registration, revocable sessions and authenticated profiles for a separate protected build. No production deployment or merge.
