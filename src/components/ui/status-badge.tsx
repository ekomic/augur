"use client";

type AgentStatus = "ACTIVE" | "SCANNING" | "EXECUTING" | "IDLE";
type Phase = "SCANNING" | "DETECTED" | "ANALYZING" | "SCORING" | "DECIDING" | "EXECUTING" | "SETTLED" | "IDLE";

const PHASE_COLORS: Record<Phase, string> = {
  SCANNING: "text-gold",
  DETECTED: "text-amber",
  ANALYZING: "text-amber",
  SCORING: "text-molten",
  DECIDING: "text-molten",
  EXECUTING: "text-prophecy",
  SETTLED: "text-prophecy",
  IDLE: "text-ash",
};

const PHASE_BG: Record<Phase, string> = {
  SCANNING: "bg-gold/10",
  DETECTED: "bg-amber/10",
  ANALYZING: "bg-amber/10",
  SCORING: "bg-molten/10",
  DECIDING: "bg-molten/10",
  EXECUTING: "bg-prophecy/10",
  SETTLED: "bg-prophecy/10",
  IDLE: "bg-ash/10",
};

export function PhaseBadge({ phase }: { phase: Phase }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-semibold ${PHASE_COLORS[phase]} ${PHASE_BG[phase]}`}>
      [{phase}]
    </span>
  );
}

export function AgentStatusIndicator({ status }: { status: AgentStatus }) {
  const colors: Record<AgentStatus, string> = {
    ACTIVE: "bg-prophecy",
    SCANNING: "bg-gold",
    EXECUTING: "bg-amber",
    IDLE: "bg-ash",
  };
  const labels: Record<AgentStatus, string> = {
    ACTIVE: "ACTIVE",
    SCANNING: "SCANNING",
    EXECUTING: "EXECUTING",
    IDLE: "IDLE",
  };

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${colors[status]} status-dot`} />
      <span className="text-xs font-mono font-semibold text-parchment tracking-widest">{labels[status]}</span>
    </div>
  );
}

export function ChainBadge({ chain }: { chain: string }) {
  const colors: Record<string, string> = {
    ethereum: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    base: "text-blue-300 bg-blue-300/10 border-blue-300/20",
    arbitrum: "text-sky-400 bg-sky-400/10 border-sky-400/20",
    arc: "text-gold bg-gold/10 border-gold/20",
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono border ${colors[chain] ?? "text-ash bg-ash/10 border-ash/20"}`}>
      {chain.toUpperCase()}
    </span>
  );
}

export function ImpactBadge({ impact }: { impact: "bullish" | "bearish" | "neutral" }) {
  const map = {
    bullish: "text-prophecy bg-prophecy/10 border-prophecy/20",
    bearish: "text-omen bg-omen/10 border-omen/20",
    neutral: "text-ash bg-ash/10 border-ash/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono border ${map[impact]}`}>
      {impact === "bullish" ? "▲ BULL" : impact === "bearish" ? "▼ BEAR" : "◆ NEUTRAL"}
    </span>
  );
}
