import { useState, useEffect, useRef, useCallback } from "react";
import { api } from "./utils/api";
import { GOAL, REMIND, today, GOALS, SLOTS, TABS } from "./utils/constants";
import { chime, notify, tm } from "./utils/helpers";
import { Ic } from "./components/ui";
import Hub from "./views/Hub";
import Triage from "./views/Triage";
import Nutri from "./views/Nutri";
import Calm from "./views/Calm";
import Export from "./views/Export";
import Profile from "./views/Profile";
import ThemeToggle from "./components/ThemeToggle";

// Editable profile fields synced to MongoDB (PUT /api/profile)
const pickProfile = (p) => ({
  water: p.water,
  tel: p.tel,
  medicalId: p.medicalId,
  goal: p.goal,
  diet: p.diet,
  hrThreshold: p.hrThreshold,
});

export default function App({ user, logout }) {
  const [tab, setTab] = useState("hub");
  const [prof, setProf] = useState(null);   // profile document from the API
  const [logs, setLogs] = useState([]);     // event log from the API
  const [refData, setRefData] = useState(null); // symptoms / medicines / interactions
  const [loadErr, setLoadErr] = useState("");
  const dirty = useRef(false);

  const [sel, setSel] = useState([]);
  const [hw, setHw] = useState({ bpm: null, min: 0, max: 0, sum: 0, n: 0, src: "none", conn: false, status: "Not connected" });
  const [left, setLeft] = useState(REMIND);
  const [toast, setToast] = useState(null);
  const [sos, setSos] = useState(false);
  const [busy, setBusy] = useState(false);

  const thRef = useRef(120);
  const alertRef = useRef(0);
  const logRef = useRef(0);
  const devRef = useRef(null);
  const bpmRef = useRef();
  const fireRef = useRef();

  /* ---- initial load: profile + logs + reference data ---- */
  useEffect(() => {
    if (!user) return; // Don't fetch API data if logged out
    Promise.all([api.getProfile(), api.getLogs(), api.symptoms(), api.medicines(), api.interactions()])
      .then(([p, l, SYM, MEDS, IX]) => {
        setProf(p);
        setLogs(l);
        setRefData({ SYM, MEDS, IX });
      })
      .catch((e) => {
        console.error("Initial load failed:", e);
        setLoadErr(
          e.status === 401
            ? "Session expired or token mismatch (401). Check your API token key in src/utils/api.js."
            : e.message || "Failed to load profile data."
        );
      });
    // eslint-disable-next-line
  }, [user]);

  /* ---- debounced save of profile changes ---- */
  useEffect(() => {
    if (!user || !prof || !dirty.current) return;
    const id = setTimeout(() => {
      dirty.current = false;
      api.saveProfile(pickProfile(prof)).catch(() => {});
    }, 400);
    return () => clearTimeout(id);
  }, [prof, user]);

  // CREATE a log entry: optimistic local update + POST /api/logs
  const log = useCallback((type, x) => {
    setLogs((l) => [...l, { t: new Date().toISOString(), type, x }].slice(-150));
    api.addLog({ type, x }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    const i = setInterval(
      () =>
        setLeft((s) => {
          if (s <= 1) {
            setTimeout(() => fireRef.current && fireRef.current(), 0);
            return REMIND;
          }
          return s - 1;
        }),
      1000
    );
    return () => clearInterval(i);
  }, [user]);

  /* setters with the same call signature as the original useState setters */
  const field = (key) => (v) => {
    dirty.current = true;
    setProf((p) => ({ ...p, [key]: typeof v === "function" ? v(p[key]) : v }));
  };
  const setW = field("water"),
    setTel = field("tel"),
    setId = field("medicalId"),
    setGoal = field("goal"),
    setDiet = field("diet"),
    setTh = field("hrThreshold");

  const w = prof ? prof.water : { d: "", ml: 0 },
    tel = prof ? prof.tel : { steps: 0, kcal: 0, hr: 0 };
  const id = prof ? prof.medicalId : {},
    goal = prof ? prof.goal : "Clean Vitality",
    diet = prof ? prof.diet : "Veg",
    th = prof ? prof.hrThreshold : 120;
  const ml = w.d === today() ? w.ml : 0,
    pct = Math.min(ml / GOAL, 1);
  const score = Math.round(82 + pct * 4 + Math.min(tel.steps / 10000, 1) * 5 - (hw.bpm && hw.bpm > th ? 4 : 0));

  const flash = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 4500);
  };
  thRef.current = th;
  const onBpm = (bpm, src) => {
    setHw((h) => ({
      ...h,
      src,
      bpm,
      min: h.min ? Math.min(h.min, bpm) : bpm,
      max: Math.max(h.max, bpm),
      sum: h.sum + bpm,
      n: h.n + 1,
    }));

    // Sync live watch / manual HR reading into tel.hr so Health Readiness Score updates & persists
    setTel((t) => ({ ...t, hr: bpm }));

    const now = Date.now();
    if (now - logRef.current > 30000) {
      logRef.current = now;
      log("watch", "Heart rate " + bpm + " bpm (" + src + ")");
    }
    if (bpm > thRef.current && now - alertRef.current > 60000) {
      alertRef.current = now;
      chime();
      notify("Heart rate " + bpm + " bpm is above your " + thRef.current + " bpm limit.");
      flash("Heart rate alert: " + bpm + " bpm");
      log("watch", "ALERT: " + bpm + " bpm above limit of " + thRef.current);
    }
  };
  bpmRef.current = onBpm;

  const onManual = (v) => {
    const n = Math.round(+v);
    if (!(n >= 30 && n <= 220)) {
      flash("Enter a heart rate between 30 and 220 bpm.");
      return false;
    }
    onBpm(n, "manual");
    return true;
  };

  const connectWatch = async (all) => {
    if (!navigator.bluetooth) {
      const m = "Web Bluetooth is unavailable here. Open the page in Chrome or Edge from HTTPS or localhost, not an embedded preview.";
      setHw((h) => ({ ...h, status: m }));
      flash(m);
      return;
    }
    let step = "choosing a device";
    try {
      setHw((h) => ({ ...h, conn: false, status: "Choose a device in the pop-up..." }));
      const opts = all
        ? {
            acceptAllDevices: true,
            optionalServices: [
              "heart_rate",
              "battery_service",
              "device_information",
              "running_speed_and_cadence",
              "fitness_machine",
            ],
          }
        : {
            filters: [{ services: ["heart_rate"] }],
            optionalServices: [
              "battery_service",
              "running_speed_and_cadence",
              "fitness_machine",
            ],
          };
      const dev = await navigator.bluetooth.requestDevice(opts);
      const nm = dev.name || "Unnamed device (" + String(dev.id).slice(0, 6) + ")";
      setHw((h) => ({ ...h, dev: nm, status: "Connecting to " + nm + "..." }));
      dev.addEventListener("gattserverdisconnected", () => {
        setHw((h) => ({ ...h, conn: false, status: "Disconnected from " + nm }));
        log("watch", "Disconnected from " + nm);
      });
      step = "connecting";
      const srv = await dev.gatt.connect();

      // 1. Live Heart Rate Stream (0x180D)
      step = "finding the heart-rate service";
      const svc = await srv.getPrimaryService("heart_rate");
      step = "opening heart-rate data";
      const ch = await svc.getCharacteristic("heart_rate_measurement");
      step = "starting notifications";
      await ch.startNotifications();
      ch.addEventListener("characteristicvaluechanged", (e) => {
        const v = e.target.value;
        bpmRef.current(v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1), "watch");
      });

      // 2. Optional Live Steps / Cadence Stream via standard RSC (0x1814)
      let stepsMsg = "";
      try {
        const rscSvc = await srv.getPrimaryService("running_speed_and_cadence");
        const rscCh = await rscSvc.getCharacteristic("rsc_measurement");
        await rscCh.startNotifications();
        rscCh.addEventListener("characteristicvaluechanged", (e) => {
          const v = e.target.value;
          const speed = v.getUint16(1, true) / 256; // m/s
          const cadence = v.getUint8(3); // steps/min
          if (speed > 0 || cadence > 0) {
            const addedSteps = Math.max(1, Math.round(cadence / 60));
            setTel((t) => ({
              ...t,
              steps: t.steps + addedSteps,
              kcal: Math.round((t.kcal + addedSteps * 0.04) * 10) / 10,
            }));
          }
        });
        stepsMsg = " + live cadence/steps enabled";
        log("watch", "RSC step/cadence stream enabled on " + nm);
      } catch {
        stepsMsg = " (HR live; watch does not expose standard BLE steps service)";
        console.info("Note:", nm, "does not expose standard RSC (0x1814) step service.");
      }

      devRef.current = dev;
      setHw((h) => ({
        ...h,
        conn: true,
        dev: nm,
        status: "Connected to " + nm + stepsMsg,
      }));
      log("watch", "Connected to " + nm + stepsMsg);
    } catch (e) {
      const cancel = e && /cancel/i.test(e.message || "");
      const msg = cancel
        ? "No device selected."
        : step === "finding the heart-rate service"
        ? "Connected, but this device does not offer a heart-rate service. Enable its heart-rate broadcast mode, use a band, or enter bpm manually."
        : "Failed while " + step + ": " + ((e && e.message) || e);
      setHw((h) => ({ ...h, conn: false, status: msg }));
      flash(msg);
    }
  };

  const disconnectWatch = () => {
    try {
      devRef.current && devRef.current.gatt.disconnect();
    } catch (e) {}
    setHw((h) => ({ ...h, conn: false, status: "Disconnected" }));
  };
  const add = (v) => {
    setW({ d: today(), ml: ml + v });
    setLeft(REMIND);
    log("water", "Logged " + v + " ml water");
  };
  const test = () => {
    chime();
    notify("Time to hydrate: drink 250 ml of water.");
    flash("Hydration reminder: drink 250 ml of water.");
    log("sys", "Sound/notification test");
  };
  fireRef.current = () => {
    chime();
    notify("Time to hydrate: drink 250 ml of water.");
    flash("Hydration reminder: drink 250 ml.");
    log("sys", "2-hour hydration reminder fired");
  };

  const openSos = () => {
    setSos(true);
    log("sos", "SOS opened");
  };
  // DELETE all log entries: DELETE /api/logs
  const clearLogs = () => {
    setLogs([]);
    api.clearLogs().catch(() => {});
  };

  // Delete account and log out
  const handleDeleteAccount = async () => {
    try {
      const isLocal =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1");
      const base = (
        isLocal
          ? ""
          : import.meta.env.VITE_API_URL || "https://aurapulse-os.onrender.com"
      ).replace(/\/+$/, "");
      const t =
        localStorage.getItem("ap_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("aurapulse_token") ||
        "";
      await fetch(`${base}/api/auth/me`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + t,
        },
      });
      logout();
    } catch (e) {
      flash("Could not delete account. Please try again.");
    }
  };

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { jsPDF } = window.jspdf,
        d = new jsPDF({ unit: "pt", format: "a4" });
      let y = 50;
      const H = (t) => {
        y += 10;
        if (y > 780) { d.addPage(); y = 50; }
        d.setFont("helvetica", "bold");
        d.setFontSize(12);
        d.setTextColor(16, 120, 90);
        d.text(t, 40, y);
        y += 6;
        d.setDrawColor(200);
        d.line(40, y, 555, y);
        y += 16;
        d.setTextColor(30);
        d.setFont("helvetica", "normal");
        d.setFontSize(10);
      };
      const L = (t) =>
        d.splitTextToSize(t, 510).forEach((l) => {
          if (y > 790) { d.addPage(); y = 50; }
          d.text(l, 40, y);
          y += 14;
        });
      d.setFillColor(2, 6, 23);
      d.rect(0, 0, 595, 80, "F");
      d.setTextColor(255);
      d.setFont("helvetica", "bold");
      d.setFontSize(20);
      d.text("AuraPulse OS - Clinical Summary", 40, 45);
      d.setFont("helvetica", "normal");
      d.setFontSize(9);
      d.text("Generated " + new Date().toLocaleString() + " | UN SDG 3: Good Health and Well-Being", 40, 64);
      y = 105;
      H("EMERGENCY MEDICAL ID");
      L("Account: " + user.email);
      L(id.name + "  |  DOB " + id.dob + "  |  Blood group " + id.blood);
      L("Allergies: " + id.allergies);
      L("Conditions: " + id.cond);
      L("Contact 1: " + id.c1);
      L("Contact 2: " + id.c2);
      H("VITALS & READINESS");
      L("Readiness score: " + score + "%  |  Resting HR " + tel.hr + " bpm  |  Steps " + tel.steps + "  |  Calories burned " + tel.kcal + " kcal");
      if (hw.n)
        L(
          "Heart rate (" +
            (hw.src === "watch" ? "smartwatch" : "manual entry") +
            "): last " +
            hw.bpm +
            " bpm, min " +
            hw.min +
            ", avg " +
            Math.round(hw.sum / hw.n) +
            ", max " +
            hw.max +
            " (" +
            hw.n +
            " readings, alert above " +
            th +
            " bpm). Consumer device, not clinical-grade."
        );
      H("HYDRATION");
      L(ml + " ml of " + GOAL + " ml (" + Math.round(pct * 100) + "%)");
      H("NUTRITION PLAN");
      const g = GOALS[goal];
      L(goal + " | " + diet + " | " + g.kcal + " kcal | P " + g.m[0] + "% C " + g.m[1] + "% F " + g.m[2] + "%");
      SLOTS.forEach((s, i) => L(s[1] + "  " + s[0] + ": " + g.meals[i][diet === "Veg" ? 0 : 1]));
      H("SYMPTOMS & MEDICINES REVIEWED");
      const sm = logs.filter((l) => l.type === "triage" || l.type === "med");
      sm.length ? sm.forEach((l) => L(tm(l.t) + "  " + l.x)) : L("None recorded.");
      H("FULL EVENT LOG");
      logs.forEach((l) => L(tm(l.t) + "  " + l.x));
      y += 14;
      d.setFontSize(8);
      d.setTextColor(120);
      L("Informational only; not a substitute for professional medical advice. In an emergency call your local emergency number.");
      const dl = window.claude ? await window.claude.use("downloads") : null;
      if (dl) await dl.save({ filename: "AuraPulse_Clinical_Summary.pdf", data: d.output("blob") });
      else d.save("AuraPulse_Clinical_Summary.pdf");
      log("sys", "Clinical summary exported (PDF)");
    } catch (e) {
      if (!e || e.code !== "declined") flash("Export failed. Please try again.");
    }
    setBusy(false);
  };

  if (loadErr) return <div className="min-h-screen flex items-center justify-center p-4 text-rose-300 text-sm text-center">{loadErr}</div>;
  if (!prof || !refData) return <div className="min-h-screen flex items-center justify-center text-slate-400 text-sm animate-pulse">Loading…</div>;

  return (
    <div
      className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5 min-h-screen"
      style={{ backgroundColor: "var(--bg-page)", color: "var(--text-primary)" }}
    >
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 fade bg-cyan-400 text-slate-950 font-semibold px-4 py-2 rounded-xl shadow-xl flex gap-2 items-center">
          <Ic n="bell" s={16} />
          {toast}
        </div>
      )}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="beat w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
            <Ic n="heart" s={22} />
          </div>
          <div>
            <h1
              className="text-xl font-bold leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              AuraPulse <span className="shine">OS</span>
            </h1>
            <p className="text-xs text-slate-400">
              {id.name} · Blood {id.blood} · SDG 3
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setTab("profile")}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition"
            style={{
              backgroundColor: tab === "profile" ? "var(--accent-1)" : "var(--bg-card)",
              borderColor: tab === "profile" ? "var(--accent-1)" : "var(--border-card)",
              color: tab === "profile" ? "#ffffff" : "var(--text-primary)",
            }}
            title="Profile & Settings"
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
              style={{
                backgroundColor:
                  tab === "profile" ? "rgba(255,255,255,0.22)" : "var(--accent-1)",
              }}
            >
              {(id.name || user?.name || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden sm:inline">{id.name || user?.name || "Profile"}</span>
          </button>
          <button
            onClick={openSos}
            className="pr flex items-center gap-2 bg-rose-500 hover:bg-rose-400 text-white font-bold px-3 py-2 rounded-xl"
          >
            <Ic n="siren" s={16} />
            SOS
          </button>
        </div>
      </header>
      <nav
        className="flex gap-1 overflow-x-auto p-1 rounded-xl border"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-card)",
        }}
      >
        {TABS.map(([k, l, i]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={
              "tabbtn flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition " +
              (tab === k ? "bg-emerald-500 text-slate-950 glowg" : "hover:bg-slate-800/20")
            }
            style={tab === k ? undefined : { color: "var(--text-primary)" }}
          >
            <Ic n={i} s={16} />
            {l}
          </button>
        ))}
      </nav>
      <div key={tab} className="view">
        {tab === "hub" && (
          <Hub
            ml={ml}
            pct={pct}
            add={add}
            reset={() => {
              setW({ d: today(), ml: 0 });
              log("water", "Hydration reset");
            }}
            left={left}
            tel={tel}
            setTel={setTel}
            score={score}
            log={log}
            test={test}
            hw={hw}
            th={th}
            setTh={setTh}
            connect={connectWatch}
            disconnect={disconnectWatch}
            onManual={onManual}
          />
        )}
        {tab === "triage" && <Triage refData={refData} sel={sel} setSel={setSel} log={log} sos={openSos} />}
        {tab === "nutri" && <Nutri goal={goal} setGoal={setGoal} diet={diet} setDiet={setDiet} log={log} />}
        {tab === "calm" && <Calm log={log} />}
        {tab === "export" && <Export logs={logs} id={id} setId={setId} exportPdf={exportPdf} busy={busy} clear={clearLogs} />}
        {tab === "profile" && (
          <Profile
            user={user}
            id={id}
            setId={setId}
            goal={goal}
            setGoal={setGoal}
            diet={diet}
            setDiet={setDiet}
            th={th}
            setTh={setTh}
            onLogout={logout}
            onDeleteAccount={handleDeleteAccount}
            flash={flash}
          />
        )}
      </div>
      {sos && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setSos(false)}>
          <div className="fade bg-slate-900 border border-rose-500/60 rounded-2xl p-5 max-w-sm w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-rose-400 flex items-center gap-2">
              <Ic n="siren" />
              Emergency Assistance
            </h3>
            <div className="text-sm bg-slate-800 rounded-lg p-3">
              <b>Medical ID</b>
              <div className="text-slate-300">
                {id.name} · Blood {id.blood} · Allergy: {id.allergies}
              </div>
            </div>
            <div className="text-sm space-y-2">
              <div className="bg-slate-800 rounded-lg p-3">
                <b>City General Hospital ER</b>
                <div className="text-slate-400">1.8 km · Open 24/7 · ETA 6 min (demo)</div>
              </div>
              <div className="bg-slate-800 rounded-lg p-3">
                <b>{id.c1}</b>
                <div className="text-slate-400">Primary contact</div>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center justify-center gap-2 bg-rose-500 font-bold py-2.5 rounded-lg">
                <Ic n="phone" s={16} />
                Call 112 / 911
              </div>
              <button onClick={() => setSos(false)} className="px-4 rounded-lg bg-slate-700">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <footer className="text-center text-xs text-slate-500 pb-4">AuraPulse OS gives informational guidance only and does not replace professional medical advice.</footer>
    </div>
  );
}