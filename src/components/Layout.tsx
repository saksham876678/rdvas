import { useState, useEffect, type ReactNode } from "react";
import {
  LayoutDashboard, BarChart3, Brain, HeartPulse, Lightbulb, FileText,
  GitCompare, Settings, LogIn, Car, Menu, Sun, Moon, Bell, Search, ChevronDown
} from "lucide-react";

export type Page =
  | "dashboard" | "eda" | "prediction" | "health" | "recommendation"
  | "reports" | "model-comparison" | "admin" | "login";

const NAV: { id: Page; label: string; icon: ReactNode; group: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} />, group: "Analytics" },
  { id: "eda", label: "Exploratory Analysis", icon: <BarChart3 size={18} />, group: "Analytics" },
  { id: "prediction", label: "Prediction Center", icon: <Brain size={18} />, group: "ML" },
  { id: "model-comparison", label: "Model Comparison", icon: <GitCompare size={18} />, group: "ML" },
  { id: "health", label: "Vehicle Health Index", icon: <HeartPulse size={18} />, group: "Insights" },
  { id: "recommendation", label: "Recommendations", icon: <Lightbulb size={18} />, group: "Insights" },
  { id: "reports", label: "Reports", icon: <FileText size={18} />, group: "Insights" },
  { id: "admin", label: "Admin Panel", icon: <Settings size={18} />, group: "System" },
];

export function Layout({
  page, setPage, children, dark, setDark, user, onLogout,
}: {
  page: Page; setPage: (p: Page) => void; children: ReactNode;
  dark: boolean; setDark: (d: boolean) => void;
  user: { name: string; role: string } | null; onLogout: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [page]);

  const groups = Array.from(new Set(NAV.map(n => n.group)));

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen flex bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 flex flex-col`}>
          <div className="h-16 flex items-center gap-2 px-5 border-b border-slate-200 dark:border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <Car size={20} />
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">RVAS</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Vehicle Analytics</div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-4">
            {groups.map(g => (
              <div key={g}>
                <div className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{g}</div>
                <div className="space-y-0.5">
                  {NAV.filter(n => n.group === g).map(item => (
                    <button
                      key={item.id}
                      onClick={() => setPage(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        page === item.id
                          ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 font-medium shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="p-3 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-indigo-500/10 p-3 text-xs">
              <div className="font-semibold text-blue-700 dark:text-blue-300">Pro Tip</div>
              <div className="text-slate-600 dark:text-slate-400 mt-1">Use Prediction Center to analyze any vehicle in real-time.</div>
            </div>
          </div>
        </aside>

        {mobileOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />}

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Topbar */}
          <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 lg:px-6 gap-3 sticky top-0 z-20">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              <Menu size={20} />
            </button>
            <div className="flex-1 max-w-md relative hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Search vehicles, models, reports..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none"
              />
            </div>
            <div className="flex-1 md:hidden" />
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 relative">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            {user ? (
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold">
                    {user.name[0]}
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-semibold leading-tight">{user.name}</div>
                    <div className="text-[10px] text-slate-500 leading-tight">{user.role}</div>
                  </div>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1 z-30">
                    <button onClick={() => { setPage("admin"); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">Admin Panel</button>
                    <button onClick={() => { onLogout(); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"><LogIn size={14} /> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setPage("login")} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-1.5">
                <LogIn size={14} /> Login
              </button>
            )}
          </header>

          <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">{children}</main>

          <footer className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap justify-between gap-2">
            <div>© 2026 Road Vehicle Analytical System — Final Year Major Project</div>
            <div className="flex gap-3">
              <span>React + Vite + Tailwind</span>
              <span>•</span>
              <span>Python / Scikit-Learn / XGBoost</span>
              <span>•</span>
              <span>PostgreSQL</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-5 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, delta, icon, color = "blue" }: {
  label: string; value: string | number; delta?: string; icon: ReactNode; color?: string;
}) {
  const colors: Record<string, string> = {
    blue: "from-blue-500 to-indigo-600",
    green: "from-emerald-500 to-teal-600",
    orange: "from-orange-500 to-red-600",
    purple: "from-purple-500 to-pink-600",
    cyan: "from-cyan-500 to-blue-600",
    rose: "from-rose-500 to-pink-600",
  };
  return (
    <Card className="p-5 animate-fade-up hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</div>
          <div className="text-3xl font-bold mt-2">{value}</div>
          {delta && <div className="text-xs mt-1 text-emerald-600 dark:text-emerald-400">{delta}</div>}
        </div>
        <div className={`w-11 h-11 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white shadow-md`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}