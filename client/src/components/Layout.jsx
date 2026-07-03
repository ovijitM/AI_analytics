import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/connections', label: 'Connections', icon: 'database' },
  { to: '/analyze', label: 'Analyze', icon: 'insights' },
  { to: '/history', label: 'History', icon: 'history' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-background text-on-surface font-body-md h-screen overflow-hidden flex">
      {/* SideNavBar - Desktop */}
      <nav className="bg-surface-container-lowest border-r border-outline-variant flex flex-col h-screen fixed left-0 top-0 z-40 w-64 md:flex hidden flex-shrink-0">
        {/* Brand Header */}
        <div className="p-margin flex items-center gap-sm mb-lg border-b border-outline-variant/30 pb-lg">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-[#6366F1] to-[#008ac4] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
            <span className="material-symbols-outlined text-white text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
          </div>
          <div>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-on-surface leading-tight tracking-tight">InsightDB</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest text-[9px]">AI Analytics</p>
          </div>
        </div>

        {/* Primary Actions */}
        <div className="px-md mb-xl">
          <Link
            to="/analyze"
            className="w-full bg-gradient-to-r from-[#6366F1] to-[#008ac4] text-white rounded-lg py-sm px-md flex items-center justify-center gap-sm hover:opacity-90 transition-opacity font-title-md text-[14px] font-semibold shadow-[0_0_15px_rgba(99,102,241,0.15)]"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            New Analysis
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-sm flex flex-col gap-xs">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg py-sm px-md flex items-center gap-md transition-colors duration-200 ${
                  isActive
                    ? 'text-tertiary font-bold bg-[#6366F1]/10 border-r-4 border-[#6366F1]'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "" }}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* User profile details */}
        {user && (
          <div className="mx-md my-sm p-sm rounded-lg bg-surface-container-low border border-outline-variant flex items-center gap-sm">
            <span className="w-8 h-8 rounded-full bg-tertiary-container text-tertiary flex items-center justify-center font-label-sm text-sm uppercase font-semibold">
              {user.name.charAt(0)}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-body-md text-xs font-semibold text-on-surface truncate">{user.name}</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant truncate">{user.company || 'Personal'}</span>
            </div>
          </div>
        )}

        {/* Footer Links & Logout */}
        <div className="mt-auto p-sm border-t border-outline-variant/30 flex flex-col gap-xs">
          <button
            onClick={logout}
            className="w-full text-left text-on-surface-variant hover:text-error rounded-lg py-xs px-md flex items-center gap-md hover:bg-surface-container-highest transition-colors duration-200 text-sm font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Log Out
          </button>
        </div>
      </nav>

      {/* Mobile Top Header & Content Area */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden bg-surface relative md:pl-64">
        <header className="md:hidden flex justify-between items-center w-full px-lg h-16 sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/30 flex-shrink-0">
          <Link to="/" className="flex items-center gap-sm">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-[#6366F1] to-[#008ac4] flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
            </div>
            <span className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-on-surface">InsightDB</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-on-surface-variant hover:text-on-surface p-xs"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        </header>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 z-40 bg-surface-dim/95 backdrop-blur-xl border-b border-outline-variant flex flex-col p-lg gap-md animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex flex-col gap-sm">
              {navItems.map((item) => {
                const isActive = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-sm px-lg py-md rounded-lg font-title-md text-body-lg transition-all ${
                      isActive
                        ? 'bg-primary-container text-tertiary border border-outline-variant font-medium'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="h-[1px] w-full bg-outline-variant my-sm"></div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="w-full flex items-center justify-center gap-sm px-lg py-md rounded-lg border border-outline text-error hover:bg-error-container/20 transition-colors font-title-md text-body-lg font-medium mt-auto mb-lg"
            >
              <span className="material-symbols-outlined">logout</span>
              Log Out
            </button>
          </div>
        )}

        {/* Main scrollable body area */}
        <div className="flex-1 min-w-0 overflow-y-auto p-margin md:p-xl scroll-smooth">
          <div className="w-full min-w-0 max-w-[1280px] mx-auto pb-3xl">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
