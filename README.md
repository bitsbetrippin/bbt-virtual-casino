# BBT Virtual Casino
[BBT Games integration, account setup and release guide](docs/BBT-GAMES.md)

![Orbital floor](public/floor.webp)

**v0.2.0-alpha.11 is live.** Open [BBT Games](https://bitsbetrippin.io/games.html) and choose **Open Casino**, or visit the [orbital floor](https://casino.bitsbetrippin.io/) directly. All 18 stations use fictional bbtUSD with no purchases, transfers, cash value or prizes.

New players choose **Join / Sign in → Create a passkey**, then **Sign in with passkey** and **Create player**. Each verified profile starts with 5,000 fictional credits. Keep access to that passkey to resume a hand on another device. There is no email reset. See [public sign-in](docs/PUBLIC-PLAYER.md) and [verified release checks](docs/ALPHA10-RELEASE.md).

## Classic 777

Choose **Play Classic 777** on the floor. Choose 1–27 lines and a bet of 0.25–5.00 fictional bbtUSD per line. Check the total before using Spin or pulling the lever. **Paytable** shows the amounts, active paths and last paid lines. The profile's reduced-motion option skips the rolling sequence. Mechanical sound is opt-in. Read [the complete rules, odds and release evidence](docs/CLASSIC-777.md).

For an offline preview, run `node tests/build-classic.mjs` and open `dist/BBT-Classic-777.html`. It uses temporary credits and has no network access.

## Local preview and development

The static preview is browse-only. The local practice server uses separate credentials and data.

Run `npm start` with Python 3 installed. Open http://127.0.0.1:8000 and select a glowing marker or use the full directory. Use Node 24. Run `npm ci --ignore-scripts` then `npm test`. See [project state](PROJECT_STATE.md) for scope and next steps.

## Play the practice floor locally

With Node 24 and npm installed, extract the branch ZIP, open a terminal in the directory containing package.json and run `npm run practice`. Accept the local migrations when prompted. Open http://127.0.0.1:8787 and select a floor marker or **All 18 stations**. Use this exact address. Stop with Ctrl+C. Restart from the same folder to keep the wallet.

Play as Guest or select **Join / Sign in** to create a local profile. Save your one-time display of the private key. Each new player starts with 5,000 fictional bbtUSD. Classic 777 shows the combined line bet. Other base plays cost 1 credit. Doubling, splitting or placing a Hold’em bet adds 1 credit each. Opening any station resumes an unfinished round. Choose Floor to return to the map. No cash, transfers or prizes. Profiles are local only. No Cloudflare login needed. The first run downloads Wrangler. Do not expose the server to the network or deploy practice.toml. The regular preview remains offline.

The header offers **Resume** for an open hand or **Recover last play** for an interrupted request. Video poker holds survive a reload in the same tab. Other tabs share the current browser session but do not share unsubmitted holds.

### Automated practice checks

On Linux with Node 24, Python 3, Playwright Chromium, curl and setsid, leave port 8787 free and run `bash check-practice.sh`. This starts a temporary copy with a fresh local D1 database. The test walks all 18 stations through the desktop directory and a mobile viewport using floor markers. It also checks held cards after reload, a dropped spin response, request replay and origin rejection. Running `practice_smoke.py` directly will spend practice credits on the running instance. Use the isolated script instead.

### Practice rules

- Classic 777 uses three 25-stop strips. The five other slots retain their five-symbol exact-pair and triple schedules. Each has a 96% theoretical return.
- European and American roulette offer single numbers, color, parity, high/low, dozens, columns, splits, streets, corners and six-lines. Multi-number selections exclude zero pockets.
- Four blackjack tables support hit, stand, opening double down and one equal-rank split with a fresh one- or seven-deck shoe.
- Craps supports pass, don’t pass (bar 12) and field (double on 2 and 12). Baccarat uses an eight-deck shoe with Player, Banker and Tie.
- Texas Hold’em offers Deal for a passive opponent or Challenge for an opponent that can check, bet and fold. Raise to two credits once per street against an opening bet. No multiplayer.
- Video poker offers holds and one draw for Jacks or Better, Deuces Wild and Double Bonus Poker.

The single-player practice build is unfinished. Keep the practice database local and separate from any authenticated environment.

### Private player pilot

The staging Worker supports optional registration for Access-approved testers with a dedicated D1 binding. It ships with play disabled. See [the operator guide](docs/BBT-GAMES.md#alpha-10--access-authenticated-player-pilot) for the opt-in settings, account lifecycle, tests and rollback. No local player key is accepted by the staging service.
