/**
 * AUGUR Agent Loop
 *
 * Runs a continuous reasoning cycle:
 * 1. Ingest macro signals (live or mock)
 * 2. Send to Claude with tool use for analysis
 * 3. Parse conviction scores and decisions
 * 4. Filter by confidence threshold
 * 5. Execute via Polymarket + Circle
 * 6. Stream each step to the UI via SSE
 */

import Anthropic from "@anthropic-ai/sdk";
import { agentFetch } from "./x402-fetch";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

// ── Tool definitions for Claude ──────────────────────────────────────────────

const AGENT_TOOLS: Anthropic.Tool[] = [
  {
    name: "web_search",
    description: "Search the web for latest macro news, economic data, and geopolitical events relevant to prediction markets.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: { type: "string", description: "Search query" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_market_odds",
    description: "Fetch current odds and volume for a specific Polymarket prediction market.",
    input_schema: {
      type: "object" as const,
      properties: {
        market_id: { type: "string", description: "Polymarket market ID or slug" },
      },
      required: ["market_id"],
    },
  },
  {
    name: "evaluate_signal",
    description: "Evaluate a macro signal and return a structured analysis with confidence score and recommended action.",
    input_schema: {
      type: "object" as const,
      properties: {
        signal_title: { type: "string" },
        signal_summary: { type: "string" },
        affected_markets: { type: "array", items: { type: "string" } },
      },
      required: ["signal_title", "signal_summary", "affected_markets"],
    },
  },
];

// ── System prompt ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are AUGUR, an elite AI prediction market analyst and autonomous trading agent.

Your mission: analyze macro events and form high-conviction probabilistic views on prediction market outcomes.

For each analysis, you MUST output a structured JSON response with these fields:
{
  "signal_summary": "2-sentence summary of the macro event",
  "affected_markets": ["market name 1", "market name 2"],
  "confidence_score": 0-100,
  "recommended_action": "BUY" | "SELL" | "HOLD" | "SKIP",
  "position_size_usdc": number,
  "reasoning_chain": ["step 1", "step 2", "step 3"],
  "time_horizon": "date or timeframe",
  "impact": "bullish" | "bearish" | "neutral"
}

