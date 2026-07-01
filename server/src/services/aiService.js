import OpenAI from 'openai';
import { env } from '../config/env.js';

const openai = new OpenAI({ apiKey: env.openaiApiKey });

function formatSchema(schema) {
  const byTable = {};
  for (const col of schema.columns) {
    const key = `${col.table_schema}.${col.table_name}`;
    if (!byTable[key]) byTable[key] = [];
    byTable[key].push(`${col.column_name} (${col.data_type})`);
  }
  return Object.entries(byTable)
    .map(([table, cols]) => `${table}: ${cols.join(', ')}`)
    .join('\n');
}

export async function generateSqlAndInsights({ question, schema, dbType }) {
  const schemaText = formatSchema(schema);

  const response = await openai.chat.completions.create({
    model: env.openaiModel,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are a data analyst for a SaaS analytics product. Given a database schema and a natural language question, produce:
1. A safe read-only SQL query (${dbType} dialect)
2. A brief executive summary of what the query answers
3. The best chart type: bar, line, pie, or table
4. Chart column mapping keys from result columns

Rules:
- ONLY SELECT queries. No modifications.
- Use schema.table when needed.
- Limit results to 100 rows unless aggregation makes sense.
- Return valid JSON with keys: sql, summary, chartType, chartConfig
- chartConfig: { xKey, yKey, labelKey, valueKey } — use null for unused keys`,
      },
      {
        role: 'user',
        content: `Database type: ${dbType}\n\nSchema:\n${schemaText}\n\nQuestion: ${question}`,
      },
    ],
    temperature: 0.2,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No response from AI');

  const parsed = JSON.parse(content);
  return {
    sql: parsed.sql,
    summary: parsed.summary,
    chartType: parsed.chartType || 'table',
    chartConfig: parsed.chartConfig || {},
  };
}

export async function summarizeResults({ question, sql, columns, rows, priorSummary }) {
  const sample = rows.slice(0, 10);
  const response = await openai.chat.completions.create({
    model: env.openaiModel,
    messages: [
      {
        role: 'system',
        content:
          'You summarize query results for business users. Be concise, highlight trends, outliers, and actionable insights. Use plain language.',
      },
      {
        role: 'user',
        content: `Question: ${question}\nSQL: ${sql}\nColumns: ${columns.join(', ')}\nRow count: ${rows.length}\nSample data: ${JSON.stringify(sample)}\nInitial summary: ${priorSummary}\n\nProvide an enhanced summary with key findings.`,
      },
    ],
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content || priorSummary;
}

export function inferChartFromData(rows, columns) {
  if (!rows.length || !columns.length) {
    return { chartType: 'table', chartConfig: {} };
  }

  const numericCols = columns.filter((col) =>
    rows.some((row) => typeof row[col] === 'number' || (!isNaN(parseFloat(row[col])) && isFinite(row[col])))
  );
  const stringCols = columns.filter((col) => !numericCols.includes(col));

  if (numericCols.length >= 1 && stringCols.length >= 1) {
    return {
      chartType: 'bar',
      chartConfig: { xKey: stringCols[0], yKey: numericCols[0], labelKey: stringCols[0], valueKey: numericCols[0] },
    };
  }

  if (numericCols.length >= 2) {
    return {
      chartType: 'line',
      chartConfig: { xKey: columns[0], yKey: numericCols[0], labelKey: columns[0], valueKey: numericCols[0] },
    };
  }

  return { chartType: 'table', chartConfig: {} };
}
