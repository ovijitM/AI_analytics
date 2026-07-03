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
      setError('Demo database URL is not configured. Set VITE_DEMO_POSTGRES_URL in client/.env.');
      return;
    }

    setError('');
    setSuccess('Demo database loaded into the form. Review fields and save the connection.');
    setForm(demoForm);
  };

  return (
    <div className="flex flex-col gap-lg animate-in fade-in duration-200">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md border-b border-outline-variant pb-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">Connection Manager</h1>
          <p className="font-body-md text-sm text-on-surface-variant">Manage your data sources securely. InsightDB uses isolated tunnels for all configured databases.</p>
        </div>
        <div className="flex items-center gap-sm flex-wrap">
          <button
            onClick={handleLoadDemo}
            className="ai-button-glow px-md py-sm rounded-lg bg-gradient-to-r from-[#6366F1] to-[#89ceff] text-white hover:opacity-90 transition-opacity font-title-md text-sm font-semibold flex items-center gap-xs shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            Load Demo DB
          </button>
        </div>
      </div>

      {/* Intro info box */}
      <div className="glass-panel p-md rounded-xl flex flex-col gap-sm">
        <h3 className="font-title-md text-base font-semibold text-on-surface flex items-center gap-xs">
          <span className="material-symbols-outlined text-tertiary">info</span>
          Secure Isolation
        </h3>
        <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
          Provide your database connection details below to query and plot statistics. InsightDB secures all credentials using GCM encryption and runs isolated transactions to ensure secure workspace operations.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-error-container/20 border border-error/40 text-[#ffb4ab] rounded-lg px-md py-sm font-body-md text-sm flex items-center gap-xs animate-in fade-in">
          <span className="material-symbols-outlined text-base">error</span>
          {error}
        </div>
      )}
      {success && (
        <div className="bg-[#10b981]/10 border border-[#10b981]/40 text-[#86efac] rounded-lg px-md py-sm font-body-md text-sm flex items-center gap-xs animate-in fade-in">
          <span className="material-symbols-outlined text-base">check_circle</span>
          {success}
        </div>
      )}

      {/* Content Grid (Asymmetric layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        {/* Left Column: Active Connections List (Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-md">
          <div className="flex items-center justify-between px-xs mb-xs">
            <h3 className="font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-widest">Active Sources</h3>
            <span className="font-data-mono text-xs text-tertiary bg-tertiary-container/30 px-2 py-0.5 rounded-full border border-tertiary/20">
              {connections.length} Active
            </span>
          </div>

          {connections.length === 0 ? (
            <div className="glass-panel p-xl rounded-xl text-center py-2xl border border-dashed border-outline-variant flex flex-col items-center justify-center gap-sm">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">database</span>
              <p className="font-body-md text-sm text-on-surface-variant max-w-[320px]">
                No active connections. Create a connection using the form on the right or click "Load Demo DB".
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-md">
              {connections.map((c) => (
                <div
                  key={c._id}
                  className="group bg-surface-container-low border border-outline-variant rounded-xl p-md hover:border-outline hover:bg-surface-container transition-all duration-300 relative overflow-hidden cursor-pointer shadow-[0_4px_24px_rgba(2,6,23,0.4)]"
                >
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex gap-md">
                      <div className="w-10 h-10 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-on-surface text-xl">storage</span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-title-md text-sm text-on-surface font-semibold mb-xs truncate">{c.name}</h4>
                        <div className="flex flex-col gap-[2px] font-data-mono text-[10px] text-on-surface-variant">
                          <span className="uppercase">{c.type}</span>
                          <span className="truncate">{c.host}:{c.port}</span>
                          <span className="truncate">DB: {c.database}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-md pt-sm border-t border-outline-variant/30 flex items-center justify-between">
                    {/* Status badge */}
                    {c.lastTestStatus === 'success' ? (
                      <div className="flex items-center gap-xs px-2 py-0.5 rounded bg-[#001b2b] border border-[#004c6e]">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                        <span className="font-label-sm text-[10px] text-tertiary uppercase font-bold">Connected</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-xs px-2 py-0.5 rounded bg-error-container/20 border border-error-container">
                        <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                        <span className="font-label-sm text-[10px] text-error uppercase font-bold">Offline</span>
                      </div>
                    )}
                    
                    {/* Actions */}
                    <div className="flex items-center gap-sm">
                      <button
                        onClick={() => handleTest(c._id)}
                        className="flex items-center gap-xs px-sm py-1 rounded bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant text-primary font-body-md text-xs font-semibold"
                        title="Test connection status"
                      >
                        <span className="material-symbols-outlined text-[14px]">wifi_tethering</span>
                        Test
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="p-1 rounded hover:bg-error-container/20 text-on-surface-variant hover:text-error transition-colors"
                        title="Remove connection"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Add New Connection Form (Span 7) */}
        <div className="lg:col-span-7 bg-surface-container/40 backdrop-blur-2xl border border-outline-variant rounded-xl shadow-[0_8px_32px_rgba(2,6,23,0.6)] relative overflow-hidden">
          {/* Decorative glow line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#6366F1] to-transparent opacity-50"></div>
          
          <div className="p-lg border-b border-outline-variant/50 flex items-center gap-sm bg-[#0f172a]/40">
            <span className="material-symbols-outlined text-secondary">cable</span>
            <h3 className="font-title-md text-base font-semibold text-on-surface">Add New Connection</h3>
          </div>

          <form onSubmit={handleSubmit} className="p-lg space-y-md">
            {/* Display Name */}
            <div>
              <label className="font-label-sm text-xs text-on-surface-variant block mb-sm uppercase font-semibold" htmlFor="display-name">Display Name</label>
              <input
                id="display-name"
                type="text"
                value={form.name}
                onChange={update('name')}
                placeholder="e.g. Marketing Data Warehouse"
                required
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-sm font-body-md text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
              />
            </div>

            {/* DB Engine & Database Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
              <div>
                <label className="font-label-sm text-xs text-on-surface-variant block mb-sm uppercase font-semibold" htmlFor="db-type">Database Engine</label>
                <select
                  id="db-type"
                  value={form.type}
                  onChange={update('type')}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-sm font-body-md text-sm text-on-surface outline-none cursor-pointer focus:border-tertiary focus:ring-1 focus:ring-tertiary pr-10"
                >
                  <option value="postgresql">PostgreSQL</option>
                  <option value="mysql">MySQL</option>
                </select>
              </div>
              <div>
                <label className="font-label-sm text-xs text-on-surface-variant block mb-sm uppercase font-semibold" htmlFor="db-name">Database Name</label>
                <input
                  id="db-name"
                  type="text"
                  value={form.database}
                  onChange={update('database')}
                  placeholder="e.g. analytics_main"
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-sm font-data-mono text-xs text-on-surface focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                />
              </div>
            </div>

            {/* Network details block */}
            <div className="p-md rounded-lg bg-surface-container-lowest/50 border border-outline-variant/50 space-y-md">
              <h4 className="font-label-sm text-xs text-secondary uppercase tracking-widest flex items-center gap-xs font-bold">
                <span className="material-symbols-outlined text-[14px]">router</span> Network Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-md">
                <div className="sm:col-span-8">
                  <label className="font-label-sm text-[10px] text-on-surface-variant/80 block mb-xs uppercase font-semibold" htmlFor="host">Host / Endpoint</label>
                  <input
                    id="host"
                    type="text"
                    value={form.host}
                    onChange={update('host')}
                    placeholder="db.internal.network.com"
                    required
                    className="w-full bg-surface-dim border border-outline-variant rounded-lg p-sm font-data-mono text-xs text-on-surface focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="font-label-sm text-[10px] text-on-surface-variant/80 block mb-xs uppercase font-semibold" htmlFor="port">Port</label>
                  <input
                    id="port"
                    type="text"
                    value={form.port}
                    onChange={update('port')}
                    placeholder="5432"
                    required
                    className="w-full bg-surface-dim border border-outline-variant rounded-lg p-sm font-data-mono text-xs text-on-surface focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                  />
                </div>
              </div>
            </div>

            {/* User & Password Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
              <div>
                <label className="font-label-sm text-xs text-on-surface-variant block mb-sm uppercase font-semibold" htmlFor="username">Username</label>
                <input
                  id="username"
                  type="text"
                  value={form.username}
                  onChange={update('username')}
                  placeholder="service_account"
                  required
                  autoComplete="off"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-sm font-data-mono text-xs text-on-surface focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                />
              </div>
              <div>
                <label className="font-label-sm text-xs text-on-surface-variant block mb-sm uppercase font-semibold" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={update('password')}
                  placeholder="••••••••••••"
                  required
                  autoComplete="new-password"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-sm font-data-mono text-xs text-on-surface focus:border-tertiary focus:ring-1 focus:ring-tertiary focus:outline-none transition-shadow"
                />
              </div>
            </div>

            {/* SSL checkbox */}
            <div className="flex items-center gap-sm">
              <input
                type="checkbox"
                id="ssl"
                checked={form.ssl}
                onChange={update('ssl')}
                className="w-4 h-4 rounded border-outline-variant bg-primary-container text-tertiary focus:ring-tertiary cursor-pointer"
              />
              <label htmlFor="ssl" className="font-body-md text-xs text-on-surface-variant select-none cursor-pointer uppercase font-semibold">
                Use Secure Socket Layer (SSL)
              </label>
            </div>

            {/* Actions */}
            <div className="pt-md border-t border-outline-variant/50 flex items-center justify-end gap-md">
              <button
                type="submit"
                disabled={loading}
                className="bg-secondary-container text-on-secondary-container hover:bg-secondary-container/90 font-label-sm text-xs font-bold uppercase tracking-wider py-sm px-lg rounded-lg flex items-center gap-xs shadow-[0_0_15px_rgba(49,49,192,0.15)] transition-all active:scale-95 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">link</span>
                {loading ? 'Connecting...' : 'Connect Database'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
