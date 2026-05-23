"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ParticleField } from "@/components/landing/particle-field";
import { TICKER_EVENTS, MOCK_SIGNALS } from "@/lib/mock-data";

const STATS = [
  { label: "Markets Monitored", value: "847" },
  { label: "Win Rate", value: "73.2%" },
  { label: "Avg Confidence", value: "78.4%" },
  { label: "Total Trades", value: "41" },
];

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [activeSignalIdx, setActiveSignalIdx] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActiveSignalIdx((i) => (i + 1) % MOCK_SIGNALS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-obsidian overflow-hidden flex flex-col">
      {mounted && <ParticleField />}
      <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(201,168,76,0.06) 0%, transparent 70%)" }} />

      <header className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <Image src="/augurlogo.jpg" alt="AUGUR" width={32} height={32} className="rounded" />
          <span className="font-cinzel font-bold text-gold tracking-widest text-sm">AUGUR</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/oracle" className="text-xs font-mono text-ash hover:text-parchment transition-colors tracking-widest">ORACLE</Link>
          <Link href="/analytics" className="text-xs font-mono text-ash hover:text-parchment transition-colors tracking-widest">ANALYTICS</Link>
          <Link href="/dashboard" className="px-4 py-2 bg-gold/10 border border-gold/40 rounded text-xs font-mono text-gold hover:bg-gold/20 transition-all tracking-widest">LAUNCH AGENT →</Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="mb-8 relative">
          <div className="absolute inset-0 rounded-full blur-2xl" style={{ background: "radial-gradient(circle, rgba(201,168,76,0.3) 0%, transparent 70%)" }} />
          <Image src="/augurlogo.jpg" alt="AUGUR" width={96} height={96} className="relative rounded-xl border border-gold/30" style={{ boxShadow: "0 0 40px rgba(201,168,76,0.3)" }} />
        </div>

        <h1 className="font-cinzel font-black text-5xl md:text-7xl text-parchment mb-4 tracking-wider" style={{ textShadow: "0 0 60px rgba(201,168,76,0.2)" }}>AUGUR</h1>
        <p className="font-cinzel text-lg md:text-xl text-gold mb-2 tracking-widest">The Market Speaks. AUGUR Listens First.</p>
        <p className="text-ash font-mono text-sm mb-12 max-w-lg">Autonomous AI prediction market intelligence. Monitors macro events, forms probabilistic views, executes positions with stablecoin-native settlement.</p>

        <Link href="/dashboard" className="group relative px-10 py-4 bg-gold text-obsidian font-cinzel font-bold text-sm tracking-widest rounded hover:bg-amber transition-all duration-200 mb-4" style={{ boxShadow: "0 0 30px rgba(201,168,76,0.4)" }}>
          LAUNCH AGENT <span className="ml-2 group-hover:translate-x-1 inline-block transition-transform">→</span>
        </Link>
        <Link href="/oracle" className="text-xs font-mono text-ash hover:text-gold transition-colors tracking-widest">VIEW PUBLIC PREDICTIONS →</Link>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-2xl">
          {STATS.map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <div className="font-cinzel font-bold text-2xl text-gold">{s.value}</div>
              <div className="text-xs font-mono text-ash mt-1 tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 w-full max-w-2xl card p-4 border-gold/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-prophecy status-dot" />
            <span className="text-xs font-mono text-ash tracking-widest">LIVE SIGNAL FEED</span>
          </div>
          {mounted && (
            <div className="animate-fade-in-up">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-parchment font-mono truncate">{MOCK_SIGNALS[activeSignalIdx].title}</p>
                  <p className="text-xs text-ash mt-1 font-mono">{MOCK_SIGNALS[activeSignalIdx].source} · {MOCK_SIGNALS[activeSignalIdx].category.toUpperCase()}</p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-lg font-mono font-bold" style={{ color: MOCK_SIGNALS[activeSignalIdx].confidence >= 75 ? "#2ECC8F" : "#C9A84C" }}>{MOCK_SIGNALS[activeSignalIdx].confidence}%</div>
                  <div className="text-xs text-ash font-mono">confidence</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <div className="relative z-10 border-t border-iron bg-void/80 py-2 overflow-hidden">
        <div className="ticker-wrap">
          <div className="ticker-content text-xs font-mono text-ash">
            {[...TICKER_EVENTS, ...TICKER_EVENTS].map((event, i) => (
              <span key={i} className="mx-8"><span className="text-gold">◆</span> {event}</span>
            ))}
          </div>
        </div>
      </div>

      <footer className="relative z-10 border-t border-iron bg-void/60 px-8 py-4 flex items-center justify-between">
        <span className="text-xs font-mono text-ash">AUGUR v1.0 · Powered by Claude AI · Circle USDC Settlement</span>
        <span className="text-xs font-mono text-ash">Built on Arc · Polymarket · Circle CCTP</span>
      </footer>
    </div>
  );
}
