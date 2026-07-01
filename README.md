# InsightDB — AI Analytics SaaS (MERN Stack)

A SaaS platform where clients connect their business database (PostgreSQL or MySQL), ask questions in natural language, and get AI-generated SQL analysis with charts and executive summaries.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Recharts, React Router |
| Backend | Node.js, Express, Mongoose |
| App DB | MongoDB (users, connections, analysis history) |
| Client DBs | PostgreSQL, MySQL |
| AI | OpenAI (SQL generation + summaries) |

## Features

- User registration & JWT authentication
- Link client PostgreSQL/MySQL databases (credentials encrypted at rest)
- AI reads schema, generates **read-only** SQL from natural language
- Auto chart selection (bar, line, pie, table)
- AI-written business summaries
- Analysis history with saved results

## Quick start

### 1. Prerequisites

- Node.js 18+
- MongoDB (local or Docker)
- OpenAI API key

### 2. Start MongoDB (optional Docker)

```bash
docker compose up -d
```

### 3. Configure environment

**Server** — copy and edit credentials:

```bash
cd server
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/ai_analytics
JWT_SECRET=your-long-random-secret
OPENAI_API_KEY=sk-your-key
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
CLIENT_URL=http://localhost:5173
```

Generate a secure encryption key (64 hex chars):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Client** (optional — defaults work with Vite proxy):

```bash
cd client
copy .env.example .env
```

### 4. Install & run

From project root:

```bash
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api

## Project structure

```
AI_analytics/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/            # Axios API client
│   │   ├── components/     # Layout, charts, auth
│   │   ├── context/        # Auth state
│   │   └── pages/          # Landing, Dashboard, Analyze, etc.
│   └── .env.example
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # env, MongoDB
│   │   ├── models/         # User, Connection, Analysis
│   │   ├── routes/         # auth, connections, analytics
│   │   ├── services/       # AI + DB connector
│   │   └── utils/          # Credential encryption
│   └── .env.example
├── docker-compose.yml      # MongoDB
└── package.json            # Root scripts
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/connections` | List DB connections |
| POST | `/api/connections` | Add & test connection |
| POST | `/api/analytics/ask` | Run AI analysis |
| GET | `/api/analytics/history` | Past analyses |

## Security notes

- Client DB passwords are encrypted with AES-256-GCM before storage
- Only `SELECT` / `WITH` queries are executed (no writes)
- All credentials live in `.env` — never commit `.env` files
- Use a read-only DB user for client connections in production

## Example workflow

1. Register an account
2. Go to **Connections** → add your PostgreSQL/MySQL database
3. Go to **Analyze** → ask: *"What were total sales by month this year?"*
4. View the AI summary, chart, and generated SQL
5. Revisit past analyses in **History**

## Production checklist

- [ ] Set strong `JWT_SECRET` and `ENCRYPTION_KEY`
- [ ] Use MongoDB Atlas or managed MongoDB
- [ ] Restrict CORS to your domain
- [ ] Use read-only DB credentials for clients
- [ ] Add rate limiting and query timeouts
- [ ] Enable HTTPS

## License

MIT