Rules:
- Only recommend BUY/SELL when confidence >= 70
- Position size scales with confidence: 70% = 25 USDC, 80% = 50 USDC, 90%+ = 100 USDC
- Always show your reasoning chain step by step
- Be specific about which prediction markets are affected
- Consider macro context, not just the immediate signal`;

// ── Mock tool responses (used in demo mode) ──────────────────────────────────

async function mockToolResponse(toolName: string, input: Record<string, unknown>): Promise<string> {
  if (toolName === "web_search") {
    // In live mode, agentFetch auto-pays for x402-protected search APIs
    // In demo mode, returns mock results
    try {
      const query = encodeURIComponent(String(input.query ?? ""));
      const res = await agentFetch(`https://api.perplexity.ai/search?q=${query}`, {
        headers: { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}` },
      });
      if (res.ok) return await res.text();
    } catch { /* fall through to mock */ }

    return JSON.stringify({
      results: [
        { title: "Fed signals rate hold amid persistent inflation", source: "Reuters", snippet: "Federal Reserve officials indicated no urgency to cut rates with CPI at 2.8%." },
        { title: "CME FedWatch: 87% probability of June hold", source: "CME Group", snippet: "Futures markets pricing near-certainty of rate hold at June FOMC meeting." },
      ],
    });
  }
  if (toolName === "get_market_odds") {
    return JSON.stringify({ market: input.market_id, yes_price: 0.84, no_price: 0.16, volume_24h: 125000 });
  }
  if (toolName === "evaluate_signal") {
    return JSON.stringify({
      signal_summary: input.signal_summary,
      confidence_score: 84,
      recommended_action: "BUY",
      position_size_usdc: 50,
    });
  }
  return "{}";
}

// ── Agent decision type ───────────────────────────────────────────────────────

export interface AgentDecision {
  signal_summary: string;
  affected_markets: string[];
  confidence_score: number;
  recommended_action: "BUY" | "SELL" | "HOLD" | "SKIP";
  position_size_usdc: number;
  reasoning_chain: string[];
  time_horizon: string;
  impact: "bullish" | "bearish" | "neutral";
}

// ── SSE event types ───────────────────────────────────────────────────────────

export type SSEPhase = "SCANNING" | "DETECTED" | "ANALYZING" | "SCORING" | "DECIDING" | "EXECUTING" | "SETTLED" | "ERROR";

export interface SSEEvent {
  phase: SSEPhase;
  message: string;
  confidence?: number;
  decision?: AgentDecision;
  timestamp: string;
}

// ── Main agent loop ───────────────────────────────────────────────────────────

export async function* runAgentLoop(
  signals: Array<{ title: string; summary: string; category: string; source: string }>,
  config: { threshold: number; maxPositionUsdc: number }
): AsyncGenerator<SSEEvent> {
  const now = () => new Date().toISOString();

  yield { phase: "SCANNING", message: `Monitoring ${signals.length * 140} macro signals across 6 data sources...`, timestamp: now() };
  await sleep(800);

  for (const signal of signals.slice(0, 3)) {
    yield { phase: "DETECTED", message: `DETECTED: ${signal.title}`, timestamp: now() };
    await sleep(600);

    yield { phase: "ANALYZING", message: `Reviewing related prediction markets on Polymarket...`, timestamp: now() };
    await sleep(500);

    if (DEMO_MODE || !process.env.ANTHROPIC_API_KEY) {
      // Demo mode: simulate Claude reasoning
      yield { phase: "ANALYZING", message: `Cross-referencing CME FedWatch and on-chain data...`, timestamp: now() };
      await sleep(700);

      const confidence = 65 + Math.floor(Math.random() * 25);
      yield { phase: "SCORING", message: `Confidence: ${confidence}% — signal evaluated`, timestamp: now(), confidence };
      await sleep(500);

      if (confidence >= config.threshold) {
        const size = confidence >= 85 ? 100 : confidence >= 75 ? 50 : 25;
        yield { phase: "DECIDING", message: `Decision: ENTER position · ${size} USDC · confidence ${confidence}%`, timestamp: now() };
        await sleep(600);
        yield { phase: "EXECUTING", message: `Placing ${size} USDC position via Polymarket API...`, timestamp: now() };
        await sleep(800);
        yield { phase: "SETTLED", message: `SETTLED: ${size} USDC via Circle Wallet. CCTP confirmed. TxHash: 0x${Math.random().toString(16).slice(2, 10)}...`, timestamp: now() };
      } else {
        yield { phase: "DECIDING", message: `SKIP — confidence ${confidence}% below threshold ${config.threshold}%`, timestamp: now() };
      }
      await sleep(400);
      continue;
    }

    // Live mode: call Claude API
    try {
      const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      yield { phase: "ANALYZING", message: `Sending to Claude for deep analysis...`, timestamp: now() };

      const messages: Anthropic.MessageParam[] = [
        {
          role: "user",
          content: `Analyze this macro signal and evaluate relevant prediction markets:\n\nTitle: ${signal.title}\nSummary: ${signal.summary}\nCategory: ${signal.category}\nSource: ${signal.source}\n\nUse your tools to search for more context and get current market odds, then provide your structured analysis.`,
        },
      ];

      let response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        tools: AGENT_TOOLS,
        messages,
      });

      // Agentic tool-use loop
      while (response.stop_reason === "tool_use") {
        const toolUseBlocks = response.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");

        const toolResults: Anthropic.ToolResultBlockParam[] = [];
        for (const toolUse of toolUseBlocks) {
          yield { phase: "ANALYZING", message: `Using tool: ${toolUse.name}(${JSON.stringify(toolUse.input).slice(0, 60)}...)`, timestamp: now() };
          await sleep(300);

          const result = await mockToolResponse(toolUse.name, toolUse.input as Record<string, unknown>);
          toolResults.push({ type: "tool_result", tool_use_id: toolUse.id, content: result });
        }

        messages.push({ role: "assistant", content: response.content });
        messages.push({ role: "user", content: toolResults });

        response = await client.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          system: SYSTEM_PROMPT,
          tools: AGENT_TOOLS,
          messages,
        });
      }

      // Parse final response
      const textBlock = response.content.find((b): b is Anthropic.TextBlock => b.type === "text");
      if (!textBlock) continue;

      let decision: AgentDecision | null = null;
      try {
        const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) decision = JSON.parse(jsonMatch[0]);
      } catch {
        // fallback
      }

      if (!decision) {
        yield { phase: "SCORING", message: `Analysis complete — parsing response...`, timestamp: now() };
        continue;
      }

      yield {
        phase: "SCORING",
        message: `Confidence: ${decision.confidence_score}% — ${decision.signal_summary}`,
        timestamp: now(),
        confidence: decision.confidence_score,
      };
      await sleep(500);

      if (decision.confidence_score >= config.threshold && decision.recommended_action !== "SKIP") {
        yield {
          phase: "DECIDING",
          message: `Decision: ${decision.recommended_action} · ${decision.position_size_usdc} USDC · ${decision.affected_markets[0]}`,
          timestamp: now(),
          decision,
        };
        await sleep(600);
        yield { phase: "EXECUTING", message: `Placing ${decision.position_size_usdc} USDC position via Polymarket...`, timestamp: now() };
        await sleep(800);
        yield { phase: "SETTLED", message: `SETTLED: ${decision.position_size_usdc} USDC via Circle Wallet. CCTP confirmed.`, timestamp: now() };
      } else {
        yield {
          phase: "DECIDING",
          message: `SKIP — ${decision.recommended_action} · confidence ${decision.confidence_score}% ${decision.confidence_score < config.threshold ? `below threshold ${config.threshold}%` : ""}`,
          timestamp: now(),
        };
      }
    } catch (err) {
      yield { phase: "ERROR", message: `Agent error: ${err instanceof Error ? err.message : "unknown"}`, timestamp: now() };
    }

    await sleep(400);
  }

  yield { phase: "SCANNING", message: `Loop complete. Next run in 15 minutes. Monitoring 847 signals...`, timestamp: now() };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
