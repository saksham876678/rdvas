import { useMemo } from "react";
import { Lightbulb, Wrench, AlertTriangle, Fuel, Shield, TrendingUp, CheckCircle2 } from "lucide-react";
import { VEHICLES } from "../data/mockData";
import { Card, PageHeader } from "../components/Layout";
import { getCategory } from "./Health";

type Rec = { icon: React.ReactNode; title: string; desc: string; severity: "High" | "Medium" | "Low"; category: string };

function generateRecs() {
  const recs: Rec[] = [];
  // High-risk vehicles
  VEHICLES.filter(v => v.accidentRisk === "High").slice(0, 30).forEach(v => {
    recs.push({
      icon: <AlertTriangle size={16} />,
      title: `Immediate Service Required — ${v.id}`,
      desc: `High accident risk detected. Vehicle ${v.vehicleType} (${v.vehicleAge}y, ${(v.mileage/1000).toFixed(0)}k km) requires immediate inspection. Risk factors: poor road exposure, ${v.weatherCondition} weather history.`,
      severity: "High",
      category: "Safety",
    });
  });
  // High mileage
  VEHICLES.filter(v => v.mileage > 120000).slice(0, 25).forEach(v => {
    recs.push({
      icon: <Wrench size={16} />,
      title: `Tire Replacement Suggested — ${v.id}`,
      desc: `Mileage exceeds 120k km threshold. Recommend comprehensive tire & brake inspection. Estimated cost: $${(v.maintenanceCost * 0.4).toFixed(0)}.`,
      severity: "Medium",
      category: "Maintenance",
    });
  });
  // Fuel efficiency
  VEHICLES.filter(v => v.fuelConsumption > 12).slice(0, 20).forEach(v => {
    recs.push({
      icon: <Fuel size={16} />,
      title: `Fuel Efficiency Improvement — ${v.id}`,
      desc: `Current consumption ${v.fuelConsumption} L/100km is above fleet average. Consider tuning, air filter replacement, or tire pressure check.`,
      severity: "Medium",
      category: "Efficiency",
    });
  });
  // Old vehicles
  VEHICLES.filter(v => v.vehicleAge > 10).slice(0, 20).forEach(v => {
    recs.push({
      icon: <Shield size={16} />,
      title: `Risk Reduction Advice — ${v.id}`,
      desc: `Vehicle age ${v.vehicleAge}y. Recommend reduced driving in adverse weather, more frequent servicing, and full safety audit.`,
      severity: "High",
      category: "Safety",
    });
  });
  // Low service frequency
  VEHICLES.filter(v => v.serviceFrequency < 2).slice(0, 15).forEach(v => {
    recs.push({
      icon: <TrendingUp size={16} />,
      title: `Maintenance Optimization — ${v.id}`,
      desc: `Service frequency is low (${v.serviceFrequency}/yr). Increase to 3-4 services per year to prevent major repairs and improve resale value.`,
      severity: "Medium",
      category: "Maintenance",
    });
  });
  return recs.slice(0, 60);
}

export default function Recommendations() {
  const recs = useMemo(generateRecs, []);
  const counts = useMemo(() => ({
    High: recs.filter(r => r.severity === "High").length,
    Medium: recs.filter(r => r.severity === "Medium").length,
    Low: recs.filter(r => r.severity === "Low").length,
  }), [recs]);

  const cats = useMemo(() => {
    const m: Record<string, number> = {};
    recs.forEach(r => { m[r.category] = (m[r.category] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [recs]);

  return (
    <div>
      <PageHeader title="Recommendation Engine" subtitle="Data-driven advice for maintenance, safety, and efficiency improvements" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Card className="p-4 animate-fade-up">
          <div className="text-xs text-slate-500 uppercase">Total Recommendations</div>
          <div className="text-3xl font-bold mt-1">{recs.length}</div>
        </Card>
        <Card className="p-4 animate-fade-up border-l-4 border-l-red-500">
          <div className="text-xs text-slate-500 uppercase">High Priority</div>
          <div className="text-3xl font-bold mt-1 text-red-500">{counts.High}</div>
        </Card>
        <Card className="p-4 animate-fade-up border-l-4 border-l-amber-500">
          <div className="text-xs text-slate-500 uppercase">Medium Priority</div>
          <div className="text-3xl font-bold mt-1 text-amber-500">{counts.Medium}</div>
        </Card>
        <Card className="p-4 animate-fade-up">
          <div className="text-xs text-slate-500 uppercase mb-1">By Category</div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {cats.map(c => <span key={c.name} className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs">{c.name}: {c.value}</span>)}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          {recs.map((r, i) => {
            const sevColor = r.severity === "High" ? "border-l-red-500 bg-red-50/50 dark:bg-red-500/5" :
                             r.severity === "Medium" ? "border-l-amber-500 bg-amber-50/50 dark:bg-amber-500/5" :
                             "border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/5";
            const sevBadge = r.severity === "High" ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" :
                             r.severity === "Medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" :
                             "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300";
            return (
              <Card key={i} className={`p-4 border-l-4 ${sevColor} animate-fade-up`} >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0 border border-slate-200 dark:border-slate-700">
                    {r.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="font-semibold text-sm">{r.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${sevBadge}`}>{r.severity}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{r.category}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{r.desc}</p>
                  </div>
                  <CheckCircle2 size={16} className="text-slate-400 shrink-0 mt-1" />
                </div>
              </Card>
            );
          })}
        </div>

        <div className="space-y-4">
          <Card className="p-5 animate-fade-up">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={18} className="text-amber-500" />
              <h3 className="font-semibold">How it works</h3>
            </div>
            <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex gap-2"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center shrink-0">1</span> System analyzes vehicle data against trained ML models.</li>
              <li className="flex gap-2"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center shrink-0">2</span> Risk thresholds trigger priority classifications.</li>
              <li className="flex gap-2"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center shrink-0">3</span> Recommendations are generated with actionable advice.</li>
              <li className="flex gap-2"><span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center shrink-0">4</span> Fleet managers receive prioritized action items.</li>
            </ol>
          </Card>

          <Card className="p-5 animate-fade-up bg-gradient-to-br from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20">
            <h3 className="font-semibold mb-2">Sample Insights</h3>
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded bg-white/60 dark:bg-slate-900/60"><b>Vehicles needing service:</b> {VEHICLES.filter(v => getCategory(v.healthScore).name === "Poor" || getCategory(v.healthScore).name === "Critical").length}</div>
              <div className="p-2 rounded bg-white/60 dark:bg-slate-900/60"><b>Avg fuel savings potential:</b> 12.4% with recommended tuning</div>
              <div className="p-2 rounded bg-white/60 dark:bg-slate-900/60"><b>Projected cost reduction:</b> $48,200 annually</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}