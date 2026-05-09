import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <div style={{ padding: "24px", fontFamily: "Segoe UI, sans-serif" }}>
        <h2>Missing Clerk Key</h2>
        <p>Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>frontend/.env</code> and restart dev server.</p>
      </div>
    </React.StrictMode>,
  );
} else {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <ClerkProvider publishableKey={publishableKey}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    </React.StrictMode>,
  );
}
