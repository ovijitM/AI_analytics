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

const isReasoningModel = (model) => {
  return model && (model.startsWith('o1') || model.startsWith('o3') || model.includes('gpt-5'));
};

export async function classifyQuery({ question, history = [] }) {
  const model = env.openaiModel || 'gpt-4o-mini';
  const isReasoning = isReasoningModel(model);

  const messages = [
    {
      role: 'system',
      content: `You are an AI assistant for a data analytics platform. Your job is to classify the user's input.
If the user is asking a casual question, greeting, or general question (e.g. "hello", "how are you?", "what can you do?"), classify it as "chat" and provide a helpful, friendly response.
If the user is asking a data or analytics related question (e.g. "what is the revenue", "show me top users", "how many..."), classify it as "analytics" and leave the message empty.
Return valid JSON with keys: type ("chat" or "analytics"), message (string, if type is chat).`,
    }
  ];

  for (const h of history) {
    messages.push({
      role: 'user',
      content: h.question,
    });
    if (h.type === 'chat') {
      messages.push({
        role: 'assistant',
        content: h.summary,
      });
    } else {
      messages.push({
        role: 'assistant',
        content: JSON.stringify({ sql: h.sql, summary: h.summary }),
      });
    }
  }

  messages.push({ role: 'user', content: question });

  const payload = { model, messages };
  if (!isReasoning) payload.temperature = 0.2;
  const isO1 = model.startsWith('o1');
  if (!isO1) payload.response_format = { type: 'json_object' };

  const response = await openai.chat.completions.create(payload);
  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No response from AI');

  const parsed = JSON.parse(content);
  return {
    type: parsed.type === 'chat' ? 'chat' : 'analytics',
    message: parsed.message || '',
  };
}


export async function generateSqlAndInsights({ question, schema, dbType, history = [] }) {
  const schemaText = formatSchema(schema);
  const model = env.openaiModel || 'gpt-4o-mini';
  const isReasoning = isReasoningModel(model);

  const messages = [
    {
      role: 'system',
      content: `You are a data analyst for a SaaS analytics product. Given a database schema, context of previous conversation history, and a new natural language question, produce:
1. A safe read-only SQL query (${dbType} dialect)
2. A brief executive summary of what the query answers
3. The best chart type: bar, line, pie, or table
4. Chart column mapping keys from result columns
5. 3 suggested follow-up questions for subsequent analysis based on the current context.

Rules:
- ONLY SELECT queries. No modifications.
- Use schema.table when needed.
- Limit results to 100 rows unless aggregation makes sense.
- Return valid JSON with keys: sql, summary, chartType, chartConfig, suggestions
- suggestions: a JSON array of 3 short follow-up questions
- chartConfig: { xKey, yKey, labelKey, valueKey } — use null for unused keys`,
    }
  ];

  // Append conversation memory context (oldest first)
  for (const h of history) {
    messages.push({
      role: 'user',
      content: h.question,
    });
    if (h.type === 'chat') {
      messages.push({
        role: 'assistant',
        content: h.summary,
      });
    } else {
      messages.push({
        role: 'assistant',
        content: JSON.stringify({
          sql: h.sql,
          summary: h.summary,
        }),
      });
    }
  }

  // Append current prompt
  messages.push({
    role: 'user',
    content: `Database type: ${dbType}\n\nSchema:\n${schemaText}\n\nQuestion: ${question}`,
  });

  const payload = {
    model,
    messages,
  };

  if (!isReasoning) {
    payload.temperature = 0.2;
  }

  // o1-mini/o1-preview do not support response_format: json_object, but o3-mini/gpt-4o do
  const isO1 = model.startsWith('o1');
  if (!isO1) {
    payload.response_format = { type: 'json_object' };
  }

  const response = await openai.chat.completions.create(payload);

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No response from AI');

  const parsed = JSON.parse(content);
  return {
    sql: parsed.sql,
    summary: parsed.summary,
    chartType: parsed.chartType || 'table',
    chartConfig: parsed.chartConfig || {},
    suggestions: parsed.suggestions || [],
  };
}

export async function summarizeResults({ question, sql, columns, rows, priorSummary }) {
  const sample = rows.slice(0, 10);
  const model = env.openaiModel || 'gpt-4o-mini';
  const isReasoning = isReasoningModel(model);

  const payload = {
    model,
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
  };

  if (!isReasoning) {
    payload.temperature = 0.3;
  }

  const response = await openai.chat.completions.create(payload);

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
