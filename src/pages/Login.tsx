import { useState } from "react";
import { Car, Mail, Lock, User as UserIcon, Shield } from "lucide-react";

export default function Login({ onLogin }: { onLogin: (u: { name: string; role: string }) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("sarah@rvas.io");
  const [password, setPassword] = useState("demo1234");
  const [name, setName] = useState("");
  const [role, setRole] = useState("User");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "register") {
      if (!name || !email || !password) { setError("All fields required"); return; }
      onLogin({ name, role });
    } else {
      if (!email || !password) { setError("Email and password required"); return; }
      // Demo: admin@sarah@rvas.io with any password gives admin
      const isAdmin = email.toLowerCase().includes("sarah") || role === "Admin";
      onLogin({ name: email.split("@")[0].replace(/\W/g, " ").replace(/\b\w/g, c => c.toUpperCase()), role: isAdmin ? "Admin" : "User" });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
      <div className="w-full max-w-4xl grid lg:grid-cols-2 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden animate-fade-up">
        {/* Left side */}
        <div className="hidden lg:flex flex-col justify-between p-8 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center"><Car size={22} /></div>
              <div>
                <div className="font-bold">RVAS</div>
                <div className="text-xs opacity-80">Vehicle Analytics</div>
              </div>
            </div>
            <h2 className="text-3xl font-bold leading-tight mb-3">Intelligent Fleet<br />Analytics Platform</h2>
            <p className="text-sm opacity-90 mb-6">Powered by Machine Learning, Real-time Dashboards, and Predictive Maintenance.</p>
            <div className="space-y-3">
              {[
                "7+ ML algorithms compared automatically",
                "Real-time risk prediction & SHAP explainability",
                "Custom Vehicle Health Index (0-100)",
                "PDF report generation & data drift detection",
              ].map(f => (
                <div key={f} className="flex items-center gap-2 text-sm">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><Shield size={12} /></div>
                  {f}
                </div>
              ))}
            </div>
          </div>
          <div className="relative text-xs opacity-75">© 2026 RVAS — Final Year Major Project</div>
        </div>

        {/* Right side */}
        <div className="p-8 lg:p-10">
          <div className="flex gap-2 mb-6 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button onClick={() => setMode("login")} className={`flex-1 py-2 text-sm font-medium rounded-md transition ${mode === "login" ? "bg-white dark:bg-slate-900 shadow text-blue-600" : "text-slate-500"}`}>Login</button>
            <button onClick={() => setMode("register")} className={`flex-1 py-2 text-sm font-medium rounded-md transition ${mode === "register" ? "bg-white dark:bg-slate-900 shadow text-blue-600" : "text-slate-500"}`}>Register</button>
          </div>

          <h3 className="text-2xl font-bold mb-1">{mode === "login" ? "Welcome back" : "Create account"}</h3>
          <p className="text-sm text-slate-500 mb-6">{mode === "login" ? "Sign in to access your analytics dashboard" : "Join the RVAS platform today"}</p>

          <form onSubmit={submit} className="space-y-3">
            {mode === "register" && (
              <div className="relative">
                <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm" />
              </div>
            )}
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm" />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm" />
            </div>
            {mode === "register" && (
              <select value={role} onChange={e => setRole(e.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 outline-none text-sm">
                <option>User</option><option>Analyst</option><option>Admin</option>
              </select>
            )}
            {error && <div className="text-xs text-red-500">{error}</div>}
            <button type="submit" className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold pulse-glow">
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-5 p-3 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-xs text-blue-700 dark:text-blue-300">
            <b>Demo:</b> Use <code>sarah@rvas.io</code> for Admin access, any other email for User.
          </div>
        </div>
      </div>
    </div>
  );
}