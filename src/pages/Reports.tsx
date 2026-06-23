import { useState } from "react";
import jsPDF from "jspdf";
import { FileText, Download, FileSpreadsheet, FileBarChart, Printer } from "lucide-react";
import { VEHICLES, computeKPIs } from "../data/mockData";
import { Card, PageHeader } from "../components/Layout";
import { CLASSIFICATION_MODELS, REGRESSION_MODELS } from "../lib/ml";

type ReportType = "analytics" | "health" | "model" | "fleet";

export default function Reports() {
  const [generating, setGenerating] = useState<string | null>(null);

  const generatePDF = (type: ReportType) => {
    setGenerating(type);
    setTimeout(() => {
      const doc = new jsPDF();
      const kpis = computeKPIs(VEHICLES);
      doc.setFillColor(59, 130, 246);
      doc.rect(0, 0, 210, 25, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text("Road Vehicle Analytical System", 14, 12);
      doc.setFontSize(10);
      doc.text(`Report: ${type.toUpperCase()}`, 14, 19);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 196, 19, { align: "right" });

      doc.setTextColor(0, 0, 0);
      let y = 35;

      doc.setFontSize(13);
      doc.text("Executive Summary", 14, y); y += 7;
      doc.setFontSize(10);
      doc.text(`Total Vehicles: ${kpis.total}`, 14, y); y += 5;
      doc.text(`Active Vehicles: ${kpis.active}`, 14, y); y += 5;
      doc.text(`High-Risk Vehicles: ${kpis.highRisk}`, 14, y); y += 5;
      doc.text(`Avg Maintenance Cost: $${kpis.avgMaint}`, 14, y); y += 5;
      doc.text(`Avg Fuel Consumption: ${kpis.avgFuel} L/100km`, 14, y); y += 10;

      if (type === "model") {
        doc.setFontSize(13);
        doc.text("Model Performance Summary", 14, y); y += 7;
        doc.setFontSize(10);
        doc.text("Classification Models:", 14, y); y += 5;
        CLASSIFICATION_MODELS.forEach(m => {
          doc.text(`- ${m.model}: Acc=${(m.accuracy*100).toFixed(1)}% F1=${m.f1.toFixed(3)}`, 18, y); y += 5;
        });
        y += 3;
        doc.text("Regression Models:", 14, y); y += 5;
        REGRESSION_MODELS.forEach(m => {
          doc.text(`- ${m.model}: R²=${m.r2.toFixed(3)} RMSE=${m.rmse.toFixed(1)}`, 18, y); y += 5;
        });
      } else if (type === "health") {
        doc.setFontSize(13);
        doc.text("Health Score Distribution", 14, y); y += 7;
        doc.setFontSize(10);
        const cats = ["Excellent", "Good", "Average", "Poor", "Critical"];
        cats.forEach(c => {
          const count = VEHICLES.filter(v => {
            const s = v.healthScore;
            const cat = s >= 85 ? "Excellent" : s >= 70 ? "Good" : s >= 55 ? "Average" : s >= 35 ? "Poor" : "Critical";
            return cat === c;
          }).length;
          doc.text(`${c}: ${count} vehicles`, 18, y); y += 5;
        });
      } else {
        doc.setFontSize(13);
        doc.text("Top Critical Vehicles", 14, y); y += 7;
        doc.setFontSize(10);
        VEHICLES.sort((a,b) => a.healthScore - b.healthScore).slice(0, 10).forEach(v => {
          doc.text(`${v.id} | ${v.vehicleType} | Score: ${v.healthScore} | Risk: ${v.accidentRisk}`, 18, y); y += 5;
          if (y > 270) { doc.addPage(); y = 20; }
        });
      }

      doc.save(`RVAS_${type}_report_${Date.now()}.pdf`);
      setGenerating(null);
    }, 600);
  };

  const reports: { id: ReportType; title: string; desc: string; icon: React.ReactNode; color: string }[] = [
    { id: "analytics", title: "Analytics Report", desc: "Comprehensive fleet analytics with KPIs, trends, and distributions across all vehicle categories.", icon: <FileBarChart size={22} />, color: "from-blue-500 to-indigo-600" },
    { id: "health", title: "Vehicle Health Report", desc: "Detailed health scores, category breakdowns, and critical vehicle alerts.", icon: <FileText size={22} />, color: "from-emerald-500 to-teal-600" },
    { id: "model", title: "Model Performance Report", desc: "Comparison of all ML models with accuracy, F1, RMSE, R² and SHAP analysis.", icon: <FileBarChart size={22} />, color: "from-purple-500 to-pink-600" },
    { id: "fleet", title: "Fleet Operations Report", desc: "Top critical vehicles, maintenance schedules, and risk analysis.", icon: <FileSpreadsheet size={22} />, color: "from-orange-500 to-red-600" },
  ];

  return (
    <div>
      <PageHeader title="Reports Center" subtitle="Generate and download comprehensive PDF reports for stakeholders" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {reports.map(r => (
          <Card key={r.id} className="p-5 animate-fade-up hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center text-white shrink-0`}>{r.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">{r.title}</h3>
                <p className="text-xs text-slate-500 mb-3">{r.desc}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => generatePDF(r.id)}
                    disabled={generating === r.id}
                    className="px-3 py-1.5 text-xs rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {generating === r.id ? (
                      <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
                    ) : (
                      <><Download size={12} /> Download PDF</>
                    )}
                  </button>
                  <button onClick={() => window.print()} className="px-3 py-1.5 text-xs rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center gap-1.5">
                    <Printer size={12} /> Print
                  </button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5 animate-fade-up">
        <h3 className="font-semibold mb-3">Recent Reports</h3>
        <div className="space-y-2">
          {[
            { name: "Monthly_Fleet_Analysis.pdf", date: "2 hours ago", size: "1.2 MB" },
            { name: "Q4_Model_Performance.pdf", date: "1 day ago", size: "856 KB" },
            { name: "Critical_Vehicles_Alert.pdf", date: "3 days ago", size: "412 KB" },
            { name: "Health_Index_Summary.pdf", date: "1 week ago", size: "1.8 MB" },
          ].map((r, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400"><FileText size={16} /></div>
                <div>
                  <div className="text-sm font-medium">{r.name}</div>
                  <div className="text-xs text-slate-500">{r.date} • {r.size}</div>
                </div>
              </div>
              <button className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"><Download size={14} /></button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}