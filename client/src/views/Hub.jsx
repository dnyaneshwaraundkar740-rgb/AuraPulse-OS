import { useState, useEffect } from "react";
import { GOAL, ZONES } from "../utils/constants";
import { fmt } from "../utils/helpers";
import { Ic, Btn, Num, Gauge, Liquid } from "../components/ui";

/* Smart Sync: Smartwatch (Web Bluetooth heart-rate & optional RSC steps) */
function SmartCard({ hw, th, setTh, connect, disconnect, onManual }) {
  const [m, setM] = useState(""), [av, setAv] = useState(null);
  const z = hw.bpm ? ZONES(hw.bpm) : ["--", "text-slate-400"];
  useEffect(() => {
    try { navigator.bluetooth && navigator.bluetooth.getAvailability().then(setAv).catch(() => setAv(false)); } catch (e) { setAv(false); }
  }, []);
  const chk = [["Web Bluetooth", !!navigator.bluetooth], ["HTTPS or localhost", !!window.isSecureContext], ["Not embedded", window.self === window.top], ["Bluetooth on", av === true]];
  return (
    <div className="card md:col-span-2">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <h2 className="font-semibold flex items-center gap-2"><Ic n="watch" c="text-rose-400" />Smart Sync: Smartwatch</h2>
        <span className={"text-xs " + (hw.conn ? "text-emerald-400" : "text-slate-400")}>{hw.status}</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        {chk.map(([n, ok]) => (
          <span key={n} className={"text-[11px] px-2 py-1 rounded-full border " + (ok ? "border-emerald-500/50 text-emerald-500" : "border-rose-500/50 text-rose-500")}>{ok ? "✓" : "✗"} {n}</span>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-4 items-center">
        <div className="text-center">
          <div className={"flex items-center justify-center gap-2 " + z[1]}>
            <Ic n="heart" s={30} c={hw.bpm ? "beat" : ""} />
            <span className="text-6xl font-bold tabular-nums">{hw.bpm || "--"}</span>
          </div>
          <div className="text-sm text-slate-400">bpm · <b className={z[1]}>{z[0]}</b>{hw.bpm ? " · " + (hw.src === "watch" ? "from watch" : "manual") : ""}</div>
          <div className="mt-2 text-sm" style={{ color: "var(--text-primary)" }}>
            {hw.dev ? <span className="inline-flex items-center gap-1"><Ic n="watch" s={14} c="text-rose-400" />{hw.dev}</span> : <span className="text-slate-500">No device selected</span>}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[["Min", hw.n ? hw.min : "--"], ["Avg", hw.n ? Math.round(hw.sum / hw.n) : "--"], ["Max", hw.n ? hw.max : "--"]].map(([a, b]) => (
            <div
              key={a}
              className="rounded-lg py-2 border"
              style={{
                backgroundColor: "var(--bg-subtle, rgba(148, 163, 184, 0.12))",
                borderColor: "var(--border-card, rgba(148, 163, 184, 0.25))",
              }}
            >
              <div className="text-slate-400">{a}</div>
              <div className="font-semibold" style={{ color: "var(--text-primary)" }}>{b}</div>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {hw.conn ? (
            <Btn onClick={disconnect} c="bg-rose-500 hover:bg-rose-400 text-white w-full">Disconnect</Btn>
          ) : (
            <>
              <Btn onClick={() => connect(false)} c="bg-emerald-500 hover:bg-emerald-400 text-slate-950 w-full">Connect heart-rate device</Btn>
              <Btn onClick={() => connect(true)} c="border border-cyan-500/50 text-cyan-500 bg-transparent w-full text-sm">Scan all nearby devices</Btn>
            </>
          )}
          <div className="flex gap-2">
            <input
              type="number"
              value={m}
              onChange={(e) => setM(e.target.value)}
              placeholder="Manual bpm"
              className="w-full text-sm px-2.5 py-1.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              style={{
                backgroundColor: "var(--bg-input, var(--bg-subtle))",
                borderColor: "var(--border-input, var(--border-card))",
                color: "var(--text-primary)",
              }}
            />
            <Btn
              c="border bg-transparent text-sm px-3"
              style={{
                borderColor: "var(--border-card, rgba(148, 163, 184, 0.4))",
                color: "var(--text-primary)",
              }}
              onClick={() => { if (onManual(m)) setM(""); }}
            >
              Set
            </Btn>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-400">Alert above
            <input
              type="number"
              value={th}
              onChange={(e) => setTh(Math.max(60, Math.min(220, +e.target.value || 120)))}
              className="w-20 text-sm px-2 py-1 rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              style={{
                backgroundColor: "var(--bg-input, var(--bg-subtle))",
                borderColor: "var(--border-input, var(--border-card))",
                color: "var(--text-primary)",
              }}
            />bpm
          </label>
        </div>
      </div>
      <ul className="text-xs text-slate-500 mt-3 space-y-1 list-disc pl-4">
        <li>Use Chrome or Edge, opened from HTTPS or localhost (not an embedded preview), with Bluetooth on.</li>
        <li>If your watch is missing, use Scan all nearby devices, and turn on its heart-rate broadcast mode. Close the watch's phone app first, since many watches accept only one connection.</li>
        <li>Samsung, Apple and Fitbit watches usually cannot share heart rate directly. Use a heart-rate band, or test with a phone app that simulates one (for example nRF Connect). Manual entry always works.</li>
      </ul>
    </div>
  );
}

export default function Hub({ ml, pct, add, reset, left, tel, setTel, score, log, test, hw, th, setTh, connect, disconnect, onManual, onManualSteps }) {
  const [stepInput, setStepInput] = useState("");

  // Set exact step count (accepts 0 and any positive number)
  const handleSetSteps = () => {
    const raw = stepInput.trim();
    if (raw === "") return;
    const n = Math.max(0, Math.round(Number(raw)));
    if (Number.isNaN(n)) return;

    if (onManualSteps) {
      onManualSteps(n);
    } else {
      setTel((t) => ({
        ...t,
        steps: n,
        kcal: Math.round(n * 0.04),
      }));
      log?.("sys", "Manual steps set to " + n.toLocaleString());
    }
    setStepInput("");
  };

  // Add steps to current total
  const handleAddSteps = () => {
    const raw = stepInput.trim();
    if (raw === "") return;
    const n = Math.round(Number(raw));
    if (Number.isNaN(n) || n <= 0) return;

    setTel((t) => {
      const total = Math.max(0, (Number(t.steps) || 0) + n);
      return {
        ...t,
        steps: total,
        kcal: Math.round(total * 0.04),
      };
    });
    log?.("sys", "Added +" + n.toLocaleString() + " manual steps");
    setStepInput("");
  };

  // One-click reset to 0
  const handleResetSteps = () => {
    setTel((t) => ({ ...t, steps: 0, kcal: 0 }));
    log?.("sys", "Steps reset to 0");
    setStepInput("");
  };

  const statBoxStyle = {
    backgroundColor: "var(--bg-subtle, rgba(148, 163, 184, 0.12))",
    borderColor: "var(--border-card, rgba(148, 163, 184, 0.25))",
  };

  return (
    <div className="grid md:grid-cols-2 gap-5 fade">
      <div className="card">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-semibold">Health Readiness Score</h2>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
            style={{
              color: hw.conn ? "var(--accent-1)" : "var(--text-muted)",
              borderColor: hw.conn ? "var(--accent-1)" : "var(--border-card)",
              backgroundColor: hw.conn ? "rgba(16, 185, 129, 0.1)" : "var(--bg-subtle)",
            }}
          >
            {hw.conn ? `● ${hw.dev || "Watch connected"}` : "Watch disconnected"}
          </span>
        </div>

        <Gauge value={score} />

        <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
          <div className="rounded-lg py-2 border" style={statBoxStyle}>
            <div className="text-slate-400">Steps</div>
            <div className="font-semibold" style={{ color: "var(--text-primary)" }}><Num v={tel.steps} /></div>
          </div>
          <div className="rounded-lg py-2 border" style={statBoxStyle}>
            <div className="text-slate-400">Burned</div>
            <div className="font-semibold" style={{ color: "var(--text-primary)" }}>{tel.kcal} kcal</div>
          </div>
          <div className="rounded-lg py-2 border" style={statBoxStyle}>
            <div className="text-slate-400 flex items-center justify-center gap-1">
              {hw.conn && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
              {hw.bpm ? (hw.conn ? "Live HR" : "Last HR") : "Resting HR"}
            </div>
            <div className="font-semibold" style={{ color: "var(--text-primary)" }}>{hw.bpm ?? tel.hr} bpm</div>
            {hw.n > 0 && (
              <div className="text-[10px] text-emerald-500">
                min {hw.min} · max {hw.max}
              </div>
            )}
          </div>
        </div>

        <Btn
          c="mt-3 w-full border border-emerald-500/50 text-emerald-500 bg-transparent py-2 rounded-xl text-sm font-semibold"
          onClick={() => {
            const next = (Number(tel.steps) || 0) + 1000;
            setTel((t) => ({ ...t, steps: next, kcal: Math.round(next * 0.04) }));
            log("sys", "Activity: +1,000 steps (+40 kcal)");
          }}
        >
          +1,000 steps
        </Btn>

        {/* Interactive Manual Steps Row (no clipping, Reset instead of 0) */}
        <div className="mt-2.5 space-y-2">
          <input
            type="number"
            min="0"
            value={stepInput}
            onChange={(e) => setStepInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSetSteps();
              }
            }}
            placeholder="Steps (0 or any)"
            className="w-full text-sm px-3 py-2 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            style={{
              backgroundColor: "var(--bg-input, var(--bg-subtle))",
              borderColor: "var(--border-input, var(--border-card))",
              color: "var(--text-primary)",
            }}
          />
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleAddSteps}
              className="py-2 rounded-xl text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95"
              style={{ backgroundColor: "var(--accent-1, #10b981)" }}
            >
              + Add
            </button>
            <button
              type="button"
              onClick={handleSetSteps}
              className="py-2 rounded-xl text-sm font-semibold border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95"
              style={{
                backgroundColor: "var(--bg-subtle, rgba(148, 163, 184, 0.12))",
                borderColor: "var(--border-card, rgba(148, 163, 184, 0.3))",
                color: "var(--text-primary)",
              }}
            >
              Set
            </button>
            <button
              type="button"
              onClick={handleResetSteps}
              className="py-2 rounded-xl text-sm font-semibold border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95"
              style={{
                backgroundColor: "rgba(225, 29, 72, 0.12)",
                borderColor: "rgba(225, 29, 72, 0.35)",
                color: "#f43f5e",
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Hydration Loop</h2>
          <span className="text-xs text-slate-400">Next reminder <b className="text-cyan-500 tabular-nums">{fmt(left)}</b></span>
        </div>
        <div className="flex items-center gap-4">
          <Liquid pct={pct} />
          <div className="flex-1 space-y-3">
            <div><span className="text-3xl font-bold text-cyan-500"><Num v={ml} /></span><span className="text-slate-400"> / {GOAL} ml</span></div>
            <div className="flex gap-2 flex-wrap">
              {[150, 250, 500].map((v) => <Btn key={v} c="bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3" onClick={() => add(v)}>+{v}ml</Btn>)}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Btn c="border border-cyan-500/50 text-cyan-500 bg-transparent text-sm" onClick={test}><span className="inline-flex gap-1 items-center"><Ic n="bell" s={14} />Test Sound/Notification</span></Btn>
              <Btn
                c="border bg-transparent text-sm"
                style={{
                  borderColor: "var(--border-card, rgba(148, 163, 184, 0.4))",
                  color: "var(--text-primary)",
                }}
                onClick={reset}
              >
                Reset
              </Btn>
            </div>
            <p className="text-xs text-slate-400">{pct >= 1 ? "Daily goal reached." : Math.ceil((GOAL - ml) / 250) + " x 250 ml to goal."}</p>
          </div>
        </div>
      </div>
      <SmartCard hw={hw} th={th} setTh={setTh} connect={connect} disconnect={disconnect} onManual={onManual} />
    </div>
  );
}