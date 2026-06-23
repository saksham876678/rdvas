import { useState } from "react";
import { Brain, AlertTriangle, DollarSign, Fuel, HeartPulse, Sparkles, RotateCcw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { predictVehicle, type PredictionInput, type PredictionResult } from "../lib/ml";
import { Card, PageHeader } from "../components/Layout";

const initialInput: PredictionInput = {
  vehicleType: "Sedan",
  vehicleAge: 5,
  fuelType: "Petrol",
  engineCapacity: 1500,
  mileage: 60000,
  roadCondition: "Good",
  driverAge: 35,
  trafficDensity: "Medium",
  weatherCondition: "Clear",
  serviceFrequency: 3,
};

export default function Prediction() {
  const [input, setInput] = useState<PredictionInput>(initialInput);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  const update = <K extends keyof PredictionInput>(k: K, v: PredictionInput[K]) =>
    setInput({ ...input, [k]: v });

  const runPrediction = () => {
    setLoading(true);
    setTimeout(() => {
      setResult(predictVehicle(input));
      setLoading(false);
    }, 800);
  };

  const reset = () => { setInput(initialInput); setResult(null); };

  const riskColor = result?.accidentRisk.label === "High" ? "red" : result?.accidentRisk.label === "Medium" ? "amber" : "emerald";

  return (
    <div>
      <PageHeader
        title="Prediction Center"
        subtitle="Run real-time ML predictions on any vehicle configuration"
        actions={<button onClick={reset} className="px-3 py-2 text-sm rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center gap-1.5"><RotateCcw size={14} /> Reset</button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Input form */}
        <Card className="p-5 lg:col-span-2 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white"><Brain size={18} /></div>
            <div>
              <h3 className="font-semibold">Vehicle Details</h3>
              <p className="text-xs text-slate-500">Enter parameters to predict</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Vehicle Type">
              <select value={input.vehicleType} onChange={e => update("vehicleType", e.target.value)} className="input">
                {["Sedan","SUV","Hatchback","Truck","Bike","Van"].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Fuel Type">
              <select value={input.fuelType} onChange={e => update("fuelType", e.target.value)} className="input">
                {["Petrol","Diesel","CNG","Electric","Hybrid"].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Vehicle Age (years)">
              <input type="number" value={input.vehicleAge} onChange={e => update("vehicleAge", +e.target.value)} className="input" />
            </Field>
            <Field label="Engine Capacity (cc)">
              <input type="number" value={input.engineCapacity} onChange={e => update("engineCapacity", +e.target.value)} className="input" />
            </Field>
            <Field label="Mileage (km)">
              <input type="number" value={input.mileage} onChange={e => update("mileage", +e.target.value)} className="input" />
            </Field>
            <Field label="Driver Age">
              <input type="number" value={input.driverAge} onChange={e => update("driverAge", +e.target.value)} className="input" />
            </Field>
            <Field label="Road Condition">
              <select value={input.roadCondition} onChange={e => update("roadCondition", e.target.value)} className="input">
                {["Good","Fair","Poor"].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Traffic Density">
              <select value={input.trafficDensity} onChange={e => update("trafficDensity", e.target.value)} className="input">
                {["Low","Medium","High"].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Weather">
              <select value={input.weatherCondition} onChange={e => update("weatherCondition", e.target.value)} className="input">
                {["Clear","Rain","Fog","Snow"].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Service Frequency / yr">
              <input type="number" value={input.serviceFrequency} onChange={e => update("serviceFrequency", +e.target.value)} className="input" />
            </Field>
          </div>

          <button
            onClick={runPrediction}
            disabled={loading}
            className="mt-5 w-full py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60 pulse-glow"
          >
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Running Models...</>
            ) : (
              <><Sparkles size={16} /> Run Prediction</>
            )}
          </button>
        </Card>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {!result ? (
            <Card className="p-10 text-center animate-fade-up">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center mb-3">
                <Brain size={28} className="text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold mb-1">Awaiting Prediction</h3>
              <p className="text-sm text-slate-500">Fill in vehicle details and click "Run Prediction" to get AI-powered insights.</p>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <ResultCard
                  icon={<AlertTriangle size={18} />}
                  label="Accident Risk"
                  value={result.accidentRisk.label}
                  sub={`${(result.accidentRisk.confidence*100).toFixed(0)}% conf.`}
                  color={riskColor}
                />
                <ResultCard
                  icon={<DollarSign size={18} />}
                  label="Maint. Cost"
                  value={`$${result.maintenanceCost.value.toFixed(0)}`}
                  sub={`${(result.maintenanceCost.confidence*100).toFixed(0)}% conf.`}
                  color="blue"
                />
                <ResultCard
                  icon={<Fuel size={18} />}
                  label="Fuel Use"
                  value={`${result.fuelConsumption.value} L/100`}
                  sub={`${(result.fuelConsumption.confidence*100).toFixed(0)}% conf.`}
                  color="purple"
                />
                <ResultCard
                  icon={<HeartPulse size={18} />}
                  label="Health Score"
                  value={`${result.healthScore}/100`}
                  sub={result.healthScore >= 70 ? "Good condition" : result.healthScore >= 50 ? "Fair" : "Needs attention"}
                  color={result.healthScore >= 70 ? "green" : result.healthScore >= 50 ? "amber" : "red"}
                />
              </div>

              <Card className="p-5 animate-fade-up">
                <h3 className="font-semibold mb-1">Recommendation</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{result.recommendation}</p>
                <h3 className="font-semibold mb-1">SHAP Feature Impact</h3>
                <p className="text-xs text-slate-500 mb-3">Top contributing factors (model explainability)</p>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={result.shapValues} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                    <YAxis type="category" dataKey="feature" stroke="#94a3b8" fontSize={12} width={120} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
                    <Bar dataKey="impact" radius={[0,6,6,0]}>
                      {result.shapValues.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? "#ef4444" : i === 1 ? "#f59e0b" : "#3b82f6"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </>
          )}
        </div>
      </div>

      <style>{`.input { width:100%; padding:0.5rem 0.75rem; border-radius:0.5rem; background:#f1f5f9; border:1px solid transparent; font-size:0.875rem; outline:none; }
        .input:focus { border-color:#3b82f6; background:white; }
        .dark .input { background:#1e293b; color:#e2e8f0; }`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function ResultCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string; sub: string; color: string }) {
  const colors: Record<string, string> = {
    red: "from-red-500 to-rose-600",
    amber: "from-amber-500 to-orange-600",
    emerald: "from-emerald-500 to-teal-600",
    green: "from-emerald-500 to-teal-600",
    blue: "from-blue-500 to-indigo-600",
    purple: "from-purple-500 to-pink-600",
  };
  return (
    <Card className="p-4 animate-fade-up">
      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white mb-2`}>{icon}</div>
      <div className="text-xs text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="text-xl font-bold mt-1">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </Card>
  );
}