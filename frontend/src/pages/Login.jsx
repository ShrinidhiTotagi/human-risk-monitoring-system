import { useState } from "react";

export default function Login() {
  const [msg, setMsg] = useState("");

  const handleSubmit = () => {
    setMsg("⚠ Credentials submitted (RISK +50)");
    
    fetch("http://localhost:8000/api/log-event?user_id=54&event=CREDENTIAL_SUBMIT", {
      method: "POST"
    });
  };

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Fake Login Page</h2>

      <input placeholder="Email" /><br /><br />
      <input placeholder="Password" type="password" /><br /><br />

      <button onClick={handleSubmit}>Login</button>

      <p>{msg}</p>
    </div>
  );
}