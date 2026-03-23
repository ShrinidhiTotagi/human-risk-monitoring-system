import { logEvent } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function FakeLogin() {
  const navigate = useNavigate();

  const handleSubmit = async () => {
    await logEvent("CREDENTIAL_SUBMIT");
    navigate("/");
  };

  return (
    <div>
      <h2>Login</h2>
      <button onClick={handleSubmit}>Login</button>
    </div>
  );
}