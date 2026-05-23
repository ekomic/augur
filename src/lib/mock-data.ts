// Mock data for DEMO MODE — used when real APIs are unavailable

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || true;

export interface MacroSignal {
  id: string;
  title: string;
  source: string;
  category: "monetary" | "geopolitical" | "crypto" | "equities" | "commodities";
  timestamp: string;
  summary: string;
  confidence: number;
  impact: "bullish" | "bearish" | "neutral";
  affectedMarkets: string[];
  probabilityAdjustment: number;
}

export interface Position {
  id: string;
  market: string;
  entryPrice: number;
  currentOdds: number;
  pnl: number;
  pnlPct: number;
  conviction: number;
  status: "open" | "pending" | "closed";
  reasoning: string;
  entryTime: string;
  size: number;
  chain: "ethereum" | "base" | "arbitrum" | "arc";
}

export interface AgentThought {
  id: string;
  phase: "SCANNING" | "DETECTED" | "ANALYZING" | "SCORING" | "DECIDING" | "EXECUTING" | "SETTLED" | "IDLE";
  message: string;
  timestamp: string;
  confidence?: number;
}

export interface Trade {
  id: string;
  market: string;
  outcome: string;
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  pnlPct: number;
  confidence: number;
  actualOutcome: boolean;
  category: string;
  entryTime: string;
  exitTime: string;
  txHash: string;
  chain: string;
}

export const MOCK_SIGNALS: MacroSignal[] = [
  {
    id: "sig-001",
    title: "Fed Chair Powell signals rate hold at June FOMC meeting",
    source: "Reuters",
    category: "monetary",
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    summary: "Federal Reserve Chair Jerome Powell indicated in prepared remarks that the committee sees no urgency to adjust rates given persistent inflation above target. Markets pricing 87% probability of hold.",
    confidence: 84,
    impact: "bearish",
    affectedMarkets: ["Fed holds rates - June 2025", "US 10Y yield above 4.5% EOY"],
    probabilityAdjustment: +12,
  },
  {
    id: "sig-002",
    title: "Bitcoin ETF inflows hit $2.1B in single day — institutional accumulation",
    source: "Bloomberg",
    category: "crypto",
    timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    summary: "Spot Bitcoin ETFs recorded their largest single-day inflow since January, led by BlackRock's IBIT with $1.3B. On-chain data confirms long-term holder accumulation at current levels.",
    confidence: 76,
    impact: "bullish",
    affectedMarkets: ["BTC above $100K by Q3 2025", "Crypto market cap above $4T in 2025"],
    probabilityAdjustment: +8,
  },
  {
    id: "sig-003",
    title: "Escalating tensions in South China Sea — Taiwan Strait naval exercises",
    source: "AP News",
    category: "geopolitical",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    summary: "China's PLA Navy conducted unannounced exercises near Taiwan Strait, prompting US carrier group repositioning. Risk-off sentiment spreading across Asian equity markets.",
    confidence: 61,
    impact: "bearish",
    affectedMarkets: ["US-China military conflict in 2025", "Taiwan independence declaration 2025"],
    probabilityAdjustment: +5,
  },
  {
    id: "sig-004",
    title: "S&P 500 earnings season beats: 78% of companies above estimates",
    source: "FactSet",
    category: "equities",
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    summary: "Q1 2025 earnings season showing broad-based beats with tech sector leading at +23% YoY EPS growth. Guidance upgrades outnumber downgrades 3:1 for first time since 2021.",
    confidence: 71,
    impact: "bullish",
    affectedMarkets: ["S&P 500 above 6000 by EOY 2025", "US recession in 2025"],
    probabilityAdjustment: +9,
  },
  {
    id: "sig-005",
    title: "OPEC+ surprise production cut of 500K barrels/day announced",
    source: "OPEC Press",
    category: "commodities",
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    summary: "OPEC+ coalition agreed to additional voluntary cuts effective July 2025, citing demand uncertainty from slowing Chinese industrial output. Brent crude spiked 4.2% on the news.",
    confidence: 88,
    impact: "bullish",
    affectedMarkets: ["Oil above $90/barrel by Q3 2025", "US inflation above 3% in 2025"],
    probabilityAdjustment: +14,
  },
  {
    id: "sig-006",
    title: "Ethereum Pectra upgrade successfully deployed on mainnet",
    source: "Ethereum Foundation",
    category: "crypto",
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    summary: "Ethereum's Pectra upgrade went live without incident, introducing EIP-7702 account abstraction and validator improvements. Gas fees dropped 40% in first hour post-upgrade.",
    confidence: 79,
    impact: "bullish",
    affectedMarkets: ["ETH above $5000 in 2025", "ETH flips BTC market cap in 2025"],
    probabilityAdjustment: +11,
  },
];

