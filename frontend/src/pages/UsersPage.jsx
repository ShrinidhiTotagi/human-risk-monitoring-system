import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { listUsers, listDepartments } from "../services/api";
import { useAuth } from "../context/AuthContext";

function RiskBadge({ score }) {
  let band, color;
  if (score < 20) { band = "Low"; color = "#00ff9f"; }
  else if (score < 40) { band = "Guarded"; color = "#60a5fa"; }
  else if (score < 60) { band = "Elevated"; color = "#f59e0b"; }
  else if (score < 80) { band = "High"; color = "#fb923c"; }
  else { band = "Critical"; color = "#ef4444"; }
  return <span className="risk-badge" style={{ color, borderColor: color }}>{band}</span>;
}

export default function UsersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [sortBy, setSortBy] = useState("risk");

  useEffect(() => {
    Promise.all([
      listUsers(filterDept ? { dept: filterDept } : {}),
      listDepartments(),
    ])
      .then(([usersRes, deptsRes]) => {
        setUsers(usersRes.data);
        setDepartments(deptsRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterDept]);

  let filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (sortBy === "risk") filtered.sort((a, b) => b.risk_score - a.risk_score);
  else if (sortBy === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
  else if (sortBy === "dept") filtered.sort((a, b) => (a.department || "").localeCompare(b.department || ""));

  if (loading) return <Layout><div className="page-loading">Loading users...</div></Layout>;

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Users Directory</h1>
            <p className="page-sub">Manage employees and monitor risk profiles</p>
          </div>
        </div>

        <div className="users-controls">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="filter-select">
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="risk">Sort by Risk</option>
            <option value="name">Sort by Name</option>
            <option value="dept">Sort by Department</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <p>No users found</p>
          </div>
        ) : (
          <div className="users-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ fontSize: "12px", color: "#64748b" }}>{u.email}</td>
                    <td><span className="dept-chip">{u.department || "—"}</span></td>
                    <td style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: 700, color: "#334155" }}>
                      {u.role}
                    </td>
                    <td style={{ fontWeight: 800, fontSize: "14px" }}>
                      {u.risk_score}
                    </td>
                    <td>
                      <RiskBadge score={u.risk_score} />
                    </td>
                    <td>
                      <button
                        onClick={() => navigate(`/users/${u.id}`)}
                        className="btn-view"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
