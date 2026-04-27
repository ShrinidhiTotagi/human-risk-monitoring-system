import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { listCampaigns, createCampaign } from "../services/api";

function StatusBadge({ status }) {
  const styles = {
    draft: { bg: "rgba(100,116,139,0.1)", color: "#64748b" },
    active: { bg: "rgba(0,255,159,0.1)", color: "#00ff9f" },
    completed: { bg: "rgba(96,165,250,0.1)", color: "#60a5fa" },
    paused: { bg: "rgba(245,158,11,0.1)", color: "#f59e0b" },
  };
  const s = styles[status] || styles.draft;
  return <span className="status-chip" style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}40` }}>{status}</span>;
}

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    template: "paypal",
    difficulty: "medium",
    target_dept: "",
  });

  useEffect(() => {
    listCampaigns()
      .then(r => setCampaigns(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createCampaign(formData);
      setCampaigns([res.data, ...campaigns]);
      setFormData({ name: "", template: "paypal", difficulty: "medium", target_dept: "" });
      setShowCreate(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Layout><div className="page-loading">Loading campaigns...</div></Layout>;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Phishing Campaigns</h1>
            <p className="page-sub">Create and manage phishing simulations</p>
          </div>
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary">
            {showCreate ? "Cancel" : "+ New Campaign"}
          </button>
        </div>

        {showCreate && (
          <div className="card" style={{ marginBottom: "20px" }}>
            <h3>Create Campaign</h3>
            <form onSubmit={handleCreate} className="campaign-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Campaign Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Q1 Finance Phishing Test"
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Template</label>
                  <select
                    value={formData.template}
                    onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                    className="form-input"
                  >
                    <option value="paypal">PayPal</option>
                    <option value="microsoft">Microsoft 365</option>
                    <option value="amazon">Amazon</option>
                    <option value="bank">Bank OTP</option>
                    <option value="it">IT Support</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="form-input"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Target Department (optional)</label>
                  <input
                    type="text"
                    value={formData.target_dept}
                    onChange={(e) => setFormData({ ...formData, target_dept: e.target.value })}
                    placeholder="Finance, HR, IT, etc."
                    className="form-input"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">Create Campaign</button>
            </form>
          </div>
        )}

        {campaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎯</div>
            <p>No campaigns yet</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary">Create First Campaign</button>
          </div>
        ) : (
          <div className="campaigns-grid">
            {campaigns.map(c => (
              <div key={c.id} className="campaign-card" onClick={() => navigate(`/campaigns/${c.id}`)}>
                <div className="campaign-header">
                  <h3>{c.name}</h3>
                  <StatusBadge status={c.status} />
                </div>
                <div className="campaign-meta">
                  <span className="meta-item">📧 Template: {c.template}</span>
                  <span className="meta-item">⚡ Difficulty: {c.difficulty}</span>
                  {c.target_dept && <span className="meta-item">🏢 Dept: {c.target_dept}</span>}
                </div>
                <div className="campaign-metrics">
                  <div className="metric">
                    <span className="metric-label">Sent</span>
                    <span className="metric-value">{c.sent_count}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Clicked</span>
                    <span className="metric-value" style={{ color: "#f59e0b" }}>{c.clicked_count}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Submitted</span>
                    <span className="metric-value" style={{ color: "#ef4444" }}>{c.submitted_count}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Reported</span>
                    <span className="metric-value" style={{ color: "#00ff9f" }}>{c.reported_count}</span>
                  </div>
                </div>
                <button className="btn-view">View Details →</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
