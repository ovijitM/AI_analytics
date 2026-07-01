import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/connections', label: 'Connections' },
  { to: '/analyze', label: 'Analyze' },
  { to: '/history', label: 'History' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div>
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'rgba(18, 24, 32, 0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <Link to="/dashboard" style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.125rem' }}>
              InsightDB
            </Link>
            <nav style={{ display: 'flex', gap: '0.25rem' }}>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  style={{
                    padding: '0.5rem 0.85rem',
                    borderRadius: '8px',
                    color: location.pathname.startsWith(item.to) ? 'white' : 'var(--muted)',
                    background: location.pathname.startsWith(item.to) ? 'var(--accent)' : 'transparent',
                    fontWeight: 500,
                    fontSize: '0.9rem',
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>{user?.name}</span>
            <button className="btn btn-secondary" onClick={logout} style={{ padding: '0.45rem 0.85rem', fontSize: '0.875rem' }}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
        {children}
      </main>
    </div>
  );
}
