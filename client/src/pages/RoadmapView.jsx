import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Link as LinkIcon, Compass, Sparkles, CheckSquare, Calendar } from 'lucide-react';

const RoadmapView = () => {
  const { user } = useAuth();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const res = await axios.get(`/api/students/${user._id}/roadmap`);
        setRoadmap(res.data);
      } catch (err) {
        console.error('Error fetching learning roadmap:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1329] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Placement Learning Roadmap</h1>
          <p className="text-slate-400 text-sm mt-1">
            Weekly personalized improvement targets generated from your weakest score components.
          </p>
        </div>
        <div className="bg-brand-glow text-brand-light border border-brand border-opacity-35 px-4 py-2 rounded-xl flex items-center space-x-1.5 flex-shrink-0">
          <Compass className="w-5 h-5 text-brand-light animate-spin" style={{ animationDuration: '8s' }} />
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Duration</div>
            <div className="text-xs font-bold text-white">4-Week Program</div>
          </div>
        </div>
      </div>

      {roadmap && roadmap.weeks && roadmap.weeks.length > 0 ? (
        <div className="relative border-l border-darkbg-border border-opacity-30 ml-4 pl-6 md:pl-10 space-y-12">
          {roadmap.weeks.map(week => (
            <div key={week.weekNumber} className="relative">
              {/* Timeline bubble bullet marker */}
              <div className="absolute -left-[35px] md:-left-[51px] top-1.5 w-6 h-6 rounded-full bg-slate-900 border-2 border-brand flex items-center justify-center text-[10px] font-bold text-brand-light font-sans shadow-brand-glow shadow">
                {week.weekNumber}
              </div>

              {/* Card wrapper */}
              <div className="glass-card p-6">
                <div className="flex items-center space-x-2 border-b border-darkbg-border border-opacity-20 pb-3 mb-4">
                  <Calendar className="w-5 h-5 text-brand-light" />
                  <h2 className="text-lg font-bold text-white">Week {week.weekNumber}: Core Practice Tasks</h2>
                </div>

                <div className="space-y-4">
                  {week.tasks.map((task, tIndex) => (
                    <div key={tIndex} className="p-4 bg-slate-900 bg-opacity-45 border border-darkbg-border border-opacity-15 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div className="space-y-1 pr-4">
                        <h3 className="text-sm font-semibold text-slate-200">{task.title}</h3>
                        <p className="text-[10px] text-slate-500">Resource Provider: <strong className="text-slate-400">{task.resourceName}</strong></p>
                      </div>

                      <div className="mt-3 sm:mt-0 flex-shrink-0">
                        <a
                          href={task.resourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-[#1C2541] border border-darkbg-border border-opacity-65 hover:bg-slate-800 text-brand-light hover:text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all"
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          <span>Visit Resource</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-8 text-center text-slate-500 py-16">
          <Sparkles className="w-12 h-12 text-slate-700 mx-auto mb-3 opacity-40" />
          <h3 className="text-lg font-bold text-slate-400 mb-1">Learning Plan Not Generated</h3>
          <p className="text-xs">Add skills or complete aptitude testing to discover score weaknesses and trigger roadmaps.</p>
        </div>
      )}
    </div>
  );
};

export default RoadmapView;