export const MOCK_POSITIONS: Position[] = [
  {
    id: "pos-001",
    market: "Fed holds rates - June 2025",
    entryPrice: 0.72,
    currentOdds: 0.84,
    pnl: 60,
    pnlPct: 16.7,
    conviction: 84,
    status: "open",
    reasoning: "Powell's prepared remarks + CME FedWatch data strongly suggest hold. Inflation still above 2.8% target. No labor market deterioration to justify cut.",
    entryTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    size: 360,
    chain: "base",
  },
  {
    id: "pos-002",
    market: "BTC above $100K by Q3 2025",
    entryPrice: 0.41,
    currentOdds: 0.49,
    pnl: 39,
    pnlPct: 19.5,
    conviction: 76,
    status: "open",
    reasoning: "ETF inflows accelerating. Halving supply shock still propagating. Institutional demand from pension funds entering. Historical Q3 seasonality positive.",
    entryTime: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    size: 200,
    chain: "ethereum",
  },
  {
    id: "pos-003",
    market: "US recession in 2025",
    entryPrice: 0.18,
    currentOdds: 0.14,
    pnl: -20,
    pnlPct: -22.2,
    conviction: 62,
    status: "open",
    reasoning: "Shorting recession probability. Strong earnings, resilient labor market, consumer spending holding. Fed has room to cut if needed.",
    entryTime: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    size: 90,
    chain: "arbitrum",
  },
  {
    id: "pos-004",
    market: "Oil above $90/barrel by Q3 2025",
    entryPrice: 0.33,
    currentOdds: 0.47,
    pnl: 42,
    pnlPct: 42.4,
    conviction: 88,
    status: "open",
    reasoning: "OPEC+ surprise cut removes 500K bpd from market. Demand recovery in China accelerating. Summer driving season demand spike incoming.",
    entryTime: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    size: 100,
    chain: "base",
  },
  {
    id: "pos-005",
    market: "ETH above $5000 in 2025",
    entryPrice: 0.28,
    currentOdds: 0.39,
    pnl: 55,
    pnlPct: 39.3,
    conviction: 79,
    status: "open",
    reasoning: "Pectra upgrade successful. EIP-7702 unlocks new use cases. Staking yield attractive vs. risk-free rate. Institutional ETF demand building.",
    entryTime: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    size: 140,
    chain: "ethereum",
  },
];

export const MOCK_AGENT_THOUGHTS: AgentThought[] = [
  { id: "t-001", phase: "SCANNING", message: "Monitoring 847 macro signals across 6 data sources...", timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString() },
  { id: "t-002", phase: "DETECTED", message: "DETECTED: Fed Chair Powell speech scheduled in 4 hours — high relevance signal", timestamp: new Date(Date.now() - 1000 * 60 * 1.8).toISOString(), confidence: 84 },
  { id: "t-003", phase: "ANALYZING", message: "Reviewing 12 related prediction markets on Polymarket...", timestamp: new Date(Date.now() - 1000 * 60 * 1.5).toISOString() },
  { id: "t-004", phase: "ANALYZING", message: "Cross-referencing CME FedWatch: 87% probability of hold priced in", timestamp: new Date(Date.now() - 1000 * 60 * 1.2).toISOString() },
  { id: "t-005", phase: "SCORING", message: "Confidence: 84% — Rate HOLD more likely than CUT given CPI at 2.8%", timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString(), confidence: 84 },
  { id: "t-006", phase: "DECIDING", message: "Decision: ENTER LONG on 'Fed holds rates - June 2025' at 0.72 odds", timestamp: new Date(Date.now() - 1000 * 60 * 0.8).toISOString() },
  { id: "t-007", phase: "EXECUTING", message: "Placing 50 USDC position via Polymarket API...", timestamp: new Date(Date.now() - 1000 * 60 * 0.5).toISOString() },
  { id: "t-008", phase: "SETTLED", message: "SETTLED: 50 USDC via Circle Wallet. CCTP confirmed on Base. TxHash: 0x7f3a...d291", timestamp: new Date(Date.now() - 1000 * 60 * 0.2).toISOString() },
  { id: "t-009", phase: "SCANNING", message: "Scanning OPEC+ announcement impact on energy prediction markets...", timestamp: new Date(Date.now() - 1000 * 30).toISOString() },
];

