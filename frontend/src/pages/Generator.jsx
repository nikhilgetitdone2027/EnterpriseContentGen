import React, { useState, useEffect } from "react";
import axios from "axios";
import { Loader2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:3000/api";

const Generator = () => {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("LinkedIn");
  const [tone, setTone] = useState("Professional");
  const [audience, setAudience] = useState("B2B Decision Makers");
  const [enterpriseId, setEnterpriseId] = useState("ent-123");
  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let interval;
    if (isGenerating) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setElapsedTime(0);

    try {
      await axios.post(`${API_BASE}/graph/generate`, {
        enterpriseId,
        topic,
        platform,
        tone,
        audience,
      });
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Failed to generate content. Please check the backend server.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-4">
          Create Compliant Content
        </h1>
        <p className="text-slate-400 text-lg">
          Use AI agents to research, draft, and review your content against
          brand guidelines.
        </p>
      </header>

      <form
        onSubmit={handleGenerate}
        className="bg-slate-800 rounded-3xl p-8 border border-slate-700 shadow-2xl space-y-6"
      >
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Topic or Idea
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            rows={4}
            className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-shadow hover:shadow-inner"
            placeholder="e.g. Announce our new AI-powered platform launch..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="LinkedIn">LinkedIn</option>
              <option value="Twitter">Twitter / X</option>
              <option value="Facebook">Facebook</option>
              <option value="Instagram">Instagram (Captions)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Tone of Voice
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="Professional">Professional & Authoritative</option>
              <option value="Casual">Casual & Friendly</option>
              <option value="Enthusiastic">Enthusiastic & Hype</option>
              <option value="Witty">Witty & Clever</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Target Audience
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. B2B Software Engineers"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Enterprise ID
            </label>
            <input
              type="text"
              value={enterpriseId}
              onChange={(e) => setEnterpriseId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-slate-500 outline-none cursor-not-allowed"
              readOnly
            />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={isGenerating || !topic.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 disabled:hover:bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_25px_rgba(79,70,229,0.6)] transition-all flex items-center justify-center space-x-3 group"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>
                  Agents are processing...{" "}
                  <span className="ml-1 bg-indigo-700 px-2 py-1 rounded-md">
                    {elapsedTime}s
                  </span>
                </span>
              </>
            ) : (
              <>
                <span>Generate Multi-Agent Draft</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Generator;
