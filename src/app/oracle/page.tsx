"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { MOCK_ORACLE_PREDICTIONS } from "@/lib/mock-data";
import { ConfidenceArc } from "@/components/ui/confidence-arc";

// Maps oracle prediction IDs to signal IDs for unlock endpoint
const ORACLE_TO_SIGNAL: Record<string, string> = {
  "oracle-001": "sig-001",
  "oracle-002": "sig-002",
  "oracle-003": "sig-005",
  "oracle-004": "sig-006",
  "oracle-005": "sig-004",
};

const CATEGORY_COLORS: Record<string, string> = {
  monetary: "text-gold border-gold/30 bg-gold/5",
  geopolitical: "text-omen border-omen/30 bg-omen/5",
  crypto: "text-prophecy border-prophecy/30 bg-prophecy/5",
  equities: "text-amber border-amber/30 bg-amber/5",
  commodities: "text-molten border-molten/30 bg-molten/5",
};

function ShareCard({ prediction }: { prediction: typeof MOCK_ORACLE_PREDICTIONS[0] }) {
  const [copied, setCopied] = useState(false);
  const [followed, setFollowed] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [fullReasoning, setFullReasoning] = useState<string[]>([]);

  const signalId = ORACLE_TO_SIGNAL[prediction.id];

  const shareText = `AUGUR predicts: "${prediction.market}" → ${prediction.predictedOutcome} (${prediction.confidence}% confidence)\n\nTime horizon: ${prediction.timeHorizon}\n\n"${prediction.reasoning.slice(0, 120)}..."\n\n#AUGUR #PredictionMarkets #Web3`;

  const handleShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUnlock = async () => {
    if (unlocked || !signalId) return;
    setUnlocking(true);
    try {
      // In demo mode this returns freely. In live mode the server returns 402
      // and the x402 client (GatewayClient) auto-pays 0.001 USDC from Gateway balance.
      const res = await fetch(`/api/signals/${signalId}/unlock`);
      if (res.ok) {
        const data = await res.json();
        setFullReasoning(data.reasoning ?? []);
        setUnlocked(true);
      }
    } catch {
      // silently fail — demo mode always succeeds
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="card card-hover p-6 flex flex-col gap-4 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className={`inline-flex items-center text-[10px] font-mono px-2 py-0.5 rounded border mb-2 ${CATEGORY_COLORS[prediction.category]}`}>
            {prediction.category.toUpperCase()}
          </span>
          <h3 className="text-sm font-mono text-parchment leading-snug">{prediction.market}</h3>
        </div>
        <div className="shrink-0">
          <ConfidenceArc value={prediction.confidence} size={72} strokeWidth={5} />
        </div>
      </div>

      {/* Predicted outcome */}
      <div className="p-3 bg-gold/5 border border-gold/20 rounded">
        <div className="text-[10px] font-mono text-ash tracking-widest mb-1">AUGUR PREDICTION</div>
        <div className="text-base font-cinzel font-bold text-gold">{prediction.predictedOutcome}</div>
        <div className="text-[10px] font-mono text-ash mt-1">Time horizon: {prediction.timeHorizon}</div>
      </div>

      {/* Odds comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-obsidian rounded border border-iron text-center">
          <div className="text-[10px] font-mono text-ash mb-1">MARKET ODDS</div>
          <div className="text-lg font-mono font-bold text-parchment">{(prediction.currentOdds * 100).toFixed(0)}%</div>
        </div>
        <div className="p-3 bg-obsidian rounded border border-iron text-center">
          <div className="text-[10px] font-mono text-ash mb-1">AUGUR ENTRY</div>
          <div className="text-lg font-mono font-bold text-gold">{(prediction.augurEntry * 100).toFixed(0)}%</div>
        </div>
      </div>

      {/* Reasoning / Unlock */}
      {unlocked ? (
        <div className="space-y-1.5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono text-prophecy tracking-widest">✓ FULL REASONING UNLOCKED · 0.001 USDC</span>
          </div>
          {fullReasoning.map((step, i) => (
            <div key={i} className="flex gap-2 text-xs font-mono text-ash leading-relaxed">
              <span className="text-gold shrink-0">{i + 1}.</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-mono text-ash leading-relaxed">{prediction.reasoning}</p>
          {signalId && (
            <button
              onClick={handleUnlock}
              disabled={unlocking}
              className="w-full py-2 border border-gold/30 rounded text-[10px] font-mono text-gold hover:bg-gold/10 transition-all tracking-widest disabled:opacity-50"
            >
              {unlocking ? "UNLOCKING..." : "🔓 UNLOCK FULL REASONING · 0.001 USDC"}
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-iron">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFollowed(!followed)}
            className={`px-3 py-1.5 rounded text-[10px] font-mono tracking-widest transition-all ${
              followed
                ? "bg-gold/15 text-gold border border-gold/30"
                : "border border-iron text-ash hover:text-parchment hover:border-iron/80"
            }`}
          >
            {followed ? "✓ FOLLOWING" : "+ FOLLOW"}
          </button>
          <span className="text-[10px] font-mono text-ash">{prediction.followers.toLocaleString()} followers</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 border border-iron rounded text-[10px] font-mono text-ash hover:text-parchment transition-colors"
          >
            {copied ? "✓ COPIED" : "COPY"}
          </button>
          <button
            onClick={handleShare}
            className="px-3 py-1.5 bg-[#1DA1F2]/10 border border-[#1DA1F2]/30 rounded text-[10px] font-mono text-[#1DA1F2] hover:bg-[#1DA1F2]/20 transition-colors"
          >
            SHARE ↗
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OraclePage() {
  const [visitorCount] = useState(4827 + Math.floor(Math.random() * 100));

  return (
    <PageShell>
      <div className="min-h-[calc(100vh-56px)] bg-obsidian">
        {/* Header */}
        <div className="border-b border-iron bg-void/50 px-6 py-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold/10 border border-gold/20 rounded-full mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-prophecy status-dot" />
              <span className="text-[10px] font-mono text-ash tracking-widest">PUBLIC ORACLE · NO LOGIN REQUIRED</span>
            </div>
            <h1 className="font-cinzel font-black text-3xl text-parchment tracking-widest mb-2">
              AUGUR ORACLE
            </h1>
            <p className="text-sm font-mono text-ash max-w-lg mx-auto">
              AUGUR&apos;s top 5 highest-conviction predictions. Updated in real time as the agent analyzes macro signals.
            </p>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="text-center">
                <div className="text-xl font-mono font-bold text-gold">{visitorCount.toLocaleString()}</div>
                <div className="text-[10px] font-mono text-ash">visitors today</div>
              </div>
              <div className="h-8 w-px bg-iron" />
              <div className="text-center">
                <div className="text-xl font-mono font-bold text-parchment">{MOCK_ORACLE_PREDICTIONS.length}</div>
                <div className="text-[10px] font-mono text-ash">active predictions</div>
              </div>
              <div className="h-8 w-px bg-iron" />
              <div className="text-center">
                <div className="text-xl font-mono font-bold text-prophecy">73.2%</div>
                <div className="text-[10px] font-mono text-ash">historical accuracy</div>
              </div>
            </div>
          </div>
        </div>

        {/* Predictions grid */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs font-mono text-ash tracking-widest">TOP PREDICTIONS BY CONVICTION</span>
            <span className="text-[10px] font-mono text-ash">Last updated: just now</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MOCK_ORACLE_PREDICTIONS.map((pred, i) => (
              <div key={pred.id} className="relative">
                {/* Rank badge */}
                <div className="absolute -top-2 -left-2 z-10 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                  <span className="text-[10px] font-cinzel font-bold text-obsidian">{i + 1}</span>
                </div>
                <ShareCard prediction={pred} />
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-10 card p-8 text-center border-gold/20">
            <div className="font-cinzel font-bold text-xl text-parchment mb-2">Want AUGUR trading for you?</div>
            <p className="text-sm font-mono text-ash mb-6 max-w-md mx-auto">
              Launch the full agent to monitor 847+ macro signals and execute positions automatically with Circle USDC settlement.
            </p>
            <a
              href="/dashboard"
              className="inline-block px-8 py-3 bg-gold text-obsidian font-cinzel font-bold text-sm tracking-widest rounded hover:bg-amber transition-all"
              style={{ boxShadow: "0 0 20px rgba(201,168,76,0.3)" }}
            >
              LAUNCH AGENT →
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
