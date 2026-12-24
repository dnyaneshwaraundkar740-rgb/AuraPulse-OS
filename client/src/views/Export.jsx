import { tm } from "../utils/helpers";
import { Ic, Btn } from "../components/ui";

export default function Export({ logs, id, setId, exportPdf, busy, clear }) {
  const F = (k, l) => (
    <label key={k} className="block text-xs text-slate-400">{l}
      <input value={id[k]} onChange={(e) => setId({ ...id, [k]: e.target.value })} className="w-full mt-1 text-sm text-white" />
    </label>
  );
  return (
    <div className="grid md:grid-cols-2 gap-5 fade">
      <div className="card border-rose-500/40">
        <div className="flex items-center gap-2 mb-3"><Ic n="id" c="text-rose-400" /><h2 className="font-semibold">Emergency Medical ID</h2><span className="ml-auto text-xs bg-rose-500 text-white font-bold px-2 py-0.5 rounded">{id.blood}</span></div>
        <div className="grid grid-cols-2 gap-3">
          {F("name", "Full name")}{F("dob", "Date of birth")}
          <label className="block text-xs text-slate-400">Blood group
            <select value={id.blood} onChange={(e) => setId({ ...id, blood: e.target.value })} className="w-full mt-1 text-sm text-white">
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          {F("allergies", "Allergies")}
        </div>
        <div className="space-y-3 mt-3">{F("cond", "Conditions")}{F("c1", "Emergency contact 1")}{F("c2", "Emergency contact 2")}</div>
      </div>
      <div className="card">
        <div className="flex items-center justify-between mb-3 gap-2">
          <h2 className="font-semibold">Live Event Log <span className="text-xs text-slate-500">({logs.length})</span></h2>
          <button onClick={clear} className="text-xs text-slate-400 hover:text-rose-300">Clear</button>
        </div>
        <ul className="text-sm space-y-1.5 max-h-72 overflow-y-auto">
          {[...logs].reverse().map((l) => (
            <li key={l.t + "|" + l.x} className="slidein flex gap-3"><span className="text-slate-500 tabular-nums">{tm(l.t)}</span><span>{l.x}</span></li>
          ))}
        </ul>
        <Btn onClick={exportPdf} disabled={busy} className="w-full mt-4 py-3"><span className="inline-flex gap-2 items-center"><Ic n="dl" />{busy ? "Generating…" : "Export Clinical Summary (.PDF)"}</span></Btn>
      </div>
    </div>
  );
}
