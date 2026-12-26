import { useState } from "react";
import { api } from "../utils/api";
import { Ic, Btn } from "../components/ui";

export default function Auth({ onIn }) {
  const [mode, setMode] = useState("login"),
    [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" }),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value }),
    reg = mode === "register";

  const submit = async () => {
    setErr("");
    const em = f.email.trim().toLowerCase();
    // Same client-side validation order as the original
    if (reg && !f.name.trim()) return setErr("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(em)) return setErr("Enter a valid email address.");
    if (f.pw.length < 6) return setErr("Password must be at least 6 characters.");
    if (reg && f.pw !== f.pw2) return setErr("Passwords do not match.");
    setBusy(true);
    try {
      const data = reg
        ? await api.register({ name: f.name.trim(), email: em, password: f.pw, password2: f.pw2 })
        : await api.login({ email: em, password: f.pw });

      const userObj = data?.user || data;
      const jwt = data?.token || data?.accessToken || data?.jwt;

      if (jwt) {
        localStorage.setItem("ap_token", jwt);
        localStorage.setItem("token", jwt);
        localStorage.setItem("aurapulse_token", jwt);
      }

      onIn(userObj, jwt);
    } catch (e) {
      setBusy(false);
      setErr(e.message);
    }
  };

  const F = (k, l, t) => (
    <label key={k} className="block text-xs text-slate-400">
      {l}
      <input
        type={t || "text"}
        value={f[k]}
        onChange={set(k)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        className="w-full mt-1 text-sm text-white"
      />
    </label>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card fade w-full max-w-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="beat w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
            <Ic n="heart" s={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white leading-tight">
              AuraPulse <span className="shine">OS</span>
            </h1>
            <p className="text-xs text-slate-400">
              {reg ? "Create your account" : "Sign in to your health dashboard"}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl">
          {[
            ["login", "Log in"],
            ["register", "Create account"],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => {
                setMode(k);
                setErr("");
              }}
              className={
                "py-2 text-sm rounded-lg font-medium " +
                (mode === k
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:bg-slate-800")
              }
            >
              {l}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {reg && F("name", "Full name")}
          {F("email", "Email", "email")}
          {F("pw", "Password", "password")}
          {reg && F("pw2", "Confirm password", "password")}
        </div>
        {err && <p className="text-sm text-rose-400">{err}</p>}
        <Btn onClick={submit} disabled={busy} className="w-full py-3">
          {busy ? "Please wait…" : reg ? "Create account" : "Log in"}
        </Btn>
        <p className="text-[11px] text-slate-500">
          Demo login: accounts are stored in this browser only, with salted and
          hashed passwords. A production system would use a secure server.
        </p>
      </div>
    </div>
  );
}