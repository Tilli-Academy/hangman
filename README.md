# Hangman Game - Fullstack Web Application

A modern, production-ready word-guessing game built with FastAPI and React. Features user authentication, leaderboards, statistics tracking, and a beautiful interactive UI.

## Quick Start

```bash
# Start the application
make dev-up

# Run database migrations
make migrate

# Seed database with words and test users
make seed

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

## Test Users

After seeding, you can login with:
- **Username:** `testuser` | **Password:** `Test1234`
- **Username:** `demo` | **Password:** `Demo1234`
- **Username:** `player1` | **Password:** `Player1234`

## Features

- 🎮 Interactive hangman game with SVG visualization
- 🔐 Secure authentication with JWT
- 🏆 Global leaderboards (daily, weekly, monthly, all-time)
- 📊 User statistics and game history
- 💾 PostgreSQL database with 100+ words
- ⚡ Redis caching for performance
- 🎨 Responsive Tailwind CSS UI
- 🐳 Docker deployment ready

## Tech Stack

**Backend:** FastAPI, PostgreSQL, Redis, SQLAlchemy, Alembic
**Frontend:** React, TypeScript, Redux Toolkit, Tailwind CSS
**Infrastructure:** Docker, Nginx

## Game Modes

- **Easy:** 3-4 letter words
- **Medium:** 5-6 letter words
- **Hard:** 7+ letter words

6 attempts to guess the word. Score based on remaining attempts!

## Development

```bash
# View logs
make logs

# Run tests
make test

# Access database
make db-shell

# Access Redis CLI
make redis-cli
```

## Documentation

See [CLAUDE.md](./CLAUDE.md) for comprehensive documentation including:
- Detailed architecture
- API reference
- Database schema
- Deployment guide
- Testing guide

## Project Origin

This project evolved from a simple 70-line CLI Python script to a full production-ready web application, demonstrating:
- Migration from file-based to database-backed storage
- CLI to REST API transformation
- Single-player local game to multi-user web platform
- From synchronous to async architecture

**Original CLI game:** `/main.py` (preserved for reference)
**New implementation:** Backend services + React UI

## License

MIT License
