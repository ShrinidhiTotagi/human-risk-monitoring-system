import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { logEvent } from "../services/api";
import { useAuth } from "../context/AuthContext";

/* ─── PayPal Style ─── */
function PayPalLogin({ onSubmit }) {
  return (
    <div style={{ minHeight: "100vh", background: "#f5f7fa", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ background: "white", borderRadius: 16, padding: "40px 36px", width: 380, boxShadow: "0 8px 40px rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, fontWeight: 900, color: "#003087", letterSpacing: -1 }}>Pay<span style={{ color: "#009cde" }}>Pal</span></div>
          <p style={{ color: "#6b7280", fontSize: 14, marginTop: 6 }}>Log in to your account</p>
        </div>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <input style={{ padding: "13px 16px", border: "1.5px solid #d1d5db", borderRadius: 8, fontSize: 15, outline: "none" }} type="email" placeholder="Email" required />
          <input style={{ padding: "13px 16px", border: "1.5px solid #d1d5db", borderRadius: 8, fontSize: 15, outline: "none" }} type="password" placeholder="Password" required />
          <button type="submit" style={{ background: "#003087", color: "white", border: "none", padding: "14px", borderRadius: 24, fontSize: 16, fontWeight: 700, cursor: "pointer" }}>Log In</button>
        </form>
        <div style={{ textAlign: "center", fontSize: 12, color: "#9ca3af" }}>
          <span style={{ color: "#003087", cursor: "pointer" }}>Forgot password?</span> · <span style={{ color: "#003087", cursor: "pointer" }}>Sign Up</span>
        </div>
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: "#ef4444", textAlign: "center" }}>
          🔴 http://paypa1-secure-verify.com/account/confirm
        </div>
      </div>
    </div>
  );
}

/* ─── Microsoft Style ─── */
function MicrosoftLogin({ onSubmit }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  return (
    <div style={{ minHeight: "100vh", background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ width: 440, padding: "44px 44px 36px", border: "1px solid #e5e7eb", borderRadius: 4 }}>
        <div style={{ marginBottom: 20 }}>
          <svg width="108" height="24" viewBox="0 0 108 24"><rect x="0" y="0" width="11" height="11" fill="#f25022"/><rect x="12" y="0" width="11" height="11" fill="#7fba00"/><rect x="0" y="12" width="11" height="11" fill="#00a4ef"/><rect x="12" y="12" width="11" height="11" fill="#ffb900"/><text x="28" y="17" fontFamily="Segoe UI" fontSize="18" fontWeight="600" fill="#1b1b1b">Microsoft</text></svg>
        </div>
        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: 24, fontWeight: 600, color: "#1b1b1b", margin: 0 }}>Sign in</h2>
            <input value={email} onChange={e => setEmail(e.target.value)} style={{ padding: "8px 0", border: "none", borderBottom: "2px solid #0078d4", fontSize: 15, outline: "none", width: "100%" }} type="email" placeholder="Email, phone, or Skype" required />
            <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>No account? <span style={{ color: "#0078d4", cursor: "pointer" }}>Create one!</span></p>
            <button onClick={() => email && setStep(2)} style={{ background: "#0078d4", color: "white", border: "none", padding: "10px 20px", fontSize: 15, cursor: "pointer", alignSelf: "flex-end", marginTop: 8 }}>Next</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: 24, fontWeight: 600, color: "#1b1b1b", margin: 0 }}>Enter password</h2>
            <div style={{ background: "#f3f4f6", padding: "8px 12px", borderRadius: 4, fontSize: 14, color: "#374151" }}>← {email}</div>
            <input style={{ padding: "8px 0", border: "none", borderBottom: "2px solid #0078d4", fontSize: 15, outline: "none", width: "100%" }} type="password" placeholder="Password" required />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <span style={{ fontSize: 13, color: "#0078d4", cursor: "pointer" }}>Forgot password?</span>
              <button type="submit" style={{ background: "#0078d4", color: "white", border: "none", padding: "10px 20px", fontSize: 15, cursor: "pointer" }}>Sign in</button>
            </div>
          </form>
        )}
        <div style={{ marginTop: 20, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 4, padding: "8px 12px", fontSize: 11, color: "#ef4444" }}>
          🔴 http://micros0ft-365-login.com/renew
        </div>
      </div>
    </div>
  );
}

