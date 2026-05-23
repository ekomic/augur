"use client";

interface ConfidenceArcProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  label?: boolean;
}

export function ConfidenceArc({ value, size = 64, strokeWidth = 5, label = true }: ConfidenceArcProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = radius * Math.PI; // half circle
  const progress = (value / 100) * circumference;

  const color =
    value >= 80 ? "#2ECC8F" :
    value >= 60 ? "#C9A84C" :
    value >= 40 ? "#E8B94F" :
    "#E84545";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size / 2 + strokeWidth }}>
      <svg
        width={size}
        height={size / 2 + strokeWidth}
        viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`}
        style={{ filter: `drop-shadow(0 0 4px ${color}66)` }}
      >
        {/* Background arc */}
        <path
          d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
          fill="none"
          stroke="#1E2130"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <path
          d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
        />
      </svg>
      {label && (
        <span
          className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs font-mono font-semibold"
          style={{ color, fontSize: size < 50 ? "0.6rem" : "0.75rem" }}
        >
          {value}%
        </span>
      )}
    </div>
  );
}
