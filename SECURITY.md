# Public source and private operations

Never publish secrets, customer data, database exports, unrevealed game state or infrastructure inventories. Use scoped GitHub environment secrets for deployment and Worker secrets for runtime. Keep preview, staging and production isolated. Revoke leaked keys immediately and notify the owner privately. Keep sensitive details out of issues.

bbtUSD has no monetary value. No purchases, withdrawals, transfers or real prizes.

## Practice accounts

Keep practice.toml and its synthetic identity flow on loopback. Treat player keys as credentials. Never include them in screenshots, bug reports, CI output or URLs. Never commit local database files, cookies, private environment files or production bindings. The browser-facing directory is public/ only. Review [the release boundary](docs/BBT-GAMES.md) before hosting.
