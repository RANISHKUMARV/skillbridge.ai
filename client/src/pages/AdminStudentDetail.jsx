import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { ChevronLeft, Award, FileText, Briefcase, GraduationCap, Github, User, CheckCircle, AlertTriangle } from 'lucide-react';

const AdminStudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [scores, setScores] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const studentRes = await axios.get(`/api/students/${id}`);
        setStudent(studentRes.data);

        const scoreRes = await axios.get(`/api/students/${id}/score`);
        setScores(scoreRes.data);
      } catch (err) {
        console.error('Error fetching student details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [id]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center">
        <p className="text-rose-400">Student not found.</p>
        <button onClick={() => navigate('/admin/dashboard')} className="mt-4 bg-brand px-4 py-2 rounded">
          Back to Hub
        </button>
      </div>
    );
  }

  const { profile, skills, projects, certifications, resume } = student;

  // Format data for Recharts Radar
  const radarData = skills && skills.length > 0 
    ? skills.map(s => ({ subject: s.name, value: s.level, fullMark: 5 }))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header back navigation */}
      <div>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="flex items-center space-x-1 text-xs text-brand-light hover:underline mb-4 font-semibold"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to TPO Directory</span>
        </button>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-white">{profile.name}</h1>
            <p className="text-slate-400 text-sm mt-1">{profile.department} Branch • Year {profile.year} • CGPA {profile.cgpa.toFixed(2)}</p>
          </div>
          
          {scores && (
            <div className="mt-4 sm:mt-0 bg-slate-900 bg-opacity-45 p-4 rounded-xl border border-darkbg-border border-opacity-35 text-center min-w-32">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Readiness Score</span>
              <span className={`text-3xl font-extrabold ${getScoreColorClass(scores.total)} block mt-0.5`}>
                {scores.total}%
              </span>
              <span className="text-[9px] text-slate-400 block mt-1">{scores.readinessLabel}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Score Breakdown & Skills Radar */}
        <div className="lg:col-span-2 space-y-8">
          {/* Sub Scores list */}
          {scores && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-white mb-6">Component Subscores</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: 'Technical Skills (35%)', val: scores.breakdown.technical },
                  { name: 'Resume Quality (20%)', val: scores.breakdown.resume },
                  { name: 'Academic Projects (15%)', val: scores.breakdown.projects },
                  { name: 'Communication Depth (10%)', val: scores.breakdown.communication },
                  { name: 'Coding Profile (10%)', val: scores.breakdown.coding },
                  { name: 'Aptitude Assessment (10%)', val: scores.breakdown.aptitude }
                ].map(item => (
                  <div key={item.name} className="bg-[#0B1329] bg-opacity-45 p-3 rounded-lg border border-darkbg-border border-opacity-15">
                    <div className="flex justify-between text-xs mb-1.5 font-medium text-slate-300">
                      <span>{item.name}</span>
                      <span className={`font-bold ${getScoreColorClass(item.val)}`}>{item.val}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div className={`h-full ${getScoreBgClass(item.val)}`} style={{ width: `${item.val}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects & Certifications */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-6">Projects & Certifications</h2>
            
            <div className="space-y-6">
              {projects && projects.length > 0 ? (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Seeded Projects ({projects.length})</h3>
                  <div className="space-y-4">
                    {projects.map(p => (
                      <div key={p._id} className="p-4 bg-slate-900 bg-opacity-45 border border-darkbg-border border-opacity-15 rounded-xl">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-bold text-slate-200">{p.title}</h4>
                          {p.link && (
                            <a href={p.link} target="_blank" rel="noreferrer" className="text-xs text-brand-light hover:underline font-semibold">
                              Open Source
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.description}</p>
                        <div className="flex flex-wrap gap-1 mt-3">
                          {p.techStack.map(tech => (
                            <span key={tech} className="text-[9px] bg-[#1C2541] text-brand-light font-bold px-2 py-0.5 rounded-full border border-darkbg-border border-opacity-25">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic py-2">No projects uploaded.</div>
              )}

              {certifications && certifications.length > 0 && (
                <div className="border-t border-darkbg-border border-opacity-15 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Seeded Certifications ({certifications.length})</h3>
                  <div className="flex flex-wrap gap-2">
                    {certifications.map(c => (
                      <div key={c._id} className="px-3 py-2 bg-slate-900 bg-opacity-45 border border-darkbg-border border-opacity-15 rounded-lg text-xs font-medium text-slate-300">
                        <strong>{c.name}</strong> • {c.issuer}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Skill radar chart & Resume Analysis */}
        <div className="space-y-8">
          {/* Radar chart */}
          {radarData.length > 0 ? (
            <div className="glass-card p-6 flex flex-col items-center">
              <h3 className="text-sm font-bold text-white mb-4 align-self-start">Technical radar profile</h3>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="rgba(58, 80, 107, 0.3)" />
                    <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} stroke="rgba(58, 80, 107, 0.4)" />
                    <Radar name="Level" dataKey="value" stroke="#2DD4BF" fill="#0D9488" fillOpacity={0.5} />
                    <Tooltip contentStyle={{ backgroundColor: '#1C2541', borderColor: 'rgba(58,80,107,0.5)', color: '#fff' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="glass-card p-6 text-center text-xs text-slate-500 italic py-10">
              No skills details to show on Radar.
            </div>
          )}

          {/* Resume scan summary */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center space-x-1.5">
              <FileText className="w-4.5 h-4.5 text-brand-light" />
              <span>Resume Scan Reports</span>
            </h3>
            
            {resume ? (
              <div className="space-y-4">
                <div className="flex justify-between text-xs items-center bg-slate-900 bg-opacity-40 p-2.5 rounded border border-darkbg-border border-opacity-15">
                  <span className="text-slate-400">Score Rating</span>
                  <span className={`font-extrabold text-sm ${getScoreColorClass(resume.score)}`}>{resume.score}%</span>
                </div>

                <div>
                  <span className="text-slate-400 text-xs block mb-2 font-semibold">TPO Recommendations:</span>
                  <ul className="space-y-1.5">
                    {resume.suggestions.slice(0, 3).map((sug, i) => (
                      <li key={i} className="text-[11px] text-slate-300 leading-tight border-l border-brand pl-2">
                        {sug}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500 italic">
                Resume PDF not uploaded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStudentDetail;
