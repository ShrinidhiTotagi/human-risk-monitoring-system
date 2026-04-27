import useCountUp from "../hooks/useCountUp";

export default function StatCard({ icon, label, value, color = "#00ff9f", suffix = "" }) {
  const numeric = typeof value === "number" ? value : parseInt(value) || 0;
  const animated = useCountUp(numeric);

  return (
    <div className="stat-card" style={{ "--accent": color }}>
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value" style={{ color }}>{animated}{suffix}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-bar">
        <div className="stat-bar-fill" style={{ width: `${Math.min(numeric, 100)}%`, background: color }} />
      </div>
    </div>
  );
}
