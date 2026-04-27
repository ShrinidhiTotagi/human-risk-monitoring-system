import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { getCampaign } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCampaign(id)
      .then(r => setCampaign(r.data))
      .catch(() => navigate("/campaigns"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <Layout><div className="page-loading">Loading campaign...</div></Layout>;
  if (!campaign) return <Layout><div className="page-loading">Campaign not found</div></Layout>;

  const clickRate = campaign.sent_count > 0 ? Math.round((campaign.clicked_count / campaign.sent_count) * 100) : 0;
  const submitRate = campaign.sent_count > 0 ? Math.round((campaign.submitted_count / campaign.sent_count) * 100) : 0;
  const reportRate = campaign.sent_count > 0 ? Math.round((campaign.reported_count / campaign.sent_count) * 100) : 0;

  const chartData = [
    { name: "Sent", value: campaign.sent_count, fill: "#64748b" },
    { name: "Opened", value: campaign.opened_count, fill: "#60a5fa" },
    { name: "Clicked", value: campaign.clicked_count, fill: "#f59e0b" },
    { name: "Submitted", value: campaign.submitted_count, fill: "#ef4444" },
    { name: "Reported", value: campaign.reported_count, fill: "#00ff9f" },
  ];

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">{campaign.name}</h1>
            <p className="page-sub">{campaign.template} • {campaign.difficulty} difficulty</p>
          </div>
          <button onClick={() => navigate("/campaigns")} className="btn-ghost">← Back</button>
        </div>

        <div className="campaign-detail-grid">
          <div className="card">
            <h3>Campaign Overview</h3>
            <div className="overview-section">
              <div className="overview-row">
                <span className="overview-label">Status</span>
                <span style={{ textTransform: "capitalize", fontWeight: 700, color: campaign.status === "active" ? "#00ff9f" : "#64748b" }}>
                  {campaign.status}
                </span>
              </div>
              <div className="overview-row">
                <span className="overview-label">Template</span>
                <span style={{ textTransform: "capitalize" }}>{campaign.template}</span>
              </div>
              <div className="overview-row">
                <span className="overview-label">Difficulty</span>
                <span style={{ textTransform: "capitalize" }}>{campaign.difficulty}</span>
              </div>
              <div className="overview-row">
                <span className="overview-label">Target</span>
                <span>{campaign.target_dept || "All Departments"}</span>
              </div>
              <div className="overview-row">
                <span className="overview-label">Created</span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {new Date(campaign.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Key Metrics</h3>
            <div className="metrics-grid">
              <div className="metric-box">
                <div className="metric-label">Click Rate</div>
                <div className="metric-value" style={{ color: "#f59e0b" }}>{clickRate}%</div>
                <div className="metric-sub">{campaign.clicked_count} of {campaign.sent_count}</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Submit Rate</div>
                <div className="metric-value" style={{ color: "#ef4444" }}>{submitRate}%</div>
                <div className="metric-sub">{campaign.submitted_count} of {campaign.sent_count}</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Report Rate</div>
                <div className="metric-value" style={{ color: "#00ff9f" }}>{reportRate}%</div>
                <div className="metric-sub">{campaign.reported_count} of {campaign.sent_count}</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Resisted</div>
                <div className="metric-value" style={{ color: "#60a5fa" }}>{campaign.resisted_count}</div>
                <div className="metric-sub">Safe responses</div>
              </div>
            </div>
          </div>

          <div className="card wide">
            <h3>Campaign Funnel</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 12 }} />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: "#0a0f1e", border: "1px solid #0d1f35", borderRadius: 8 }}
                  labelStyle={{ color: "#94a3b8" }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card wide">
            <h3>Results by User</h3>
            {campaign.results && campaign.results.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Status</th>
                    <th>Time to Click</th>
                    <th>Clicked At</th>
                  </tr>
                </thead>
                <tbody>
                  {campaign.results.map((r, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{r.user_name}</td>
                      <td>
                        <span className={`status-chip status-${r.status}`} style={{ textTransform: "capitalize" }}>
                          {r.status}
                        </span>
                      </td>
                      <td>{r.time_to_click_seconds ? `${r.time_to_click_seconds}s` : "—"}</td>
                      <td style={{ fontSize: "12px", color: "#64748b" }}>
                        {r.clicked_at ? new Date(r.clicked_at).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: "#334155", fontSize: "12px" }}>No results yet</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
