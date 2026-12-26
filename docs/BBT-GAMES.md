# BBT Games and Orbital Casino

## Browser flow

The proposed entry is **BBT Games → Open Casino** at [bitsbetrippin.io/games.html](https://bitsbetrippin.io/games.html). The website change lives in [website PR 1](https://github.com/bitsbetrippin/bitsbetrippin_website/pull/1). A plain same-tab link opens the proposed origin `https://casino.bitsbetrippin.io/`. The casino header links back. Neither link carries an account, wallet, token or return URL. No iframe, shared database, cross-origin API or main-site JavaScript is required.

This is a proposed address. Opening the PR does not configure DNS or release the site. The website team can remove the link without changing the game service.

## Runtime boundaries

| Entry point | Browser experience | State |
| --- | --- | --- |
| npm start | Browse the orbital floor | Static assets only |
| npm run practice | Play, create local players, resume hands | Loopback Worker and local D1 |
| wrangler.toml staging | Static floor and health endpoint with play disabled | No player binding |
| Future public game service | Separate release under the BBT domain | Requires hosted identity, private backend and dedicated storage |

Keep practice.toml local. The browser imports floor.js only on http://127.0.0.1:8787. The practice Worker checks the host, origin on writes and practice header. Do not remove those checks or expose Wrangler dev through a tunnel to enable web play.

## Local registration and recovery

1. Run `npm run practice` with Node 24 in this checkout. Accept local migrations. Visit http://127.0.0.1:8787 using that exact hostname.
2. Choose **Join / Sign in**, enter a display name, set reduced motion if desired and select **Create player**. Save the private key in a password manager. Anyone with the key and database access through the app can sign in. The key is shown once. There is no email recovery.
3. A new profile receives 5,000 fictional bbtUSD from the activation trigger. Guest balances and hands stay with Guest. Choose the player name to edit the profile or sign out.
4. Paste the key into **Private player key** to sign in on the same local installation. The session lasts eight hours. A new browser can use the key only if it reaches the same practice database. Tabs share a session. Reload older tabs after changing players.
5. Choose **Resume** to reopen a hand. **Recover last play** retries the pending action with its original request ID. Unsubmitted poker holds are specific to the current tab, player and hand. Restart from the same folder to retain the database.

Practice names are display labels, not unique login names. local-profile.js generates a random 32-byte key and a separate session token. Only digests go in migration 0006 tables. The browser receives a host-only HttpOnly SameSite=Strict cookie scoped to /api/practice. Logout deletes that session. The synthetic verified flag triggers local grant logic only. It proves no external identity.

## Game path

- public/app.js and public/stations.js map 12 pins to 18 stations. public/floor.js drives controls. public/results.js animates visible cards, dice, roulette outcomes and reel stops. Profile or operating-system reduced motion suppresses animation.
- practice.js resolves the principal from the session. X-Player must match it and cannot select another wallet. Game actions carry the expected round, step and retry key. Replays are scoped to the reservation owner.
- games.js determines the outcome. Local D1 batches record the reservation, action and either updated hand or settlement. Only visible state is returned. Never serve game state tables or private Worker source as static assets.
- Run `npm test`, `python3 race.py` and `bash check-practice.sh`. The isolated browser suite includes the guest path, local registration, invalid login, player recovery, profile editing and visible result tiles. Use synthetic data only.

## Release sequence for the proposed hostname

1. Review the stacked casino changes in dependency order. Keep the website link draft until its target passes checks. Confirm hostname ownership, website cookie scope and HTTPS. Avoid parent-domain session cookies.
2. For a floor preview, deploy only the static/health configuration after approval. Label it as preview with play disabled. For hosted play, first implement a separate hosted Worker, verified sign-in, host-only Secure cookies, session revocation, abuse limits and isolated migrations. Do not reuse practice credentials or a local database.
3. Set environment-specific bindings through restricted deployment configuration. Keep staging and production separate. Validate account isolation, expired sessions, duplicate actions, restore procedures and redacted logs before enabling play.
4. Verify the real certificate, asset loading, back navigation, phone layout and the expected play status. Verify Block Runner still works. Only then publish the Games link after approval.
5. To roll back, withdraw the website link, disable writes on the service and restore the previous compatible Worker. Preserve the ledger and verify outstanding rounds before reopening.

No money, purchases, transfers, withdrawals or prizes. Public code may include migrations and synthetic fixtures. Never commit credentials, deployment exports, customer records, browser storage or real player keys.

## Multi-stake practice rounds (floor-v3)

All amounts below are fictional credits. The database records 100 minor units per credit.

**Blackjack.** With two cards of the same rank, choose Split to reserve another credit. The arrow marks the active hand. Hit or stand until both hands finish. Busts and 21 automatically advance play. Split aces receive exactly one card each. Split 21 pays even money. No resplitting or doubling after a split. Both hands face the same dealer and settle independently. A win and a loss together break even.

**Hold’em.** Each side antes one credit. Before the flop and on the flop, turn and river, choose Check, Bet 1 or Fold. The practice opponent checks back or matches the bet. The maximum player commitment is five credits. Folding forfeits committed credits. A tie returns them, and a win returns the whole pot. This is a fixed practice opponent with no raises or side pots.

**Recovery.** The Worker derives the stake from the game state. Each additional unit receives a separate reservation keyed by the original round plus an incrementing suffix. The original round remains the action and reload identifier. On settlement the Worker writes one receipt per reservation in the same D1 batch as the final action and removal of active state. A failed batch leaves the prior state intact. Sign back into the same profile and reopen the table to resume. Do not delete open reservations to clear a stuck hand.

**Tests.** Run `node --test split.test.js` for deterministic cards, insufficient funds and rollback on a simulated second receipt failure. Fixtures use in-memory SQLite. The browser suite exercises reload after a flop bet, duplicate requests, folds and showdowns on disposable local D1. See README for the isolated runner.
