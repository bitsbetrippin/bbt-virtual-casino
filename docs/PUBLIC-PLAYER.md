# Public player

## Current release

[Alpha 12](CLOVERFORGE.md) adds Cloverforge to the same passkey account and wallet. A player can leave and return to a free series or a partially opened vault. The existing starting grant and session rules still apply. [Hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51902471538) checked all 19 stations in desktop and mobile layouts.

## First production deployment

The release is built from d8afb86. Both public-player builds produced the
same Worker digest. The Foundation push and pull request jobs also passed.
The public hostname is https://casino.bitsbetrippin.io/. The Worker is
bound to the existing isolated database. The public hostname is the sole
entry point. Preview and workers.dev access are off. No credentials are
included in the build, website link or test suite.

## Sign-in

Use **Join / Sign in** and **Create a passkey**. Then choose **Sign in
with passkey** to prove possession before creating your player. Use a
current passkey-capable browser and a synced passkey if you plan to switch
devices. There is no email recovery. The passkey identifies the player,
not the display name. A new credential creates a separate account. No
purchases, cash, transfers or prizes.

The server requires user verification, a matching origin and RP ID, and a
one-use three-minute browser challenge. It issues a Secure, host-only,
HttpOnly cookie for eight hours after sign-in. Sign-out revokes that
session. Neither the session nor a credential private key is stored in
browser app storage. Session references in D1 are digests. Profile edits
and game actions require same-origin requests. Auth and gameplay limits
are distinct. Grant eligibility is per verified account, not per human.
Unused, unconfirmed registrations age out after one day on the next login
flow. The server derives the wallet from the authenticated identity. A stale player header
is rejected. The server checks replay payloads before returning receipts.

## Test and rollback

Run `npm ci --ignore-scripts`, `npm ci --prefix production --ignore-scripts`,
`node --test` and `python3 race.py` with Node 24. The Public player workflow
runs a full Chromium test over isolated localhost HTTPS and SQLite. The
separate hosted verification uses the deployed revision, normal
certificate validation, new synthetic passkeys and real D1 records. It
will not run on a pull request or a normal push. Never delete ledger
rows or log test session cookies. [Alpha 11 hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51895283101)
passed and the website card is live. See the [integration guide](BBT-GAMES.md).

To stop writes set the private public-play flag to false on the same
compatible release and verify health reports play disabled. Keep the
database binding and ledger intact. Withdraw the Games card.
Do not expose practice or staging, reset storage or restore a pre-play
snapshot over later activity. Reconcile hands before enabling play.
