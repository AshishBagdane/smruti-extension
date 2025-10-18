import React from "react";
import ReactDOM from "react-dom/client";
import Popup from "./Popup.tsx";
import "../styles/globals.css";

console.log("🎯 Popup script loading..."); // Debug log

const rootElement = document.getElementById("root");
if (rootElement) {
  console.log("✅ Root element found, mounting Popup"); // Debug log
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Popup />
    </React.StrictMode>
  );
} else {
  console.error("❌ Root element not found!");
}
