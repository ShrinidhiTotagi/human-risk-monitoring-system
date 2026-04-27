import { useEffect, useState, useRef } from "react";
import RiskChart from "../components/RiskChart";
import RiskRing from "../components/RiskRing";
import Alert from "../components/Alert";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import ThreatBreakdown from "../components/ThreatBreakdown";
import { getUserData, resetSession, getTopDomains, getHeatmap } from "../services/api";
import { useAuth } from "../context/AuthContext";

function DetailRow({ details }) {
  if (!details) return null;
  return (
    <div className="detail-row">
      {details.cookie_count !== undefined && <span className="detail-chip">🍪 {details.cookie_count} cookies</span>}
      {details.network_count !== undefined && <span className="detail-chip">🌐 {details.network_count} requests</span>}
      {details.tracker_count > 0 && <span className="detail-chip detail-chip-warn">👁 {details.tracker_count} trackers</span>}
      {details.third_party_count > 0 && <span className="detail-chip">🔗 {details.third_party_count} 3rd party</span>}
      {details.has_email_field && <span className="detail-chip detail-chip-danger">📧 email captured</span>}
      {details.flags?.length > 0 && <span className="detail-chip detail-chip-warn">⚠ {details.flags.join(", ")}</span>}
      {details.file_url && <span className="detail-chip detail-chip-danger">⬇ {details.file_url.split("/").pop()}</span>}
    </div>
  );
}

function LiveFeed({ events }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
  }, [events]);

  if (!events.length) return null;

  const getColor = (e) => {
    if (e.prediction === 1) return "#ef4444";
    if (e.event === "CREDENTIAL_SUBMIT") return "#fb923c";
    if (e.event === "TRACKER_DETECTED") return "#a78bfa";
    return "#60a5fa";
  };

  return (
    <div className="live-feed-bar">
      <span className="live-feed-label">⚡ LIVE</span>
      <div className="live-feed-scroll" ref={ref}>
        {[...events].reverse().slice(0, 20).map((e, i) => (
          <span key={i} className="live-feed-item" style={{ color: getColor(e) }}>
            {e.event.replace(/_/g, " ")} · {e.url ? new URL(e.url.startsWith("http") ? e.url : "http://" + e.url).hostname : "—"} · +{e.risk}pts
            <span className="live-feed-sep">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function HeatmapCard({ data }) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.risk), 1);
  return (
    <div className="heatmap-wrap">
      {data.map(d => {
        const pct = d.risk / max;
        const bg = pct > 0.7 ? `rgba(239,68,68,${0.2 + pct * 0.6})`
                 : pct > 0.3 ? `rgba(245,158,11,${0.2 + pct * 0.5})`
                 : pct > 0   ? `rgba(0,255,159,${0.15 + pct * 0.4})`
                 : "#0a0f1e";
        return (
          <div key={d.hour} className="heatmap-cell" style={{ background: bg }} title={`${d.hour}:00 — ${d.risk} risk pts`}>
            <span className="heatmap-hour">{d.hour}</span>
          </div>
        );
      })}
    </div>
  );
}

function TopDomainsCard({ domains }) {
  if (!domains.length) return <p style={{ color: "#334155", fontSize: 13 }}>No domain data yet.</p>;
  const max = Math.max(...domains.map(d => d.total_risk), 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
      {domains.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, color: "#334155", width: 18, textAlign: "right", flexShrink: 0 }}>#{i + 1}</span>
          <span style={{ fontSize: 12, color: "#94a3b8", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "monospace" }}>{d.domain}</span>
          <div style={{ width: 80, height: 5, background: "#0d1f35", borderRadius: 99, overflow: "hidden", flexShrink: 0 }}>
            <div style={{ width: `${(d.total_risk / max) * 100}%`, height: "100%", background: d.total_risk > 30 ? "#ef4444" : "#f59e0b", borderRadius: 99 }} />
          </div>
          <span style={{ fontSize: 11, color: d.total_risk > 30 ? "#f87171" : "#f59e0b", fontWeight: 700, width: 28, textAlign: "right", flexShrink: 0 }}>{d.total_risk}</span>
        </div>
      ))}
    </div>
  );
}