export const MOCK_PORTFOLIO = {
  totalValue: 2847.50,
  availableUsdc: 1247.50,
  invested: 1600.00,
  totalPnl: 176.00,
  totalPnlPct: 12.4,
  winRate: 73.2,
  totalTrades: 41,
  avgConfidence: 78.4,
  equityCurve: [
    { date: "May 7", value: 2400 },
    { date: "May 8", value: 2520 },
    { date: "May 9", value: 2480 },
    { date: "May 10", value: 2610 },
    { date: "May 11", value: 2590 },
    { date: "May 12", value: 2720 },
    { date: "May 13", value: 2847 },
  ],
  recentSettlements: [
    { id: "s-001", amount: 50, chain: "base", status: "confirmed", time: "2m ago", txHash: "0x7f3a...d291" },
    { id: "s-002", amount: 100, chain: "ethereum", status: "confirmed", time: "2h ago", txHash: "0x4b2c...f819" },
    { id: "s-003", amount: 140, chain: "ethereum", status: "confirmed", time: "3h ago", txHash: "0x9e1d...a047" },
  ],
};

export const MOCK_TRADE_HISTORY: Trade[] = [
  { id: "tr-001", market: "BTC above $80K in April 2025", outcome: "YES", entryPrice: 0.62, exitPrice: 0.91, size: 100, pnl: 29, pnlPct: 46.8, confidence: 81, actualOutcome: true, category: "crypto", entryTime: "2025-04-10T09:00:00Z", exitTime: "2025-04-28T18:00:00Z", txHash: "0x1a2b...3c4d", chain: "base" },
  { id: "tr-002", market: "US CPI above 3% in March 2025", outcome: "NO", entryPrice: 0.35, exitPrice: 0.08, size: 80, pnl: 21.6, pnlPct: 77.1, confidence: 74, actualOutcome: false, category: "monetary", entryTime: "2025-03-05T14:00:00Z", exitTime: "2025-03-12T16:00:00Z", txHash: "0x5e6f...7g8h", chain: "ethereum" },
  { id: "tr-003", market: "Trump signs crypto executive order in Q1", outcome: "YES", entryPrice: 0.55, exitPrice: 0.95, size: 150, pnl: 60, pnlPct: 72.7, confidence: 88, actualOutcome: true, category: "geopolitical", entryTime: "2025-01-15T10:00:00Z", exitTime: "2025-01-23T12:00:00Z", txHash: "0x9i0j...1k2l", chain: "arbitrum" },
  { id: "tr-004", market: "ETH above $4000 by March 2025", outcome: "YES", entryPrice: 0.44, exitPrice: 0.21, size: 120, pnl: -27.6, pnlPct: -52.3, confidence: 65, actualOutcome: false, category: "crypto", entryTime: "2025-02-20T08:00:00Z", exitTime: "2025-03-31T20:00:00Z", txHash: "0x3m4n...5o6p", chain: "base" },
  { id: "tr-005", market: "Fed cuts rates in March 2025", outcome: "NO", entryPrice: 0.28, exitPrice: 0.06, size: 200, pnl: 44, pnlPct: 78.6, confidence: 82, actualOutcome: false, category: "monetary", entryTime: "2025-02-01T11:00:00Z", exitTime: "2025-03-19T15:00:00Z", txHash: "0x7q8r...9s0t", chain: "ethereum" },
  { id: "tr-006", market: "Nvidia market cap above $4T in 2025", outcome: "YES", entryPrice: 0.38, exitPrice: 0.67, size: 90, pnl: 26.1, pnlPct: 76.3, confidence: 77, actualOutcome: true, category: "equities", entryTime: "2025-03-10T09:30:00Z", exitTime: "2025-04-15T16:00:00Z", txHash: "0x1u2v...3w4x", chain: "base" },
  { id: "tr-007", market: "Oil below $70/barrel in Q1 2025", outcome: "NO", entryPrice: 0.42, exitPrice: 0.15, size: 60, pnl: 16.2, pnlPct: 64.3, confidence: 69, actualOutcome: false, category: "commodities", entryTime: "2025-01-20T13:00:00Z", exitTime: "2025-02-28T17:00:00Z", txHash: "0x5y6z...7a8b", chain: "arbitrum" },
  { id: "tr-008", market: "Solana above $300 in Q1 2025", outcome: "YES", entryPrice: 0.51, exitPrice: 0.29, size: 75, pnl: -16.5, pnlPct: -43.1, confidence: 58, actualOutcome: false, category: "crypto", entryTime: "2025-01-05T10:00:00Z", exitTime: "2025-03-31T20:00:00Z", txHash: "0x9c0d...1e2f", chain: "base" },
];

