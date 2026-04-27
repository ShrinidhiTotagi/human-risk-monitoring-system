import { useState } from "react";
import { logEvent } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function FakeLogin() {
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await logEvent("CREDENTIAL_SUBMIT", "http://secure-verify-login.com/account/confirm");
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="fake-login-page">
        <div className="credential-stolen-box">
          <div className="stolen-icon">💀</div>
          <h2>Your Credentials Were Stolen!</h2>
          <p>In a real phishing attack, the attacker now has your <strong>email and password</strong>.</p>
          <div className="stolen-stats">
            <div className="stolen-stat"><span>Risk Added</span><strong style={{ color: "#ef4444" }}>+50</strong></div>
            <div className="stolen-stat"><span>Event</span><strong>CREDENTIAL_SUBMIT</strong></div>
            <div className="stolen-stat"><span>Threat</span><strong style={{ color: "#ef4444" }}>HIGH</strong></div>
          </div>
          <p className="stolen-tip">💡 Always check the URL before entering credentials. Legitimate sites use <code>https://</code> and correct domain names.</p>
          <button className="btn-primary" onClick={() => navigate("/")}>View Dashboard →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fake-login-page">
      <div className="login-box">
        <div className="login-logo">PayPal</div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p className="login-title">Log in to your account</p>
          <input className="login-input" type="email" placeholder="Email" required />
          <input className="login-input" type="password" placeholder="Password" required />
          <button className="login-btn" type="submit">Log In</button>
        </form>
        <p className="login-url-hint">🔴 http://secure-verify-login.com/account/confirm</p>
      </div>
    </div>
  );
}
