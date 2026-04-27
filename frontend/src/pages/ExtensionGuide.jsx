import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

const steps = [
  {
    num: "01",
    title: "Open Chrome Extensions",
    desc: "In your Chrome browser, go to the address bar and type:",
    code: "chrome://extensions",
    note: "Or click the puzzle piece icon → Manage Extensions",
  },
  {
    num: "02",
    title: "Enable Developer Mode",
    desc: "In the top-right corner of the Extensions page, toggle on Developer Mode.",
    note: "This allows you to load unpacked extensions from your local files.",
  },
  {
    num: "03",
    title: "Click Load Unpacked",
    desc: "Click the Load unpacked button that appears after enabling Developer Mode.",
    note: "A file picker dialog will open.",
  },
  {
    num: "04",
    title: "Select the Extension Folder",
    desc: "Navigate to your project folder and select the extension directory:",
    code: "human-risk-monitoring-system/extension",
    note: "Select the folder itself, not any file inside it.",
  },
  {
    num: "05",
    title: "Confirm Installation",
    desc: "The Human Risk Extension should now appear in your extensions list with the name Human Risk Extension.",
    note: "Make sure the toggle is ON (blue). You should see the extension icon in your toolbar.",
  },
  {
    num: "06",
    title: "Start Monitoring",
    desc: "Make sure the backend is running on localhost:8001, then browse any website.",
    note: "Every page visit, form submit, tracker, and download will be logged to your dashboard in real time.",
  },
];

const features = [
  { icon: "🌐", label: "Page Visits", desc: "Logs every site you visit with full URL and page title" },
  { icon: "🔑", label: "Credential Submits", desc: "Detects when you submit a form with a password field" },
  { icon: "👁", label: "Tracker Detection", desc: "Identifies Google Analytics, Facebook Pixel, Hotjar and more" },
  { icon: "📋", label: "Clipboard Copy", desc: "Flags when sensitive data like emails or card numbers are copied" },
  { icon: "⬇", label: "Download Attempts", desc: "Catches clicks on .exe, .zip, .pdf and other file downloads" },
  { icon: "🔍", label: "Suspicious Patterns", desc: "Detects iframes, hidden fields, and disabled right-click" },
];

export default function ExtensionGuide() {
  const navigate = useNavigate();

  return (
    <div className="dashboard page-loaded">
      <Navbar />
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Extension Setup Guide</h1>
          <p className="dash-sub">Install the Chrome extension to enable real-time browser monitoring</p>
        </div>
        <button className="btn-primary" onClick={() => navigate("/")}>View Dashboard →</button>
      </div>

      <div style={{ padding: "20px 28px 0" }}>
        <div className="ext-features-grid">
          {features.map((f, i) => (
            <div key={i} className="ext-feature-card">
              <span style={{ fontSize: 24 }}>{f.icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 3 }}>{f.label}</div>
                <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "24px 28px 0" }}>
        <div className="ext-steps">
          {steps.map((s, i) => (
            <div key={i} className="ext-step">
              <div className="ext-step-num">{s.num}</div>
              <div className="ext-step-body">
                <div className="ext-step-title">{s.title}</div>
                <p className="ext-step-desc">{s.desc}</p>
                {s.code && <div className="ext-code">{s.code}</div>}
                <div className="ext-step-note">💡 {s.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "24px 28px 32px" }}>
        <div className="card" style={{ background: "rgba(0,255,159,0.04)", border: "1px solid rgba(0,255,159,0.15)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 32 }}>✅</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#00ff9f", marginBottom: 4 }}>Extension Installed? You're Protected.</div>
              <div style={{ fontSize: 13, color: "#475569" }}>Browse normally — every action is silently monitored and scored. Check your dashboard to see your real-time risk score update as you browse.</div>
            </div>
            <button className="btn-primary" onClick={() => navigate("/")}>Open Dashboard →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
