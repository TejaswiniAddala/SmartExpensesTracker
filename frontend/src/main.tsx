import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Runtime sanity logging to help debug blank page issues
console.log("main.tsx: booting app");
window.addEventListener("error", (e) => {
  console.error("Unhandled window error:", e.error || e.message || e);
});
window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled promise rejection:", e.reason || e);
});

try {
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log("main.tsx: React render called");
} catch (err) {
  console.error("React render threw:", err);
}
