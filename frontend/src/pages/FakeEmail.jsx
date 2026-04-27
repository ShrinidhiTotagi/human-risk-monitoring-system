import { useState } from "react";
import { logEvent } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function FakeEmail() {
  const [clicked, setClicked] = useState(false);
  const navigate = useNavigate();

  const handleClick = async () => {
    setClicked(true);
    await logEvent("LINK_CLICK", "http://secure-verify-login.com/account/confirm");
  };

  const handleContinue = () => navigate("/fake-login");

  return (
    <div className="fake-email-page">
      {clicked && (
        <div className="phish-warning-overlay">
          <div className="phish-warning-box">
            <div className="phish-warning-icon">⚠️</div>
            <h2>Phishing Link Detected!</h2>
            <p>You just clicked a <strong>simulated phishing link</strong>. In a real attack, this would take you to a fake login page to steal your credentials.</p>
            <p className="phish-tip">🔍 Red flags in this email: misspelled sender domain (<code>paypa1</code>), urgency language, suspicious URL.</p>
            <div className="phish-warning-actions">
              <button className="btn-danger" onClick={handleContinue}>Continue Simulation →</button>
              <button className="btn-ghost" onClick={() => navigate("/")}>Back to Dashboard</button>
            </div>
          </div>
        </div>
      )}

      <div className="sim-label">🎯 Phishing Simulation</div>
      <div className="email-container">
        <div className="email-header">
          <div className="email-meta">
            <span className="email-avatar">P</span>
            <div>
              <div className="email-from">security-alert@paypa1-support.com</div>
              <div className="email-to">To: you@company.com</div>
            </div>
          </div>
          <span className="email-subject">⚠️ Urgent: Your account has been compromised</span>
        </div>
        <div className="email-body">
          <p>Dear Valued Customer,</p>
          <p>We have detected <strong>unauthorized access</strong> to your PayPal account from an unrecognized device. Your account will be <strong>permanently suspended in 24 hours</strong> unless you verify your identity.</p>
          <p>Click below to secure your account immediately:</p>
          <button className="phish-btn" onClick={handleClick}>
            🔒 Verify My Account Now
          </button>
          <div className="email-divider" />
          <p className="email-footer">© 2024 PayPal Inc. · 2211 North First Street, San Jose, CA 95131 · <span style={{ color: "#94a3b8" }}>Unsubscribe</span></p>
        </div>
      </div>
    </div>
  );
}
