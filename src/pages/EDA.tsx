import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, ScatterChart, Scatter, ZAxis,
  LineChart, Line
} from "recharts";
import { VEHICLES } from "../data/mockData";
import { Card, PageHeader } from "../components/Layout";

const COLORS = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#ec4899"];

export default function EDA() {
  const data = VEHICLES;

  const typeDist = useMemo(() => {
    const m: Record<string, number> = {};
    data.forEach(v => { m[v.vehicleType] = (m[v.vehicleType] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [data]);

  const mileageTrend = useMemo(() => {
    const bins = Array.from({ length: 10 }, (_, i) => ({ range: `${i*25}k`, min: i*25000, max: (i+1)*25000, count: 0 }));
    data.forEach(v => {
      const idx = Math.min(9, Math.floor(v.mileage / 25000));
      bins[idx].count++;
    });
    return bins;
  }, [data]);

  const ageDist = useMemo(() => {
    const bins = Array.from({ length: 6 }, (_, i) => ({ range: `${i*3}y`, min: i*3, max: (i+1)*3, count: 0 }));
    data.forEach(v => {
      const idx = Math.min(5, Math.floor(v.vehicleAge / 3));
      bins[idx].count++;
    });
    return bins;
  }, [data]);

  const maintByType = useMemo(() => {
    const m: Record<string, { type: string; total: number; count: number }> = {};
    data.forEach(v => {
      if (!m[v.vehicleType]) m[v.vehicleType] = { type: v.vehicleType, total: 0, count: 0 };
      m[v.vehicleType].total += v.maintenanceCost;
      m[v.vehicleType].count++;
    });
    return Object.values(m).map(x => ({ name: x.type, avg: +(x.total/x.count).toFixed(0) }));
  }, [data]);

  const accidentStats = useMemo(() => {
    const m: Record<string, number> = {};
    data.forEach(v => { m[v.accidentHistory] = (m[v.accidentHistory] || 0) + 1; });
    return Object.entries(m).map(([k, v]) => ({ history: `${k} prior`, count: v })).sort((a,b) => a.history.localeCompare(b.history));
  }, [data]);

  const correlation = useMemo(() => {
    const fields: { key: keyof typeof data[0]; label: string }[] = [
      { key: "vehicleAge", label: "Age" },
      { key: "mileage", label: "Mileage" },
      { key: "engineCapacity", label: "Engine" },
      { key: "maintenanceCost", label: "Maint$" },
      { key: "fuelConsumption", label: "Fuel" },
      { key: "healthScore", label: "Health" },
    ];
    // Compute Pearson correlation matrix
    const cols = fields.map(f => data.map(d => Number(d[f.key]) || 0));
    const mean = cols.map(c => c.reduce((a,b)=>a+b,0)/c.length);
    const std = cols.map((c, i) => Math.sqrt(c.reduce((s,v) => s + (v-mean[i])**2, 0) / c.length) || 1);
    const matrix = fields.map((_f, i) =>
      fields.map((_g, j) => {
        const num = cols[i].reduce((s, v, k) => s + (v-mean[i])*(cols[j][k]-mean[j]), 0);
        return +(num / (std[i]*std[j]) / cols.length * cols.length).toFixed(2);
      })
    );
    return { fields, matrix };
  }, [data]);

  const scatterData = useMemo(() => data.slice(0, 200).map(v => ({
    mileage: v.mileage, maintenance: v.maintenanceCost, age: v.vehicleAge, risk: v.accidentRisk
  })), [data]);

  const featureImportance = [
    { feature: "Mileage", importance: 0.24 },
    { feature: "Vehicle Age", importance: 0.19 },
    { feature: "Engine Capacity", importance: 0.14 },
    { feature: "Road Condition", importance: 0.11 },
    { feature: "Weather", importance: 0.09 },
    { feature: "Driver Age", importance: 0.08 },
    { feature: "Traffic Density", importance: 0.07 },
    { feature: "Service Frequency", importance: 0.05 },
    { feature: "Fuel Type", importance: 0.03 },
  ];

  return (
    <div>
      <PageHeader title="Exploratory Data Analysis" subtitle="Deep dive into vehicle dataset distributions, correlations & feature relationships" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Vehicle Type Distribution</h3>
          <p className="text-xs text-slate-500 mb-3">Count of vehicles by category</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={typeDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="value" radius={[6,6,0,0]}>
                {typeDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Mileage Trend (Histogram)</h3>
          <p className="text-xs text-slate-500 mb-3">Distribution of vehicle mileage</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={mileageTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="range" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#10b981" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Vehicle Age Analysis</h3>
          <p className="text-xs text-slate-500 mb-3">Age group distribution</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ageDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="range" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Maintenance by Vehicle Type</h3>
          <p className="text-xs text-slate-500 mb-3">Average maintenance cost comparison</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={maintByType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="avg" fill="#f59e0b" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Accident History Statistics</h3>
          <p className="text-xs text-slate-500 mb-3">Distribution of prior accidents</p>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={accidentStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="history" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Scatter: Mileage vs Maintenance</h3>
          <p className="text-xs text-slate-500 mb-3">Relationship between mileage and cost</p>
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" dataKey="mileage" name="Mileage" stroke="#94a3b8" fontSize={12} />
              <YAxis type="number" dataKey="maintenance" name="Maint.$" stroke="#94a3b8" fontSize={12} />
              <ZAxis range={[40, 200]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} cursor={{ strokeDasharray: "3 3" }} />
              <Scatter name="Vehicles" data={scatterData} fill="#06b6d4" />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Correlation Matrix */}
      <Card className="p-5 mb-4 animate-fade-up">
        <h3 className="font-semibold mb-1">Correlation Matrix</h3>
        <p className="text-xs text-slate-500 mb-4">Pearson correlation between numerical features</p>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead>
              <tr>
                <th className="p-2"></th>
                {correlation.fields.map(f => <th key={f.key as string} className="p-2 text-xs font-medium text-slate-500">{f.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {correlation.matrix.map((row, i) => (
                <tr key={i}>
                  <td className="p-2 font-medium text-xs">{correlation.fields[i].label}</td>
                  {row.map((val, j) => {
                    const intensity = Math.abs(val);
                    const color = val > 0 ? `rgba(59,130,246,${intensity})` : `rgba(239,68,68,${intensity})`;
                    return (
                      <td key={j} className="p-2 text-center text-xs font-mono border border-slate-200 dark:border-slate-800" style={{ background: color, color: intensity > 0.5 ? "#fff" : undefined, minWidth: 70 }}>
                        {val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Feature Importance */}
      <Card className="p-5 animate-fade-up">
        <h3 className="font-semibold mb-1">Feature Importance (XGBoost)</h3>
        <p className="text-xs text-slate-500 mb-4">Top drivers of accident risk prediction</p>
        <div className="space-y-3">
          {featureImportance.map(f => (
            <div key={f.feature} className="flex items-center gap-3">
              <div className="w-32 text-sm">{f.feature}</div>
              <div className="flex-1 h-6 bg-slate-100 dark:bg-slate-800 rounded-md overflow-hidden relative">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-md transition-all" style={{ width: `${f.importance * 100 / 0.24}%` }} />
              </div>
              <div className="w-12 text-right text-sm font-mono">{(f.importance * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}