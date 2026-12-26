# BBT Classic 777

## Game contract

This station uses fictional bbtUSD. It has no real-money value, purchases, transfers, redemption or prizes. Three independent server draws select center stops on three circular 25-stop strips. Each neighboring symbol is part of its strip. The only selection inputs are the number of lines (1–27) and line bet (0.25–5.00 in 0.25 steps). The total is their product, at most 135.00. The Worker ignores supplied payouts, stakes and stops. It samples unsigned random words with rejection before reduction to 25. Each of the 15,625 ordered stop triples is equally likely.

The first line reads the middle row. Higher settings add paths in [order](../public/classic-math.js). At 27 every possible choice of one visible row on each reel is active. Each line pays its single best match from the left, and paid amounts add. The credit shown is the entire return, including any returned stake. Net equals paid minus the entire wager. Neighboring lines share symbols and are correlated.

| Match | Gross multiple of line bet | Outcomes per single line |
| --- | ---: | ---: |
| Three red sevens | 777 | 1 |
| Three diamonds | 300 | 8 |
| Three BBT coins | 150 | 8 |
| Three BARs | 45 | 64 |
| Three bells | 24 | 64 |
| Three cherries | 20 | 27 |
| Three plums | 18 | 64 |
| Three lemons | 15 | 125 |
| First two cherries, third different | 5 | 198 |
| First cherry, second different | 1 | 1,650 |

Run `node classic-audit.js` for the full enumeration. Each line returns 15,000 units in 15,625 spins in the complete sample space, for 96% theoretical return. This long-run mean does not predict a session. A single line returns something 14.1376% of the time and more than the stake 3.5776% of the time. For all 27 these are 69.92% and 27.8336%. Triple sevens on an active line have probability lines / 15,625. The highest possible combined return at 27 lines is 1,086 line units (5,430.00 at maximum denomination).

## Design references

