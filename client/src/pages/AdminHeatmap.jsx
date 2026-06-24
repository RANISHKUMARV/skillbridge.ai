import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart2, ShieldAlert, Award, Grid, Info } from 'lucide-react';

const AdminHeatmap = () => {
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHeatmap = async () => {
    try {
      const res = await axios.get('/api/admin/heatmap');
      setHeatmap(res.data);
    } catch (err) {
      console.error('Error fetching heatmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeatmap();
  }, []);

  const getHeatmapColorClass = (val) => {
    if (val === 0) return 'bg-slate-900 bg-opacity-40 border-slate-800 text-slate-500';
    if (val < 2.0) return 'bg-rose-500 bg-opacity-15 border-rose-500 border-opacity-30 text-rose-300';
    if (val <= 3.5) return 'bg-amber-500 bg-opacity-15 border-amber-500 border-opacity-30 text-amber-300';
    return 'bg-emerald-500 bg-opacity-15 border-emerald-500 border-opacity-30 text-emerald-300 font-bold';
  };

  const categories = ['DSA/Coding', 'Software/Web', 'System/Cloud', 'Hardware/VLSI', 'Mechanical/CAD'];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-white">Skill Gap Heatmap</h1>
        <p className="text-slate-400 text-sm mt-1">Review department-wise average self-rated competency levels across core engineering disciplines.</p>
      </div>

      {/* Info card explanations */}
      <div className="bg-[#1C2541] rounded-2xl p-4 border border-darkbg-border border-opacity-35 text-xs text-slate-300 flex items-start space-x-2.5 max-w-2xl">
        <Info className="w-5 h-5 text-brand-light flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <p className="font-semibold text-white mb-1">How to read this gap analysis:</p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li>Scores range from <strong className="text-white">1.0 to 5.0</strong> based on students' self-rated profile declarations.</li>
            <li><span className="text-rose-400 font-bold">Red cells (&lt; 2.0)</span> indicate critical curriculum gaps or missing competencies.</li>
            <li><span className="text-amber-400 font-bold">Yellow cells (2.0 - 3.5)</span> indicate foundational skills; students need intermediate practice.</li>
            <li><span className="text-emerald-400 font-bold">Green cells (&gt; 3.5)</span> represent cohort strengths ready for recruitment.</li>
          </ul>
        </div>
      </div>

      {/* Heatmap Matrix Grid Card */}
      <div className="glass-card p-6 overflow-x-auto">
        <div className="flex items-center space-x-2 mb-6 text-brand-light">
          <Grid className="w-5 h-5" />
          <h2 className="text-lg font-bold text-white">Branch Competency Matrix</h2>
        </div>

        {heatmap.length === 0 ? (
          <div className="text-center py-12 text-slate-500 italic text-sm">
            No student skill data available to compute heatmap.
          </div>
        ) : (
          <div className="min-w-[600px] border border-darkbg-border border-opacity-20 rounded-xl overflow-hidden shadow-2xl">
            {/* Table headers */}
            <div className="grid grid-cols-6 bg-[#0B1329] border-b border-darkbg-border border-opacity-35 text-center text-xs font-bold text-slate-400 uppercase py-3.5 px-4 tracking-wider">
              <div className="text-left font-extrabold text-slate-200">Department</div>
              {categories.map(cat => (
                <div key={cat}>{cat}</div>
              ))}
            </div>

            {/* Matrix rows */}
            <div className="divide-y divide-darkbg-border divide-opacity-15">
              {heatmap.map(row => (
                <div key={row.department} className="grid grid-cols-6 items-center text-center text-xs py-3 px-4 bg-slate-900 bg-opacity-40">
                  <div className="text-left font-bold text-slate-100">{row.department} Branch</div>
                  {categories.map(cat => {
                    const score = row[cat] || 0;
                    return (
                      <div key={cat} className="px-2">
                        <div className={`py-3 rounded-lg border text-center font-semibold text-sm transition-all ${getHeatmapColorClass(score)}`}>
                          {score > 0 ? score.toFixed(2) : '-'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHeatmap;
