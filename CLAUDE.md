# Hangman Game - Fullstack Web Application

## Project Overview

A modern word-guessing game with anonymous play, persistent storage, and a smart hint system. Originally a CLI Python script, migrated to a fullstack web application with a React frontend and Node.js/Express/TypeScript backend.

**Key Features:**
- Anonymous play (no login required)
- Real-time game state management
- Smart hint system (reveals a random unguessed letter + category)
- Responsive React UI with interactive hangman visualization
- Sticky top bar (game stats) and bottom keyboard layout
- Compact popup modals for hints and game results
- PostgreSQL database for persistence
- Docker deployment ready

## Technology Stack

### Backend (Node.js)
- **Runtime:** Node.js 20
- **Framework:** Express 4 with express-async-errors
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL 15 with `pg` (node-postgres), raw SQL
- **Validation:** Zod
- **Cache:** Redis 7 with `ioredis`
- **Testing:** Jest with ts-jest

### Frontend
- **Framework:** React 18 with TypeScript
- **State Management:** Redux Toolkit
- **Routing:** React Router 6
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Build Tool:** Vite

### Infrastructure
- **Containerization:** Docker & Docker Compose
- **Reverse Proxy:** Nginx (production)
- **Development:** Hot-reload for both backend (ts-node-dev) and frontend (Vite)

## Architecture

```
┌─────────────────────────────────────────┐
│   Frontend (React + TypeScript)         │
│   Port: 13000 (dev) / 80 (prod)        │
└──────────────┬──────────────────────────┘
               │ HTTP REST API
┌──────────────▼──────────────────────────┐
│   Express Backend (Node.js + TS)        │
│   Port: 18000 (dev) / 8000 (internal)  │
│   - Game Service Layer                  │
│   - Anonymous play only                 │
└──────┬──────────────────┬───────────────┘
       │                  │
   ┌───▼────┐      ┌─────▼──────┐
   │ Redis  │      │ PostgreSQL │
   │ Port:  │      │ Port:      │
   │ 7379   │      │ 15432      │
   └────────┘      └────────────┘
```

Internal container ports: backend 8000, db 5432, redis 6379. Host-mapped ports above.

## Project Structure

```
hangman-node/
├── backend/                    # Node.js + TypeScript backend
│   ├── src/
│   │   ├── server.ts            # Entry point, startup/shutdown
│   │   ├── app.ts               # Express app, CORS, middleware, route mounting
│   │   ├── config.ts            # Env config (DATABASE_URL, REDIS_URL, etc.)
│   │   ├── core/
│   │   │   ├── gameEngine.ts    # Game logic (pure, no DB)
│   │   │   └── redis.ts         # ioredis connect/disconnect
│   │   ├── db/
│   │   │   └── pool.ts          # pg Pool with query/queryOne helpers
│   │   ├── types/
│   │   │   └── database.ts      # TS interfaces for DB rows (DbWord, DbGame)
│   │   ├── schemas/
│   │   │   └── game.ts          # Zod: GameStart, GuessLetter
│   │   ├── services/
│   │   │   ├── gameService.ts   # Start game, guess, hint
│   │   │   └── wordService.ts   # Random word selection
│   │   ├── routes/
│   │   │   ├── index.ts         # Mounts games router on /api/v1
│   │   │   └── games.ts         # /games/* (4 endpoints)
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts  # Global error -> {"detail": "..."} format
│   │   │   └── validate.ts      # Zod validation middleware
│   │   └── utils/
│   │       └── errors.ts        # HttpError class
│   ├── scripts/
│   │   └── seedDb.ts            # Database seeding (103 words)
│   ├── tests/
│   │   └── unit/
│   │       └── gameEngine.test.ts  # 27 unit tests
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.ts
│   ├── Dockerfile               # Multi-stage: development/build/production
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── game/            # Game UI components
│   │   │   │   ├── GameBoard.tsx     # Main game orchestrator
│   │   │   │   ├── Hangman.tsx       # SVG visualization
│   │   │   │   ├── WordDisplay.tsx
│   │   │   │   ├── Keyboard.tsx      # Sticky bottom keyboard
│   │   │   │   ├── GameStats.tsx     # Sticky top bar
│   │   │   │   ├── HintButton.tsx    # Hint trigger button
│   │   │   │   ├── HintModal.tsx     # Compact hint popup
│   │   │   │   └── GameResultModal.tsx # Compact win/loss popup
│   │   │   └── common/          # Shared components (Header)
│   │   ├── pages/               # HomePage, GamePage
│   │   ├── store/               # Redux store & gameSlice
│   │   ├── services/            # gameService (API calls)
│   │   ├── types/               # TypeScript types (Game, GuessResult, HintResponse)
│   │   └── utils/               # api.ts (axios instance)
│   ├── package.json
│   └── Dockerfile
├── infrastructure/
│   └── nginx/
│       └── nginx.conf           # Production reverse proxy
├── docker-compose.yml           # Development
├── docker-compose.prod.yml      # Production
├── Makefile                     # Common commands
└── README.md
```

## Development Setup

### Prerequisites
- Docker & Docker Compose (recommended)
- OR manually: Node.js 20+, PostgreSQL 15, Redis 7

### Quick Start (Docker)

1. **Navigate to project:**
   ```bash
   cd /home/akthars/workspace/hangman-node
   ```

