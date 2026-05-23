"use client";

import { useEffect, useRef, useState } from "react";
import { AgentThought, MOCK_AGENT_THOUGHTS } from "@/lib/mock-data";
import { AgentStatusIndicator } from "@/components/ui/status-badge";

const PHASE_COLORS: Record<string, string> = {
  SCANNING: "text-gold",
  DETECTED: "text-amber",
  ANALYZING: "text-amber",
  SCORING: "text-molten",
  DECIDING: "text-molten",
  EXECUTING: "text-prophecy",
  SETTLED: "text-prophecy",
  IDLE: "text-ash",
};

const DEMO_STREAM: AgentThought[] = [
  { id: "d-001", phase: "SCANNING", message: "Initializing AUGUR agent loop...", timestamp: new Date().toISOString() },
  { id: "d-002", phase: "SCANNING", message: "Monitoring 847 macro signals across 6 data sources...", timestamp: new Date().toISOString() },
  { id: "d-003", phase: "DETECTED", message: "DETECTED: Fed Chair Powell speech scheduled in 4 hours", timestamp: new Date().toISOString(), confidence: 84 },
  { id: "d-004", phase: "ANALYZING", message: "Reviewing 12 related prediction markets on Polymarket...", timestamp: new Date().toISOString() },
  { id: "d-005", phase: "ANALYZING", message: "Cross-referencing CME FedWatch: 87% probability of hold priced in", timestamp: new Date().toISOString() },
  { id: "d-006", phase: "ANALYZING", message: "Checking CPI data: 2.8% — above 2% target, no urgency to cut", timestamp: new Date().toISOString() },
  { id: "d-007", phase: "SCORING", message: "Confidence: 84% — Rate HOLD more likely than CUT", timestamp: new Date().toISOString(), confidence: 84 },
  { id: "d-008", phase: "DECIDING", message: "Decision: ENTER LONG on 'Fed holds rates - June 2025' at 0.72 odds", timestamp: new Date().toISOString() },
  { id: "d-009", phase: "EXECUTING", message: "Placing 50 USDC position via Polymarket API...", timestamp: new Date().toISOString() },
  { id: "d-010", phase: "SETTLED", message: "SETTLED: 50 USDC via Circle Wallet. CCTP confirmed on Base. TxHash: 0x7f3a...d291", timestamp: new Date().toISOString() },
  { id: "d-011", phase: "SCANNING", message: "Scanning OPEC+ announcement impact on energy markets...", timestamp: new Date().toISOString() },
  { id: "d-012", phase: "DETECTED", message: "DETECTED: OPEC+ surprise 500K bpd cut — high conviction signal", timestamp: new Date().toISOString(), confidence: 88 },
  { id: "d-013", phase: "ANALYZING", message: "Brent crude +4.2% on news. Summer demand spike incoming.", timestamp: new Date().toISOString() },
  { id: "d-014", phase: "SCORING", message: "Confidence: 88% — Oil above $90 by Q3 highly probable", timestamp: new Date().toISOString(), confidence: 88 },
  { id: "d-015", phase: "EXECUTING", message: "Placing 100 USDC position: 'Oil above $90/barrel by Q3 2025'", timestamp: new Date().toISOString() },
  { id: "d-016", phase: "SETTLED", message: "SETTLED: 100 USDC via Circle Wallet. CCTP confirmed on Base.", timestamp: new Date().toISOString() },
  { id: "d-017", phase: "SCANNING", message: "Monitoring BTC ETF inflows — $2.1B single day detected...", timestamp: new Date().toISOString() },
];

type AgentStatus = "ACTIVE" | "SCANNING" | "EXECUTING" | "IDLE";

export function ThoughtLog() {
  const [thoughts, setThoughts] = useState<AgentThought[]>([MOCK_AGENT_THOUGHTS[0]]);
  const [status, setStatus] = useState<AgentStatus>("SCANNING");
  const [streamIdx, setStreamIdx] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (streamIdx >= DEMO_STREAM.length) return;
    const delay = 1200 + Math.random() * 800;
    const timer = setTimeout(() => {
      const next = DEMO_STREAM[streamIdx];
      setThoughts((prev) => [...prev.slice(-30), { ...next, timestamp: new Date().toISOString() }]);
      setStreamIdx((i) => i + 1);

      if (next.phase === "EXECUTING") setStatus("EXECUTING");
      else if (next.phase === "SETTLED") setStatus("ACTIVE");
      else if (next.phase === "SCANNING") setStatus("SCANNING");
    }, delay);
    return () => clearTimeout(timer);
  }, [streamIdx]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thoughts]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-iron shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-ash tracking-widest">AGENT BRAIN</span>
        </div>
        <AgentStatusIndicator status={status} />
      </div>

      {/* Thought stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 thought-log space-y-2">
        {thoughts.map((t, i) => (
          <div
            key={t.id + i}
            className="flex gap-2 items-start animate-fade-in-up"
          >
            <span className="text-ash shrink-0 text-[10px] mt-0.5">{formatTime(t.timestamp)}</span>
            <div className="flex-1 min-w-0">
              <span className={`font-semibold mr-1 ${PHASE_COLORS[t.phase] ?? "text-ash"}`}>
                [{t.phase}]
              </span>
              <span className="text-parchment/80 break-words">{t.message}</span>
              {t.confidence !== undefined && (
                <span
                  className="ml-2 font-bold"
                  style={{ color: t.confidence >= 75 ? "#2ECC8F" : "#C9A84C" }}
                >
                  {t.confidence}%
                </span>
              )}
            </div>
          </div>
        ))}
        {/* Blinking cursor on last line */}
        <div className="flex gap-2 items-center">
          <span className="text-ash text-[10px]">{formatTime(new Date().toISOString())}</span>
          <span className="text-gold font-mono text-xs cursor-blink" />
        </div>
      </div>

      {/* Footer stats */}
      <div className="border-t border-iron px-4 py-2 flex items-center gap-4 shrink-0">
        <div className="text-[10px] font-mono text-ash">
          <span className="text-parchment">{thoughts.length}</span> thoughts logged
        </div>
        <div className="h-3 w-px bg-iron" />
        <div className="text-[10px] font-mono text-ash">
          Loop interval: <span className="text-parchment">15m</span>
        </div>
        <div className="h-3 w-px bg-iron" />
        <div className="text-[10px] font-mono text-ash">
          Threshold: <span className="text-parchment">70%</span>
        </div>
      </div>
    </div>
  );
}
