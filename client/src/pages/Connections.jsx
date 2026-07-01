import { useEffect, useState } from 'react';
import { connectionsApi } from '../api/client';

const emptyForm = {
  name: '',
  type: 'postgresql',
  host: 'localhost',
  port: '5432',
  database: '',
  username: '',
  password: '',
  ssl: false,
};

function buildDemoConnectionForm() {
  const demoUrl = import.meta.env.VITE_DEMO_POSTGRES_URL;

  if (!demoUrl) {
    return null;
  }

  try {
    const parsed = new URL(demoUrl);
    const database = parsed.pathname.replace(/^\//, '');

    if (!database) {
      return null;
    }

    return {
      name: import.meta.env.VITE_DEMO_CONNECTION_NAME || 'Restaurant Demo Database',
      type: 'postgresql',
      host: parsed.hostname,
      port: parsed.port || '5432',
      database,
      username: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ssl: true,
    };
  } catch {
    return null;
  }
}

export default function Connections() {
  const [connections, setConnections] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = () => connectionsApi.list().then(({ data }) => setConnections(data.connections));

  useEffect(() => {
    load();
  }, []);

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: value });
    if (field === 'type') {
      setForm((prev) => ({
        ...prev,
        type: value,
        port: value === 'mysql' ? '3306' : '5432',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await connectionsApi.create(form);
      setSuccess('Connection added and verified successfully.');
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add connection');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async (id) => {
    setError('');
    try {
      await connectionsApi.test(id);
      setSuccess('Connection test passed.');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Connection test failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this database connection?')) return;
    await connectionsApi.remove(id);
    load();
  };

  const handleLoadDemo = () => {
    const demoForm = buildDemoConnectionForm();
    if (!demoForm) {
      setError('Demo database URL is not configured. Set VITE_DEMO_POSTGRES_URL in client/.env.local.');
      return;
    }

    setError('');
    setSuccess('Demo database loaded into the form. Review the fields and save the connection.');
    setForm(demoForm);
    setShowForm(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <h1 className="page-title">Database connections</h1>
          <p className="page-subtitle">Link your company PostgreSQL or MySQL database</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={handleLoadDemo}>
            Load demo database
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add connection'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Client demo database</h2>
        <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.6 }}>
          Load the restaurant PostgreSQL database into the form, save it once, then use it for AI analysis and charts.
        </p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.125rem' }}>New connection</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Connection name</label>
              <input value={form.name} onChange={update('name')} placeholder="Production DB" required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Database type</label>
                <select value={form.type} onChange={update('type')}>
                  <option value="postgresql">PostgreSQL</option>
                  <option value="mysql">MySQL</option>
                </select>
              </div>
              <div className="form-group">
                <label>Database name</label>
                <input value={form.database} onChange={update('database')} required />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Host</label>
                <input value={form.host} onChange={update('host')} required />
              </div>
              <div className="form-group">
                <label>Port</label>
                <input value={form.port} onChange={update('port')} required />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Username</label>
                <input value={form.username} onChange={update('username')} required autoComplete="off" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={form.password} onChange={update('password')} required autoComplete="new-password" />
              </div>
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.ssl} onChange={update('ssl')} />
                Use SSL
              </label>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Testing & saving...' : 'Save connection'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        {connections.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>No connections yet. Add one to get started.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {connections.map((c) => (
              <div
                key={c._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--surface-2)',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <strong>{c.name}</strong>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.875rem' }}>
                    {c.type} · {c.host}:{c.port}/{c.database}
                    {c.lastTestStatus === 'success' && (
                      <span style={{ color: 'var(--success)', marginLeft: '0.5rem' }}>● Connected</span>
                    )}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => handleTest(c._id)} style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
                    Test
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(c._id)} style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
