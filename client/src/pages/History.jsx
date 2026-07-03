import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { analyticsApi } from '../api/client';
import ChartView from '../components/ChartView';
import Markdown from '../components/Markdown';

export default function History() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedId = searchParams.get('id');

  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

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

  // Filter analyses by search query
  const filteredAnalyses = useMemo(() => {
    if (!searchQuery.trim()) return analyses;
    const lower = searchQuery.toLowerCase();
    return analyses.filter(
      (a) =>
        a.question.toLowerCase().includes(lower) ||
        (a.connectionId?.name && a.connectionId.name.toLowerCase().includes(lower))
    );
  }, [analyses, searchQuery]);

  // Paginated analyses
  const paginatedAnalyses = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredAnalyses.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredAnalyses, currentPage]);

  const totalPages = Math.ceil(filteredAnalyses.length / itemsPerPage);

  const handleOpenDetails = (id) => {
    setSearchParams({ id });
  };

  const handleCloseDetails = () => {
    setSearchParams({});
  };

  // Helper to determine category label based on question content
  const getCategoryTag = (question) => {
    const q = question.toLowerCase();
    if (q.includes('sale') || q.includes('revenue') || q.includes('cost') || q.includes('finance')) {
      return { text: 'Finance', bg: 'bg-purple-500/10 text-purple-400' };
    }
    if (q.includes('user') || q.includes('retention') || q.includes('cohort') || q.includes('active')) {
      return { text: 'Growth', bg: 'bg-emerald-500/10 text-emerald-400' };
    }
    return { text: 'Analytics', bg: 'bg-surface-container-highest text-on-surface-variant' };
  };

  // Render miniature chart sparkline based on type
  const renderSparkline = (chartType) => {
    if (chartType === 'bar' || chartType === 'area') {
      return (
        <div className="h-8 w-20 bg-surface-container-lowest rounded overflow-hidden flex items-end gap-[3px] p-[3px]">
          <div className="w-full h-[30%] bg-tertiary/50 rounded-t-[1px]"></div>
          <div className="w-full h-[55%] bg-tertiary/60 rounded-t-[1px]"></div>
          <div className="w-full h-[85%] bg-tertiary/80 rounded-t-[1px]"></div>
          <div className="w-full h-[65%] bg-tertiary/75 rounded-t-[1px]"></div>
          <div className="w-full h-[100%] bg-tertiary rounded-t-[1px]"></div>
        </div>
      );
    }
    if (chartType === 'line') {
      return (
        <div className="h-8 w-20 bg-surface-container-lowest rounded overflow-hidden relative">
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 40">
            <path d="M0,30 Q25,10 50,22 T100,5" fill="none" stroke="#89ceff" strokeWidth="2.5"></path>
          </svg>
        </div>
      );
    }
    if (chartType === 'pie') {
      return (
        <div className="h-8 w-20 bg-surface-container-lowest rounded overflow-hidden flex items-center justify-center">
          <svg className="w-6 h-6 rotate-[-90deg]" viewBox="0 0 32 32">
            <circle r="16" cx="16" cy="16" fill="transparent" stroke="#6366F1" strokeWidth="32" strokeDasharray="60 100" />
            <circle r="16" cx="16" cy="16" fill="transparent" stroke="#89ceff" strokeWidth="32" strokeDasharray="40 100" strokeDashoffset="-60" />
          </svg>
        </div>
      );
    }
    // table
    return (
      <div className="h-8 w-20 bg-surface-container-lowest rounded overflow-hidden flex flex-col justify-between p-[4px]">
        <div className="h-[3px] w-full bg-outline-variant/60 rounded-[1px]"></div>
        <div className="h-[3px] w-full bg-outline-variant/30 rounded-[1px]"></div>
        <div className="h-[3px] w-full bg-outline-variant/30 rounded-[1px]"></div>
        <div className="h-[3px] w-full bg-outline-variant/30 rounded-[1px]"></div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-on-surface-variant font-label-sm text-xs uppercase tracking-wider animate-pulse">
        <span className="material-symbols-outlined text-lg animate-spin mr-xs">autorenew</span>
        Loading history files...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg animate-in fade-in duration-200">
      {/* Page Header, search, and filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-md pb-lg border-b border-outline-variant/30">
        <div>
          <h2 className="font-display-lg text-display-lg font-bold text-on-surface mb-unit tracking-tight">Analysis History</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Review and manage your past AI-generated insights and queries.</p>
        </div>
        {/* Search Bar & Filter */}
        <div className="flex w-full md:w-auto gap-sm">
          <div className="relative w-full md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search queries..."
              className="w-full bg-surface-container-low border border-outline-variant rounded-md py-sm pl-10 pr-sm font-body-md text-on-surface focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all placeholder:text-on-surface-variant/50 focus:outline-none"
            />
          </div>
          <button className="bg-surface-container-low border border-outline-variant hover:bg-surface-container-highest text-on-surface rounded-md px-md py-sm flex items-center gap-xs transition-colors">
            <span className="material-symbols-outlined text-sm">filter_list</span>
            <span className="hidden md:inline font-label-sm text-xs font-semibold uppercase tracking-wider">Filter</span>
          </button>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-xl overflow-hidden shadow-[0_4px_20px_rgba(2,6,23,0.4)] relative">
        <div className="absolute inset-0 pointer-events-none rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-md text-on-surface">
            <thead>
              <tr className="bg-surface-container-highest border-b border-[#334155]">
                <th className="py-md px-lg font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Analysis Question / Intent</th>
                <th className="py-md px-lg font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider w-32">Visualization</th>
                <th className="py-md px-lg font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Database</th>
                <th className="py-md px-lg font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider w-32">Date</th>
                <th className="py-md px-lg font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider w-24 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]/50">
              {paginatedAnalyses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-xl text-center text-on-surface-variant font-body-md">
                    No matching historical analyses found.
                  </td>
                </tr>
              ) : (
                paginatedAnalyses.map((a) => {
                  const tag = getCategoryTag(a.question);
                  return (
                    <tr key={a._id} className="hover:bg-[#6366F1]/5 transition-colors group">
                      <td className="py-md px-lg">
                        <div className="flex items-start gap-sm">
                          <span className="material-symbols-outlined text-[#6366F1] mt-1 text-sm select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                            auto_awesome
                          </span>
                          <div>
                            <p className="font-title-md text-sm text-on-surface font-semibold mb-1 leading-snug">{a.question}</p>
                            <div className="flex gap-2">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-label-sm font-semibold tracking-wider uppercase ${tag.bg}`}>
                                {tag.text}
                              </span>
                              {a.rowCount > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-label-sm bg-[#10b981]/10 text-[#86efac] font-semibold uppercase tracking-wider">
                                  {a.rowCount} rows
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-md px-lg align-middle">
                        {renderSparkline(a.chartType)}
                      </td>
                      <td className="py-md px-lg align-middle">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${a.connectionId?.type === 'mysql' ? 'bg-orange-400' : 'bg-blue-400'}`}></span>
                          <span className="font-data-mono text-xs text-on-surface-variant">
                            {a.connectionId?.name || 'Deleted DB'}
                          </span>
                        </div>
                      </td>
                      <td className="py-md px-lg align-middle font-data-mono text-xs text-on-surface-variant">
                        {new Date(a.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-md px-lg align-middle text-right">
                        <button
                          onClick={() => handleOpenDetails(a._id)}
                          className="px-md py-sm rounded bg-surface-container-high hover:bg-surface-container-highest border border-outline text-primary transition-all text-xs font-semibold group-hover:opacity-100 opacity-80"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        {totalPages > 1 && (
          <div className="bg-surface-container-highest border-t border-[#334155] p-md flex items-center justify-between">
            <span className="font-label-sm text-xs text-on-surface-variant font-semibold">
              Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredAnalyses.length)} of {filteredAnalyses.length} analyses
            </span>
            <div className="flex gap-sm">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-dim disabled:opacity-50 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-dim disabled:opacity-50 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail view Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-md bg-surface-dim/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-4xl max-h-[85vh] rounded-2xl flex flex-col border border-[#334155] shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-lg border-b border-outline-variant bg-[#0f172a]/60 flex justify-between items-start gap-md flex-shrink-0">
              <div>
                <span className="font-label-sm text-[10px] text-tertiary uppercase tracking-wider font-bold">Analysis Workspace Details</span>
                <h2 className="font-title-md text-body-lg font-bold text-on-surface leading-snug mt-1">
                  {selected.question}
                </h2>
              </div>
              <button
                onClick={handleCloseDetails}
                className="text-on-surface-variant hover:text-on-surface p-xs transition-colors rounded-lg bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant"
                title="Close"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Scrollable Canvas */}
            <div className="flex-1 overflow-y-auto p-lg custom-scroll space-y-lg">
              {/* Diagnostic KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-md">
                <div className="bg-surface-container-high/40 p-md rounded-xl border border-outline-variant flex flex-col gap-[2px]">
                  <span className="font-label-sm text-[9px] text-on-surface-variant/80 uppercase">Database Source</span>
                  <span className="font-body-md text-xs text-on-surface font-semibold truncate">{selected.connectionId?.name || 'Deleted DB'}</span>
                </div>
                <div className="bg-surface-container-high/40 p-md rounded-xl border border-outline-variant flex flex-col gap-[2px]">
                  <span className="font-label-sm text-[9px] text-on-surface-variant/80 uppercase">Date Created</span>
                  <span className="font-body-md text-xs text-on-surface font-semibold">{new Date(selected.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="bg-surface-container-high/40 p-md rounded-xl border border-outline-variant flex flex-col gap-[2px]">
                  <span className="font-label-sm text-[9px] text-on-surface-variant/80 uppercase">Visual Type</span>
                  <span className="font-body-md text-xs text-on-surface font-semibold uppercase">{selected.chartType || 'TABLE'}</span>
                </div>
                <div className="bg-surface-container-high/40 p-md rounded-xl border border-outline-variant flex flex-col gap-[2px]">
                  <span className="font-label-sm text-[9px] text-on-surface-variant/80 uppercase">Records Retrived</span>
                  <span className="font-body-md text-xs text-on-surface font-semibold">{selected.rowCount || 0} rows</span>
                </div>
              </div>

              {/* Executive Summary insights */}
              <div className="bg-surface-container-high/20 border border-[#334155] rounded-xl p-md shadow-sm">
                <h3 className="font-title-md text-base font-semibold text-on-surface flex items-center gap-xs pb-sm border-b border-[#334155] mb-md">
                  <span className="material-symbols-outlined text-[#6366F1] fill-[#6366F1] text-[18px]">auto_awesome</span>
                  Executive Summary Insights
                </h3>
                <div className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                  <Markdown content={selected.summary} />
                </div>
              </div>

              {/* Chart visualizations block */}
              <div className="bg-surface-container-high/20 border border-[#334155] rounded-xl p-md shadow-sm">
                <h3 className="font-title-md text-base font-semibold text-on-surface flex items-center gap-xs pb-sm border-b border-[#334155] mb-md">
                  <span className="material-symbols-outlined text-tertiary text-[18px]">monitoring</span>
                  Data Visualization Plot
                </h3>
                {selected.rows?.length > 0 ? (
                  <ChartView
                    chartType={selected.chartType}
                    chartConfig={selected.chartConfig}
                    columns={selected.columns}
                    rows={selected.rows}
                  />
                ) : (
                  <p className="font-body-md text-sm text-on-surface-variant text-center py-lg">No rows returned by the query.</p>
                )}
              </div>

              {/* SQL block */}
              <div className="bg-[#1E293B] border border-[#334155] rounded-xl overflow-hidden shadow-sm">
                <div className="bg-[#0f172a] px-md py-sm border-b border-[#334155] flex justify-between items-center">
                  <div className="flex items-center gap-xs">
                    <span className="material-symbols-outlined text-[#89ceff] text-[16px]">code</span>
                    <span className="font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Generated SQL Query</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(selected.sql)}
                    className="flex items-center gap-xs px-sm py-1 rounded-lg border border-outline text-primary hover:bg-surface-container-highest transition-colors font-body-md text-xs font-semibold"
                  >
                    <span className="material-symbols-outlined text-[14px]">content_copy</span>
                    Copy SQL
                  </button>
                </div>
                <pre className="bg-[#1E293B] p-md font-data-mono text-xs text-primary leading-relaxed overflow-x-auto whitespace-pre">
                  {selected.sql}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
