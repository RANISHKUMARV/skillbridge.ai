import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, Award, User as UserIcon, BookOpen, Briefcase, BarChart2, CheckSquare, Layers, FileText } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const studentLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Layers },
    { name: 'Profile', path: '/profile', icon: UserIcon },
    { name: 'Resume', path: '/resume', icon: FileText },
    { name: 'Skills', path: '/skills', icon: Award },
    { name: 'Aptitude', path: '/aptitude', icon: BookOpen },
    { name: 'Communication', path: '/communication', icon: Briefcase },
    { name: 'Eligibility & JD', path: '/eligibility', icon: CheckSquare },
    { name: 'Roadmap', path: '/roadmap', icon: Briefcase },
    { name: 'Progress', path: '/progress', icon: BarChart2 }
  ];

  const adminLinks = [
    { name: 'Admin Hub', path: '/admin/dashboard', icon: Layers },
    { name: 'Skill Heatmap', path: '/admin/heatmap', icon: BarChart2 },
    { name: 'Companies', path: '/admin/companies', icon: Briefcase }
  ];

  const links = user.role === 'admin' ? adminLinks : studentLinks;

  return (
    <nav className="sticky top-0 z-50 bg-[#0B1329] bg-opacity-70 backdrop-blur-md border-b border-darkbg-border border-opacity-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="flex items-center space-x-2">
              <span className="text-xl font-bold bg-gradient-to-r from-brand-light to-brand bg-clip-text text-transparent tracking-wide">
                SkillBridge AI
              </span>
              <span className="bg-brand-glow text-brand-light text-xs font-semibold px-2.5 py-0.5 rounded border border-brand border-opacity-30">
                {user.role === 'admin' ? 'TPO Hub' : 'Student'}
              </span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden xl:flex items-center space-x-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.path)
                      ? 'bg-brand text-slate-100 shadow-brand-glow shadow-md'
                      : 'text-slate-300 hover:bg-darkbg-card hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Logout & Profile Summary */}
          <div className="hidden xl:flex items-center space-x-4">
            <div className="flex flex-col text-right">
              <span className="text-sm font-semibold text-slate-100">{user.name}</span>
              {user.department && (
                <span className="text-xs text-slate-400">{user.department} • {user.year} Year</span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 bg-rose-600 bg-opacity-20 hover:bg-rose-600 hover:text-white border border-rose-600 border-opacity-40 text-rose-300 px-3.5 py-2 rounded-lg text-sm font-medium transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="xl:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-darkbg-card focus:outline-none"
            >
              {isOpen ? <X className="h-6 h-6" /> : <Menu className="h-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="xl:hidden bg-[#0B1329] border-b border-darkbg-border border-opacity-30 px-2 pt-2 pb-4 space-y-1">
          <div className="px-3 py-2 border-b border-darkbg-border border-opacity-20 mb-2 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-slate-100 font-semibold text-sm">{user.name}</span>
              {user.department && (
                <span className="text-slate-400 text-xs">{user.department} • {user.year} Year</span>
              )}
            </div>
            <span className="text-[10px] bg-brand text-white px-2 py-0.5 rounded font-bold uppercase">
              {user.role}
            </span>
          </div>

          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-brand text-white'
                    : 'text-slate-300 hover:bg-darkbg-card hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.name}</span>
              </Link>
            );
          })}

          <button
            onClick={() => {
              setIsOpen(false);
              handleLogout();
            }}
            className="flex w-full items-center space-x-2 px-3 py-2.5 rounded-md text-base font-medium text-rose-400 hover:bg-rose-950 hover:bg-opacity-30 transition-all mt-4 border border-rose-950 border-opacity-40"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
