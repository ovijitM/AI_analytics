# InsightDB — Project Overview & Architecture

InsightDB is a modern AI-powered data analytics SaaS (built on the MERN stack) that allows users to link their company databases (PostgreSQL or MySQL), ask questions in natural language, and get AI-generated SQL queries, interactive charts, and business executive summaries.

---

## 🏗️ System Architecture & Data Flow

InsightDB uses a secure, decoupled architecture where the user's analytics query never directly touches the database credentials or executing servers without strict sanitation and security protocols.

### Process Flow

```mermaid
graph TD
    A[User asks a question in Client UI] --> B[POST /api/analytics/ask]
    B --> C[Retrieve decrypted DB connection credentials]
    C --> D[Fetch client DB schema table & column info]
    D --> E[Call OpenAI API with Schema + Question]
    E --> F[OpenAI returns SQL, summary, & chart configuration]
    F --> G{Security Filter: Is SQL read-only?}
    G -- No --> H[Reject with 400 Bad Request]
    G -- Yes --> I[Establish secure pool connection to Client DB]
    I --> J[Execute SQL query with 10s timeout]
    J --> K[Send sample rows + prior summary back to OpenAI]
    K --> L[OpenAI returns enhanced, trend-highlighted summary]
    L --> M[Save analysis history to MongoDB]
    M --> N[Return results, SQL, summary, & chart data to Client]
    N --> O[Client renders chart using Recharts & displays summary]
```

---

## 💻 Technology Stack

### Core Layers
*   **Frontend**: React 18, Vite, React Router, Axios
*   **Charts & Visuals**: Recharts (for dynamic, interactive rendering of line, bar, pie, and table graphs)
*   **Backend Server**: Node.js, Express
*   **Application Database**: MongoDB (stores user data, encrypted credentials, and historical analyses)
*   **Client Databases**: PostgreSQL & MySQL
*   **AI Integration**: OpenAI API (`gpt-4o-mini`) for SQL generation, automated chart type selection, and raw data summarization.

---

## 🔒 Security Architecture

Security is central to the design of InsightDB:

1.  **Credential Encryption**:
    *   Client database credentials (passwords) are encrypted at rest using the **AES-256-GCM** symmetric encryption algorithm.
    *   Passwords are never sent back to the client or exposed in query parameters.
    *   *Implementation File*: [crypto.js](file:///Volumes/Extended/Projects/Ai_analytics/AI_analytics/server/src/utils/crypto.js)
2.  **Read-Only SQL Enforcement**:
    *   Queries are parsed and validated prior to execution.
    *   Queries must strictly start with either `SELECT` or `WITH`.
    *   Any query containing mutation keywords (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `CREATE`, `GRANT`, `REVOKE`) is blocked immediately.
    *   *Implementation File*: [dbConnector.js](file:///Volumes/Extended/Projects/Ai_analytics/AI_analytics/server/src/services/dbConnector.js)
3.  **Connection Protection**:
    *   Queries have a maximum execution timeout of 10 seconds.
    *   Returned rows are capped at 500 records to prevent memory exhaustion on both server and client.
    *   SSL connections are automatically enabled/enforced for remote cloud hosts like Supabase.

---

## 📁 Repository Directory Structure

```
AI_analytics/
├── client/                     # React Single Page App (Vite)
│   ├── src/
│   │   ├── api/                # API communication clients
│   │   ├── components/         # Shared components (Layout, ProtectedRoute, Charts)
│   │   ├── context/            # AuthContext state provider
│   │   ├── pages/              # Landing, Login, Register, Connections, Analyze, History
│   │   └── main.jsx
│   └── .env.example            # Example configuration for local Client
├── server/                     # Express API Server
│   ├── src/
│   │   ├── config/             # MongoDB database client & env variables parsing
│   │   ├── middleware/         # Auth verification middleware
│   │   ├── models/             # Mongoose Models (User, Connection, Analysis)
│   │   ├── routes/             # Route controllers (Auth, Connections, Analytics)
│   │   ├── services/           # DB connectors and AI text generators
│   │   ├── utils/              # Symmetric encryption/decryption functions
│   │   └── index.js            # Server entrypoint
│   └── .env.example            # Example configuration for Server
├── docker-compose.yml          # Container configuration for MongoDB
└── package.json                # Main runner script & dependencies config
```

---

## 🌐 API Endpoint Specification

All API paths are prefixed with `/api` and require a JWT token in the `Authorization: Bearer <token>` header (except for public authentication endpoints).

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Registers a new user account |
| **POST** | `/api/auth/login` | Public | Auths user & returns a JWT token |
| **GET** | `/api/auth/me` | User | Validates token & returns active user profile |
| **GET** | `/api/connections` | User | Retrieves the list of configured databases |
| **POST** | `/api/connections` | User | Configures and validates a new client database |
| **POST** | `/api/analytics/ask` | User | Processes natural language question to run query & return insights |
| **GET** | `/api/analytics/history` | User | Fetches past questions, SQL, and saved charts |

---

## 🚀 Getting Started & Local Development

### 1. Requirements
*   Node.js v18+
*   OpenAI API Key
*   MongoDB (or run via the included `docker-compose.yml`)

### 2. Port Configuration
To avoid port conflicts on macOS with the AirPlay Receiver service, the services are configured to run on the following default local ports:
*   **Frontend Client**: [http://localhost:5173](http://localhost:5173)
*   **Backend Server**: [http://localhost:5005](http://localhost:5005)

### 3. Startup Commands
From the project root directory, install all client/server dependencies and run them simultaneously:
```bash
# Install everything
npm run install:all

# Launch client & server in development watch-mode
npm run dev
```
