import { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = [
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#a855f7', // Violet
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
];

function normalizeRows(rows, config) {
  return rows.map((row) => {
    const out = { ...row };
    if (config?.yKey && out[config.yKey] != null) {
      out[config.yKey] = Number(out[config.yKey]) || 0;
    }
    if (config?.valueKey && out[config.valueKey] != null) {
      out[config.valueKey] = Number(out[config.valueKey]) || 0;
    }
    return out;
  });
}

const getTooltipTitle = (label, payload) => {
  if (label && (typeof label === 'string' || typeof label === 'number')) {
    return label;
  }
  if (payload && payload.length > 0) {
    const item = payload[0];
    if (item.name && (typeof item.name === 'string' || typeof item.name === 'number')) {
      return item.name;
    }
    const row = item.payload;
    if (row) {
      const keys = Object.keys(row);
      for (const key of keys) {
        if (typeof row[key] === 'string' || typeof row[key] === 'number') {
          return row[key];
        }
      }
    }
  }
  return '';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: 'rgba(18, 24, 32, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid var(--border)',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <p style={{ margin: '0 0 0.35rem', fontWeight: 600, fontSize: '0.85rem', color: 'white' }}>
          {getTooltipTitle(label, payload)}
        </p>
        {payload.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#93c5fd', marginTop: '0.25rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color || '#3b82f6' }} />
            <span style={{ color: 'var(--muted)' }}>{item.name}:</span>
            <span style={{ fontWeight: 650, color: 'white' }}>
              {typeof item.value === 'number' ? item.value.toLocaleString() : item.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ChartView({ chartType, chartConfig, columns, rows }) {
  const [localChartType, setLocalChartType] = useState(chartType || 'table');
  const [localXKey, setLocalXKey] = useState(chartConfig?.xKey || columns[0] || '');
  const [localYKey, setLocalYKey] = useState(chartConfig?.yKey || chartConfig?.valueKey || columns[1] || '');

  // Table sorting states
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  // Table pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Sync state with incoming props
  useEffect(() => {
    setLocalChartType(chartType || 'table');
    setLocalXKey(chartConfig?.xKey || columns[0] || '');
    setLocalYKey(chartConfig?.yKey || chartConfig?.valueKey || columns[1] || '');
    setSortColumn(null);
    setCurrentPage(1);
  }, [chartType, chartConfig, columns, rows]);

  // Reset pagination on sort or data change
  useEffect(() => {
    setCurrentPage(1);
  }, [sortColumn, sortDirection, rows]);

  const data = useMemo(() => {
    return normalizeRows(rows, { yKey: localYKey, valueKey: localYKey });
  }, [rows, localYKey]);

  const sortedData = useMemo(() => {
    const rawData = [...data];
    if (!sortColumn) return rawData;

    rawData.sort((a, b) => {
      const valA = a[sortColumn];
      const valB = b[sortColumn];

      if (valA == null) return 1;
      if (valB == null) return -1;

      const numA = Number(valA);
      const numB = Number(valB);
      if (!isNaN(numA) && !isNaN(numB)) {
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
      if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return rawData;
  }, [data, sortColumn, sortDirection]);

  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * 10;
    return sortedData.slice(startIdx, startIdx + 10);
  }, [sortedData, currentPage]);

  const totalPages = Math.ceil(sortedData.length / 10);

  const toggleSort = (col) => {
    if (sortColumn === col) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  const getSortIndicator = (col) => {
    if (sortColumn !== col) return ' ↕';
    return sortDirection === 'asc' ? ' ▲' : ' ▼';
  };

  // Reusable formatters for axes to prevent visual overlap & improve aesthetics
  const formatYAxis = (val) => {
    if (val == null) return '';
    const num = Number(val);
    if (isNaN(num)) return val;
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(0)}K`;
    return num.toLocaleString();
  };

  const formatXAxis = (val) => {
    if (val == null) return '';
    const str = String(val);
    if (str.length > 15) return `${str.slice(0, 12)}...`;
    return str;
  };

  if (!rows.length) {
    return <p style={{ color: 'var(--muted)' }}>No data to visualize.</p>;
  }

  // Pre-defined SVG gradients for premium glowing fills
  const chartGradients = (
    <svg style={{ height: 0, width: 0, position: 'absolute' }}>
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9} />
          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.4} />
        </linearGradient>
      </defs>
    </svg>
  );

  const controls = (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.75rem 1rem',
        background: 'var(--surface-2)',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        marginBottom: '1.25rem',
      }}
    >
      {/* Toggle Buttons for Chart Types */}
      <div style={{ display: 'flex', background: 'rgba(0,0,0,0.15)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border)' }}>
        {['table', 'bar', 'line', 'area', 'pie'].map((type) => (
          <button
            key={type}
            type="button"
            style={{
              padding: '0.35rem 0.75rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              background: localChartType === type ? 'var(--accent)' : 'transparent',
              color: localChartType === type ? 'white' : 'var(--muted)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'background 0.15s, color 0.15s',
            }}
            onClick={() => setLocalChartType(type)}
          >
            {type.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Axis Selection Dropdowns */}
      {localChartType !== 'table' && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>X-Axis / Slice:</span>
            <select
              value={localXKey}
              onChange={(e) => setLocalXKey(e.target.value)}
              style={{
                padding: '0.3rem 0.5rem',
                fontSize: '0.8rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                color: 'var(--text)',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Y-Axis / Value:</span>
            <select
              value={localYKey}
              onChange={(e) => setLocalYKey(e.target.value)}
              style={{
                padding: '0.3rem 0.5rem',
                fontSize: '0.8rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                color: 'var(--text)',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );

  if (localChartType === 'bar' && localXKey && localYKey) {
    return (
      <div>
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatYAxis} domain={[0, 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" />
            <Bar name={localYKey} dataKey={localYKey} fill="url(#barGradient)" maxBarSize={45} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'line' && localXKey && localYKey) {
    return (
      <div>
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatYAxis} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" />
            <Line name={localYKey} type="monotone" dataKey={localYKey} stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'area' && localXKey && localYKey) {
    return (
      <div>
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <AreaChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8b9bb0" tick={{ fontSize: 11 }} tickFormatter={formatYAxis} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" />
            <Area name={localYKey} type="monotone" dataKey={localYKey} stroke="#3b82f6" strokeWidth={2} fill="url(#areaGradient)" activeDot={{ r: 6 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'pie' && localXKey && localYKey) {
    return (
      <div>
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <PieChart>
            <Pie
              data={data}
              dataKey={localYKey}
              nameKey={localXKey}
              cx="50%"
              cy="47%"
              innerRadius={70}
              outerRadius={105}
              paddingAngle={3}
              label={({ name, percent }) => `${formatXAxis(name)} (${(percent * 100).toFixed(0)}%)`}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="var(--surface)" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Fallback to table view with pagination & sorting
  return (
    <div>
      {controls}
      <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)' }}>
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => toggleSort(col)}
                  style={{
                    textAlign: 'left',
                    padding: '0.75rem 1rem',
                    borderBottom: '1px solid var(--border)',
                    color: 'var(--text)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    userSelect: 'none',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {col}
                    <span style={{ fontSize: '0.7rem', color: sortColumn === col ? 'var(--accent)' : 'var(--muted)' }}>
                      {getSortIndicator(col)}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, i) => (
              <tr
                key={i}
                style={{
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                  transition: 'background-color 0.1s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)')}
              >
                {columns.map((col) => (
                  <td
                    key={col}
                    style={{
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid var(--border)',
                      fontFamily: col === columns[0] ? 'inherit' : "'JetBrains Mono', monospace",
                      color: col === columns[0] ? 'var(--text)' : 'var(--muted)',
                    }}
                  >
                    {row[col] != null
                      ? typeof row[col] === 'number'
                        ? row[col].toLocaleString()
                        : String(row[col])
                      : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
            Showing {(currentPage - 1) * 10 + 1} - {Math.min(currentPage * 10, sortedData.length)} of {sortedData.length} entries
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span style={{ fontSize: '0.8rem', color: 'var(--text)' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