- [Ainsworth Reel Hot 7s Classic](https://www.agtslots.com/us/games/reel-hot-7s-classic) documents a three-reel cabinet with 5 or 9 lines and quarter denomination support. BBT extends the idea to 27 paths.
- [Michael Shackleford's multi-line example](https://wizardofodds.com/games/slots/appendix/4/) illustrates symbol frequencies, three matches, left cherry prefixes and why multiple lines share outcomes.
- [Harrigan and Dixon, 2009, Table 1](https://epe.bac-lac.gc.ca/100/201/300/jrn_gambling_issues/html/2009/no23/issue23/pdfs/06harrigan.pdf?nodisclaimer=1#page=7) reports a range of returns and hit frequencies across versions. BBT retains the existing floor's 96% slot baseline and uses its own strips, paytable and graphics. No universal hit rate is assumed.
- [Stepper reel control](https://patents.google.com/patent/US5938529A/en) describes independently driving the reels and landing at prescribed stops. [Motor timing examples](https://patents.justia.com/patent/9165434) informed the roll speed. Display timing never changes the draw.

## Milestone 1 · Math and wallet

The new selector sends both fields in cents and line count. A single atomic reservation and receipt use the existing schema with ruleset `classic-777-v1`. Retries preserve the request key and both settings. Existing v4 browsers without either field retain their advertised original 1-credit rules until refreshed. Other games reject the extra fields. No migration or database reset is needed.

Local checks passed 36 Node tests, including all 540 settings, the exact enumeration, both request modes, insufficient funds, isolated accounts and replay conflicts. The SQLite race harness passed activation and spending contention. This checkpoint leaves the live Worker unchanged. Before deployment, reverting the changes is sufficient. After deployment, restore the preceding Worker and asset set together and retain every journal row.

## Milestone 2 · Browser cabinet

The Classic station now loads a dedicated front-facing cabinet. Its machined bezels are projected from a swept cross section. Three textured cylinder meshes render in WebGL2 with a projected-strip fallback. Both read the same strips as the Worker. The 3D lever and Spin share one locked request, while sound is optional and the profile and system motion settings are honored. The visual backdrop is original generated casino scenery. Symbols, lettering, lighting and control surfaces are drawn in code. No external runtime or CDN is required.

The local regression set still passes 36 tests. Browser acceptance covers desktop and mobile selection through 135.00 total, paytable path count, wallet and paid meters, lost-response recovery, motion sampling and the other 17 stations. Acceptance and deployment remain pending at this checkpoint. Roll back by restoring the preceding Worker and its static asset set together. No schema edits or changes to the BBT Games route are required.
## Milestone 3 · Render and input verification

Desktop and mobile passed the [isolated public browser run](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894521825) and [Foundation](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894521781) after correcting the lever clearance. A receipt-delay test visits every pair of initial and final stops on all three motors. The independent cabinet test exercises six viewport sizes, software projection, WebGL2, the lever and reduced motion. Run `node tests/build-classic.mjs` to produce a self-contained offline demonstration in dist. Its disposable credits never touch the site.

The final visual pass rounds the crown, adds a brushed deck and sequential lamp glow, and caches a shutter exposure for the high-speed part of each spin. The slow and stopped frames sample the sharp strip. Only net gains get extra lights. The WebGL path skips hidden back faces. A drag consumes the lever click even when held past the last stop. Local regression checks pass 37 tests. Production still uses Alpha Ten at this checkpoint. Restore the previous application and assets together if a post-release check fails.
## Milestone 4 · Cloudflare release

[464de2c](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/464de2c24c6b77dd469cb7b11484f7e5ea1dd3bb) passed [push Foundation](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894935641), [push Public player](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894935726), [PR Foundation](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894940660) and [PR Public player](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51894940635). Local checks passed 37 Node tests and two SQLite races. The release bundle SHA-256 is `96fe3a69e9b5ae991b25421618bb99c3619e891f6638b6e7881e146149a733c4`. The isolated WebGL2 path averaged 39.0 and 50.4 fps in the two synthetic CI runs. The default renderer averaged 49.6 and 60.0 on desktop and 60.0 on mobile. These measurements are separate from hosted verification.

The new version received 100% of the casino domain traffic. Confirmed all seven original bindings, the existing D1 instance, disabled development and preview hostnames and the release revision. The 16 allowlisted assets exclude the practice identity and offline demo. There was no migration, change to the Games link or switch to a different database. The previous Worker with its assets is available for rollback. The pinned hosted test is the remaining release check at this milestone.

## Milestone 5 · Hosted acceptance

[Open the casino](https://casino.bitsbetrippin.io/) from [BBT Games](https://bitsbetrippin.io/games.html). The live Worker from [464de2c](https://github.com/bitsbetrippin/bbt-virtual-casino/commit/464de2c24c6b77dd469cb7b11484f7e5ea1dd3bb) (version prefix `362731f7`) passed [hosted Chromium](https://github.com/bitsbetrippin/bbt-virtual-casino/actions/runs/51895283101). Two isolated accounts, one per viewport, completed registration, passkey verification, the single grant, profile edit, session revocation and replay checks. Both tested a 27-line 5.00 spin, disputed-key rejection, the combined stake, the paid and wallet meters, dropped-response recovery and all 17 other stations. Both signed out. This run wrote only ordinary fictional test activity. No accounts or ledger entries were reset.

Hosted Chromium's projected fallback averaged 57.7 fps at 1440 × 860 and 60.0 fps at 390 × 860. The longest observed frame intervals were 33.4 ms and 16.8 ms. The read-only D1 check after logout found six new Classic reservations, six matching receipts, six action and request pairs, two maximum settings and zero amount discrepancies. The integrity check passed with 15 triggers, five migration entries and no foreign-key violations. Measurements describe animation frame callbacks in headless Chromium. The phone size is an emulated viewport. Timing depends on the graphics driver, display, load and power mode.

The existing Games route was retained. To revert Classic, roll back the complete Worker plus assets to the previous Alpha Ten release, verify health and sign-in, then ask open clients to reload. Do not restore or delete D1 data. Replaying a completed Classic request through the older service may require returning to this release to see its original details. Never resubmit an uncertain spin with another key.
