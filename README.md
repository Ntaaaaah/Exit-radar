# ExitRadar — Can you actually sell it?

Solana long-tail bags look rich on screen and trap you on exit. ExitRadar scans a wallet with CoinGecko API, checks pool liquidity, GT Score, mint/freeze authority, top-10 holder concentration and 24h move for every holding, then scores **exitability** (0–100), estimates full-exit slippage, and gives a verdict: EXITABLE / TRIM IN TRANCHES / HIGH EXIT RISK — with reasons and a tranche exit plan (≤2% of pool liquidity per tranche).

Built during the CoinGecko × Superteam **Long Tail** hackathon (1–15 Dec 2026). Track: **Analytics, Data & Media**.

![ExitRadar live scan of a public Solana wallet](docs/screenshot-live.svg)

*Live scan of a public wallet: $1.49B screen value, $781M flagged high exit risk. SOL scores 82/100 EXITABLE; USD1 (23/100) and BNSOL (30/100) are HIGH EXIT RISK — huge positions against thin visible pool liquidity.*

![ExitRadar landing](docs/screenshot-landing.svg)

## Run
```bash
cp .env.example .env   # add COINGECKO_API_KEY (Analyst hackathon key)
npm start              # http://localhost:8787
```
No key = clearly-labelled demo data. With a key, paste any Solana wallet for a live scan. Reports can be exported as JSON from the UI.

## How CoinGecko API is used
- `GET /onchain/wallets/{address}/balances?networks=solana` — holdings, value, 24h change, pool liquidity (Analyst)
- `GET /onchain/networks/solana/tokens/{address}/info` — GT Score, mint/freeze authority, safety
- Top-10 holder concentration per token, dust filtering (<$1), sort by value
- Data attributed in UI: "Data by CoinGecko API". Scores, verdicts, tranche plans and slippage estimates are ExitRadar calculations, not CoinGecko fields.

## How Solana is used
- Solana onchain wallet/token/pool data via CoinGecko (network `solana`)
- Direct Solana JSON-RPC `getBalance` cross-check on the scanned wallet
- Paper-only: no custody, no signing, no fabricated results. Not financial advice.

## Tests
```bash
node --test
```
