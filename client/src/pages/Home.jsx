import React from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, FileText, BarChart2, ShieldAlert, Cpu, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-[#0B1329] text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-16 flex items-center justify-between border-b border-darkbg-border border-opacity-20">
        <div className="flex items-center space-x-2">
          <span className="text-xl font-bold bg-gradient-to-r from-brand-light to-brand bg-clip-text text-transparent tracking-wide">
            SkillBridge AI
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-slate-300 hover:text-white transition-all text-sm font-medium">
            Log In
          </Link>
          <Link to="/register" className="bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-brand-glow">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex items-center py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center space-x-2 bg-brand-glow border border-brand border-opacity-30 rounded-full px-4 py-1.5 mb-6">
            <Cpu className="w-4 h-4 text-brand-light animate-pulse" />
            <span className="text-xs font-semibold text-brand-light uppercase tracking-wider">
              Deterministic Analytics Engine v1.0
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6">
            Bridge the Gap to your <br />
            <span className="bg-gradient-to-r from-brand-light to-brand bg-clip-text text-transparent">
              Dream Engineering Placement
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg text-slate-300 mb-10 leading-relaxed">
            Assess your resume, self-rated skills, coding profiles, communication depth, and aptitude scores. 
            Get an explainable placement readiness score and structured learning roadmap.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-16">
            <Link
              to="/register"
              className="flex items-center space-x-2 bg-brand hover:bg-brand-dark text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg glow-brand"
            >
              <span>Build Student Profile</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="glass-card hover:bg-opacity-50 text-slate-100 px-8 py-4 rounded-xl font-semibold text-lg transition-all"
            >
              Access Portal
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-12">
            <div className="glass-card p-6">
              <div className="w-12 h-12 rounded-xl bg-brand bg-opacity-20 flex items-center justify-center text-brand-light mb-4">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Resume Analyzer</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Upload your PDF. Our rules-based engine checks sections, length, metrics, ATS red flags, and readability markers with detailed feedback.
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="w-12 h-12 rounded-xl bg-brand bg-opacity-20 flex items-center justify-center text-brand-light mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">What-If Simulator</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Drag component scores client-side to instantly recalculate your readiness score and update eligibility lists for 8+ top companies.
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="w-12 h-12 rounded-xl bg-brand bg-opacity-20 flex items-center justify-center text-brand-light mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Assessment Modules</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Test your Aptitude across 4 core segments or speak your mind to HR prompts to evaluate communication sentence metrics and filler word rates.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#080d1c] border-t border-darkbg-border border-opacity-10 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} SkillBridge AI. Built for Engineering Placement Readiness Analysis.
        </div>
      </footer>
    </div>
  );
};

export default Home;
