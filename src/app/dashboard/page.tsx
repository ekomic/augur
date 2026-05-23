"use client";

import { PageShell } from "@/components/layout/page-shell";
import { ThoughtLog } from "@/components/dashboard/thought-log";
import { SignalFeed } from "@/components/dashboard/signal-feed";
import { PositionsTable } from "@/components/dashboard/positions-table";
import { PortfolioPanel } from "@/components/dashboard/portfolio-panel";

export default function DashboardPage() {
  return (
    <PageShell>
      <div className="h-[calc(100vh-56px)] flex flex-col bg-obsidian">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-2 border-b border-iron bg-void/50 shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-cinzel text-sm font-bold text-gold tracking-widest">AUGUR</span>
            <span className="text-ash font-mono text-xs">/ COMMAND CENTER</span>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono text-ash">
            <span>DEMO MODE <span className="text-gold">ON</span></span>
            <span className="h-3 w-px bg-iron" />
            <span>LOOP INTERVAL <span className="text-parchment">15m</span></span>
            <span className="h-3 w-px bg-iron" />
            <span>THRESHOLD <span className="text-parchment">70%</span></span>
            <span className="h-3 w-px bg-iron" />
            <span>AUTO-EXECUTE <span className="text-prophecy">ON</span></span>
          </div>
        </div>

        {/* 4-panel grid */}
        <div className="flex-1 grid grid-cols-[280px_1fr_1fr_260px] grid-rows-1 overflow-hidden">
          {/* Panel A — Agent Brain */}
          <div className="border-r border-iron bg-void/30 overflow-hidden flex flex-col">
            <ThoughtLog />
          </div>

          {/* Center column: Signal Feed (top) + Positions (bottom) */}
          <div className="border-r border-iron flex flex-col overflow-hidden">
            {/* Panel B — Signal Feed */}
            <div className="flex-1 border-b border-iron overflow-hidden">
              <SignalFeed />
            </div>
          </div>

          {/* Panel C — Positions */}
          <div className="border-r border-iron flex flex-col overflow-hidden">
            <PositionsTable />
          </div>

          {/* Panel D — Portfolio */}
          <div className="overflow-hidden flex flex-col">
            <PortfolioPanel />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
