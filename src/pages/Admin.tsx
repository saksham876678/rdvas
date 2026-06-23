import { useState } from "react";
import { Upload, Database, Users, RefreshCw, FileText, Server, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import { Card, PageHeader } from "../components/Layout";

type Tab = "datasets" | "models" | "users" | "system";

const initialUsers = [
  { id: 1, name: "Dr. Sarah Chen", email: "sarah@rvas.io", role: "Admin", status: "Active", lastLogin: "2 hours ago" },
  { id: 2, name: "Mark Johnson", email: "mark@rvas.io", role: "Analyst", status: "Active", lastLogin: "1 day ago" },
  { id: 3, name: "Priya Patel", email: "priya@rvas.io", role: "User", status: "Active", lastLogin: "3 hours ago" },
  { id: 4, name: "Alex Rivera", email: "alex@rvas.io", role: "User", status: "Inactive", lastLogin: "2 weeks ago" },
  { id: 5, name: "Emma Wilson", email: "emma@rvas.io", role: "Analyst", status: "Active", lastLogin: "5 hours ago" },
];

const initialDatasets = [
  { name: "fleet_2026_q1.csv", rows: 12480, size: "2.4 MB", uploaded: "2 hours ago", status: "Trained" },
  { name: "accident_history.csv", rows: 8420, size: "1.1 MB", uploaded: "1 week ago", status: "Trained" },
  { name: "fuel_consumption.csv", rows: 15320, size: "3.2 MB", uploaded: "3 days ago", status: "Processing" },
];

const initialModels = [
  { name: "XGBoost Classifier", target: "Accident Risk", accuracy: 91.2, status: "Production", updated: "2h ago" },
  { name: "Random Forest Regressor", target: "Maintenance Cost", r2: 0.879, status: "Production", updated: "2h ago" },
  { name: "K-Means Clustering", target: "Vehicle Segmentation", k: 4, status: "Production", updated: "1d ago" },
  { name: "SVM Classifier", target: "Vehicle Condition", accuracy: 86.8, status: "Staging", updated: "5d ago" },
];

export default function Admin({ user }: { user: { name: string; role: string } | null }) {
  const [tab, setTab] = useState<Tab>("datasets");
  const [users, setUsers] = useState(initialUsers);
  const [datasets, setDatasets] = useState(initialDatasets);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [logs, setLogs] = useState([
    { time: "10:42:18", level: "INFO", msg: "Model retrained: XGBoost Classifier (acc: 91.2%)" },
    { time: "10:38:05", level: "INFO", msg: "Dataset uploaded: fuel_consumption.csv" },
    { time: "10:21:44", level: "WARN", msg: "Data drift detected: severity Medium" },
    { time: "09:55:12", level: "INFO", msg: "User login: sarah@rvas.io" },
    { time: "09:30:01", level: "ERROR", msg: "Failed to connect to PostgreSQL (retry 1/3)" },
  ]);

  if (!user || user.role !== "Admin") {
    return (
      <div>
        <PageHeader title="Admin Panel" subtitle="Manage datasets, models, users, and system settings" />
        <Card className="p-10 text-center">
          <AlertCircle size={48} className="mx-auto text-amber-500 mb-3" />
          <h3 className="font-semibold mb-1">Admin Access Required</h3>
          <p className="text-sm text-slate-500">Please log in as an administrator to access this panel.</p>
        </Card>
      </div>
    );
  }

  const handleUpload = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(p => {
        if (p === null) return null;
        if (p >= 100) {
          clearInterval(interval);
          setDatasets(d => [{ name: `dataset_${Date.now()}.csv`, rows: 5240, size: "1.0 MB", uploaded: "just now", status: "Processing" }, ...d]);
          setLogs(l => [{ time: new Date().toLocaleTimeString(), level: "INFO", msg: "Dataset uploaded successfully" }, ...l]);
          setTimeout(() => setUploadProgress(null), 500);
          return 100;
        }
        return p + 10;
      });
    }, 100);
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "datasets", label: "Datasets", icon: <Database size={16} /> },
    { id: "models", label: "Models", icon: <RefreshCw size={16} /> },
    { id: "users", label: "Users", icon: <Users size={16} /> },
    { id: "system", label: "System", icon: <Server size={16} /> },
  ];

  return (
    <div>
      <PageHeader title="Admin Panel" subtitle="Manage datasets, models, users, and system settings" />

      <div className="flex gap-2 mb-5 border-b border-slate-200 dark:border-slate-800">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium flex items-center gap-2 border-b-2 -mb-px transition-colors ${
              tab === t.id ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "datasets" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="p-5 lg:col-span-2 animate-fade-up">
            <h3 className="font-semibold mb-3">Uploaded Datasets</h3>
            <div className="space-y-2">
              {datasets.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400"><FileText size={16} /></div>
                    <div>
                      <div className="text-sm font-medium">{d.name}</div>
                      <div className="text-xs text-slate-500">{d.rows.toLocaleString()} rows • {d.size} • {d.uploaded}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${d.status === "Trained" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"}`}>{d.status}</span>
                    <button className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 animate-fade-up">
            <h3 className="font-semibold mb-3">Upload Dataset</h3>
            <div
              onClick={handleUpload}
              className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition-colors"
            >
              <Upload size={32} className="mx-auto text-slate-400 mb-2" />
              <div className="text-sm font-medium">Click to upload CSV</div>
              <div className="text-xs text-slate-500 mt-1">Max 50MB • UTF-8 encoded</div>
            </div>
            {uploadProgress !== null && (
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-1">Uploading... {uploadProgress}%</div>
                <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}
            <div className="mt-4 text-xs text-slate-500">
              <b>Validation pipeline:</b> missing values → duplicates → outliers → feature engineering → train/test split.
            </div>
          </Card>
        </div>
      )}

      {tab === "models" && (
        <Card className="p-5 animate-fade-up">
          <h3 className="font-semibold mb-3">Trained Models</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-3">Model</th><th className="py-2 pr-3">Target</th><th className="py-2 pr-3">Metric</th>
                  <th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Updated</th><th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialModels.map((m, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-3 font-medium">{m.name}</td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">{m.target}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs">
                      {"accuracy" in m ? `Acc: ${(m as any).accuracy}%` : "r2" in m ? `R²: ${(m as any).r2}` : `k=${(m as any).k}`}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${m.status === "Production" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"}`}>{m.status}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-500">{m.updated}</td>
                    <td className="py-2.5 pr-3">
                      <button className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 hover:bg-blue-200">Retrain</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "users" && (
        <Card className="p-5 animate-fade-up">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">User Management</h3>
            <button className="px-3 py-1.5 text-xs rounded-lg bg-blue-600 hover:bg-blue-700 text-white">+ Add User</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Last Login</th><th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-3 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs">{u.name[0]}</div>
                      {u.name}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="py-2.5 pr-3"><span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800">{u.role}</span></td>
                    <td className="py-2.5 pr-3">
                      <span className={`flex items-center gap-1 text-xs ${u.status === "Active" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === "Active" ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {u.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-500">{u.lastLogin}</td>
                    <td className="py-2.5 pr-3">
                      <button onClick={() => setUsers(us => us.filter(x => x.id !== u.id))} className="text-xs text-red-500 hover:text-red-700"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "system" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 animate-fade-up">
            <h3 className="font-semibold mb-3">System Health</h3>
            <div className="space-y-3">
              {[
                { name: "API Server (FastAPI)", status: "Operational", load: 32 },
                { name: "PostgreSQL Database", status: "Operational", load: 48 },
                { name: "ML Pipeline (Scikit-Learn)", status: "Operational", load: 67 },
                { name: "XGBoost Service", status: "Operational", load: 41 },
                { name: "Redis Cache", status: "Operational", load: 22 },
              ].map(s => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span className="text-sm">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${s.load > 70 ? "bg-red-500" : s.load > 50 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${s.load}%` }} />
                    </div>
                    <span className="text-xs font-mono w-8 text-right">{s.load}%</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 animate-fade-up">
            <h3 className="font-semibold mb-3">System Logs</h3>
            <div className="space-y-1.5 font-mono text-xs max-h-80 overflow-y-auto">
              {logs.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-500">{l.time}</span>
                  <span className={`font-semibold ${l.level === "ERROR" ? "text-red-500" : l.level === "WARN" ? "text-amber-500" : "text-emerald-500"}`}>{l.level}</span>
                  <span className="text-slate-700 dark:text-slate-300">{l.msg}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}