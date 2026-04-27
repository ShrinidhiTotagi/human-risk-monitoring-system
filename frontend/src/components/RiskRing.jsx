import useCountUp from "../hooks/useCountUp";

export default function RiskRing({ score }) {
  const animated = useCountUp(score, 800);
  const radius = 72;
  const stroke = 11;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;
  const color = animated < 40 ? "#00ff9f" : animated < 70 ? "#f59e0b" : "#ef4444";
  const glowColor = animated < 40 ? "rgba(0,255,159,0.4)" : animated < 70 ? "rgba(245,158,11,0.4)" : "rgba(239,68,68,0.5)";

  return (
    <div className="risk-ring-wrap">
      <svg width="200" height="200" className="risk-ring-svg">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Track */}
        <circle cx="100" cy="100" r={radius} stroke="#0f2040" strokeWidth={stroke} fill="none" />
        {/* Progress */}
        <circle
          cx="100" cy="100" r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          filter="url(#glow)"
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.5s ease" }}
        />
        {/* Score */}
        <text x="100" y="92" textAnchor="middle" fill={color} fontSize="40" fontWeight="900"
          style={{ transition: "fill 0.5s", fontFamily: "Segoe UI, sans-serif" }}>
          {animated}
        </text>
        <text x="100" y="116" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="500">
          RISK SCORE
        </text>
      </svg>
      <div className="ring-glow" style={{ background: glowColor }} />
    </div>
  );
}
