# BBT Virtual Casino v0.2.0-alpha.1

Run npm start with Python 3 installed and open http://127.0.0.1:8000. Use Node 24 and npm test for six local checks covering the initial grant migration, health route and inventory. The static preview uses native HTML modules to keep the first floor independent of any rendering framework. The Worker serves health only. CI targets a staging dry run. No deployment or production credentials required.

## Design and handoff

Orbit is a navigation study. The artwork is original AI-generated concept art converted to WebP. Twelve interactive areas group 18 planned stations. No real accounts or playable bets. Final art needs a native 4K pass and distinct physical stations.

1. Finish v0.1 with isolated staging, protected deployment, cost estimates, threat review and D1 integration tests. See https://developers.cloudflare.com/workers/static-assets/ for hosting.
2. v0.2 adds verified identity, secure sessions, profiles and an append-only D1 ledger. The SQLite prototype now includes reservations and terminal receipts. Bind each verified player to one wallet. Reserve and settle in atomic operations with unique round keys. Test concurrent retries and reconciliation before enabling any play.
3. v0.3 completes floor assets and navigation. v0.4 adds slots, then blackjack and video poker, wheel and dice games, baccarat and Hold'em. Generate outcomes only on the Worker with Web Crypto, rejection sampling and Fisher-Yates for cards. Validate math before enabling games.
4. Operations, fairness, accessibility and recovery checks precede production. Keep public deployment gated on owner approval.

## Wallet preview

Run `python3 race.py` to check separate writers and persistence. Six Node checks and the SQLite race passed locally. Apply both numbered migrations in order to an empty test database. Never expose these writes directly to the browser. The ledger view derives available and reserved minor units from immutable records. Amount caps are provisional. A settled gross payout includes returned stake. A refund must equal the reservation. A duplicate insert aborts. The future authenticated service must compare the prior request and return its saved result on an identical retry, rejecting conflicting payloads.

Next implement verified identity, profile and session boundaries before connecting wallet writes. Add D1-specific tests, reconciliation, interrupted round recovery and performance measurements before enabling play. No live bindings or credentials are included.
