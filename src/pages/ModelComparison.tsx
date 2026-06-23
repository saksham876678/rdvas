import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { Trophy, RefreshCw, TrendingUp, AlertCircle } from "lucide-react";
import { CLASSIFICATION_MODELS, REGRESSION_MODELS, detectDrift } from "../lib/ml";
import { Card, PageHeader } from "../components/Layout";

export default function ModelComparison() {
  const [tab, setTab] = useState<"classification" | "regression">("classification");
  const [retraining, setRetraining] = useState(false);

  const bestClass = useMemo(() => {
    return CLASSIFICATION_MODELS.reduce((a, b) => (b.accuracy > a.accuracy ? b : a));
  }, []);
  const bestReg = useMemo(() => {
    return REGRESSION_MODELS.reduce((a, b) => (b.r2 > a.r2 ? b : a));
  }, []);

  const retrain = () => {
    setRetraining(true);
    setTimeout(() => setRetraining(false), 1800);
  };

  // Synthetic drift data
  const drift = useMemo(() => detectDrift(
    Array.from({ length: 50 }, () => Math.random() * 100),
    Array.from({ length: 50 }, () => Math.random() * 100 + 8)
  ), []);

  const radarData = CLASSIFICATION_MODELS.slice(0, 5).map(m => ({
    model: m.model.split(" ")[0],
    accuracy: m.accuracy * 100,
    precision: m.precision * 100,
    recall: m.recall * 100,
    f1: m.f1 * 100,
  }));

  return (
    <div>
      <PageHeader
        title="Model Comparison & Selection"
        subtitle="Compare ML algorithms, analyze drift, and let the system auto-select the best model"
        actions={
          <button onClick={retrain} disabled={retraining} className="px-3 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 disabled:opacity-60">
            {retraining ? <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Retraining...</> : <><RefreshCw size={14} /> Auto-Retrain</>}
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Card className="p-4 animate-fade-up border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-2 text-xs text-slate-500 uppercase">Best Classifier</div>
          <div className="text-lg font-bold mt-1 flex items-center gap-1.5"><Trophy size={16} className="text-amber-500" /> {bestClass.model}</div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Accuracy: {(bestClass.accuracy*100).toFixed(1)}%</div>
        </Card>
        <Card className="p-4 animate-fade-up border-l-4 border-l-blue-500">
          <div className="flex items-center gap-2 text-xs text-slate-500 uppercase">Best Regressor</div>
          <div className="text-lg font-bold mt-1 flex items-center gap-1.5"><Trophy size={16} className="text-amber-500" /> {bestReg.model}</div>
          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">R²: {bestReg.r2.toFixed(3)}</div>
        </Card>
        <Card className="p-4 animate-fade-up border-l-4 border-l-purple-500">
          <div className="flex items-center gap-2 text-xs text-slate-500 uppercase">Auto-Selected</div>
          <div className="text-lg font-bold mt-1">XGBoost</div>
          <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">Highest overall score</div>
        </Card>
        <Card className={`p-4 animate-fade-up border-l-4 ${drift.severity === "High" ? "border-l-red-500" : drift.severity === "Medium" ? "border-l-amber-500" : "border-l-emerald-500"}`}>
          <div className="flex items-center gap-2 text-xs text-slate-500 uppercase">Data Drift</div>
          <div className="text-lg font-bold mt-1">{drift.severity}</div>
          <div className="text-xs text-slate-500 mt-1">Score: {drift.drift.toFixed(3)}</div>
        </Card>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab("classification")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "classification" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"}`}>Classification Models</button>
        <button onClick={() => setTab("regression")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "regression" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"}`}>Regression Models</button>
      </div>

      {tab === "classification" ? (
        <>
          <Card className="p-5 mb-4 animate-fade-up">
            <h3 className="font-semibold mb-1">Algorithm Comparison</h3>
            <p className="text-xs text-slate-500 mb-4">Accuracy, Precision, Recall, F1 across 7 classifiers</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-3">Model</th><th className="py-2 pr-3">Accuracy</th><th className="py-2 pr-3">Precision</th>
                    <th className="py-2 pr-3">Recall</th><th className="py-2 pr-3">F1 Score</th><th className="py-2 pr-3">Train Time</th><th className="py-2 pr-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {CLASSIFICATION_MODELS.map(m => {
                    const isBest = m.model === bestClass.model;
                    return (
                      <tr key={m.model} className={`border-b border-slate-100 dark:border-slate-800/50 ${isBest ? "bg-emerald-50 dark:bg-emerald-500/5" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}>
                        <td className="py-2.5 pr-3 font-medium flex items-center gap-1.5">
                          {isBest && <Trophy size={14} className="text-amber-500" />}
                          {m.model}
                        </td>
                        <td className="py-2.5 pr-3 font-mono">{(m.accuracy*100).toFixed(1)}%</td>
                        <td className="py-2.5 pr-3 font-mono">{m.precision.toFixed(2)}</td>
                        <td className="py-2.5 pr-3 font-mono">{m.recall.toFixed(2)}</td>
                        <td className="py-2.5 pr-3 font-mono">{m.f1.toFixed(3)}</td>
                        <td className="py-2.5 pr-3 font-mono text-xs">{m.trainTime}s</td>
                        <td className="py-2.5 pr-3">
                          {isBest ? <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Best</span> :
                           <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">Trained</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5 animate-fade-up">
              <h3 className="font-semibold mb-1">Performance Radar</h3>
              <p className="text-xs text-slate-500 mb-3">Multi-metric comparison</p>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={[
                  { metric: "Accuracy", ...Object.fromEntries(radarData.map(r => [r.model, r.accuracy])) },
                  { metric: "Precision", ...Object.fromEntries(radarData.map(r => [r.model, r.precision])) },
                  { metric: "Recall", ...Object.fromEntries(radarData.map(r => [r.model, r.recall])) },
                  { metric: "F1", ...Object.fromEntries(radarData.map(r => [r.model, r.f1])) },
                ]}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" fontSize={12} />
                  <PolarRadiusAxis angle={30} domain={[60, 100]} fontSize={10} />
                  {radarData.map((r, i) => (
                    <Radar key={r.model} name={r.model} dataKey={r.model} stroke={["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6"][i]} fill={["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6"][i]} fillOpacity={0.2} />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5 animate-fade-up">
              <h3 className="font-semibold mb-1">Accuracy Comparison</h3>
              <p className="text-xs text-slate-500 mb-3">Side-by-side accuracy</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={CLASSIFICATION_MODELS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="model" stroke="#94a3b8" fontSize={10} angle={-15} textAnchor="end" height={60} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[0.7, 1]} />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
                  <Bar dataKey="accuracy" fill="#3b82f6" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </>
      ) : (
        <Card className="p-5 mb-4 animate-fade-up">
          <h3 className="font-semibold mb-1">Regression Models</h3>
          <p className="text-xs text-slate-500 mb-4">MAE, MSE, RMSE, R² comparison</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-3">Model</th><th className="py-2 pr-3">MAE</th><th className="py-2 pr-3">MSE</th>
                  <th className="py-2 pr-3">RMSE</th><th className="py-2 pr-3">R²</th><th className="py-2 pr-3">Train Time</th><th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {REGRESSION_MODELS.map(m => {
                  const isBest = m.model === bestReg.model;
                  return (
                    <tr key={m.model} className={`border-b border-slate-100 dark:border-slate-800/50 ${isBest ? "bg-emerald-50 dark:bg-emerald-500/5" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}>
                      <td className="py-2.5 pr-3 font-medium flex items-center gap-1.5">
                        {isBest && <Trophy size={14} className="text-amber-500" />}
                        {m.model}
                      </td>
                      <td className="py-2.5 pr-3 font-mono">{m.mae.toFixed(1)}</td>
                      <td className="py-2.5 pr-3 font-mono">{m.mse.toFixed(0)}</td>
                      <td className="py-2.5 pr-3 font-mono">{m.rmse.toFixed(1)}</td>
                      <td className="py-2.5 pr-3 font-mono">{m.r2.toFixed(3)}</td>
                      <td className="py-2.5 pr-3 font-mono text-xs">{m.trainTime}s</td>
                      <td className="py-2.5 pr-3">
                        {isBest ? <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Best</span> :
                         <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">Trained</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card className="p-5 animate-fade-up">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold mb-1">Data Drift Detection</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Current drift severity: <b>{drift.severity}</b> (score {drift.drift.toFixed(3)}).
              {drift.severity === "High" ? " Recommend retraining models with recent data." :
               drift.severity === "Medium" ? " Monitor closely and schedule retraining." :
               " Distribution is stable."}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs">
              <TrendingUp size={14} className="text-blue-500" />
              <span className="text-slate-500">Prev mean: {drift.meanP.toFixed(1)} → Current mean: {drift.meanC.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}