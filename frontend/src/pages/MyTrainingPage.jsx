import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { myTraining, completeTraining } from "../services/api";

export default function MyTrainingPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);

  useEffect(() => {
    myTraining()
      .then(r => setAssignments(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleComplete = async (assignmentId, score) => {
    setCompleting(assignmentId);
    try {
      await completeTraining(assignmentId, score);
      setAssignments(assignments.map(a =>
        a.id === assignmentId ? { ...a, status: "completed", score } : a
      ));
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(null);
    }
  };

  if (loading) return <Layout><div className="page-loading">Loading your training...</div></Layout>;

  const assigned = assignments.filter(a => a.status === "assigned");
  const inProgress = assignments.filter(a => a.status === "in_progress");
  const completed = assignments.filter(a => a.status === "completed");
  const overdue = assignments.filter(a => a.status === "overdue");

  return (
    <Layout>
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Training</h1>
            <p className="page-sub">Complete assigned security awareness training</p>
          </div>
        </div>

        <div className="training-stats">
          <div className="stat-box">
            <span className="stat-label">Assigned</span>
            <span className="stat-value">{assigned.length}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">In Progress</span>
            <span className="stat-value">{inProgress.length}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Completed</span>
            <span className="stat-value" style={{ color: "#00ff9f" }}>{completed.length}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Overdue</span>
            <span className="stat-value" style={{ color: "#ef4444" }}>{overdue.length}</span>
          </div>
        </div>

        {overdue.length > 0 && (
          <div className="alert-box alert-danger">
            <span className="alert-icon">Warning</span>
            <div>
              <div className="alert-title">Overdue Training</div>
              <div className="alert-msg">You have {overdue.length} overdue training module(s). Please complete them as soon as possible.</div>
            </div>
          </div>
        )}

        {assigned.length > 0 && (
          <div className="training-section">
            <h2 className="section-title">Assigned Training</h2>
            <div className="training-cards">
              {assigned.map(a => (
                <div key={a.id} className="training-card">
                  <div className="training-header">
                    <h3>{a.module_title}</h3>
                    <span className="training-category">{a.category}</span>
                  </div>
                  <p className="training-desc">{a.module_description}</p>
                  <div className="training-meta">
                    <span>Time: {a.duration_min} minutes</span>
                    <span>Level: {a.difficulty}</span>
                    <span>Trigger: {a.trigger}</span>
                  </div>
                  <div className="training-due">
                    Due: {a.due_date ? new Date(a.due_date).toLocaleDateString() : "No deadline"}
                  </div>
                  <button
                    onClick={() => handleComplete(a.id, 85)}
                    disabled={completing === a.id}
                    className="btn-primary"
                  >
                    {completing === a.id ? "Completing..." : "Start Training"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {inProgress.length > 0 && (
          <div className="training-section">
            <h2 className="section-title">In Progress</h2>
            <div className="training-cards">
              {inProgress.map(a => (
                <div key={a.id} className="training-card">
                  <div className="training-header">
                    <h3>{a.module_title}</h3>
                    <span className="status-chip status-in_progress">In Progress</span>
                  </div>
                  <p className="training-desc">{a.module_description}</p>
                  <div className="training-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: "45%" }}></div>
                    </div>
                    <span className="progress-text">45% complete</span>
                  </div>
                  <button onClick={() => handleComplete(a.id, 75)} className="btn-primary">
                    Continue
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {completed.length > 0 && (
          <div className="training-section">
            <h2 className="section-title">Completed</h2>
            <div className="training-cards">
              {completed.map(a => (
                <div key={a.id} className="training-card completed">
                  <div className="training-header">
                    <h3>{a.module_title}</h3>
                    <span className="status-chip status-completed">Completed</span>
                  </div>
                  <div className="training-score">
                    <span className="score-label">Score</span>
                    <span className="score-value" style={{ color: a.score >= 80 ? "#00ff9f" : "#f59e0b" }}>
                      {a.score}%
                    </span>
                  </div>
                  <div className="training-completed-date">
                    Completed: {a.completed_at ? new Date(a.completed_at).toLocaleDateString() : "—"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {assignments.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">Graduation Cap</div>
            <p>No training assigned yet</p>
            <p style={{ fontSize: "12px", color: "#64748b" }}>Training will be assigned based on your risk profile and campaign results</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