/* ─── Amazon Style ─── */
function AmazonLogin({ onSubmit }) {
  return (
    <div style={{ minHeight: "100vh", background: "#eaeded", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: "#232f3e", letterSpacing: -1 }}>amazon</div>
      </div>
      <div style={{ background: "white", border: "1px solid #d5d9d9", borderRadius: 8, padding: "24px 28px", width: 360, boxShadow: "0 2px 4px rgba(0,0,0,0.08)" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f1111", marginBottom: 20 }}>Sign in</h2>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#0f1111", display: "block", marginBottom: 4 }}>Email or mobile phone number</label>
            <input style={{ width: "100%", padding: "7px 10px", border: "1px solid #888c8c", borderRadius: 4, fontSize: 14, boxSizing: "border-box" }} type="email" required />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#0f1111", display: "block", marginBottom: 4 }}>Password <span style={{ color: "#007185", fontWeight: 400, fontSize: 12, cursor: "pointer" }}>Forgot your password?</span></label>
            <input style={{ width: "100%", padding: "7px 10px", border: "1px solid #888c8c", borderRadius: 4, fontSize: 14, boxSizing: "border-box" }} type="password" required />
          </div>
          <button type="submit" style={{ background: "linear-gradient(to bottom, #f7dfa5, #f0c14b)", border: "1px solid #a88734", borderRadius: 4, padding: "8px", fontSize: 14, cursor: "pointer", fontWeight: 600, color: "#111" }}>
            Continue
          </button>
        </form>
        <p style={{ fontSize: 11, color: "#555", marginTop: 14, lineHeight: 1.6 }}>By continuing, you agree to Amazon's <span style={{ color: "#007185" }}>Conditions of Use</span> and <span style={{ color: "#007185" }}>Privacy Notice</span>.</p>
        <div style={{ marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 4, padding: "7px 10px", fontSize: 11, color: "#ef4444" }}>
          🔴 http://amaz0n-order-verify.com/cancel
        </div>
      </div>
    </div>
  );
}

