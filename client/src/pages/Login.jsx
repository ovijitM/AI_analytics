import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authApi.login({ email, password });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col font-body-lg overflow-x-hidden selection:bg-tertiary-container selection:text-on-tertiary-container relative">
      {/* Top navbar */}
      <nav className="w-full flex justify-between items-center px-lg h-16 sticky top-0 z-50 bg-surface-dim/80 backdrop-blur-xl border-b border-outline-variant shadow-sm">
        <Link to="/" className="flex items-center gap-sm">
          <span className="material-symbols-outlined text-tertiary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
          <span className="font-headline-lg text-headline-lg font-black text-on-surface tracking-tight">InsightDB</span>
        </Link>
        <Link to="/register" className="font-label-sm text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors">
          Register
        </Link>
      </nav>

      {/* Main Content Canvas */}
      <main className="flex-grow flex items-center justify-center p-margin relative overflow-hidden">
        {/* Ambient Background Glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-tertiary/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="w-full max-w-[420px] z-10 flex-shrink-0">
          <div className="glass-panel rounded-xl p-xl flex flex-col gap-lg shadow-[0_0_40px_rgba(2,6,23,0.4)]">
            <div className="text-center space-y-sm">
              <h1 className="font-display-lg text-headline-lg font-bold ai-gradient-text tracking-tight">Welcome Back</h1>
              <p className="font-body-md text-sm text-on-surface-variant">Sign in to continue to InsightDB</p>
            </div>

            {error && (
              <div className="bg-error-container/20 border border-error/40 text-error rounded-lg px-md py-sm font-body-md text-sm flex items-center gap-xs">
                <span className="material-symbols-outlined text-base">error</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold" htmlFor="email">Email Address</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">mail</span>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="analyst@company.com"
                    className="w-full bg-primary-container border border-outline-variant rounded-lg pl-10 pr-3 py-2 font-body-md text-sm text-on-surface placeholder:text-on-surface-variant focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-xs">
                <div className="flex justify-between items-center">
                  <label className="font-label-sm text-xs text-on-surface uppercase tracking-wider font-semibold" htmlFor="password">Password</label>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">lock</span>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full bg-primary-container border border-outline-variant rounded-lg pl-10 pr-3 py-2 font-body-md text-sm text-on-surface placeholder:text-on-surface-variant focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ai-button-glow mt-sm w-full bg-[#6366F1] hover:bg-[#4F46E5] text-white rounded-lg py-3 font-title-md text-body-lg font-semibold flex items-center justify-center gap-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </form>

            <div className="flex items-center justify-center gap-xs pt-md border-t border-outline-variant">
              <span className="material-symbols-outlined text-tertiary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>shield_lock</span>
              <span className="font-label-sm text-xs text-on-surface-variant">Secure Login with AES-256 Encryption</span>
            </div>

            <div className="text-center pt-sm">
              <span className="font-body-md text-sm text-on-surface-variant">Don't have an account? </span>
              <Link to="/register" className="font-body-md text-sm text-primary font-semibold hover:text-tertiary transition-colors">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
