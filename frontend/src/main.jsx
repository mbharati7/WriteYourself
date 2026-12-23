
import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { JournalProvider } from "./context/JournalContext";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

import App from "./App";

import "./index.css";

function UserSession() {
  const { user } = useAuth();

  return (
    <JournalProvider key={user?.id || "guest"}>
      <App />
    </JournalProvider>
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <UserSession />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
