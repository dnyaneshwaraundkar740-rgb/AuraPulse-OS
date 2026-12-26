import { useState, useEffect, useRef } from "react";
import { P, MC } from "../utils/constants";

/* Icon */
export const Ic = ({ n, s = 18, c = "" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={c}>
    <path d={P[n]} />
  </svg>
);

/* Button */
export const Btn = ({ c = "bg-emerald-500 hover:bg-emerald-400 text-slate-950", className = "", children, ...p }) => (
  <button {...p} className={"font-bold px-4 py-2 rounded-lg transition disabled:opacity-60 " + c + " " + className}>
    {children}
  </button>
);

/* Animated number */
export function Num({ v }) {
  const [n, setN] = useState(v), r = useRef(v);
  useEffect(() => {
    let id, st;
    const from = r.current;
    const f = (t) => {
      st = st || t;
      const p = Math.min((t - st) / 600, 1);
      const x = Math.round(from + (v - from) * (1 - Math.pow(1 - p, 3)));
      setN(x);
      r.current = x;
      if (p < 1) id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [v]);
  return <>{n.toLocaleString()}</>;
}

/* Readiness gauge */
export function Gauge({ value }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let r, st;
    const from = v;
    const f = (t) => {
      st = st || t;
      const p = Math.min((t - st) / 900, 1);
      setV(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) r = requestAnimationFrame(f);
    };
    r = requestAnimationFrame(f);
    return () => cancelAnimationFrame(r);
    // eslint-disable-next-line
  }, [value]);
  const C = 2 * Math.PI * 54;
  return (
    <div className="breathe relative w-44 h-44 mx-auto">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r="59" fill="none" stroke="#10b981" strokeOpacity=".4" strokeWidth="1" strokeDasharray="2 7" className="spin" />
        <circle cx="60" cy="60" r="54" fill="none" style={{ stroke: "var(--border-card, #1e293b)" }} strokeWidth="10" />
        <circle cx="60" cy="60" r="54" fill="none" stroke="#10b981" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} style={{ filter: "drop-shadow(0 0 6px #10b981aa)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold" style={{ color: "var(--text-primary)" }}>{v}%</span>
        <span className="text-[11px] uppercase tracking-wider text-slate-400">Readiness</span>
      </div>
    </div>
  );
}

/* Hydration liquid glass */
export function Liquid({ pct }) {
  const y = 170 - pct * 150;
  return (
    <div className="relative w-28 h-44 shrink-0">
      <svg viewBox="0 0 100 170" className="w-full h-full">
        <defs><clipPath id="lq"><rect x="8" y="8" width="84" height="154" rx="22" /></clipPath></defs>
        <g clipPath="url(#lq)">
          <rect x="0" y={y} width="100" height="170" fill="#22d3ee" opacity=".8" style={{ transition: "y 1s cubic-bezier(.3,.9,.3,1)" }} />
          <path className="wave" d="M-40 0 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 v10 h-160z" fill="#67e8f9" style={{ transform: `translateY(${y - 3}px)`, transition: "transform 1s cubic-bezier(.3,.9,.3,1)" }} />
          <g style={{ transform: `translateY(${y}px)`, transition: "transform 1s cubic-bezier(.3,.9,.3,1)" }}>
            {[[30, 0], [55, 1.2], [72, 2.3], [44, 0.6]].map(([cx, d], i) => (
              <circle key={i} className="bub" cx={cx} cy="140" r={2 + (i % 2) * 1.5} fill="#ecfeff" style={{ animationDelay: d + "s" }} />
            ))}
          </g>
        </g>
        <rect x="8" y="8" width="84" height="154" rx="22" fill="none" stroke="#94a3b8" strokeWidth="3" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-bold" style={{ color: "var(--text-primary)" }}>
        {Math.round(pct * 100)}%
      </div>
    </div>
  );
}

/* Macro donut */
export function Donut({ m, kcal }) {
  let off = 0;
  return (
    <div className="relative w-40 h-40 shrink-0">
      <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
        <circle cx="21" cy="21" r="15.9155" fill="none" style={{ stroke: "var(--border-card, #1e293b)" }} strokeWidth="6" />
        {m.map((p, i) => {
          const e = <circle key={i} cx="21" cy="21" r="15.9155" fill="none" stroke={MC[i]} strokeWidth="6" strokeDasharray={p - 1 + " " + (101 - p)} strokeDashoffset={-off} style={{ transition: "all .6s" }} />;
          off += p;
          return e;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <b className="text-xl" style={{ color: "var(--text-primary)" }}>{kcal}</b>
        <span className="text-[10px] text-slate-400">kcal / day</span>
      </div>
    </div>
  );
}