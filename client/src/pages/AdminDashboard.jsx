import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Layers, Download, Search, AlertTriangle, Eye, ShieldAlert, Award, FileSpreadsheet } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    averageScore: 0,
    scoreDistribution: [],
    departmentAverages: []
  });
  
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterBand, setFilterBand] = useState('');

  const fetchStats = async () => {
    try {
      const statsRes = await axios.get('/api/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching admin statistics:', err);
    }
  };

  const fetchStudents = async () => {
    try {
      let url = '/api/admin/students?';
      if (filterDept) url += `department=${filterDept}&`;
      if (filterYear) url += `year=${filterYear}&`;
      if (filterBand) url += `readinessBand=${filterBand}&`;

      const studRes = await axios.get(url);
      setStudents(studRes.data);
    } catch (err) {
      console.error('Error fetching student table:', err);
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchStudents()]);
      setLoading(false);
    };

    loadDashboard();
  }, [filterDept, filterYear, filterBand]);

  const handleExportCSV = () => {
    window.open('/api/admin/export', '_blank');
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

  const getBandLabelColor = (band) => {
    if (band.toLowerCase().includes('product')) return 'text-emerald-400 bg-emerald-500 bg-opacity-10 border border-emerald-500 border-opacity-20';
    if (band.toLowerCase().includes('service')) return 'text-amber-400 bg-amber-500 bg-opacity-10 border border-amber-500 border-opacity-20';
    return 'text-rose-400 bg-rose-500 bg-opacity-10 border border-rose-500 border-opacity-20';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Training & Placement Hub (TPO)</h1>
          <p className="text-slate-400 text-sm mt-1">Review student readiness score aggregates, manage recruiters, and download CSV data sheets.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="mt-4 sm:mt-0 bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center space-x-1.5 transition-all shadow-brand-glow"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Cohort CSV</span>
        </button>
      </div>

      {/* Primary Statistics cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-6 flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Cohort Headcount</span>
          <span className="text-4xl font-extrabold text-white mt-2 block">{stats.totalStudents}</span>
          <span className="text-[10px] text-slate-500 block mt-4">Total registered engineering students</span>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Cohort Score Average</span>
          <span className="text-4xl font-extrabold text-brand-light mt-2 block">{stats.averageScore}%</span>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-4">
            <div className="bg-brand h-full" style={{ width: `${stats.averageScore}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-6">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block mb-3">Branch Averages</span>
          <div className="space-y-2">
            {stats.departmentAverages.map(dept => (
              <div key={dept.department} className="flex justify-between text-xs items-center">
                <span className="text-slate-300 font-semibold">{dept.department} ({dept.count} stud)</span>
                <span className="text-white font-bold">{dept.average}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-8">
        <div className="glass-card p-6 min-h-[350px]">
          <h2 className="text-lg font-bold text-white mb-6">Score Distribution Histogram</h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.scoreDistribution} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(58, 80, 107, 0.25)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1C2541', borderColor: 'rgba(58,80,107,0.5)', color: '#fff' }} />
                <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filtering student list table */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-darkbg-border border-opacity-20 pb-4 mb-6">
          <h2 className="text-xl font-bold text-white mb-4 sm:mb-0">Student Directory</h2>
          
          {/* Controls list */}
          <div className="flex flex-wrap gap-3">
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="glass-input bg-[#1C2541] text-xs font-semibold py-1.5"
            >
              <option value="">All Branches</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="Mechanical">Mechanical</option>
            </select>

            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="glass-input bg-[#1C2541] text-xs font-semibold py-1.5"
            >
              <option value="">All Years</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>

            <select
              value={filterBand}
              onChange={(e) => setFilterBand(e.target.value)}
              className="glass-input bg-[#1C2541] text-xs font-semibold py-1.5"
            >
              <option value="">All Readiness Bands</option>
              <option value="Ready for Product Companies">Ready for Product</option>
              <option value="Ready for Service Companies">Ready for Service</option>
              <option value="Needs Improvement">Needs Improvement</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        {students.length === 0 ? (
          <div className="text-center py-12 text-slate-500 italic text-sm">
            No student matches the active selection filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-darkbg-border divide-opacity-35 text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-darkbg-border border-opacity-25 pb-3">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Branch</th>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4 text-center">CGPA</th>
                  <th className="py-3 px-4 text-center">Readiness Score</th>
                  <th className="py-3 px-4">Bands Status</th>
                  <th className="py-3 px-4 text-center">Inspection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkbg-border divide-opacity-15">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-800 hover:bg-opacity-25 transition-all">
                    <td className="py-3.5 px-4 font-semibold text-slate-100">{student.name}</td>
                    <td className="py-3.5 px-4 text-slate-400">{student.email}</td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">{student.department}</td>
                    <td className="py-3.5 px-4 text-slate-300">Year {student.year}</td>
                    <td className="py-3.5 px-4 text-center text-slate-100 font-bold">{student.cgpa.toFixed(2)}</td>
                    <td className={`py-3.5 px-4 text-center font-extrabold text-sm ${getScoreColorClass(student.totalScore)}`}>
                      {student.totalScore}%
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getBandLabelColor(student.readinessBand)}`}>
                        {student.readinessBand}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => navigate(`/admin/students/${student._id}`)}
                        className="text-brand-light hover:text-white hover:bg-[#1C2541] p-1.5 rounded transition-all inline-flex items-center space-x-1"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
