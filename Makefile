.PHONY: help dev-up dev-down seed test clean build

help:
	@echo "Hangman Game - Development Commands"
	@echo "===================================="
	@echo "make dev-up         - Start development environment"
	@echo "make dev-down       - Stop development environment"
	@echo "make seed           - Seed database with initial data"
	@echo "make test           - Run all tests"
	@echo "make test-backend   - Run backend tests"
	@echo "make test-frontend  - Run frontend tests"
	@echo "make clean          - Clean build artifacts"
	@echo "make build          - Build production images"
	@echo "make prod-up        - Start production environment"
	@echo "make logs           - View logs"

dev-up:
	docker-compose up -d
	@echo "Development environment started!"
	@echo "Backend API: http://localhost:18000"
	@echo "Frontend: http://localhost:13000"
	@echo "Health: http://localhost:18000/health"

dev-down:
	docker-compose down

seed:
	docker-compose exec backend npx ts-node scripts/seedDb.ts

test:
	$(MAKE) test-backend
	$(MAKE) test-frontend

test-backend:
	docker-compose exec backend npx jest

test-frontend:
	cd frontend && npm test

clean:
	rm -rf backend/dist backend/node_modules/.cache
	rm -rf frontend/build frontend/dist frontend/node_modules/.cache

build:
	docker-compose -f docker-compose.prod.yml build

prod-up:
	docker-compose -f docker-compose.prod.yml up -d

prod-down:
	docker-compose -f docker-compose.prod.yml down

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

db-shell:
	docker-compose exec db psql -U hangman -d hangman_db

redis-cli:
	docker-compose exec redis redis-cli
