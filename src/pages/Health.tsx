import { useMemo, useState } from "react";
import { HeartPulse, AlertCircle, CheckCircle2, TrendingDown } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { VEHICLES } from "../data/mockData";
import { Card, PageHeader } from "../components/Layout";

const CATEGORY = [
  { name: "Excellent", range: [85, 100], color: "#10b981", bg: "bg-emerald-500" },
  { name: "Good", range: [70, 85], color: "#06b6d4", bg: "bg-cyan-500" },
  { name: "Average", range: [55, 70], color: "#f59e0b", bg: "bg-amber-500" },
  { name: "Poor", range: [35, 55], color: "#f97316", bg: "bg-orange-500" },
  { name: "Critical", range: [0, 35], color: "#ef4444", bg: "bg-red-500" },
];

export function getCategory(score: number) {
  return CATEGORY.find(c => score >= c.range[0] && score < c.range[1]) || CATEGORY[CATEGORY.length - 1];
}

export default function Health() {
  const [filter, setFilter] = useState<string>("All");

  const dist = useMemo(() => {
    const m: Record<string, number> = {};
    VEHICLES.forEach(v => {
      const c = getCategory(v.healthScore).name;
      m[c] = (m[c] || 0) + 1;
    });
    return CATEGORY.map(c => ({ name: c.name, value: m[c.name] || 0, color: c.color }));
  }, []);

  const filtered = filter === "All" ? VEHICLES : VEHICLES.filter(v => getCategory(v.healthScore).name === filter);
  const top = [...filtered].sort((a, b) => a.healthScore - b.healthScore).slice(0, 10);
  const avgScore = Math.round(VEHICLES.reduce((s, v) => s + v.healthScore, 0) / VEHICLES.length);

  const scoreRanges = Array.from({ length: 10 }, (_, i) => ({
    range: `${i*10}-${(i+1)*10}`,
    count: VEHICLES.filter(v => v.healthScore >= i*10 && v.healthScore < (i+1)*10).length
  }));

  return (
    <div>
      <PageHeader title="Vehicle Health Index" subtitle="Custom scoring model (0-100) evaluating vehicle condition across 5 categories" />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {CATEGORY.map(c => (
          <button
            key={c.name}
            onClick={() => setFilter(filter === c.name ? "All" : c.name)}
            className={`p-4 rounded-xl border-2 transition-all text-left ${filter === c.name ? "border-blue-500 shadow-lg" : "border-slate-200 dark:border-slate-800 hover:border-slate-300"}`}
          >
            <div className={`w-3 h-3 rounded-full ${c.bg} mb-2`} />
            <div className="font-semibold text-sm">{c.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">{c.range[0]} - {c.range[1]}</div>
            <div className="text-2xl font-bold mt-2">{dist.find(d => d.name === c.name)?.value || 0}</div>
            <div className="text-xs text-slate-500">vehicles</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <Card className="p-5 lg:col-span-2 animate-fade-up">
          <h3 className="font-semibold mb-1">Health Score Distribution</h3>
          <p className="text-xs text-slate-500 mb-3">Histogram of scores across fleet</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={scoreRanges}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#10b981" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Category Split</h3>
          <p className="text-xs text-slate-500 mb-3">Pie distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={dist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {dist.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-5 animate-fade-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold flex items-center gap-2"><HeartPulse size={18} className="text-rose-500" /> Critical Vehicles ({filter === "All" ? "All" : filter})</h3>
            <p className="text-xs text-slate-500">Lowest health scores needing immediate attention</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Fleet Average</div>
            <div className="text-2xl font-bold text-emerald-500">{avgScore}</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pr-3">Vehicle</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Age</th>
                <th className="py-2 pr-3">Mileage</th><th className="py-2 pr-3">Score</th><th className="py-2 pr-3">Category</th><th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {top.map(v => {
                const cat = getCategory(v.healthScore);
                return (
                  <tr key={v.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-3 font-mono text-xs">{v.id}</td>
                    <td className="py-2.5 pr-3">{v.vehicleType}</td>
                    <td className="py-2.5 pr-3">{v.vehicleAge}y</td>
                    <td className="py-2.5 pr-3">{(v.mileage/1000).toFixed(0)}k km</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full ${cat.bg}`} style={{ width: `${v.healthScore}%` }} />
                        </div>
                        <span className="font-mono text-xs">{v.healthScore}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: `${cat.color}20`, color: cat.color }}>{cat.name}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {v.healthScore < 35 ? <AlertCircle size={16} className="text-red-500" /> :
                       v.healthScore < 70 ? <TrendingDown size={16} className="text-amber-500" /> :
                       <CheckCircle2 size={16} className="text-emerald-500" />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}