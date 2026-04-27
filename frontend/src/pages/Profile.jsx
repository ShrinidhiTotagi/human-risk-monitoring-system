import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getProfile, updateProfile } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;

  const [profile, setProfile] = useState(null);
  const [form, setForm]       = useState({ name: "", email: "", role: "", department: "" });
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    getProfile(uid).then(r => {
      setProfile(r.data);
      setForm({ name: r.data.name || "", email: r.data.email || "", role: r.data.role || "", department: r.data.department || "" });
    }).catch(() => {});
  }, [uid]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(uid, form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      const r = await getProfile(uid);
      setProfile(r.data);
    } catch { }
    finally { setSaving(false); }
  };

  const riskColor = !profile ? "#00ff9f"
    : profile.risk_score < 40 ? "#00ff9f"
    : profile.risk_score < 70 ? "#f59e0b" : "#ef4444";

  const stats = profile?.stats || {};

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Profile</h1>
            <p className="page-sub">Manage your identity and view your security history</p>
          </div>
        </div>

        <div className="profile-grid">
          <div className="card profile-card">
            <h3>Identity</h3>
            <div className="profile-avatar">{form.name ? form.name[0].toUpperCase() : "?"}</div>
            <form onSubmit={handleSave} className="profile-form">
              <div className="profile-field">
                <label>Full Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" />
              </div>
              <div className="profile-field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" />
              </div>
              <div className="profile-field">
                <label>Role</label>
                <input value={form.role} readOnly style={{ opacity: 0.6, cursor: "not-allowed" }} />
              </div>
              <div className="profile-field">
                <label>Department</label>
                <input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. IT Security" />
              </div>
              <button type="submit" className="btn-primary" disabled={saving} style={{ marginTop: 8 }}>
                {saving ? "Saving..." : saved ? "✅ Saved!" : "Save Profile"}
              </button>
            </form>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="card">
              <h3>Current Risk Score</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 8 }}>
                <div style={{ fontSize: 56, fontWeight: 900, color: riskColor, lineHeight: 1 }}>
                  {profile?.risk_score ?? 0}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: riskColor }}>
                    {!profile || profile.risk_score < 40 ? "SAFE" : profile.risk_score < 70 ? "WARNING" : "THREAT"}
                  </div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>out of 100</div>
                </div>
              </div>
              <div className="risk-bar-wrap" style={{ marginTop: 16 }}>
                <div className="risk-bar-track">
                  <div className="risk-bar-fill" style={{ width: `${profile?.risk_score ?? 0}%`, background: riskColor }} />
                </div>
              </div>
            </div>

            <div className="card">
              <h3>Security Statistics</h3>
              <div className="profile-stats-grid">
                <div className="profile-stat">
                  <span className="profile-stat-val" style={{ color: "#60a5fa" }}>{stats.total_events ?? 0}</span>
                  <span className="profile-stat-label">Total Events</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat-val" style={{ color: "#f87171" }}>{stats.phishing_caught ?? 0}</span>
                  <span className="profile-stat-label">Phishing URLs Hit</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat-val" style={{ color: "#fb923c" }}>{stats.creds_submitted ?? 0}</span>
                  <span className="profile-stat-label">Credentials Submitted</span>
                </div>
                <div className="profile-stat">
                  <span className="profile-stat-val" style={{ color: "#a78bfa" }}>{stats.total_risk_accumulated ?? 0}</span>
                  <span className="profile-stat-label">Total Risk Accumulated</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3>Privacy Notice</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {[
                  { icon: "✅", text: "Behavior metadata is tracked (page visits, form interactions, downloads)." },
                  { icon: "🚫", text: "Passwords, message content, and personal data are NEVER stored or transmitted." },
                  { icon: "🔒", text: "All data is used solely for security awareness and risk scoring." },
                  { icon: "👁", text: "You can view all your logged events on the Dashboard at any time." },
                ].map((t, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{t.icon}</span>
                    <span style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>{t.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3>Security Tips</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {[
                  { icon: "🔍", tip: "Always check the sender's email domain before clicking any link." },
                  { icon: "🔒", tip: "Never enter credentials on a page you reached via an email link." },
                  { icon: "📱", tip: "Enable 2FA on all accounts — OTPs should never be shared via email." },
                  { icon: "🌐", tip: "Look for HTTPS and the exact domain name in your browser's address bar." },
                  { icon: "⚡", tip: "Urgency and threats in emails are the #1 sign of phishing." },
                ].map((t, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{t.icon}</span>
                    <span style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>{t.tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
