import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getOrgOverview, exportUsersCSV, exportCampaignsCSV } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrgOverview()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="page-loading">Loading reports...</div></Layout>;
  if (!data) return <Layout><div className="page-loading">Failed to load data</div></Layout>;

  const { org, departments, top_risky_users } = data;

  const riskDistribution = [
    { name: "Low", value: org.users_low_risk || 0, fill: "#00ff9f" },
    { name: "Guarded", value: org.users_guarded_risk || 0, fill: "#60a5fa" },
    { name: "Elevated", value: org.users_elevated_risk || 0, fill: "#f59e0b" },
    { name: "High", value: org.users_high_risk || 0, fill: "#fb923c" },
    { name: "Critical", value: org.users_critical_risk || 0, fill: "#ef4444" },
  ];

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Reports & Analytics</h1>
            <p className="page-sub">Organization-wide security metrics and insights</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={exportUsersCSV} className="btn-ghost">Export Users</button>
            <button onClick={exportCampaignsCSV} className="btn-ghost">Export Campaigns</button>
          </div>
        </div>

        <div className="metrics-row">
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">👥</span>
              <span className="metric-value" style={{ color: "#60a5fa" }}>{org.total_users}</span>
            </div>
            <div className="metric-label">Total Users</div>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">⚡</span>
              <span className="metric-value" style={{ color: org.avg_risk > 60 ? "#ef4444" : org.avg_risk > 40 ? "#f59e0b" : "#00ff9f" }}>
                {org.avg_risk}
              </span>
            </div>
            <div className="metric-label">Avg Risk Score</div>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">🎯</span>
              <span className="metric-value" style={{ color: "#f59e0b" }}>{org.active_campaigns}</span>
            </div>
            <div className="metric-label">Active Campaigns</div>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">🚨</span>
              <span className="metric-value" style={{ color: "#ef4444" }}>{org.open_incidents}</span>
            </div>
            <div className="metric-label">Open Incidents</div>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">📚</span>
              <span className="metric-value" style={{ color: "#a78bfa" }}>{org.training_completion_rate}%</span>
            </div>
            <div className="metric-label">Training Completion</div>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">🔌</span>
              <span className="metric-value" style={{ color: "#00ff9f" }}>{org.ext_active_users}</span>
            </div>
            <div className="metric-label">Extension Active</div>
            <div className="metric-sub">of {org.total_users} users</div>
          </div>
        </div>

        <div className="admin-grid">
          <div className="card">
            <h3>Department Risk Comparison</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={departments} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#475569", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#0a0f1e", border: "1px solid #0d1f35", borderRadius: 8 }}
                  labelStyle={{ color: "#94a3b8" }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="avg_risk" radius={[4, 4, 0, 0]}>
                  {departments.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={riskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0a0f1e", border: "1px solid #0d1f35", borderRadius: 8 }}
                  labelStyle={{ color: "#94a3b8" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>Top Risky Users</h3>
            <div className="risk-user-list">
              {top_risky_users.map((u, i) => (
                <div key={u.id} className="risk-user-row">
                  <span className="risk-user-rank">#{i + 1}</span>
                  <div className="risk-user-info">
                    <span className="risk-user-name">{u.name}</span>
                    <span className="risk-user-dept">{u.dept}</span>
                  </div>
                  <div className="risk-user-score">
                    <span style={{
                      fontSize: 18, fontWeight: 900,
                      color: u.risk_score > 70 ? "#ef4444" : u.risk_score > 40 ? "#f59e0b" : "#00ff9f"
                    }}>
                      {u.risk_score}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Department Summary</h3>
            <table className="data-table">
              <thead>
                <tr><th>Department</th><th>Members</th><th>Avg Risk</th><th>Band</th></tr>
              </thead>
              <tbody>
                {departments.map(d => (
                  <tr key={d.name}>
                    <td>{d.name}</td>
                    <td>{d.count}</td>
                    <td style={{ fontWeight: 700, color: d.color }}>{d.avg_risk}</td>
                    <td><span className="risk-badge" style={{ color: d.color, borderColor: d.color }}>{d.band}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
