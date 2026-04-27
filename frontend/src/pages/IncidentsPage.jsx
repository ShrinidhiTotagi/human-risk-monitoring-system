import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { listIncidents, updateIncident } from "../services/api";

function SeverityBadge({ severity }) {
  const colors = {
    low: "#60a5fa",
    medium: "#f59e0b",
    high: "#fb923c",
    critical: "#ef4444",
  };
  return (
    <span className="severity-badge" style={{ color: colors[severity] || "#64748b", borderColor: colors[severity] + "40" }}>
      {severity.toUpperCase()}
    </span>
  );
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    listIncidents(filterStatus ? { status: filterStatus } : {})
      .then(r => setIncidents(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterStatus]);

  const handleUpdateStatus = async (incidentId, newStatus) => {
    try {
      await updateIncident(incidentId, { status: newStatus });
      setIncidents(incidents.map(i =>
        i.id === incidentId ? { ...i, status: newStatus } : i
      ));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async (incidentId) => {
    if (!note.trim()) return;
    try {
      await updateIncident(incidentId, { analyst_note: note });
      setIncidents(incidents.map(i =>
        i.id === incidentId ? { ...i, analyst_note: note } : i
      ));
      setNote("");
      setSelectedIncident(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Layout><div className="page-loading">Loading incidents...</div></Layout>;

  const filtered = filterStatus ? incidents.filter(i => i.status === filterStatus) : incidents;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Incidents</h1>
            <p className="page-sub">Investigate and manage security incidents</p>
          </div>
        </div>

        <div className="incidents-controls">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="filter-select">
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">Search</div>
            <p>No incidents found</p>
          </div>
        ) : (
          <div className="incidents-grid">
            {filtered.map(inc => (
              <div key={inc.id} className="incident-card">
                <div className="incident-header">
                  <h3>{inc.title}</h3>
                  <SeverityBadge severity={inc.severity} />
                </div>
                <div className="incident-meta">
                  <span className="meta-item">User: {inc.user_name}</span>
                  <span className="meta-item">Email: {inc.user_email}</span>
                </div>
                <div className="incident-status">
                  <span className="status-label">Status:</span>
                  <select
                    value={inc.status}
                    onChange={(e) => handleUpdateStatus(inc.id, e.target.value)}
                    className="status-select"
                  >
                    <option value="open">Open</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div className="incident-note">
                  <span className="note-label">Analyst Note:</span>
                  <p>{inc.analyst_note || "No notes yet"}</p>
                </div>
                <div className="incident-timeline">
                  <span className="timeline-label">Created:</span>
                  <span className="timeline-date">{new Date(inc.created_at).toLocaleString()}</span>
                </div>
                <button
                  onClick={() => setSelectedIncident(inc.id)}
                  className="btn-view"
                >
                  Add Note
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedIncident && (
          <div className="modal-overlay" onClick={() => setSelectedIncident(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h2>Add Analyst Note</h2>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Document your investigation findings..."
                className="note-textarea"
              />
              <div className="modal-actions">
                <button onClick={() => setSelectedIncident(null)} className="btn-ghost">Cancel</button>
                <button onClick={() => handleAddNote(selectedIncident)} className="btn-primary">Save Note</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
