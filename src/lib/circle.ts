/**
 * Circle integration layer
 *
 * Products used:
 * 1. Developer-Controlled Wallets — agent treasury wallet (you hold keys)
 * 2. Circle Gateway — unified USDC balance across chains, instant (<500ms) transfers
 * 3. CCTP V2 — cross-chain USDC settlement for Polymarket positions
 * 4. x402 + Gateway Nanopayments (sell side) — charge 0.001 USDC per signal unlock
 *    via @circle-fin/x402-batching createGatewayMiddleware
 *
 * In demo mode all calls return mock responses.
 * Set NEXT_PUBLIC_DEMO_MODE=false and populate .env.local to use live APIs.
 */

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
const CIRCLE_API_BASE = "https://api.circle.com/v1";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CircleWallet {
  id: string;
  address: string;
  blockchain: string;
  balances: { currency: string; amount: string }[];
}

export interface GatewayBalance {
  usdc: number;
  chain: string;
  updatedAt: string;
}

export interface CCTPTransfer {
  id: string;
  sourceChain: string;
  destinationChain: string;
  amount: string;
  currency: "USDC";
  status: "pending" | "confirmed" | "failed";
  txHash: string;
  timestamp: string;
}

export interface SignalUnlockPayment {
  signalId: string;
  amount: string;
  currency: "USDC";
  payerAddress: string;
  status: "pending" | "settled";
  timestamp: string;
}

// ── 1. Developer-Controlled Wallets ──────────────────────────────────────────

/**
 * Creates the AUGUR agent wallet (developer-controlled — AUGUR holds keys).
 * Quickstart: https://developers.circle.com/wallets/dev-controlled/create-your-first-wallet
 */
export async function createAgentWallet(): Promise<CircleWallet> {
  if (DEMO_MODE) {
    return {
      id: "wallet-augur-demo-001",
      address: "0x7f3a4b2c9e1d8f5a3c7b0e4d2a6f9c1b8e5d3a7",
      blockchain: "BASE",
      balances: [{ currency: "USDC", amount: "2847.50" }],
    };
  }

  const res = await fetch(`${CIRCLE_API_BASE}/developer/wallets`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CIRCLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      idempotencyKey: `augur-agent-wallet-${Date.now()}`,
      accountType: "EOA",
      blockchains: ["BASE", "ETH-SEPOLIA", "ARB-SEPOLIA"],
      walletSetId: process.env.CIRCLE_WALLET_SET_ID,
    }),
  });

  if (!res.ok) throw new Error(`Circle wallet creation failed: ${res.statusText}`);
  const data = await res.json();
  return data.data.wallets[0];
}

// ── 2. Circle Gateway — Unified Balance ──────────────────────────────────────

/**
 * Returns the agent's unified USDC balance via Circle Gateway.
 * Gateway abstracts which chain funds are on — instant access anywhere.
 * Overview: https://developers.circle.com/gateway.md
 * npm: @circle-fin/unified-balance-kit
 */
export async function getGatewayBalance(walletAddress: string): Promise<GatewayBalance> {
  if (DEMO_MODE) {
    return { usdc: 2847.5, chain: "BASE", updatedAt: new Date().toISOString() };
  }

  const res = await fetch(
    `${CIRCLE_API_BASE}/w3s/gateway/wallets/${walletAddress}/balances`,
    { headers: { Authorization: `Bearer ${process.env.CIRCLE_API_KEY}` } }
  );

  if (!res.ok) throw new Error(`Gateway balance fetch failed: ${res.statusText}`);
  const data = await res.json();
  const usdc = data.data?.tokenBalances?.find(
    (b: { token: { symbol: string }; amount: string }) => b.token.symbol === "USDC"
  );
  return {
    usdc: parseFloat(usdc?.amount ?? "0"),
    chain: data.data?.blockchain ?? "BASE",
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Transfers USDC via Gateway unified balance — instant (<500ms).
 * Use this for same-chain or when speed matters over cross-chain routing.
 */
export async function gatewayTransfer(params: {
  fromAddress: string;
  toAddress: string;
  amount: number;
  destinationChain: string;
}): Promise<{ transferId: string; status: string }> {
  if (DEMO_MODE) {
    return { transferId: `gw-${Date.now()}`, status: "confirmed" };
  }

  const res = await fetch(`${CIRCLE_API_BASE}/w3s/gateway/transfers`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CIRCLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      idempotencyKey: `gw-transfer-${Date.now()}`,
      source: { address: params.fromAddress },
      destination: { address: params.toAddress, blockchain: params.destinationChain },
      amount: { amount: String(params.amount), currency: "USD" },
    }),
  });

  if (!res.ok) throw new Error(`Gateway transfer failed: ${res.statusText}`);
  const data = await res.json();
  return { transferId: data.data.id, status: data.data.status };
}

