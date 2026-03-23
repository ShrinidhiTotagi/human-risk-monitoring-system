import { useEffect, useState } from "react";
import RiskChart from "../components/RiskChart";
import RiskRing from "../components/RiskRing";
import Map from "../components/Map";
import Alert from "../components/Alert";

export default function Dashboard() {
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);

  const USER_ID = 1; // 🔥 make sure this matches backend + extension

  const fetchData = async () => {
    try {
      const res = await fetch(
        `http://localhost:8000/api/user-data?user_id=${USER_ID}`
      );

      const data = await res.json();

      console.log("FRONTEND DATA:", data); // 🔥 debug

      const newScore = data?.risk_score || 0;

      // ✅ FORCE update (important fix)
      setScore((prev) => {
        if (prev !== newScore) {
          return newScore;
        }
        return prev;
      });

      // ✅ update history (limit last 10)
      setHistory((prev) => [
        ...prev.slice(-10),
        {
          time: new Date().toLocaleTimeString(),
          score: newScore,
        },
      ]);
    } catch (err) {
      console.error("❌ ERROR:", err);
    }
  };

  useEffect(() => {
    fetchData();

    // 🔥 faster sync (important)
    const interval = setInterval(fetchData, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard">

      {/* 🚨 ALERT */}
      <Alert score={score} />

      <h1 className="title">🔐 Human Risk Platform</h1>

      <div className="grid">

        {/* 🔵 RISK RING */}
        <div className="card">
          <h3>Risk Score</h3>
          <RiskRing score={score} />
        </div>

        {/* 📊 STATUS */}
        <div className="card">
          <h3>Status</h3>
          <h2 className="status">
            {score < 50 ? "SAFE" : score < 80 ? "WARNING" : "THREAT"}
          </h2>
        </div>

        {/* 📈 CHART */}
        <div className="card wide">
          <h3>Risk Trend</h3>
          <RiskChart data={history} />
        </div>

        {/* 🌍 MAP */}
        <div className="card">
          <h3>Global Activity</h3>
          <Map />
        </div>

        {/* 📜 LOGS */}
        <div className="card">
          <h3>Activity</h3>
          {history.slice().reverse().map((item, i) => (
            <div key={i} className="log">
              <span>{item.time}</span>
              <span>{item.score}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}