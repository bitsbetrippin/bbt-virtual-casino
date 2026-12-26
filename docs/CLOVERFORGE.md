# BBT Cloverforge

## Game rules

Cloverforge is a fictional-credit game. Nothing is purchasable, transferable, redeemable or awarded outside the game. A paid spin costs 88 × denomination × level. The seven denominations are 0.01, 0.05, 0.10, 0.25, 1.00, 2.00 and 5.00 bbtUSD. Levels are 1× through 5×. A spin costs 0.88 to 2,200.00 bbtUSD. Level and denomination scale the cost and all awards in exactly the same ratio. They never change the draw.

Five columns of four cells give 1,024 ways. Choose one matching position from each consecutive reel starting at the left. For each regular symbol pay the longest run of three or more. Multiply matching counts across those reels, then multiply the table entry by this many ways. Sum all paying symbols and feature awards. Multiply credits by denomination and level once. The cost is deducted only on the opening spin. Total paid includes returned stake. A partial return can leave the player down.

| Emblem | 3 reels | 4 reels | 5 reels | Ordinary tile weight |
| --- | ---: | ---: | ---: | ---: |
| Finn | 54 | 98 | 160 | 5 |
| Harp | 40 | 80 | 140 | 7 |
| Horn | 24 | 64 | 120 | 9 |
| Horseshoe | 20 | 47 | 100 | 11 |
| Ruby | 15 | 32 | 66 | 14 |
| Amethyst | 10 | 24 | 54 | 16 |
| Diamond | 9 | 18 | 40 | 18 |
| Amber | 5 | 14 | 28 | 20 |

## Features and odds

Each paid column independently rolls one special slot. Chances are 14% for hammers, 8% for a key, 12% for a coin and, on reels 2–5 only, 7% for a clover wild. Otherwise all cells are regular. Shuffle each column uniformly. Regular cells in paid play are independent. Wilds never replace triggers. Coins and a strike can combine with a ways win and a pick. The three-hammer and three-key triggers cannot coincide with five special slots.

- **Lucky Strike** independently triggers on 1 in 40 paid spins. One ordinary tile on each of reels 2 and 3 becomes a clover. It adds 88 credits plus the ways win. Reel 1 has at least three ordinary anchors. The two added wilds guarantee a strictly positive net.
- **Cauldron** banks paid coins by player and total bet. Each 12 pays twice the triggering stake and carries the remainder. Equal-cost settings share a pot. The fill shows real progress. It does not alter the chances of other features.
- **Forge pick** triggers on 3, 4 or 5 hammer emblems for 6, 8 or 10 free spins. Probability is 2.20002944% per paid opening. A uniformly shuffled set of three covered ingots contains one each of Bloom (5 × 5, 3,125 ways), Blaze (2× ways) and Gale (one additional wild on reel 2). The selection stays in effect throughout. There are no paid auto-spins or retriggers. A free reel has a 14% coin chance and retains the wild probability. Each free coin pays 10 credits directly. Regular free tiles sample a uniform 100-position ring at 20-position intervals, so each ordinary emblem can appear at most once per column.
- **Rune vault** triggers on three or more keys with probability 0.45252608%. The Worker draws a tier, adds a third matching tile to two copies of each tier and shuffles all nine privately. Reveal until a tier matches three times. The choices affect reveal order. Mini pays 8× stake (80% conditional chance), Minor 25× (18%), Major 100× (1.9%), Grand 500× (0.1%). These are fixed awards. Grand has probability 0.00045252608% per paid opening.

### Total stake in fictional bbtUSD

| Denomination | 1× | 2× | 3× | 4× | 5× |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.01 | 0.88 | 1.76 | 2.64 | 3.52 | 4.40 |
| 0.05 | 4.40 | 8.80 | 13.20 | 17.60 | 22.00 |
| 0.10 | 8.80 | 17.60 | 26.40 | 35.20 | 44.00 |
| 0.25 | 22.00 | 44.00 | 66.00 | 88.00 | 110.00 |
| 1.00 | 88.00 | 176.00 | 264.00 | 352.00 | 440.00 |
| 2.00 | 176.00 | 352.00 | 528.00 | 704.00 | 880.00 |
| 5.00 | 440.00 | 880.00 | 1,320.00 | 1,760.00 | 2,200.00 |

Example at 0.01 × 1, two first-reel rubies, a ruby and a wild on reel two and one ruby on reel three produce four ways if the fourth reel has neither a ruby nor a wild. They pay 4 × 15 = 60 credits or 0.60. With no other win, that is a 0.28 loss for the spin.

### What drives the animation

