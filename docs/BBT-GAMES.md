# BBT Games and Orbital Casino

## Browser flow

[BBT Games](https://bitsbetrippin.io/games.html) resolves to /games. Choose **Open Casino** to open [Orbital Casino](https://casino.bitsbetrippin.io/) in the same tab. **← BBT Games** takes the player back. Neither direction passes a player, wallet, credential or return query. The two sites keep separate storage. The website can withdraw the card independently.

For hosted registration, see [passkey sign-in](PUBLIC-PLAYER.md). For the deployment, hosted evidence and rollback, see [Cloverforge](CLOVERFORGE.md), [Classic 777](CLASSIC-777.md) and the [Alpha Ten release checks](ALPHA10-RELEASE.md).

## Runtime boundaries

| Entry point | Browser experience | State |
| --- | --- | --- |
| npm start | Browse the orbital floor | Static assets only |
| npm run practice | Play, create local players, resume hands | Loopback Worker and local D1 |
| wrangler.toml staging | Access-gated static floor and health endpoint with play disabled | No player binding |
| production/entry.js | Public game service at the dedicated casino origin | Verified passkeys, session cookies, isolated D1 and 19 playable stations |

Keep practice.toml local. The browser imports floor.js only on http://127.0.0.1:8787. The practice Worker checks the host, origin on writes and practice header. Do not remove those checks or expose Wrangler dev through a tunnel to enable web play.

## Local registration and recovery

1. Run `npm run practice` with Node 24 in this checkout. Accept local migrations. Visit http://127.0.0.1:8787 using that exact hostname.
2. Choose **Join / Sign in**, enter a display name, set reduced motion if desired and select **Create player**. Save the private key in a password manager. Anyone with the key and database access through the app can sign in. The key is shown once. There is no email recovery.
3. A new profile receives 5,000 fictional bbtUSD from the activation trigger. Guest balances and hands stay with Guest. Choose the player name to edit the profile or sign out.
4. Paste the key into **Private player key** to sign in on the same local installation. The session lasts eight hours. A new browser can use the key only if it reaches the same practice database. Tabs share a session. Reload older tabs after changing players.
5. Choose **Resume** to reopen a hand. **Recover last play** retries the pending action with its original request ID. Unsubmitted poker holds are specific to the current tab, player and hand. Restart from the same folder to retain the database.

Practice names are display labels, not unique login names. local-profile.js generates a random 32-byte key and a separate session token. Only digests go in migration 0006 tables. The browser receives a host-only HttpOnly SameSite=Strict cookie scoped to /api/practice. Logout deletes that session. The synthetic verified flag triggers local grant logic only. It proves no external identity.

## Game path

- public/app.js and public/stations.js map 12 pins to 19 stations. public/floor.js drives controls. public/results.js animates visible cards, dice, roulette outcomes and reel stops. Profile or operating-system reduced motion suppresses animation.
- practice.js resolves the principal from the session. X-Player must match it and cannot select another wallet. Game actions carry the expected round, step and retry key. Replays are scoped to the reservation owner.
- games.js determines the outcome. Local D1 batches record the reservation, action and either updated hand or settlement. Only visible state is returned. Never serve game state tables or private Worker source as static assets.
- Run `npm ci --ignore-scripts`, `npm test`, `python3 race.py` and `bash check-practice.sh`. The isolated browser suite includes the guest path, local registration, invalid login, player recovery, profile editing and visible result tiles. Use synthetic data only.

## Pre-release plan retained for historical reference

1. Review the stacked casino changes in dependency order. Keep the website link draft until its target passes checks. Confirm hostname ownership, website cookie scope and HTTPS. Avoid parent-domain session cookies.
2. For a floor preview, deploy only the static/health configuration after approval. Label it as preview with play disabled. For hosted play, first implement a separate hosted Worker, verified sign-in, host-only Secure cookies, session revocation, abuse limits and isolated migrations. Do not reuse practice credentials or a local database.
3. Set environment-specific bindings through restricted deployment configuration. Keep staging and production separate. Validate account isolation, expired sessions, duplicate actions, restore procedures and redacted logs before enabling play.
4. Verify the real certificate, asset loading, back navigation, phone layout and the expected play status. Verify Block Runner still works. Only then publish the Games link after approval.
5. To roll back, withdraw the website link, disable writes on the service and restore the previous compatible Worker. Preserve the ledger and verify outstanding rounds before reopening.

No money, purchases, transfers, withdrawals or prizes. Public code may include migrations and synthetic fixtures. Never commit credentials, deployment exports, customer records, browser storage or real player keys.

## Multi-stake practice rounds (floor-v3)

All amounts below are fictional credits. The database records 100 minor units per credit.

**Blackjack.** With two cards of the same rank, choose Split to reserve another credit. The arrow marks the active hand. Hit or stand until both hands finish. Busts and 21 automatically advance play. Split aces receive exactly one card each. Split 21 pays even money. No resplitting or doubling after a split. Both hands face the same dealer and settle independently. A win and a loss together break even.

**Hold’em in Deal mode.** Each side antes one credit. Before the flop and on the flop, turn and river, choose Check, Bet 1 or Fold. The practice opponent checks back or matches the bet. The maximum player commitment is five credits. Folding forfeits committed credits. A tie returns them, and a win returns the whole pot. This is a fixed practice opponent with no raises or side pots.

**Recovery.** The Worker derives the stake from the game state. Each additional unit receives a separate reservation keyed by the original round plus an incrementing suffix. The original round remains the action and reload identifier. On settlement the Worker writes one receipt per reservation in the same D1 batch as the final action and removal of active state. A failed batch leaves the prior state intact. Sign back into the same profile and reopen the table to resume. Do not delete open reservations to clear a stuck hand.

**Tests.** Run `node --test split.test.js` for deterministic cards, insufficient funds and rollback on a simulated second receipt failure. Fixtures use in-memory SQLite. The browser suite exercises reload after a flop bet, duplicate requests, folds and showdowns on disposable local D1. See README for the isolated runner.

## Alpha 9 · Hold’em Challenge and game art

Choose **Deal** for the earlier calling opponent or **Challenge** to play against a fixed strategy. The Challenge opponent acts first on each of four streets. It opens with a pocket pair, a board match, a king or ace, or a strong river hand. Otherwise it checks and may fold a weak river hand. The decision function receives only its hole cards and the revealed board. No future cards or player hand enter the decision.

Against a check, check or bet one credit. Against a bet, call one, fold, or raise to two total for that street. The opponent calls raises. A raise reserves two credits atomically with a single retry key and a server-generated suffix. The player can commit up to nine credits including the ante. A fold loses the committed credits. If the opponent folds, the unmatched bet is never deducted. The opponent is simulated, with no shared player pot.

The original generated illustration atlas in public/cabinets.webp contains two columns and six rows. Classic 777 and Cloverforge each have a dedicated animated cabinet. The first slot bank and **Play Cloverforge** on the floor open the portrait game. The 12 original panels cover six slots, both wheels, blackjack, craps, poker and baccarat. Blackjack tables share one panel and the poker variants share one. The art is decorative. Visible results and wallet values still come from Worker responses.

## Private staging preview

Install locked dependencies with npm ci --ignore-scripts. The staging entry point is staging.js. Run the staging dry run from the Foundation workflow before any separately approved deployment. No route, database or credentials are committed. The default Worker is a different entry point, so explicitly select the staging environment.

1. In a restricted operator environment, configure an Access application covering the entire intended staging host. Limit access to approved testers. Keep public preview URLs and workers.dev disabled.
2. Supply ACCESS_ISSUER as the HTTPS team origin without a trailing slash and ACCESS_AUD as the application audience through private environment configuration. Use the staging application only. No real values belong in this repo.
3. The Worker runs before static assets. It verifies the signed Access assertion using jose and the team signing keys. Missing configuration returns 503. Missing assertions return 401 and rejected assertions return 403. The staging tests sign synthetic assertions locally and exercise wrong audiences, expiration, invalid issuers and protected assets.
4. After a separately approved launch, verify an unauthorized browser cannot load the HTML or direct asset URLs. Confirm an approved user can browse the floor, health reports play disabled and practice routes return 404. Remove the staging route if any gate fails.

These are the default preview settings. The opt-in private player pilot is described below. Never route public players to the loopback Worker.

## Alpha 10 · Access-authenticated player pilot

The checked-in staging configuration still defaults to a read-only preview. The staging pilot supports **invited Access users only**. The production Worker has its own entry point. The staging fixtures use synthetic accounts.

### Operator setup after staging approval

1. Complete the private preview checks above. Confirm the Access policy is limited to human testers and covers all paths. Use a dedicated HTTPS staging origin with no public bypass route.
2. Create a separate, empty staging D1 database. Bind it as `CASINO_DB` in private staging configuration. Do not point it at the main website database or any practice or production database. Apply numbered migrations 0001 through 0006 in order, verify the profile and grant triggers and confirm the new database has no players. Migration 0006 supports the shared schema, but staging never uses local keys or local sessions.
3. Set `CASINO_ORIGIN` to the exact staging HTTPS origin without a trailing slash. Supply the approved issuer and audience as described above. Set `ALLOW_STAGING_PLAY` to the string `true` only for the restricted pilot. Keep bindings and environment settings in the private deployment configuration, including on subsequent deployments. Never commit real identifiers or credentials.
4. An authorized browser should see play enabled and identity set to access at /api/health. Confirm bad assertions are refused, /api/practice stays unavailable, and an unregistered subject cannot read a wallet. Test two approved accounts and confirm independent hands after reauthentication. Do not publish the website link during this step.
5. To stop play, remove the flag or set it to false and confirm game endpoints return 404. Preserve the database and unfinished hands. To stop all access, withdraw the staging route or deny it in Access. Do not revert the database to roll back a frontend change.

### Player and data lifecycle

Access handles sign-in. Choose **Join Casino**, supply a display name and select **Create player**. One verified issuer and subject pair maps to one pseudonymous player ID. Display names can change and can be shared. Email is required in the signed assertion but is not used for account matching. A synthetic alias fills the existing email field. Changing the issuer or subject requires a reviewed identity migration.

The registration POST creates the player, default profile and 5,000-credit fictional grant atomically. A repeated registration returns the existing profile. The profile menu edits the display name and motion setting and links to Access logout. Logout does not delete a saved hand. Access policy controls session duration and revocation. Browser storage may retain pending action identifiers and unsubmitted card holds. Clear site data on shared devices after resolving pending plays.

The staging Worker verifies the assertion on every request. The profile endpoint is /api/game/profile and the wallet and round endpoint is /api/game. The X-Player value is only a stale-session check. The server selects the wallet from the verified principal. State changes require a matching origin and X-Casino header. Both Workers share rounds.js, but the staging entry point does not import local-profile.js or provide guest access.

### Repeatable checks

Run npm ci --ignore-scripts, npm test and python3 tests/staging_browser.py with Playwright Chromium installed. The browser harness intercepts a reserved test hostname, signs temporary assertions in a local child process and uses in-memory SQLite. It has no listening port or production signing keys. The existing practice suite still tests the shared round engine on Wrangler local D1. These tests cannot verify live Access policy, logout redirects, remote bindings, backups or DNS.
