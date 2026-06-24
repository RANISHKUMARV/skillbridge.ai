import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { Award, Plus, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

const SkillsManager = () => {
  const { user } = useAuth();

  const [skills, setSkills] = useState([]); // current user skills from backend
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // New Skill addition states
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('3');

  // Client Master Skills list matched to backend rules
  const masterSkillsList = [
    // Software
    { name: 'Data Structures & Algorithms', domainTrack: 'Software/IT' },
    { name: 'Web Development (React/Node)', domainTrack: 'Software/IT' },
    { name: 'Database Management (SQL/NoSQL)', domainTrack: 'Software/IT' },
    { name: 'Python Programming', domainTrack: 'Software/IT' },
    { name: 'Java/C++ Programming', domainTrack: 'Software/IT' },
    { name: 'System Design', domainTrack: 'Software/IT' },
    { name: 'Cloud Computing (AWS/GCP)', domainTrack: 'Software/IT' },
    { name: 'Machine Learning', domainTrack: 'Software/IT' },
    { name: 'Git & Version Control', domainTrack: 'Software/IT' },
    // Hardware
    { name: 'VLSI Design', domainTrack: 'Core/Hardware' },
    { name: 'Embedded Systems & Microcontrollers', domainTrack: 'Core/Hardware' },
    { name: 'Verilog/VHDL', domainTrack: 'Core/Hardware' },
    { name: 'Digital Electronics', domainTrack: 'Core/Hardware' },
    { name: 'Internet of Things (IoT)', domainTrack: 'Core/Hardware' },
    { name: 'MATLAB & Simulink', domainTrack: 'Core/Hardware' },
    { name: 'CAD & SolidWorks', domainTrack: 'Core/Hardware' },
    { name: 'Thermodynamics & Heat Transfer', domainTrack: 'Core/Hardware' },
    { name: 'Robotics & Automation', domainTrack: 'Core/Hardware' }
  ];

  // Filter master list based on student's active domainTrack
  const filteredMasterSkills = masterSkillsList.filter(s => s.domainTrack === user.domainTrack);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await axios.get(`/api/students/${user._id}`);
        setSkills(res.data.skills || []);
        
        // Auto select first option from filtered master list
        if (filteredMasterSkills.length > 0) {
          setSelectedSkill(filteredMasterSkills[0].name);
        }
      } catch (err) {
        console.error('Error loading skills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, [user]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Check duplicate
    const exists = skills.some(s => s.name === selectedSkill);
    if (exists) {
      setError(`"${selectedSkill}" is already in your skills list.`);
      return;
    }

    const updatedSkills = [...skills, { name: selectedSkill, level: Number(selectedLevel) }];
    
    try {
      const res = await axios.post(`/api/students/${user._id}/skills`, {
        skills: updatedSkills
      });
      setSkills(res.data.skills);
      setSuccess(`Added ${selectedSkill} successfully!`);
    } catch (err) {
      console.error(err);
      setError('Failed to add skill.');
    }
  };

  const handleDeleteSkill = async (skillName) => {
    setError('');
    setSuccess('');

    const updatedSkills = skills.filter(s => s.name !== skillName);

    try {
      const res = await axios.post(`/api/students/${user._id}/skills`, {
        skills: updatedSkills
      });
      setSkills(res.data.skills);
      setSuccess(`Removed ${skillName} successfully!`);
    } catch (err) {
      console.error(err);
      setError('Failed to delete skill.');
    }
  };

  // Format data for Recharts Radar (needs subject/A/fullmark schema)
  // If there are no skills, we put dummy data to keep radar chart clean
  const radarData = skills.length > 0 
    ? skills.map(s => ({ subject: s.name, value: s.level, fullMark: 5 }))
    : filteredMasterSkills.slice(0, 5).map(s => ({ subject: s.name, value: 0, fullMark: 5 }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Skills Matrix</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your self-rated skills for the <span className="text-brand-light font-semibold">{user.domainTrack}</span> placement track
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form Column */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-4">Add Technical Skill</h2>
            <form onSubmit={handleAddSkill} className="space-y-4">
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
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Select Skill</label>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="glass-input w-full mt-1 bg-[#1C2541]"
                >
                  {filteredMasterSkills.map(s => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Self Rating Level (1-5)</label>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="glass-input w-full mt-1 bg-[#1C2541]"
                >
                  <option value="1">1 - Beginner / Foundational</option>
                  <option value="2">2 - Elementary Knowledge</option>
                  <option value="3">3 - Intermediate / Comfortable</option>
                  <option value="4">4 - Advanced Competency</option>
                  <option value="5">5 - Expert / Domain Leader</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center space-x-1.5 transition-all shadow-brand-glow"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Profile</span>
              </button>
            </form>
          </div>

          {/* Current Skills List */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-4">My Skills List ({skills.length})</h2>
            {skills.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No skills registered yet. Select and add from above.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {skills.map(s => (
                  <div key={s.name} className="flex justify-between items-center bg-[#0B1329] bg-opacity-40 p-2.5 rounded-lg border border-darkbg-border border-opacity-15">
                    <div>
                      <div className="text-xs font-bold text-slate-100">{s.name}</div>
                      <div className="text-[10px] text-slate-400">Level {s.level} / 5</div>
                    </div>
                    <button
                      onClick={() => handleDeleteSkill(s.name)}
                      className="text-rose-400 hover:text-rose-600 hover:bg-rose-500 hover:bg-opacity-10 p-1.5 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Radar Column */}
        <div className="lg:col-span-2 glass-card p-6 flex flex-col items-center justify-center min-h-[400px]">
          <h2 className="text-lg font-bold text-white mb-6 align-self-start">Skill Strengths Map</h2>
          
          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(58, 80, 107, 0.4)" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={10} />
                <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} stroke="rgba(58, 80, 107, 0.6)" />
                <Radar name="Level" dataKey="value" stroke="#2DD4BF" fill="#0D9488" fillOpacity={0.5} />
                <Tooltip contentStyle={{ backgroundColor: '#1C2541', borderColor: 'rgba(58,80,107,0.5)', color: '#fff' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillsManager;
