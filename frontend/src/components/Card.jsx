export default function Card({ title, value, color }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <h1 style={{ color }}>{value}</h1>
    </div>
  );
}