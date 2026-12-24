import { useState, useEffect, useRef } from "react";
import { Ic, Btn } from "../components/ui";

export default function Calm({ log }) {
  const [on, setOn] = useState(false), [t, setT] = useState(0), [snd, setSnd] = useState(false), au = useRef(null), tr = useRef(0);
  const ph = Math.floor(t / 4) % 4, sec = 4 - (t % 4), cyc = Math.floor(t / 16);
  tr.current = cyc;
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [on]);
  const stopAudio = () => {
    const a = au.current;
    if (!a) return;
    try { a.g.gain.setTargetAtTime(0, a.c.currentTime, 0.3); setTimeout(() => a.c.close(), 1200); } catch (e) {}
    au.current = null;
  };
  const startAudio = () => {
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain();
      g.gain.value = 0; g.connect(c.destination);
      [174.6, 220, 261.6].forEach((f, i) => {
        const o = c.createOscillator();
        o.type = "sine"; o.frequency.value = f; o.detune.value = i * 4;
        const og = c.createGain(); og.gain.value = 0.3;
        o.connect(og); og.connect(g); o.start();
      });
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = 0.12; lg.gain.value = 0.03; l.connect(lg); lg.connect(g.gain); l.start();
      g.gain.setTargetAtTime(0.07, c.currentTime, 1);
      au.current = { c, g };
    } catch (e) {}
  };
  useEffect(() => () => stopAudio(), []);
  const toggleSnd = () => {
    if (snd) { stopAudio(); } else startAudio();
    setSnd(!snd);
    log("calm", "Ambient sound " + (snd ? "off" : "on"));
  };
  const toggle = () => {
    if (on) { log("calm", "Box breathing stopped: " + tr.current + " full cycles"); setOn(false); }
    else { setT(0); setOn(true); log("calm", "Box breathing started"); }
  };
  const scale = on && ph < 2 ? 1 : 0.55, L = ["Inhale", "Hold", "Exhale", "Hold"];
  return (
    <div className="card fade text-center py-8">
      <h2 className="font-semibold mb-1">Box Breathing 4-4-4-4</h2>
      <p className="text-xs text-slate-400 mb-6">Inhale, hold, exhale, hold for 4 seconds each</p>
      <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-slate-700" />
        <div className="absolute w-60 h-60 rounded-full" style={{ transform: `scale(${scale})`, transition: "transform 4s ease-in-out", background: "radial-gradient(circle,rgba(16,185,129,.55),rgba(34,211,238,.18) 70%)", boxShadow: "0 0 50px rgba(16,185,129,.4)" }} />
        <div className="relative">
          <div className="text-2xl font-bold text-white">{on ? L[ph] : "Ready"}</div>
          <div className="text-4xl font-bold text-emerald-300 tabular-nums">{on ? sec : "·"}</div>
        </div>
      </div>
      <p className="text-sm text-slate-400 mt-4">Cycles completed: <b className="text-white">{cyc}</b></p>
      <div className="flex justify-center gap-3 mt-5 flex-wrap">
        <Btn onClick={toggle} c={on ? "bg-rose-500 hover:bg-rose-400 text-white" : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"}><span className="inline-flex gap-2 items-center"><Ic n={on ? "stop" : "play"} s={16} />{on ? "Stop" : "Start"}</span></Btn>
        <Btn onClick={toggleSnd} c={snd ? "bg-cyan-400 text-slate-950" : "border border-cyan-400/50 text-cyan-300 bg-transparent"}><span className="inline-flex gap-2 items-center"><Ic n="vol" s={16} />Ambient waves: {snd ? "On" : "Off"}</span></Btn>
      </div>
    </div>
  );
}
