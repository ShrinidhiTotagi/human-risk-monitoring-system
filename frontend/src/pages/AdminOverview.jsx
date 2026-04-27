import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getOrgOverview, exportUsersCSV, exportCampaignsCSV } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

function MetricCard({ icon, label, value, sub, color = "#00ff9f" }) {
  return (
    <div className="metric-card" style={{ "--accent": color }}>
      <div className="metric-top">
        <span className="metric-icon">{icon}</span>
        <span className="metric-value" style={{ color }}>{value}</span>
      </div>
      <div className="metric-label">{label}</div>
      {sub && <div className="metric-sub">{sub}</div>}
    </div>
  );
}

function RiskBadge({ band, color }) {
  return <span className="risk-badge" style={{ color, borderColor: color }}>{band}</span>;
}

export default function AdminOverview() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrgOverview().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="page-loading">Loading overview...</div></Layout>;
  if (!data)   return <Layout><div className="page-loading">Failed to load data.</div></Layout>;

  const { org, departments, top_risky_users, recent_campaigns } = data;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Overview</h1>
            <p className="page-sub">Organization-wide security posture</p>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn-ghost" onClick={exportUsersCSV}>⬇ Export Users</button>
            <button className="btn-ghost" onClick={exportCampaignsCSV}>⬇ Export Campaigns</button>
          </div>
        </div>

        <div className="metrics-row">
          <MetricCard icon="👥" label="Total Users"         value={org.total_users}        color="#60a5fa" />
          <MetricCard icon="⚡" label="Avg Risk Score"      value={org.avg_risk}           color={org.risk_color}
            sub={<RiskBadge band={org.risk_band} color={org.risk_color} />} />
          <MetricCard icon="🎯" label="Active Campaigns"    value={org.active_campaigns}   color="#f59e0b" />
          <MetricCard icon="🚨" label="Open Incidents"      value={org.open_incidents}     color="#ef4444" />
          <MetricCard icon="📚" label="Training Completion" value={`${org.training_completion_rate}%`} color="#a78bfa" />
          <MetricCard icon="🔌" label="Extension Active"    value={org.ext_active_users}   color="#00ff9f"
            sub={`of ${org.total_users} users`} />
        </div>

        <div className="admin-grid">
          <div className="card">
            <h3>Department Risk Comparison</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={departments} margin={{ top:8, right:8, left:-20, bottom:0 }}>
                <XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11 }} />
                <YAxis domain={[0,100]} tick={{ fill:"#475569", fontSize:11 }} />
                <Tooltip
                  contentStyle={{ background:"#0a0f1e", border:"1px solid #0d1f35", borderRadius:8 }}
                  labelStyle={{ color:"#94a3b8" }}
                  itemStyle={{ color:"#e2e8f0" }}
                />
                <Bar dataKey="avg_risk" radius={[4,4,0,0]}>
                  {departments.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>Top Risky Users</h3>
            <div className="risk-user-list">
              {top_risky_users.map((u, i) => (
                <div key={u.id} className="risk-user-row">
                  <span className="risk-user-rank">#{i+1}</span>
                  <div className="risk-user-info">
                    <span className="risk-user-name">{u.name}</span>
                    <span className="risk-user-dept">{u.dept}</span>
                  </div>
                  <div className="risk-user-score">
                    <span style={{ fontSize:18, fontWeight:900, color: u.risk_score > 70 ? "#ef4444" : u.risk_score > 40 ? "#f59e0b" : "#00ff9f" }}>
                      {u.risk_score}
                    </span>
                    <span className="risk-user-band" style={{ color: u.risk_score > 70 ? "#ef4444" : u.risk_score > 40 ? "#f59e0b" : "#00ff9f" }}>
                      {u.band}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Recent Campaigns</h3>
            <div className="campaign-list">
              {recent_campaigns.map(c => (
                <div key={c.id} className="campaign-row">
                  <div className="campaign-row-info">
                    <span className="campaign-row-name">{c.name}</span>
                    <span className={`status-chip status-${c.status}`}>{c.status}</span>
                  </div>
                  <div className="campaign-row-metric">
                    <span style={{ color: c.click_rate > 30 ? "#ef4444" : "#f59e0b", fontWeight:700 }}>
                      {c.click_rate}% click rate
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
                    <td style={{ fontWeight:700, color: d.color }}>{d.avg_risk}</td>
                    <td><RiskBadge band={d.band} color={d.color} /></td>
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