| Settled event | Display |
| --- | --- |
| Opening response delayed | Repeat the decorative strip. Brake each reel onto the recorded cells in sequence. |
| Strike or Gale | Land the original ordinary tiles first. A green trail travels from the smith to each selected cell and reveals its clover. |
| Paid coins | Coins fly from their reel positions to the cauldron. At 12 the pot bursts, pays 176 credits and shows the carry. |
| Three or more hammers | Light the matching cells, send sparks to the forge and reveal three covered ingots. |
| Bloom, Blaze or Gale | Expand to five rows with a remaining counter, double ways, or light the additional wild on every free spin, respectively. |
| Three or more keys | Light the key cells, send sparks to the forge and open nine seals. Each choice turns one seal. The third match pays the indicated tier. |
| End of series | Show one combined gross payment and a net result after subtracting the original stake. |

All effect paths read the recorded result. Animations cannot award credits. An interrupted response reuses its original key. The fixture in `tests/forge-motion.mjs` checks 60 individual stops at four and five rows with synthetic response delays up to 13.779 seconds.

The fixed cost buys every left-to-right way. Every position on the next reel can continue the same combination, so four positions on all five reels give 4⁵ = 1,024 possible paths. Bloom changes that to 5⁵ = 3,125. The coin, hammer and key checks use the whole screen, including positions outside any paying combination. Average trigger intervals are roughly 45.45 paid spins per free series and 220.98 per vault. The Grand rate is roughly one per 220,982 paid spins. There is no scheduled hit. Of five million simulated openings, 58.79% returned something and 24.06% returned more than the total stake.

## Calculation

Run `node forge-audit.js`. Multiply the expected matching counts on each consecutive reel, then the probability of no match on the next reel for shorter wins. Count wild and ordinary overlap when computing zero matches. The mean number of free spins per paid opening is 0.135520672. Weight each mode equally. The long-run meter contribution is 5 × 0.12 × 176 / 12 = 8.8 credits. Partial cycles leave unpaid progress. The mean tier is 13.3× conditional on the vault.

| Contribution per paid opening | Mean credits |
| --- | ---: |
| Non-strike ways | 44.387199 |
| Strike ways and award | 9.329907 |
| Cauldron | 8.800000 |
| Free series | 16.666528 |
| Vault | 5.296365 |
| Total | 84.479999 |

The theoretical long-run gross return is 95.999998934%. It is independent of denomination and level. The pot carry means a short session starting empty can differ. The Worker uses rejection-sampled random words. Outcomes do not depend on balance, history, delays or animation timing. The synthetic generator in `tests/forge-simulation.mjs` is only for repeatable tests.

## References

