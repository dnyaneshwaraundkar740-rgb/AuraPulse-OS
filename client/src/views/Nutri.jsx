import { useState, useEffect } from "react";
import { GOALS, SLOTS, MC, MN, MK, analyseFood } from "../utils/constants";
import { getModel } from "../utils/helpers";
import { Ic, Donut } from "../components/ui";

export default function Nutri({ goal, setGoal, diet, setDiet, log }) {
  const g = GOALS[goal], [img, setImg] = useState(null), [res, setRes] = useState(null), [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null), [ms, setMs] = useState(window.mobilenet ? "loading" : "error");
  useEffect(() => { getModel().then(() => setMs("ready")).catch(() => setMs("error")); }, []);
  const onFile = async (f) => {
    if (!f) return;
    if (!f.type || !f.type.startsWith("image/")) {
      setImg(null); setRes(null);
      setErr({ t: "Unsupported file", m: "That file is not an image. Please upload a photo of food." });
      log("nutri", "Food Lens rejected a non-image file");
      return;
    }
    const url = URL.createObjectURL(f);
    setImg(url); setRes(null); setErr(null); setBusy(true);
    try {
      const model = await getModel();
      setMs("ready");
      const el = new Image();
      el.src = url;
      await new Promise((ok, bad) => { el.onload = ok; el.onerror = () => bad(new Error("image")); });
      const a = analyseFood(await model.classify(el, 8));
      if (a.ok) { setRes(a); log("nutri", "AI Food Lens: " + a.name + " ~" + a.n[0] + " kcal"); }
      else {
        setErr({ t: "No food detected", m: "This image looks like: " + a.seen + ". Please upload a clear photo of a meal or food item." });
        log("nutri", "Food Lens rejected a non-food image (looked like " + a.seen + ")");
      }
    } catch (e) {
      setMs("error");
      setErr({ t: "AI model unavailable", m: "The food-recognition model could not run. Check your internet connection and try again." });
      log("nutri", "Food Lens error: model unavailable");
    }
    setBusy(false);
  };
  return (
    <div className="space-y-5 fade">
      <div className="card">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl mb-4">
          {Object.keys(GOALS).map((k) => (
            <button key={k} onClick={() => { setGoal(k); log("nutri", "Goal set: " + k); }} className={"py-2 px-1 text-sm rounded-lg font-medium " + (goal === k ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:bg-slate-800")}>{k}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Donut m={g.m} kcal={g.kcal} />
          <div className="space-y-2 text-sm">
            {g.m.map((p, i) => (
              <div key={i} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: MC[i] }} />{MN[i]}<b className="ml-auto pl-6">{p}% · {Math.round(g.kcal * p / 100 / MK[i])} g</b></div>
            ))}
          </div>
          <div className="ml-auto flex bg-slate-950 rounded-lg p-1">
            {["Veg", "Non-Veg"].map((d) => (
              <button key={d} onClick={() => { setDiet(d); log("nutri", "Diet preference: " + d); }} className={"px-4 py-1.5 rounded-md text-sm " + (diet === d ? (d === "Veg" ? "bg-emerald-500" : "bg-rose-500") + " text-slate-950 font-bold" : "text-slate-300")}>{d}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {SLOTS.map((s, i) => (
          <div key={goal + diet + i} className="card fade lift">
            <div className="flex justify-between text-xs"><span className="text-emerald-400 font-semibold">{s[0]} · {s[1]}</span><span className="text-slate-400">{Math.round(g.kcal * s[2])} kcal</span></div>
            <p className="mt-1">{g.meals[i][diet === "Veg" ? 0 : 1]}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="font-semibold mb-1 flex items-center gap-2"><Ic n="cam" c="text-cyan-400" />AI Food Lens <span className={"text-xs font-normal " + (ms === "ready" ? "text-emerald-400" : ms === "error" ? "text-rose-400" : "text-slate-500 animate-pulse")}>{ms === "ready" ? "AI model ready" : ms === "error" ? "Model unavailable" : "Loading AI model…"}</span></h2>
        <label className="mt-2 block border-2 border-dashed border-slate-600 hover:border-cyan-400 rounded-xl p-6 text-center cursor-pointer" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { onFile(e.target.files[0]); e.target.value = ""; }} />
          <Ic n="up" s={28} c="mx-auto text-cyan-400" />
          <div className="text-sm mt-1">Drop a meal photo or tap to capture / upload</div>
          <div className="text-xs text-slate-500">Only food photos are accepted</div>
        </label>
        {err && (
          <div key={err.m} className="sev-in mt-4 flex gap-3 items-start border border-rose-500/60 bg-rose-500/10 text-rose-200 rounded-xl p-4">
            <Ic n="x" s={20} c="shrink-0 mt-0.5 text-rose-400" />
            <div><div className="font-bold text-rose-300">Error: {err.t}</div><p className="text-sm mt-1">{err.m}</p></div>
          </div>
        )}
        {img && (
          <div className="mt-4 grid sm:grid-cols-2 gap-4 fade">
            <div className="relative rounded-xl overflow-hidden h-48 bg-slate-800">
              <img src={img} className="w-full h-full object-cover" />
              {busy && <div className="scan absolute left-0 right-0 h-[3px] bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />}
            </div>
            <div className="bg-slate-800/60 rounded-xl p-4">
              {busy ? (
                <p className="text-cyan-300 animate-pulse">{ms === "loading" ? "Loading AI model (first time only)…" : "Analyzing plate…"}</p>
              ) : res ? (
                <div className="space-y-2">
                  <div className="font-bold text-white">{res.name}</div>
                  <div className="text-xs text-slate-400">Model confidence {res.conf}%</div>
                  <div className="text-3xl font-bold text-emerald-400">{res.n[0]} <span className="text-sm text-slate-400">kcal</span></div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    {[["Protein", res.n[1], 0], ["Carbs", res.n[2], 1], ["Fat", res.n[3], 2]].map(([n, v, i]) => (
                      <div key={n} className="rounded-lg py-2" style={{ background: MC[i] + "22", color: MC[i] }}><b className="text-base">{v}g</b><div>{n}</div></div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">{res.exact ? "Estimate for a typical serving." : "Generic plate estimate: portion and ingredients unknown."} Not a dietary measurement.</p>
                </div>
              ) : <p className="text-sm text-slate-400">No nutrition estimate for this image.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
