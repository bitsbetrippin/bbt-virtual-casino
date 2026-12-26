# BBT Video Poker

Review build stacked on Alpha 13. Open either Video poker floor pin or choose Jacks or Better, Deuces Wild or Double Bonus Poker in the directory. The cabinet also switches games between hands.

## Play

Choose a coin denomination from 0.01 to 5.00 fictional bbtUSD and one to five credits. Tap a column to set a bet, Bet One to cycle or Bet Max for five. Deal spends 0.01 to 25.00. Tap any of five cards or use keys 1–5 to hold them. Draw replaces every unheld card once from the remaining deck. Space deals or draws when the play area has focus. The sound control mutes the card, key and coin synthesizer.

The illuminated column shows total returns. Toggle Credits to view bbtUSD. A natural royal at five credits returns 4,000 credits. The original three schedules remain in effect for one through four credits. Wild royals stay at 25 per credit. No additional kicker awards are introduced. No purchases, transfers or cash value.

## Integration and recovery

Production code keeps the deck and stake in the existing server round. Only the deal reserves credits. The draw accepts the hold mask and round identity, then closes the reservation once. A reload restores an open hand, and holds are local to the player and round in that tab. Older deals with no coin fields keep their one-credit 1.00 wager. Practice preview uses a disposable in-memory balance and has no connection to public accounts.

No migrations. Keep Alpha 13 serving production until review. Before a future rollback, disable new poker deals and let open variable-stake hands settle on a compatible Worker. Restore application and public assets together without changing D1.

## Verification

Run Node tests including production/poker.test.js. Cases exercise the three schedules, every denomination and credit level, 32 masks, duplicate draws, stale or malformed requests, account boundaries, payout agreement and legacy recovery. Practice and public browser runs choose five quarter credits, switch the payout display, hold two cards, reload and draw at both widths. Check the pull request for run results.

## Alpha 14 candidate
The reviewed cabinet is unchanged from e1b0232. The release test checks each displayed balance before and after reserving five 0.25 credits, reloads the two holds, checks the returned amount, and replays the same draw. All accounts are isolated test accounts. Alpha 13 Worker 91a66c4a remains the rollback target after variable-bet hands drain. No schema changes.

## Production activation
On December 26, 2026, Worker 535859a7 received 100% of traffic on casino.bitsbetrippin.io. Health reported Alpha 14 and build 162d2f1 with public passkeys enabled. The Worker digest matched the [public browser build](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/52006685501). All 54 Node tests, disposable practice, staging and six isolated browser wallet cases passed before activation. No changes to the existing D1 database schema or grant logic. Use the Alpha 13 rollback procedure above. Hosted browser results are tracked on PR #15.