/* ─── Chase Bank Style ─── */
function ChaseLogin({ onSubmit }) {
  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", display: "flex", flexDirection: "column", fontFamily: "'Georgia', serif" }}>
      <div style={{ background: "#117a65", padding: "14px 32px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: "white", letterSpacing: 2 }}>CHASE</div>
        <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.3)" }} />
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>Secure Banking Portal</div>
        <div style={{ marginLeft: "auto", fontSize: 12, color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", gap: 6 }}>
          <span>🔒</span> 256-bit SSL Encrypted
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div style={{ background: "white", borderRadius: 4, padding: "36px 40px", width: 400, boxShadow: "0 4px 20px rgba(0,0,0,0.1)", borderTop: "4px solid #117a65" }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a202c", marginBottom: 6 }}>Identity Verification</h2>
          <p style={{ fontSize: 13, color: "#718096", marginBottom: 24 }}>Your account has been temporarily restricted. Please verify your identity to restore access.</p>
          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#4a5568", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>Username / Email</label>
              <input style={{ width: "100%", padding: "11px 14px", border: "1px solid #cbd5e0", borderRadius: 4, fontSize: 14, boxSizing: "border-box" }} type="email" required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#4a5568", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>One-Time Passcode (OTP)</label>
              <input style={{ width: "100%", padding: "11px 14px", border: "1px solid #cbd5e0", borderRadius: 4, fontSize: 14, letterSpacing: 6, boxSizing: "border-box" }} type="text" placeholder="• • • • • •" maxLength={6} required />
            </div>
            <button type="submit" style={{ background: "#117a65", color: "white", border: "none", padding: "13px", fontSize: 15, fontWeight: 700, cursor: "pointer", borderRadius: 4, marginTop: 4 }}>
              Verify & Restore Access
            </button>
          </form>
          <div style={{ marginTop: 16, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 4, padding: "8px 12px", fontSize: 11, color: "#ef4444" }}>
            🔴 http://chase-secure-otp.com/verify
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── IT Terminal Style ─── */
function ITLogin({ onSubmit }) {
  const [typed, setTyped] = useState("");
  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace" }}>
      <div style={{ width: 520, border: "1px solid #00ff41", borderRadius: 4, overflow: "hidden", boxShadow: "0 0 40px rgba(0,255,65,0.15)" }}>
        <div style={{ background: "#111", borderBottom: "1px solid #00ff41", padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f57" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#febc2e" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28c840" }} />
          <span style={{ marginLeft: 8, fontSize: 12, color: "#00ff41" }}>corp-it-portal — password-reset@company-support.net</span>
        </div>
        <div style={{ background: "#0a0a0a", padding: "28px 32px" }}>
          <div style={{ color: "#00ff41", fontSize: 13, marginBottom: 20, lineHeight: 1.8 }}>
            <div>$ <span style={{ color: "#fff" }}>connect --secure corp-it-portal.internal</span></div>
            <div style={{ color: "#888" }}>[OK] TLS handshake complete</div>
            <div style={{ color: "#888" }}>[OK] Session token generated</div>
            <div style={{ color: "#f59e0b" }}>[!] Password reset required — policy enforcement</div>
            <div style={{ marginTop: 8 }}>$ <span style={{ color: "#fff" }}>authenticate --user</span></div>
          </div>
          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ color: "#00ff41", fontSize: 12, marginBottom: 6 }}>corporate_email:</div>
              <input style={{ width: "100%", background: "#111", border: "1px solid #00ff41", color: "#00ff41", padding: "10px 14px", fontSize: 14, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} type="email" required />
            </div>
            <div>
              <div style={{ color: "#00ff41", fontSize: 12, marginBottom: 6 }}>current_password:</div>
              <input style={{ width: "100%", background: "#111", border: "1px solid #00ff41", color: "#00ff41", padding: "10px 14px", fontSize: 14, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} type="password" required />
            </div>
            <div>
              <div style={{ color: "#00ff41", fontSize: 12, marginBottom: 6 }}>new_password:</div>
              <input value={typed} onChange={e => setTyped(e.target.value)} style={{ width: "100%", background: "#111", border: "1px solid #00ff41", color: "#00ff41", padding: "10px 14px", fontSize: 14, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} type="password" required />
            </div>
            <button type="submit" style={{ background: "transparent", border: "1px solid #00ff41", color: "#00ff41", padding: "12px", fontSize: 14, fontFamily: "monospace", cursor: "pointer", marginTop: 4, letterSpacing: 1 }}>
              $ ./reset-password.sh --confirm ▮
            </button>
          </form>
          <div style={{ marginTop: 16, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 4, padding: "8px 12px", fontSize: 11, color: "#f87171", fontFamily: "monospace" }}>
            🔴 http://company-it-portal-reset.com/password
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Stolen Screen (shared) ─── */
function StolenScreen({ type, navigate }) {
  const labels = {
    paypal: { color: "#003087", name: "PayPal" },
    microsoft: { color: "#0078d4", name: "Microsoft 365" },
    amazon: { color: "#ff9900", name: "Amazon" },
    bank: { color: "#117a65", name: "Chase Bank" },
    it: { color: "#00ff41", name: "Corporate Portal" },
  };
  const l = labels[type] || { color: "#ef4444", name: "Account" };

  return (
    <div style={{ minHeight: "100vh", background: "#060b14", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div className="credential-stolen-box">
        <div className="stolen-icon">💀</div>
        <h2>Your {l.name} Credentials Were Stolen!</h2>
        <p>In a real attack, the attacker now has full access to your <strong style={{ color: l.color }}>{l.name}</strong> account.</p>
        <div className="stolen-stats">
          <div className="stolen-stat"><span>Risk Added</span><strong style={{ color: "#ef4444" }}>+50</strong></div>
          <div className="stolen-stat"><span>Attack Type</span><strong>Phishing</strong></div>
          <div className="stolen-stat"><span>Threat Level</span><strong style={{ color: "#ef4444" }}>HIGH</strong></div>
        </div>
        <p className="stolen-tip">💡 Always verify the URL in your browser before entering any credentials. Real sites use their exact domain with <code>https://</code>.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={() => { window.close(); navigate("/"); }}>View Dashboard →</button>
          <button className="btn-ghost" onClick={() => navigate("/simulations")}>Try Another Sim</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function SimLogin() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const uid = authUser?.id || 1;
  const [submitted, setSubmitted] = useState(false);

  if (!["paypal", "microsoft", "amazon", "bank", "it"].includes(type)) {
    navigate("/simulations");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const urls = {
      paypal: "http://paypa1-secure-verify.com/account/confirm",
      microsoft: "http://micros0ft-365-login.com/renew",
      amazon: "http://amaz0n-order-verify.com/cancel",
      bank: "http://chase-secure-otp.com/verify",
      it: "http://company-it-portal-reset.com/password",
    };
    await logEvent("CREDENTIAL_SUBMIT", urls[type], uid);
    setSubmitted(true);
  };

  if (submitted) return <StolenScreen type={type} navigate={navigate} />;

  if (type === "paypal")    return <PayPalLogin    onSubmit={handleSubmit} />;
  if (type === "microsoft") return <MicrosoftLogin onSubmit={handleSubmit} />;
  if (type === "amazon")    return <AmazonLogin    onSubmit={handleSubmit} />;
  if (type === "bank")      return <ChaseLogin     onSubmit={handleSubmit} />;
  if (type === "it")        return <ITLogin        onSubmit={handleSubmit} />;
}
