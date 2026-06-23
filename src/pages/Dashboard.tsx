import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend
} from "recharts";
import { Car, Activity, Gauge, Fuel, Wrench, AlertTriangle, Download, Filter } from "lucide-react";
import { VEHICLES, computeKPIs, type Vehicle } from "../data/mockData";
import { Card, PageHeader, StatCard } from "../components/Layout";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function Dashboard() {
  const [filterType, setFilterType] = useState<string>("All");
  const [filterRisk, setFilterRisk] = useState<string>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo<Vehicle[]>(() => {
    return VEHICLES.filter(v =>
      (filterType === "All" || v.vehicleType === filterType) &&
      (filterRisk === "All" || v.accidentRisk === filterRisk) &&
      (search === "" || v.id.toLowerCase().includes(search.toLowerCase()) || v.vehicleType.toLowerCase().includes(search.toLowerCase()))
    );
  }, [filterType, filterRisk, search]);

  const kpis = computeKPIs(filtered);

  const typeDist = useMemo(() => {
    const m: Record<string, number> = {};
    filtered.forEach(v => { m[v.vehicleType] = (m[v.vehicleType] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const fuelDist = useMemo(() => {
    const m: Record<string, number> = {};
    filtered.forEach(v => { m[v.fuelType] = (m[v.fuelType] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const m: Record<string, { month: string; accidents: number; maintenance: number; count: number }> = {};
    ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].forEach(mon => {
      m[mon] = { month: mon, accidents: 0, maintenance: 0, count: 0 };
    });
    filtered.forEach(v => {
      m[v.month].accidents += v.accidentHistory;
      m[v.month].maintenance += v.maintenanceCost;
      m[v.month].count += 1;
    });
    return Object.values(m);
  }, [filtered]);

  const riskDist = useMemo(() => {
    const m: Record<string, number> = { Low: 0, Medium: 0, High: 0 };
    filtered.forEach(v => { m[v.accidentRisk]++; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const exportCSV = () => {
    const headers = Object.keys(filtered[0] || {}).join(",");
    const rows = filtered.map(v => Object.values(v).join(",")).join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "vehicles_export.csv"; a.click();
  };

  return (
    <div>
      <PageHeader
        title="Real-Time Analytics Dashboard"
        subtitle="Live overview of fleet operations, risk analysis & maintenance forecasts"
        actions={
          <>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <option>All</option><option>Sedan</option><option>SUV</option><option>Hatchback</option><option>Truck</option><option>Bike</option><option>Van</option>
            </select>
            <select value={filterRisk} onChange={e => setFilterRisk(e.target.value)} className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <option value="All">All Risk</option><option>Low</option><option>Medium</option><option>High</option>
            </select>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
            <button onClick={exportCSV} className="px-3 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5"><Download size={14} /> Export</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard label="Total Vehicles" value={kpis.total} delta="+12 this week" icon={<Car size={20} />} color="blue" />
        <StatCard label="Active Vehicles" value={kpis.active} delta={`${Math.round(kpis.active/kpis.total*100)}% uptime`} icon={<Activity size={20} />} color="green" />
        <StatCard label="Avg Mileage" value={`${(kpis.avgMileage/1000).toFixed(0)}k km`} icon={<Gauge size={20} />} color="cyan" />
        <StatCard label="Avg Fuel Use" value={`${kpis.avgFuel} L`} delta="-3.2% vs last mo" icon={<Fuel size={20} />} color="purple" />
        <StatCard label="Avg Maint. Cost" value={`$${kpis.avgMaint}`} delta="+2.1%" icon={<Wrench size={20} />} color="orange" />
        <StatCard label="High-Risk" value={kpis.highRisk} delta="Action needed" icon={<AlertTriangle size={20} />} color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 lg:col-span-2 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Monthly Trends</h3>
              <p className="text-xs text-slate-500">Accident count & maintenance cost over 12 months</p>
            </div>
            <Filter size={16} className="text-slate-400" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="mntGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Legend />
              <Area type="monotone" dataKey="accidents" stroke="#ef4444" fill="url(#accGrad)" name="Accidents" />
              <Area type="monotone" dataKey="maintenance" stroke="#3b82f6" fill="url(#mntGrad)" name="Maint. Cost ($)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Risk Analysis</h3>
          <p className="text-xs text-slate-500 mb-3">Vehicle accident risk distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={riskDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {riskDist.map((_, i) => <Cell key={i} fill={["#10b981","#f59e0b","#ef4444"][i]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Vehicle Categories</h3>
          <p className="text-xs text-slate-500 mb-3">Distribution by type</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={typeDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Bar dataKey="value" fill="#3b82f6" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Fuel Analysis</h3>
          <p className="text-xs text-slate-500 mb-3">Vehicle fuel type split</p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={fuelDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={85} label>
                {fuelDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-1">Maintenance Forecast</h3>
          <p className="text-xs text-slate-500 mb-3">Predicted cost trend</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "none", color: "#fff", borderRadius: 8 }} />
              <Line type="monotone" dataKey="maintenance" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-5 animate-fade-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold">Recent Vehicles</h3>
            <p className="text-xs text-slate-500">Latest entries in the system</p>
          </div>
          <span className="text-xs text-slate-500">{filtered.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pr-3">ID</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Age</th>
                <th className="py-2 pr-3">Mileage</th><th className="py-2 pr-3">Fuel</th><th className="py-2 pr-3">Risk</th>
                <th className="py-2 pr-3">Health</th><th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 8).map(v => (
                <tr key={v.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-2.5 pr-3 font-mono text-xs">{v.id}</td>
                  <td className="py-2.5 pr-3">{v.vehicleType}</td>
                  <td className="py-2.5 pr-3">{v.vehicleAge}y</td>
                  <td className="py-2.5 pr-3">{(v.mileage/1000).toFixed(0)}k km</td>
                  <td className="py-2.5 pr-3">{v.fuelType}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      v.accidentRisk === "High" ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" :
                      v.accidentRisk === "Medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" :
                      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    }`}>{v.accidentRisk}</span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${v.healthScore >= 70 ? "bg-emerald-500" : v.healthScore >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${v.healthScore}%` }} />
                      </div>
                      <span className="text-xs">{v.healthScore}</span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className={`w-2 h-2 rounded-full inline-block ${v.active ? "bg-emerald-500" : "bg-slate-400"}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}