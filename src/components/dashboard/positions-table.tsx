"use client";

import { useState } from "react";
import { MOCK_POSITIONS } from "@/lib/mock-data";
import { ChainBadge } from "@/components/ui/status-badge";
import { ConfidenceArc } from "@/components/ui/confidence-arc";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function PositionsTable() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const positions = MOCK_POSITIONS;

  const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-iron shrink-0">
        <span className="text-xs font-mono text-ash tracking-widest">ACTIVE POSITIONS</span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-ash">Total P&L:</span>
          <span
            className="text-sm font-mono font-bold"
            style={{ color: totalPnl >= 0 ? "#2ECC8F" : "#E84545" }}
          >
            {totalPnl >= 0 ? "+" : ""}{totalPnl.toFixed(2)} USDC
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_80px_80px_80px_70px_60px] gap-2 px-4 py-2 border-b border-iron text-[10px] font-mono text-ash tracking-widest">
          <span>MARKET</span>
          <span className="text-right">ENTRY</span>
          <span className="text-right">ODDS</span>
          <span className="text-right">P&L</span>
          <span className="text-right">CONV.</span>
          <span className="text-right">CHAIN</span>
        </div>

        {positions.map((pos) => (
          <div key={pos.id}>
            <div
              className="grid grid-cols-[1fr_80px_80px_80px_70px_60px] gap-2 px-4 py-3 border-b border-iron/50 cursor-pointer table-row-hover transition-colors"
              onClick={() => setExpanded(expanded === pos.id ? null : pos.id)}
            >
              {/* Market */}
              <div className="min-w-0">
                <p className="text-xs font-mono text-parchment truncate">{pos.market}</p>
                <p className="text-[10px] font-mono text-ash mt-0.5">{timeAgo(pos.entryTime)} · {pos.size} USDC</p>
              </div>

              {/* Entry */}
              <div className="text-right">
                <span className="text-xs font-mono text-ash">{pos.entryPrice.toFixed(2)}</span>
              </div>

              {/* Current odds */}
              <div className="text-right">
                <span className="text-xs font-mono text-parchment">{pos.currentOdds.toFixed(2)}</span>
              </div>

              {/* P&L */}
              <div className="text-right">
                <div
                  className="text-xs font-mono font-semibold"
                  style={{ color: pos.pnl >= 0 ? "#2ECC8F" : "#E84545" }}
                >
                  {pos.pnl >= 0 ? "+" : ""}{pos.pnl.toFixed(0)}
                </div>
                <div
                  className="text-[10px] font-mono"
                  style={{ color: pos.pnlPct >= 0 ? "#2ECC8F" : "#E84545" }}
                >
                  {pos.pnlPct >= 0 ? "+" : ""}{pos.pnlPct.toFixed(1)}%
                </div>
              </div>

              {/* Conviction */}
              <div className="flex justify-end items-center">
                <ConfidenceArc value={pos.conviction} size={40} strokeWidth={3} />
              </div>

              {/* Chain */}
              <div className="flex justify-end items-center">
                <ChainBadge chain={pos.chain} />
              </div>
            </div>

            {/* Expanded reasoning */}
            {expanded === pos.id && (
              <div className="px-4 py-3 bg-void/50 border-b border-iron animate-fade-in-up">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-mono text-gold tracking-widest">AUGUR REASONING</span>
                </div>
                <p className="text-xs font-mono text-ash leading-relaxed">{pos.reasoning}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
