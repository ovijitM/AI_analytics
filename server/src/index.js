import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import connectionRoutes from './routes/connections.js';
import analyticsRoutes from './routes/analytics.js';

const app = express();

const allowedOrigins = new Set(env.clientUrls);
function isNgrokOrigin(origin) {
  return /^https:\/\/[a-z0-9-]+\.ngrok-free\.dev$/i.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients or same-origin requests without Origin header.
      if (!origin) return callback(null, true);

      if (allowedOrigins.has(origin) || isNgrokOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-analytics-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
