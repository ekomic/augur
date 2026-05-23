/**
 * x402 buy-side fetch wrapper
 *
 * Wraps the native fetch API so the AUGUR agent can autonomously pay for
 * x402-protected data APIs (macro signals, market data, research) using USDC
 * from its Gateway balance — no API keys, no subscriptions, no signups.
 *
 * How it works:
 * 1. Agent calls fetchWithPayment("https://some-paid-api.com/data")
 * 2. If the server responds 402, the wrapper reads the payment requirements
 * 3. Signs an EIP-3009 authorization offchain (zero gas via Gateway)
 * 4. Retries the request with the payment header — server responds 200
 *
 * Protocol: https://www.x402.org/
 * npm: @x402/fetch + @x402/evm
 * Docs: https://developers.circle.com/gateway/nanopayments/quickstarts/buyer
 */

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

/**
 * Creates an x402-enabled fetch function for the AUGUR agent.
 *
 * In demo mode: returns a standard fetch that logs payment attempts.
 * In live mode: wraps fetch with @x402/fetch to handle 402 responses automatically.
 *
 * Usage:
 *   const agentFetch = createAgentFetch();
 *   const data = await agentFetch("https://paid-signals-api.com/macro");
 *   // If the API charges 0.001 USDC, the agent pays automatically from Gateway balance
 */
export function createAgentFetch(): typeof fetch {
  if (DEMO_MODE) {
    // Demo: standard fetch with 402 logging
    return async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      const res = await fetch(input, init);
      if (res.status === 402) {
        console.log(`[AUGUR x402] Payment required for ${url} — would auto-pay in live mode`);
      }
      return res;
    };
  }

  // Live mode: dynamically import @x402/fetch to avoid SSR issues
  // This runs server-side only (agent loop, API routes)
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const { wrapFetchWithPaymentFromConfig } = await import("@x402/fetch");
      const { ExactEvmScheme } = await import("@x402/evm");
      const { privateKeyToAccount } = await import("viem/accounts");

      const privateKey = process.env.CIRCLE_AGENT_PRIVATE_KEY as `0x${string}`;
      if (!privateKey) {
        console.warn("[AUGUR x402] CIRCLE_AGENT_PRIVATE_KEY not set — falling back to standard fetch");
        return fetch(input, init);
      }

      const account = privateKeyToAccount(privateKey);

      const fetchWithPayment = wrapFetchWithPaymentFromConfig(fetch, {
        schemes: [
          {
            // Base mainnet
            network: "eip155:8453",
            client: new ExactEvmScheme(account),
          },
          {
            // Base Sepolia (testnet)
            network: "eip155:84532",
            client: new ExactEvmScheme(account),
          },
        ],
      });

      return fetchWithPayment(input, init);
    } catch (err) {
      console.warn("[AUGUR x402] Failed to initialize payment fetch:", err);
      return fetch(input, init);
    }
  };
}

/**
 * Singleton agent fetch instance.
 * Import this in the agent loop and API routes instead of raw fetch.
 *
 * Example:
 *   import { agentFetch } from "@/lib/x402-fetch";
 *   const signals = await agentFetch("https://signals-api.com/macro").then(r => r.json());
 */
export const agentFetch = createAgentFetch();

/**
 * Checks whether a URL is x402-protected by sending a HEAD request.
 * Returns the payment requirements if protected, null otherwise.
 */
export async function checkX402Protection(url: string): Promise<{
  protected: boolean;
  price?: string;
  network?: string;
} | null> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    if (res.status === 402) {
      const requirements = res.headers.get("x-payment-requirements");
      if (requirements) {
        const parsed = JSON.parse(requirements);
        return {
          protected: true,
          price: parsed.amount,
          network: parsed.network,
        };
      }
      return { protected: true };
    }
    return { protected: false };
  } catch {
    return null;
  }
}
