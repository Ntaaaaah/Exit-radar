# ExitRadar — Can you actually sell it?

Solana long-tail bags look rich on screen and trap you on exit. ExitRadar scans a wallet with CoinGecko API, checks pool liquidity, GT Score, mint/freeze authority and 24h move for every holding, then scores **exitability** (0–100), estimates full-exit slippage, and gives a verdict: EXITABLE / TRIM IN TRANCHES / HIGH EXIT RISK — with reasons.

Built during the CoinGecko × Superteam **Long Tail** hackathon (1–15 Dec 2026). Track: Trading & Financial Markets (alt: AI Agents).

## Run
```bash
cp .env.example .env   # add COINGECKO_API_KEY (Analyst hackathon key)
npm start              # http://localhost:8787
```
No key = clearly-labelled demo data. With a key, paste any Solana wallet for a live scan.

## How CoinGecko API is used
- `GET /onchain/wallets/{address}/balances?networks=solana` — holdings, value, 24h change, pool liquidity (Analyst)
- `GET /onchain/networks/solana/tokens/{address}/info` — GT Score, mint/freeze authority, safety
- Planned before submit: wallet PnL + trades, top holders concentration, pool OHLCV exit-window chart
- Data attributed in UI: "Data by CoinGecko API". Scores/verdicts are our calculations, not CoinGecko fields.

## How Solana is used
- Solana onchain wallet/token/pool data via CoinGecko (network `solana`)
- Direct Solana JSON-RPC `getBalance` cross-check on the scanned wallet
- Paper-only: no custody, no signing, no fabricated results

## Screenshots
TODO before submit: 2–4 screenshots (demo scan, live wallet scan, high-risk card, mobile).

## Roadmap to submit (15 Dec 23:59 UTC)
1. Live Analyst key test on real wallets, fix field mapping
2. Tranche exit planner (sell schedule vs liquidity), PnL + holder concentration
3. Decision log export, shareable report link
4. Demo video ≤3 min, public GitHub, submit on Superteam Earn (human)
