import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/main.css";
import { createUser } from "./services/api";

async function start() {
  try {
    await createUser("demo@humanrisk.io");
  } catch {
    // user already exists, that's fine
  }

  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

start();
