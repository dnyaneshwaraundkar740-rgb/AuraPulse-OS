import { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { api, token } from "./utils/api";
import App from "./App";
import Auth from "./views/Auth";

// Root: restores the session from the JWT, otherwise shows the Auth screen
function Root() {
  const [u, setU] = useState(null);
  const [ready, setReady] = useState(!token.get());
  useEffect(() => {
    if (!token.get()) return;
    api.me().then((d) => setU(d.user)).catch(() => token.set(null)).finally(() => setReady(true));
  }, []);
  const enter = ({ token: t, user }) => { token.set(t); setU(user); };
  const out = () => { token.set(null); setU(null); };
  if (!ready) return null;
  return u ? <App key={u.id} user={u} logout={out} /> : <Auth onIn={enter} />;
}

// Button ripple effect (same as the original)
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("button");
  if (!b || b.disabled) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), sp = document.createElement("span");
  sp.className = "rip";
  sp.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
  b.appendChild(sp);
  setTimeout(() => sp.remove(), 650);
});

ReactDOM.createRoot(document.getElementById("root")).render(<Root />);
