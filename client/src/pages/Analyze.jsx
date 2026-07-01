import { useEffect, useState, useMemo } from 'react';
import { connectionsApi, analyticsApi } from '../api/client';
import ChartView from '../components/ChartView';
import Markdown from '../components/Markdown';

const EXAMPLE_QUESTIONS = [
  'What were monthly sales for the last 12 months?',
  'Which menu items generated the most revenue?',
  'Show order volume by day of week',
  'What are the top restaurant categories by revenue?',
];

export default function Analyze() {
  const [connections, setConnections] = useState([]);
  const [connectionId, setConnectionId] = useState('');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // Schema explorer states
  const [schema, setSchema] = useState(null);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [showSchema, setShowSchema] = useState(true);
  const [expandedTables, setExpandedTables] = useState({});

  // Workspace tab state
  const [activeTab, setActiveTab] = useState('visual');

  useEffect(() => {
    connectionsApi.list().then(({ data }) => {
      setConnections(data.connections);
      if (data.connections.length) setConnectionId(data.connections[0]._id);
    });
  }, []);

  // Fetch schema when active database changes
  useEffect(() => {
    if (!connectionId) return;
    setLoadingSchema(true);
    connectionsApi.schema(connectionId)
      .then(({ data }) => {
        setSchema(data.schema);
        setExpandedTables({});
      })
      .catch((err) => {
        console.error('Failed to load schema', err);
      })
      .finally(() => {
        setLoadingSchema(false);
      });
  }, [connectionId]);

  // Group columns by table names for schema browser
  const groupedSchema = useMemo(() => {
    if (!schema) return {};
    const groups = {};
    if (schema.tables) {
      schema.tables.forEach((t) => {
        groups[t.table_name] = [];
      });
    }
    if (schema.columns) {
      schema.columns.forEach((col) => {
        if (!groups[col.table_name]) {
          groups[col.table_name] = [];
        }
        groups[col.table_name].push({
          name: col.column_name,
          type: col.data_type,
        });
      });
    }
    return groups;
  }, [schema]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!connectionId || !question.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await analyticsApi.ask({ connectionId, question: question.trim() });
      setResult(data.analysis);
      setActiveTab('visual'); // Default back to visual tab on query success
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleTable = (tableName) => {
    setExpandedTables((prev) => ({
      ...prev,
      [tableName]: !prev[tableName],
    }));
  };

  // 1. Schema Explorer JSX block
  const schemaExplorer = (
    <div
      style={{
        width: '260px',
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        flexShrink: 0,
        borderRadius: 'var(--radius) 0 0 var(--radius)',
        boxShadow: '4px 0 16px rgba(0,0,0,0.15)',
      }}
    >
      <div
        style={{
          padding: '1rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.01)',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"/>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>
          </svg>
          Schema Explorer
        </h3>
        <button
          onClick={() => setShowSchema(false)}
          style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.8rem', padding: '0.2rem' }}
          title="Hide Sidebar"
        >
          ✕
        </button>
      </div>

      <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {loadingSchema ? (
          <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Loading schema...</p>
        ) : Object.keys(groupedSchema).length === 0 ? (
          <p style={{ fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center', marginTop: '2rem' }}>
            No tables found. Add schema items or check database permissions.
          </p>
        ) : (
          Object.entries(groupedSchema).map(([tableName, cols]) => {
            const isExpanded = expandedTables[tableName];
            return (
              <div key={tableName} style={{ marginBottom: '0.4rem' }}>
                <div
                  onClick={() => toggleTable(tableName)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.45rem 0.6rem',
                    background: isExpanded ? 'rgba(59,130,246,0.1)' : 'var(--surface-2)',
                    border: isExpanded ? '1px solid rgba(59,130,246,0.3)' : '1px solid var(--border)',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: isExpanded ? 'white' : 'var(--text)',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isExpanded) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isExpanded) e.currentTarget.style.backgroundColor = 'var(--surface-2)';
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={isExpanded ? 'var(--accent)' : 'var(--muted)'} strokeWidth="2.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <line x1="9" y1="3" x2="9" y2="21" />
                    </svg>
                    {tableName}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{isExpanded ? '▼' : '▶'}</span>
                </div>

                {isExpanded && (
                  <div style={{ paddingLeft: '0.75rem', marginTop: '0.2rem', borderLeft: '1px dashed var(--border)', marginLeft: '0.5rem' }}>
                    {cols.map((col) => (
                      <div
                        key={col.name}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.25rem 0.4rem',
                          fontSize: '0.75rem',
                          color: 'var(--muted)',
                        }}
                      >
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--text)' }}>{col.name}</span>
                        <span style={{ opacity: 0.65, fontSize: '0.7rem' }}>{col.type}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  // 2. Welcome onboarding JSX block
  const welcomePlaceholder = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        textAlign: 'center',
        padding: '2rem',
        color: 'var(--muted)',
      }}
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem',
          border: '1px solid rgba(59, 130, 246, 0.2)',
        }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>
        </svg>
      </div>
      <h2 style={{ color: 'white', margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: 700 }}>AI Business Analyst Worksheet</h2>
      <p style={{ maxWidth: '520px', margin: '0 0 2rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
        Select your database source, review the schema catalog on the left, and enter a natural language business query. The system will compile the SQL query and visualize key findings automatically.
      </p>
    </div>
  );

  // 3. Diagnostic KPI Cards JSX block
  const kpiStats = result ? (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Active Database</span>
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }} />
          {connections.find(c => c._id === connectionId)?.name || 'Linked Source'}
        </span>
      </div>

      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Rows Retrieved</span>
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white' }}>
          {result.rowCount?.toLocaleString() || 0} entries
        </span>
      </div>

      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Suggested Visual</span>
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', textTransform: 'uppercase' }}>
          {result.chartType || 'TABLE'}
        </span>
      </div>

      <div className="card" style={{ padding: '0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Dialect</span>
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', textTransform: 'uppercase' }}>
          {connections.find(c => c._id === connectionId)?.type || 'SQL'}
        </span>
      </div>
    </div>
  ) : null;

  // 4. Tabbed Workspace Card
  const workspaceTabsCard = result ? (
    <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)',
          marginBottom: '1.25rem',
          paddingBottom: '0.5rem',
        }}
      >
        {/* Workspace Mode Tabs */}
        <div style={{ display: 'flex', gap: '0.35rem', background: 'rgba(0,0,0,0.15)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border)' }}>
          {[
            { id: 'visual', label: 'Visualization Plot' },
            { id: 'data', label: 'Raw Data Grid' },
            { id: 'sql', label: 'Generated SQL' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                background: activeTab === tab.id ? 'var(--accent)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--muted)',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background 0.15s, color 0.15s',
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="custom-scroll" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflowY: 'auto' }}>
        {activeTab === 'visual' && (
          <ChartView
            chartType={result.chartType}
            chartConfig={result.chartConfig}
            columns={result.columns}
            rows={result.rows}
          />
        )}

        {activeTab === 'data' && (
          <ChartView
            chartType="table"
            chartConfig={null}
            columns={result.columns}
            rows={result.rows}
          />
        )}

        {activeTab === 'sql' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted)' }}>
              This query was automatically structured and run safely on your target connection:
            </p>
            <pre
              style={{
                margin: 0,
                padding: '1.25rem',
                background: 'var(--surface-2)',
                borderRadius: '8px',
                overflow: 'auto',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.8rem',
                lineHeight: 1.6,
                border: '1px solid var(--border)',
                flex: 1,
              }}
            >
              {result.sql}
            </pre>
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .split-container {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 1.5rem;
          flex: 1;
          min-height: 0;
          height: 100%;
          overflow: hidden;
          margin-bottom: 1rem;
        }
        @media (max-width: 950px) {
          .split-container {
            grid-template-columns: 1fr !important;
            overflow-y: auto !important;
          }
        }
        /* Thin elegant scrollbars for dashboard */
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--muted);
        }
      `}</style>

      {/* Collapsible left database schema bar */}
      {showSchema && schemaExplorer}

      {/* Main interactive panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', overflowY: 'hidden', paddingLeft: showSchema ? '1.5rem' : 0 }}>
        {connections.length === 0 ? (
          <div className="card">
            <p style={{ color: 'var(--muted)' }}>
              You need at least one database connection. Add one in the Connections page first.
            </p>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%', overflowY: 'hidden', paddingBottom: '1rem' }}>
              {result ? (
                <>
                  {kpiStats}
                  <div className="split-container">
                    {/* Left Column: Markdown Summary */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', minHeight: 0 }}>
                      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', flexShrink: 0 }}>
                          <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'white', fontWeight: 700 }}>Executive Summary</h2>
                          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', background: 'var(--surface-2)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                            AI Insights
                          </span>
                        </div>
                        <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto' }}>
                          <Markdown content={result.summary} />
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Tabbed interactive workspace */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', minHeight: 0 }}>
                      {workspaceTabsCard}
                    </div>
                  </div>
                </>
              ) : (
                welcomePlaceholder
              )}
            </div>

            {/* Sticky Bottom Area: Errors & Chat Input Box */}
            <div
              style={{
                position: 'sticky',
                bottom: 0,
                background: 'linear-gradient(to top, var(--bg) 80%, transparent)',
                paddingTop: '1.5rem',
                paddingBottom: '0.5rem',
                zIndex: 10,
                flexShrink: 0,
              }}
            >
              {error && <div className="error-banner" style={{ maxWidth: '850px', margin: '0 auto 1rem' }}>{error}</div>}

              {/* Example Suggestions */}
              {!result && !loading && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '1rem' }}>
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '20px' }}
                      onClick={() => setQuestion(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleAsk} style={{ maxWidth: '850px', margin: '0 auto' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '24px',
                    padding: '0.4rem 0.5rem 0.4rem 1rem',
                    gap: '0.75rem',
                    boxShadow: 'var(--shadow)',
                  }}
                >
                  {/* Database Catalog Sidebar Toggle */}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowSchema(!showSchema)}
                    style={{
                      padding: '0.4rem 0.75rem',
                      borderRadius: '16px',
                      fontSize: '0.8rem',
                      background: showSchema ? 'rgba(59,130,246,0.1)' : 'var(--surface-2)',
                      borderColor: showSchema ? 'var(--accent)' : 'var(--border)',
                      color: showSchema ? 'white' : 'var(--muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                    title="Toggle Schema Explorer Sidebar"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <ellipse cx="12" cy="5" rx="9" ry="3"/>
                      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                    </svg>
                    {showSchema ? 'Hide Catalog' : 'Catalog'}
                  </button>

                  {/* Database Picker Dropdown */}
                  <select
                    value={connectionId}
                    onChange={(e) => setConnectionId(e.target.value)}
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: '16px',
                      color: 'var(--text)',
                      padding: '0.4rem 0.75rem',
                      fontSize: '0.8rem',
                      outline: 'none',
                      cursor: 'pointer',
                      maxWidth: '160px',
                    }}
                  >
                    {connections.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.type})
                      </option>
                    ))}
                  </select>

                  {/* Input Text Box */}
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question about database tables or aggregates..."
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text)',
                      fontSize: '0.95rem',
                      outline: 'none',
                      padding: '0.5rem 0',
                    }}
                    required
                    disabled={loading}
                  />

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                      borderRadius: '50%',
                      width: '38px',
                      height: '38px',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                    disabled={loading || !question.trim()}
                  >
                    {loading ? (
                      <span
                        style={{
                          width: '16px',
                          height: '16px',
                          border: '2px solid white',
                          borderTopColor: 'transparent',
                          borderRadius: '50%',
                          animation: 'spin 0.8s linear infinite',
                        }}
                      />
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
