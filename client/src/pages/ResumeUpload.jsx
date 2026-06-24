import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FileText, Upload, CheckCircle, AlertTriangle, AlertCircle, FileCheck2, Lightbulb } from 'lucide-react';

const ResumeUpload = () => {
  const { user } = useAuth();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Analyzed Resume State
  const [resumeData, setResumeData] = useState(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await axios.get(`/api/students/${user._id}/resume`);
        setResumeData(res.data);
      } catch (err) {
        // 404 is fine (no resume uploaded yet)
        if (err.response?.status !== 404) {
          console.error('Error fetching resume details:', err);
        }
      }
    };

    fetchResume();
  }, [user]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
      setFile(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await axios.post(`/api/students/${user._id}/resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResumeData(res.data.resume);
      setSuccess('Resume analyzed successfully! Placement Readiness Score updated.');
      setFile(null);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error processing the PDF resume file.');
    } finally {
      setLoading(false);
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white font-sans tracking-wide">Resume Analyzer</h1>
        <p className="text-slate-400 text-sm mt-1">Upload your PDF resume to run a deterministic parser scan and review applicant tracking indicators.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upload Form */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-4">Upload PDF</h2>
            
            <form onSubmit={handleUpload} className="space-y-4">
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

              <div className="border-2 border-dashed border-darkbg-border border-opacity-35 hover:border-brand rounded-xl p-8 text-center cursor-pointer transition-all bg-[#0B1329] bg-opacity-40">
                <input
                  type="file"
                  id="resume-file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="resume-file" className="cursor-pointer block">
                  <Upload className="w-10 h-10 text-slate-500 mx-auto mb-4 hover:text-brand transition-all" />
                  <span className="text-sm font-semibold text-slate-300 block">
                    {file ? file.name : 'Choose PDF file'}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">Only PDF formats supported (max 5MB)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !file}
                className="w-full bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center space-x-1.5 transition-all shadow-brand-glow disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                    <span>Analyzing text...</span>
                  </div>
                ) : (
                  <>
                    <FileCheck2 className="w-4 h-4" />
                    <span>Run Analysis Scan</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Analysis Output */}
        <div className="lg:col-span-2 space-y-6">
          {resumeData ? (
            <div className="space-y-6">
              {/* Score summary panel */}
              <div className="glass-card p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Resume Score</h2>
                  <p className="text-slate-400 text-xs mt-1">Evaluated by our deterministic rule scoring model</p>
                  <span className="text-[10px] text-slate-500 block mt-4">
                    Last analyzed: {new Date(resumeData.uploadedAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-center bg-slate-900 bg-opacity-40 p-4 rounded-xl border border-darkbg-border border-opacity-25 w-28 flex-shrink-0">
                  <span className={`text-4xl font-extrabold ${getScoreColorClass(resumeData.score)}`}>
                    {resumeData.score}
                  </span>
                  <span className="text-[9px] text-slate-400 block uppercase tracking-wider mt-1">Out of 100</span>
                </div>
              </div>

              {/* Sub Scores bar list */}
              {resumeData.sectionScores && (
                <div className="glass-card p-6">
                  <h2 className="text-lg font-bold text-white mb-4">Structural Evaluation</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { name: 'Sections Detection', val: resumeData.sectionScores.sections, max: 30 },
                      { name: 'Word Count Length', val: resumeData.sectionScores.length, max: 10 },
                      { name: 'Quantifiable Metrics', val: resumeData.sectionScores.quantifiable, max: 15 },
                      { name: 'Skill Overlap Matches', val: resumeData.sectionScores.skillsOverlap, max: 15 },
                      { name: 'Contact Validity info', val: resumeData.sectionScores.contact, max: 10 },
                      { name: 'ATS Safety Checks', val: resumeData.sectionScores.atsFlags, max: 10 },
                      { name: 'Bulletpoint formatting', val: resumeData.sectionScores.bullets, max: 10 }
                    ].map(item => (
                      <div key={item.name} className="bg-slate-900 bg-opacity-45 p-3 rounded-lg border border-darkbg-border border-opacity-15">
                        <div className="flex justify-between text-xs mb-1.5 font-medium text-slate-300">
                          <span>{item.name}</span>
                          <span className="font-bold text-brand-light">{item.val} / {item.max}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-brand-light h-full" 
                            style={{ width: `${(item.val / item.max) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions items */}
              <div className="glass-card p-6">
                <div className="flex items-center space-x-1.5 mb-4 text-brand-light">
                  <Lightbulb className="w-5 h-5" />
                  <h2 className="text-lg font-bold text-white">Actionable Suggestions</h2>
                </div>
                {resumeData.suggestions && resumeData.suggestions.length > 0 ? (
                  <ul className="space-y-3">
                    {resumeData.suggestions.map((sug, index) => (
                      <li key={index} className="flex items-start space-x-2 text-xs text-slate-300 border-l-2 border-brand border-opacity-50 pl-3 py-0.5">
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4" />
                    <span>Your resume meets all our checklist standards! Perfect score.</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card p-8 text-center text-slate-500 py-16 flex flex-col justify-center items-center">
              <FileText className="w-16 h-16 text-slate-700 mb-4 opacity-40" />
              <h3 className="text-lg font-bold text-slate-400 mb-1">No Resume Uploaded Yet</h3>
              <p className="text-xs max-w-sm">Upload a PDF resume to view scores, section parsing results, and actionable recruitment tips.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;
