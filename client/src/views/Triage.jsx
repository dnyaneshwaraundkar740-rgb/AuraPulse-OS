import { useState, useEffect, useRef } from "react";
import { CATS, LV, SEVC, ADV } from "../utils/constants";
import { severity } from "../utils/helpers";
import { Ic, Btn } from "../components/ui";

/* Symptom multi-select dropdown */
function Dropdown({ SYM, sel, onToggle, onClear }) {
  const [open, setOpen] = useState(false), [f, setF] = useState(""), ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const items = Object.keys(SYM).filter((x) => x.toLowerCase().includes(f.toLowerCase()));
  return (
    <div ref={ref} className="relative">
      <div className="text-xs text-slate-400 mb-1">Symptoms</div>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between bg-slate-900 border border-slate-700 hover:border-emerald-500 rounded-lg px-3 py-2.5 text-left">
        <span className={sel.length ? "text-white" : "text-slate-400"}>{sel.length ? sel.length + " symptom" + (sel.length > 1 ? "s" : "") + " selected" : "Select symptoms…"}</span>
        <svg className={"chev " + (open ? "open" : "")} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="dd-panel absolute z-30 mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          <div className="p-2 border-b border-slate-800"><input value={f} onChange={(e) => setF(e.target.value)} placeholder="Search symptoms…" className="w-full text-sm" /></div>
          <ul className="max-h-64 overflow-y-auto">
            {items.map((x) => {
              const on = sel.includes(x);
              return (
                <li key={x}>
                  <button onClick={() => onToggle(x)} className="opt w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm">
                    <span className={"w-5 h-5 rounded border flex items-center justify-center " + (on ? (SYM[x].red ? "bg-rose-500 border-rose-500" : "bg-emerald-500 border-emerald-500") : "border-slate-600")}>{on && <Ic n="check" s={14} c="text-slate-950" />}</span>
                    <span className="flex-1">{x}</span>
                    {SYM[x].red && <span className="text-[10px] text-rose-400">red flag</span>}
                  </button>
                </li>
              );
            })}
            {!items.length && <li className="px-4 py-3 text-sm text-slate-400">No match</li>}
          </ul>
          <div className="flex justify-between p-2 border-t border-slate-800 text-xs">
            <button onClick={onClear} className="text-slate-400 hover:text-rose-300 px-2 py-1">Clear all</button>
            <button onClick={() => setOpen(false)} className="text-emerald-400 font-semibold px-2 py-1">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Triage({ refData: R, sel, setSel, log, sos }) {
  const { SYM, MEDS, IX } = R;
  const DRUGS = [...MEDS.map((m) => m[0]), "Alcohol"].sort();
  const [q, setQ] = useState(""), [a, setA] = useState("Paracetamol"), [b, setB] = useState("Ibuprofen"), [open, setOpen] = useState(null), [cat, setCat] = useState("All");
  const [dur, setDur] = useState("Less than 1 day"), [age, setAge] = useState("Adult (18-59)"), why = [];
  let sev = severity(sel, SYM);
  const up = (x) => (x === "Mild" ? "Moderate" : "Severe");
  if (sev && sev !== "Severe" && dur === "More than 3 days") { sev = up(sev); why.push("symptoms last over 3 days"); }
  if (sev && sev !== "Severe" && sel.length >= 2 && (age.startsWith("Child") || age.startsWith("Senior"))) { sev = up(sev); why.push("this age group is higher risk"); }
  const sug = [...new Set(sel.flatMap((x) => SYM[x].m))];
  const pick = (set, k) => (e) => { set(e.target.value); log("triage", k + ": " + e.target.value); };
  const tog = (s) => {
    const on = sel.includes(s);
    setSel(on ? sel.filter((x) => x !== s) : [...sel, s]);
    log("triage", (on ? "Symptom removed: " : "Symptom selected: ") + s);
  };
  const ix = a === b
    ? ["avoid", "Duplicate therapy: selecting the same drug twice risks overdose. Count all products containing it."]
    : IX[[a, b].sort().join("|")] || ["info", "No significant interaction documented in this reference set. Space doses, follow label limits and ask a pharmacist."];
  const list = MEDS.filter((m) => (cat === "All" || m[9] === cat) && (m[0] + " " + m[1] + " " + m[5]).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5 fade">
      <div className="card relative z-20">
        <div className="flex justify-between items-center mb-3 gap-2">
          <h2 className="font-semibold">Symptom Triage</h2>
          <button onClick={sos} className="pr flex items-center gap-2 bg-rose-500 hover:bg-rose-400 text-white font-bold px-4 py-2 rounded-lg"><Ic n="siren" s={16} />Emergency SOS</button>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <Dropdown SYM={SYM} sel={sel} onToggle={tog} onClear={() => { setSel([]); log("triage", "Symptoms cleared"); }} />
          <label className="block text-xs text-slate-400">Duration
            <select value={dur} onChange={pick(setDur, "Duration")} className="w-full mt-1 text-sm text-white py-2.5">
              {["Less than 1 day", "1-3 days", "More than 3 days"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="block text-xs text-slate-400">Age group
            <select value={age} onChange={pick(setAge, "Age group")} className="w-full mt-1 text-sm text-white py-2.5">
              {["Child (under 12)", "Teen (12-17)", "Adult (18-59)", "Senior (60+)"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {sel.map((x) => (
            <span key={x} className={"pop inline-flex items-center gap-1 text-sm pl-3 pr-1.5 py-1 rounded-full border " + (SYM[x].red ? "bg-rose-500/20 border-rose-500 text-rose-200" : "bg-emerald-500/15 border-emerald-500/60 text-emerald-200")}>
              {x}
              <button onClick={() => tog(x)} className="w-5 h-5 rounded-full hover:bg-white/10 flex items-center justify-center"><Ic n="x" s={12} /></button>
            </span>
          ))}
        </div>
        {sev ? (
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            <div key={sev} className={"border rounded-xl p-4 " + (sev === "Severe" ? "glow-r " : "sev-in ") + SEVC[sev]}>
              <div className="text-xs opacity-80">Triage severity</div>
              <div className="text-2xl font-bold">{sev}</div>
              <div className="h-2 bg-slate-900/60 rounded-full mt-2 overflow-hidden">
                <div className="grow h-full rounded-full" style={{ width: { Mild: "33%", Moderate: "66%", Severe: "100%" }[sev], background: { Mild: "#10b981", Moderate: "#f59e0b", Severe: "#f43f5e" }[sev] }} />
              </div>
              <p className="text-sm mt-2 text-slate-200">{ADV[sev]}</p>
              {why.length ? <p className="text-xs mt-2 text-amber-200">Raised because {why.join(" and ")}.</p> : ""}
            </div>
            <div className="bg-slate-800/60 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-2">Suggested OTC options (tap to view)</div>
              <div className="flex flex-wrap gap-2">
                {sug.length ? sug.map((m) => (
                  <button key={m} onClick={() => { setQ(m); setCat("All"); setOpen(m); log("med", "Reviewed medicine: " + m); }} className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-sm border border-emerald-500/40">{m}</button>
                )) : <span className="text-sm text-rose-300">No OTC option. Seek emergency care.</span>}
              </div>
            </div>
          </div>
        ) : <p className="mt-3 text-sm text-slate-400">Select one or more symptoms to see severity and suggestions.</p>}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-3">OTC Medicine Guide <span className="text-xs text-slate-500 font-normal">{list.length} of {MEDS.length} medicines</span></h2>
        <div className="flex gap-2 mb-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search medicine, brand or indication…" className="flex-1" />
          <button onClick={() => { setQ(""); setCat("All"); }} className="px-3 text-slate-400">Clear</button>
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={"text-xs px-3 py-1.5 rounded-full border " + (cat === c ? "bg-emerald-500 border-emerald-500 text-slate-950 font-semibold" : "border-slate-600 text-slate-300 hover:bg-slate-800")}>{c}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mb-3">Brand names are examples, not recommendations. Availability and prescription status vary by country, so confirm with a pharmacist. This guide is informational and does not replace medical advice.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map((m) => (
            <button key={m[0]} onClick={() => { setOpen(open === m[0] ? null : m[0]); if (open !== m[0]) log("med", "Reviewed medicine: " + m[0]); }} className={"lift text-left bg-slate-800/60 rounded-xl p-3 border " + (open === m[0] ? "border-emerald-500 sm:col-span-2 lg:col-span-3" : "border-transparent hover:border-slate-600")}>
              <div className="flex justify-between gap-2"><div className="font-semibold text-emerald-400">{m[0]}</div><span className="text-[10px] text-slate-500 whitespace-nowrap">{m[9]}</span></div>
              <div className="text-xs text-slate-400">{m[1]}</div>
              {open === m[0] && (
                <div className="fade mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                  {[["Drug class", m[4], "text-slate-200"], ["Example brands", m[5], "text-slate-200"], ["Forms and strengths", m[6], "text-slate-200"], ["Dosage (adults)", m[2], "text-cyan-200"], ["Avoid if", m[7], "text-amber-200"], ["Warnings", m[3], "text-amber-200"], ["See a doctor if", m[8], "text-rose-200"]].map(([x, y, c]) => (
                    <div key={x} className="bg-slate-900/60 rounded-lg p-3"><div className="text-xs text-slate-400">{x}</div><div className={c}>{y}</div></div>
                  ))}
                  <p className="sm:col-span-2 text-xs text-slate-500">Children, pregnancy, breastfeeding, long-term illness or other medicines: ask a doctor or pharmacist first.</p>
                </div>
              )}
            </button>
          ))}
          {!list.length && <p className="text-sm text-slate-400">No match. Try another term.</p>}
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-3">Drug-to-Drug Interaction Checker</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <select value={a} onChange={(e) => setA(e.target.value)}>{DRUGS.map((d) => <option key={d}>{d}</option>)}</select>
          <span className="text-slate-400">+</span>
          <select value={b} onChange={(e) => setB(e.target.value)}>{DRUGS.map((d) => <option key={d}>{d}</option>)}</select>
          <Btn onClick={() => log("med", "Interaction check: " + a + " + " + b + " -> " + LV[ix[0]][0])}>Log check</Btn>
        </div>
        <div key={a + b} className={"fade mt-3 border rounded-xl p-4 " + LV[ix[0]][1]}>
          <div className="font-bold">{LV[ix[0]][0]}</div>
          <p className="text-sm text-slate-200 mt-1">{ix[1]}</p>
        </div>
      </div>
    </div>
  );
}
