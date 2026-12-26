import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Welcome from "./views/WelcomePage.jsx";
import Auth from "./views/Auth.jsx";

function Root() {
  const [user, setUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem("user") || localStorage.getItem("aurapulse_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [screen, setScreen] = useState("welcome"); // "welcome" | "auth"

  const handleLogin = (loggedInUser, token) => {
    const safeUser =
      loggedInUser && typeof loggedInUser === "object"
        ? loggedInUser
        : { name: "User" };

    if (token) {
      localStorage.setItem("ap_token", token);
      localStorage.setItem("token", token);
      localStorage.setItem("aurapulse_token", token);
    }
    localStorage.setItem("user", JSON.stringify(safeUser));
    localStorage.setItem("aurapulse_user", JSON.stringify(safeUser));
    setUser(safeUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("ap_token");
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