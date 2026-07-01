import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { analyticsApi } from '../api/client';
import ChartView from '../components/ChartView';
import Markdown from '../components/Markdown';

export default function History() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedId = searchParams.get('id');
  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.history().then(({ data }) => {
      setAnalyses(data.analyses);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    analyticsApi.get(selectedId).then(({ data }) => {
      setSelected(data.analysis);
    });
  }, [selectedId]);

  if (loading) return <p>Loading history...</p>;

  return (
    <div>
      <h1 className="page-title">Analysis history</h1>
      <p className="page-subtitle">Past questions, SQL, and summaries</p>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '320px 1fr' : '1fr', gap: '1.5rem' }}>
        <div className="card">
          {analyses.length === 0 ? (
            <p style={{ color: 'var(--muted)', margin: 0 }}>No analyses yet.</p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {analyses.map((a) => (
                <li
                  key={a._id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '8px',
                    marginBottom: '0.5rem',
                    background: selectedId === a._id ? 'var(--accent)' : 'var(--surface-2)',
                    cursor: 'pointer',
                    border: '1px solid var(--border)',
                  }}
                  onClick={() => navigate(`/history?id=${a._id}`)}
                >
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{a.question}</p>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', opacity: 0.8 }}>
                    {a.connectionId?.name} · {new Date(a.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card">
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem' }}>{selected.question}</h2>
              <Markdown content={selected.summary} />
            </div>
            <div className="card">
              <h3 style={{ margin: '0 0 0.75rem' }}>SQL</h3>
              <pre
                style={{
                  margin: 0,
                  padding: '1rem',
                  background: 'var(--surface-2)',
                  borderRadius: '8px',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.8rem',
                  overflow: 'auto',
                }}
              >
                {selected.sql}
              </pre>
            </div>
            {selected.rows?.length > 0 && (
              <div className="card">
                <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0 0 1rem' }}>
                  {selected.chartType} chart · {selected.rowCount} rows
                </p>
                <ChartView
                  chartType={selected.chartType}
                  chartConfig={selected.chartConfig}
                  columns={selected.columns}
                  rows={selected.rows}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
