import { logEvent } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function FakeEmail() {
  const navigate = useNavigate();

  const handleClick = async () => {
    await logEvent("LINK_CLICK");
    navigate("/login");
  };

  return (
    <div className="email">
      <h2>⚠ Security Alert</h2>
      <button onClick={handleClick}>Verify</button>
    </div>
  );
}