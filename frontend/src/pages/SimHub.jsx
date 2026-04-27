import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getSimStats } from "../services/api";
import { useAuth } from "../context/AuthContext";

const sims = [
  { id: "paypal",    icon: "💳", brand: "PayPal",        subject: "Your account has been compromised",          risk: "HIGH",     riskColor: "#ef4444", tag: "Account Takeover" },
  { id: "microsoft", icon: "🪟", brand: "Microsoft 365", subject: "Your password expires in 24 hours",          risk: "HIGH",     riskColor: "#ef4444", tag: "Credential Harvest" },
  { id: "amazon",    icon: "📦", brand: "Amazon",        subject: "Action required: Unusual order detected",    risk: "MEDIUM",   riskColor: "#f59e0b", tag: "Fake Alert" },
  { id: "bank",      icon: "🏦", brand: "Chase Bank",    subject: "Verify your identity — OTP required",        risk: "CRITICAL", riskColor: "#ef4444", tag: "OTP Theft" },
  { id: "it",        icon: "🖥️", brand: "IT Department", subject: "Mandatory: Reset your corporate password",   risk: "HIGH",     riskColor: "#ef4444", tag: "Internal Spear Phish" },
];

export default function SimHub() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;
  const [stats, setStats] = useState({});

  useEffect(() => {
    getSimStats(uid).then(r => setStats(r.data)).catch(() => {});
  }, [uid]);

  const completedCount = sims.filter(s => stats[s.id]?.clicked || stats[s.id]?.submitted).length;
  const allDone = completedCount === sims.length;

  return (
    <div className="dashboard page-loaded">
      <Navbar />
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Phishing Simulations</h1>
          <p className="dash-sub">Click any simulation to experience a real-world phishing attack scenario</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="sim-progress-badge">
            <span style={{ color: "#00ff9f", fontWeight: 700 }}>{completedCount}</span>
            <span style={{ color: "#334155" }}> / {sims.length} completed</span>
          </div>
          {allDone && (
            <button className="btn-primary" onClick={() => navigate("/sim-report")}>
              📊 View Full Report →
            </button>
          )}
          {!allDone && completedCount > 0 && (
            <button className="btn-ghost" onClick={() => navigate("/sim-report")}>
              View Partial Report
            </button>
          )}
        </div>
      </div>

      {completedCount > 0 && (
        <div style={{ padding: "12px 28px 0" }}>
          <div className="sim-progress-bar-track">
            <div className="sim-progress-bar-fill" style={{ width: `${(completedCount / sims.length) * 100}%` }} />
          </div>
        </div>
      )}

      <div className="sim-hub-grid">
        {sims.map((s) => {
          const st = stats[s.id] || {};
          const done = st.clicked || st.submitted;
          const failed = st.submitted;
          return (
            <div key={s.id} className={`sim-hub-card ${done ? "sim-done" : ""}`} onClick={() => navigate(`/sim/${s.id}`)}>
              <div className="sim-hub-top">
                <span className="sim-hub-icon">{s.icon}</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {done && (
                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 20, border: "1px solid", color: failed ? "#ef4444" : "#f59e0b", borderColor: failed ? "#ef4444" : "#f59e0b" }}>
                      {failed ? "FAILED" : "PARTIAL"}
                    </span>
                  )}
                  <span className="sim-hub-risk" style={{ color: s.riskColor, borderColor: s.riskColor }}>{s.risk}</span>
                </div>
              </div>
              <div className="sim-hub-brand">{s.brand}</div>
              <div className="sim-hub-subject">"{s.subject}"</div>
              <div className="sim-hub-tag">{s.tag}</div>
              <button className="sim-hub-btn">{done ? "Retry Simulation →" : "Launch Simulation →"}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