2. **Create environment files:**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start services:**
   ```bash
   make dev-up
   ```

4. **Seed database:**
   ```bash
   make seed
   ```

5. **Access the application:**
   - Frontend: http://localhost:13000
   - Backend API: http://localhost:18000
   - Health check: http://localhost:18000/health

### Manual Setup (Without Docker)

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npx ts-node-dev --respawn --transpile-only src/server.ts
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Database Schema

**Important:** PostgreSQL columns have NOT NULL constraints without server-level DEFAULT values. All INSERT statements must provide explicit values for every NOT NULL column.

### Tables (3 total)

**words** - Game words (103 words seeded)
- id (serial PK), word, difficulty (easy/medium/hard)
- category (animals/fruits/countries/sports/colors/food/nature/technology)
- hint, is_active, usage_count

**games** - Game sessions
- id (UUID, PK), user_id (nullable, always null -- legacy column), word_id (FK)
- status (in_progress/won/lost/abandoned), difficulty
- max_attempts, attempts_used, current_display, guessed_letters (text[])
- score, hint_used (boolean), time_started, time_completed, duration_seconds

**guesses** - Individual guess records
- id (serial PK), game_id (FK), letter, is_correct, guess_number, guessed_at

## API Endpoints

All routes prefixed with `/api/v1`. All error responses use `{"detail": "message"}` format.

### Games
| Method | Path | Status | Notes |
|--------|------|--------|-------|
| POST | `/games/start` | 201 | Body: `{difficulty?, category?}`. Returns GameResponse |
| POST | `/games/:id/guess` | 200 | Body: `{letter}`. Returns GuessResponse |
| POST | `/games/:id/hint` | 200 | Once per game. Returns HintResponse |
| GET | `/games/:id` | 200 | Returns GameResponse |

### Root Endpoints
- `GET /health` - `{status: "healthy", app, version, environment}`
- `GET /` - `{message, version, docs, health}`

## API Contracts

The frontend depends on these exact contracts:
- All JSON field names are **snake_case**
- Error responses always return `{"detail": "message"}`
- `game.current_display` is space-separated: `"_ _ p l _"`
- `game.word_length` = `current_display.replace(/ /g, '').length`
- `hint.revealed_letter` is **uppercase** (e.g., `"A"`)
- `guessed_letters` is a sorted array of lowercase letters
- `game.status` values: `"in_progress"`, `"won"`, `"lost"`, `"abandoned"`

## Testing

**Run all tests:**
```bash
make test
```

**Backend unit tests (27 tests):**
```bash
cd backend && npx jest
# Or via Docker:
make test-backend
```

## Deployment

### Production Build
```bash
make build
```

### Start Production Services
```bash
make prod-up
```

### Environment Variables (Production)
Required in `.env` or set in docker-compose:
- `DATABASE_URL` - PostgreSQL connection string (`postgresql://user:pass@host:5432/db`)
- `REDIS_URL` - Redis connection string
- `CORS_ORIGINS` - JSON array of allowed origins (e.g., `["https://yourdomain.com"]`)
- `DB_PASSWORD` - PostgreSQL password
- `REDIS_PASSWORD` - Redis password

### Backup & Restore
```bash
# Backup
docker-compose exec db pg_dump -U hangman hangman_db > backup.sql

# Restore
docker-compose exec -T db psql -U hangman hangman_db < backup.sql
```

## Security

- CORS configuration via `CORS_ORIGINS` env var
- Parameterized SQL queries (prevents SQL injection)
- Zod validation on all request bodies

## Performance

- PostgreSQL connection pooling via `pg.Pool`
- Express async error handling (no unhandled promise rejections)
- Gzip compression via Nginx (production)
- Static asset caching

## Common Commands

```bash
make dev-up          # Start development environment
make dev-down        # Stop development environment
make seed            # Seed database with words
make test            # Run all tests
make test-backend    # Run backend unit tests
make logs            # View all container logs
make logs-backend    # View backend logs only
make db-shell        # Access PostgreSQL shell
make redis-cli       # Access Redis CLI
make build           # Build production images
make prod-up         # Start production environment
make prod-down       # Stop production environment
make clean           # Clean build artifacts
```

## Troubleshooting

**Database connection errors:**
- Ensure PostgreSQL is running: `docker-compose ps`
- Check `DATABASE_URL` in backend/.env (must use `postgresql://`, not `postgresql+asyncpg://`)

**Frontend API errors:**
- Verify `VITE_API_BASE_URL=http://localhost:18000` in frontend/.env
- Check `CORS_ORIGINS` in docker-compose.yml is a JSON array

**Backend not picking up file changes:**
- Run `docker-compose restart backend` (ts-node-dev may not detect volume-mounted changes)

**INSERT errors (NOT NULL violation):**
- The PostgreSQL schema has NOT NULL constraints without server-level DEFAULTs. Every INSERT must provide explicit values for all NOT NULL columns.

**Container name conflicts:**
- Run `docker-compose down` then `docker-compose up -d --build`

## Contributing

1. Follow existing code style (TypeScript strict mode for backend; prettier for frontend)
2. Write tests for new features
3. Validate API changes against frontend `types/index.ts` and `utils/api.ts`
4. All error responses must use `{"detail": "..."}` format

## License

MIT License
