.DEFAULT_GOAL := help
.PHONY: help dev docker down logs logs-api logs-web restart \
        install install-api install-web \
        migrate lint fmt test typecheck \
        fetch prune digest-daily digest-weekly \
        env clean

ADMIN_SECRET := $(shell grep '^ADMIN_SECRET=' .env 2>/dev/null | cut -d= -f2 | tr -d '"')
API_URL      := http://localhost:8000

# ── Help ──────────────────────────────────────────────────────────────────────

help: ## Show available commands
	@echo ""
	@echo "  AI Digest"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	  | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""

# ── Run ───────────────────────────────────────────────────────────────────────

dev: ## Start locally (uv + npm, SQLite)
	@bash run-local.sh

docker: ## Build and start with Docker Compose
	@bash run-docker.sh

down: ## Stop Docker Compose services
	docker compose down

logs: ## Tail all Docker logs
	docker compose logs -f

logs-api: ## Tail API logs only
	docker compose logs -f api

logs-web: ## Tail web logs only
	docker compose logs -f web

restart: ## Restart all Docker Compose services
	docker compose restart

# ── Install ───────────────────────────────────────────────────────────────────

install: install-api install-web ## Install all dependencies

install-api: ## Install API dependencies (uv sync)
	cd apps/api && uv sync

install-web: ## Install web dependencies (npm install)
	cd apps/web && npm install

# ── Database ──────────────────────────────────────────────────────────────────

migrate: ## Run Alembic migrations (upgrade head)
	cd apps/api && uv run alembic upgrade head

# ── Code quality ──────────────────────────────────────────────────────────────

lint: ## Lint API with ruff
	cd apps/api && uv run ruff check .

fmt: ## Format API with ruff
	cd apps/api && uv run ruff format .

test: ## Run API tests
	cd apps/api && uv run pytest

typecheck: ## Type-check the web app (tsc --noEmit)
	cd apps/web && npx tsc --noEmit

# ── Admin (requires API running) ──────────────────────────────────────────────

fetch: ## Trigger a news fetch
	@[ -n "$(ADMIN_SECRET)" ] || (echo "ADMIN_SECRET not set in .env" && exit 1)
	curl -sf -X POST $(API_URL)/admin/fetch -H 'X-Admin-Key: $(ADMIN_SECRET)' | cat

digest-daily: ## Trigger daily digest send
	@[ -n "$(ADMIN_SECRET)" ] || (echo "ADMIN_SECRET not set in .env" && exit 1)
	curl -sf -X POST $(API_URL)/admin/digest/daily -H 'X-Admin-Key: $(ADMIN_SECRET)' | cat

digest-weekly: ## Trigger weekly digest send
	@[ -n "$(ADMIN_SECRET)" ] || (echo "ADMIN_SECRET not set in .env" && exit 1)
	curl -sf -X POST $(API_URL)/admin/digest/weekly -H 'X-Admin-Key: $(ADMIN_SECRET)' | cat

prune: ## Prune articles older than 30 days
	@[ -n "$(ADMIN_SECRET)" ] || (echo "ADMIN_SECRET not set in .env" && exit 1)
	curl -sf -X POST $(API_URL)/admin/prune -H 'X-Admin-Key: $(ADMIN_SECRET)' | cat

# ── Setup ─────────────────────────────────────────────────────────────────────

env: ## Copy .env.example → .env (skips if already exists)
	@[ -f .env ] && echo ".env already exists — skipping" \
	  || (cp .env.example .env && echo "Created .env — edit it with your values")

# ── Clean ─────────────────────────────────────────────────────────────────────

clean: ## Remove build artifacts and caches
	rm -rf apps/web/.next apps/web/node_modules/.cache
	find apps/api -name '__pycache__' -type d -exec rm -rf {} + 2>/dev/null || true
	find apps/api -name '*.pyc' -delete 2>/dev/null || true
