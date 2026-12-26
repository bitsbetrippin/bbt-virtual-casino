# BBT Virtual Casino v0.2.0-alpha.15

## Live release · December 26, 2026 Central time

[BBT Blackjack](docs/BLACKJACK.md) is live at [Orbital Casino](https://casino.bitsbetrippin.io/). Choose **All 21 stations** and select a seven-deck table or Single deck. Every occupied spot draws on the signed-in player's existing fictional bbtUSD balance.

[PR #16](https://github.com/bitsbetrippin/bbt-virtual-casino/pull/16) is stacked on #15. [Release 4b9b206](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/4b9b2069238b8416dc82778aa69e79d57ddcdec8) runs on Worker 9a116709. The [public passkey checks](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52012412681) and [foundation suite](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52012412641) passed. The hosted workflow pins this release and exercises two isolated wallets, both viewports, all stations and the BBT Games route. See PR #16 for results. No migrations. Drain active v2 hands before returning to Alpha 14 with its paired assets. Preserve D1.

## Prior release · Alpha 14

[BBT Video Poker](docs/VIDEO-POKER.md) is live at [Orbital Casino](https://casino.bitsbetrippin.io/). Open **All 21 stations** and choose Jacks or Better, Deuces Wild or Double Bonus Poker. Each uses the existing fictional bbtUSD wallet. Select a coin value and one to five credits before dealing.

[PR #15](https://github.com/bitsbetrippin/bbt-virtual-casino/pull/15) is stacked on #14. [Release 162d2f1](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/162d2f1f2a4776d808daa07cee3fcccce9ed6433) runs on Worker 535859a7. The first asset check saw two old files during rollout. All 44 matched on the full recheck. [Public CI](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52006685501) passed both viewport sizes. The [hosted run](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52007138860) checks each wallet debit, hold, reload, settlement, replay and logout. No schema changes. Drain variable-stake hands on a compatible Worker before restoring Alpha 13 with its assets. Preserve D1.

## Prior release · Alpha 13

[Twin Strike](docs/TWIN-STRIKE.md) is live on [Orbital Casino](https://casino.bitsbetrippin.io/). Sign in and choose **All 21 stations** to play **Department of War Chest** or **Earth’s Last Stand**. Both use the existing fictional bbtUSD wallet. Progress is separate per player, game and bet.

[PR #14](https://github.com/bitsbetrippin/bbt-virtual-casino/pull/14) is stacked on #13. [Build eb8d8b9](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/eb8d8b9e716639060c976cde6dd206e5efdaac42) runs on Worker 91a66c4a with 40 verified files. No migrations. The [public CI run](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52002870641) passed. See [hosted verification](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52003439292) for production results and the PR for current practice checks. Drain Twin choices before restoring Alpha 12 and preserve D1.

## Prior release · Alpha 12

[BBT Cloverforge](docs/CLOVERFORGE.md) is the 19th station at [Orbital Casino](https://casino.bitsbetrippin.io/). Choose **Play Cloverforge** after signing in. The game adds the 88-credit bet, expanding reels, ingot and rune picks, clover wilds and a persistent coin pot. All awards stay in the fictional-credit ledger. The other 18 games and existing Games link are intact.

[PR #13](https://github.com/bitsbetrippin/bbt-virtual-casino/pull/13) is stacked on #12. [Release 6f73acb](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/6f73acb9b86ef2f785a8b3b5f3fb94e6764c6006) and 22 allowed assets run on Worker version `cdd95f67`. No migrations. [Hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902471538) passed on desktop and mobile with isolated accounts. Measured Cloverforge spin callbacks averaged 60.0 and 60.0 fps respectively. See [the release record](docs/CLOVERFORGE.md) for isolated UHD timing and rollback. Finish open bonus rounds on a compatible Worker before restoring Alpha 11. Preserve D1.

## Prior release · Alpha 11

[BBT Classic 777](docs/CLASSIC-777.md) shipped on [Orbital Casino](https://casino.bitsbetrippin.io/) from [464de2c](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/464de2c24c6b77dd469cb7b11484f7e5ea1dd3bb). [PR #12](https://github.com/bitsbetrippin/bbt-virtual-casino/pull/12) is stacked on #11. Choose **Play Classic 777** after signing in. Adjust the bet per line and active lines or open the paytable to see paths. The other 17 stations retain their existing rules.

The Worker and 16 public assets shipped together after push and PR checks. See [hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51895283101) for release evidence and the [game notes](docs/CLASSIC-777.md) for the precise return, test results and rollback. There is no D1 change. Restore the preceding Alpha Ten application and assets together if needed. Keep the wallet journal intact.

## Prior release · Alpha Ten

[BBT Games](https://bitsbetrippin.io/games.html) links to [Orbital Casino](https://casino.bitsbetrippin.io/). The previous production Worker used [d8afb86](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/d8afb86bbb5321b86f731152f6dd09b4b9c7b43d). PR #11 remains stacked on #10. The existing public D1 schema is current. The static preview, Access staging and localhost practice each retain separate entry points.

- **Sign-in** uses a passkey with user verification, a revocable eight-hour session and one grant of 5,000 fictional bbtUSD per account. There is no cash value, payment, transfer or prize. Read [public player operations](docs/PUBLIC-PLAYER.md) for account limits and recovery.
- **Validation** passed in [Foundation](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51887907988), [isolated HTTPS](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51887907970) and [hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51888298898). The hosted run used two virtual passkeys, one per viewport. It exercised each of the 18 stations twice. The D1 audit found 60 matched reservation and receipt pairs, 92 actions, two grants and no open hands or active sessions at test completion.
- **Website** PR #1 merged at 82e4e81 after hosted validation. Cloudflare Workers Builds succeeded. The post-build browser check followed the link in both directions and confirmed Block Runner still advances. The card was already visible before the source merge.
- **Rollback** withdraw the Games card, restore the preceding play-disabled Worker, verify the health response and preserve all D1 data. See [release checks](docs/ALPHA10-RELEASE.md).

For development, use Node 24 with npm ci --ignore-scripts and npm test. See the production operations guide for the separate bundle. Do not run hosted acceptance as a routine test. It writes durable fictional transactions.

## Historical engineering notes

The milestones below record earlier states. The current release status above supersedes their pending work and draft-link guidance.

### Initial design and handoff

Orbit is a navigation study. The artwork is original AI-generated concept art converted to WebP. Twelve interactive areas group 18 planned stations. The default entry point has no accounts or playable bets. Final art needs a native 4K pass and distinct physical stations.

1. Finish v0.1 with isolated staging, protected deployment, cost estimates, threat review and D1 integration tests. See https://developers.cloudflare.com/workers/static-assets/ for hosting.
2. v0.2 adds verified identity, secure sessions, profiles and an append-only D1 ledger. The SQLite prototype now includes reservations and terminal receipts. Bind each verified player to one wallet. Reserve and settle in atomic operations with unique round keys. Test concurrent retries and reconciliation before enabling any play.
3. v0.3 completes floor assets and navigation. v0.4 adds slots, then blackjack and video poker, wheel and dice games, baccarat and Hold'em. Generate outcomes only on the Worker with Web Crypto, rejection sampling and Fisher-Yates for cards. Validate math before enabling games.
4. Operations, fairness, accessibility and recovery checks precede production. Keep public deployment gated on owner approval.

## Wallet preview

Run `python3 race.py` to check separate writers and persistence. The practice command applies all five numbered migrations in order to local D1. Never expose these writes directly to the browser. The ledger view derives available and reserved minor units from immutable records. Amount caps are provisional. A settled gross payout includes returned stake. A refund must equal the reservation. A duplicate insert aborts. The future authenticated service must compare the prior request and return its saved result on an identical retry, rejecting conflicting payloads.

## v0.2.0-alpha.2 · Account activation

Branch `feat/player-activation` builds on `feat/wallet-journal` (PR #2). Migration 0003 creates profiles and credits 500,000 minor units once on verification. On upgrade it fills missing profiles and grants for already verified players, preserving existing grants and open wagers. Review verified rows before any future non-test migration. Do not issue an additional grant from application code.

The server-only helper in `activation.js` accepts the pending registration ID and verified email from a trusted identity integration. A false result means no state change. It cannot authorize a session. No browser route invokes this helper. Email verification itself, authentication, sessions, profile editing, live D1 and live wagering remain unavailable.

Local checks on 2026-12-25 passed with Node 24 (`node --test`, 11 tests) and Python SQLite (`python3 race.py`, concurrent activation and reservation races with reopen). The adapter test runs SQL through a local D1-shaped stub. Cloudflare D1 still needs integration coverage.

Next test migrations and the helper on local D1, bind an established auth provider's verified registration to the pending player ID, then implement revocable sessions and authenticated profile access. Keep writes server-only. Follow with retry-safe wallet responses and reconciliation.

## Alpha 3 · Local practice

Use npm run practice as described in README. The separate practice.toml Worker runs Classic 777 for one synthetic player only. The regular Worker and staging have no practice routes. Four migrations applied locally at alpha 3. Tested activation, wallet persistence on reload, origin checks and replay on Wrangler local D1. All 125 outcomes are covered (96% theoretical gross return). The fourth migration adds a practice-only result table. Keep this entry point local. Next focus on verified registration, revocable sessions and authenticated profiles for a separate protected build. No production deployment or merge.

## Alpha 4 · Integrated practice floor

The separate local Worker now covers all 18 station names through 12 pins and the directory. See README for reduced rules. Migration 0005 tracks actions and a single open round. The server stores hidden cards and atomically writes each step with its receipt or active state. Retry keys return the recorded result. The previous practice_spins table is retained for prior results. No changes to staging bindings.

Run node --test, python3 race.py and practice_smoke.py against a disposable npm run practice instance. The browser suite uses a desktop directory and narrow floor pins, a reload during video poker, an origin rejection and a duplicate request. At alpha 4 CI covered only the static browser preview.

Continue without asking the owner for a partial playtest. Next add complete table controls and distinct game treatments, including split/double, broader roulette and dice bets, Hold’em betting and opponents, and distinct slot mechanics. Review paytables, reconnect and cross-tab recovery, complete the station artwork and navigation, then verify every game together. Verified identity, sessions and authenticated profiles remain open. No public deployment, merge or paid resources.

## Alpha 5 · Integrated CI and recovery

Branch `feat/practice-recovery-ci` stacks on PR #5. Browser CI keeps the static test and now runs `bash check-practice.sh` against a separate temporary Wrangler local D1 instance. The practice header reads the current hand when the floor loads and on focus. A replay refreshes the authoritative active state. A late reply no longer clears a different pending key. Unsubmitted video poker holds are scoped to a tab and the current round and step.

Local verification on 2026-12-25 passed 19 Node tests, both SQLite races and 36 station walkthroughs using Chromium at 1440px and a 390px touch-enabled emulated viewport. Tested all three video poker reloads on both widths, interrupted spin recovery, origin rejection and idempotent replay. The workspace used a loopback network interface shim, cached Wrangler 4.177.0 and a local Chromium binary. CI uses stock Ubuntu and Playwright Chromium. No physical device testing.

Coverage is one play path per station, not every control or rule. Next expand the incomplete rules listed in README and test alternate actions, simultaneous tabs and stale requests. Slots still share math, roulette bets are limited, blackjack is fresh-shuffle hit/stand, craps is pass-line only and heads-up Hold’em is check/fold only. No live accounts, multi-user sessions or deployment. Defer owner testing until full integrated verification.

## Alpha 6 · Expanded practice games

New rounds use floor-v2. Six distinct slot paytables return 120 credits per 125 equiprobable stops. Roulette adds outside bets and combinations on 1–36. Craps adds don’t pass and field. A blackjack double draws exactly once, with a second one-credit reservation and both receipts in the same local D1 batch. An action replay returns the stored response. Existing pass-line rounds remain compatible.

Run node --test, python3 race.py and bash check-practice.sh. Browser coverage now includes roulette corners and field. The API suite retries a settled double, rejects a stale second key and checks the wallet. Continue with split hands, Hold’em betting, multi-tab tests, visuals and authenticated profiles. Keep the build local, with no owner playtest until integrated verification.

## Alpha 7 · Local profiles and animated results

See [the integration guide](docs/BBT-GAMES.md). Local registration uses generated keys, synthetic identities and revocable sessions. Guest remains available. Profile wallets, request replay and open hands are scoped by player. The results layer decorates visible outcomes and honors reduced motion. Website PR 1 proposes a same-tab link to casino.bitsbetrippin.io. Hold that draft until the destination is verified. No live DNS, hosted identity or production release in this change. Remaining gameplay includes splitting, Hold’em betting and individual cabinet art.

## Alpha 8 · Split hands and Hold’em bets

Stacks on PR 8. New practice rounds use floor-v3. One equal-rank split per opening pair, one final card per split ace, no doubles after splitting. Heads-up practice now allows one matched bet per street. Older active single-stake hands default to one reserved unit. See docs/BBT-GAMES.md for recovery and settlement. Keep the service local. A more capable opponent, raises, distinct cabinet art and hosted identity remain open. The separate website link is still a draft.

## Alpha 9 · Cabinets, Challenge and private staging preparation

Stacks on PR 9. See docs/BBT-GAMES.md for the artwork map, fixed-limit opponent and Access configuration. The staging preview uses jose with a locked dependency and no DB binding. No deployment or DNS changes. Test with npm ci --ignore-scripts then npm test, python3 race.py and bash check-practice.sh. Keep the website draft on hold pending real hosting and access verification. Hosted player accounts are still separate work.

## Alpha 10 · Access player pilot

Stacks on PR 10. Shared round settlement moved to rounds.js. Staging can opt in to verified profiles and separate D1 storage. The committed configuration remains preview-only. The test suite uses synthetic users and isolated data. See docs/BBT-GAMES.md for restricted rollout and rollback. No remote changes. Remaining work includes approved staging provisioning, real Access policy checks, rate limits, monitoring and backup recovery. Keep the BBT Games link in draft.

## Alpha 10 · Production schema review

Starting revision 0901855 on PR #11. The public release uses WebAuthn passkeys
with a verified assertion before activation. No player email or practice key
is required. The reviewed production migration list is in production/migrations.json.
It includes the shared active-hand journal (0005) and excludes the obsolete
spin table (0004) and local keys and sessions (0006). Test with
`node --test production/schema.test.js`. The CI dependency resolution step
collects a public package lock for review. This checkpoint changes no hosted
route, identity or database. Revert the code alone to withdraw the proposal.

## Alpha 10 · Public player implementation

The production entry is production/entry.js. It shares the server-side game
engine, existing registration trigger and append-only wallet. It accepts
neither Access assertions nor local keys. A user-verified passkey assertion
is required even for the first session. A profile creates one grant.
The browser can recover a hand after sign-out. Retrying a request with
different game parameters now fails on the public service.

Local checks cover schema, session lifecycle, origin, rate control, ledger
and request conflicts. CI builds from the locked production dependencies
and runs production/browser.py on localhost with disposable virtual
authenticators. A local pass is insufficient to publish the Games link.
At this implementation checkpoint, release was pending. Disable public play or restore the prior compatible code
to roll back. Retain all credentials, hands and ledger records.
