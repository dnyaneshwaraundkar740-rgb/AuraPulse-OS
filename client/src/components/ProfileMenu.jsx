import { useEffect, useRef, useState } from "react";
import Profile from "./views/Profile";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ProfileMenu({ user, id = {}, onSave, onLogout, onDeleteAccount }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: id.name || user?.name || "",
    dob: id.dob || "",
    blood: id.blood || "B+",
    allergies: id.allergies || "",
    cond: id.cond || "",
    c1: id.c1 || "",
    c2: id.c2 || "",
  });
  const menuRef = useRef(null);

  useEffect(() => {
    setForm({
      name: id.name || user?.name || "",
      dob: id.dob || "",
      blood: id.blood || "B+",
      allergies: id.allergies || "",
      cond: id.cond || "",
      c1: id.c1 || "",
      c2: id.c2 || "",
    });
  }, [id, user]);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
        setEditing(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    onSave?.({
      ...id,
      name: form.name.trim() || user?.name,
      dob: form.dob.trim(),
      blood: form.blood,
      allergies: form.allergies.trim(),
      cond: form.cond.trim(),
      c1: form.c1.trim(),
      c2: form.c2.trim(),
    });
    setEditing(false);
  };

  const initials = (id.name || user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div ref={menuRef} className="relative" style={{ zIndex: 50 }}>
      {/* Header Profile Trigger Pill (Adapts to Light & Dark) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-card)",
          color: "var(--text-primary)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
          style={{ backgroundColor: "var(--accent-1)" }}
        >
          {initials}
        </span>
        <span className="hidden sm:inline" style={{ color: "var(--text-primary)" }}>
          {id.name || user?.name || "Profile"}
        </span>
        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          {open ? "▲" : "▼"}
        </span>
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          className="dd-panel absolute right-0 mt-2 w-72 rounded-2xl p-4 border"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--border-card)",
            color: "var(--text-primary)",
            boxShadow: "var(--shadow-card-hover)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          {/* User Header */}
          <div className="pb-3 mb-3 border-b" style={{ borderColor: "var(--border-card)" }}>
            <div className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
              {id.name || user?.name}
            </div>
            <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {user?.email}
            </div>
            <div className="text-xs font-semibold mt-1" style={{ color: "var(--accent-1)" }}>
              Blood Group: {id.blood || "Not set"} {id.dob ? `· DOB ${id.dob}` : ""}
            </div>
          </div>

          {!editing ? (
            <div className="flex flex-col gap-1.5 text-sm">
              <div
                className="text-xs space-y-1 pb-2 mb-2 border-b"
                style={{ borderColor: "var(--border-card)", color: "var(--text-secondary)" }}
              >
                <div>
                  <strong style={{ color: "var(--text-primary)" }}>Allergies:</strong>{" "}
                  {id.allergies || "None added"}
                </div>
                <div>
                  <strong style={{ color: "var(--text-primary)" }}>Conditions:</strong>{" "}
                  {id.cond || "None added"}
                </div>
                <div>
                  <strong style={{ color: "var(--text-primary)" }}>Contact 1:</strong>{" "}
                  {id.c1 || "Not set"}
                </div>
                <div>
                  <strong style={{ color: "var(--text-primary)" }}>Contact 2:</strong>{" "}
                  {id.c2 || "Not set"}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditing(true)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-card)",
                  color: "var(--text-primary)",
                }}
              >
                Edit Profile & Medical ID
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout?.();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-white transition"
                style={{
                  backgroundColor: "var(--accent-1)",
                  borderColor: "transparent",
                }}
              >
                Log out
              </button>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Delete your account and all saved health data? This cannot be undone."
                    )
                  ) {
                    setOpen(false);
                    onDeleteAccount?.();
                  }
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition"
                style={{
                  color: "#f43f5e",
                  backgroundColor: "rgba(244, 63, 94, 0.12)",
                  borderColor: "rgba(244, 63, 94, 0.28)",
                }}
              >
                Delete Account
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-2 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Full Name
                </span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-input)",
                    color: "var(--text-input)",
                  }}
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    DOB
                  </span>
                  <input
                    placeholder="YYYY-MM-DD"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    style={{
                      backgroundColor: "var(--bg-input)",
                      borderColor: "var(--border-input)",
                      color: "var(--text-input)",
                    }}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Blood Group
                  </span>
                  <select
                    value={form.blood}
                    onChange={(e) => setForm({ ...form, blood: e.target.value })}
                    style={{
                      backgroundColor: "var(--bg-input)",
                      borderColor: "var(--border-input)",
                      color: "var(--text-input)",
                    }}
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Allergies
                </span>
                <input
                  placeholder="e.g. Penicillin, Dust"
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-input)",
                    color: "var(--text-input)",
                  }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Conditions
                </span>
                <input
                  placeholder="e.g. Asthma"
                  value={form.cond}
                  onChange={(e) => setForm({ ...form, cond: e.target.value })}
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-input)",
                    color: "var(--text-input)",
                  }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Emergency Contact 1
                </span>
                <input
                  value={form.c1}
                  onChange={(e) => setForm({ ...form, c1: e.target.value })}
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-input)",
                    color: "var(--text-input)",
                  }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Emergency Contact 2
                </span>
                <input
                  value={form.c2}
                  onChange={(e) => setForm({ ...form, c2: e.target.value })}
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-input)",
                    color: "var(--text-input)",
                  }}
                />
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg font-semibold text-white"
                  style={{ backgroundColor: "var(--accent-1)" }}
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-3 py-2 rounded-lg font-semibold border"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border-card)",
                    color: "var(--text-primary)",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}