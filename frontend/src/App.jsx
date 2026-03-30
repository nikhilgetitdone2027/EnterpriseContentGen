import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Database, PenTool, LayoutDashboard } from "lucide-react";
import KnowledgeBase from "./pages/KnowledgeBase";
import Generator from "./pages/Generator";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Router>
      <div className="flex w-full h-screen overflow-hidden">
        <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col pt-8 space-y-2">
          <div className="px-6 mb-8">
            <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              ContentGen AI
            </h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">
              Enterprise Platform
            </p>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            <Link
              to="/"
              className="flex items-center space-x-3 text-slate-300 hover:bg-slate-700 hover:text-white px-4 py-3 rounded-xl transition-all"
            >
              <Database size={18} />
              <span className="font-medium">Knowledge Base</span>
            </Link>
            <Link
              to="/generator"
              className="flex items-center space-x-3 text-slate-300 hover:bg-slate-700 hover:text-white px-4 py-3 rounded-xl transition-all"
            >
              <PenTool size={18} />
              <span className="font-medium">Generator</span>
            </Link>
            <Link
              to="/dashboard"
              className="flex items-center space-x-3 text-slate-300 hover:bg-slate-700 hover:text-white px-4 py-3 rounded-xl transition-all"
            >
              <LayoutDashboard size={18} />
              <span className="font-medium">Dashboard</span>
            </Link>
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto bg-slate-900 p-8">
          <Routes>
            <Route path="/" element={<KnowledgeBase />} />
            <Route path="/generator" element={<Generator />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
