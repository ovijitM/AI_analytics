import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '1rem' }}>AI-Powered Business Analytics</p>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, margin: '0 0 1rem', lineHeight: 1.15 }}>
          Connect your database.<br />Ask questions. Get insights.
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.125rem', maxWidth: 560, margin: '0 auto 2.5rem' }}>
          Link your company PostgreSQL or MySQL database. Our AI writes safe SQL, runs analysis, and delivers charts plus executive summaries.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">Start free</Link>
              <Link to="/login" className="btn btn-secondary">Sign in</Link>
            </>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem',
            marginTop: '4rem',
            textAlign: 'left',
          }}
        >
          {[
            { title: 'Link any DB', desc: 'Connect PostgreSQL or MySQL with encrypted credentials stored securely.' },
            { title: 'Natural language', desc: 'Ask business questions in plain English — AI generates read-only SQL.' },
            { title: 'Visual + summary', desc: 'Auto charts (bar, line, pie) plus AI-written executive summaries.' },
          ].map((f) => (
            <div key={f.title} className="card">
              <h3 style={{ margin: '0 0 0.5rem' }}>{f.title}</h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
