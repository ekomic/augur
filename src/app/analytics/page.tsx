"use client";

import { useState, useMemo } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { MOCK_TRADE_HISTORY, MOCK_PORTFOLIO, Trade } from "@/lib/mock-data";
import { ChainBadge } from "@/components/ui/status-badge";
import {
  AreaChart, Area, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Build cumulative P&L from trade history
function buildCumulativePnl(trades: Trade[]) {
  let cumulative = 0;
  return [...trades]
    .sort((a, b) => new Date(a.exitTime).getTime() - new Date(b.exitTime).getTime())
    .map((t) => {
      cumulative += t.pnl;
      return { date: formatDate(t.exitTime), pnl: Math.round(cumulative * 100) / 100, trade: t.market };
    });
}

// Win rate by category
function buildWinRateByCategory(trades: Trade[]) {
  const map: Record<string, { wins: number; total: number }> = {};
  for (const t of trades) {
    if (!map[t.category]) map[t.category] = { wins: 0, total: 0 };
    map[t.category].total++;
    if (t.actualOutcome === (t.outcome === "YES")) map[t.category].wins++;
  }
  return Object.entries(map).map(([cat, { wins, total }]) => ({
    category: cat.toUpperCase(),
    winRate: Math.round((wins / total) * 100),
    total,
  }));
}

export default function AnalyticsPage() {
  const [filter, setFilter] = useState<"all" | "wins" | "losses">("all");
  const trades = MOCK_TRADE_HISTORY;
  const portfolio = MOCK_PORTFOLIO;

  const filtered = useMemo(() => {
    if (filter === "wins") return trades.filter((t) => t.pnl > 0);
    if (filter === "losses") return trades.filter((t) => t.pnl < 0);
    return trades;
  }, [filter, trades]);

  const cumulativePnl = buildCumulativePnl(trades);
  const winRateByCategory = buildWinRateByCategory(trades);
  const scatterData = trades.map((t) => ({
    confidence: t.confidence,
    pnlPct: t.pnlPct,
    market: t.market,
    win: t.pnl > 0,
  }));

  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const wins = trades.filter((t) => t.pnl > 0).length;
  const winRate = Math.round((wins / trades.length) * 100);
  const avgConfidence = Math.round(trades.reduce((s, t) => s + t.confidence, 0) / trades.length);
  const bestTrade = [...trades].sort((a, b) => b.pnlPct - a.pnlPct)[0];
  const worstTrade = [...trades].sort((a, b) => a.pnlPct - b.pnlPct)[0];

  const handleExport = () => {
    const csv = [
      ["Market", "Outcome", "Entry", "Exit", "Size", "P&L", "P&L%", "Confidence", "Category", "Date"].join(","),
      ...trades.map((t) =>
        [t.market, t.outcome, t.entryPrice, t.exitPrice, t.size, t.pnl, t.pnlPct, t.confidence, t.category, formatDate(t.exitTime)].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "augur-trades.csv";
    a.click();
  };

  return (
    <PageShell>
      <div className="min-h-[calc(100vh-56px)] bg-obsidian">
        {/* Header */}
        <div className="border-b border-iron bg-void/50 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="font-cinzel font-bold text-xl text-parchment tracking-widest">TRADE HISTORY & ANALYTICS</h1>
              <p className="text-xs font-mono text-ash mt-1">{trades.length} trades · All-time performance</p>
            </div>
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-iron rounded text-xs font-mono text-ash hover:text-parchment hover:border-gold/30 transition-colors tracking-widest"
            >
              EXPORT CSV ↓
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "TOTAL P&L", value: `${totalPnl >= 0 ? "+" : ""}${totalPnl.toFixed(2)} USDC`, color: totalPnl >= 0 ? "#2ECC8F" : "#E84545" },
              { label: "WIN RATE", value: `${winRate}%`, color: "#C9A84C" },
              { label: "TOTAL TRADES", value: String(trades.length), color: "#EDE8DC" },
              { label: "AVG CONFIDENCE", value: `${avgConfidence}%`, color: "#C9A84C" },
              { label: "PORTFOLIO VALUE", value: `${portfolio.totalValue.toLocaleString()} USDC`, color: "#EDE8DC" },
            ].map((kpi) => (
              <div key={kpi.label} className="card p-4 text-center">
                <div className="text-[10px] font-mono text-ash tracking-widest mb-1">{kpi.label}</div>
                <div className="text-lg font-mono font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Cumulative P&L */}
            <div className="card p-5">
              <div className="text-xs font-mono text-ash tracking-widest mb-4">CUMULATIVE P&L</div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={cumulativePnl}>
                  <defs>
                    <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2ECC8F" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2ECC8F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2130" />
                  <XAxis dataKey="date" tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#12141A", border: "1px solid #1E2130", borderRadius: 4, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    labelStyle={{ color: "#7A7F94" }}
                    itemStyle={{ color: "#2ECC8F" }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(v: any) => [`${Number(v).toFixed(2)} USDC`, "Cumulative P&L"]}
                  />
                  <Area type="monotone" dataKey="pnl" stroke="#2ECC8F" strokeWidth={1.5} fill="url(#pnlGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Win rate by category */}
            <div className="card p-5">
              <div className="text-xs font-mono text-ash tracking-widest mb-4">WIN RATE BY CATEGORY</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={winRateByCategory} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2130" vertical={false} />
                  <XAxis dataKey="category" tick={{ fill: "#7A7F94", fontSize: 8, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{ background: "#12141A", border: "1px solid #1E2130", borderRadius: 4, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    labelStyle={{ color: "#7A7F94" }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(v: any) => [`${v}%`, "Win Rate"]}
                  />
                  <Bar dataKey="winRate" radius={[3, 3, 0, 0]}>
                    {winRateByCategory.map((entry, i) => (
                      <Cell key={i} fill={entry.winRate >= 70 ? "#2ECC8F" : entry.winRate >= 50 ? "#C9A84C" : "#E84545"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Confidence vs outcome scatter */}
            <div className="card p-5">
              <div className="text-xs font-mono text-ash tracking-widest mb-4">CONFIDENCE vs ACTUAL OUTCOME</div>
              <ResponsiveContainer width="100%" height={180}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2130" />
                  <XAxis dataKey="confidence" name="Confidence" unit="%" tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} domain={[50, 100]} />
                  <YAxis dataKey="pnlPct" name="P&L" unit="%" tick={{ fill: "#7A7F94", fontSize: 9, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#12141A", border: "1px solid #1E2130", borderRadius: 4, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    cursor={{ strokeDasharray: "3 3", stroke: "#1E2130" }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(v: any, name: any) => [`${Number(v).toFixed(1)}%`, name]}
                  />
                  <Scatter data={scatterData} shape={(props: // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  any) => {
                    const { cx = 0, cy = 0, payload } = props;
                    return <circle cx={cx} cy={cy} r={5} fill={payload?.win ? "#2ECC8F" : "#E84545"} fillOpacity={0.8} />;
                  }} />
                </ScatterChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-prophecy" /><span className="text-[10px] font-mono text-ash">Win</span></div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-omen" /><span className="text-[10px] font-mono text-ash">Loss</span></div>
              </div>
            </div>

            {/* Best/worst */}
            <div className="card p-5 space-y-3">
              <div className="text-xs font-mono text-ash tracking-widest mb-2">NOTABLE TRADES</div>
              <div className="p-3 bg-prophecy/5 border border-prophecy/20 rounded">
                <div className="text-[10px] font-mono text-prophecy tracking-widest mb-1">BEST TRADE</div>
                <div className="text-xs font-mono text-parchment">{bestTrade.market}</div>
                <div className="text-sm font-mono font-bold text-prophecy mt-1">+{bestTrade.pnlPct.toFixed(1)}% · +{bestTrade.pnl.toFixed(2)} USDC</div>
                <div className="text-[10px] font-mono text-ash mt-1">Confidence: {bestTrade.confidence}% · {formatDate(bestTrade.exitTime)}</div>
              </div>
              <div className="p-3 bg-omen/5 border border-omen/20 rounded">
                <div className="text-[10px] font-mono text-omen tracking-widest mb-1">WORST TRADE</div>
                <div className="text-xs font-mono text-parchment">{worstTrade.market}</div>
                <div className="text-sm font-mono font-bold text-omen mt-1">{worstTrade.pnlPct.toFixed(1)}% · {worstTrade.pnl.toFixed(2)} USDC</div>
                <div className="text-[10px] font-mono text-ash mt-1">Confidence: {worstTrade.confidence}% · {formatDate(worstTrade.exitTime)}</div>
              </div>
            </div>
          </div>

          {/* Trade history table */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-iron">
              <span className="text-xs font-mono text-ash tracking-widest">TRADE HISTORY</span>
              <div className="flex gap-1">
                {(["all", "wins", "losses"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded text-[10px] font-mono tracking-widest transition-colors ${
                      filter === f ? "bg-gold/15 text-gold border border-gold/30" : "text-ash hover:text-parchment border border-iron"
                    }`}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-iron">
                    {["MARKET", "OUTCOME", "ENTRY", "EXIT", "SIZE", "P&L", "CONF.", "CATEGORY", "DATE", "CHAIN"].map((h) => (
                      <th key={h} className="px-4 py-2 text-left text-[10px] font-mono text-ash tracking-widest whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr key={t.id} className="border-b border-iron/40 table-row-hover transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-parchment max-w-[200px] truncate">{t.market}</td>
                      <td className="px-4 py-3 text-xs font-mono text-ash">{t.outcome}</td>
                      <td className="px-4 py-3 text-xs font-mono text-ash">{t.entryPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-ash">{t.exitPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-ash">{t.size}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono font-semibold" style={{ color: t.pnl >= 0 ? "#2ECC8F" : "#E84545" }}>
                          {t.pnl >= 0 ? "+" : ""}{t.pnl.toFixed(2)} ({t.pnlPct >= 0 ? "+" : ""}{t.pnlPct.toFixed(1)}%)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono" style={{ color: t.confidence >= 75 ? "#2ECC8F" : "#C9A84C" }}>{t.confidence}%</td>
                      <td className="px-4 py-3 text-[10px] font-mono text-ash uppercase">{t.category}</td>
                      <td className="px-4 py-3 text-[10px] font-mono text-ash whitespace-nowrap">{formatDate(t.exitTime)}</td>
                      <td className="px-4 py-3"><ChainBadge chain={t.chain} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