const EVENT_FILTERS = ["ALL", "CREDENTIAL_SUBMIT", "LOGIN_FLOW_DETECTED", "PASSWORD_INTERACTION", "LINK_CLICK", "TRACKER_DETECTED", "PAGE_VISIT", "SUSPICIOUS_NETWORK", "DOWNLOAD_ATTEMPT", "CLIPBOARD_COPY", "PASSWORD_FIELD_FOCUS"];

export default function Dashboard() {
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;

  const [score, setScore]           = useState(0);
  const [logs, setLogs]             = useState([]);
  const [history, setHistory]       = useState([]);
  const [email, setEmail]           = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [pulse, setPulse]           = useState(false);
  const [loaded, setLoaded]         = useState(false);
  const [resetting, setResetting]   = useState(false);
  const [filter, setFilter]         = useState("ALL");
  const [search, setSearch]         = useState("");
  const [domains, setDomains]       = useState([]);
  const [heatmap, setHeatmap]       = useState([]);
  const historyRef = useRef([]);

  const fetchData = async () => {
    try {
      const res = await getUserData(uid);
      const data = res.data;
      const newScore = data.risk_score ?? 0;
      setScore(newScore);
      setEmail(data.email || "");
      setLogs(data.logs || []);
      setLastUpdated(new Date().toLocaleTimeString());
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
      const point = { time: new Date().toLocaleTimeString(), score: newScore };
      historyRef.current = [...historyRef.current.slice(-29), point];
      setHistory([...historyRef.current]);
    } catch { }
    finally { setLoaded(true); }
  };

  const fetchExtras = async () => {
    try { const r = await getTopDomains(uid); setDomains(r.data); } catch { }
    try { const r = await getHeatmap(uid);    setHeatmap(r.data); } catch { }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetSession(uid);
      historyRef.current = [];
      setHistory([]); setScore(0); setLogs([]); setDomains([]); setHeatmap([]);
      await fetchData();
    } catch { }
    finally { setResetting(false); }
  };

  useEffect(() => {
    fetchData();
    fetchExtras();
    const fast = setInterval(fetchData, 3000);
    const slow = setInterval(fetchExtras, 10000);
    return () => { clearInterval(fast); clearInterval(slow); };
  }, []);

  const statusLabel = score < 40 ? "SAFE" : score < 70 ? "WARNING" : "THREAT";
  const statusColor = score < 40 ? "#00ff9f" : score < 70 ? "#f59e0b" : "#ef4444";
  const statusDesc  = score < 40 ? "No suspicious activity detected. System is secure."
                    : score < 70 ? "Some risky behavior observed. Review recent activity."
                    : "Critical! Phishing or credential theft detected.";

  const phishingCount = logs.filter(l => l.prediction === 1).length;
  const credCount     = logs.filter(l => l.event === "CREDENTIAL_SUBMIT").length;
  const trackerCount  = logs.filter(l => l.event === "TRACKER_DETECTED").length;
  const totalEvents   = logs.length;

  const filteredLogs = logs.filter(l => {
    const matchFilter = filter === "ALL" || l.event === filter;
    const matchSearch = !search || (l.url || "").toLowerCase().includes(search.toLowerCase()) || l.event.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className={`dashboard ${loaded ? "page-loaded" : ""}`}>
      <Alert score={score} />
      <Navbar />
      <LiveFeed events={logs} />

      <div className="dash-header">
        <div>
          <h1 className="dash-title">Security Dashboard</h1>
          <p className="dash-sub">Monitoring: <span className="dash-email">{email || "—"}</span></p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="reset-btn" onClick={handleReset} disabled={resetting}>
            {resetting ? "⏳ Resetting..." : "🔄 Reset Session"}
          </button>
          <div className={`sync-badge ${pulse ? "sync-pulse" : ""}`}>
            <span className="sync-dot" />
            {lastUpdated ? `Synced ${lastUpdated}` : "Connecting..."}
          </div>
        </div>
      </div>

      <div className="stats-row">
        <StatCard icon="🌐" label="Total Events"       value={totalEvents}   color="#60a5fa" />
        <StatCard icon="🎣" label="Phishing Detected"  value={phishingCount} color="#f87171" />
        <StatCard icon="🔑" label="Credential Submits" value={credCount}     color="#fb923c" />
        <StatCard icon="👁" label="Trackers Found"     value={trackerCount}  color="#a78bfa" />
      </div>

      <div className="grid">
        <div className="card center-card glow-card" style={{ "--glow": statusColor }}>
          <h3>Live Risk Score</h3>
          <RiskRing score={score} />
        </div>

        <div className="card center-card">
          <h3>Threat Status</h3>
          <div className="status-badge" style={{ color: statusColor, borderColor: statusColor, boxShadow: `0 0 24px ${statusColor}30` }}>
            {statusLabel}
          </div>
          <p className="status-desc">{statusDesc}</p>
          <div className="risk-bar-wrap">
            <div className="risk-bar-track">
              <div className="risk-bar-fill" style={{ width: `${score}%`, background: `linear-gradient(90deg, ${statusColor}88, ${statusColor})`, boxShadow: `0 0 12px ${statusColor}` }} />
            </div>
            <span className="risk-bar-label">{score} / 100</span>
          </div>
        </div>

        <div className="card">
          <h3>Threat Breakdown</h3>
          <ThreatBreakdown logs={logs} />
        </div>

        <div className="card wide">
          <div className="card-title-row">
            <h3>Risk Trend Over Time</h3>
            <span className="chart-points">{history.length} data points</span>
          </div>
          <RiskChart data={history} />
        </div>

        <div className="card" style={{ gridColumn: "span 2" }}>
          <h3>Top Risky Domains</h3>
          <TopDomainsCard domains={domains} />
        </div>

        <div className="card">
          <h3>Activity Heatmap by Hour</h3>
          <p style={{ fontSize: 11, color: "#334155", marginBottom: 14, marginTop: -10 }}>Risk intensity per hour of day (0–23)</p>
          <HeatmapCard data={heatmap} />
        </div>

        <div className="card wide log-card">
          <div className="log-header">
            <h3>Behavior Logs</h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input
                className="log-search"
                placeholder="🔍 Search URL or event..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select className="log-filter" value={filter} onChange={e => setFilter(e.target.value)}>
                {EVENT_FILTERS.map(f => <option key={f} value={f}>{f === "ALL" ? "All Events" : f.replace(/_/g, " ")}</option>)}
              </select>
              <span className="log-count">{filteredLogs.length} events</span>
            </div>
          </div>
          <table className="log-table">
            <thead>
              <tr>
                <th>Time</th><th>Event</th><th>URL</th><th>Phishing</th><th>Risk</th><th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="log-empty">
                    <div className="empty-shield">🛡️</div>
                    <p>{logs.length === 0 ? "No activity logged yet" : "No events match your filter"}</p>
                    <span>{logs.length === 0 ? "Run a phishing simulation or browse with the extension installed" : "Try changing the filter or search term"}</span>
                  </td>
                </tr>
              )}
              {filteredLogs.map((log, i) => (
                <tr key={i} className={
                  log.prediction === 1 ? "row-danger" :
                  log.event === "CREDENTIAL_SUBMIT" ? "row-warn" :
                  log.event === "TRACKER_DETECTED" ? "row-tracker" : ""
                }>
                  <td className="td-time">{log.time}</td>
                  <td><span className={`event-tag event-${log.event}`}>{log.event.replace(/_/g, " ")}</span></td>
                  <td className="url-cell" title={log.url}>{log.url || "—"}</td>
                  <td>{log.prediction === 1 ? <span className="badge-danger">🚨 Yes</span> : <span className="badge-safe">✅ No</span>}</td>
                  <td><span className="risk-added" style={{ color: log.risk > 10 ? "#f87171" : "#4ade80" }}>+{log.risk}</span></td>
                  <td><DetailRow details={log.details} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="dash-footer">
        <span>🔐 Human Risk Platform</span>
        <span>{authUser?.name || authUser?.email || "—"} · {authUser?.department || ""} · Refresh: 3s</span>
        <span style={{ color: "#334155" }}>v4.0.0</span>
      </footer>
    </div>
  );
}
