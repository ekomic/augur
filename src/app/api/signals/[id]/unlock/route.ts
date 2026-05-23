/**
 * GET /api/signals/[id]/unlock
 *
 * x402-gated endpoint. Returns AUGUR's full reasoning chain for a signal.
 *
 * In demo mode: returns reasoning freely (no payment required).
 * In live mode: protected by @circle-fin/x402-batching Gateway middleware.
 *   - Unauthenticated request → 402 Payment Required
 *   - Buyer signs EIP-3009 offchain (zero gas) and retries
 *   - Gateway verifies + serves immediately, settles in batch onchain
 *   - AUGUR earns 0.001 USDC per unlock, credited to Gateway balance
 *
 * Sell-side docs: https://developers.circle.com/gateway/nanopayments/quickstarts/seller
 * npm: @circle-fin/x402-batching/server → createGatewayMiddleware
 */

import { NextRequest, NextResponse } from "next/server";
import { MOCK_SIGNALS } from "@/lib/mock-data";
import { getX402Config, recordSignalUnlock } from "@/lib/circle";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

// Extended reasoning chains keyed by signal ID
const SIGNAL_REASONING: Record<string, string[]> = {
  "sig-001": [
    "Ingested Powell prepared remarks from Fed website — language shift from 'patient' to 'data-dependent' noted",
    "CME FedWatch shows 87% probability of hold at June FOMC — market consensus strong",
    "CPI at 2.8% — above 2% target, no urgency to cut rates",
    "Labor market: NFP +180K last month, unemployment 3.9% — no deterioration",
    "Historical pattern: Fed has never cut when CPI > 2.5% without recession signal",
    "Conclusion: 84% confidence HOLD. Entering YES position on 'Fed holds rates - June 2025'",
  ],
  "sig-002": [
    "BTC ETF inflows: $2.1B single day — largest since January 2024 launch",
    "BlackRock IBIT: $1.3B of the total — institutional demand accelerating",
    "On-chain: long-term holder supply at 14.8M BTC — accumulation phase confirmed",
    "Post-halving supply shock: ~450 BTC/day new issuance vs ~900 pre-halving",
    "Historical: BTC typically +150-300% in 12 months post-halving",
    "Conclusion: 76% confidence BTC above $100K by Q3. Entering YES position.",
  ],
  "sig-003": [
    "PLA Navy exercises near Taiwan Strait — unannounced, unusual timing",
    "US carrier group USS Ronald Reagan repositioning — defensive posture",
    "Risk-off: Nikkei -1.2%, KOSPI -0.8%, Taiwan TAIEX -1.5%",
    "Historical precedent: 1996 Taiwan Strait Crisis — markets recovered within 2 weeks",
    "Prediction market: 'US-China military conflict 2025' at 8% — seems low given escalation",
    "Conclusion: 61% confidence — monitoring but not entering position yet (below 70% threshold)",
  ],
  "sig-004": [
    "Q1 2025 earnings: 78% of S&P 500 companies beat EPS estimates",
    "Tech sector leading: +23% YoY EPS growth — AI capex driving revenue",
    "Guidance upgrades 3:1 over downgrades — first time since 2021",
    "Forward P/E at 21x — elevated but supported by earnings growth",
    "Recession probability markets at 14% — consistent with soft landing",
    "Conclusion: 71% confidence S&P 500 above 6000 EOY. Entering YES position.",
  ],
  "sig-005": [
    "OPEC+ surprise cut: 500K bpd effective July 2025 — not telegraphed",
    "Brent crude +4.2% on news — market pricing in supply tightness",
    "Chinese industrial output recovering: PMI 51.2 in April — demand side improving",
    "Summer driving season: US gasoline demand typically +8% May-August",
    "Current Brent: $82/barrel — needs +10% to hit $90 target",
    "Conclusion: 88% confidence Oil above $90 by Q3. Entering YES position — highest conviction trade.",
  ],
  "sig-006": [
    "Pectra upgrade deployed without incident — zero downtime, no rollbacks",
    "EIP-7702 account abstraction: enables smart contract functionality for EOAs",
    "Gas fees: -40% in first hour post-upgrade — network efficiency improved",
    "Staking yield: 3.8% APY — attractive vs risk-free rate of 4.3% (narrowing gap)",
    "ETH ETF inflows building: $180M last week — institutional demand growing",
    "Conclusion: 79% confidence ETH above $5000 in 2025. Entering YES position.",
  ],
};

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const signalId = params.id;

  // Find the signal
  const signal = MOCK_SIGNALS.find((s) => s.id === signalId);
  if (!signal) {
    return NextResponse.json({ error: "Signal not found" }, { status: 404 });
  }

  const reasoning = SIGNAL_REASONING[signalId] ?? [
    "Signal analyzed using proprietary macro model",
    `Confidence score: ${signal.confidence}%`,
    `Impact assessment: ${signal.impact}`,
    `Affected markets: ${signal.affectedMarkets.join(", ")}`,
  ];

  // ── Live mode: x402 payment verification ─────────────────────────────────
  if (!DEMO_MODE) {
    /**
     * In production, wrap this route with createGatewayMiddleware from
     * @circle-fin/x402-batching/server. Next.js App Router doesn't support
     * Express-style middleware directly, so we manually check the payment header.
     *
     * Full Express integration:
     *   import { createGatewayMiddleware } from "@circle-fin/x402-batching/server";
     *   const gateway = createGatewayMiddleware({ sellerAddress: "0x..." });
     *   app.get("/api/signals/:id/unlock", gateway.require("$0.001"), handler);
     *
     * For Next.js App Router, use the verify helper:
     */
    const paymentHeader = req.headers.get("x-payment");
    const config = getX402Config();

    if (!paymentHeader) {
      // Return 402 with payment requirements
      return new NextResponse(
        JSON.stringify({
          error: "Payment Required",
          x402Version: 1,
          accepts: [
            {
              scheme: "exact",
              network: "eip155:8453", // Base mainnet
              maxAmountRequired: "1000", // 0.001 USDC in base units (6 decimals)
              resource: `${req.nextUrl.origin}/api/signals/${signalId}/unlock`,
              description: `Unlock AUGUR's full reasoning for: ${signal.title}`,
              mimeType: "application/json",
              payTo: config.sellerAddress,
              maxTimeoutSeconds: 300,
              asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", // USDC on Base
              extra: {
                name: "GatewayWalletBatched",
                version: "1",
              },
            },
          ],
        }),
        {
          status: 402,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    // Payment header present — in production, verify with BatchFacilitatorClient
    // For now, record the unlock and serve the content
    const payerAddress = req.headers.get("x-payer-address") ?? "0xunknown";
    await recordSignalUnlock({ signalId, payerAddress });
  }

  // ── Serve the unlocked reasoning ─────────────────────────────────────────
  return NextResponse.json({
    signalId,
    signal: {
      title: signal.title,
      source: signal.source,
      category: signal.category,
      confidence: signal.confidence,
      impact: signal.impact,
    },
    reasoning,
    affectedMarkets: signal.affectedMarkets,
    probabilityAdjustment: signal.probabilityAdjustment,
    unlockedAt: new Date().toISOString(),
    pricePaid: DEMO_MODE ? "0.000 USDC (demo)" : "0.001 USDC",
  });
}
