export default function Alert({ score }) {
  if (score < 70) return null;

  return (
    <div className="alert">
      🚨 HIGH RISK DETECTED
    </div>
  );
}