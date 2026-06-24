import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, CheckCircle, AlertTriangle, AlertCircle, FileText, Sparkles, HelpCircle } from 'lucide-react';

const Eligibility = () => {
  const { user } = useAuth();

  const [eligibilityList, setEligibilityList] = useState([]);
  const [loading, setLoading] = useState(true);

  // JD Matcher State
  const [jdText, setJdText] = useState('');
  const [jdResult, setJdResult] = useState(null);
  const [matching, setMatching] = useState(false);
  const [jdError, setJdError] = useState('');

  const fetchEligibility = async () => {
    try {
      const res = await axios.get(`/api/students/${user._id}/eligibility`);
      setEligibilityList(res.data);
    } catch (err) {
      console.error('Error fetching eligibility:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEligibility();
  }, [user]);

  const handleJdMatch = async (e) => {
    e.preventDefault();
    setJdError('');
    setJdResult(null);

    if (!jdText.trim()) {
      setJdError('Please paste a job description first.');
      return;
    }

    setMatching(true);

    try {
      const res = await axios.post('/api/jd-match', {
        studentId: user._id,
        jobDescriptionText: jdText
      });
      setJdResult(res.data);
    } catch (err) {
      console.error(err);
      setJdError('Failed to parse and match Job Description.');
    } finally {
      setMatching(false);
    }
  };

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-rose-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Company Matching & JD Analyzer</h1>
        <p className="text-slate-400 text-sm mt-1">
          Check your eligibility against seeded corporate profiles or paste an external job description to audit skill overlap.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns: Company Eligibility Checker */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-brand-light" />
              <span>Campus Recruiter Openings</span>
            </h2>

            <div className="space-y-4">
              {eligibilityList.map(comp => (
                <div 
                  key={comp.companyId} 
                  className={`p-5 rounded-xl border bg-slate-900 bg-opacity-40 transition-all ${
                    comp.eligible 
                      ? 'border-emerald-500 border-opacity-30 shadow-emerald-950/20 shadow-md' 
                      : 'border-darkbg-border border-opacity-25'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <div>
                      <h3 className="text-md font-bold text-slate-100">{comp.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed">{comp.description}</p>
                    </div>

                    <div className="mt-3 sm:mt-0 flex-shrink-0">
                      {comp.eligible ? (
                        <span className="bg-emerald-500 bg-opacity-15 text-emerald-400 border border-emerald-500 border-opacity-30 text-xs font-bold px-3 py-1.5 rounded-full flex items-center space-x-1">
                          <CheckCircle className="w-4 h-4" />
                          <span>ELIGIBLE</span>
                        </span>
                      ) : (
                        <span className="bg-rose-500 bg-opacity-15 text-rose-400 border border-rose-500 border-opacity-30 text-xs font-bold px-3 py-1.5 rounded-full flex items-center space-x-1">
                          <AlertTriangle className="w-4 h-4" />
                          <span>INELIGIBLE</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Criteria limits */}
                  <div className="mt-4 pt-3 border-t border-darkbg-border border-opacity-15 flex flex-wrap gap-4 text-[10px] text-slate-500">
                    <div>Required CGPA: <strong className="text-slate-300">{comp.minCgpa}</strong></div>
                    <div>Eligible Branches: <strong className="text-slate-300">{comp.departments.join(', ')}</strong></div>
                    <div>Skill Match: <strong className="text-brand-light font-bold">{comp.overlapPercent}%</strong></div>
                  </div>

                  {/* Missing Reasons list */}
                  {!comp.eligible && comp.missingCriteria && comp.missingCriteria.length > 0 && (
                    <div className="mt-3 p-3 bg-rose-500 bg-opacity-5 rounded-lg border border-rose-500 border-opacity-15">
                      <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1">Missing Requirements:</span>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {comp.missingCriteria.map((crit, index) => (
                          <li key={index} className="text-[11px] text-rose-300 leading-tight">
                            {crit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Job Description Matcher */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center space-x-2 border-b border-darkbg-border border-opacity-25 pb-3">
              <Sparkles className="w-4.5 h-4.5 text-brand-light" />
              <span>Job Description Matcher</span>
            </h2>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Paste details from any off-campus role. Our rules parse key technical terms and intersect with your skills.
            </p>

            <form onSubmit={handleJdMatch} className="space-y-4">
              {jdError && (
                <div className="bg-rose-500 bg-opacity-20 border border-rose-500 border-opacity-35 text-rose-300 p-2.5 rounded-lg text-xs">
                  {jdError}
                </div>
              )}

              <textarea
                rows="6"
                required
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                className="glass-input w-full font-mono text-[11px]"
                placeholder="Paste the job listing requirements here..."
              ></textarea>

              <button
                type="submit"
                disabled={matching}
                className="w-full bg-[#1C2541] border border-darkbg-border hover:bg-slate-800 text-brand-light px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1 transition-all"
              >
                {matching ? 'Intersecting keywords...' : 'Match Skills Overlap'}
              </button>
            </form>
          </div>

          {/* JD match results */}
          {jdResult && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-bold text-white border-b border-darkbg-border border-opacity-25 pb-2 mb-4">
                JD Overlap Results
              </h3>

              {jdResult.extractedSkills && jdResult.extractedSkills.length > 0 ? (
                <div className="space-y-4">
                  <div className="text-center py-3 bg-[#0B1329] bg-opacity-50 border border-darkbg-border border-opacity-25 rounded-lg">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Simulated Overlap</span>
                    <span className={`text-3xl font-extrabold ${getScoreColorClass(jdResult.overlapPercentage)} block mt-0.5`}>
                      {jdResult.overlapPercentage}%
                    </span>
                  </div>

                  {/* Matched skills */}
                  <div>
                    <span className="text-slate-400 text-xs block mb-1.5 font-semibold">Matched Skills ({jdResult.matchedSkills.length})</span>
                    <div className="flex flex-wrap gap-1">
                      {jdResult.matchedSkills.map(s => (
                        <span key={s.name} className="text-[9px] bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-25 text-emerald-400 font-bold px-2 py-0.5 rounded-full">
                          {s.name} (Lvl {s.level})
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing skills */}
                  <div>
                    <span className="text-slate-400 text-xs block mb-1.5 font-semibold">Missing Skills ({jdResult.missingSkills.length})</span>
                    {jdResult.missingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {jdResult.missingSkills.map(s => (
                          <span key={s} className="text-[9px] bg-rose-500 bg-opacity-10 border border-rose-500 border-opacity-25 text-rose-400 font-bold px-2 py-0.5 rounded-full">
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-bold block">None! You match all requirements.</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 italic text-center py-2">
                  No technical placement skills detected in the text.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Eligibility;
