import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Welcome from "./views/WelcomePage.jsx";
import Auth from "./views/Auth.jsx";

function Root() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user") || localStorage.getItem("aurapulse_user");
      const token = localStorage.getItem("token") || localStorage.getItem("aurapulse_token");
      return token && saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [screen, setScreen] = useState("welcome");

  const handleLogin = (loggedInUser, token) => {
    if (token) localStorage.setItem("token", token);
    if (loggedInUser) localStorage.setItem("user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("aurapulse_token");
    localStorage.removeItem("user");
    localStorage.removeItem("aurapulse_user");
    setUser(null);
    setScreen("welcome");
  };

  if (!user) {
    if (screen === "welcome") {
      return <Welcome onStart={() => setScreen("auth")} />;
    }
    return <Auth onIn={handleLogin} onBack={() => setScreen("welcome")} />;
  }

  return <App user={user} logout={handleLogout} />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);