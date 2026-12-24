import { useState, useEffect } from "react";
import { GOAL, ZONES } from "../utils/constants";
import { fmt } from "../utils/helpers";
import { Ic, Btn, Num, Gauge, Liquid } from "../components/ui";

/* Smart Sync: Smartwatch (Web Bluetooth heart-rate) */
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
          <span key={n} className={"text-[11px] px-2 py-1 rounded-full border " + (ok ? "border-emerald-500/50 text-emerald-300" : "border-rose-500/50 text-rose-300")}>{ok ? "✓" : "✗"} {n}</span>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-4 items-center">
        <div className="text-center">
          <div className={"flex items-center justify-center gap-2 " + z[1]}>
            <Ic n="heart" s={30} c={hw.bpm ? "beat" : ""} />
            <span className="text-6xl font-bold tabular-nums">{hw.bpm || "--"}</span>
          </div>
          <div className="text-sm text-slate-400">bpm · <b className={z[1]}>{z[0]}</b>{hw.bpm ? " · " + (hw.src === "watch" ? "from watch" : "manual") : ""}</div>
          <div className="mt-2 text-sm text-white">
            {hw.dev ? <span className="inline-flex items-center gap-1"><Ic n="watch" s={14} c="text-rose-400" />{hw.dev}</span> : <span className="text-slate-500">No device selected</span>}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[["Min", hw.n ? hw.min : "--"], ["Avg", hw.n ? Math.round(hw.sum / hw.n) : "--"], ["Max", hw.n ? hw.max : "--"]].map(([a, b]) => (
            <div key={a} className="bg-slate-800/70 rounded-lg py-2"><div className="text-slate-400">{a}</div><div className="font-semibold text-white">{b}</div></div>
          ))}
        </div>
        <div className="space-y-2">
          {hw.conn ? (
            <Btn onClick={disconnect} c="bg-rose-500 hover:bg-rose-400 text-white w-full">Disconnect</Btn>
          ) : (
            <>
              <Btn onClick={() => connect(false)} c="bg-emerald-500 hover:bg-emerald-400 text-slate-950 w-full">Connect heart-rate device</Btn>
              <Btn onClick={() => connect(true)} c="border border-cyan-400/50 text-cyan-300 bg-transparent w-full text-sm">Scan all nearby devices</Btn>
            </>
          )}
          <div className="flex gap-2">
            <input type="number" value={m} onChange={(e) => setM(e.target.value)} placeholder="Manual bpm" className="w-full text-sm" />
            <Btn c="border border-slate-600 text-slate-200 bg-transparent text-sm" onClick={() => { if (onManual(m)) setM(""); }}>Set</Btn>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-400">Alert above
            <input type="number" value={th} onChange={(e) => setTh(Math.max(60, Math.min(220, +e.target.value || 120)))} className="w-20 text-sm" />bpm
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

export default function Hub({ ml, pct, add, reset, left, tel, setTel, score, log, test, hw, th, setTh, connect, disconnect, onManual }) {
  return (
    <div className="grid md:grid-cols-2 gap-5 fade">
      <div className="card">
        <h2 className="font-semibold mb-3">Health Readiness Score</h2>
        <Gauge value={score} />
        <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
          {[["Steps", <Num v={tel.steps} />], ["Burned", tel.kcal + " kcal"], [hw.bpm ? "Live HR" : "Resting HR", hw.bpm ? hw.bpm + " bpm" : tel.hr + " bpm"]].map(([a, b]) => (
            <div key={a} className="bg-slate-800/70 rounded-lg py-2"><div className="text-slate-400">{a}</div><div className="font-semibold text-white">{b}</div></div>
          ))}
        </div>
        <Btn c="mt-3 w-full border border-emerald-500/50 text-emerald-300 bg-transparent" onClick={() => { setTel((t) => ({ ...t, steps: t.steps + 1000, kcal: t.kcal + 40 })); log("sys", "Activity: +1,000 steps (+40 kcal)"); }}>+1,000 steps</Btn>
      </div>
      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Hydration Loop</h2>
          <span className="text-xs text-slate-400">Next reminder <b className="text-cyan-300 tabular-nums">{fmt(left)}</b></span>
        </div>
        <div className="flex items-center gap-4">
          <Liquid pct={pct} />
          <div className="flex-1 space-y-3">
            <div><span className="text-3xl font-bold text-cyan-300"><Num v={ml} /></span><span className="text-slate-400"> / {GOAL} ml</span></div>
            <div className="flex gap-2 flex-wrap">
              {[150, 250, 500].map((v) => <Btn key={v} c="bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-3" onClick={() => add(v)}>+{v}ml</Btn>)}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Btn c="border border-cyan-400/50 text-cyan-300 bg-transparent text-sm" onClick={test}><span className="inline-flex gap-1 items-center"><Ic n="bell" s={14} />Test Sound/Notification</span></Btn>
              <Btn c="border border-slate-600 text-slate-300 bg-transparent text-sm" onClick={reset}>Reset</Btn>
            </div>
            <p className="text-xs text-slate-400">{pct >= 1 ? "Daily goal reached." : Math.ceil((GOAL - ml) / 250) + " x 250 ml to goal."}</p>
          </div>
        </div>
      </div>
      <SmartCard hw={hw} th={th} setTh={setTh} connect={connect} disconnect={disconnect} onManual={onManual} />
    </div>
  );
}