// ── 3. CCTP V2 — Cross-Chain Settlement ──────────────────────────────────────

/**
 * CCTP V2 cross-chain USDC transfer.
 * Used when Polymarket requires settlement on a different chain than the agent wallet.
 * Always V2 — V1 is legacy.
 * Quickstart: https://developers.circle.com/cctp/quickstarts/transfer-usdc-ethereum-to-arc
 */
export async function initiateCCTPTransfer(params: {
  sourceChain: string;
  destinationChain: string;
  amount: number;
  recipientAddress: string;
}): Promise<CCTPTransfer> {
  if (DEMO_MODE) {
    return {
      id: `cctp-${Date.now()}`,
      sourceChain: params.sourceChain,
      destinationChain: params.destinationChain,
      amount: String(params.amount),
      currency: "USDC",
      status: "confirmed",
      txHash: `0x${Math.random().toString(16).slice(2, 18)}`,
      timestamp: new Date().toISOString(),
    };
  }

  const res = await fetch(`${CIRCLE_API_BASE}/transfers`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CIRCLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      idempotencyKey: `cctp-${Date.now()}`,
      source: { type: "wallet", chain: params.sourceChain },
      destination: {
        type: "blockchain",
        address: params.recipientAddress,
        chain: params.destinationChain,
      },
      amount: { amount: String(params.amount), currency: "USD" },
    }),
  });

  if (!res.ok) throw new Error(`CCTP transfer failed: ${res.statusText}`);
  const data = await res.json();
  return {
    id: data.data.id,
    sourceChain: params.sourceChain,
    destinationChain: params.destinationChain,
    amount: String(params.amount),
    currency: "USDC",
    status: data.data.status,
    txHash: data.data.transactionHash ?? "",
    timestamp: new Date().toISOString(),
  };
}

// ── 4. x402 + Gateway Nanopayments — Sell Side Config ────────────────────────

/**
 * Returns config for the x402 Gateway middleware.
 *
 * The actual middleware is applied in /api/signals/[id]/unlock/route.ts
 * using @circle-fin/x402-batching/server createGatewayMiddleware.
 *
 * How it works:
 * 1. Buyer requests /api/signals/[id]/unlock
 * 2. Server responds 402 with payment requirements
 * 3. Buyer signs EIP-3009 authorization offchain (zero gas)
 * 4. Buyer retries with signed authorization in header
 * 5. Gateway verifies + serves content immediately
 * 6. Gateway batches authorizations and settles onchain in bulk
 *
 * Docs: https://developers.circle.com/gateway/nanopayments.md
 * npm:  @circle-fin/x402-batching
 */
export function getX402Config() {
  return {
    sellerAddress: process.env.CIRCLE_SELLER_ADDRESS ?? "0x7f3a4b2c9e1d8f5a3c7b0e4d2a6f9c1b8e5d3a7",
    signalUnlockPrice: "$0.001",
    priceUsdc: 0.001,
    /** Supported networks for payment — Base mainnet preferred, Arc testnet for dev */
    networks: ["eip155:8453", "eip155:84532"], // Base mainnet + Base Sepolia
  };
}

/**
 * Records a signal unlock after x402 payment is verified.
 * In production the middleware handles verification automatically.
 */
export async function recordSignalUnlock(params: {
  signalId: string;
  payerAddress: string;
}): Promise<SignalUnlockPayment> {
  return {
    signalId: params.signalId,
    amount: "0.001",
    currency: "USDC",
    payerAddress: params.payerAddress,
    status: "settled",
    timestamp: new Date().toISOString(),
  };
}

// ── 5. Settlement helper ──────────────────────────────────────────────────────

/**
 * Settles a prediction market position.
 * Uses Gateway instant transfer for same-chain, CCTP V2 for cross-chain.
 */
export async function settlePosition(params: {
  agentWalletAddress: string;
  amount: number;
  marketChain: string;
  recipientAddress: string;
}): Promise<CCTPTransfer> {
  const agentChain = "BASE";

  if (params.marketChain.toUpperCase() === agentChain) {
    const result = await gatewayTransfer({
      fromAddress: params.agentWalletAddress,
      toAddress: params.recipientAddress,
      amount: params.amount,
      destinationChain: agentChain,
    });
    return {
      id: result.transferId,
      sourceChain: agentChain,
      destinationChain: agentChain,
      amount: String(params.amount),
      currency: "USDC",
      status: result.status === "confirmed" ? "confirmed" : "pending",
      txHash: `0x${Math.random().toString(16).slice(2, 18)}`,
      timestamp: new Date().toISOString(),
    };
  }

  return initiateCCTPTransfer({
    sourceChain: agentChain,
    destinationChain: params.marketChain.toUpperCase(),
    amount: params.amount,
    recipientAddress: params.recipientAddress,
  });
}
