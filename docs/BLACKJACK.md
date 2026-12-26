# BBT Blackjack · Alpha 15

On the floor choose Seven decks 01, 02 or 03, or Single deck. Each signed-in player controls up to five betting spots with one existing wallet. All amounts are fictional bbtUSD with no cash value, purchases, transfers or prizes. Bet 5–2,000 per hand including doubles. Rebet repeats the opening wagers. A split adds an equal stake, up to five hands per spot. Split aces take one card each. Naturals pay 3 to 2, insurance pays 2 to 1 and the dealer stands on soft 17.

The server chooses cards without replacement. Seven-deck tables each keep separate history per player through a 75% cut. Single deck starts fresh every round. Exhausting a shoe without any prior discards voids play and returns every stake. Blind hides split and double cards until peek or settlement, with doubles staying down until settlement. The server stores private round state separately from recoverable public responses.

The original reservation covers all opening bets. Each additional stake gets a separate reservation. Settlement writes all receipts in one batch with the action and removes the active hand. A retry uses the original intent and key. Returning to Floor and resuming restores committed play. Existing Alpha 14 hands retain their old controls. No D1 migration or new grant.

## Validation and rollback

Local Node tests passed for limits, natural payouts, insurance, redaction, 25 doubled hands, cut card, isolation, concurrent retries and balance reconciliation. Chromium exercised all four stations at 1440 and 390 pixels with two seats and hand restoration. Run node --test and bash check-practice.sh on disposable databases. The public workflow exercises the bundled Worker with virtual passkeys. Production verification is a separate pinned run.

Before rollback, pause new table deals and drain blackjack-v2 hands with a compatible Worker. Verify no active v2 hands remain. Restore Alpha 14 Worker 535859a7 with its paired assets and settings. Retain the journal and D1 database. Verify health and sign-in before reopening. Never replay reservations manually.
