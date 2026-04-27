import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { trainingOverview, listModules } from "../services/api";

export default function TrainingPage() {
  const [overview, setOverview] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([trainingOverview(), listModules()])
      .then(([ovRes, modRes]) => {
        setOverview(ovRes.data);
        setModules(modRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="page-loading">Loading training data...</div></Layout>;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Training Management</h1>
            <p className="page-sub">Manage training modules and track completion</p>
          </div>
        </div>

        {overview && (
          <div className="metrics-row">
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">📚</span>
                <span className="metric-value" style={{ color: "#60a5fa" }}>{overview.total_modules}</span>
              </div>
              <div className="metric-label">Total Modules</div>
            </div>
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">👥</span>
                <span className="metric-value" style={{ color: "#f59e0b" }}>{overview.total_assigned}</span>
              </div>
              <div className="metric-label">Assigned</div>
            </div>
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">✅</span>
                <span className="metric-value" style={{ color: "#00ff9f" }}>{overview.total_completed}</span>
              </div>
              <div className="metric-label">Completed</div>
            </div>
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">⏰</span>
                <span className="metric-value" style={{ color: "#ef4444" }}>{overview.total_overdue}</span>
              </div>
              <div className="metric-label">Overdue</div>
            </div>
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">📊</span>
                <span className="metric-value" style={{ color: "#a78bfa" }}>{overview.completion_rate}%</span>
              </div>
              <div className="metric-label">Completion Rate</div>
            </div>
            <div className="metric-card">
              <div className="metric-top">
                <span className="metric-icon">⏳</span>
                <span className="metric-value" style={{ color: "#64748b" }}>{overview.avg_score}%</span>
              </div>
              <div className="metric-label">Avg Score</div>
            </div>
          </div>
        )}

        <div className="admin-grid">
          <div className="card">
            <h3>Training Modules</h3>
            <div className="modules-list">
              {modules.map(m => (
                <div key={m.id} className="module-item">
                  <div className="module-info">
                    <div className="module-title">{m.title}</div>
                    <div className="module-meta">
                      <span className="module-category">{m.category}</span>
                      <span className="module-duration">{m.duration_min} min</span>
                      <span className="module-difficulty">{m.difficulty}</span>
                    </div>
                  </div>
                  <div className="module-stats">
                    <span style={{ fontSize: "12px", color: "#64748b" }}>
                      {m.assigned_count || 0} assigned
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Completion by Category</h3>
            <div className="category-stats">
              {overview && overview.by_category && Object.entries(overview.by_category).map(([cat, stats]) => (
                <div key={cat} className="category-row">
                  <span className="category-name">{cat}</span>
                  <div className="category-bar">
                    <div className="category-fill" style={{
                      width: `${stats.completion_rate}%`,
                      background: stats.completion_rate > 70 ? "#00ff9f" : stats.completion_rate > 40 ? "#f59e0b" : "#ef4444"
                    }}></div>
                  </div>
                  <span className="category-pct">{stats.completion_rate}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card wide">
            <h3>Recent Assignments</h3>
            {overview && overview.recent_assignments && overview.recent_assignments.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Module</th>
                    <th>Status</th>
                    <th>Assigned</th>
                    <th>Due</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recent_assignments.map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{a.user_name}</td>
                      <td>{a.module_title}</td>
                      <td>
                        <span className={`status-chip status-${a.status}`} style={{ textTransform: "capitalize" }}>
                          {a.status}
                        </span>
                      </td>
                      <td style={{ fontSize: "12px", color: "#64748b" }}>
                        {new Date(a.assigned_at).toLocaleDateString()}
                      </td>
                      <td style={{ fontSize: "12px", color: a.status === "overdue" ? "#ef4444" : "#64748b" }}>
                        {a.due_date ? new Date(a.due_date).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: "#334155", fontSize: "12px" }}>No recent assignments</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
