import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { healthCheck } from "../services/api";

export default function Navbar() {
  const { pathname } = useLocation();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const check = async () => {
      try { await healthCheck(); setOnline(true); }
      catch { setOnline(false); }
    };
    check();
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, []);

  const simActive = pathname.startsWith("/sim") || pathname === "/simulations";

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="nav-logo">🔐</span>
        <span>Human Risk Platform</span>
        <span className="live-dot" title="Live monitoring active" />
      </div>
      <div className="nav-links">
        <Link to="/"            className={pathname === "/"            ? "nav-active" : ""}>Dashboard</Link>
        <Link to="/simulations" className={simActive                   ? "nav-active" : ""}>Phishing Sims</Link>
        <Link to="/profile"     className={pathname === "/profile"     ? "nav-active" : ""}>Profile</Link>
        <Link to="/extension"   className={pathname === "/extension"   ? "nav-active" : ""}>Extension</Link>
      </div>
      <div className="nav-health">
        <span className={`health-dot ${online ? "health-online" : "health-offline"}`} />
        <span className="health-label">{online ? "API Online" : "API Offline"}</span>
      </div>
    </nav>
  );
}
