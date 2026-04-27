import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { logEvent } from "../services/api";
import { useAuth } from "../context/AuthContext";

const simData = {
  paypal: {
    icon: "P", iconBg: "#003087", headerBg: "#1e3a5f",
    from: "security-alert@paypa1-support.com", to: "you@company.com",
    subject: "⚠️ Urgent: Your account has been compromised",
    url: "http://paypa1-secure-verify.com/account/confirm",
    body: (
      <>
        <p>Dear Valued Customer,</p>
        <p>We detected <strong>unauthorized access</strong> to your PayPal account from an unrecognized device in Russia. Your account will be <strong>permanently suspended in 24 hours</strong> unless you verify your identity immediately.</p>
        <p>Click below to secure your account:</p>
      </>
    ),
    btnText: "🔒 Verify My Account Now",
    redFlags: ["Misspelled domain: paypa1 (number 1, not letter l)", "Urgency + threat of suspension", "Sender not from paypal.com", "Suspicious redirect URL"],
    loginType: "paypal",
  },
  microsoft: {
    icon: "M", iconBg: "#0078d4", headerBg: "#0a2a4a",
    from: "no-reply@micros0ft-365.com", to: "you@company.com",
    subject: "🔔 Action Required: Your password expires in 24 hours",
    url: "http://micros0ft-365-login.com/renew",
    body: (
      <>
        <p>Dear User,</p>
        <p>Your <strong>Microsoft 365 password</strong> is set to expire in <strong>24 hours</strong>. Failure to update your password will result in loss of access to all Microsoft services including Outlook, Teams, and SharePoint.</p>
        <p>Click below to renew your password now:</p>
      </>
    ),
    btnText: "🔑 Renew Password Now",
    redFlags: ["Misspelled domain: micros0ft (zero, not letter o)", "Fake urgency about password expiry", "Sender not from microsoft.com", "URL doesn't match Microsoft's real domain"],
    loginType: "microsoft",
  },
  amazon: {
    icon: "A", iconBg: "#ff9900", headerBg: "#232f3e",
    from: "order-alert@amaz0n-support.net", to: "you@company.com",
    subject: "📦 Action Required: Unusual order detected on your account",
    url: "http://amaz0n-order-verify.com/cancel",
    body: (
      <>
        <p>Hello Customer,</p>
        <p>We detected an <strong>unusual order of $847.99</strong> placed on your Amazon account from a new device. If you did not place this order, please verify your account immediately to cancel it and secure your payment method.</p>
        <p>Click below to review and cancel this order:</p>
      </>
    ),
    btnText: "🛒 Review Order Now",
    redFlags: ["Misspelled domain: amaz0n (zero, not letter o)", "Fake large order to create panic", "Sender uses .net not .com", "Pressure to act immediately"],
    loginType: "amazon",
  },
  bank: {
    icon: "🏦", iconBg: "#1a3a6b", headerBg: "#0d2040",
    from: "security@chase-verify-otp.com", to: "you@company.com",
    subject: "🔐 Verify Your Identity — One-Time Passcode Required",
    url: "http://chase-secure-otp.com/verify",
    body: (
      <>
        <p>Dear Chase Customer,</p>
        <p>We have placed a <strong>temporary hold</strong> on your account due to suspicious login activity. To restore full access, you must verify your identity using a One-Time Passcode sent to your registered phone number.</p>
        <p>Click below to enter your OTP and restore access:</p>
      </>
    ),
    btnText: "🔐 Verify Identity Now",
    redFlags: ["Chase never sends OTP requests via email links", "Domain is chase-verify-otp.com, not chase.com", "Account hold threat creates panic", "Legitimate banks never ask for OTP via email"],
    loginType: "bank",
  },
  it: {
    icon: "IT", iconBg: "#334155", headerBg: "#1e293b",
    from: "it-helpdesk@company-support.net", to: "you@company.com",
    subject: "🖥️ Mandatory: Reset your corporate password before Friday",
    url: "http://company-it-portal-reset.com/password",
    body: (
      <>
        <p>Hi Team,</p>
        <p>As part of our <strong>quarterly security policy update</strong>, all employees are required to reset their corporate passwords before <strong>this Friday at 5:00 PM</strong>. Failure to comply will result in your account being locked out of all internal systems.</p>
        <p>Please reset your password using the secure portal below:</p>
      </>
    ),
    btnText: "🔄 Reset My Password",
    redFlags: ["Sender domain is company-support.net, not your real company domain", "Spear phishing — targets employees specifically", "Deadline pressure (Friday)", "IT departments use internal portals, not external links"],
    loginType: "it",
  },
};

export default function SimEmail() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;
  const [clicked, setClicked] = useState(false);
  const sim = simData[type];

  if (!sim) { navigate("/simulations"); return null; }

  const handleClick = async () => {
    setClicked(true);
    await logEvent("LINK_CLICK", sim.url, uid);
  };

  const handleContinue = () => {
    window.open(`/sim/${type}/login`, "_blank");
  };

  return (
    <div className="fake-email-page">
      {clicked && (
        <div className="phish-warning-overlay">
          <div className="phish-warning-box">
            <div className="phish-warning-icon">⚠️</div>
            <h2>Phishing Link Clicked!</h2>
            <p>You just clicked a <strong>simulated phishing link</strong>. In a real attack this leads to credential theft.</p>
            <div className="red-flags-list">
              <p className="red-flags-title">🔍 Red flags you missed:</p>
              {sim.redFlags.map((f, i) => (
                <div key={i} className="red-flag-item">⚠ {f}</div>
              ))}
            </div>
            <div className="phish-warning-actions">
              <button className="btn-danger" onClick={handleContinue}>Continue Simulation (New Tab) →</button>
              <button className="btn-ghost" onClick={() => navigate("/")}>Back to Dashboard</button>
            </div>
          </div>
        </div>
      )}

      <div className="sim-label">🎯 Simulation: {sim.loginType.toUpperCase()}</div>
      <div className="email-container">
        <div className="email-header" style={{ background: sim.headerBg }}>
          <div className="email-meta">
            <span className="email-avatar" style={{ background: sim.iconBg }}>{sim.icon}</span>
            <div>
              <div className="email-from">{sim.from}</div>
              <div className="email-to">To: {sim.to}</div>
            </div>
          </div>
          <span className="email-subject">{sim.subject}</span>
        </div>
        <div className="email-body">
          {sim.body}
          <button className="phish-btn" onClick={handleClick}>{sim.btnText}</button>
          <div className="email-divider" />
          <p className="email-footer">This is an automated security message. Do not reply to this email.</p>
        </div>
      </div>
    </div>
  );
}
