import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

export default function ExtensionHealth() {
  const { user } = useAuth();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchHealth = async () => {
    try {
      const response = await fetch(`http://localhost:8001/api/events/health/${user?.id || 1}`);
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      console.error("Failed to fetch extension health:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="page-loading">Loading extension status...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Extension Health</h1>
            <p className="page-sub">Monitor your browser extension status</p>
          </div>
        </div>

        <div className="admin-grid" style={{ padding: "20px 28px" }}>
          <div className="card">
            <h3>Connection Status</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "20px" }}>
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: health?.is_online ? "#00ff9f" : "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "28px",
                }}
              >
                {health?.is_online ? "✓" : "✗"}
              </div>
              <div>
                <div style={{ fontSize: "24px", fontWeight: "900", color: health?.is_online ? "#00ff9f" : "#ef4444" }}>
                  {health?.is_online ? "Connected" : "Disconnected"}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                  {health?.is_online ? "Extension is actively monitoring" : "Extension is not responding"}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Extension Details</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px" }}>
              <div>
                <div style={{ fontSize: "11px", color: "#334155", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>
                  Version
                </div>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0" }}>
                  {health?.extension_version || "Unknown"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "11px", color: "#334155", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>
                  Last Heartbeat
                </div>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0" }}>
                  {health?.last_heartbeat ? new Date(health.last_heartbeat).toLocaleString() : "Never"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "11px", color: "#334155", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>
                  Queued Events
                </div>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0" }}>
                  {health?.queue_size || 0}
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ gridColumn: "span 2" }}>
            <h3>Privacy & Data Collection</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px" }}>
              <div style={{ background: "rgba(0,255,159,0.05)", border: "1px solid rgba(0,255,159,0.15)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: "700", color: "#00ff9f", marginBottom: "8px" }}>
                  ✓ What We Collect
                </div>
                <ul style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.8", paddingLeft: "20px" }}>
                  <li>URLs of pages you visit</li>
                  <li>Presence of login forms (not the content)</li>
                  <li>Password field interactions (not the passwords)</li>
                  <li>Suspicious page indicators</li>
                  <li>Link clicks and download attempts</li>
                </ul>
              </div>
              <div style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: "8px", padding: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: "700", color: "#ef4444", marginBottom: "8px" }}>
                  ✗ What We DON'T Collect
                </div>
                <ul style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.8", paddingLeft: "20px" }}>
                  <li>Passwords or typed credentials</li>
                  <li>Personal messages or emails</li>
                  <li>Payment information</li>
                  <li>Page content or screenshots</li>
                  <li>Private browsing data</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
