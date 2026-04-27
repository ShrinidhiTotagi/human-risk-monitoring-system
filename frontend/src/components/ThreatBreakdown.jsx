export default function ThreatBreakdown({ logs }) {
  const total = logs.length || 1;
  const phishing = logs.filter(l => l.prediction === 1).length;
  const creds = logs.filter(l => l.event === "CREDENTIAL_SUBMIT").length;
  const safe = logs.filter(l => l.prediction === 0 && l.event !== "CREDENTIAL_SUBMIT").length;

  const bars = [
    { label: "Phishing URLs", count: phishing, color: "#ef4444", pct: Math.round((phishing / total) * 100) },
    { label: "Credential Submits", count: creds, color: "#fb923c", pct: Math.round((creds / total) * 100) },
    { label: "Safe Browsing", count: safe, color: "#00ff9f", pct: Math.round((safe / total) * 100) },
  ];

  return (
    <div className="breakdown-wrap">
      {bars.map(b => (
        <div key={b.label} className="breakdown-row">
          <div className="breakdown-meta">
            <span className="breakdown-label">{b.label}</span>
            <span className="breakdown-count" style={{ color: b.color }}>{b.count}</span>
          </div>
          <div className="breakdown-track">
            <div className="breakdown-fill" style={{
              width: `${b.pct}%`,
              background: b.color,
              boxShadow: `0 0 8px ${b.color}60`
            }} />
          </div>
          <span className="breakdown-pct">{b.pct}%</span>
        </div>
      ))}
    </div>
  );
}
