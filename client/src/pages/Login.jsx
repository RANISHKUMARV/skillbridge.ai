import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertTriangle, Key } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(screen-16px)] bg-[#0B1329] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-wide">
          SkillBridge AI
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Sign in to analyze placement readiness
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="glass-card py-8 px-6 sm:px-10 shadow-2xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-rose-500 bg-opacity-20 border border-rose-500 border-opacity-35 text-rose-300 px-4 py-3 rounded-lg flex items-center space-x-2 text-sm">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                Email Address
              </label>
              <div className="mt-1 relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full pl-10"
                  placeholder="e.g. arjun@gmail.com"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full pl-10"
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand disabled:opacity-50 transition-all glow-brand"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Seed accounts notice for examiners */}
          <div className="mt-6 border-t border-darkbg-border border-opacity-20 pt-6">
            <div className="bg-slate-800 bg-opacity-40 p-3 rounded-lg border border-darkbg-border border-opacity-35 text-[11px] text-slate-400">
              <div className="flex items-center space-x-1 mb-1.5 text-brand-light font-semibold">
                <Key className="w-3.5 h-3.5" />
                <span>Demo Accounts / Seed Data:</span>
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li>Admin: <code className="text-white">admin@skillbridge.ai</code> / <code className="text-white">Admin@123</code></li>
                <li>Student: <code className="text-white">arjun@gmail.com</code> / <code className="text-white">Student@123</code></li>
                <li>Student: <code className="text-white">priyanka@gmail.com</code> / <code className="text-white">Student@123</code></li>
              </ul>
            </div>
          </div>

          <div className="mt-6 text-center">
            <span className="text-sm text-slate-400">New Student? </span>
            <Link to="/register" className="text-brand-light hover:underline text-sm font-medium">
              Create Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