- [Aristocrat's Double Luck product description](https://www.aristocratgaming.com/us/games/us-wild-lepre-coins-double-luck) describes added wilds and a two-wheel bonus. Cloverforge uses its own goldsmith, three covered ingots, meter and vault.
- [IGT's product catalog, Power Coins Leprechaun Edition](https://www.igt.com/-/media/5cb1fdd19ae54a0a9fc7cbe98d43d6e8.ashx#page=24) illustrates 20-line coverage, coin collection, extended free spins, bet steps and different return settings. [Reel Climb](https://www.aristocratgaming.com/us/games/us-reel-climb-prosperity) illustrates variable-height ways. The 88-credit cost is the BBT specification and buys every way.
- [The Leprechaun King rules](https://cms.rationalcdn.com/v3/assets/blteecf9626d9a38b03/blt0402a42c1b6710ba/660688b7dd5b9e9208a87d76/The_Leprechaun_King-_Help_File.pdf) illustrate separate free reels with inherited bets.
- [UKGC RTS 7](https://www.gamblingcommission.gov.uk/strategy/remote-gambling-and-software-technical-standards/rts-7-generation-of-random-outcomes) informed the separation of selection and animation. These are design references. All weights, awards and probabilities here belong to the BBT game.

## Milestone 1 · Server and verification

The opening reservation, action, request intent and any active state commit together. Each follow-up checks owner, round, expected step and phase. The complete series settles with a single receipt. Neither the hidden ingot order nor the vault deck goes to the client. Derive each pot from its last opening action and compare that journal position inside the next reservation to reject stale progress. Existing D1 schema and ledger protections are retained.

Local checks passed 43 Node tests and both SQLite races. A five-million-round deterministic run paid 422,323,271 credits on 440,000,000 wagered (95.98256%). It observed 2,939,567 returns, 1,202,767 net gains, 110,381 free series, 22,663 vaults and 124,671 strikes. These are simulation counts only. At this milestone the cabinet and deployment were pending. Revert the branch before release if needed. After release, preserve every journal row and complete any active series on a compatible Worker before reverting.

## Milestone 2 · Portrait display

The 19th station opens from **Play Cloverforge** or the left slot bank. The game uses original artwork, a composited forge with a live count, five independently stopped columns and effect paths for wilds, coin flights, overflow, ingots, expanded reels, rune reveals and jackpots. The canvases follow physical pixel density up to 2,160 pixels wide. The system or profile motion preference skips the sequence. Mechanical effects are optional. No additional runtime is required.

Run `node tests/build-forge.mjs` to build a disposable offline demo and `python tests/forge_browser.py` with Chromium installed to check it. **Bonus tour** resets the offline balance and selects a demonstration path. The public service excludes the demo adapter and accepts no event selector. The 43 local Node checks passed. Alpha 11 stayed live during the screen tests. No migration is required.

## Milestone 3 · Alpha 12 deployment

[Release 6f73acb](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/6f73acb9b86ef2f785a8b3b5f3fb94e6764c6006) ships 22 allowlisted static assets and the Worker together. The Worker bundle SHA-256 is `7572fc2377e6e628aa2fbee6b551860f10aee0fb3850c9444277669a093348fc`. Cloudflare version `cdd95f67` serves [the casino](https://casino.bitsbetrippin.io/) at 100%. Production settings and the existing D1 binding were checked before rollout. No migration or new database was needed.

CI passed on the release commit ([Foundation PR](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902035447), [Public player PR](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902035452), [Foundation push](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902030691), [Public player push](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902030813)). Isolated Chromium covered 35 stake and top-tier combinations, 320–2160 pixel widths, a 2160 × 3840 portrait viewport, all nine offline tour paths, motion preferences and the paid path on desktop and mobile. The practice test interrupted the opening response and recovered it. The public tests exercise normal authenticated play. [The additional regression suite](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902471525) passed all 47 Node tests, including two concurrent requests to the same pot. [Motion and isolated sign-in checks](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902471548) also passed. The offline selector cannot control a hosted result.

The preceding Alpha 11 application and assets were verified before deployment. To roll back, first pause new plays, reconcile existing rounds and finish active Cloverforge series on the compatible build. Alpha 11 does not understand their private state. Restore version `362731f7` ([source](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/464de2c24c6b77dd469cb7b11484f7e5ea1dd3bb)) with its assets, verify the release and sign-in, then resume play. Preserve all balances, actions, reservations and receipts. No database restoration or deletion.

## Milestone 4 · Hosted release evidence

[The pinned production run](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902471538) checked the actual TLS origin and release SHA with new synthetic passkeys at 1440 × 860 and 390 × 860. Each account registered once, edited its profile, signed out, checked revocation, signed back in, resumed a hand and completed every station. The test covered duplicate and conflicting requests, a lost Classic response, a Cloverforge spin at 8.80, a pot read-back, the paid meter, the balance and final logout. The hosted test did not force any rare awards. Those paths were exercised in isolated tests.

### Animation timing

| Environment | Resolution | Average callbacks per second | Longest interval (ms) |
| --- | --- | ---: | ---: |
| Isolated HTTPS, release push | 1440 × 860 | 60.0 | 16.8 |
| Isolated HTTPS, release push | 390 × 860 | 60.0 | 16.8 |
| Offline, release push | 2160 × 3840 | 34.9 / 41.8 | 316.7 / 150.0 |
| Offline, release PR | 2160 × 3840 | 30.3 / 38.0 | 300.0 / 133.3 |
| Hosted | 1440 × 860 | 60.0 | 16.8 |
| Hosted | 390 × 860 | 60.0 | 16.8 |

These are spin-loop requestAnimationFrame measurements in headless Chromium. Mobile uses touch emulation. The full portrait tests include all display elements. The first spin on a newly sized UHD display had a visible stall on the test machines. Physical 4K at a sustained 60 fps remains unverified. Check the end of the offline paytable for frame timing on a target display. The cabinet uses high-resolution resting symbols, pre-drawn strips capped at 224 pixels per moving column, and separately composited moving scenery.

The production read-back saw 2 Cloverforge reservations, 2 matching opening actions and 2 terminal receipts. The amount and pot check found zero discrepancies. All 15 database triggers remained present, the SQLite check returned ok, and the foreign key check returned zero errors. The database schema was unchanged.

[BBT Games](https://bitsbetrippin.io/games.html) → [casino](https://casino.bitsbetrippin.io/) → Games and Block Runner score advancement passed on both layouts. The website still advertises 18 stations. The floor and sign-in list 19. The website release is separate. Keep the rollback procedure above with the application version.
