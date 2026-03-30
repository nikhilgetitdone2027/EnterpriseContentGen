import React, { useState } from "react";
import axios from "axios";
import { UploadCloud, CheckCircle, AlertCircle } from "lucide-react";

const API_BASE = "http://localhost:3000/api";

const KnowledgeBase = () => {
  const [file, setFile] = useState(null);
  const [type, setType] = useState("guidelines");
  const [enterpriseId, setEnterpriseId] = useState("ent-123");
  const [status, setStatus] = useState("idle");

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setStatus("uploading");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    formData.append("enterpriseId", enterpriseId);

    try {
      await axios.post(`${API_BASE}/rag/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setStatus("success");
      setTimeout(() => {
        setStatus("idle");
        setFile(null);
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Knowledge Base</h1>
        <p className="text-slate-400">
          Upload PDFs to train the AI on your brand guidelines and compliance
          rules.
        </p>
      </header>

      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Document Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="guidelines">Brand Guidelines</option>
              <option value="compliance">Compliance Rules</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Enterprise ID
            </label>
            <input
              type="text"
              value={enterpriseId}
              onChange={(e) => setEnterpriseId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="border-2 border-dashed border-slate-600 rounded-xl p-12 text-center hover:bg-slate-750 transition-colors mb-8 relative">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <UploadCloud className="w-12 h-12 text-blue-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-white mb-1">
            {file ? file.name : "Click or drag PDF here to upload"}
          </p>
          <p className="text-sm text-slate-400">
            Will be embedded into the vector database
          </p>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || status === "uploading"}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
        >
          {status === "uploading" ? (
            <span className="animate-pulse">Uploading and Embedding...</span>
          ) : (
            <span>Upload Document</span>
          )}
        </button>

        {status === "success" && (
          <div className="mt-4 flex items-center bg-green-900/40 text-green-400 p-4 rounded-lg border border-green-800">
            <CheckCircle className="w-5 h-5 mr-3" />
            Document successfully processed and indexed.
          </div>
        )}

        {status === "error" && (
          <div className="mt-4 flex items-center bg-red-900/40 text-red-400 p-4 rounded-lg border border-red-800">
            <AlertCircle className="w-5 h-5 mr-3" />
            Failed to process document. Please try again.
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeBase;
