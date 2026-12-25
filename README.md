# BBT Virtual Casino
BBT Casino

![Orbital floor](public/floor.webp)

**v0.2.0-alpha.4** · Explore the approved orbital floor and its 18 planned stations. The static preview is browse-only. For local play see below. Fictional bbtUSD has no cash value.

Run `npm start` with Python 3 installed. Open http://127.0.0.1:8000 and select a glowing marker or use the full directory. Run `npm test` with Node 24. See [project state](PROJECT_STATE.md) for scope and next steps.

## Play the practice floor locally

With Node 24 and npm installed, extract the branch ZIP, open a terminal in the directory containing package.json and run `npm run practice`. Accept the local migrations when prompted. Open http://127.0.0.1:8787 and select a floor marker or **All 18 stations**. Use this exact address. Stop with Ctrl+C. Restart from the same folder to keep the wallet.

This separate local entry point uses a single synthetic player shared by tabs and 5,000 fictional bbtUSD. Each round costs 1 credit. Opening any station resumes an unfinished round. Choose Floor to return to the map. No cash, accounts, transfers or prizes. No Cloudflare login needed. The first run downloads Wrangler. Do not expose the server to the network or deploy practice.toml. The regular preview remains offline.

Run `python practice_smoke.py` with Playwright and Chromium against a disposable running practice instance. This spends test credits.

### Practice rules

- Six slot themes share a five-symbol, three-reel paytable.
- European and American roulette offer single numbers, color and parity.
- Four blackjack tables support hit and stand with a fresh one- or seven-deck shoe.
- Craps supports pass line only. Baccarat uses an eight-deck shoe with Player, Banker and Tie.
- Texas Hold’em is heads-up check or fold against a checking opponent, without raises or multiplayer.
- Video poker offers holds and one draw for Jacks or Better, Deuces Wild and Double Bonus Poker.

The single-player practice build is unfinished. Keep the practice database local and separate from any authenticated environment.
