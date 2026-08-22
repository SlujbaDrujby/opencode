SERVER := oci-a1
REMOTE_DIR := /home/ubuntu/ef-site-app
SSH := ssh -o BatchMode=yes $(SERVER)

.DEFAULT_GOAL := help

.PHONY: help dev build start lint deploy deploy-fast tunnel-up tunnel-down db-test logs status restart-app

help:
	@echo "Enfance-Famille — команды"
	@echo "  make dev          запуск dev-сервера на :3000 (с очисткой порта)"
	@echo "  make build        production-сборка"
	@echo "  make start        запуск standalone-сборки локально"
	@echo "  make lint         ESLint"
	@echo
	@echo "  make deploy       сборка + деплой на сервер + рестарт app"
	@echo "  make deploy-fast  деплой без пересборки"
	@echo
	@echo "  make tunnel-up    SSH-туннель к БД сервера (localhost:5432)"
	@echo "  make tunnel-down  остановить туннель"
	@echo "  make db-test      проверка подключения к БД"
	@echo
	@echo "  make logs         логи app-контейнера на сервере"
	@echo "  make status       статус контейнеров на сервере"
	@echo "  make restart-app  перезапуск app-контейнера"

dev:
	node scripts/dev.mjs

build:
	node node_modules/next/dist/bin/next build

start:
	node scripts/start-standalone.mjs

lint:
	npx eslint

deploy:
	node scripts/deploy.mjs

deploy-fast:
	node scripts/deploy.mjs --no-build

tunnel-up:
	ssh -f -N -L 5432:localhost:5432 $(SERVER) && echo "tunnel up: localhost:5432 -> $(SERVER)"

tunnel-down:
	pkill -f "ssh -f -N -L 5432:localhost:5432" || true

db-test:
	node scripts/test-remote-db.mjs

logs:
	$(SSH) "cd /home/ubuntu/ef-site && sudo docker compose logs -f app"

status:
	$(SSH) "sudo docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"

restart-app:
	$(SSH) "cd /home/ubuntu/ef-site && sudo docker compose restart app"
