import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, Plus, Trash2, Edit2, CheckCircle, AlertTriangle } from 'lucide-react';

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [minCgpa, setMinCgpa] = useState('7.0');
  const [description, setDescription] = useState('');
  const [eligibleDepts, setEligibleDepts] = useState({ CSE: true, ECE: true, Mechanical: true });
  
  // Dynamic Skill Requirements list
  const [reqSkills, setReqSkills] = useState([]);
  const [skillNameInput, setSkillNameInput] = useState('Data Structures & Algorithms');
  const [skillLevelInput, setSkillLevelInput] = useState('3');

  const masterSkillNames = [
    'Data Structures & Algorithms',
    'Web Development (React/Node)',
    'Database Management (SQL/NoSQL)',
    'Python Programming',
    'Java/C++ Programming',
    'System Design',
    'Cloud Computing (AWS/GCP)',
    'Machine Learning',
    'Git & Version Control',
    'VLSI Design',
    'Embedded Systems & Microcontrollers',
    'Verilog/VHDL',
    'Digital Electronics',
    'Internet of Things (IoT)',
    'MATLAB & Simulink',
    'CAD & SolidWorks',
    'Thermodynamics & Heat Transfer',
    'Robotics & Automation'
  ];

  const fetchCompanies = async () => {
    try {
      const res = await axios.get('/api/companies');
      setCompanies(res.data);
    } catch (err) {
      console.error('Error fetching companies list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAddReqSkill = () => {
    if (reqSkills.some(s => s.name === skillNameInput)) {
      alert('Skill requirement already listed. Select a different skill.');
      return;
    }
    setReqSkills([...reqSkills, { name: skillNameInput, minLevel: Number(skillLevelInput) }]);
  };

  const handleRemoveReqSkill = (sName) => {
    setReqSkills(reqSkills.filter(s => s.name !== sName));
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setMinCgpa('7.0');
    setDescription('');
    setEligibleDepts({ CSE: true, ECE: true, Mechanical: true });
    setReqSkills([]);
    setSuccess('');
    setError('');
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const departments = Object.keys(eligibleDepts).filter(k => eligibleDepts[k]);
    if (departments.length === 0) {
      setError('Please select at least one eligible department.');
      return;
    }

    const payload = {
      name,
      minCgpa: Number(minCgpa),
      description,
      departments,
      requiredSkills: reqSkills
    };

    try {
      if (editingId) {
        // Edit Mode
        const res = await axios.put(`/api/companies/${editingId}`, payload);
        setSuccess(`Successfully updated corporate listing for "${res.data.name}".`);
      } else {
        // Create Mode
        const res = await axios.post('/api/companies', payload);
        setSuccess(`Successfully registered corporate listing for "${res.data.name}".`);
      }
      resetForm();
      fetchCompanies();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error saving company listing.');
    }
  };

  const handleEditClick = (comp) => {
    setEditingId(comp._id);
    setName(comp.name);
    setMinCgpa(String(comp.minCgpa));
    setDescription(comp.description);
    
    // Set checkboxes
    const depts = { CSE: false, ECE: false, Mechanical: false };
    comp.departments.forEach(d => {
      depts[d] = true;
    });
    setEligibleDepts(depts);

    setReqSkills(comp.requiredSkills || []);
  };

  const handleDeleteClick = async (id, compName) => {
    if (!window.confirm(`Are you sure you want to delete corporate listing for "${compName}"?`)) {
      return;
    }

    try {
      await axios.delete(`/api/companies/${id}`);
      setSuccess(`Deleted corporate listing for "${compName}" successfully.`);
      fetchCompanies();
    } catch (err) {
      console.error(err);
      setError('Failed to delete company.');
    }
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
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Recruiters & Criteria Manager</h1>
        <p className="text-slate-400 text-sm mt-1">Configure company profiles, set target CGPAs, and add required technical skills.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Manage Companies listing */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-brand-light" />
              <span>Campus Recruiter Profiles ({companies.length})</span>
            </h2>

            <div className="space-y-4">
              {companies.map(comp => (
                <div key={comp._id} className="p-4 bg-slate-900 bg-opacity-40 border border-darkbg-border border-opacity-25 rounded-xl flex justify-between items-start">
                  <div className="space-y-2 pr-4">
                    <div>
                      <h3 className="text-md font-bold text-slate-100">{comp.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">{comp.description}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-[10px] text-slate-500 pt-2">
                      <div>Required CGPA: <strong className="text-slate-300">{comp.minCgpa}</strong></div>
                      <div>Branches: <strong className="text-slate-300">{comp.departments.join(', ')}</strong></div>
                    </div>

                    {comp.requiredSkills && comp.requiredSkills.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1">
                        {comp.requiredSkills.map(s => (
                          <span key={s.name} className="text-[9px] bg-[#1C2541] border border-darkbg-border border-opacity-20 text-brand-light font-semibold px-2 py-0.5 rounded-full">
                            {s.name} (Lvl {s.minLevel})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2 flex-shrink-0">
                    <button
                      onClick={() => handleEditClick(comp)}
                      className="text-brand-light hover:text-white hover:bg-slate-800 p-2 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(comp._id, comp.name)}
                      className="text-rose-400 hover:text-rose-600 hover:bg-rose-500 hover:bg-opacity-10 p-2 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Create / Edit Form */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-4">
              {editingId ? 'Edit Recruiter Criteria' : 'Register Recruiter Profile'}
            </h2>

            <form onSubmit={handleSaveCompany} className="space-y-4">
              {error && (
                <div className="bg-rose-500 bg-opacity-20 border border-rose-500 border-opacity-35 text-rose-300 p-2.5 rounded-lg text-xs">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-emerald-500 bg-opacity-20 border border-emerald-500 border-opacity-35 text-emerald-300 p-2.5 rounded-lg text-xs">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Company Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full mt-1"
                  placeholder="e.g. Google"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Min CGPA Required</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(e.target.value)}
                    className="glass-input w-full mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Eligible Departments</label>
                <div className="flex space-x-4 text-xs text-slate-300">
                  {['CSE', 'ECE', 'Mechanical'].map(dept => (
                    <label key={dept} className="flex items-center space-x-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={eligibleDepts[dept]}
                        onChange={(e) => setEligibleDepts({ ...eligibleDepts, [dept]: e.target.checked })}
                        className="accent-brand rounded"
                      />
                      <span>{dept}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Description</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="glass-input w-full mt-1 text-xs"
                  placeholder="Details regarding placements, role descriptions..."
                ></textarea>
              </div>

              {/* Dynamic Skills Editor */}
              <div className="border-t border-darkbg-border border-opacity-25 pt-4">
                <span className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Required Skills</span>
                
                {/* Addition UI */}
                <div className="grid grid-cols-3 gap-2 items-end mb-3">
                  <div className="col-span-2">
                    <select
                      value={skillNameInput}
                      onChange={(e) => setSkillNameInput(e.target.value)}
                      className="glass-input w-full bg-[#1C2541] text-[10px]"
                    >
                      {masterSkillNames.map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      value={skillLevelInput}
                      onChange={(e) => setSkillLevelInput(e.target.value)}
                      className="glass-input w-full bg-[#1C2541] text-[10px]"
                    >
                      {[1, 2, 3, 4, 5].map(l => (
                        <option key={l} value={l}>Level {l}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={handleAddReqSkill}
                  className="w-full bg-[#1C2541] border border-darkbg-border text-brand-light py-1.5 rounded-lg text-xs font-bold transition-all mb-4 hover:bg-slate-800"
                >
                  Add Required Skill
                </button>

                {/* Sublist of requirements */}
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {reqSkills.map(s => (
                    <div key={s.name} className="flex justify-between items-center bg-slate-900 bg-opacity-45 p-1.5 rounded border border-darkbg-border border-opacity-15 text-[10px]">
                      <span className="text-slate-300 font-semibold">{s.name} (Lvl {s.minLevel})</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveReqSkill(s.name)}
                        className="text-rose-400 hover:text-rose-600 font-bold px-1"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-darkbg-border border-opacity-25 flex space-x-2">
                <button
                  type="submit"
                  className="flex-grow bg-brand hover:bg-brand-dark text-white py-2.5 rounded-lg text-xs font-bold transition-all shadow-brand-glow"
                >
                  {editingId ? 'Update Listing' : 'Save Recruiter'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-slate-800 border border-darkbg-border hover:bg-slate-700 text-slate-300 py-2.5 px-4 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCompanies;
