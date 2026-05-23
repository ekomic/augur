"use client";

import { MOCK_PORTFOLIO } from "@/lib/mock-data";
import { ChainBadge } from "@/components/ui/status-badge";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function PortfolioPanel() {
  const p = MOCK_PORTFOLIO;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-4 py-3 border-b border-iron shrink-0">
        <span className="text-xs font-mono text-ash tracking-widest">PORTFOLIO OVERVIEW</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Total value */}
        <div className="card p-4 text-center border-gold/20">
          <div className="text-[10px] font-mono text-ash tracking-widest mb-1">TOTAL VALUE</div>
          <div className="font-cinzel font-bold text-3xl text-gold">{p.totalValue.toLocaleString()}</div>
          <div className="text-xs font-mono text-ash">USDC</div>
          <div
            className="text-sm font-mono font-semibold mt-1"
            style={{ color: p.totalPnl >= 0 ? "#2ECC8F" : "#E84545" }}
          >
            {p.totalPnl >= 0 ? "+" : ""}{p.totalPnl.toFixed(2)} ({p.totalPnlPct.toFixed(1)}%)
          </div>
        </div>

        {/* Allocation */}
        <div className="grid grid-cols-2 gap-2">
          <div className="card p-3 text-center">
            <div className="text-[10px] font-mono text-ash mb-1">AVAILABLE</div>
            <div className="text-lg font-mono font-bold text-parchment">{p.availableUsdc.toLocaleString()}</div>
            <div className="text-[10px] font-mono text-ash">USDC</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-[10px] font-mono text-ash mb-1">INVESTED</div>
            <div className="text-lg font-mono font-bold text-amber">{p.invested.toLocaleString()}</div>
            <div className="text-[10px] font-mono text-ash">USDC</div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="card p-3 text-center">
            <div className="text-[10px] font-mono text-ash mb-1">WIN RATE</div>
            <div className="text-base font-mono font-bold text-prophecy">{p.winRate}%</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-[10px] font-mono text-ash mb-1">TRADES</div>
            <div className="text-base font-mono font-bold text-parchment">{p.totalTrades}</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-[10px] font-mono text-ash mb-1">AVG CONF</div>
            <div className="text-base font-mono font-bold text-gold">{p.avgConfidence}%</div>
          </div>
        </div>

        {/* Equity curve */}
        <div className="card p-3">
          <div className="text-[10px] font-mono text-ash tracking-widest mb-3">7-DAY EQUITY CURVE</div>
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={p.equityCurve} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
              <YAxis hide domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ background: "#12141A", border: "1px solid #1E2130", borderRadius: 4, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                labelStyle={{ color: "#7A7F94" }}
                itemStyle={{ color: "#C9A84C" }}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(v: any) => [`${Number(v).toLocaleString()} USDC`, "Value"]}
              />
              <Area type="monotone" dataKey="value" stroke="#C9A84C" strokeWidth={1.5} fill="url(#goldGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent settlements */}
        <div className="card p-3">
          <div className="text-[10px] font-mono text-ash tracking-widest mb-3">RECENT SETTLEMENTS</div>
          <div className="space-y-2">
            {p.recentSettlements.map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ChainBadge chain={s.chain} />
                  <span className="text-xs font-mono text-parchment">{s.amount} USDC</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-prophecy">✓ {s.status}</span>
                  <span className="text-[10px] font-mono text-ash">{s.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
