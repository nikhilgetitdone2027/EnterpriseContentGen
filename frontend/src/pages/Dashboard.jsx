import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, Check, X, ClipboardCheck } from 'lucide-react';

const API_BASE = 'http://localhost:3000/api';

const Dashboard = () => {
  const [drafts, setDrafts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState({});
  const enterpriseId = 'ent-123';

  const fetchDrafts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/graph/history/${enterpriseId}`);
      setDrafts(res.data.drafts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, []);

  const handleReview = async (draftId, status) => {
    try {
      await axios.post(`${API_BASE}/graph/draft/${draftId}/review`, {
        status,
        feedback: feedback[draftId] || ''
      });
      // Refresh list
      fetchDrafts();
    } catch(err) {
       console.error(err);
       alert('Failed to send review');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-indigo-400 font-medium space-x-2">
        <Loader2 className="animate-spin" />
        <span>Loading History...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <header className="mb-10 flex justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Review Dashboard</h1>
          <p className="text-slate-400">Review pending AI generated content drafts.</p>
        </div>
        <button 
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-4 rounded-lg flex items-center space-x-2" 
          onClick={fetchDrafts}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          <span>Refresh</span>
        </button>
      </header>

      <div className="space-y-6">
        {drafts.length === 0 ? (
          <div className="text-center bg-slate-800 rounded-2xl py-20 border border-slate-700">
             <ClipboardCheck className="w-16 h-16 mx-auto text-slate-500 mb-4 opacity-50" />
             <p className="text-xl font-semibold text-slate-300">No Drafts Found</p>
             <p className="text-slate-500">Go to Generator to create your first content draft.</p>
          </div>
        ) : (
          drafts.map((draft) => (
            <div key={draft.id} className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl relative overflow-hidden group hover:border-slate-600 transition-colors">
              <div className="absolute top-0 right-0 p-4">
                 {/* FIX: Removed the backslash before the dollar sign below */}
                 <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    draft.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                    draft.status === 'REJECTED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                 }`}>
                    {draft.status ? draft.status.replace(/_/g, ' ') : 'PENDING'}
                 </span>
              </div>
              
              <div className="flex flex-col space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-700">
                    <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Platform</p>
                        <p className="text-indigo-400 font-medium">{draft.platform}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Topic</p>
                        <p className="text-slate-300 truncate" title={draft.topic}>{draft.topic}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tone</p>
                        <p className="text-slate-300">{draft.tone}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target</p>
                        <p className="text-slate-300">{draft.audience}</p>
                    </div>
                </div>

                <div className="bg-slate-900 rounded-xl p-6 min-h-[120px] shadow-inner font-mono text-sm leading-relaxed whitespace-pre-wrap border border-slate-700/50">
                    {draft.content}
                </div>
                
                {draft.status === 'PENDING_HUMAN_REVIEW' && (
                  <div className="bg-slate-800 pt-4 w-full flex flex-col sm:flex-row gap-4 items-center">
                    <textarea 
                        value={feedback[draft.id] || ''}
                        onChange={(e) => setFeedback({...feedback, [draft.id]: e.target.value})}
                        placeholder="Provide feedback here to refine if rejecting..."
                        className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm h-12 min-h-12 resize-none"
                    ></textarea>
                    
                    <div className="flex gap-3">
                        <button 
                            onClick={() => handleReview(draft.id, 'APPROVED')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-lg font-medium flex items-center gap-2 shadow-lg transition-all"
                        >
                            <Check className="w-5 h-5"/> Approve
                        </button>
                        <button 
                            onClick={() => handleReview(draft.id, 'REJECTED')}
                            className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-3 rounded-lg font-medium flex items-center gap-2 shadow-lg transition-all"
                        >
                            <X className="w-5 h-5"/> Reject & Reprompt
                        </button>
                    </div>
                  </div>
                )}
                
                {draft.feedback && draft.status !== 'PENDING_HUMAN_REVIEW' && (
                    <div className="mt-4 p-4 rounded-lg bg-slate-900/50 border-l-4 border-slate-500 text-slate-400 italic text-sm">
                        <span className="font-semibold text-slate-300 mr-2">Your Feedback:</span>{draft.feedback}
                    </div>
                )}

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;