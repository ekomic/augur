"use client";

import { useState, useMemo } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { MOCK_SIGNALS, MacroSignal } from "@/lib/mock-data";
import { ConfidenceArc } from "@/components/ui/confidence-arc";
import { ImpactBadge } from "@/components/ui/status-badge";

const CATEGORIES = ["all", "monetary", "geopolitical", "crypto", "equities", "commodities"] as const;

const CATEGORY_LABELS: Record<string, string> = {
  all: "ALL",
  monetary: "MONETARY POLICY",
  geopolitical: "GEOPOLITICAL",
  crypto: "CRYPTO NATIVE",
  equities: "EQUITIES",
  commodities: "COMMODITIES",
};

const CATEGORY_COLORS: Record<string, string> = {
  monetary: "text-gold border-gold/30 bg-gold/5",
  geopolitical: "text-omen border-omen/30 bg-omen/5",
  crypto: "text-prophecy border-prophecy/30 bg-prophecy/5",
  equities: "text-amber border-amber/30 bg-amber/5",
  commodities: "text-molten border-molten/30 bg-molten/5",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

function SignalCard({ signal }: { signal: MacroSignal }) {
  return (
    <div className="card card-hover p-5 animate-fade-in-up">
      <div className="flex items-start gap-4">
        <div className="shrink-0 pt-1">
          <ConfidenceArc value={signal.confidence} size={64} strokeWidth={5} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="text-sm font-mono text-parchment leading-snug">{signal.title}</h3>
            <ImpactBadge impact={signal.impact} />
          </div>

          <p className="text-xs font-mono text-ash leading-relaxed mb-3">{signal.summary}</p>

          {/* Affected markets */}
          <div className="mb-3">
            <span className="text-[10px] font-mono text-ash tracking-widest mr-2">AFFECTED MARKETS:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {signal.affectedMarkets.map((m) => (
                <span key={m} className="text-[10px] font-mono text-gold/80 bg-gold/5 border border-gold/15 px-2 py-0.5 rounded">
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${CATEGORY_COLORS[signal.category]}`}>
              {signal.category.toUpperCase()}
            </span>
            <span className="text-[10px] font-mono text-ash">{signal.source}</span>
            <span className="text-[10px] font-mono text-ash">{timeAgo(signal.timestamp)}</span>
            <div className="ml-auto flex items-center gap-1">
              <span className="text-[10px] font-mono text-ash">AUGUR adjustment:</span>
              <span
                className="text-xs font-mono font-bold"
                style={{ color: signal.probabilityAdjustment > 0 ? "#2ECC8F" : "#E84545" }}
              >
                {signal.probabilityAdjustment > 0 ? "+" : ""}{signal.probabilityAdjustment}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignalsPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [minConfidence, setMinConfidence] = useState(0);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return MOCK_SIGNALS.filter((s) => {
      if (activeCategory !== "all" && s.category !== activeCategory) return false;
      if (s.confidence < minConfidence) return false;
      if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !s.summary.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [activeCategory, minConfidence, search]);

  return (
    <PageShell>
      <div className="min-h-[calc(100vh-56px)] bg-obsidian">
        {/* Header */}
        <div className="border-b border-iron bg-void/50 px-6 py-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="font-cinzel font-bold text-xl text-parchment tracking-widest">MACRO SIGNALS CENTER</h1>
                <p className="text-xs font-mono text-ash mt-1">Real-time intelligence feed · {MOCK_SIGNALS.length} signals monitored</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-prophecy status-dot" />
                <span className="text-xs font-mono text-ash">LIVE</span>
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Category tabs */}
              <div className="flex items-center gap-1 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 text-[10px] font-mono tracking-widest rounded transition-colors ${
                      activeCategory === cat
                        ? "bg-gold/15 text-gold border border-gold/30"
                        : "text-ash hover:text-parchment border border-iron hover:border-iron/80"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              {/* Confidence threshold */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-[10px] font-mono text-ash">MIN CONFIDENCE:</span>
                <select
                  value={minConfidence}
                  onChange={(e) => setMinConfidence(Number(e.target.value))}
                  className="bg-void border border-iron rounded px-2 py-1 text-xs font-mono text-parchment focus:outline-none focus:border-gold/40"
                >
                  <option value={0}>ALL</option>
                  <option value={50}>50%+</option>
                  <option value={65}>65%+</option>
                  <option value={75}>75%+</option>
                  <option value={85}>85%+</option>
                </select>
              </div>

              {/* Search */}
              <input
                type="text"
                placeholder="Search signals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-void border border-iron rounded px-3 py-1.5 text-xs font-mono text-parchment placeholder-ash focus:outline-none focus:border-gold/40 w-48"
              />
            </div>
          </div>
        </div>

        {/* Signal grid */}
        <div className="max-w-6xl mx-auto px-6 py-6">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-ash font-mono text-sm">No signals match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filtered.map((signal) => (
                <SignalCard key={signal.id} signal={signal} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
