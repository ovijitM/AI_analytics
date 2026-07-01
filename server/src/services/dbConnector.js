import pg from 'pg';
import mysql from 'mysql2/promise';
import { decrypt } from '../utils/crypto.js';

const { Pool } = pg;

function isSupabaseHost(host) {
  return typeof host === 'string' && host.toLowerCase().endsWith('.supabase.co');
}

function formatConnectionError(err, config) {
  const msg = err?.message || 'Database connection failed';
  const host = config?.host || '';
  const lower = msg.toLowerCase();

  if (err?.code === 'ENOTFOUND') {
    if (isSupabaseHost(host) && host.startsWith('db.')) {
      return new Error(
        'DNS could not resolve this Supabase direct host from this runtime. Use Supabase Connection Pooler host (port 6543), username postgres.<project-ref>, and SSL enabled.'
      );
    }
    return new Error(`Host not found: ${host}. Check host spelling and DNS availability.`);
  }

  if (lower.includes('no pg_hba.conf entry') || lower.includes('ssl off')) {
    return new Error('PostgreSQL rejected the connection without SSL. Enable SSL for this connection.');
  }

  if (lower.includes('password authentication failed')) {
    return new Error('Invalid database username or password.');
  }

  if (lower.includes('getaddrinfo') && lower.includes('enotfound')) {
    return new Error(`Could not resolve database host: ${host}.`);
  }

  return new Error(msg);
}

export async function testConnection(config) {
  let client = null;
  try {
    client = await createClient(config);
    await client.query('SELECT 1');
    return { success: true };
  } catch (err) {
    throw formatConnectionError(err, config);
  } finally {
    if (client) {
      await client.end();
    }
  }
}

export async function createClient(config) {
  const password = config.passwordEncrypted
    ? decrypt(config.passwordEncrypted)
    : config.password;

  if (config.type === 'postgresql') {
    const useSsl = !!config.ssl || isSupabaseHost(config.host);

    const pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 1,
      connectionTimeoutMillis: 10000,
    });
    return {
      type: 'postgresql',
      query: (sql, params) => pool.query(sql, params),
      end: () => pool.end(),
    };
  }

  if (config.type === 'mysql') {
    const conn = await mysql.createConnection({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password,
      ssl: config.ssl ? {} : undefined,
      connectTimeout: 10000,
    });
    return {
      type: 'mysql',
      query: async (sql, params) => {
        const [rows, fields] = await conn.execute(sql, params || []);
        return { rows, fields };
      },
      end: () => conn.end(),
    };
  }

  throw new Error(`Unsupported database type: ${config.type}`);
}

export async function getSchema(config) {
  const client = await createClient(config);
  try {
    if (config.type === 'postgresql') {
      const tables = await client.query(`
        SELECT table_name, table_schema
        FROM information_schema.tables
        WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
        ORDER BY table_schema, table_name
        LIMIT 50
      `);

      const columns = await client.query(`
        SELECT table_schema, table_name, column_name, data_type
        FROM information_schema.columns
        WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
        ORDER BY table_schema, table_name, ordinal_position
        LIMIT 500
      `);

      return {
        tables: tables.rows,
        columns: columns.rows,
      };
    }

    const [tables] = await client.query(`
      SELECT TABLE_NAME as table_name, TABLE_SCHEMA as table_schema
      FROM information_schema.tables
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
      LIMIT 50
    `);

    const [columns] = await client.query(`
      SELECT TABLE_SCHEMA as table_schema, TABLE_NAME as table_name,
             COLUMN_NAME as column_name, DATA_TYPE as data_type
      FROM information_schema.columns
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME, ORDINAL_POSITION
      LIMIT 500
    `);

    return { tables: tables.rows || tables, columns: columns.rows || columns };
  } finally {
    await client.end();
  }
}

export async function executeReadOnlyQuery(config, sql) {
  const normalized = sql.trim().toLowerCase();
  const forbidden = ['insert', 'update', 'delete', 'drop', 'alter', 'truncate', 'create', 'grant', 'revoke'];
  const firstWord = normalized.split(/\s+/)[0];

  if (firstWord !== 'select' && firstWord !== 'with') {
    throw new Error('Only SELECT queries are allowed');
  }

  for (const word of forbidden) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(normalized)) {
      throw new Error(`Forbidden keyword detected: ${word}`);
    }
  }

  const client = await createClient(config);
  try {
    const result = await client.query(sql);
    const rows = result.rows || result[0] || [];
    const fields = result.fields || (rows[0] ? Object.keys(rows[0]) : []);

    const columns =
      Array.isArray(fields) && fields.length > 0
        ? fields.map((f) => (typeof f === 'string' ? f : f.name))
        : rows[0]
          ? Object.keys(rows[0])
          : [];

    return {
      rows: Array.isArray(rows) ? rows.slice(0, 500) : [],
      columns,
      rowCount: Array.isArray(rows) ? rows.length : 0,
    };
  } finally {
    await client.end();
  }
}
