import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Award, ShieldCheck, Briefcase, ChevronRight, HelpCircle, Sliders, AlertTriangle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null); // stores scores: total, breakdown, readinessLabel, githubBonus
  const [companies, setCompanies] = useState([]); // stores eligibility lists
  
  // What-If Simulator state
  const [simCGPA, setSimCGPA] = useState(8.0);
  const [simTech, setSimTech] = useState(50);
  const [simResume, setSimResume] = useState(50);
  const [simProjects, setSimProjects] = useState(50);
  const [simComm, setSimComm] = useState(50);
  const [simCoding, setSimCoding] = useState(50);
  const [simApty, setSimApty] = useState(50);

  const [simTotal, setSimTotal] = useState(0);
  const [simLabel, setSimLabel] = useState('Needs Improvement');
  const [simEligibleCompanies, setSimEligibleCompanies] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const scoreRes = await axios.get(`/api/students/${user._id}/score`);
        setData(scoreRes.data);
        
        // Set initial simulator values from database
        const bd = scoreRes.data.breakdown;
        setSimCGPA(user.cgpa || 8.0);
        setSimTech(bd.technical || 0);
        setSimResume(bd.resume || 0);
        setSimProjects(bd.projects || 0);
        setSimComm(bd.communication || 0);
        setSimCoding(bd.coding || 0);
        setSimApty(bd.aptitude || 0);

        // Fetch company eligibility
        const eligRes = await axios.get(`/api/students/${user._id}/eligibility`);
        setCompanies(eligRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Recalculate What-If Simulator score on slider change
  useEffect(() => {
    if (!data) return;

    // Formula: 0.35 * Tech + 0.20 * Resume + 0.15 * Projects + 0.10 * Comm + 0.10 * Coding + 0.10 * Apty
    const total = Math.round(
      simTech * 0.35 +
      simResume * 0.20 +
      simProjects * 0.15 +
      simComm * 0.10 +
      simCoding * 0.10 +
      simApty * 0.10
    );

    setSimTotal(total);

    // Readiness Label bands
    let label = 'Needs Improvement';
    if (total >= 80) {
      label = 'Ready for Product Companies';
    } else if (total >= 60) {
      label = 'Ready for Service Companies';
    }
    setSimLabel(label);

    // Update simulated eligibility
    // We simulate eligibility by scaling the student's current skills
    const ratio = data.breakdown.technical > 0 ? simTech / data.breakdown.technical : simTech / 100;

    const simulatedElig = companies.map(company => {
      const missingCriteria = [];

      // Check CGPA
      if (simCGPA < company.minCgpa) {
        missingCriteria.push(`CGPA is too low (Requires: ${company.minCgpa}, Simulated: ${simCGPA})`);
      }

      // Check Department Match
      const depMatch = company.departments.some(
        d => d.toLowerCase() === user.department.toLowerCase()
      );
      if (!depMatch) {
        missingCriteria.push(`Department is not eligible (Requires: [${company.departments.join(', ')}], Current: ${user.department})`);
      }

      // Check Skill Overlap by scaling
      if (company.requiredSkills && company.requiredSkills.length > 0) {
        let metCount = 0;
        company.requiredSkills.forEach(reqSkill => {
          // Check if user currently has this skill
          // (In a real app we'd fetch actual skill levels, here we simulate matching levels)
          // We assume student has a random/moderate chance if simTech is higher
          // For safety: if simulated tech is high, we assume they pass requirements
          const simulatedUserLevel = Math.min(5, Math.max(1, Math.round(3 * ratio)));
          if (simulatedUserLevel >= reqSkill.minLevel) {
            metCount++;
          }
        });
        const overlapPercent = Math.round((metCount / company.requiredSkills.length) * 100);
        if (overlapPercent < 70) {
          missingCriteria.push(`Skill match is insufficient (${overlapPercent}% simulated overlap; need >= 70%)`);
        }
      }

      return {
        ...company,
        eligible: missingCriteria.length === 0,
        missingCriteria
      };
    });

    setSimEligibleCompanies(simulatedElig);
  }, [simCGPA, simTech, simResume, simProjects, simComm, simCoding, simApty, data, companies]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  // Color mappings for scores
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

  const getScoreBorderClass = (score) => {
    if (score >= 80) return 'border-emerald-500 border-opacity-35';
    if (score >= 60) return 'border-amber-500 border-opacity-35';
    return 'border-rose-500 border-opacity-35';
  };

  // Recharts Donut data for primary score
  const chartData = [
    { name: 'Readiness', value: data.total },
    { name: 'Remaining', value: 100 - data.total }
  ];
  const COLORS = ['#0D9488', '#1C2541'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="glass-card p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Welcome back, {user.name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Analyzing placement readiness for <span className="text-brand-light font-semibold">{user.department}</span>, Year {user.year} (CGPA: {user.cgpa})
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-3 bg-brand-glow border border-brand border-opacity-30 rounded-xl px-4 py-2">
          <ShieldCheck className="w-5 h-5 text-brand-light" />
          <div>
            <div className="text-xs text-slate-400 font-medium">Domain Track</div>
            <div className="text-sm font-bold text-white">{user.domainTrack}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Score Gauge & Breakdown */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Score & Gauge */}
          <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-between">
            <div className="flex-grow text-center md:text-left mb-6 md:mb-0">
              <h2 className="text-xl font-bold text-slate-200">Placement Readiness Score</h2>
              <p className="text-slate-400 text-xs mt-1">Weighted composite based on skill metrics</p>
              
              <div className="mt-6">
                <span className="text-sm text-slate-400 block mb-1">Status Band</span>
                <span className={`text-lg font-bold px-3 py-1 rounded bg-slate-800 border ${getScoreBorderClass(data.total)} ${getScoreColorClass(data.total)}`}>
                  {data.readinessLabel}
                </span>
              </div>
            </div>

            {/* Circular Gauge */}
            <div className="w-48 h-48 relative flex items-center justify-center flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={75}
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={0}
                    dataKey="value"
                  >
                    <Cell fill={getScoreBgClass(data.total) === 'bg-emerald-500' ? '#10B981' : getScoreBgClass(data.total) === 'bg-amber-500' ? '#F59E0B' : '#EF4444'} />
                    <Cell fill="#1C2541" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold text-white">{data.total}%</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">Score</span>
              </div>
            </div>
          </div>

          {/* Detailed Component Breakdown */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-6">Component Breakdown</h2>
            <div className="space-y-4">
              {[
                { name: 'Technical Skills', weight: '35%', score: data.breakdown.technical },
                { name: 'Resume Quality', weight: '20%', score: data.breakdown.resume },
                { name: 'Academic Projects', weight: '15%', score: data.breakdown.projects },
                { name: 'Communication Depth', weight: '10%', score: data.breakdown.communication },
                { name: 'Coding Profile', weight: '10%', score: data.breakdown.coding },
                { name: 'Aptitude Assessment', weight: '10%', score: data.breakdown.aptitude }
              ].map(comp => (
                <div key={comp.name} className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-darkbg-border border-opacity-15 pb-3">
                  <div className="mb-2 sm:mb-0">
                    <span className="text-sm font-semibold text-slate-200">{comp.name}</span>
                    <span className="text-[10px] text-slate-500 ml-2 font-medium">Weight: {comp.weight}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className={`h-full ${getScoreBgClass(comp.score)}`} style={{ width: `${comp.score}%` }}></div>
                    </div>
                    <span className={`text-sm font-bold w-12 text-right ${getScoreColorClass(comp.score)}`}>
                      {comp.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {data.githubBonus > 0 && (
              <div className="mt-4 bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-25 rounded-lg p-3 text-xs text-emerald-400 flex items-center space-x-2">
                <Award className="w-4 h-4" />
                <span>Verified via GitHub: Recieved <strong>+{data.githubBonus}</strong> bonus points applied to Technical/Coding scores.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Simulator & Quick Stats */}
        <div className="space-y-8">
          {/* Quick Info */}
          <div className="bg-[#1C2541] rounded-2xl p-6 border border-darkbg-border border-opacity-35">
            <h2 className="text-lg font-bold text-white mb-4">Current Eligibility</h2>
            <div className="space-y-3">
              {companies.slice(0, 3).map(comp => (
                <div key={comp.companyId} className="flex items-center justify-between p-2 rounded bg-[#0B1329] bg-opacity-50 text-xs">
                  <span className="font-medium text-slate-300">{comp.name}</span>
                  {comp.eligible ? (
                    <span className="text-emerald-400 font-semibold flex items-center space-x-1">
                      <span>Eligible</span>
                    </span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Ineligible</span>
                  )}
                </div>
              ))}
              <button 
                onClick={() => navigate('/eligibility')}
                className="w-full text-center text-xs text-brand-light font-bold hover:underline pt-2 flex items-center justify-center space-x-1"
              >
                <span>View All 8+ Companies</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Standout feature - What-If Simulator Panel */}
      <div className="glass-card p-6 mt-8">
        <div className="flex items-center space-x-2 mb-6 border-b border-darkbg-border border-opacity-25 pb-4">
          <Sliders className="w-5 h-5 text-brand-light" />
          <h2 className="text-xl font-bold text-white">What-If Placement Simulator</h2>
          <span className="text-xs bg-brand text-white px-2 py-0.5 rounded ml-2 uppercase font-bold">Standout Feature</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sliders Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Simulated CGPA</span>
                <span className="text-brand-light font-bold">{simCGPA.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.05"
                value={simCGPA}
                onChange={(e) => setSimCGPA(parseFloat(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Technical Skills (35%)</span>
                <span className="text-brand-light font-bold">{simTech}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simTech}
                onChange={(e) => setSimTech(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Resume Quality (20%)</span>
                <span className="text-brand-light font-bold">{simResume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simResume}
                onChange={(e) => setSimResume(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Academic Projects (15%)</span>
                <span className="text-brand-light font-bold">{simProjects}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simProjects}
                onChange={(e) => setSimProjects(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Communication Depth (10%)</span>
                <span className="text-brand-light font-bold">{simComm}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simComm}
                onChange={(e) => setSimComm(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Coding Score (10%)</span>
                <span className="text-brand-light font-bold">{simCoding}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simCoding}
                onChange={(e) => setSimCoding(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span className="font-semibold">Aptitude Score (10%)</span>
                <span className="text-brand-light font-bold">{simApty}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={simApty}
                onChange={(e) => setSimApty(parseInt(e.target.value))}
                className="w-full accent-brand bg-slate-800 rounded-lg appearance-none h-2"
              />
            </div>
          </div>

          {/* Live Simulator Results */}
          <div className="bg-[#0B1329] bg-opacity-70 p-6 rounded-xl border border-darkbg-border border-opacity-25 flex flex-col justify-between">
            <div className="text-center pb-4 border-b border-darkbg-border border-opacity-20 mb-4">
              <span className="text-xs text-slate-400 uppercase tracking-widest block">Simulated Score</span>
              <span className={`text-5xl font-extrabold ${getScoreColorClass(simTotal)} block mt-1`}>{simTotal}%</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded bg-slate-900 border ${getScoreBorderClass(simTotal)} ${getScoreColorClass(simTotal)} inline-block mt-3`}>
                {simLabel}
              </span>
            </div>

            {/* Simulated Eligibility list */}
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Simulated Company Matching</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {simEligibleCompanies.map(comp => (
                  <div key={comp.companyId || comp.name} className="flex flex-col p-2 rounded bg-slate-900 border border-darkbg-border border-opacity-15 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-300">{comp.name}</span>
                      {comp.eligible ? (
                        <span className="text-emerald-400 font-bold uppercase text-[9px]">Eligible ✅</span>
                      ) : (
                        <span className="text-rose-400 font-bold uppercase text-[9px]">Ineligible ❌</span>
                      )}
                    </div>
                    {comp.missingCriteria.length > 0 && (
                      <div className="mt-1 text-[10px] text-rose-300 leading-tight">
                        {comp.missingCriteria.slice(0, 1).map(c => `• ${c}`)}
                        {comp.missingCriteria.length > 1 && ` (+${comp.missingCriteria.length - 1} more)`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
