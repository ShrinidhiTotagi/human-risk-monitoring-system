import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, CartesianGrid, Dot
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const color = val < 40 ? "#00ff9f" : val < 70 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{
      background: "#0a0f1e", border: `1px solid ${color}40`,
      borderRadius: 10, padding: "10px 16px",
      boxShadow: `0 0 20px ${color}20`
    }}>
      <p style={{ color: "#475569", fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color, fontWeight: 800, fontSize: 22, lineHeight: 1 }}>{val}</p>
      <p style={{ color: "#334155", fontSize: 11, marginTop: 2 }}>
        {val < 40 ? "Safe" : val < 70 ? "Warning" : "Threat"}
      </p>
    </div>
  );
}

function CustomDot(props) {
  const { cx, cy, value } = props;
  const color = value < 40 ? "#00ff9f" : value < 70 ? "#f59e0b" : "#ef4444";
  return <circle cx={cx} cy={cy} r={3} fill={color} stroke="#060b14" strokeWidth={2} />;
}

export default function RiskChart({ data }) {
  const last = data[data.length - 1]?.score ?? 0;
  const strokeColor = last < 40 ? "#00ff9f" : last < 70 ? "#f59e0b" : "#ef4444";
  const gradId = last < 40 ? "gradGreen" : last < 70 ? "gradYellow" : "gradRed";
  const gradColor = strokeColor;

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={gradColor} stopOpacity={0.3} />
            <stop offset="100%" stopColor={gradColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#0f2040" vertical={false} />
        <XAxis dataKey="time" stroke="#0f2040" tick={{ fill: "#334155", fontSize: 11 }} tickLine={false} />
        <YAxis domain={[0, 100]} stroke="#0f2040" tick={{ fill: "#334155", fontSize: 11 }} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#1e293b", strokeWidth: 1 }} />
        <ReferenceLine y={70} stroke="#ef444440" strokeDasharray="5 4"
          label={{ value: "THREAT", fill: "#ef444480", fontSize: 10, position: "insideTopRight" }} />
        <ReferenceLine y={40} stroke="#f59e0b40" strokeDasharray="5 4"
          label={{ value: "WARNING", fill: "#f59e0b80", fontSize: 10, position: "insideTopRight" }} />
        <Area
          type="monotone" dataKey="score"
          stroke={strokeColor} strokeWidth={2.5}
          fill={`url(#${gradId})`}
          dot={<CustomDot />}
          activeDot={{ r: 6, fill: strokeColor, stroke: "#060b14", strokeWidth: 2 }}
          style={{ transition: "stroke 0.5s" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
