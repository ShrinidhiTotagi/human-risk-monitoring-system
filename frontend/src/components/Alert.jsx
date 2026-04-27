import { useState, useEffect } from "react";

export default function Alert({ score }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (score >= 70) setVisible(true);
    else setVisible(false);
  }, [score]);

  if (!visible) return null;

  const level = score >= 90 ? "CRITICAL THREAT" : "HIGH RISK DETECTED";
  const msg = score >= 90
    ? "Immediate action required — phishing or credential theft detected."
    : "Suspicious behavior detected. Review your recent activity.";

  return (
    <div className="alert-banner">
      <div className="alert-left">
        <span className="alert-icon">🚨</span>
        <div>
          <div className="alert-title">{level}</div>
          <div className="alert-msg">{msg}</div>
        </div>
      </div>
      <div className="alert-right">
        <span className="alert-score">{score}</span>
        <button className="alert-close" onClick={() => setVisible(false)}>✕</button>
      </div>
    </div>
  );
}
