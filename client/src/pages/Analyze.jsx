import { useEffect, useState, useRef } from 'react';
import { connectionsApi, analyticsApi } from '../api/client';
import ChartView from '../components/ChartView';
import Markdown from '../components/Markdown';

const EXAMPLE_QUESTIONS = [
  'What were monthly sales for the last 12 months?',
  'Which menu items generated the most revenue?',
  'Show order volume by day of week',
  'What are the top restaurant categories by revenue?',
];

const LOADING_PHASES = [
  'Parsing natural language analytical intent...',
  'Scanning schema catalog constraints and tables...',
  'Compiling secure, read-only SQL script...',
  'Executing query transaction on database connection...',
  'Calculating statistics and aggregates...',
  'Generating interactive Recharts visual plot...',
  'Formulating executive business summary...',
];

export default function Analyze() {
  const [connections, setConnections] = useState([]);
  const [connectionId, setConnectionId] = useState('');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]); // chat history
  const [expandedChart, setExpandedChart] = useState(null); // focused analysis
  const [loadingPhase, setLoadingPhase] = useState(0);

  // Drag-to-resize states
  const [leftWidth, setLeftWidth] = useState(60); // left panel percentage
  const [isResizing, setIsResizing] = useState(false);
  const chatScrollRef = useRef(null);

  const loadWorkspaceData = () => {
    Promise.all([connectionsApi.list(), analyticsApi.history()])
      .then(([connRes, histRes]) => {
        setConnections(connRes.data.connections);
        if (connRes.data.connections.length && !connectionId) {
          setConnectionId(connRes.data.connections[0]._id);
        }
        
        // Reconstruct chat history
        const sorted = [...histRes.data.analyses].reverse();
        const formattedMessages = [];
        sorted.forEach(a => {
          formattedMessages.push({ id: a._id + '_user', type: 'user', text: a.question });
          if (a.type === 'chat') {
            formattedMessages.push({ id: a._id, type: 'chat', text: a.summary });
          } else {
            formattedMessages.push({ id: a._id, type: 'analytics', result: a });
          }
        });
        setMessages(formattedMessages);
        
        // Auto scroll to bottom
        setTimeout(() => {
          if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
          }
        }, 100);
      })
      .catch((err) => console.error('Failed to load workspace logs', err));
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  // Cycle loader progress strings
  useEffect(() => {
    let interval;
    if (loading) {
      setLoadingPhase(0);
      interval = setInterval(() => {
        setLoadingPhase((p) => (p + 1) % LOADING_PHASES.length);
      }, 1200);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loading]);

  // Drag divider mouse listeners
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const workspace = document.getElementById('analyze-workspace-container');
      if (!workspace) return;
      const rect = workspace.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      let newPercentage = (relativeX / rect.width) * 100;
      
      // Enforce healthy min/max widths
      if (newPercentage < 40) newPercentage = 40;
      if (newPercentage > 85) newPercentage = 85;
      
      setLeftWidth(newPercentage);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleAsk = async (e, directQuestion = null) => {
    e?.preventDefault();
    const q = (directQuestion || question).trim();
    if (!connectionId || !q) return;
    
    // Add user message optimistically
    const tempUserId = Date.now() + '_user';
    setMessages(prev => [...prev, { id: tempUserId, type: 'user', text: q }]);
    setQuestion('');
    setLoading(true);
    setError('');
    
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 50);

    try {
      const { data } = await analyticsApi.ask({ connectionId, question: q });
      
      if (data.response?.type === 'chat') {
        setMessages(prev => [...prev, { id: data.response.id, type: 'chat', text: data.response.message }]);
      } else {
        const analysis = data.response?.analysis || data.analysis;
        setMessages(prev => [...prev, { id: analysis.id || analysis._id, type: 'analytics', result: analysis }]);
        setExpandedChart(analysis); // auto-expand new charts
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed');
    } finally {
      setLoading(false);
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 50);
    }
  };

  return (
    <>
      <style>{`
        @keyframes progress-move {
          0% { left: -100%; width: 50%; }
          50% { width: 70%; }
          100% { left: 100%; width: 50%; }
        }
        .animate-progress-bar { animation: progress-move 2s infinite linear; }
        .chat-scroll-area { scroll-behavior: smooth; }
      `}</style>

      {/* Full viewport layout */}
      <div className="fixed inset-0 md:left-64 top-0 bottom-0 right-0 flex flex-col overflow-hidden" style={{ paddingBottom: '88px' }}>
        
        {/* Error Alert */}
        {error && (
          <div className="mx-xl mt-lg shrink-0 bg-error-container/20 border border-error/40 text-[#ffb4ab] rounded-lg px-md py-sm font-body-md text-sm flex items-center gap-xs animate-in fade-in z-50">
            <span className="material-symbols-outlined text-base">error</span>
            {error}
          </div>
        )}

        <div id="analyze-workspace-container" className="flex-1 overflow-hidden px-xl pt-xl flex gap-gutter relative">
          
          {/* ══ LEFT COLUMN: Chat History ══ */}
          <div 
            className="flex flex-col gap-gutter overflow-hidden h-full transition-[width] duration-75 relative rounded-xl border border-[#334155] bg-[#0f172a]/50"
            style={{ width: expandedChart ? `${leftWidth}%` : '100%' }}
          >
            <div ref={chatScrollRef} className="flex-1 overflow-y-auto chat-scroll-area p-xl flex flex-col gap-lg">
              
              {messages.length === 0 && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-200">
                  <div className="relative w-16 h-16 flex items-center justify-center mb-lg">
                    <div className="absolute inset-0 rounded-full animate-spin" style={{ animationDuration: '8s', border: '2px dashed rgba(137,206,255,0.25)' }} />
                    <div className="absolute inset-2 rounded-full" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(0,138,196,0.2))', border: '1px solid rgba(99,102,241,0.3)' }} />
                    <span className="material-symbols-outlined text-3xl relative z-10" style={{ fontVariationSettings: "'FILL' 1", color: '#89ceff' }}>auto_awesome</span>
                  </div>
                  <h2 className="font-headline-lg text-2xl font-bold tracking-tight mb-sm text-center" style={{ background: 'linear-gradient(135deg, #dae2f8 0%, #89ceff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    AI Business Analyst
                  </h2>
                  <p className="font-body-md text-sm text-on-surface-variant leading-relaxed max-w-[480px] text-center mb-xl">
                    Select a connection and type a natural language question below. The system will compile SQL and visualize key findings automatically.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm w-full max-w-[700px]">
                    {EXAMPLE_QUESTIONS.map((q, i) => (
                      <button
                        key={q}
                        onClick={() => handleAsk(null, q)}
                        className="group flex flex-col items-start gap-sm p-md rounded-xl text-left transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
                        style={{ background: 'rgba(28,43,60,0.6)', border: '1px solid rgba(69,71,76,0.4)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.45)'; e.currentTarget.style.background = 'rgba(99,102,241,0.08)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(69,71,76,0.4)'; e.currentTarget.style.background = 'rgba(28,43,60,0.6)'; }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-data-mono text-[10px] font-bold px-xs py-[2px] rounded" style={{ color: '#89ceff', background: 'rgba(0,138,196,0.12)', border: '1px solid rgba(0,138,196,0.2)' }}>
                            Q{i + 1}
                          </span>
                          <span className="material-symbols-outlined text-[14px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#89ceff' }}>
                            north_east
                          </span>
                        </div>
                        <p className="w-full font-body-md text-xs font-semibold text-on-surface-variant group-hover:text-on-surface transition-colors leading-relaxed">
                          {q}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Messages */}
              {messages.map((msg, idx) => {
                if (msg.type === 'user') {
                  return (
                    <div key={msg.id || idx} className="flex justify-end animate-in slide-in-from-right-4 fade-in duration-300">
                      <div className="max-w-[75%] bg-[#6366F1] text-white px-lg py-sm rounded-2xl rounded-tr-sm shadow-lg font-body-md text-sm leading-relaxed">
                        {msg.text}
                      </div>
                    </div>
                  );
                }
                
                if (msg.type === 'chat') {
                  return (
                    <div key={msg.id || idx} className="flex justify-start gap-sm animate-in slide-in-from-left-4 fade-in duration-300">
                      <div className="w-8 h-8 rounded-full bg-[#1e293b] border border-[#334155] flex items-center justify-center shrink-0 mt-1 shadow-md">
                        <span className="material-symbols-outlined text-[#89ceff] text-[16px]">auto_awesome</span>
                      </div>
                      <div className="max-w-[85%] bg-[#1E293B]/80 border border-[#334155] text-on-surface px-lg py-md rounded-2xl rounded-tl-sm shadow-lg font-body-md text-sm leading-relaxed backdrop-blur-md">
                        <Markdown content={msg.text} />
                      </div>
                    </div>
                  );
                }

                if (msg.type === 'analytics') {
                  const res = msg.result;
                  const suggestions = res.suggestions?.length ? res.suggestions : [
                    'Show a detailed table breakdown',
                    'Compare this to previous period'
                  ];

                  return (
                    <div key={res.id || res._id} className="flex justify-start gap-sm animate-in slide-in-from-left-4 fade-in duration-300">
                      <div className="w-8 h-8 rounded-full bg-[#1e293b] border border-[#334155] flex items-center justify-center shrink-0 mt-1 shadow-md">
                        <span className="material-symbols-outlined text-[#89ceff] text-[16px]">bar_chart</span>
                      </div>
                      <div className="max-w-[90%] md:max-w-[85%] bg-[#1E293B]/90 border border-[#334155] rounded-2xl rounded-tl-sm shadow-[0_4px_24px_rgba(2,6,23,0.4)] overflow-hidden flex flex-col backdrop-blur-xl">
                        
                        <div className="p-md border-b border-[#334155]/60 bg-[#0f172a]/40">
                          <h4 className="font-title-md text-sm font-semibold text-on-surface mb-xs flex items-center gap-xs">
                            <span className="w-2 h-2 rounded-full bg-[#10b981]"></span> Data Analyzed
                          </h4>
                          <div className="font-body-md text-sm text-on-surface-variant line-clamp-2">
                            <Markdown content={res.summary.split('\n')[0]} />
                          </div>
                        </div>
                        
                        <div className="h-[220px] w-full bg-[#0a0f18] p-sm pointer-events-none relative overflow-hidden flex items-center justify-center">
                          <div className="absolute inset-0 opacity-50 scale-105">
                            <ChartView chartType={res.chartType} chartConfig={res.chartConfig} columns={res.columns} rows={res.rows} />
                          </div>
                          {/* Overlay gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f18] via-transparent to-transparent opacity-80" />
                          <button 
                            onClick={() => setExpandedChart(res)}
                            className="relative z-10 pointer-events-auto bg-[#6366F1] hover:bg-[#4f46e5] text-white px-lg py-sm rounded-full shadow-xl font-title-md text-sm font-bold flex items-center gap-sm transition-transform hover:scale-105"
                          >
                            Expand Full Chart
                            <span className="material-symbols-outlined text-[18px]">open_in_full</span>
                          </button>
                        </div>
                        
                        <div className="p-sm bg-[#1e293b] border-t border-[#334155]/60">
                          <div className="flex flex-wrap gap-xs">
                            {suggestions.slice(0, 3).map((s, i) => (
                              <button 
                                key={i}
                                onClick={() => handleAsk(null, s)}
                                className="bg-[#0f172a] hover:bg-[#334155] text-on-surface-variant hover:text-on-surface text-[11px] font-semibold px-sm py-1 rounded-full border border-[#334155] transition-colors truncate max-w-[200px]"
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                }
                return null;
              })}

              {loading && (
                <div className="flex justify-start gap-sm animate-in fade-in">
                   <div className="w-8 h-8 rounded-full bg-[#1e293b] border border-[#334155] flex items-center justify-center shrink-0 mt-1 shadow-md">
                      <span className="material-symbols-outlined text-[#89ceff] text-[16px] animate-pulse">auto_awesome</span>
                   </div>
                   <div className="bg-[#1E293B]/80 border border-[#334155] px-lg py-sm rounded-2xl rounded-tl-sm flex flex-col gap-sm min-w-[240px]">
                      <div className="flex items-center gap-1 opacity-60">
                        <span className="w-1.5 h-1.5 bg-[#89ceff] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#89ceff] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#89ceff] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <p className="font-body-md text-xs text-[#89ceff]">{LOADING_PHASES[loadingPhase]}</p>
                   </div>
                </div>
              )}
            </div>
          </div>

          {/* ══ DRAGGABLE DIVIDER ══ */}
          {expandedChart && (
            <div
              onMouseDown={() => setIsResizing(true)}
              className="w-[6px] hover:w-[10px] h-full cursor-col-resize flex-shrink-0 transition-all select-none flex items-center justify-center group z-20"
              style={{ background: isResizing ? 'rgba(137,206,255,0.15)' : 'transparent' }}
            >
              <div className="w-[2px] h-20 rounded bg-outline-variant/60 group-hover:bg-tertiary/80 transition-colors" />
            </div>
          )}

          {/* ══ RIGHT COLUMN: Expanded Chart Area ══ */}
          {expandedChart && (
            <div 
              className="flex flex-col overflow-hidden h-full flex-shrink-0 bg-[#1E293B] border border-[#334155] rounded-xl shadow-[0_4px_24px_rgba(2,6,23,0.4)] relative animate-in slide-in-from-right-8 duration-300"
              style={{ width: `${100 - leftWidth}%` }}
            >
              <div className="px-lg py-sm border-b border-[#334155] flex items-center justify-between shrink-0 bg-[#0f172a]/60 backdrop-blur-md z-10 relative">
                <div className="min-w-0 pr-md">
                  <h3 className="font-title-md text-sm text-on-surface font-bold truncate">Analytics View</h3>
                  <p className="font-body-md text-xs text-on-surface-variant mt-[2px] truncate">{expandedChart.question}</p>
                </div>
                <button
                  onClick={() => setExpandedChart(null)}
                  className="w-8 h-8 rounded hover:bg-[#334155] text-on-surface-variant hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-lg flex flex-col gap-xl">
                <div className="w-full min-h-[420px] shrink-0 relative z-0">
                  <ChartView chartType={expandedChart.chartType} chartConfig={expandedChart.chartConfig} columns={expandedChart.columns} rows={expandedChart.rows} />
                </div>
                
                <div className="bg-[#0f172a]/50 border border-[#334155] rounded-xl p-md">
                  <div className="flex items-center gap-sm mb-sm border-b border-[#334155] pb-sm">
                    <span className="material-symbols-outlined text-[#89ceff] text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                    <h3 className="font-title-md text-sm font-bold" style={{ background: 'linear-gradient(135deg, #bec7db 0%, #89ceff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      Executive Insights
                    </h3>
                  </div>
                  <div className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                    <Markdown content={expandedChart.summary} />
                  </div>
                </div>

                <div className="bg-[#0f172a]/50 border border-[#334155] rounded-xl p-md">
                   <details className="group">
                      <summary className="flex items-center justify-between cursor-pointer list-none font-title-md text-sm font-semibold text-on-surface-variant group-hover:text-on-surface transition-colors">
                        <div className="flex items-center gap-sm">
                          <span className="material-symbols-outlined text-[#6366F1] text-[18px]">database</span>
                          View SQL Query
                        </div>
                        <span className="material-symbols-outlined group-open:rotate-180 transition-transform">expand_more</span>
                      </summary>
                      <div className="pt-sm mt-sm border-t border-[#334155]">
                        <pre className="font-data-mono text-xs text-[#89ceff] bg-[#090e17] p-sm rounded border border-[#334155] overflow-x-auto">
                          {expandedChart.sql}
                        </pre>
                      </div>
                   </details>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom Chat Bar */}
      <div className="fixed bottom-0 left-0 md:left-64 right-0 z-30" style={{ background: 'linear-gradient(to top, rgba(15,23,42,1) 60%, transparent)', padding: '12px 24px 16px' }}>
        <div className="relative w-full max-w-[896px] mx-auto group">
          <div className="absolute inset-0 bg-gradient-to-r from-[#6366F1]/20 to-[#008ac4]/20 blur-xl rounded-full opacity-50 group-focus-within:opacity-100 transition-opacity duration-500" />
          <form
            onSubmit={handleAsk}
            className="relative flex items-center gap-md px-lg py-sm rounded-full focus-within:shadow-[0_0_20px_rgba(137,206,255,0.15)] transition-all duration-300"
            style={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(51,65,85,0.7)', backdropFilter: 'blur(20px)' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(137,206,255,0.4)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(51,65,85,0.7)'; }}
          >
            <select
              value={connectionId}
              onChange={(e) => setConnectionId(e.target.value)}
              className="border rounded-full text-on-surface px-md py-1.5 font-body-md text-xs font-medium outline-none cursor-pointer max-w-[140px] sm:max-w-[180px] truncate shrink-0 focus:border-tertiary"
              style={{ background: 'rgba(15,23,42,0.8)', borderColor: 'rgba(51,65,85,0.6)' }}
            >
              {connections.length === 0 && <option value="">No connections</option>}
              {connections.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>

            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about your database... e.g., 'hello' or 'Show me order volume'"
              required
              disabled={loading}
              className="flex-1 min-w-0 bg-transparent border-none focus:ring-0 text-on-surface font-body-md text-sm placeholder-on-surface-variant/50 focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading || (!question.trim() && !loading)}
              className="shrink-0 rounded-full p-xs flex items-center justify-center transition-colors disabled:opacity-40"
              style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.6)' }}
            >
              {loading
                ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <span className="material-symbols-outlined text-on-surface-variant text-[18px]">keyboard_return</span>
              }
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
