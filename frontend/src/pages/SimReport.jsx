import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import Navbar from "../components/Navbar";
import { getSimStats } from "../services/api";
import { useAuth } from "../context/AuthContext";

const SIM_META = {
  paypal:    { label: "PayPal",     icon: "💳", tag: "Account Takeover",      color: "#003087" },
  microsoft: { label: "Microsoft",  icon: "🪟", tag: "Credential Harvest",    color: "#0078d4" },
  amazon:    { label: "Amazon",     icon: "📦", tag: "Fake Alert",            color: "#ff9900" },
  bank:      { label: "Chase Bank", icon: "🏦", tag: "OTP Theft",             color: "#117a65" },
  it:        { label: "IT Portal",  icon: "🖥️", tag: "Internal Spear Phish", color: "#334155" },
};

export default function SimReport() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getSimStats(uid).then(r => setStats(r.data)).catch(() => {});
  }, [uid]);

  if (!stats) {
    return (
      <div className="dashboard page-loaded">
        <Navbar />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, color: "#334155", fontSize: 14 }}>
          Loading report...
        </div>
      </div>
    );
  }

  const simKeys = Object.keys(SIM_META);
  const totalSims = simKeys.length;
  const clickedCount   = simKeys.filter(k => stats[k]?.clicked).length;
  const submittedCount = simKeys.filter(k => stats[k]?.submitted).length;
  const safeCount      = totalSims - clickedCount;

  const overallScore = Math.round(((totalSims - submittedCount) / totalSims) * 100);
  const grade = overallScore >= 80 ? "A" : overallScore >= 60 ? "B" : overallScore >= 40 ? "C" : "D";
  const gradeColor = overallScore >= 80 ? "#00ff9f" : overallScore >= 60 ? "#f59e0b" : "#ef4444";

  const radarData = simKeys.map(k => ({
    sim: SIM_META[k].label,
    resistance: stats[k]?.submitted ? 0 : stats[k]?.clicked ? 40 : 100,
  }));

  return (
    <div className="dashboard page-loaded">
      <Navbar />
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Simulation Report</h1>
          <p className="dash-sub">Your phishing awareness scorecard across all 5 simulations</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-ghost" onClick={() => navigate("/simulations")}>Run Again</button>
          <button className="btn-primary" onClick={() => navigate("/")}>Dashboard →</button>
        </div>
      </div>

      <div style={{ padding: "20px 28px 0", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
        <div className="card center-card" style={{ "--glow": gradeColor }}>
          <h3>Overall Grade</h3>
          <div style={{ fontSize: 80, fontWeight: 900, color: gradeColor, lineHeight: 1, marginTop: 8 }}>{grade}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: gradeColor, marginTop: 4 }}>{overallScore}%</div>
          <p style={{ fontSize: 12, color: "#475569", marginTop: 10, textAlign: "center" }}>
            {overallScore >= 80 ? "Excellent awareness! You resisted most attacks."
            : overallScore >= 60 ? "Good, but some attacks got through. Review the red flags."
            : "High risk. You fell for multiple phishing attempts."}
          </p>
        </div>

        <div className="card center-card">
          <h3>Resistance Radar</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#0d1f35" />
              <PolarAngleAxis dataKey="sim" tick={{ fill: "#475569", fontSize: 11 }} />
              <Radar dataKey="resistance" stroke={gradeColor} fill={gradeColor} fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Summary</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
            {[
              { label: "Simulations Run",       val: totalSims,      color: "#60a5fa" },
              { label: "Links Clicked",          val: clickedCount,   color: "#f59e0b" },
              { label: "Credentials Submitted",  val: submittedCount, color: "#ef4444" },
              { label: "Attacks Resisted",       val: safeCount,      color: "#00ff9f" },
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "#64748b" }}>{s.label}</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "18px 28px 32px", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14 }}>
        {simKeys.map(k => {
          const m = SIM_META[k];
          const s = stats[k] || {};
          const status = s.submitted ? "FAILED" : s.clicked ? "PARTIAL" : "PASSED";
          const statusColor = status === "PASSED" ? "#00ff9f" : status === "PARTIAL" ? "#f59e0b" : "#ef4444";
          return (
            <div key={k} className="card center-card" style={{ gap: 10 }}>
              <span style={{ fontSize: 28 }}>{m.icon}</span>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>{m.label}</div>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: 1 }}>{m.tag}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: statusColor, border: `1px solid ${statusColor}40`, borderRadius: 6, padding: "4px 12px", letterSpacing: 1 }}>
                {status}
              </div>
              <div style={{ fontSize: 11, color: "#334155", textAlign: "center", lineHeight: 1.5 }}>
                {status === "PASSED"  && "✅ You didn't click the link"}
                {status === "PARTIAL" && "⚠️ Clicked link, no credentials"}
                {status === "FAILED"  && "🚨 Credentials submitted"}
              </div>
              <button className="sim-hub-btn" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => navigate(`/sim/${k}`)}>
                Retry →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
