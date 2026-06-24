import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, CheckCircle, AlertTriangle, AlertCircle, HelpCircle, MessageSquare } from 'lucide-react';

const CommunicationTest = () => {
  const { user } = useAuth();

  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Result state
  const [result, setResult] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await axios.get('/api/communication/questions');
        setPrompts(res.data);
        if (res.data.length > 0) {
          setSelectedPrompt(res.data[0]);
        }
      } catch (err) {
        console.error('Error fetching prompts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrompts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setResult(null);

    const wordCount = answerText.trim().split(/\s+/).filter(w => w.length > 0).length;
    if (wordCount === 0) {
      setError('Please provide a text answer first.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post('/api/communication/submit', {
        question: selectedPrompt,
        answerText
      });
      setResult(res.data.answer);
      setSuccess('Communication response evaluated successfully! Placement Readiness Score updated.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error evaluating communication response.');
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getScoreBgClass = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const wordCount = answerText.trim().split(/\s+/).filter(w => w.length > 0).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">HR Communication Scorer</h1>
        <p className="text-slate-400 text-sm mt-1">Draft elevator pitch answers to HR prompts. Our heuristics evaluate word counts, filler words, metrics, and sentence flow.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Input form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-500 bg-opacity-20 border border-rose-500 border-opacity-35 text-rose-300 px-4 py-3 rounded-lg flex items-center space-x-2 text-sm">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="bg-emerald-500 bg-opacity-20 border border-emerald-500 border-opacity-35 text-emerald-300 px-4 py-3 rounded-lg flex items-center space-x-2 text-sm">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select Interview Prompt</label>
                <select
                  value={selectedPrompt}
                  onChange={(e) => {
                    setSelectedPrompt(e.target.value);
                    setAnswerText('');
                    setResult(null);
                    setSuccess('');
                    setError('');
                  }}
                  className="glass-input w-full bg-[#1C2541]"
                >
                  {prompts.map((p, index) => (
                    <option key={index} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Your Draft Response</label>
                  <span className={`text-[10px] font-bold ${wordCount >= 50 && wordCount <= 150 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {wordCount} / 150 Words (Ideal: 50-150)
                  </span>
                </div>
                <textarea
                  rows="6"
                  required
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="glass-input w-full font-mono text-sm leading-relaxed"
                  placeholder="e.g. I am a final year student specialized in..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center space-x-1.5 transition-all shadow-brand-glow"
              >
                {submitting ? 'Evaluating text analytics...' : 'Evaluate Draft Response'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Feedback Panel */}
        <div>
          {result ? (
            <div className="space-y-6">
              {/* Score Panel */}
              <div className="bg-[#1C2541] border border-darkbg-border border-opacity-35 rounded-2xl p-6 text-center">
                <span className="text-slate-400 text-xs uppercase tracking-widest block">Response Rating</span>
                <span className={`text-5xl font-extrabold ${getScoreColorClass(result.score)} block mt-1`}>
                  {result.score}%
                </span>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-4">
                  <div 
                    className={`h-full ${getScoreBgClass(result.score)}`} 
                    style={{ width: `${result.score}%` }}
                  ></div>
                </div>
              </div>

              {/* Feedbacks list */}
              <div className="glass-card p-6">
                <div className="flex items-center space-x-1.5 border-b border-darkbg-border border-opacity-20 pb-3 mb-4 text-brand-light">
                  <MessageSquare className="w-5 h-5" />
                  <h3 className="text-md font-bold text-white">Linguistic Feedback</h3>
                </div>

                <div className="space-y-3">
                  {result.feedback && result.feedback.length > 0 ? (
                    result.feedback.map((fb, index) => (
                      <div key={index} className="flex items-start space-x-2 text-xs text-slate-300">
                        {fb.includes('Excellent') || fb.includes('perfect') ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        )}
                        <span>{fb}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No feedback comments generated.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#1C2541] rounded-2xl p-6 border border-darkbg-border border-opacity-35 text-slate-500 text-center py-12 flex flex-col justify-center items-center">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-3 opacity-40" />
              <h3 className="text-sm font-bold text-slate-400 mb-1">No Evaluation Report</h3>
              <p className="text-[11px] max-w-xs leading-relaxed">Choose an interview prompt, draft your elevator pitch, and click submit to trigger spelling checks and speech filler metrics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommunicationTest;
