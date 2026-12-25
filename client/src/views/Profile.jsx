import { useState, useEffect } from "react";
import { GOALS } from "../utils/constants";
import ThemeToggle from "../components/ThemeToggle";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Profile({
  user,
  id = {},
  setId,
  goal,
  setGoal,
  diet,
  setDiet,
  th,
  setTh,
  onLogout,
  onDeleteAccount,
  flash,
}) {
  const [form, setForm] = useState({
    name: id.name || user?.name || "",
    dob: id.dob || "",
    blood: id.blood || "B+",
    allergies: id.allergies || "",
    cond: id.cond || "",
    c1: id.c1 || "",
    c2: id.c2 || "",
  });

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

  const handleSaveMedicalId = (e) => {
    e.preventDefault();
    setId({
      ...id,
      name: form.name.trim() || user?.name,
      dob: form.dob.trim(),
      blood: form.blood,
      allergies: form.allergies.trim(),
      cond: form.cond.trim(),
      c1: form.c1.trim(),
      c2: form.c2.trim(),
    });
    flash?.("Profile & Medical ID saved.");
  };

  const initials = (id.name || user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-5">
      {/* Top Identity Banner */}
      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
            style={{ backgroundColor: "var(--accent-1)" }}
          >
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
              {id.name || user?.name || "User"}
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {user?.email}
            </p>
            <p className="text-xs font-semibold mt-1" style={{ color: "var(--accent-1)" }}>
              Blood Group: {id.blood || "Not set"} {id.dob ? `· DOB ${id.dob}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--accent-1)" }}
          >
            Log out
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Medical ID Form */}
        <form onSubmit={handleSaveMedicalId} className="card space-y-4">
          <div>
            <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              Profile & Medical ID
            </h3>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Used in your Emergency SOS card and Clinical Summary PDF.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Full Name
              </span>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Date of Birth
                </span>
                <input
                  placeholder="YYYY-MM-DD"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Blood Group
                </span>
                <select
                  value={form.blood}
                  onChange={(e) => setForm({ ...form, blood: e.target.value })}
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
              <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Allergies
              </span>
              <input
                placeholder="e.g. Penicillin, Dust"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Medical Conditions
              </span>
              <input
                placeholder="e.g. Asthma, Diabetes"
                value={form.cond}
                onChange={(e) => setForm({ ...form, cond: e.target.value })}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Emergency Contact 1
              </span>
              <input
                placeholder="Name & phone number"
                value={form.c1}
                onChange={(e) => setForm({ ...form, c1: e.target.value })}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Emergency Contact 2
              </span>
              <input
                placeholder="Name & phone number"
                value={form.c2}
                onChange={(e) => setForm({ ...form, c2: e.target.value })}
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--accent-1)" }}
          >
            Save Profile Changes
          </button>
        </form>

        {/* Right Column: Settings & Danger Zone */}
        <div className="space-y-5">
          {/* Health & Alert Settings */}
          <div className="card space-y-4">
            <div>
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                Preferences & Alerts
              </h3>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Synced automatically to your AuraPulse OS account.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Nutrition Goal
                </span>
                <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                  {Object.keys(GOALS).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Diet Preference
                </span>
                <select value={diet} onChange={(e) => setDiet(e.target.value)}>
                  <option value="Veg">Veg</option>
                  <option value="Non-Veg">Non-Veg</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  High Heart-Rate Alert Limit (bpm)
                </span>
                <input
                  type="number"
                  min={60}
                  max={220}
                  value={th}
                  onChange={(e) => setTh(Math.max(60, Math.min(220, Number(e.target.value) || 120)))}
                />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  You'll get a chime & notification if readings go above {th} bpm.
                </span>
              </label>
            </div>
          </div>

          {/* Account Actions / Danger Zone */}
          <div className="card space-y-3">
            <h3 className="text-base font-bold" style={{ color: "#e11d48" }}>
              Account Actions
            </h3>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Deleting your account permanently removes your profile, medical ID, and event logs.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-xl text-xs font-semibold border"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-card)",
                  color: "var(--text-primary)",
                }}
              >
                Log out of this device
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Delete your account and all saved health data? This cannot be undone."
                    )
                  ) {
                    onDeleteAccount?.();
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold border"
                style={{
                  color: "#e11d48",
                  backgroundColor: "rgba(225, 29, 72, 0.10)",
                  borderColor: "rgba(225, 29, 72, 0.30)",
                }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}