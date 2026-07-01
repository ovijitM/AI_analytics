import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { connectionsApi, analyticsApi } from '../api/client';

export default function Dashboard() {
  const [connections, setConnections] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([connectionsApi.list(), analyticsApi.history()])
      .then(([connRes, histRes]) => {
        setConnections(connRes.data.connections);
        setHistory(histRes.data.analyses);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Overview of your connected databases and recent analyses</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card">
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.875rem' }}>Connections</p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '2rem', fontWeight: 700 }}>{connections.length}</p>
        </div>
        <div className="card">
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.875rem' }}>Analyses run</p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '2rem', fontWeight: 700 }}>{history.length}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.125rem' }}>Database connections</h2>
            <Link to="/connections" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
              Manage
            </Link>
          </div>
          {connections.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>
              No databases linked yet. <Link to="/connections">Add your first connection</Link>
            </p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {connections.slice(0, 5).map((c) => (
                <li key={c._id} style={{ padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
                  <strong>{c.name}</strong>
                  <span style={{ color: 'var(--muted)', marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                    {c.type} · {c.database}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.125rem' }}>Recent analyses</h2>
            <Link to="/analyze" className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
              New analysis
            </Link>
          </div>
          {history.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No analyses yet. Ask your first question!</p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {history.slice(0, 5).map((a) => (
                <li key={a._id} style={{ padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
                  <Link to={`/history?id=${a._id}`}>{a.question}</Link>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.8rem' }}>
                    {a.connectionId?.name} · {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
