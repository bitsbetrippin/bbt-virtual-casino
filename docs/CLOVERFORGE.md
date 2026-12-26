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

Local checks passed 43 Node tests and both SQLite races. A five-million-round deterministic run paid 422,323,271 credits on 440,000,000 wagered (95.98256%). It observed 2,939,567 returns, 1,202,767 net gains, 110,381 free series, 22,663 vaults and 124,671 strikes. These are simulation counts only. The cabinet and deployment are pending. Revert the branch before release if needed. After release, preserve every journal row and complete any active series on a compatible Worker before reverting.
## Milestone 2 · Portrait display

The 19th station opens from **Play Cloverforge** or the left slot bank. The game uses original artwork, a composited forge with a live count, five independently stopped columns and effect paths for wilds, coin flights, overflow, ingots, expanded reels, rune reveals and jackpots. The canvases follow physical pixel density up to 2,160 pixels wide. The system or profile motion preference skips the sequence. Mechanical effects are optional. No additional runtime is required.

Run `node tests/build-forge.mjs` to build a disposable offline demo and `python tests/forge_browser.py` with Chromium installed to check it. **Bonus tour** resets the offline balance and selects a demonstration path. The public service excludes the demo adapter and accepts no event selector. The 43 local Node checks passed. Screen and hosted checks are pending. Keep Alpha 11 live until the new checks pass. No migration is required.
