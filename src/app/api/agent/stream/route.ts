/**
 * SSE endpoint — streams agent thought events to the dashboard in real time.
 * GET /api/agent/stream
 */

import { NextRequest } from "next/server";
import { runAgentLoop, SSEEvent } from "@/lib/agent";
import { MOCK_SIGNALS } from "@/lib/mock-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const threshold = Number(req.nextUrl.searchParams.get("threshold") ?? "70");
  const maxPosition = Number(req.nextUrl.searchParams.get("maxPosition") ?? "100");

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: SSEEvent) => {
        const data = `data: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(encoder.encode(data));
      };

      try {
        const signals = MOCK_SIGNALS.map((s) => ({
          title: s.title,
          summary: s.summary,
          category: s.category,
          source: s.source,
        }));

        for await (const event of runAgentLoop(signals, { threshold, maxPositionUsdc: maxPosition })) {
          send(event);
        }
      } catch (err) {
        const errorEvent: SSEEvent = {
          phase: "ERROR",
          message: `Stream error: ${err instanceof Error ? err.message : "unknown"}`,
          timestamp: new Date().toISOString(),
        };
        send(errorEvent);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
