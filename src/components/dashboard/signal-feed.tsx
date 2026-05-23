"use client";

import { useEffect, useState } from "react";
import { MacroSignal, MOCK_SIGNALS } from "@/lib/mock-data";
import { ConfidenceArc } from "@/components/ui/confidence-arc";
import { ImpactBadge } from "@/components/ui/status-badge";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

const CATEGORY_COLORS: Record<string, string> = {
  monetary: "text-gold border-gold/20 bg-gold/5",
  geopolitical: "text-omen border-omen/20 bg-omen/5",
  crypto: "text-prophecy border-prophecy/20 bg-prophecy/5",
  equities: "text-amber border-amber/20 bg-amber/5",
  commodities: "text-molten border-molten/20 bg-molten/5",
};

export function SignalFeed() {
  const [signals, setSignals] = useState<MacroSignal[]>(MOCK_SIGNALS.slice(0, 4));
  const [newSignalIdx, setNewSignalIdx] = useState(4);

  // Simulate new signals arriving
  useEffect(() => {
    const interval = setInterval(() => {
      if (newSignalIdx < MOCK_SIGNALS.length) {
        setSignals((prev) => [
          { ...MOCK_SIGNALS[newSignalIdx], timestamp: new Date().toISOString() },
          ...prev.slice(0, 5),
        ]);
        setNewSignalIdx((i) => i + 1);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [newSignalIdx]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-iron shrink-0">
        <span className="text-xs font-mono text-ash tracking-widest">MARKET INTELLIGENCE FEED</span>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-prophecy status-dot" />
          <span className="text-[10px] font-mono text-ash">LIVE</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {signals.map((signal, i) => (
          <div
            key={signal.id + i}
            className="card card-hover p-3 animate-fade-in-right"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start gap-3">
              {/* Confidence arc */}
              <div className="shrink-0 pt-1">
                <ConfidenceArc value={signal.confidence} size={52} strokeWidth={4} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-xs font-mono text-parchment leading-snug line-clamp-2">{signal.title}</p>
                  <ImpactBadge impact={signal.impact} />
                </div>

                <p className="text-[11px] text-ash font-mono line-clamp-2 mb-2">{signal.summary}</p>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${CATEGORY_COLORS[signal.category]}`}>
                    {signal.category.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-ash">{signal.source}</span>
                  <span className="text-[10px] font-mono text-ash ml-auto">{timeAgo(signal.timestamp)}</span>
                </div>

                {/* Affected markets */}
                {signal.affectedMarkets.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {signal.affectedMarkets.slice(0, 2).map((m) => (
                      <span key={m} className="text-[10px] font-mono text-gold/70 bg-gold/5 border border-gold/10 px-1.5 py-0.5 rounded truncate max-w-[180px]">
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Probability adjustment */}
            <div className="mt-2 pt-2 border-t border-iron flex items-center justify-between">
              <span className="text-[10px] font-mono text-ash">AUGUR probability adjustment</span>
              <span
                className="text-xs font-mono font-bold"
                style={{ color: signal.probabilityAdjustment > 0 ? "#2ECC8F" : "#E84545" }}
              >
                {signal.probabilityAdjustment > 0 ? "+" : ""}{signal.probabilityAdjustment}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
