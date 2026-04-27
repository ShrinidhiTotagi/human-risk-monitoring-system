import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

export default function RealMonitoring() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchEvents = async () => {
    try {
      const response = await fetch(`http://localhost:8001/api/user-data?user_id=${user?.id || 1}`);
      const data = await response.json();
      setEvents(data.logs || []);
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event => {
    if (filter === "all") return true;
    if (filter === "high-risk") return event.risk >= 20;
    if (filter === "login") return event.event.includes("PASSWORD") || event.event.includes("LOGIN") || event.event.includes("CREDENTIAL");
    if (filter === "suspicious") return event.event === "SUSPICIOUS_PAGE_SIGNAL";
    return true;
  });

  const getEventColor = (eventType) => {
    if (eventType.includes("CREDENTIAL") || eventType.includes("SUBMIT")) return "#ef4444";
    if (eventType.includes("PASSWORD")) return "#f59e0b";
    if (eventType.includes("SUSPICIOUS")) return "#ef4444";
    if (eventType.includes("LOGIN")) return "#fb923c";
    if (eventType.includes("DOWNLOAD")) return "#f59e0b";
    return "#60a5fa";
  };

  const getRiskBadge = (risk) => {
    if (risk >= 30) return { color: "#ef4444", label: "HIGH" };
    if (risk >= 10) return { color: "#f59e0b", label: "MEDIUM" };
    return { color: "#60a5fa", label: "LOW" };
  };

  if (loading) {
    return (
      <Layout>
        <div className="page-loading">Loading real monitoring data...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Real-Time Monitoring</h1>
            <p className="page-sub">Live browser behavior events from your extension</p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              className={filter === "all" ? "btn-primary" : "btn-ghost"}
              onClick={() => setFilter("all")}
              style={{ padding: "8px 16px", fontSize: "12px" }}
            >
              All Events
            </button>
            <button
              className={filter === "high-risk" ? "btn-primary" : "btn-ghost"}
              onClick={() => setFilter("high-risk")}
              style={{ padding: "8px 16px", fontSize: "12px" }}
            >
              High Risk
            </button>
            <button
              className={filter === "login" ? "btn-primary" : "btn-ghost"}
              onClick={() => setFilter("login")}
              style={{ padding: "8px 16px", fontSize: "12px" }}
            >
              Login Activity
            </button>
            <button
              className={filter === "suspicious" ? "btn-primary" : "btn-ghost"}
              onClick={() => setFilter("suspicious")}
              style={{ padding: "8px 16px", fontSize: "12px" }}
            >
              Suspicious
            </button>
          </div>
        </div>

        <div style={{ padding: "20px 28px" }}>
          {filteredEvents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>No events yet. Install the extension to start monitoring.</p>
            </div>
          ) : (
            <div className="card">
              <div className="log-header">
                <h3>Recent Events ({filteredEvents.length})</h3>
              </div>
              <table className="log-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Event Type</th>
                    <th>URL</th>
                    <th>Risk</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event) => {
                    const riskBadge = getRiskBadge(event.risk);
                    const details = event.details ? (typeof event.details === 'string' ? JSON.parse(event.details) : event.details) : {};
                    
                    return (
                      <tr key={event.id}>
                        <td className="td-time">{event.time}</td>
                        <td>
                          <span
                            className="event-tag"
                            style={{
                              background: `${getEventColor(event.event)}15`,
                              color: getEventColor(event.event),
                              border: `1px solid ${getEventColor(event.event)}30`,
                            }}
                          >
                            {event.event}
                          </span>
                        </td>
                        <td className="url-cell" title={event.url}>
                          {event.url || "—"}
                        </td>
                        <td>
                          <span
                            style={{
                              fontSize: "12px",
                              fontWeight: "700",
                              color: riskBadge.color,
                            }}
                          >
                            +{event.risk} {riskBadge.label}
                          </span>
                        </td>
                        <td style={{ fontSize: "11px", color: "#64748b" }}>
                          {details.confidence && `Confidence: ${details.confidence}`}
                          {details.has_login_context && " • Login form detected"}
                          {details.suspicious_count > 0 && ` • ${details.suspicious_count} suspicious indicators`}
                          {event.prediction === 1 && " • ML: Phishing"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
