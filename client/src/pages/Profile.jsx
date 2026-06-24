import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Award, AlertTriangle, CheckCircle, Github, RefreshCw } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: 'CSE',
    year: '4',
    cgpa: '',
    domainTrack: 'Software/IT',
    githubUsername: ''
  });

  const [githubMetrics, setGithubMetrics] = useState({
    repoCount: 0,
    languages: []
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        department: user.department || 'CSE',
        year: String(user.year || '4'),
        cgpa: String(user.cgpa || ''),
        domainTrack: user.domainTrack || 'Software/IT',
        githubUsername: user.githubUsername || ''
      });

      setGithubMetrics({
        repoCount: user.githubRepoCount || 0,
        languages: user.githubLanguages || []
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cgpaVal = Number(formData.cgpa);
    if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
      setError('CGPA must be a valid number between 0.0 and 10.0');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.put(`/api/students/${user._id}`, {
        ...formData,
        cgpa: cgpaVal,
        year: Number(formData.year)
      });
      
      // Update global context user
      setUser(res.data.profile);
      setSuccess('Profile updated successfully! Placement scores recomputed.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubSync = async () => {
    setError('');
    setSuccess('');

    if (!formData.githubUsername) {
      setError('Please enter a GitHub username first.');
      return;
    }

    setSyncing(true);

    try {
      const res = await axios.post(`/api/students/${user._id}/github-sync`);
      
      setGithubMetrics({
        repoCount: res.data.githubRepoCount,
        languages: res.data.githubLanguages
      });

      // Update cached properties on current user
      setUser({
        ...user,
        githubRepoCount: res.data.githubRepoCount,
        githubLanguages: res.data.githubLanguages
      });

      setSuccess('GitHub account synced successfully! Repositories parsed.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'GitHub synchronization failed. Ensure username is valid.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Student Profile Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Configure your personal, academic, and engineering track properties</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Profile Edit Form */}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Full Name</label>
                  <div className="mt-1 relative">
                    <input
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="glass-input w-full pl-10"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-500" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Email Address</label>
                  <div className="mt-1 relative">
                    <input
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="glass-input w-full pl-10"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-500" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Department / Branch</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="glass-input w-full mt-1 bg-[#1C2541]"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="Mechanical">Mechanical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Year of Study</label>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="glass-input w-full mt-1 bg-[#1C2541]"
                  >
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Academic CGPA (0.00-10.00)</label>
                  <input
                    name="cgpa"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={formData.cgpa}
                    onChange={handleChange}
                    className="glass-input w-full mt-1"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Domain Placement Track</label>
                  <select
                    name="domainTrack"
                    value={formData.domainTrack}
                    onChange={handleChange}
                    className="glass-input w-full mt-1 bg-[#1C2541]"
                  >
                    <option value="Software/IT">Software/IT</option>
                    <option value="Core/Hardware">Core/Hardware</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">GitHub Username</label>
                <div className="mt-1 relative flex space-x-2">
                  <div className="relative flex-grow">
                    <input
                      name="githubUsername"
                      type="text"
                      value={formData.githubUsername}
                      onChange={handleChange}
                      className="glass-input w-full pl-10"
                      placeholder="e.g. arjun-dev-99"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Github className="h-4 w-4 text-slate-500" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGithubSync}
                    disabled={syncing}
                    className="bg-[#1C2541] border border-darkbg-border hover:bg-slate-800 text-brand-light px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-1.5 transition-all"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    <span>Sync</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Links your public repositories to compute coding activity bonus scores.</p>
              </div>

              <div className="pt-4 border-t border-darkbg-border border-opacity-20 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-all shadow-brand-glow"
                >
                  {loading ? 'Saving...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Side: GitHub Sync Summary Info */}
        <div className="space-y-6">
          <div className="bg-[#1C2541] rounded-2xl p-6 border border-darkbg-border border-opacity-35">
            <div className="flex items-center space-x-2 border-b border-darkbg-border border-opacity-25 pb-3 mb-4">
              <Github className="w-5 h-5 text-brand-light" />
              <h2 className="text-md font-bold text-white">GitHub Integration Info</h2>
            </div>
            
            {formData.githubUsername ? (
              <div className="space-y-4">
                <div className="flex justify-between text-xs border-b border-darkbg-border border-opacity-15 pb-2">
                  <span className="text-slate-400">Linked Account</span>
                  <a 
                    href={`https://github.com/${formData.githubUsername}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-light hover:underline font-semibold"
                  >
                    @{formData.githubUsername}
                  </a>
                </div>

                <div className="flex justify-between text-xs border-b border-darkbg-border border-opacity-15 pb-2">
                  <span className="text-slate-400">Total Repositories</span>
                  <span className="text-white font-bold">{githubMetrics.repoCount}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-xs block mb-2">Detected Coding Languages</span>
                  {githubMetrics.languages.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {githubMetrics.languages.map(lang => (
                        <span key={lang} className="text-[10px] bg-slate-900 border border-darkbg-border border-opacity-25 text-brand-light font-bold px-2 py-0.5 rounded-full">
                          {lang}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-500 text-xs italic">No languages detected. Click sync to retrieve.</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                <Github className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-55" />
                <p>Link your GitHub username to parse language statistics and claim coding readiness bonuses.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
