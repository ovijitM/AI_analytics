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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-on-surface-variant font-label-sm text-xs uppercase tracking-wider animate-pulse">
        <span className="material-symbols-outlined text-lg animate-spin mr-xs">autorenew</span>
        Loading analytics workspace...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="border-b border-outline-variant pb-lg">
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">Workspace Dashboard</h1>
        <p className="font-body-md text-sm text-on-surface-variant">Overview of your connected database catalogs and recent AI analyses.</p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <div className="glass-panel p-lg rounded-xl flex items-center justify-between border border-outline-variant shadow-md">
          <div className="flex flex-col gap-[2px]">
            <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Configured Databases</span>
            <span className="font-display-lg text-headline-lg font-black text-on-surface">{connections.length}</span>
          </div>
          <span className="material-symbols-outlined text-3xl text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
            database
          </span>
        </div>

        <div className="glass-panel p-lg rounded-xl flex items-center justify-between border border-outline-variant shadow-md">
          <div className="flex flex-col gap-[2px]">
            <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider font-semibold">Total Queries Processed</span>
            <span className="font-display-lg text-headline-lg font-black text-on-surface">{history.length}</span>
          </div>
          <span className="material-symbols-outlined text-3xl text-[#6366F1]" style={{ fontVariationSettings: "'FILL' 1" }}>
            auto_awesome
          </span>
        </div>
      </div>

      {/* Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg items-start">
        {/* Connections Card */}
        <div className="glass-panel p-xl rounded-xl flex flex-col gap-md border border-outline-variant shadow-lg">
          <div className="flex justify-between items-center pb-sm border-b border-outline-variant/60">
            <h2 className="font-title-md text-base font-bold text-on-surface flex items-center gap-xs">
              <span className="material-symbols-outlined text-tertiary">database</span>
              Database Connections
            </h2>
            <Link
              to="/connections"
              className="px-sm py-1.5 rounded-lg border border-outline text-primary hover:bg-surface-container-highest transition-all font-body-md text-xs font-semibold"
            >
              Manage
            </Link>
          </div>

          {connections.length === 0 ? (
            <div className="py-lg text-center flex flex-col items-center gap-sm">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">database_off</span>
              <p className="font-body-md text-sm text-on-surface-variant">
                No active connections linked. <Link to="/connections" className="text-primary font-semibold hover:text-tertiary">Add your first connection</Link>
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant/50">
              {connections.slice(0, 5).map((c) => (
                <div key={c._id} className="py-md flex items-center justify-between gap-md first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-[2px] min-w-0">
                    <strong className="font-title-md text-sm text-on-surface font-semibold truncate">{c.name}</strong>
                    <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                      {c.type} · {c.database}
                    </span>
                  </div>
                  {c.lastTestStatus === 'success' ? (
                    <span className="px-sm py-[2px] rounded-lg bg-[#10b981]/15 text-[#86efac] font-label-sm text-[10px] uppercase font-bold flex items-center gap-[2px]">
                      <span className="w-1 h-1 rounded-full bg-[#10b981] inline-block animate-pulse"></span>
                      Active
                    </span>
                  ) : (
                    <span className="px-sm py-[2px] rounded-lg bg-error-container/20 text-[#ffb4ab] font-label-sm text-[10px] uppercase font-bold">
                      Offline
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Analyses Card */}
        <div className="glass-panel p-xl rounded-xl flex flex-col gap-md border border-outline-variant shadow-lg">
          <div className="flex justify-between items-center pb-sm border-b border-outline-variant/60">
            <h2 className="font-title-md text-base font-bold text-on-surface flex items-center gap-xs">
              <span className="material-symbols-outlined text-[#6366F1] fill-[#6366F1]">auto_awesome</span>
              Recent Analyses
            </h2>
            <Link
              to="/analyze"
              className="px-sm py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-white transition-all font-body-md text-xs font-semibold shadow-sm"
            >
              New Analysis
            </Link>
          </div>

          {history.length === 0 ? (
            <div className="py-lg text-center flex flex-col items-center gap-sm">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">bar_chart</span>
              <p className="font-body-md text-sm text-on-surface-variant">
                No history. <Link to="/analyze" className="text-primary font-semibold hover:text-tertiary">Ask your first question!</Link>
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant/50">
              {history.slice(0, 5).map((a) => (
                <div key={a._id} className="py-md flex flex-col gap-sm first:pt-0 last:pb-0">
                  <Link
                    to={`/history?id=${a._id}`}
                    className="font-body-md text-sm text-on-surface font-semibold hover:text-tertiary transition-colors line-clamp-1"
                  >
                    {a.question}
                  </Link>
                  <div className="flex items-center gap-xs font-label-sm text-[10px] text-on-surface-variant/80 uppercase font-semibold">
                    <span className="material-symbols-outlined text-[12px]">database</span>
                    <span>{a.connectionId?.name || 'Deleted database'}</span>
                    <span>·</span>
                    <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