export const MOCK_ORACLE_PREDICTIONS = [
  {
    id: "oracle-001",
    market: "Fed holds rates - June 2025",
    predictedOutcome: "YES — Rate Hold",
    confidence: 84,
    timeHorizon: "June 18, 2025",
    reasoning: "Persistent inflation at 2.8%, strong labor market, and Powell's recent hawkish tone all point to a hold. No data justifies a cut at this meeting.",
    currentOdds: 0.84,
    augurEntry: 0.72,
    category: "monetary",
    followers: 1247,
  },
  {
    id: "oracle-002",
    market: "BTC above $100K by Q3 2025",
    predictedOutcome: "YES — Above $100K",
    confidence: 76,
    timeHorizon: "September 30, 2025",
    reasoning: "ETF inflows accelerating post-halving. Institutional demand from pension funds. Historical Q3 seasonality positive. Supply shock still propagating.",
    currentOdds: 0.49,
    augurEntry: 0.41,
    category: "crypto",
    followers: 3891,
  },
  {
    id: "oracle-003",
    market: "Oil above $90/barrel by Q3 2025",
    predictedOutcome: "YES — Above $90",
    confidence: 88,
    timeHorizon: "September 30, 2025",
    reasoning: "OPEC+ surprise 500K bpd cut removes significant supply. Chinese demand recovery accelerating. Summer driving season demand spike. Geopolitical risk premium rising.",
    currentOdds: 0.47,
    augurEntry: 0.33,
    category: "commodities",
    followers: 892,
  },
  {
    id: "oracle-004",
    market: "ETH above $5000 in 2025",
    predictedOutcome: "YES — Above $5000",
    confidence: 79,
    timeHorizon: "December 31, 2025",
    reasoning: "Pectra upgrade successful. EIP-7702 unlocks account abstraction. Staking yield attractive. Institutional ETF demand building. Deflationary supply dynamics.",
    currentOdds: 0.39,
    augurEntry: 0.28,
    category: "crypto",
    followers: 2156,
  },
  {
    id: "oracle-005",
    market: "US recession in 2025",
    predictedOutcome: "NO — No Recession",
    confidence: 62,
    timeHorizon: "December 31, 2025",
    reasoning: "Strong earnings season, resilient labor market, consumer spending holding. Fed has room to cut if needed. Soft landing scenario remains base case.",
    currentOdds: 0.14,
    augurEntry: 0.18,
    category: "equities",
    followers: 1634,
  },
];

export const TICKER_EVENTS = [
  "⚡ DETECTED: Powell speech in 4h — 84% confidence HOLD",
  "📊 ANALYZING: 12 Polymarket markets affected by OPEC+ cut",
  "✅ SETTLED: 50 USDC via Circle CCTP on Base",
  "🔍 SCANNING: 847 macro signals monitored",
  "📈 POSITION: Fed holds rates +16.7% P&L",
  "⚡ DETECTED: BTC ETF inflows $2.1B — bullish signal",
  "🎯 CONVICTION: Oil above $90 — 88% confidence",
  "📡 MONITORING: Taiwan Strait naval exercises — geopolitical risk",
  "✅ SETTLED: 100 USDC via Circle CCTP on Ethereum",
  "📊 WIN RATE: 73.2% across 41 trades",
];
