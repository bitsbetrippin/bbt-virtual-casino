# BBT Virtual Casino
BBT Casino

![Orbital floor](public/floor.webp)

**v0.2.0-alpha.3** · Explore the approved orbital floor and its 18 planned stations. The static preview is browse-only. For local play see below. Fictional bbtUSD has no cash value.

Run `npm start` with Python 3 installed. Open http://127.0.0.1:8000 and select a glowing marker or use the full directory. Run `npm test` with Node 24. See [project state](PROJECT_STATE.md) for scope and next steps.

## Play Classic 777 locally

With Node 24 and npm installed, extract the branch ZIP, open a terminal in the directory containing package.json and run `npm run practice`. Accept the local migrations when prompted. Open http://127.0.0.1:8787 and choose **Play Classic 777**. Use this exact address. Stop with Ctrl+C. Restart from the same folder to keep the wallet.

This separate local entry point uses a single synthetic player shared by tabs and 5,000 fictional bbtUSD. Each spin costs 1 credit. No cash, accounts, transfers or prizes. No Cloudflare login needed. The first run downloads Wrangler. Do not expose the server to the network or deploy practice.toml. The regular preview remains offline.

Run `python practice_smoke.py` with Playwright and Chromium against a disposable running practice instance. This spends test credits.
