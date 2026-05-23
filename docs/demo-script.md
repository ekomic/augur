# AUGUR — 2-Minute Demo Script

## Setup (before demo)
- Open `/dashboard` in browser, let agent start streaming
- Have `/oracle` and `/analytics` ready in separate tabs

---

## Script

**[0:00 — Landing Page]**
"This is AUGUR — an autonomous AI agent that monitors macro events and executes positions on prediction markets."
- Show particle field, gold logo, live signal ticker scrolling at bottom
- Point out the live signal card cycling through real events

**[0:20 — Launch Agent]**
Click "LAUNCH AGENT" → dashboard loads
"The dashboard is split into four panels — the agent's brain on the left, live signals in the center, active positions, and portfolio on the right."

**[0:35 — Thought Log Streaming]**
"Watch the agent think in real time."
- Point to thought log streaming: [SCANNING] → [DETECTED] → [ANALYZING] → [SCORING] → [EXECUTING] → [SETTLED]
"It detected Powell's speech, analyzed 12 related markets, scored 84% confidence, and just placed 50 USDC on 'Fed holds rates' via Circle Wallet."

**[0:55 — Active Positions]**
"The position appears immediately with live P&L. Click any row to see the full reasoning chain."
- Click a position row to expand reasoning

**[1:10 — Oracle Page]**
Navigate to `/oracle`
"This is the public Oracle — no login required. AUGUR's top 5 highest-conviction predictions, shareable to Twitter with one click."
- Show confidence arcs, market odds vs AUGUR entry price
- Click Share button

**[1:30 — Analytics]**
Navigate to `/analytics`
"73% win rate across 41 trades. Cumulative P&L up 12.4%. The scatter plot shows confidence scores are well-calibrated — high confidence trades outperform."

**[1:50 — Close]**
"AUGUR runs continuously — every 15 minutes it ingests 847 macro signals, reasons with Claude, and settles positions in USDC via Circle CCTP across Ethereum, Base, Arbitrum, and Arc."
