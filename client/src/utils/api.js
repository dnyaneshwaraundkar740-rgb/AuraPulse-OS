// Thin fetch wrapper for the REST API. The JWT is kept in localStorage ("ap_token").
const isLocal =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const API_ORIGIN = (
  isLocal
    ? ""
    : import.meta.env.VITE_API_URL || "https://aurapulse-os.onrender.com"
).replace(/\/+$/, "");

const BASE = API_ORIGIN + "/api";

export const token = {
  get: () => {
    try {
      return (
        localStorage.getItem("ap_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("aurapulse_token")
      );
    } catch (e) {
      return null;
    }
  },
  set: (t) => {
    try {
      if (t) {
        localStorage.setItem("ap_token", t);
        localStorage.setItem("token", t);
        localStorage.setItem("aurapulse_token", t);
      } else {
        localStorage.removeItem("ap_token");
        localStorage.removeItem("token");
        localStorage.removeItem("aurapulse_token");
      }
    } catch (e) {}
  },
};

async function req(method, path, body) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token.get() ? { Authorization: "Bearer " + token.get() } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw new Error("Cannot reach the server. Please check that the API is running.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Request failed.");
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (b) => req("POST", "/auth/register", b),
  login: (b) => req("POST", "/auth/login", b),
  me: () => req("GET", "/auth/me"),
  getProfile: () => req("GET", "/profile"),
  saveProfile: (b) => req("PUT", "/profile", b),
  getLogs: () => req("GET", "/logs"),
  addLog: (b) => req("POST", "/logs", b),
  clearLogs: () => req("DELETE", "/logs"),
  symptoms: () => req("GET", "/reference/symptoms"),
  medicines: () => req("GET", "/reference/medicines"),
  interactions: () => req("GET", "/reference/interactions"),
};