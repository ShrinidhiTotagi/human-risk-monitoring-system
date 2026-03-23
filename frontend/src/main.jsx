import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.css";

async function start() {
  localStorage.clear(); // 🔥 IMPORTANT RESET (one time)


  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

start();