import { useEffect, useState } from "react";
import { Layout, type Page } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import EDA from "./pages/EDA";
import Prediction from "./pages/Prediction";
import Health from "./pages/Health";
import Recommendations from "./pages/Recommendations";
import Reports from "./pages/Reports";
import ModelComparison from "./pages/ModelComparison";
import Admin from "./pages/Admin";
import Login from "./pages/Login";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("rvas-theme") === "dark" ||
      (!localStorage.getItem("rvas-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    localStorage.setItem("rvas-theme", dark ? "dark" : "light");
  }, [dark]);

  // Pages that don't need the sidebar chrome
  if (page === "login") {
    return <Login onLogin={(u) => { setUser(u); setPage("dashboard"); }} />;
  }

  return (
    <Layout
      page={page}
      setPage={setPage}
      dark={dark}
      setDark={setDark}
      user={user}
      onLogout={() => { setUser(null); setPage("login"); }}
    >
      {page === "dashboard" && <Dashboard />}
      {page === "eda" && <EDA />}
      {page === "prediction" && <Prediction />}
      {page === "health" && <Health />}
      {page === "recommendation" && <Recommendations />}
      {page === "reports" && <Reports />}
      {page === "model-comparison" && <ModelComparison />}
      {page === "admin" && <Admin user={user} />}
    </Layout>
  );
}