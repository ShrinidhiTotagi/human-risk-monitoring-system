import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { getUser } from "../services/api";

function RiskBadge({ score }) {
  let band, color;
  if (score < 20) { band = "Low"; color = "#00ff9f"; }
  else if (score < 40) { band = "Guarded"; color = "#60a5fa"; }
  else if (score < 60) { band = "Elevated"; color = "#f59e0b"; }
  else if (score < 80) { band = "High"; color = "#fb923c"; }
  else { band = "Critical"; color = "#ef4444"; }
  return <span className="risk-badge" style={{ color, borderColor: color }}>{band}</span>;
}

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser(id)
      .then(r => setUser(r.data))
      .catch(() => navigate("/users"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <Layout><div className="page-loading">Loading user...</div></Layout>;
  if (!user) return <Layout><div className="page-loading">User not found</div></Layout>;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">{user.name}</h1>
            <p className="page-sub">{user.email} • {user.department}</p>
          </div>
          <button onClick={() => navigate("/users")} className="btn-ghost">← Back</button>
        </div>

        <div className="user-detail-grid">
          <div className="card">
            <h3>Risk Profile</h3>
            <div className="profile-section">
              <div className="profile-row">
                <span className="profile-label">Risk Score</span>
                <span className="profile-value" style={{ fontSize: "32px", fontWeight: 900 }}>
                  {user.risk_score}
                </span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Risk Band</span>
                <RiskBadge score={user.risk_score} />
              </div>
              <div className="profile-row">
                <span className="profile-label">Role</span>
                <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{user.role}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Department</span>
                <span className="dept-chip">{user.department}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Status</span>
                <span style={{ color: user.is_active ? "#00ff9f" : "#ef4444", fontWeight: 700 }}>
                  {user.is_active ? "🟢 Active" : "🔴 Inactive"}
                </span>
              </div>
              {user.repeat_offender && (
                <div className="profile-row">
                  <span className="profile-label">Flag</span>
                  <span style={{ color: "#ef4444", fontWeight: 700 }}>⚠️ Repeat Offender</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3>Extension Status</h3>
            <div className="profile-section">
              <div className="profile-row">
                <span className="profile-label">Status</span>
                <span style={{ color: user.ext_active ? "#00ff9f" : "#64748b", fontWeight: 700 }}>
                  {user.ext_active ? "🟢 Active" : "⚫ Inactive"}
                </span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Version</span>
                <span style={{ fontFamily: "monospace", fontSize: "12px" }}>{user.ext_version || "—"}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Last Seen</span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {user.ext_last_seen ? new Date(user.ext_last_seen).toLocaleString() : "Never"}
                </span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Last Activity</span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {user.last_seen ? new Date(user.last_seen).toLocaleString() : "Never"}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Recent Events</h3>
            <div className="events-list">
              {user.recent_events && user.recent_events.length > 0 ? (
                user.recent_events.slice(0, 5).map((evt, i) => (
                  <div key={i} className="event-item">
                    <span className="event-type">{evt.event_type}</span>
                    <span className="event-time">{new Date(evt.timestamp).toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <p style={{ color: "#334155", fontSize: "12px" }}>No recent events</p>
              )}
            </div>
          </div>

          <div className="card">
            <h3>Training Status</h3>
            <div className="training-list">
              {user.training_assignments && user.training_assignments.length > 0 ? (
                user.training_assignments.map((ta, i) => (
                  <div key={i} className="training-item">
                    <div className="training-info">
                      <span className="training-title">{ta.module_title}</span>
                      <span className={`status-chip status-${ta.status}`}>{ta.status}</span>
                    </div>
                    {ta.score && <span style={{ fontWeight: 700, color: "#00ff9f" }}>{ta.score}%</span>}
                  </div>
                ))
              ) : (
                <p style={{ color: "#334155", fontSize: "12px" }}>No training assigned</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
