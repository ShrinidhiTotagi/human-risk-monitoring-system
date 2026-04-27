import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8001/api";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("hrm_token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      axios.get(`${API}/auth/me`)
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem("hrm_token");
          delete axios.defaults.headers.common["Authorization"];
          autoLogin();
        })
        .finally(() => setLoading(false));
    } else {
      autoLogin();
    }
  }, []);

  // Auto-login with default admin credentials for local dev
  async function autoLogin() {
    try {
      const res = await axios.post(`${API}/auth/login`, {
        email: "admin@humanrisk.io",
        password: "admin123",
      });
      const { token, user: userData } = res.data;
      localStorage.setItem("hrm_token", token);
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(userData);
    } catch (e) {
      console.error("Auto-login failed:", e.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("hrm_token");
    delete axios.defaults.headers.common["Authorization"];
    setUser(null);
    autoLogin();
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
