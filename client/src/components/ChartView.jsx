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
  '#6366F1', // AI Purple (secondary)
  '#89ceff', // Electric Blue (tertiary-fixed-dim)
  '#bec7db', // Slate / Primary
  '#3131c0', // secondary-container
  '#10b981', // Emerald / Success
  '#f59e0b', // Amber / Warning
  '#ffb4ab', // Rose / Error
  '#c9e6ff', // tertiary-fixed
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
      <div className="bg-surface-container-low/95 backdrop-blur-md border border-outline-variant p-md rounded-xl shadow-2xl">
        <p className="font-title-md text-body-md font-semibold text-on-surface mb-sm">
          {getTooltipTitle(label, payload)}
        </p>
        {payload.map((item, idx) => (
          <div key={idx} className="flex items-center gap-sm font-body-md text-xs text-on-surface-variant mt-sm">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color || '#6366F1' }} />
            <span className="text-on-surface-variant font-medium">{item.name}:</span>
            <span className="font-bold text-on-surface ml-auto font-data-mono">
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
    return <p className="text-on-surface-variant font-body-md">No data to visualize.</p>;
  }

  // Pre-defined SVG gradients for premium glowing fills
  const chartGradients = (
    <svg style={{ height: 0, width: 0, position: 'absolute' }}>
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
          <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.9} />
          <stop offset="95%" stopColor="#89ceff" stopOpacity={0.4} />
        </linearGradient>
      </defs>
    </svg>
  );

  const controls = (
    <div className="flex flex-wrap justify-between items-center gap-md p-md bg-surface-container border border-outline-variant rounded-xl mb-md">
      {/* Toggle Buttons for Chart Types */}
      <div className="flex bg-surface-container-lowest/50 p-[2px] rounded-lg border border-outline-variant">
        {['table', 'bar', 'line', 'area', 'pie'].map((type) => (
          <button
            key={type}
            type="button"
            className={`px-md py-sm font-label-sm text-xs font-semibold uppercase tracking-wider rounded-md transition-all duration-150 ${
              localChartType === type
                ? 'bg-[#6366F1] text-white shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
            }`}
            onClick={() => setLocalChartType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Axis Selection Dropdowns */}
      {localChartType !== 'table' && (
        <div className="flex gap-md flex-wrap">
          <div className="flex items-center gap-sm">
            <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">X-Axis / Slice:</span>
            <select
              value={localXKey}
              onChange={(e) => setLocalXKey(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg px-sm py-xs font-body-md text-xs text-on-surface outline-none cursor-pointer focus:border-[#6366F1]"
            >
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-sm">
            <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">Y-Axis / Value:</span>
            <select
              value={localYKey}
              onChange={(e) => setLocalYKey(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg px-sm py-xs font-body-md text-xs text-on-surface outline-none cursor-pointer focus:border-[#6366F1]"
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
      <div className="w-full">
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#273647" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatYAxis} domain={[0, 'auto']} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: 12, fontFamily: 'Inter' }} />
            <Bar name={localYKey} dataKey={localYKey} fill="url(#barGradient)" maxBarSize={40} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'line' && localXKey && localYKey) {
    return (
      <div className="w-full">
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#273647" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatYAxis} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: 12, fontFamily: 'Inter' }} />
            <Line name={localYKey} type="monotone" dataKey={localYKey} stroke="#6366F1" strokeWidth={2.5} dot={{ r: 2, fill: '#89ceff' }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'area' && localXKey && localYKey) {
    return (
      <div className="w-full">
        {chartGradients}
        {controls}
        <ResponsiveContainer width="100%" height={360}>
          <AreaChart data={data} margin={{ top: 15, right: 15, left: 15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#273647" vertical={false} />
            <XAxis dataKey={localXKey} stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatXAxis} />
            <YAxis stroke="#8f9097" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickFormatter={formatYAxis} domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: 10, fontSize: 12, fontFamily: 'Inter' }} />
            <Area name={localYKey} type="monotone" dataKey={localYKey} stroke="#6366F1" strokeWidth={2} fill="url(#areaGradient)" activeDot={{ r: 6 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (localChartType === 'pie' && localXKey && localYKey) {
    return (
      <div className="w-full">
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
              labelLine={false}
              style={{ fontSize: 11, fontFamily: 'Inter', fill: '#d4e4fa' }}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="#051424" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 12, fontFamily: 'Inter' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Fallback to table view with pagination & sorting
  return (
    <div className="w-full">
      {controls}
      <div className="overflow-x-auto border border-outline-variant rounded-xl bg-surface-container-lowest">
        <table className="w-full border-collapse text-body-md text-on-surface">
          <thead>
            <tr className="bg-surface-container-high border-b border-outline-variant">
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => toggleSort(col)}
                  className="text-left px-lg py-md font-label-sm text-xs font-semibold uppercase tracking-wider text-on-surface-variant cursor-pointer select-none hover:bg-surface-container-highest/50 transition-colors duration-150"
                >
                  <div className="flex items-center gap-xs">
                    {col}
                    <span className={`text-[10px] ${sortColumn === col ? 'text-tertiary font-bold' : 'text-on-surface-variant/40'}`}>
                      {getSortIndicator(col)}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {paginatedData.map((row, i) => (
              <tr
                key={i}
                className="hover:bg-surface-container-low/40 transition-colors duration-100"
              >
                {columns.map((col, cIdx) => (
                  <td
                    key={col}
                    className={`px-lg py-md font-body-md text-sm ${
                      cIdx === 0 ? 'text-on-surface font-medium' : 'font-data-mono text-on-surface-variant'
                    }`}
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
        <div className="flex flex-wrap justify-between items-center mt-md gap-md">
          <span className="font-body-md text-xs text-on-surface-variant">
            Showing {(currentPage - 1) * 10 + 1} - {Math.min(currentPage * 10, sortedData.length)} of {sortedData.length} entries
          </span>
          <div className="flex gap-sm items-center">
            <button
              className="px-md py-sm rounded-lg border border-outline text-on-surface hover:bg-surface-container-highest transition-colors font-body-md text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="font-body-md text-xs text-on-surface font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-md py-sm rounded-lg border border-outline text-on-surface hover:bg-surface-container-highest transition-colors font-body-md text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed"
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
