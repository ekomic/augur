# AUGUR

> The Market Speaks. AUGUR Listens First.

Autonomous AI-powered Prediction Market Intelligence Agent. Monitors macro events, forms probabilistic views, and executes positions on prediction markets with stablecoin-native settlement via Circle USDC.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TailwindCSS, Recharts |
| AI Agent | Anthropic Claude (`claude-sonnet-4-20250514`) with tool use |
| Streaming | Server-Sent Events (SSE) — real-time agent thought log |
| Payments | Circle Wallets SDK, Circle CCTP, Circle Nanopayments |
| Markets | Polymarket API |
| Data | CoinGecko, NewsAPI / Perplexity Sonar |
| Blockchain | Arc L1 (on-chain decision logging), USDC settlement |

## Pages

| Route | Description |
|---|---|
| `/` | Landing — particle field, live signal ticker, CTA |
| `/dashboard` | Command center — 4-panel agent brain, signals, positions, portfolio |
| `/signals` | Macro intelligence feed with filters |
| `/oracle` | Public predictions — shareable cards, no login required |
| `/analytics` | Trade history, P&L charts, win rate, confidence scatter |
| `/configure` | Agent config — risk, position size, execution mode |

## Quick Start

```bash
git clone https://github.com/ArcFlow-Finance/Augur
cd Augur
npm install
cp .env.example .env.local
# NEXT_PUBLIC_DEMO_MODE=true is the default — no API keys needed
npm run dev
```

## Demo Mode

`NEXT_PUBLIC_DEMO_MODE=true` (default) runs the full app with mock data. The agent loop simulates real-time reasoning with typewriter streaming. No API keys required.

Set to `false` and populate `.env.local` to enable live APIs.

## Agent Loop

```
SCANNING  → ingest 847+ macro signals
DETECTED  → flag high-relevance events
ANALYZING → Claude tool use: web_search, get_market_odds, evaluate_signal
SCORING   → confidence score 0–100
DECIDING  → BUY / SELL / HOLD / SKIP
EXECUTING → Polymarket position + Circle USDC settlement
SETTLED   → CCTP confirmation, on-chain log to Arc
```

Streams to `/dashboard` in real time via SSE at `/api/agent/stream`.

## Circle Integration

- **Wallets SDK** — programmable agent wallet on Base, funded with USDC
- **CCTP** — cross-chain settlement (Ethereum / Base / Arbitrum / Arc)
- **Nanopayments** — 0.001 USDC to unlock AUGUR's reasoning on any prediction

## Demo Script (2 min)

1. `/` — particle field, gold logo, live ticker
2. Click **LAUNCH AGENT** → `/dashboard`
3. Watch thought log stream: `[SCANNING]` → `[DETECTED]` → `[EXECUTING]` → `[SETTLED]`
4. Position appears live in Active Positions with P&L
5. `/oracle` — public prediction cards with share buttons
6. `/analytics` — P&L chart, win rate by category, confidence scatter

## Deployment

```bash
vercel deploy
```

See `.env.example` for all required environment variables.
