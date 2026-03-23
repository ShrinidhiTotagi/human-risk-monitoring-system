export default function RiskRing({ score }) {
  const radius = 70;
  const stroke = 10;
  const normalized = 2 * Math.PI * radius;
  const offset = normalized - (score / 100) * normalized;

  return (
    <svg width="180" height="180">
      <circle
        cx="90"
        cy="90"
        r={radius}
        stroke="#222"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx="90"
        cy="90"
        r={radius}
        stroke="#00ff9f"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={normalized}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "0.5s" }}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24">
        {score}
      </text>
    </svg>
  );
}