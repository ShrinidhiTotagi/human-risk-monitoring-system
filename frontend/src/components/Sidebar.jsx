import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { to: "/", icon: "📊", label: "Dashboard", roles: ["admin", "manager", "employee"] },
  { to: "/real-monitoring", icon: "🔴", label: "Live Monitoring", roles: ["admin", "manager", "employee"] },
  { to: "/admin", icon: "🏢", label: "Admin Overview", roles: ["admin"] },
  { to: "/users", icon: "👥", label: "Users", roles: ["admin", "manager"] },
  { to: "/campaigns", icon: "🎯", label: "Campaigns", roles: ["admin", "manager"] },
  { to: "/training", icon: "📚", label: "Training", roles: ["admin", "manager"] },
  { to: "/incidents", icon: "🚨", label: "Incidents", roles: ["admin", "manager"] },
  { to: "/reports", icon: "📈", label: "Reports", roles: ["admin", "manager"] },
  { to: "/simulations", icon: "🎣", label: "Phishing Sims", roles: ["admin", "manager", "employee"] },
  { to: "/extension", icon: "🔌", label: "Extension", roles: ["admin", "manager", "employee"] },
  { to: "/extension-health", icon: "💚", label: "Ext Health", roles: ["admin", "manager", "employee"] },
  { to: "/profile", icon: "👤", label: "Profile", roles: ["admin", "manager", "employee"] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role || "employee";

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">🛡️</span>
        <div>
          <div className="sidebar-title">HRM Platform</div>
          <div className="sidebar-version">v4.0</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV.filter(n => n.roles.includes(role)).map(n => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === "/"}
            className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
          >
            <span className="sidebar-icon">{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-avatar">{user?.name?.[0] || "?"}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name || user?.email}</div>
          <div className="sidebar-user-role">{role}</div>
        </div>
      </div>
    </aside>
  );
}
