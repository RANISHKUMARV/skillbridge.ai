import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { BarChart3, TrendingUp, HelpCircle } from 'lucide-react';

const ProgressHistory = () => {
  const { user } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubScores, setShowSubScores] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`/api/students/${user._id}/score-history`);
        setHistory(res.data);
      } catch (err) {
        console.error('Error fetching score history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  // Format history for Recharts
  const chartData = history.map(item => {
    const d = new Date(item.date);
    const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return {
      date: dateStr,
      'Readiness Score': item.total,
      Technical: item.breakdown?.technical || 0,
      Resume: item.breakdown?.resume || 0,
      Projects: item.breakdown?.projects || 0,
      Communication: item.breakdown?.communication || 0,
      Coding: item.breakdown?.coding || 0,
      Aptitude: item.breakdown?.aptitude || 0
    };
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Progress Tracking</h1>
          <p className="text-slate-400 text-sm mt-1">Monitor placement readiness improvements across assessments and revisions</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <button
            onClick={() => setShowSubScores(!showSubScores)}
            className="bg-[#1C2541] border border-darkbg-border hover:bg-slate-800 text-brand-light px-4 py-2 rounded-lg text-sm font-semibold transition-all"
          >
            {showSubScores ? 'Show Overall Score Only' : 'Show Section Breakdown'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Main Line Chart Card */}
        <div className="glass-card p-6 min-h-[450px] flex flex-col justify-between">
          <div className="flex items-center space-x-2 mb-6 text-brand-light">
            <TrendingUp className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Performance Log over Semester</h2>
          </div>

          {chartData.length > 0 ? (
            <div className="w-full h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(58, 80, 107, 0.25)" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#1C2541', borderColor: 'rgba(58,80,107,0.5)', color: '#fff' }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#CBD5E1' }} />
                  
                  {/* Primary Overall Score Line */}
                  <Line 
                    type="monotone" 
                    dataKey="Readiness Score" 
                    stroke="#2DD4BF" 
                    strokeWidth={3} 
                    activeDot={{ r: 8 }} 
                  />

                  {/* Subscore Lines toggled on demand */}
                  {showSubScores && (
                    <>
                      <Line type="monotone" dataKey="Technical" stroke="#3B82F6" strokeWidth={1.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Resume" stroke="#F59E0B" strokeWidth={1.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Projects" stroke="#10B981" strokeWidth={1.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Communication" stroke="#EC4899" strokeWidth={1.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Coding" stroke="#8B5CF6" strokeWidth={1.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Aptitude" stroke="#EF4444" strokeWidth={1.5} dot={{ r: 3 }} />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-20 text-slate-500 flex flex-col justify-center items-center flex-grow">
              <BarChart3 className="w-16 h-16 text-slate-700 mb-3 opacity-40" />
              <h3 className="text-sm font-bold text-slate-400">No score history records</h3>
              <p className="text-xs max-w-sm">Complete quizzes, profile updates, or upload resumes to trigger score logs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressHistory;
