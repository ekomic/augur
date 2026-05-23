"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/page-shell";

const CATEGORIES = [
  { id: "monetary", label: "Monetary Policy", desc: "Fed decisions, interest rates, CPI data" },
  { id: "geopolitical", label: "Geopolitical", desc: "Conflicts, elections, trade policy" },
  { id: "crypto", label: "Crypto Native", desc: "BTC/ETH price, protocol upgrades, ETF flows" },
  { id: "equities", label: "Equities", desc: "S&P 500, earnings, sector rotations" },
  { id: "commodities", label: "Commodities", desc: "Oil, gold, agricultural markets" },
];

const RISK_LEVELS = [
  { id: "conservative", label: "CONSERVATIVE", desc: "Max 25 USDC per position · 80%+ confidence only", color: "text-prophecy" },
  { id: "balanced", label: "BALANCED", desc: "Max 100 USDC per position · 70%+ confidence", color: "text-gold" },
  { id: "aggressive", label: "AGGRESSIVE", desc: "Max 500 USDC per position · 60%+ confidence", color: "text-omen" },
];

export default function ConfigurePage() {
  const [risk, setRisk] = useState("balanced");
  const [maxPosition, setMaxPosition] = useState(100);
  const [threshold, setThreshold] = useState(70);
  const [autoExecute, setAutoExecute] = useState(true);
  const [loopInterval, setLoopInterval] = useState(15);
  const [enabledCategories, setEnabledCategories] = useState<Set<string>>(
    new Set(["monetary", "geopolitical", "crypto", "equities", "commodities"])
  );
  const [saved, setSaved] = useState(false);

  const toggleCategory = (id: string) => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <PageShell>
      <div className="min-h-[calc(100vh-56px)] bg-obsidian">
        <div className="border-b border-iron bg-void/50 px-6 py-4">
          <div className="max-w-3xl mx-auto">
            <h1 className="font-cinzel font-bold text-xl text-parchment tracking-widest">AGENT CONFIGURATION</h1>
            <p className="text-xs font-mono text-ash mt-1">Tune AUGUR&apos;s behavior, risk tolerance, and execution parameters</p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">

          {/* Wallet */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">CIRCLE WALLET</h2>
            <div className="flex items-center justify-between p-4 bg-obsidian rounded border border-iron">
              <div>
                <div className="text-xs font-mono text-ash mb-1">AGENT WALLET ADDRESS</div>
                <div className="text-sm font-mono text-parchment">0x7f3a...d291 <span className="text-ash">(Circle Programmable Wallet)</span></div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-ash mb-1">BALANCE</div>
                <div className="text-lg font-mono font-bold text-gold">2,847.50 <span className="text-xs text-ash">USDC</span></div>
              </div>
            </div>
            <button className="mt-3 w-full py-2.5 border border-gold/30 rounded text-xs font-mono text-gold hover:bg-gold/10 transition-colors tracking-widest">
              CONNECT / FUND WALLET VIA CIRCLE SDK
            </button>
          </section>

          {/* Risk tolerance */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">RISK TOLERANCE</h2>
            <div className="grid grid-cols-3 gap-3">
              {RISK_LEVELS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRisk(r.id)}
                  className={`p-4 rounded border text-left transition-all ${
                    risk === r.id
                      ? "border-gold/50 bg-gold/8"
                      : "border-iron hover:border-iron/80 bg-obsidian"
                  }`}
                >
                  <div className={`text-xs font-mono font-bold tracking-widest mb-1 ${risk === r.id ? r.color : "text-ash"}`}>
                    {r.label}
                  </div>
                  <div className="text-[10px] font-mono text-ash leading-snug">{r.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Position size */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">POSITION SIZING</h2>
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono text-ash">MAX POSITION SIZE</label>
                  <span className="text-sm font-mono font-bold text-parchment">{maxPosition} USDC</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={maxPosition}
                  onChange={(e) => setMaxPosition(Number(e.target.value))}
                  className="w-full h-1 bg-iron rounded appearance-none cursor-pointer"
                  style={{ accentColor: "#C9A84C" }}
                />
                <div className="flex justify-between text-[10px] font-mono text-ash mt-1">
                  <span>10 USDC</span><span>1,000 USDC</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono text-ash">CONFIDENCE THRESHOLD (min to trade)</label>
                  <span
                    className="text-sm font-mono font-bold"
                    style={{ color: threshold >= 75 ? "#2ECC8F" : threshold >= 60 ? "#C9A84C" : "#E84545" }}
                  >
                    {threshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  step={5}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full h-1 bg-iron rounded appearance-none cursor-pointer"
                  style={{ accentColor: "#C9A84C" }}
                />
                <div className="flex justify-between text-[10px] font-mono text-ash mt-1">
                  <span>50% (aggressive)</span><span>95% (ultra-selective)</span>
                </div>
              </div>
            </div>
          </section>

          {/* Categories */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">MONITORED CATEGORIES</h2>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => {
                const enabled = enabledCategories.has(cat.id);
                return (
                  <div
                    key={cat.id}
                    className={`flex items-center justify-between p-3 rounded border cursor-pointer transition-all ${
                      enabled ? "border-gold/25 bg-gold/5" : "border-iron bg-obsidian"
                    }`}
                    onClick={() => toggleCategory(cat.id)}
                  >
                    <div>
                      <div className={`text-xs font-mono font-semibold ${enabled ? "text-parchment" : "text-ash"}`}>
                        {cat.label}
                      </div>
                      <div className="text-[10px] font-mono text-ash mt-0.5">{cat.desc}</div>
                    </div>
                    <div className={`w-10 h-5 rounded-full transition-colors relative ${enabled ? "bg-gold" : "bg-iron"}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-obsidian transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Execution mode */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">EXECUTION MODE</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-obsidian rounded border border-iron">
                <div>
                  <div className="text-xs font-mono text-parchment font-semibold">AUTO-EXECUTE</div>
                  <div className="text-[10px] font-mono text-ash mt-0.5">Agent executes trades automatically above confidence threshold</div>

                </div>
                <div
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${autoExecute ? "bg-gold" : "bg-iron"}`}
                  onClick={() => setAutoExecute(!autoExecute)}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-obsidian transition-transform ${autoExecute ? "translate-x-7" : "translate-x-1"}`} />
                </div>
              </div>

              {!autoExecute && (
                <div className="p-3 bg-amber/5 border border-amber/20 rounded text-xs font-mono text-amber animate-fade-in-up">
                  ⚠ HUMAN-IN-THE-LOOP MODE: Agent will queue decisions for your approval before executing.
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono text-ash">AGENT LOOP INTERVAL</label>
                  <span className="text-sm font-mono font-bold text-parchment">{loopInterval} min</span>
                </div>
                <div className="flex gap-2">
                  {[5, 15, 30, 60].map((v) => (
                    <button
                      key={v}
                      onClick={() => setLoopInterval(v)}
                      className={`flex-1 py-2 rounded border text-xs font-mono transition-colors ${
                        loopInterval === v
                          ? "border-gold/40 bg-gold/10 text-gold"
                          : "border-iron text-ash hover:text-parchment"
                      }`}
                    >
                      {v}m
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="card p-6">
            <h2 className="font-cinzel font-semibold text-sm text-gold tracking-widest mb-4">NOTIFICATIONS</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-obsidian rounded border border-iron">
                <div className="text-xs font-mono text-parchment font-semibold mb-2">TELEGRAM</div>
                <input
                  type="text"
                  placeholder="@your_handle"
                  className="w-full bg-void border border-iron rounded px-3 py-2 text-xs font-mono text-parchment placeholder-ash focus:outline-none focus:border-gold/40"
                />
              </div>
              <div className="p-4 bg-obsidian rounded border border-iron">
                <div className="text-xs font-mono text-parchment font-semibold mb-2">EMAIL</div>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full bg-void border border-iron rounded px-3 py-2 text-xs font-mono text-parchment placeholder-ash focus:outline-none focus:border-gold/40"
                />
              </div>
            </div>
          </section>

          {/* Save */}
          <button
            onClick={handleSave}
            className={`w-full py-4 rounded font-cinzel font-bold text-sm tracking-widest transition-all ${
              saved
                ? "bg-prophecy/20 border border-prophecy/40 text-prophecy"
                : "bg-gold text-obsidian hover:bg-amber"
            }`}
            style={!saved ? { boxShadow: "0 0 20px rgba(201,168,76,0.3)" } : {}}
          >
            {saved ? "✓ CONFIGURATION SAVED" : "SAVE CONFIGURATION"}
          </button>
        </div>
      </div>
    </PageShell>
  );
}
