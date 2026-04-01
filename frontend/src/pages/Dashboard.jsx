import { useState, useContext, useEffect } from "react";
import { LogOut, History, LayoutDashboard, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";

const COLORS = ["#22c55e", "#facc15", "#ef4444"];

export default function Dashboard() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("manual");
  const [view, setView] = useState("dashboard");
  const [data, setData] = useState({});
  const [csvData, setCsvData] = useState([]);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const { logout } = useContext(AuthContext);

  const fields = [
    "project_name","project_duration","budget_allocated",
    "budget_used","team_size","task_completion_percentage",
    "open_issues","deadline_adherence","resource_utilization"
  ];

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  // KPI
  const total = history.length;
  const highRisk = history.filter(h => h.risk === "High" || h.predicted_risk === "High").length;
  const avgScore = total
    ? history.reduce((sum, h) => sum + (Number(h.score) || 0), 0) / total
    : 0;

  const [aTotal, setATotal] = useState(0);
  const [aHigh, setAHigh] = useState(0);
  const [aAvg, setAAvg] = useState(0);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setATotal(Math.min(i, total));
      setAHigh(Math.min(i, highRisk));
      setAAvg(Math.min(i, avgScore));
      if (i >= Math.max(total, highRisk, avgScore)) clearInterval(interval);
    }, 25);
    return () => clearInterval(interval);
  }, [total, highRisk, avgScore]);

  const manualPie = result ? [
    { name: "Low", value: result.risk === "Low" ? 1 : 0 },
    { name: "Medium", value: result.risk === "Medium" ? 1 : 0 },
    { name: "High", value: result.risk === "High" ? 1 : 0 }
  ] : [];

  const csvPie = [
    { name: "Low", value: csvData.filter(r => r.predicted_risk === "Low").length },
    { name: "Medium", value: csvData.filter(r => r.predicted_risk === "Medium").length },
    { name: "High", value: csvData.filter(r => r.predicted_risk === "High").length }
  ];

  const handlePredict = async () => {
    const payload = Object.fromEntries(fields.map(f => [f, Number(data[f]) || data[f]]));
    const res = await API.post("/predict/predict", payload);

    setResult(res.data);
    setHistory(prev => [{ ...payload, ...res.data }, ...prev]);

    toast.success("Prediction Done 🚀");
  };

  const handleCSVUpload = (e) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const rows = event.target.result.split("\n").map(r => r.split(","));
      const headers = rows[0];

      const formatted = rows.slice(1).map(row => {
        let obj = {};
        headers.forEach((h, i) => obj[h.trim()] = row[i]?.trim());
        return obj;
      });

      setCsvData(formatted);
      toast.success("CSV Uploaded");
    };

    reader.readAsText(e.target.files[0]);
  };

  const handlePredictAll = async () => {
    let updated = [];

    for (let row of csvData) {
      const payload = Object.fromEntries(fields.map(f => [f, Number(row[f]) || row[f]]));
      const res = await API.post("/predict/predict", payload);

      updated.push({
        ...row,
        predicted_risk: res.data.risk,
        score: res.data.score
      });

      setHistory(prev => [{ ...payload, ...res.data }, ...prev]);
    }

    setCsvData(updated);
    toast.success("All Predictions Done 🚀");
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(csvData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buffer]), "results.xlsx");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-gradient-to-b from-indigo-700 to-purple-700 text-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-6">RiskVision</h2>

        <button onClick={() => setView("dashboard")} className="flex gap-2 mb-4 hover:scale-105 transition">
          <LayoutDashboard /> Dashboard
        </button>

        <button onClick={() => setView("history")} className="flex gap-2 hover:scale-105 transition">
          <History /> History
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6">

        {/* HEADER */}
        <div className="flex justify-between mb-6">
          <h1 className="text-3xl font-bold">🚀 AI Risk Dashboard</h1>

          <button
            onClick={() => {
              logout();
              toast.success("Logged out");
              navigate("/");
            }}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            <LogOut />
          </button>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <p>Total Predictions</p>
            <h2 className="text-3xl font-bold text-indigo-600">{aTotal}</h2>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <p>High Risk</p>
            <h2 className="text-3xl text-red-500 font-bold">{aHigh}</h2>
          </div>
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <p>Avg Score</p>
            <h2 className="text-3xl text-green-600 font-bold">{aAvg.toFixed(1)}</h2>
          </div>
        </div>

        {/* MODE */}
        <div className="mb-4">
          <button onClick={() => setMode("manual")} className="mr-3 bg-indigo-500 text-white px-3 py-1 rounded">
            Manual
          </button>
          <button onClick={() => setMode("csv")} className="bg-gray-300 px-3 py-1 rounded">
            CSV
          </button>
        </div>

        {/* MANUAL */}
        {mode === "manual" && (
          <div className="bg-white p-6 rounded-xl shadow">

            <div className="grid grid-cols-3 gap-4">
              {fields.map(f => (
                <input key={f} name={f} onChange={handleChange} placeholder={f} className="border p-2 rounded" />
              ))}
            </div>

            <button onClick={handlePredict} className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded">
              Predict
            </button>

            {/* ✅ RESULT FIX (UI MATCHED) */}
            {result && (
              <div className="mt-6 bg-gray-100 p-4 rounded-lg">
                <h2 className="text-xl font-bold">Result</h2>
                <p><b>Risk:</b> {result.risk}</p>
                <p><b>Score:</b> {result.score}</p>

                <h3 className="mt-3 font-semibold">Recommendations</h3>
                <ul className="list-disc ml-5">
                  {result.recommendations?.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* CHARTS */}
            {result && (
              <div className="grid grid-cols-2 gap-4 mt-6">

                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={[
                    { name: "Completion", value: Number(data.task_completion_percentage) },
                    { name: "Deadline", value: Number(data.deadline_adherence) },
                    { name: "Utilization", value: Number(data.resource_utilization) }
                  ]}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>

                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={manualPie} dataKey="value">
                      {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

              </div>
            )}
          </div>
        )}

        {/* CSV */}
        {mode === "csv" && (
          <div className="bg-white p-6 rounded-xl shadow">

            <input type="file" onChange={handleCSVUpload} />

            <div className="flex gap-3 mt-3">
              <button onClick={handlePredictAll} className="bg-indigo-600 text-white px-3 py-1 rounded">
                Predict All
              </button>
              <button onClick={downloadExcel} className="bg-green-600 text-white px-3 py-1 rounded">
                Download
              </button>
            </div>

            {/* ✅ CSV TABLE FIX (MATCHED UI) */}
            {csvData.length > 0 && (
              <div className="overflow-x-auto mt-4">
                <table className="w-full border text-sm">
                  <thead className="bg-gray-200">
                    <tr>
                      {Object.keys(csvData[0]).map(k => (
                        <th key={k} className="p-2 border">{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvData.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((v, j) => (
                          <td key={j} className="p-2 border">{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* CHARTS */}
            {csvData.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mt-6">

                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={csvData}>
                    <XAxis dataKey="project_name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>

                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={csvPie} dataKey="value">
                      {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

              </div>
            )}

          </div>
        )}

      </div>
      {/* HISTORY VIEW */}
{view === "history" && (
  <div className="bg-white p-6 rounded-xl shadow mt-6">

    <h2 className="text-2xl font-bold mb-4">📜 Prediction History</h2>

    {history.length === 0 ? (
      <p className="text-gray-500">No history yet</p>
    ) : (
      <div className="overflow-x-auto">

        <table className="w-full text-sm border">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2">Project</th>
              <th className="p-2">Risk</th>
              <th className="p-2">Score</th>
              <th className="p-2">Delete</th>
            </tr>
          </thead>

          <tbody>
            {history.map((h, i) => (
              <tr key={i} className="text-center border-t">

                <td className="p-2">{h.project_name}</td>

                <td className={`p-2 font-bold ${
                  h.risk === "High" ? "text-red-500" :
                  h.risk === "Medium" ? "text-yellow-500" :
                  "text-green-500"
                }`}>
                  {h.risk}
                </td>

                <td className="p-2">{h.score}</td>

                <td className="p-2">
                  <button
                    onClick={() =>
                      setHistory(prev => prev.filter((_, idx) => idx !== i))
                    }
                    className="text-red-500 hover:scale-110 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </div>
    )}

  </div>
)}
    </div>
  );
}